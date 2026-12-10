import { describe, it } from "node:test";
import assert from "node:assert/strict";
import worker, { processSubmit, publicPayload, REFUSE } from "./src/index.js";
import {
  inspectChallengeBody,
  inspectChallengeForm,
  validateChallengeText,
  visibleChallengeText,
} from "./src/challengeText.js";
import { checkSubmitGuard, GUARD_WRITE_TIMEOUT_MS, SUBMIT_RATE_MAX, submitFingerprint } from "./src/submitGuard.js";
import { sha256hex } from "./src/ledger.js";
import { hashReceipt } from "./src/engine.js";
import { homeBody } from "./src/ui.js";
import { siteOpenApi } from "./src/seo.js";
import { scoreDebateText, scoreCard, HEADLINE_LABEL } from "./src/debateScore.js";

const VALID =
  "Functionally specified digital information joined to a translation reader is the steel class. Pretty spirals are not a proof.";
const EMPTY_SHA256 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

function submitEnv(opts = {}) {
  let releaseHang = () => {};
  const receipts = [];
  const ledger = [];
  const rescores = [];
  const heartbeats = new Map();
  const guard = new Map();
  const signals = [];
  const metadata = new Map([
    ["current_score", "50"],
    ["views", "0"],
    ["uses", "0"],
  ]);

  function gkey(kind, key) {
    return String(kind) + "\0" + String(key);
  }

  function hangUntilAbort(signal) {
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve({ success: true, last_ms: 1, count: 1 }), 2000);
      if (signal && typeof signal.addEventListener === "function") {
        signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
      }
    });
  }

  function prepare(sql) {
    const q = String(sql);
    let bound = [];
    let guardSignal = null;
    const stmt = {
      op: /DELETE FROM submit_guard/.test(q) ? "delete"
        : /SELECT last_ms, count FROM submit_guard/.test(q) ? "read"
        : /INSERT INTO submit_guard/.test(q) ? "write"
        : "other",
      get guardSignal() {
        return guardSignal;
      },
      set guardSignal(signal) {
        guardSignal = signal;
        if (signal) signals.push({ signal, op: stmt.op, kind: bound[0] });
      },
      bind(...args) {
        bound = args;
        return stmt;
      },
      async first() {
        if (/latest-rescore/.test(q)) {
          const rows = rescores.filter((r) => r.receipt_id === bound[0]);
          return rows.length ? rows[rows.length - 1] : null;
        }
        if (/SELECT value FROM metadata/.test(q)) {
          const v = metadata.get(bound[0]);
          return v != null ? { value: v } : null;
        }
        if (/SELECT COUNT\(\*\) AS n FROM ledger WHERE action IN/.test(q)) {
          return { n: ledger.filter((e) => e.action === "SUBMIT" || e.action === "ISOLATE").length };
        }
        if (/SELECT COUNT\(\*\) AS n FROM ledger/.test(q)) {
          return { n: ledger.length };
        }
        if (/SELECT COUNT\(\*\) AS n FROM receipts WHERE isolated=0/.test(q)) {
          return { n: receipts.filter((r) => !Number(r.isolated)).length };
        }
        if (/SELECT COUNT\(\*\) AS n FROM receipts/.test(q)) {
          return { n: receipts.length };
        }
        if (/SELECT \* FROM receipts WHERE id=/.test(q)) {
          return receipts.find((r) => r.id === bound[0]) || null;
        }
        if (/FROM ledger ORDER BY sequence DESC/.test(q)) {
          const last = ledger[ledger.length - 1];
          return last ? { sequence: last.sequence, entry_hash: last.entry_hash } : null;
        }
        if (/FROM heartbeats/.test(q)) {
          return { n: heartbeats.size };
        }
        if (/SELECT last_ms, count FROM submit_guard/.test(q)) {
          if (opts.guardReadError) throw new Error("d1 read failed");
          if (opts.guardReadHang && bound[0] === "ip") return hangUntilAbort(guardSignal);
          if (opts.guardHashReadHang && bound[0] === "hash") return hangUntilAbort(guardSignal);
          const row = guard.get(gkey(bound[0], bound[1]));
          return row ? { last_ms: row.last_ms, count: row.count } : null;
        }
        return null;
      },
      async all() {
        if (/rescore-candidates/.test(q)) {
          return {
            results: receipts
              .filter((r) => !Number(r.isolated))
              .map((r) => ({
                id: r.id,
                challenge_text: r.challenge_text,
                text_sha256: r.text_sha256,
                score_after: r.score_after,
                label: r.label,
                isolated: r.isolated,
                created_utc: r.created_utc,
              })),
          };
        }
        if (/rescore-history/.test(q)) {
          return { results: rescores.filter((r) => r.receipt_id === bound[0]) };
        }
        if (/steer-aggregate/.test(q)) {
          return {
            results: receipts
              .filter((r) => !Number(r.isolated))
              .map((r) => ({ label: r.label, challenge_text: r.challenge_text, isolated: r.isolated })),
          };
        }
        if (/FROM receipts WHERE isolated=0/.test(q)) {
          const limit = Number(bound[0]) || 5;
          const offset = Number(bound[1]) || 0;
          const rows = receipts
            .filter((r) => !Number(r.isolated))
            .slice()
            .sort((a, b) => String(b.created_utc || "").localeCompare(String(a.created_utc || "")));
          return { results: rows.slice(offset, offset + limit) };
        }
        if (/FROM ledger/.test(q)) {
          return { results: ledger };
        }
        return { results: [] };
      },
      async run() {
        if (/INSERT INTO receipt_rescores/.test(q)) {
          const cols = (q.match(/INSERT INTO receipt_rescores\(([^)]+)\)/i) || ["", ""])[1]
            .split(",")
            .map((c) => c.trim());
          const row = {};
          cols.forEach((c, i) => {
            row[c] = bound[i];
          });
          rescores.push(row);
        }
        if (/INSERT INTO receipts/.test(q)) {
          const cols = (q.match(/INSERT INTO receipts\(([^)]+)\)/i) || ["", ""])[1]
            .split(",")
            .map((c) => c.trim());
          const row = {};
          cols.forEach((c, i) => {
            row[c] = bound[i];
          });
          receipts.push(row);
        }
        if (/INSERT INTO ledger/.test(q)) {
          ledger.push({
            sequence: bound[0],
            timestamp_utc: bound[1],
            action: bound[2],
            payload_json: bound[3],
            previous_hash: bound[4],
            entry_hash: bound[5],
          });
        }
        if (/INSERT INTO metadata/.test(q) || /ON CONFLICT\(key\)/.test(q)) {
          metadata.set(String(bound[0]), String(bound[1]));
        }
        if (/INSERT INTO heartbeats/.test(q)) {
          heartbeats.set(String(bound[0]), { last_utc: bound[1], last_ms: bound[2] });
        }
        if (/DELETE FROM heartbeats/.test(q)) {
          /* keep test rows */
        }
        if (/INSERT INTO submit_guard/.test(q)) {
          if (opts.guardWriteError) throw new Error("d1 write failed");
          if (opts.guardHashWriteError && bound[0] === "hash") throw new Error("d1 hash write failed");
          if (opts.guardWriteHang) {
            return new Promise((resolve) => {
              releaseHang = () => resolve({ success: true });
            });
          }
          if (Object.prototype.hasOwnProperty.call(opts, "guardWriteResult")) {
            return opts.guardWriteResult;
          }
          if (opts.guardWriteDelayMs) {
            await new Promise((resolve) => setTimeout(resolve, opts.guardWriteDelayMs));
          }
          guard.set(gkey(bound[0], bound[1]), { last_ms: bound[2], count: bound[3] });
        }
        if (/DELETE FROM submit_guard/.test(q)) {
          if (opts.guardDeleteHang) return hangUntilAbort(guardSignal);
          const cut = Number(bound[0]) || 0;
          for (const [k, v] of guard) {
            if (v.last_ms < cut) guard.delete(k);
          }
        }
        return { success: true };
      },
    };
    return stmt;
  }

  return {
    env: {
      DB: {
        prepare,
        async batch(list) {
          return Promise.all((list || []).map(() => ({})));
        },
      },
      MESH_PROBE_ORIGIN: false,
    },
    receipts,
    ledger,
    heartbeats,
    guard,
    signals,
    metadata,
    releaseHang: () => releaseHang(),
  };
}

function jsonSubmit(body, extraHeaders) {
  const init = {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0",
      ...(extraHeaders || {}),
    },
  };
  if (body !== undefined) init.body = body === null ? "null" : JSON.stringify(body);
  return new Request("https://godlock.uk/submit", init);
}

async function postSubmit(env, body, extraHeaders) {
  return worker.fetch(jsonSubmit(body, extraHeaders), env);
}

describe("challenge text validation", () => {
  it("refuses null, missing, empty, and whitespace-ish text before any score", () => {
    assert.equal(validateChallengeText(null).code, REFUSE.NULL_ARG);
    assert.equal(validateChallengeText(undefined).code, REFUSE.NULL_ARG);
    assert.equal(validateChallengeText("").code, REFUSE.EMPTY_TEXT);
    assert.equal(validateChallengeText("   ").code, REFUSE.EMPTY_TEXT);
    assert.equal(validateChallengeText("\n\t").code, REFUSE.EMPTY_TEXT);
    assert.equal(validateChallengeText("\u200b").code, REFUSE.EMPTY_TEXT);
    assert.equal(inspectChallengeBody({}).code, REFUSE.NULL_ARG);
    assert.equal(inspectChallengeBody({ text: null }).code, REFUSE.NULL_ARG);
    assert.equal(inspectChallengeBody(null).code, REFUSE.NULL_ARG);
    assert.equal(inspectChallengeBody({ text: "" }).code, REFUSE.EMPTY_TEXT);
    assert.equal(visibleChallengeText("  hi  "), "hi");
    const ok = validateChallengeText(VALID);
    assert.equal(ok.ok, true);
    assert.equal(ok.text, VALID);
  });

  it("reads a form field the same way as JSON text", () => {
    const form = {
      has(k) {
        return k === "text";
      },
      get() {
        return "   ";
      },
    };
    assert.equal(inspectChallengeForm(form).code, REFUSE.EMPTY_TEXT);
    const missing = { has() { return false; }, get() { return null; } };
    assert.equal(inspectChallengeForm(missing).code, REFUSE.NULL_ARG);
  });
});

describe("POST /submit refuses empty/null and does not archive", () => {
  const cases = [
    { name: "empty object", body: {}, code: REFUSE.NULL_ARG },
    { name: "text null", body: { text: null }, code: REFUSE.NULL_ARG },
    { name: "body null", body: null, code: REFUSE.NULL_ARG },
    { name: "empty string", body: { text: "" }, code: REFUSE.EMPTY_TEXT },
    { name: "whitespace", body: { text: "  \n\t  " }, code: REFUSE.EMPTY_TEXT },
  ];

  for (const c of cases) {
    it("refuses " + c.name + " with " + c.code, async () => {
      const rec = submitEnv();
      const res = await postSubmit(rec.env, c.body);
      assert.equal(res.status, 400);
      const j = await res.json();
      assert.equal(j.ok, false);
      assert.equal(j.code, c.code);
      assert.equal(j.scored, false);
      assert.equal(j.archived, false);
      assert.equal(j.author, "Aziel Eliab");
      assert.equal(j.product, "GodLock");
      assert.equal(j.id, undefined);
      assert.doesNotMatch(JSON.stringify(j), /uploads/i);
      assert.doesNotMatch(JSON.stringify(j), /1 Chronicles 15:20/);
      assert.equal(rec.receipts.length, 0);
      assert.equal(rec.ledger.length, 0);
      assert.equal(rec.heartbeats.size, 0);
      assert.equal(rec.metadata.get("uses"), "0");
      assert.ok(!rec.receipts.some((r) => r.text_sha256 === EMPTY_SHA256));
    });
  }

  it("refuses a form with empty text", async () => {
    const rec = submitEnv();
    const res = await worker.fetch(new Request("https://godlock.uk/submit", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0",
      },
      body: "text=",
    }), rec.env);
    assert.equal(res.status, 400);
    const j = await res.json();
    assert.equal(j.code, REFUSE.EMPTY_TEXT);
    assert.equal(rec.receipts.length, 0);
  });

  it("processSubmit throws and does not insert for empty/null", async () => {
    const rec = submitEnv();
    await assert.rejects(() => processSubmit(rec.env, ""), (err) => {
      assert.equal(err.refused, true);
      assert.equal(err.code, REFUSE.EMPTY_TEXT);
      return true;
    });
    await assert.rejects(() => processSubmit(rec.env, null), (err) => {
      assert.equal(err.code, REFUSE.NULL_ARG);
      return true;
    });
    assert.equal(rec.receipts.length, 0);
    assert.equal(rec.ledger.length, 0);
  });
});

describe("POST /submit still scores one valid challenge", () => {
  it("archives a real challenge and scores it with TRIAD_V3", async () => {
    const rec = submitEnv();
    const res = await postSubmit(rec.env, { text: VALID });
    assert.equal(res.status, 200);
    const j = await res.json();
    assert.equal(j.ok, true);
    assert.equal(!!j.isolated, false);
    assert.ok(j.id);
    assert.equal(j.challenge_text, VALID);
    assert.equal(j.text_sha256, sha256hex(VALID));
    assert.notEqual(j.text_sha256, EMPTY_SHA256);
    const card = scoreCard(scoreDebateText(VALID, sha256hex(VALID)), VALID);
    assert.equal(j.label, HEADLINE_LABEL);
    assert.equal(j.headline, card.headline);
    assert.equal(j.score_after, card.headline);
    assert.ok(j.headline >= 25 && j.headline <= 75);
    assert.equal(j.residual, 100 - j.headline);
    assert.equal(j.triad_display, card.triad);
    assert.equal(j.triad_display, Math.round(Number(j.triad_combined) * 100));
    assert.equal(j.mesh, card.mesh);
    assert.equal(j.debate, card.debate);
    assert.equal(j.dual_mesh, card.dual);
    assert.match(j.percents, /Headline /);
    assert.match(j.percents, /Triad /);
    assert.match(j.percents, /Mesh /);
    assert.match(j.percents, /Debate /);
    assert.match(j.percents, /Residual /);
    assert.equal(j.rescore.reason, "initial");
    assert.ok(Number.isInteger(j.score_after));
    assert.equal(j.residual, 100 - j.score_after);
    assert.equal(j.author, undefined);
    assert.equal(rec.receipts.length, 1);
    assert.ok(rec.ledger.some((e) => e.action === "SUBMIT"));
    assert.equal(publicPayload(rec.receipts[0]).challenge_text, VALID);
    assert.equal(j.classification.primary, "intelligent_design");
    assert.equal(j.classification.text_retained, true);
    assert.equal(j.classification.weights.intelligent_design, 1);
    assert.equal(j.weighing, undefined);
    assert.equal(j.stats.steer_leader, "intelligent_design");
    assert.equal(j.stats.scales.intelligent_design, 100);
    assert.equal(j.stats.scales.undecided, 0);
    assert.equal(j.stats.current_score, j.score_after);
    assert.equal(j.stats.residual, j.residual);
    assert.equal(j.stats.headline_last, j.headline);
    assert.equal(j.stats.mesh_score, card.dual);
    assert.equal(j.stats.triad_display, j.triad_display);
    assert.equal(j.content_sha256, hashReceipt(rec.receipts[0]));
    assert.doesNotMatch(JSON.stringify(j), /INTERNAL_CRITERIA|weighing|bootstrap lock/i);
    const submitEntry = rec.ledger.find((e) => e.action === "SUBMIT");
    const payload = JSON.parse(submitEntry.payload_json);
    assert.equal(payload.classification, undefined);
    assert.equal(payload.steer, undefined);
    const visible = homeBody({
      stats: {
        current_score: j.score_after,
        residual: j.residual,
        triad_display: j.score_after,
        meter_remainder: j.residual,
        steer: j.stats.steer,
      },
      latest: rec.receipts[0],
      prior: [],
    });
    assert.match(visible, /id="steer"/);
    assert.match(visible, /Steering toward: Intelligent design/);
    assert.match(visible, /Godlock\. The Debate Site of Intelligent Design/);
    assert.match(visible, /id="stat-current-score">/);
    assert.doesNotMatch(visible, /Score floor 33\.3/);
    assert.doesNotMatch(visible, /Yes, No, Let's review, or Interesting/);
    assert.doesNotMatch(visible, /1 Chronicles 15:20/);
    assert.doesNotMatch(visible, /uploads/i);
  });

  it("rescores the prior receipt named by a later question and keeps the old row", async () => {
    const rec = submitEnv();
    const first = await postSubmit(rec.env, { text: VALID });
    assert.equal(first.status, 200);
    const earlier = await first.json();
    const follow = "Please look again at receipt " + earlier.id + ". The genetic code mapping table is still the question.";
    const second = await postSubmit(rec.env, { text: follow });
    assert.equal(second.status, 200);
    const later = await second.json();
    assert.match(later.explanation, new RegExp("Rescored earlier receipts: " + earlier.id));
    assert.equal(rec.receipts.length, 2);
    assert.equal(rec.receipts[0].score_after, earlier.score_after);
    assert.ok(rec.ledger.some((e) => e.action === "RESCORE"));
    const home = await worker.fetch(new Request("https://godlock.uk/", {
      headers: { "User-Agent": "Mozilla/5.0" },
    }), rec.env);
    const html = await home.text();
    assert.match(html, /Earlier receipt was rescored/);
    assert.match(html, /is kept on the original receipt|was not rewritten/);
    assert.match(html, /Godlock\. The Debate Site of Intelligent Design/);
    assert.match(html, /id="stat-current-score">/);
    assert.match(html, /id="steer"/);
  });
});

describe("submit anti-spam", () => {
  it("rejects the same sha256 inside the short window", async () => {
    const rec = submitEnv();
    const first = await postSubmit(rec.env, { text: VALID }, { "CF-Connecting-IP": "203.0.113.9" });
    assert.equal(first.status, 200);
    const second = await postSubmit(rec.env, { text: VALID }, { "CF-Connecting-IP": "203.0.113.9" });
    assert.equal(second.status, 429);
    assert.ok(second.headers.get("Retry-After"));
    const j = await second.json();
    assert.equal(j.ok, false);
    assert.equal(j.code, REFUSE.DUP_TEXT);
    assert.equal(j.archived, false);
    assert.equal(rec.receipts.length, 1);
  });

  it("rate-limits a fingerprint after the window max", async () => {
    const rec = submitEnv();
    const req = new Request("https://godlock.uk/submit", {
      method: "POST",
      headers: { "User-Agent": "Mozilla/5.0", "CF-Connecting-IP": "198.51.100.7" },
    });
    const fp = submitFingerprint(req);
    assert.equal(fp.length, 32);
    const now = Date.now();
    for (let i = 0; i < SUBMIT_RATE_MAX; i++) {
      const g = await checkSubmitGuard(rec.env, req, "challenge body " + i, now);
      assert.equal(g.ok, true);
    }
    const blocked = await checkSubmitGuard(rec.env, req, "challenge body overflow", now);
    assert.equal(blocked.ok, false);
    assert.equal(blocked.code, REFUSE.RATE_LIMIT);
    assert.equal(blocked.status, 429);
    assert.ok(blocked.retryAfter >= 1);
  });

  it("refuses the submission when the counter cannot be stored", async () => {
    const rec = submitEnv({ guardWriteError: true });
    const res = await postSubmit(rec.env, { text: VALID }, { "CF-Connecting-IP": "203.0.113.61" });
    assert.equal(res.status, 503);
    const j = await res.json();
    assert.equal(j.ok, false);
    assert.equal(j.code, REFUSE.GUARD_UNAVAILABLE);
    assert.equal(j.scored, false);
    assert.equal(j.archived, false);
    assert.doesNotMatch(JSON.stringify(j), /d1 write failed/i);
    assert.equal(rec.receipts.length, 0);
    assert.equal(rec.ledger.length, 0);
  });

  it("refuses the submission when the counter cannot be read", async () => {
    const rec = submitEnv({ guardReadError: true });
    const res = await postSubmit(rec.env, { text: VALID }, { "CF-Connecting-IP": "203.0.113.62" });
    assert.equal(res.status, 503);
    const j = await res.json();
    assert.equal(j.ok, false);
    assert.equal(j.code, REFUSE.GUARD_UNAVAILABLE);
    assert.equal(j.archived, false);
    assert.doesNotMatch(JSON.stringify(j), /d1 read failed/i);
    assert.equal(rec.receipts.length, 0);
    assert.equal(rec.ledger.length, 0);
  });

  it("refuses the submission when the counter write result is empty, null, or undefined", async () => {
    const cases = [
      { label: "empty", result: {} },
      { label: "null", result: null },
      { label: "undefined", result: undefined },
    ];
    for (const [index, item] of cases.entries()) {
      const rec = submitEnv({ guardWriteResult: item.result });
      const res = await postSubmit(rec.env, { text: VALID }, { "CF-Connecting-IP": "203.0.113." + (71 + index) });
      assert.equal(res.status, 503, item.label);
      const j = await res.json();
      assert.equal(j.ok, false, item.label);
      assert.equal(j.code, REFUSE.GUARD_UNAVAILABLE, item.label);
      assert.equal(j.scored, false, item.label);
      assert.equal(j.archived, false, item.label);
      assert.doesNotMatch(JSON.stringify(j), /submit guard write rejected/i);
      assert.equal(rec.receipts.length, 0, item.label);
      assert.equal(rec.ledger.length, 0, item.label);
      assert.equal(rec.guard.size, 0, item.label);
    }
  });

  it("refuses a counter write unless success is boolean true", async () => {
    const cases = [
      { label: "string true", result: { success: "true" } },
      { label: "number 1", result: { success: 1 } },
    ];
    for (const [index, item] of cases.entries()) {
      const rec = submitEnv({ guardWriteResult: item.result });
      const res = await postSubmit(rec.env, { text: VALID }, { "CF-Connecting-IP": "203.0.113." + (74 + index) });
      assert.equal(res.status, 503, item.label);
      const j = await res.json();
      assert.equal(j.ok, false, item.label);
      assert.equal(j.code, REFUSE.GUARD_UNAVAILABLE, item.label);
      assert.equal(j.archived, false, item.label);
      assert.equal(item.result.success !== true, true, item.label);
      assert.equal(rec.receipts.length, 0, item.label);
      assert.equal(rec.ledger.length, 0, item.label);
    }
  });

  it("refuses when the IP counter write fails on the rate-only path", async () => {
    const unrelated = "The quarterly earnings of the retail sector beat estimates after the holiday season in London.";
    const rec = submitEnv({ guardWriteResult: {} });
    const res = await postSubmit(rec.env, { text: unrelated }, { "CF-Connecting-IP": "203.0.113.76" });
    assert.equal(res.status, 503);
    const j = await res.json();
    assert.equal(j.ok, false);
    assert.equal(j.code, REFUSE.GUARD_UNAVAILABLE);
    assert.notEqual(j.code, REFUSE.NOT_RELATIVE);
    assert.equal(j.archived, false);
    assert.equal(rec.receipts.length, 0);
    assert.equal(rec.ledger.length, 0);
    assert.equal(rec.guard.size, 0);
  });

  it("refuses when the counter write does not finish in time", async () => {
    assert.equal(GUARD_WRITE_TIMEOUT_MS > 0, true);
    const rec = submitEnv({ guardWriteHang: true });
    const req = new Request("https://godlock.uk/submit", {
      method: "POST",
      headers: { "User-Agent": "Mozilla/5.0", "CF-Connecting-IP": "203.0.113.77" },
    });
    const hung = await checkSubmitGuard(rec.env, req, VALID, Date.now(), { writeTimeoutMs: 30 });
    rec.releaseHang();
    assert.equal(hung.ok, false);
    assert.equal(hung.code, REFUSE.GUARD_UNAVAILABLE);
    assert.equal(hung.status, 503);
    assert.doesNotMatch(hung.error, /timed out/i);
    assert.equal(rec.receipts.length, 0);
    assert.equal(rec.guard.size, 0);
  });

  it("refuses a submission when the counter store is missing", async () => {
    const req = new Request("https://godlock.uk/submit", {
      method: "POST",
      headers: { "User-Agent": "Mozilla/5.0", "CF-Connecting-IP": "203.0.113.63" },
    });
    const missing = await checkSubmitGuard({}, req, VALID);
    assert.equal(missing.ok, false);
    assert.equal(missing.code, REFUSE.GUARD_UNAVAILABLE);
    assert.equal(missing.status, 503);
  });

  it("refuses when the hash counter write fails and does not archive", async () => {
    const rec = submitEnv({ guardHashWriteError: true });
    const res = await postSubmit(rec.env, { text: VALID }, { "CF-Connecting-IP": "203.0.113.81" });
    assert.equal(res.status, 503);
    const j = await res.json();
    assert.equal(j.ok, false);
    assert.equal(j.code, REFUSE.GUARD_UNAVAILABLE);
    assert.equal(j.scored, false);
    assert.equal(j.archived, false);
    assert.doesNotMatch(JSON.stringify(j), /d1 hash write failed/i);
    assert.equal(rec.receipts.length, 0);
    assert.equal(rec.ledger.length, 0);
    assert.equal(rec.guard.has("hash\0" + sha256hex(VALID)), false);
  });

  it("clears the guard timer so a finished attempt cannot abort later", async () => {
    const rec = submitEnv();
    const req = new Request("https://godlock.uk/submit", {
      method: "POST",
      headers: { "User-Agent": "Mozilla/5.0", "CF-Connecting-IP": "203.0.113.82" },
    });
    const result = await checkSubmitGuard(rec.env, req, VALID, Date.now(), { writeTimeoutMs: 40 });
    assert.equal(result.ok, true);
    assert.ok(rec.signals.some((item) => item.op === "delete"));
    assert.ok(rec.signals.some((item) => item.op === "read" && item.kind === "ip"));
    assert.ok(rec.signals.some((item) => item.op === "read" && item.kind === "hash"));
    assert.ok(rec.signals.some((item) => item.op === "write" && item.kind === "ip"));
    assert.ok(rec.signals.some((item) => item.op === "write" && item.kind === "hash"));
    await new Promise((resolve) => setTimeout(resolve, 80));
    assert.equal(result.ok, true);
    for (const item of rec.signals) {
      assert.equal(item.signal.aborted, false, item.op + " " + item.kind);
    }
  });

  it("keeps a positive default timeout and still accepts a short counter write", async () => {
    assert.equal(GUARD_WRITE_TIMEOUT_MS, 5000);
    const seen = [];
    const original = globalThis.setTimeout;
    globalThis.setTimeout = function (fn, ms, ...args) {
      seen.push(ms);
      return original(fn, ms, ...args);
    };
    try {
      const rec = submitEnv();
      const req = new Request("https://godlock.uk/submit", {
        method: "POST",
        headers: { "User-Agent": "Mozilla/5.0", "CF-Connecting-IP": "203.0.113.83" },
      });
      const fast = await checkSubmitGuard(rec.env, req, VALID, Date.now());
      assert.equal(fast.ok, true);
      assert.ok(seen.filter((ms) => ms === 5000).length >= 5);
      assert.equal(seen.includes(0), false);
      assert.equal(seen.includes(undefined), false);
    } finally {
      globalThis.setTimeout = original;
    }
    const slowEnv = submitEnv({ guardWriteDelayMs: 40 });
    const slowReq = new Request("https://godlock.uk/submit", {
      method: "POST",
      headers: { "User-Agent": "Mozilla/5.0", "CF-Connecting-IP": "203.0.113.84" },
    });
    const delayed = await checkSubmitGuard(slowEnv.env, slowReq, VALID, Date.now());
    assert.equal(delayed.ok, true);
    assert.equal(delayed.code, undefined);
    assert.ok(slowEnv.guard.size >= 1);
  });

  it("refuses when a guard read or the cleanup delete does not finish", async () => {
    const cases = [
      { label: "delete", opts: { guardDeleteHang: true }, op: "delete", kind: undefined },
      { label: "ip read", opts: { guardReadHang: true }, op: "read", kind: "ip" },
      { label: "hash read", opts: { guardHashReadHang: true }, op: "read", kind: "hash" },
    ];
    for (const [index, item] of cases.entries()) {
      const rec = submitEnv(item.opts);
      const req = new Request("https://godlock.uk/submit", {
        method: "POST",
        headers: { "User-Agent": "Mozilla/5.0", "CF-Connecting-IP": "203.0.113." + (90 + index) },
      });
      const started = Date.now();
      const hung = await checkSubmitGuard(rec.env, req, VALID, Date.now(), { writeTimeoutMs: 30 });
      const elapsed = Date.now() - started;
      assert.ok(elapsed < 1000, item.label + " " + elapsed);
      assert.equal(hung.ok, false, item.label);
      assert.equal(hung.code, REFUSE.GUARD_UNAVAILABLE, item.label);
      assert.equal(hung.status, 503, item.label);
      assert.equal(hung.error, "Submit protection could not be recorded. Nothing was scored or archived.", item.label);
      assert.doesNotMatch(hung.error, /timed out/i, item.label);
      const hit = rec.signals.find((entry) => entry.op === item.op && (item.kind === undefined || entry.kind === item.kind));
      assert.ok(hit, item.label);
      assert.equal(hit.signal.aborted, true, item.label);
      assert.equal(rec.receipts.length, 0, item.label);
      assert.equal(rec.ledger.length, 0, item.label);
      await new Promise((resolve) => setTimeout(resolve, 20));
      assert.equal(hung.ok, false, item.label);
    }
  });
});

describe("POST /submit refuses arguments that are not relative to intelligent design", () => {
  const unrelated = "The quarterly earnings of the retail sector beat estimates after the holiday season in London.";

  it("does not queue, score, or archive an unrelated argument", async () => {
    const rec = submitEnv();
    const res = await postSubmit(rec.env, { text: unrelated });
    assert.equal(res.status, 400);
    const j = await res.json();
    assert.equal(j.ok, false);
    assert.equal(j.code, REFUSE.NOT_RELATIVE);
    assert.equal(j.scored, false);
    assert.equal(j.archived, false);
    assert.equal(j.queued, false);
    assert.equal(j.accepted, false);
    assert.equal(j.relative_to_intelligent_design, false);
    assert.match(j.error, /not relative to intelligent design/);
    assert.match(j.error, /not accepted for debate/);
    assert.equal(j.id, undefined);
    assert.equal(rec.receipts.length, 0);
    assert.equal(rec.ledger.length, 0);
    assert.equal(rec.metadata.get("uses"), "0");
  });

  it("repeats the same refusal instead of a duplicate-text code", async () => {
    const rec = submitEnv();
    const headers = { "CF-Connecting-IP": "203.0.113.40" };
    const first = await postSubmit(rec.env, { text: unrelated }, headers);
    const second = await postSubmit(rec.env, { text: unrelated }, headers);
    assert.equal(first.status, 400);
    assert.equal(second.status, 400);
    assert.equal((await second.json()).code, REFUSE.NOT_RELATIVE);
    assert.equal(rec.receipts.length, 0);
  });

  it("still rate-limits a flood of unrelated arguments", async () => {
    const rec = submitEnv();
    const headers = { "CF-Connecting-IP": "203.0.113.41" };
    for (let i = 0; i < SUBMIT_RATE_MAX; i++) {
      const res = await postSubmit(rec.env, { text: unrelated + " note " + i }, headers);
      assert.equal(res.status, 400);
      assert.equal((await res.json()).code, REFUSE.NOT_RELATIVE);
    }
    const blocked = await postSubmit(rec.env, { text: unrelated + " overflow" }, headers);
    assert.equal(blocked.status, 429);
    assert.equal((await blocked.json()).code, REFUSE.RATE_LIMIT);
    assert.equal(rec.receipts.length, 0);
  });

  it("processSubmit throws before any insert", async () => {
    const rec = submitEnv();
    await assert.rejects(() => processSubmit(rec.env, unrelated), (err) => {
      assert.equal(err.code, REFUSE.NOT_RELATIVE);
      assert.equal(err.queued, false);
      assert.equal(err.accepted, false);
      return true;
    });
    assert.equal(rec.receipts.length, 0);
    assert.equal(rec.ledger.length, 0);
  });

  it("refuses off-topic uses of designer, watchmaker, fine-tuning, and creationist", async () => {
    const cases = [
      "The designer of the iPhone changed the holiday market in London this quarter after the earnings report.",
      "The watchmaker repaired the clock on Baker Street before the evening concert.",
      "Fine-tuning the guitar before the concert in London took the whole afternoon and the audience waited.",
      "The creationist bakery sold bread in London after the holiday rush.",
      "intelligent design aaaaaaaaaa",
      "The quarterly earnings of the retail sector beat estimates. Intelligent design. The holiday season in London was busy.",
    ];
    for (const text of cases) {
      const rec = submitEnv();
      const res = await postSubmit(rec.env, { text });
      assert.equal(res.status, 400, text);
      const j = await res.json();
      assert.equal(j.ok, false, text);
      assert.equal(j.code, REFUSE.NOT_RELATIVE, text);
      assert.equal(j.queued, false, text);
      assert.equal(j.scored, false, text);
      assert.equal(j.archived, false, text);
      assert.equal(j.accepted, false, text);
      assert.equal(j.relative_to_intelligent_design, false, text);
      assert.equal(j.id, undefined, text);
      assert.equal(rec.receipts.length, 0, text);
      assert.equal(rec.ledger.length, 0, text);
    }
  });

  it("refuses the same argument on POST / and on the challenge and body keys", async () => {
    const text = "The watchmaker repaired the clock on Baker Street before the evening concert.";
    for (const body of [{ text }, { challenge: text }, { body: text }]) {
      const rec = submitEnv();
      const res = await worker.fetch(new Request("https://godlock.uk/", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0",
        },
        body: JSON.stringify(body),
      }), rec.env);
      assert.equal(res.status, 400);
      const j = await res.json();
      assert.equal(j.code, REFUSE.NOT_RELATIVE);
      assert.equal(rec.receipts.length, 0);
      assert.equal(rec.ledger.length, 0);
    }
  });

  it("shows the refusal on an HTML form post and does not archive", async () => {
    const rec = submitEnv();
    const text = "Fine-tuning the guitar before the concert in London took the whole afternoon and the audience waited.";
    const res = await worker.fetch(new Request("https://godlock.uk/submit", {
      method: "POST",
      headers: {
        Accept: "text/html",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0",
      },
      body: "text=" + encodeURIComponent(text),
    }), rec.env);
    assert.equal(res.status, 400);
    assert.match(res.headers.get("Content-Security-Policy") || "", /default-src 'none'/);
    const html = await res.text();
    assert.match(html, /id="challenge-error"/);
    assert.match(html, /not relative to intelligent design/);
    assert.match(html, /not accepted for debate/);
    assert.match(html, /GODLOCK-NOT-RELATIVE/);
    assert.match(html, /Nothing was queued, scored, or archived/);
    assert.equal(rec.receipts.length, 0);
    assert.equal(rec.ledger.length, 0);
  });

  it("accepts an HTML form post that is relative and still hash-chains it", async () => {
    const rec = submitEnv();
    const res = await worker.fetch(new Request("https://godlock.uk/", {
      method: "POST",
      headers: {
        Accept: "text/html",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0",
      },
      body: "text=" + encodeURIComponent(VALID),
    }), rec.env);
    assert.equal(res.status, 303);
    assert.match(res.headers.get("Location") || "", /\/\?r=/);
    assert.equal(rec.receipts.length, 1);
    assert.equal(rec.receipts[0].challenge_text, VALID);
    const submit = rec.ledger.find((e) => e.action === "SUBMIT");
    assert.ok(submit);
    const payload = JSON.parse(submit.payload_json);
    assert.equal(payload.text_sha256, sha256hex(VALID));
    assert.equal(payload.debate, scoreCard(scoreDebateText(VALID, sha256hex(VALID)), VALID).debate);
  });
});

describe("submit docs stay honest", () => {
  it("lists refuse codes on OpenAPI /submit", () => {
    const spec = siteOpenApi();
    const post = spec.paths["/submit"].post;
    assert.ok(post.responses["400"]);
    assert.match(post.responses["400"].description, /GODLOCK-NULL-ARG/);
    assert.match(post.responses["400"].description, /GODLOCK-EMPTY-TEXT/);
    assert.match(post.responses["400"].description, /GODLOCK-NOT-RELATIVE/);
    assert.match(post.summary, /relative to intelligent design/);
    assert.match(post.responses["429"].description, /GODLOCK-RATE-LIMIT/);
    assert.match(post.responses["429"].description, /GODLOCK-DUP-TEXT/);
    assert.match(post.responses["503"].description, /GODLOCK-GUARD-UNAVAILABLE/);
  });
});
