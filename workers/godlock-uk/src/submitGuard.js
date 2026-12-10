/**
 * Honest submit anti-spam for GodLock.uk.
 * Per-IP / fingerprint window + identical-text sha256 window.
 * No captcha vendor. Author: Aziel Eliab.
 *
 * Each counter change is one upsert. If the counter cannot be read, or that
 * upsert does not return success: true, the submission is refused. An empty,
 * null, or undefined write result is a refusal, and so is success: "true" or
 * success: 1. A missing store is the same refusal. A hash-counter write that
 * throws is a refusal, the same as an IP-counter write that throws. A read,
 * the cleanup delete, and a write that do not finish within
 * GUARD_WRITE_TIMEOUT_MS are refusals. Each of those waits on an
 * AbortController. The timer is cleared when the attempt finishes, so a
 * finished attempt cannot abort later. A late result after the refusal is
 * not success. Other cleanup errors stay best-effort and are not the quota.
 * Overlapping requests can still both read the same count before either upsert lands.
 */
import { sha256hex } from "./ledger.js";
import { REFUSE } from "./challengeText.js";

export const SUBMIT_RATE_WINDOW_MS = 60 * 1000;
export const SUBMIT_RATE_MAX = 8;
export const SUBMIT_DUP_WINDOW_MS = 120 * 1000;
export const GUARD_WRITE_TIMEOUT_MS = 5000;

const RATE_MSG = "Too many submits from this client. Try again shortly.";
const DUP_MSG = "Identical challenge text was already submitted. Try again shortly.";
const GUARD_MSG = "Submit protection could not be recorded. Nothing was scored or archived.";

export function submitFingerprint(request) {
  const ip = request.headers.get("CF-Connecting-IP")
    || (request.headers.get("X-Forwarded-For") || "").split(",")[0].trim()
    || "";
  const ua = request.headers.get("User-Agent") || "";
  return sha256hex(ip + "|" + ua).slice(0, 32);
}

function retryAfterSec(lastMs, windowMs, nowMs) {
  const remain = windowMs - (nowMs - Number(lastMs || 0));
  return Math.max(1, Math.ceil(remain / 1000));
}

function guardTimeoutError() {
  const err = new Error("submit guard timed out");
  err.guardTimeout = true;
  return err;
}

function attachGuardSignal(stmt, signal) {
  if (!stmt || !signal) return;
  try {
    stmt.guardSignal = signal;
  } catch {
    /* a sealed driver statement still races the deadline */
  }
}

async function withDeadline(ms, run) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), ms);
  let settled = false;
  try {
    return await new Promise((resolve, reject) => {
      const fail = () => {
        if (settled) return;
        settled = true;
        reject(guardTimeoutError());
      };
      if (ac.signal.aborted) {
        fail();
        return;
      }
      ac.signal.addEventListener("abort", fail, { once: true });
      Promise.resolve()
        .then(() => run(ac.signal))
        .then((value) => {
          if (settled) return;
          if (ac.signal.aborted) {
            fail();
            return;
          }
          settled = true;
          resolve(value);
        }, (err) => {
          if (settled) return;
          if (ac.signal.aborted) {
            fail();
            return;
          }
          settled = true;
          reject(err);
        });
    });
  } finally {
    clearTimeout(timer);
  }
}

async function readGuard(env, kind, key, timeoutMs) {
  return withDeadline(timeoutMs, (signal) => {
    const stmt = env.DB.prepare(
      "SELECT last_ms, count FROM submit_guard WHERE kind=? AND key=?",
    ).bind(kind, key);
    attachGuardSignal(stmt, signal);
    return stmt.first();
  });
}

async function writeGuard(env, kind, key, lastMs, count, timeoutMs) {
  const result = await withDeadline(timeoutMs, (signal) => {
    const stmt = env.DB.prepare(
      "INSERT INTO submit_guard(kind, key, last_ms, count) VALUES(?, ?, ?, ?) ON CONFLICT(kind, key) DO UPDATE SET last_ms=excluded.last_ms, count=excluded.count",
    ).bind(kind, key, lastMs, count);
    attachGuardSignal(stmt, signal);
    return stmt.run();
  });
  if (!result || result.success !== true) throw new Error("submit guard write rejected");
}

function guardUnavailable(fingerprint, textSha256) {
  return {
    ok: false,
    code: REFUSE.GUARD_UNAVAILABLE,
    error: GUARD_MSG,
    status: 503,
    fingerprint,
    text_sha256: textSha256,
  };
}

async function cleanupGuard(env, nowMs, timeoutMs) {
  if (!env || !env.DB) return;
  const cut = nowMs - Math.max(SUBMIT_RATE_WINDOW_MS, SUBMIT_DUP_WINDOW_MS) * 2;
  try {
    await withDeadline(timeoutMs, (signal) => {
      const stmt = env.DB.prepare("DELETE FROM submit_guard WHERE last_ms < ?").bind(cut);
      attachGuardSignal(stmt, signal);
      return stmt.run();
    });
  } catch (err) {
    if (err && err.guardTimeout) throw err;
    /* first run */
  }
}

export async function checkSubmitGuard(env, request, text, nowMs = Date.now(), opts = {}) {
  const recordHash = !opts || opts.recordHash !== false;
  const writeTimeoutMs = opts && Number(opts.writeTimeoutMs) > 0
    ? Number(opts.writeTimeoutMs)
    : GUARD_WRITE_TIMEOUT_MS;
  const fingerprint = submitFingerprint(request);
  const textSha256 = sha256hex(String(text));
  if (!env || !env.DB) return guardUnavailable(fingerprint, textSha256);
  try {
    await cleanupGuard(env, nowMs, writeTimeoutMs);
  } catch {
    return guardUnavailable(fingerprint, textSha256);
  }

  let ipRow = null;
  try {
    ipRow = await readGuard(env, "ip", fingerprint, writeTimeoutMs);
  } catch {
    return guardUnavailable(fingerprint, textSha256);
  }
  if (ipRow && (nowMs - Number(ipRow.last_ms || 0)) < SUBMIT_RATE_WINDOW_MS) {
    const n = Number(ipRow.count) || 0;
    if (n >= SUBMIT_RATE_MAX) {
      return {
        ok: false,
        code: REFUSE.RATE_LIMIT,
        error: RATE_MSG,
        status: 429,
        retryAfter: retryAfterSec(ipRow.last_ms, SUBMIT_RATE_WINDOW_MS, nowMs),
        fingerprint,
        text_sha256: textSha256,
      };
    }
  }

  if (recordHash) {
    let hashRow = null;
    try {
      hashRow = await readGuard(env, "hash", textSha256, writeTimeoutMs);
    } catch {
      return guardUnavailable(fingerprint, textSha256);
    }
    if (hashRow && (nowMs - Number(hashRow.last_ms || 0)) < SUBMIT_DUP_WINDOW_MS) {
      return {
        ok: false,
        code: REFUSE.DUP_TEXT,
        error: DUP_MSG,
        status: 429,
        retryAfter: retryAfterSec(hashRow.last_ms, SUBMIT_DUP_WINDOW_MS, nowMs),
        fingerprint,
        text_sha256: textSha256,
      };
    }
  }

  const ipCount = ipRow && (nowMs - Number(ipRow.last_ms || 0)) < SUBMIT_RATE_WINDOW_MS
    ? (Number(ipRow.count) || 0) + 1
    : 1;
  try {
    await writeGuard(env, "ip", fingerprint, nowMs, ipCount, writeTimeoutMs);
    if (recordHash) await writeGuard(env, "hash", textSha256, nowMs, 1, writeTimeoutMs);
  } catch {
    return guardUnavailable(fingerprint, textSha256);
  }

  return { ok: true, fingerprint, text_sha256: textSha256 };
}
