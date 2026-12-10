import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ZERO,
  canonicalJson,
  checkPublicLedgerEntry,
  hashPayload,
  ledgerKeyName,
  ledgerKeyRedacted,
  publicEntry,
  publicLedgerPayload,
} from "./src/ledger.js";
import { receiptBody, verifyBody } from "./src/ui.js";

const STORED_AT = "2026-12-10T00:00:00.000Z";

function storedRow(payload, sequence = 1) {
  const entry = {
    sequence,
    timestamp_utc: STORED_AT,
    action: "SUBMIT",
    payload,
    previous_hash: ZERO,
  };
  return {
    sequence,
    timestamp_utc: STORED_AT,
    action: "SUBMIT",
    payload_json: canonicalJson(payload),
    previous_hash: ZERO,
    entry_hash: hashPayload(entry),
  };
}

describe("SEC-060 public ledger projection", () => {
  it("redacts sensitive keys at every depth and keeps the public hash claim accurate", () => {
    const stored = {
      label: "Yes",
      password: "top-secret-password",
      note: "INTERNAL_CRITERIA stays off the public ledger",
      nested: {
        token: "nested-token-value",
        salt_b64: "c2FsdA==",
        hash_b64: "aGFzaA==",
        weighing: { private: "do-not-publish-weighing" },
        child: {
          password: "deep-password",
          text: "bootstrap lock in a nested string",
        },
        list: [
          { token: "list-token" },
          "foundational determination nested",
        ],
      },
    };
    const row = storedRow(stored);
    const pub = publicEntry(row);
    const visible = JSON.stringify(pub);

    for (const secret of [
      "top-secret-password",
      "nested-token-value",
      "c2FsdA==",
      "aGFzaA==",
      "do-not-publish-weighing",
      "deep-password",
      "list-token",
      "INTERNAL_CRITERIA",
      "bootstrap lock",
      "foundational determination",
    ]) {
      assert.equal(visible.includes(secret), false, secret);
    }
    assert.equal(pub.payload.password, undefined);
    assert.equal(pub.payload.nested.token, undefined);
    assert.equal(pub.payload.nested.child.password, undefined);
    assert.equal(pub.payload.nested.list[0].token, undefined);
    assert.equal(pub.payload.nested.weighing, undefined);
    assert.match(pub.payload.note, /stays off the public ledger/);
    assert.match(pub.payload.nested.child.text, /in a nested string/);
    assert.match(pub.payload.nested.list[1], /nested/);

    assert.equal(pub.projection_equals_stored, false);
    assert.equal(pub.public_payload_hash, hashPayload(pub.payload));
    assert.equal(hashPayload({
      sequence: row.sequence,
      timestamp_utc: row.timestamp_utc,
      action: row.action,
      payload: stored,
      previous_hash: row.previous_hash,
    }), row.entry_hash);
    assert.notEqual(hashPayload({
      sequence: row.sequence,
      timestamp_utc: row.timestamp_utc,
      action: row.action,
      payload: pub.payload,
      previous_hash: row.previous_hash,
    }), row.entry_hash);

    const check = checkPublicLedgerEntry(pub);
    assert.equal(check.ok, true);
    assert.equal(check.entry_hash_covers, "stored");
    assert.equal(check.public_payload_hash_covers, "public projection");
    assert.equal(check.entry_hash_matches_public_payload, false);
    assert.equal(check.claim_ok, true);
    assert.match(pub.hash_scope, /public_payload_hash covers the public projection/);
    assert.match(pub.hash_scope, /entry_hash covers the stored canonical entry/);

    const html = receiptBody({
      id: "r1",
      row: {
        id: "r1",
        isolated: 0,
        label: "Yes",
        summary: "Stored summary",
        explanation: "Stored explanation",
        challenge_text: "A public question",
        score_before: 50,
        score_after: 50,
        residual: 50,
      },
      entries: [pub],
    });
    assert.match(html, /public_payload_hash covers that projection/);
    assert.match(html, /entry_hash covers the stored entry/);
    assert.match(html, /This projection is not the stored payload/);
    assert.match(html, new RegExp(pub.public_payload_hash));
    assert.doesNotMatch(html, /top-secret-password|nested-token-value|do-not-publish-weighing/);

    const verify = verifyBody({ report: { ok: true, entries: 1, ledger_head: row.entry_hash, errors: [] } });
    assert.match(verify, /The ledger is walked/);
    assert.match(verify, /recomputed from the stored canonical entry/);
    assert.match(verify, /public_payload_hash covers that projection/);
    assert.match(verify, /only when the projection left the payload unchanged/);
  });

  it("lets a projection that left the payload unchanged recompute entry_hash", () => {
    const stored = {
      receipt_id: "abc",
      label: "Yes",
      challenge_preview: "a token in the question",
      score_after: 50,
    };
    const row = storedRow(stored);
    const pub = publicEntry(row);
    assert.deepEqual(pub.payload, publicLedgerPayload(stored));
    assert.equal(pub.payload.challenge_preview, "a token in the question");
    assert.equal(pub.projection_equals_stored, true);
    assert.equal(pub.public_payload_hash, hashPayload(pub.payload));
    assert.equal(hashPayload({
      sequence: row.sequence,
      timestamp_utc: row.timestamp_utc,
      action: row.action,
      payload: pub.payload,
      previous_hash: row.previous_hash,
    }), row.entry_hash);
    const check = checkPublicLedgerEntry(pub);
    assert.equal(check.ok, true);
    assert.equal(check.entry_hash_matches_public_payload, true);
    assert.equal(check.claim_ok, true);
  });

  it("redacts key-name case variants and fragments without dropping ordinary keys", () => {
    const stored = {
      label: "Yes",
      author: "Aziel Eliab",
      note: "the word secret stays in this prose",
      text_sha256: "abc",
      content_sha256: "def",
      score_after: 50,
      challenge_preview: "a public question",
      receipt_id: "r1",
      summary: "kept summary",
      keyboard: "not-a-credential",
      nested: {
        Token: "case-token",
        TOKEN: "upper-token",
        api_token: "api-token-value",
        authToken: "auth-token-value",
        "x-api-key": "api-key-value",
        "X-Api-Key": "header-api-key",
        Authorization: "authz-value",
        password: "pw-lower",
        Password: "pw-mixed",
        secret: "sec-value",
        cookie: "cookie-value",
        bearer: "bearer-value",
        headers: {
          x_api_key: "underscore-key",
          ApiKey: "joined-key",
        },
        kept: {
          author: "still-author",
          label: "still-yes",
        },
      },
      token_count: "fragment-token-count",
      secretary: "fragment-secretary",
    };
    const pub = publicEntry(storedRow(stored));
    const visible = JSON.stringify(pub);
    for (const secret of [
      "case-token",
      "upper-token",
      "api-token-value",
      "auth-token-value",
      "api-key-value",
      "header-api-key",
      "authz-value",
      "pw-lower",
      "pw-mixed",
      "sec-value",
      "cookie-value",
      "bearer-value",
      "underscore-key",
      "joined-key",
      "fragment-token-count",
      "fragment-secretary",
    ]) {
      assert.equal(visible.includes(secret), false, secret);
    }
    assert.equal(pub.payload.author, "Aziel Eliab");
    assert.equal(pub.payload.note, "the word secret stays in this prose");
    assert.equal(pub.payload.text_sha256, "abc");
    assert.equal(pub.payload.content_sha256, "def");
    assert.equal(pub.payload.score_after, 50);
    assert.equal(pub.payload.challenge_preview, "a public question");
    assert.equal(pub.payload.receipt_id, "r1");
    assert.equal(pub.payload.summary, "kept summary");
    assert.equal(pub.payload.keyboard, "not-a-credential");
    assert.equal(pub.payload.nested.kept.author, "still-author");
    assert.equal(pub.payload.nested.kept.label, "still-yes");
    assert.deepEqual(pub.payload.nested.headers, {});
    assert.equal(pub.payload.token_count, undefined);
    assert.equal(pub.payload.secretary, undefined);
    assert.equal(ledgerKeyRedacted("Token"), true);
    assert.equal(ledgerKeyRedacted("api_token"), true);
    assert.equal(ledgerKeyRedacted("x-api-key"), true);
    assert.equal(ledgerKeyRedacted("Authorization"), true);
    assert.equal(ledgerKeyRedacted("author"), false);
    assert.equal(ledgerKeyRedacted("text_sha256"), false);
    assert.equal(ledgerKeyRedacted("keyboard"), false);
    assert.equal(ledgerKeyRedacted("token_count"), true);
    assert.equal(ledgerKeyRedacted("secretary"), true);
  });

  it("folds NFKC lookalikes and zero-width characters before the key check", () => {
    const fullwidth = (ascii) => Array.from(ascii).map((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 0x21 && code <= 0x7e ? String.fromCharCode(code + 0xfee0) : ch;
    }).join("");
    const fwToken = fullwidth("token");
    const fwPassword = fullwidth("PASSWORD");
    const zwspToken = "to\u200Bken";
    const zwjSecret = "se\u200Dcret";
    const zwApiKey = "api\u200B-\u200Dkey";
    const keptLabel = "la\u200Bbel";
    const cyrillicLookalike = "t\u043Eken";
    assert.equal(ledgerKeyName(fwToken), "token");
    assert.equal(ledgerKeyName(fwPassword), "password");
    assert.equal(ledgerKeyName(zwspToken), "token");
    assert.equal(ledgerKeyName(zwjSecret), "secret");
    assert.equal(ledgerKeyName(zwApiKey), "api-key");
    assert.equal(ledgerKeyName(keptLabel), "label");
    assert.equal(ledgerKeyRedacted(fwToken), true);
    assert.equal(ledgerKeyRedacted(zwspToken), true);
    assert.equal(ledgerKeyRedacted(zwjSecret), true);
    assert.equal(ledgerKeyRedacted(zwApiKey), true);
    assert.equal(ledgerKeyRedacted(keptLabel), false);
    assert.equal(ledgerKeyRedacted(cyrillicLookalike), false);
    const stored = {
      [fwToken]: "fw-token-value",
      [fwPassword]: "fw-password-value",
      [zwspToken]: "zwsp-token-value",
      [zwjSecret]: "zwj-secret-value",
      [zwApiKey]: "zw-api-key-value",
      [keptLabel]: "kept-label",
      author: "kept-author",
      nested: {
        [fullwidth("cookie")]: "fw-cookie-value",
        ["bear\u200Ber"]: "zwsp-bearer-value",
      },
      [cyrillicLookalike]: "cyrillic-lookalike-kept",
    };
    const visible = JSON.stringify(publicEntry(storedRow(stored)));
    for (const secret of [
      "fw-token-value",
      "fw-password-value",
      "zwsp-token-value",
      "zwj-secret-value",
      "zw-api-key-value",
      "fw-cookie-value",
      "zwsp-bearer-value",
    ]) {
      assert.equal(visible.includes(secret), false, secret);
    }
    assert.match(visible, /kept-label/);
    assert.match(visible, /kept-author/);
    assert.match(visible, /cyrillic-lookalike-kept/);
  });

  it("strips format characters, marks, and tag characters before the key check", () => {
    const samples = [
      ["BOM", 0xFEFF],
      ["word joiner", 0x2060],
      ["ZWJ", 0x200D],
      ["ZWNJ", 0x200C],
      ["ZWSP", 0x200B],
      ["combining acute", 0x0301],
      ["combining cedilla", 0x0327],
      ["enclosing circle", 0x20DD],
      ["enclosing square", 0x20DE],
      ["enclosing keycap", 0x20E3],
    ];
    for (let cp = 0x202A; cp <= 0x202E; cp++) samples.push(["bidi " + cp.toString(16), cp]);
    for (let cp = 0x2066; cp <= 0x2069; cp++) samples.push(["bidi " + cp.toString(16), cp]);
    for (const [label, cp] of samples) {
      const raw = "to" + String.fromCodePoint(cp) + "ken";
      assert.equal(ledgerKeyName(raw), "token", label);
      assert.equal(ledgerKeyRedacted(raw), true, label);
      const stored = { [raw]: label + "-secret", label: "kept-plain" };
      const visible = JSON.stringify(publicEntry(storedRow(stored)));
      assert.equal(visible.includes(label + "-secret"), false, label);
      assert.match(visible, /kept-plain/);
    }
    for (let cp = 0xE0000; cp <= 0xE007F; cp++) {
      const raw = "to" + String.fromCodePoint(cp) + "ken";
      assert.equal(ledgerKeyName(raw), "token", "tag " + cp.toString(16));
      assert.equal(ledgerKeyRedacted(raw), true, "tag " + cp.toString(16));
    }
    const noise = /[\p{Cf}\p{Mn}\p{Me}]/u;
    let seen = 0;
    for (let cp = 0; cp <= 0x10FFFF; cp++) {
      if (cp >= 0xD800 && cp <= 0xDFFF) continue;
      const ch = String.fromCodePoint(cp);
      if (!noise.test(ch)) continue;
      seen++;
      assert.equal(ledgerKeyName("to" + ch + "ken"), "token", "U+" + cp.toString(16));
    }
    assert.ok(seen >= 2000);
  });

  it("leaves plain visible letters unchanged, including non-Latin letters", () => {
    const names = ["label", "café", "niño", "токен", "中文", "あいう", "한글", "كتاب", "שלום", "ελληνικά"];
    for (const name of names) {
      assert.equal(ledgerKeyName(name), name.normalize("NFKC").toLowerCase(), name);
      assert.equal(ledgerKeyRedacted(name), false, name);
      const stored = { [name]: "kept-" + name };
      const pub = publicEntry(storedRow(stored));
      assert.equal(pub.payload[name], "kept-" + name, name);
      assert.equal(Object.keys(pub.payload).includes(name), true, name);
    }
    assert.equal(ledgerKeyName("tóken"), "tóken");
    assert.equal(ledgerKeyRedacted("tóken"), false);
    assert.equal(ledgerKeyName("la\uFEFFbel"), "label");
    assert.equal(ledgerKeyRedacted("la\uFEFFbel"), false);
    const ordinary = publicEntry(storedRow({ ["la\uFEFFbel"]: "kept-label" }));
    assert.equal(ordinary.payload["la\uFEFFbel"], "kept-label");
  });
});
