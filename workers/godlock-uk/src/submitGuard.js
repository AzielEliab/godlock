/**
 * Honest submit anti-spam for GodLock.uk.
 * Per-IP / fingerprint window + identical-text sha256 window.
 * No captcha vendor. Author: Aziel Eliab.
 *
 * Each counter change is one upsert. If the counter cannot be read, or that
 * upsert does not return success: true, the submission is refused. An empty,
 * null, or undefined write result is a refusal, and so is success: "true" or
 * success: 1. A missing store is the same refusal. A write that does not
 * finish within GUARD_WRITE_TIMEOUT_MS is a refusal. The in-flight statement
 * is not cancelled. Expired-row cleanup is best-effort and is not the quota.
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

async function readGuard(env, kind, key) {
  return env.DB.prepare(
    "SELECT last_ms, count FROM submit_guard WHERE kind=? AND key=?",
  ).bind(kind, key).first();
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("submit guard write timed out")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function writeGuard(env, kind, key, lastMs, count, timeoutMs) {
  const pending = env.DB.prepare(
    "INSERT INTO submit_guard(kind, key, last_ms, count) VALUES(?, ?, ?, ?) ON CONFLICT(kind, key) DO UPDATE SET last_ms=excluded.last_ms, count=excluded.count",
  ).bind(kind, key, lastMs, count).run();
  const result = await withTimeout(pending, timeoutMs);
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

async function cleanupGuard(env, nowMs) {
  if (!env || !env.DB) return;
  const cut = nowMs - Math.max(SUBMIT_RATE_WINDOW_MS, SUBMIT_DUP_WINDOW_MS) * 2;
  try {
    await env.DB.prepare("DELETE FROM submit_guard WHERE last_ms < ?").bind(cut).run();
  } catch { /* first run */ }
}

export async function checkSubmitGuard(env, request, text, nowMs = Date.now(), opts = {}) {
  const recordHash = !opts || opts.recordHash !== false;
  const writeTimeoutMs = opts && Number(opts.writeTimeoutMs) > 0
    ? Number(opts.writeTimeoutMs)
    : GUARD_WRITE_TIMEOUT_MS;
  const fingerprint = submitFingerprint(request);
  const textSha256 = sha256hex(String(text));
  if (!env || !env.DB) return guardUnavailable(fingerprint, textSha256);
  await cleanupGuard(env, nowMs);

  let ipRow = null;
  try {
    ipRow = await readGuard(env, "ip", fingerprint);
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
      hashRow = await readGuard(env, "hash", textSha256);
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
