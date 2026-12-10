/**
 * Append-only hash-chain ledger matching aziel_library/core.py _ledger.
 * previous_hash = last entry_hash or 64 zeros.
 * Canonical JSON: sorted keys, separators comma-colon, WITHOUT entry_hash.
 * entry_hash = sha256(that stored canonical entry, including the full payload).
 *
 * Public readers do not receive that payload. publicEntry builds a projection.
 * A key is removed at every depth when its name contains, ignoring case, one of:
 * token, password, secret, cookie, bearer, authorization, api-key, api_key,
 * apikey, salt_b64, hash_b64, weighing. That covers Token, TOKEN, api_token,
 * authToken, x-api-key, and Authorization. Ordinary names that do not contain
 * those fragments stay, including label, author, note, text_sha256,
 * content_sha256, score_after, challenge_preview, and receipt_id. A name that
 * contains a fragment is removed (token_count, secretary). Before that check,
 * format characters (Cf), nonspacing marks (Mn), enclosing marks (Me), and
 * tag characters (U+E0000–U+E007F) are removed, the name is NFKC-normalized,
 * those characters are removed again, and the result is compared without case.
 * That covers BOM, the word joiner, ZWJ, ZWNJ, bidi controls, combining marks,
 * and enclosing marks. Fullwidth letters fold. Letters from another script do
 * not. Plain visible letters, including non-Latin letters, stay. Every string
 * value still passes through hideInternalDetermination. The projection is not
 * the hashed payload when any of that changes.
 * public_payload_hash = sha256(canonical public projection).
 * Recompute entry_hash from the public payload only when projection_equals_stored
 * is true. The ledger walk (verifyLedger, receipt proof) recomputes entry_hash
 * from the stored row.
 * Author: Aziel Eliab.
 */
import { createHash } from "node:crypto";
import { hideInternalDetermination } from "./publicCopy.js";

export const ZERO = "0".repeat(64);

export function canonicalJson(value) {
  if (value === null || value === undefined) return "null";
  const t = typeof value;
  if (t === "number") {
    if (!Number.isFinite(value)) return "null";
    return JSON.stringify(value);
  }
  if (t === "boolean") return value ? "true" : "false";
  if (t === "string") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (t === "object") {
    const keys = Object.keys(value).sort();
    return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalJson(value[k])).join(",") + "}";
  }
  return JSON.stringify(String(value));
}

export function sha256hex(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

export function hashPayload(obj) {
  return sha256hex(canonicalJson(obj));
}

export async function ensureLedger(env) {
  if (!env || !env.DB) return;
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS ledger (sequence INTEGER PRIMARY KEY, timestamp_utc TEXT NOT NULL, action TEXT NOT NULL, payload_json TEXT NOT NULL, previous_hash TEXT NOT NULL, entry_hash TEXT NOT NULL)"
  ).run();
}

async function lastEntry(env) {
  const row = await env.DB.prepare("SELECT sequence, entry_hash FROM ledger ORDER BY sequence DESC LIMIT 1").first();
  if (!row) return { sequence: 0, entry_hash: ZERO };
  return { sequence: Number(row.sequence) || 0, entry_hash: String(row.entry_hash || ZERO) };
}

export async function appendLedger(env, action, payload) {
  await ensureLedger(env);
  const body = payload && typeof payload === "object" ? payload : {};
  let lastErr = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    const prev = await lastEntry(env);
    const sequence = prev.sequence + 1;
    const timestamp_utc = new Date().toISOString();
    const previous_hash = prev.entry_hash || ZERO;
    const entry = { sequence, timestamp_utc, action: String(action), payload: body, previous_hash };
    const entry_hash = hashPayload(entry);
    try {
      await env.DB.prepare(
        "INSERT INTO ledger(sequence, timestamp_utc, action, payload_json, previous_hash, entry_hash) VALUES(?,?,?,?,?,?)"
      ).bind(sequence, timestamp_utc, String(action), canonicalJson(body), previous_hash, entry_hash).run();
      return { ...entry, entry_hash };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("ledger append failed");
}

export async function verifyLedger(env) {
  await ensureLedger(env);
  const rows = (await env.DB.prepare(
    "SELECT sequence, timestamp_utc, action, payload_json, previous_hash, entry_hash FROM ledger ORDER BY sequence ASC"
  ).all()).results || [];
  const errors = [];
  let expectedPrev = ZERO;
  let expectedSeq = 1;
  let head = ZERO;
  for (const row of rows) {
    const seq = Number(row.sequence);
    if (seq !== expectedSeq) errors.push("sequence gap at " + seq + " expected " + expectedSeq);
    if (String(row.previous_hash) !== expectedPrev) errors.push("previous_hash mismatch at sequence " + seq);
    let payload = {};
    try {
      payload = JSON.parse(row.payload_json || "{}");
    } catch {
      errors.push("payload_json not JSON at sequence " + seq);
    }
    const recomputed = hashPayload({
      sequence: seq,
      timestamp_utc: row.timestamp_utc,
      action: row.action,
      payload,
      previous_hash: row.previous_hash,
    });
    if (recomputed !== row.entry_hash) errors.push("entry_hash mismatch at sequence " + seq);
    expectedPrev = row.entry_hash;
    expectedSeq = seq + 1;
    head = row.entry_hash;
  }
  return { ok: errors.length === 0, entries: rows.length, ledger_head: head, errors };
}

export async function recentLedger(env, limit) {
  await ensureLedger(env);
  const n = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const rows = (await env.DB.prepare(
    "SELECT sequence, timestamp_utc, action, payload_json, previous_hash, entry_hash FROM ledger ORDER BY sequence DESC LIMIT ?"
  ).bind(n).all()).results || [];
  return rows.map(publicEntry);
}

export async function ledgerEntriesForId(env, id) {
  await ensureLedger(env);
  const needle = String(id || "");
  if (!needle) return [];
  const rows = (await env.DB.prepare(
    "SELECT sequence, timestamp_utc, action, payload_json, previous_hash, entry_hash FROM ledger ORDER BY sequence ASC"
  ).all()).results || [];
  const out = [];
  for (const row of rows) {
    const blob = row.payload_json || "";
    if (blob.indexOf(needle) >= 0) out.push(publicEntry(row));
  }
  return out;
}

export const PUBLIC_REDACT_FRAGMENTS = [
  "token",
  "password",
  "secret",
  "cookie",
  "bearer",
  "authorization",
  "api-key",
  "api_key",
  "apikey",
  "salt_b64",
  "hash_b64",
  "weighing",
];

const LEDGER_KEY_NOISE = /[\p{Cf}\p{Mn}\p{Me}\u{E0000}-\u{E007F}]/gu;

function stripLedgerKeyNoise(value) {
  LEDGER_KEY_NOISE.lastIndex = 0;
  return String(value).replace(LEDGER_KEY_NOISE, "");
}

export function ledgerKeyName(key) {
  const raw = String(key == null ? "" : key);
  return stripLedgerKeyNoise(stripLedgerKeyNoise(raw).normalize("NFKC")).toLowerCase();
}

export function ledgerKeyRedacted(key) {
  let name;
  try {
    name = ledgerKeyName(key);
  } catch {
    return true;
  }
  for (const fragment of PUBLIC_REDACT_FRAGMENTS) {
    if (name.includes(fragment)) return true;
  }
  return false;
}

export const PUBLIC_HASH_SCOPE = "public_payload_hash covers the public projection. entry_hash covers the stored canonical entry, including the full payload. Recompute entry_hash from the public payload only when projection_equals_stored is true.";

export function publicLedgerPayload(value) {
  if (value == null) return null;
  const t = typeof value;
  if (t === "string") return hideInternalDetermination(value);
  if (t === "number") return Number.isFinite(value) ? value : null;
  if (t === "boolean") return value;
  if (Array.isArray(value)) return value.map((item) => publicLedgerPayload(item));
  if (t === "object") {
    const out = {};
    for (const key of Object.keys(value)) {
      if (ledgerKeyRedacted(key)) continue;
      out[key] = publicLedgerPayload(value[key]);
    }
    return out;
  }
  return hideInternalDetermination(String(value));
}

export function publicEntry(row) {
  const source = row || {};
  let parsed = {};
  let parsedOk = false;
  try {
    const value = JSON.parse(source.payload_json || "{}");
    if (value && typeof value === "object") {
      parsed = value;
      parsedOk = true;
    }
  } catch {
    parsed = {};
  }
  const payload = publicLedgerPayload(parsedOk ? parsed : {});
  return {
    sequence: source.sequence,
    timestamp_utc: source.timestamp_utc,
    action: source.action,
    payload,
    previous_hash: source.previous_hash,
    entry_hash: source.entry_hash,
    public_payload_hash: hashPayload(payload),
    projection_equals_stored: parsedOk && canonicalJson(parsed) === canonicalJson(payload),
    hash_scope: PUBLIC_HASH_SCOPE,
  };
}

/** Check the public projection hash. Does not treat that projection as the stored preimage. */
export function checkPublicLedgerEntry(entry) {
  const row = entry || {};
  const payload = row.payload === undefined ? {} : row.payload;
  const public_payload_hash = hashPayload(payload);
  const fromPublic = hashPayload({
    sequence: Number(row.sequence),
    timestamp_utc: row.timestamp_utc,
    action: row.action,
    payload,
    previous_hash: row.previous_hash,
  });
  const entry_hash_matches_public_payload = fromPublic === String(row.entry_hash || "");
  const equalsStored = row.projection_equals_stored === true;
  return {
    ok: public_payload_hash === String(row.public_payload_hash || ""),
    public_payload_hash,
    entry_hash_covers: "stored",
    public_payload_hash_covers: "public projection",
    entry_hash_matches_public_payload,
    claim_ok: equalsStored ? entry_hash_matches_public_payload : !entry_hash_matches_public_payload,
  };
}
