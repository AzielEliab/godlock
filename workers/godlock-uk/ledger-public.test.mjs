import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ZERO,
  canonicalJson,
  checkPublicLedgerEntry,
  hashPayload,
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
});
