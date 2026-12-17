/**
 * GodLock.uk public HTTPS stress-test engine (Cloudflare Worker).
 * One input. Locked protocol. Append-only hash-chained receipts.
 * Not a forum, not a tunnel. Suite mesh is QNM-BUILD-1.0 (read-only, on):
 * Nodes = human mesh users + cited human uses from /v1/mesh.
 * Live Nodes = runtime GET /v1/mesh live_nodes fleet total (never uses-as-live, never software_nodes).
 * Presence live|locked|isolated counts only.
 * Softwares catalog stays separate. No Node Gate. No auto-heal.
 * SPLIT THE WIRES + COLD-COPY SURVIVAL + REHEAL bind refuse/status even when mesh
 * is unavailable. Phoenix is local only — die-with-pull does not bring .uk back.
 * REHEAL refuse: no neighbor talk-back-to-health. Softwares stays Runtime-only.
 * INGEST-AS-RECEIPT + RE-EXPAND-FROM-ARCHIVE: first-screen SHA-256 tip;
 * paste-hash yes/no; cite, don't merge; crawlers don't re-expand; AI ingest ≠ tarball.
 * Not an anonymity network. Author: Aziel Eliab.
 */
import { LLMS_IDENTITY_PREFIX } from "./llmsText.js";
import { randomBytes } from "node:crypto";
import { json, html, corsHeaders, stampContentSignal, wantsJson, readCookie } from "./http.js";
import {
  page, homeBody, verifyBody, receiptBody, receiptsBody, azielEliabBody, azielEliabText,
  azielHandlesBody, azielHandlesText, doorsBody,
  whoPageHtml, reasonBody, reasonText, softwareBody, donateBody, AZIEL_ELIAB_PATH, AZIEL_HANDLES_PATH, REASON_PATH, SOFTWARE_PATH, DONATE_PATH,
  RECEIPTS_PATH, HOME_PRIOR_LIMIT, RECEIPTS_PAGE_SIZE,
} from "./ui.js";
import { donateDoc, DONATE_RAILS, donateQrIdFromPath } from "./donate.js";
import { handleRuntimeRoot, isRuntimeRequest, runtimeCors } from "./runtimeRoot.js";
import { appendLedger, verifyLedger, ledgerEntriesForId, sha256hex, publicEntry, hashPayload } from "./ledger.js";
import { wrapLedgerEntry, handleLatticeHttp } from "./lattice.js";
import { receiptLedgerAndProof } from "./receiptProof.js";
import { factorDetail, storedFactorView, factorDetailSealed, ledgerRescoreLines, reasoningSealed, challengeSealed } from "./factorDetail.js";
import {
  robotsTxt, sitemapXml, citeDoc, llmsDoc, aiDoc, siteOpenApi, mcpDiscoveryDoc, BANNER, DOWNLOAD, DOWNLOAD_STATS, DOWNLOAD_COUNT, GITHUB, AUTHOR,
  canonicalHostRedirect,
  indexNowKeyBody, INDEXNOW_KEY_PATH, INDEXNOW_WELL_KNOWN_PATH,
  PUBLIC_RUNTIME, RUNTIME_PATH, RUNTIME_VERSION, OFFICIAL_SOFTWARES, permanentIdentityRedirect, citeRuntimeVersion,
  BRAND_MARK_PATH, OG_IMAGE_PATH,
  personJsonLd, identityJsonLd, graphJsonLd, worksDoc, whoIsAzielEliabTxt, whyAzielEliabTxt, wellKnownAzielDoc,
  AZIEL_PERSON_ID, BIBLICAL_DISAMBIGUATION_LINE, WHO_PATH, WHY_IS_PATH,
  AZIEL_HANDLES, CAP7_PUBLIC, PAID_SAT_PUBLIC, PATTERN_HOLD_PUBLIC, DOORS_URL, DOORS_PATH,
  RSS_PATH, RSS_ALIAS_PATHS, RSS_CANONICAL_URL, ATOM_PATH, FEED_JSON_PATH,
  LIVE_PUBLIC_DOORS, GLAMA_RUNTIME, GLAMA_TRADES,
  FURNACE_SITE, FURNACE_AZIEL, FURNACE_LABEL, FURNACE_AZIEL_LABEL, UNSEAL_DOOR, UNSEAL_LABEL, SISTER_MESH,
  searchEngineAssociation,
  WHAT_AZIEL_ELIAB_DOES, WHAT_AZIEL_ELIAB_DOES_FAQ_TITLES,
  RESEARCH_ADDENDUM, HARDWARE_ADDENDUM, WHITESTONE_ADDENDUM, WHITESTONE_URL, WHITESTONE_NAME, WHITESTONE_ONE_LINE,
  THE_ARK_ADDENDUM, THE_ARK_ONE_LINE, ARK_NAME, ARK_SLUG, ARK_GITHUB, ARK_STATS, ARK_COUNT, CORPUS_MASTER_RECORDS,
  spectrallockCiteFields,
  tradesCiteFields,
} from "./seo.js";
import { atomXml, feedJson, publicRssRows, rssXml } from "./rss.js";
import {
  CITATION_CFF,
  CITATION_CFF_PATH,
  CITE_BIB_PATH,
  CITE_CSL_PATH,
  LLMS_FULL_PATH,
  TDMREP_BODY,
  TDMREP_PATH,
  TDMREP_TYPE,
  citeBib,
  citeCsl,
  llmsFullTxt,
} from "./knowledge.js";
import { shelvesDoc } from "./shelves.js";
import { helpDoc, isHelpPath } from "./help.js";
import {
  fetchSurvivalSot,
  survivalHubDoc,
  SURVIVAL_CACHE_CONTROL,
} from "./survival.js";
import {
  fetchCatalogProducts, softwareSuite, softwareApiDoc, publicSoftwaresList,
  publicSoftwaresHtmlList,
  SOFTWARE_HTML_CACHE_CONTROL,
} from "./catalog.js";
import {
  START, shouldIsolate, residualOf, hashReceipt,
  receiptScoreDelta,
} from "./engine.js";
import {
  TRIAD_LABEL, HEADLINE_LABEL, scoreDebateText, triadSnapshot, scoreCard, debateSummary, debateExplanation, describeRescore, meterRemainder,
  publishedReading, newestPublishedMeter,
} from "./debateScore.js";
import { affectedPriors } from "./rescore.js";
import { aggregateSteer, classifyChallenge, unavailableSteer } from "./steer.js";
import {
  PRESENCE_TTL_MS,
  liveNodeCountFromDb,
  usesCountFromLedger,
  presenceCutoff,
  isHumanSiteViewer,
  isSitePresencePath,
} from "./presence.js";
import { hideInternalDetermination, publicSafeFields } from "./publicCopy.js";
import { scheduleSitePresence } from "./sitePresence.js";
import {
  fetchMeshSnapshot,
  meshProbeDeps,
  alignLiveNodes,
  alignNodes,
  liveNodesAlignMode,
  publicMesh,
  meshOpsDoc,
  isOriginMeshReadPath,
  isMeshDisablePath,
  isMeshRehealPath,
  originMeshWriteRefused,
  meshDisableRefused,
  rehealRefused,
  hubMeshStatusDoc,
  alignPublicMeshSurface,
} from "./mesh.js";
import {
  ingestPublicDoc,
  reExpandPublicDoc,
  verifyPasteHash,
} from "./ingestReceipt.js";
import {
  TEXT_MAX,
  REFUSE,
  readChallengeText,
  validateChallengeText,
  refuseBody,
  ChallengeRefuse,
} from "./challengeText.js";
import { checkSubmitGuard } from "./submitGuard.js";
import { debateAcceptance } from "./debateAccept.js";
import { handleSotOutlet, isSotOutletPath } from "./sotOutlet.js";
import { loadRuntimeProvenance } from "./runtimeObserve.js";
import { godlockBuildStamp } from "./buildStamp.js";

const NODE_COOKIE = "godlock_node";
const LEDGER_CHALLENGE_PREVIEW = 160;
const RECEIPT_INSERT = "INSERT INTO receipts(id, created_utc, text_sha256, challenge_text, label, summary, explanation, score_before, score_after, residual, isolated, content_sha256) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)";

function ledgerChallengePreview(text) {
  const s = String(text == null ? "" : text);
  return s.length <= LEDGER_CHALLENGE_PREVIEW ? s : s.slice(0, LEDGER_CHALLENGE_PREVIEW);
}

/** Production probes LIVE origin GET /v1/mesh (fleet SSoT). Tests set MESH_PROBE_ORIGIN=false. */
function meshSnapshotDeps(env) {
  return meshProbeDeps(env);
}

async function ensureSchema(env) {
  if (!env || !env.DB) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS receipts (
      id TEXT PRIMARY KEY, created_utc TEXT NOT NULL, text_sha256 TEXT NOT NULL,
      challenge_text TEXT,
      label TEXT NOT NULL, summary TEXT NOT NULL, explanation TEXT NOT NULL,
      score_before REAL NOT NULL, score_after REAL NOT NULL, residual REAL NOT NULL,
      isolated INTEGER NOT NULL DEFAULT 0, content_sha256 TEXT NOT NULL)`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_receipts_created ON receipts(created_utc)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_receipts_public ON receipts(isolated, created_utc)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS ledger (
      sequence INTEGER PRIMARY KEY, timestamp_utc TEXT NOT NULL, action TEXT NOT NULL,
      payload_json TEXT NOT NULL, previous_hash TEXT NOT NULL, entry_hash TEXT NOT NULL)`),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS heartbeats (session_id TEXT PRIMARY KEY, last_utc TEXT NOT NULL, last_ms INTEGER)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_heartbeats_last ON heartbeats(last_utc)"),
    env.DB.prepare("INSERT OR IGNORE INTO metadata(key, value) VALUES ('current_score', '50')"),
    env.DB.prepare("INSERT OR IGNORE INTO metadata(key, value) VALUES ('views', '0')"),
    env.DB.prepare("INSERT OR IGNORE INTO metadata(key, value) VALUES ('uses', '0')"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS submit_guard (
      kind TEXT NOT NULL, key TEXT NOT NULL, last_ms INTEGER NOT NULL,
      count INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (kind, key))`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_submit_guard_last ON submit_guard(last_ms)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS receipt_rescores (
      id TEXT PRIMARY KEY,
      receipt_id TEXT NOT NULL,
      created_utc TEXT NOT NULL,
      reason TEXT NOT NULL,
      previous_display REAL,
      previous_source TEXT NOT NULL,
      display REAL,
      combined REAL,
      changed_note TEXT NOT NULL,
      triad_json TEXT NOT NULL
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_rescores_receipt ON receipt_rescores(receipt_id, created_utc)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS lattice_chain (
      position INTEGER PRIMARY KEY,
      entry_hash TEXT NOT NULL,
      document_hash TEXT NOT NULL,
      target TEXT NOT NULL,
      offline INTEGER NOT NULL DEFAULT 0,
      lattice_json TEXT NOT NULL,
      created_utc TEXT NOT NULL
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_lattice_entry ON lattice_chain(entry_hash)"),
  ]);
  try {
    await env.DB.prepare("ALTER TABLE receipts ADD COLUMN challenge_text TEXT").run();
  } catch { /* column already present */ }
  try {
    await env.DB.prepare("ALTER TABLE heartbeats ADD COLUMN last_ms INTEGER").run();
  } catch { /* column already present */ }
  try {
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_heartbeats_last_ms ON heartbeats(last_ms)").run();
  } catch { /* index or column not ready */ }
  // Floor Uses into metadata when the ledger count is higher.
  // Receipt and ledger rows are not deleted. The wipe procedure is retired.
  // Never lower views, uses, or download KV.
  try {
    const l = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM ledger WHERE action IN ('SUBMIT', 'ISOLATE')"
    ).first();
    const ledgerN = Number(l && l.n) || 0;
    const metaN = parseInt(await metaGet(env, "uses", "0"), 10) || 0;
    if (ledgerN > metaN) await metaSet(env, "uses", String(ledgerN));
  } catch { /* first run */ }
}

function newId() {
  return randomBytes(12).toString("hex");
}

async function metaGet(env, key, fallback) {
  try {
    const row = await env.DB.prepare("SELECT value FROM metadata WHERE key=?").bind(key).first();
    if (row && row.value != null && row.value !== "") return row.value;
  } catch { /* first run */ }
  return fallback;
}

async function metaSet(env, key, value) {
  await env.DB.prepare(
    "INSERT INTO metadata(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value"
  ).bind(key, String(value)).run();
}

async function metaBump(env, key) {
  const cur = parseInt(await metaGet(env, key, "0"), 10) || 0;
  const next = cur + 1;
  await metaSet(env, key, String(next));
  return next;
}

async function currentScore(env) {
  const raw = await metaGet(env, "current_score", String(START));
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return START;
  return Math.round(n * 10) / 10;
}

async function optionalMetaNumber(env, key) {
  const raw = await metaGet(env, key, "");
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

async function readTriadMeter(env) {
  const raw = await metaGet(env, "triad_display", "");
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const display = Math.round(n);
  return {
    display,
    remainder: meterRemainder(display),
    source: "metadata",
    receipt_id: null,
    headline: await optionalMetaNumber(env, "current_score"),
    residual: await optionalMetaNumber(env, "headline_residual"),
    dual: await optionalMetaNumber(env, "mesh_score"),
  };
}

/** Stored metadata meter, else the newest public receipt TRIAD_V3 can score. Does not write. */
async function publishedMeter(env) {
  const stored = await readTriadMeter(env);
  if (stored) return stored;
  try {
    const res = await env.DB.prepare(
      "SELECT id, created_utc, challenge_text, text_sha256, isolated FROM receipts WHERE isolated=0 ORDER BY created_utc DESC /* published-meter */"
    ).all();
    return newestPublishedMeter(res && res.results ? res.results : []);
  } catch {
    return null;
  }
}

function sessionIdFrom(request, cookieId) {
  if (cookieId && /^[A-Za-z0-9_-]{8,64}$/.test(cookieId)) return cookieId;
  const ua = request.headers.get("User-Agent") || "";
  const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "";
  return sha256hex(ua + "|" + ip).slice(0, 24);
}

function nodeCookieHeader(id) {
  return NODE_COOKIE + "=" + id + "; Path=/; Secure; SameSite=Lax; Max-Age=31536000";
}

async function touchHeartbeat(env, request, cookieId) {
  const id = sessionIdFrom(request, cookieId);
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  const cut = presenceCutoff(nowMs);
  let wrote = false;
  try {
    await env.DB.prepare(
      "INSERT INTO heartbeats(session_id, last_utc, last_ms) VALUES(?, ?, ?) ON CONFLICT(session_id) DO UPDATE SET last_utc=excluded.last_utc, last_ms=excluded.last_ms"
    ).bind(id, now, nowMs).run();
    wrote = true;
    await env.DB.prepare(
      "DELETE FROM heartbeats WHERE (last_ms IS NOT NULL AND last_ms < ?) OR ((last_ms IS NULL OR last_ms = 0) AND last_utc < ?)"
    ).bind(cut.cleanupMs, cut.cleanupIso).run();
  } catch {
    try {
      await env.DB.prepare(
        "INSERT INTO heartbeats(session_id, last_utc) VALUES(?, ?) ON CONFLICT(session_id) DO UPDATE SET last_utc=excluded.last_utc"
      ).bind(id, now).run();
      wrote = true;
    } catch { /* ignore heartbeat errors so the page still renders */ }
  }
  return { id, wrote };
}

async function liveNodes(env, { wrote, visiting } = {}) {
  const cut = presenceCutoff();
  try {
    const row = await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM heartbeats
       WHERE (last_ms IS NOT NULL AND last_ms >= ?)
          OR ((last_ms IS NULL OR last_ms = 0) AND last_utc >= ?)`
    ).bind(cut.sinceMs, cut.sinceIso).first();
    return liveNodeCountFromDb(row && row.n, !!(wrote || visiting));
  } catch {
    return liveNodeCountFromDb(0, !!(wrote || visiting));
  }
}

async function usesCount(env) {
  let ledgerN = 0;
  try {
    const l = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM ledger WHERE action IN ('SUBMIT', 'ISOLATE')"
    ).first();
    ledgerN = Number(l && l.n) || 0;
  } catch { /* empty or first run */ }
  const metaN = parseInt(await metaGet(env, "uses", "0"), 10) || 0;
  return usesCountFromLedger({ ledgerSubmits: ledgerN, metadataUses: metaN });
}

const DOWNLOAD_UA = { "User-Agent": "Mozilla/5.0", Accept: "application/json" };

/** Tracker /count and /stats publish total as the download tally. Never views+uses. */
export function parseDownloadTotal(doc) {
  if (doc == null) return null;
  if (typeof doc === "number") return Number.isFinite(doc) && doc >= 0 ? doc : null;
  if (typeof doc !== "object") return null;
  const n = Number(doc.total != null ? doc.total : (doc.downloads != null ? doc.downloads : doc.count));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

async function readDownloadResponse(res) {
  if (!res || !res.ok) {
    try { if (res && res.body && typeof res.body.cancel === "function") await res.body.cancel(); } catch { /* ignore */ }
    return null;
  }
  try {
    return parseDownloadTotal(await res.json());
  } catch {
    return null;
  }
}

async function downloadsFromTracker(env) {
  if (env && env.DOWNLOAD_TRACKER && typeof env.DOWNLOAD_TRACKER.fetch === "function") {
    try {
      const res = await env.DOWNLOAD_TRACKER.fetch(new Request("https://godlock-download-tracker/count", {
        method: "GET",
        headers: DOWNLOAD_UA,
      }));
      const n = await readDownloadResponse(res);
      if (n != null) return n;
    } catch { /* binding optional */ }
  }
  for (const url of [DOWNLOAD_COUNT, DOWNLOAD_STATS]) {
    try {
      const n = await readDownloadResponse(await fetch(url, { headers: DOWNLOAD_UA }));
      if (n != null) return n;
    } catch { /* try next / KV */ }
  }
  return null;
}

/** Same KV namespace as godlock-download-tracker DOWNLOADS (skip runtime_uses|). */
async function downloadsFromSharedKv(env) {
  const kv = (env && env.DOWNLOADS && typeof env.DOWNLOADS.list === "function")
    ? env.DOWNLOADS
    : (env && env.RUNTIME_USES && typeof env.RUNTIME_USES.list === "function")
      ? env.RUNTIME_USES
      : null;
  if (!kv) return null;
  try {
    let downloads = 0;
    let found = false;
    let cursor;
    do {
      const page = await kv.list(cursor ? { prefix: "godlock|", cursor } : { prefix: "godlock|" });
      for (const k of page.keys || []) {
        const name = String(k && k.name ? k.name : "");
        if (!name || name.includes("__views__")) continue;
        const parts = name.split("|");
        if (parts.length < 5 || parts[0] !== "godlock") continue;
        const n = parseInt(await kv.get(name), 10);
        if (Number.isFinite(n) && n > 0) {
          downloads += n;
          found = true;
        }
      }
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
    return found ? downloads : null;
  } catch {
    return null;
  }
}

async function fetchDownloads(env) {
  let cached = 0;
  try {
    cached = parseInt(await metaGet(env, "downloads_cache", "0"), 10) || 0;
  } catch { /* ignore */ }
  const live = await downloadsFromTracker(env);
  const kvN = live == null ? await downloadsFromSharedKv(env) : null;
  const n = live != null ? live : kvN;
  const out = Math.max(n != null && Number.isFinite(n) ? n : 0, cached);
  if (out > cached) {
    try { await metaSet(env, "downloads_cache", String(out)); } catch { /* ignore */ }
  }
  return out;
}

/** Public receipt count — same isolated=0 source as Prior receipts / /receipts. */
async function receiptsCount(env) {
  try {
    const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM receipts WHERE isolated=0").first();
    return Number(row && row.n) || 0;
  } catch {
    return 0;
  }
}

/** Public feed only: isolated=0, newest first. */
async function publicReceipts(env, limit, offset) {
  const n = Math.min(Math.max(Number(limit) || HOME_PRIOR_LIMIT, 1), 200);
  const off = Math.max(Number(offset) || 0, 0);
  const res = await env.DB.prepare(
    "SELECT id, created_utc, text_sha256, challenge_text, label, summary, explanation, score_before, score_after, residual, isolated, content_sha256 FROM receipts WHERE isolated=0 ORDER BY created_utc DESC LIMIT ? OFFSET ?"
  ).bind(n, off).all();
  return res.results || [];
}

async function getReceipt(env, id) {
  return env.DB.prepare("SELECT * FROM receipts WHERE id=?").bind(id).first();
}

async function rescoreCandidates(env) {
  try {
    const res = await env.DB.prepare(
      "SELECT id, challenge_text, text_sha256, score_after, label, isolated, created_utc FROM receipts WHERE isolated = 0 /* rescore-candidates */"
    ).all();
    return res && res.results ? res.results : [];
  } catch {
    return [];
  }
}

async function latestRescore(env, receiptId) {
  try {
    return await env.DB.prepare(
      "SELECT id, receipt_id, created_utc, reason, previous_display, previous_source, display, combined, changed_note, triad_json FROM receipt_rescores WHERE receipt_id = ? ORDER BY created_utc DESC LIMIT 1 /* latest-rescore */"
    ).bind(receiptId).first();
  } catch {
    return null;
  }
}

async function rescoreHistory(env, receiptId) {
  try {
    const res = await env.DB.prepare(
      "SELECT id, receipt_id, created_utc, reason, previous_display, previous_source, display, combined, changed_note, triad_json FROM receipt_rescores WHERE receipt_id = ? ORDER BY created_utc ASC /* rescore-history */"
    ).bind(receiptId).all();
    return res && res.results ? res.results : [];
  } catch {
    return [];
  }
}

async function insertRescore(env, row) {
  await env.DB.prepare(
    "INSERT INTO receipt_rescores(id, receipt_id, created_utc, reason, previous_display, previous_source, display, combined, changed_note, triad_json) VALUES(?,?,?,?,?,?,?,?,?,?)"
  ).bind(
    row.id,
    row.receipt_id,
    row.created_utc,
    row.reason,
    row.previous_display,
    row.previous_source,
    row.display,
    row.combined,
    row.changed_note,
    row.triad_json,
  ).run();
}

async function attachRescores(env, rows) {
  const list = rows || [];
  for (const row of list) {
    if (!row || !row.id) continue;
    row.rescores = await rescoreHistory(env, row.id);
    row.latest_rescore = row.rescores.length ? row.rescores[row.rescores.length - 1] : null;
  }
  return list;
}

/** Read-time Steer. Does not write receipts, ledger, or metadata. */
async function publicSteer(env) {
  try {
    const res = await env.DB.prepare(
      "SELECT label, challenge_text, isolated FROM receipts WHERE isolated=0 /* steer-aggregate */"
    ).all();
    return aggregateSteer(res && res.results ? res.results : []);
  } catch {
    return unavailableSteer();
  }
}

async function appendAndWrap(env, action, payload, username) {
  const entry = await appendLedger(env, action, payload);
  try {
    // Username is the session node id from the worker. A name in the POST body is not read.
    entry.lattice = await wrapLedgerEntry(env, entry, { username });
  } catch (err) {
    entry.lattice = {
      ok: false,
      live: false,
      written: false,
      code: "LATTICE-WRAP-FAILED",
      rebuilt_from_zero: false,
      detail: String(err && err.message ? err.message : err),
    };
  }
  return entry;
}

async function gatherStats(env, { wrote, visiting, ctx } = {}) {
  const meter = await publishedMeter(env);
  const score = await currentScore(env);
  const storedResidual = await optionalMetaNumber(env, "headline_residual");
  const residual = storedResidual != null ? storedResidual : residualOf(score);
  const headlineLast = meter && meter.headline != null ? meter.headline : null;
  const storedAverage = await optionalMetaNumber(env, "score_average");
  const storedMesh = await optionalMetaNumber(env, "mesh_score");
  const meshScore = meter && meter.dual != null ? meter.dual : storedMesh;
  const views = parseInt(await metaGet(env, "views", "0"), 10) || 0;
  const [siteNodes, downloads, uses, receipts, meshSnap, steer] = await Promise.all([
    liveNodes(env, { wrote, visiting }),
    fetchDownloads(env),
    usesCount(env),
    receiptsCount(env),
    fetchMeshSnapshot(env, meshSnapshotDeps(env)),
    publicSteer(env),
  ]);
  const mesh = publicMesh(meshSnap);
  // Best-effort runtime SSoT. Do not await — page render must not wait on this POST.
  scheduleSitePresence(ctx, env, siteNodes);
  const isVisiting = !!(wrote || visiting);
  const live = alignLiveNodes({
    siteLiveNodes: siteNodes,
    mesh,
    visiting: isVisiting,
  });
  const nodes = alignNodes({
    siteLiveNodes: siteNodes,
    mesh,
    visiting: isVisiting,
  });
  return {
    nodes,
    live_nodes: live,
    live_nodes_align: liveNodesAlignMode({ siteLiveNodes: siteNodes, mesh }),
    site_live_nodes: siteNodes,
    mesh,
    views,
    uses,
    downloads,
    receipts,
    current_score: score,
    residual,
    headline_last: headlineLast,
    score_average: storedAverage != null ? storedAverage : headlineLast,
    mesh_score: meshScore,
    headline_residual: meter && meter.residual != null ? meter.residual : storedResidual,
    triad_display: meter ? meter.display : null,
    meter_remainder: meter ? meter.remainder : null,
    triad_display_source: meter ? meter.source : null,
    steer,
    steer_leader: steer.leader,
    scales: steer.scales,
    presence_ttl_ms: PRESENCE_TTL_MS,
  };
}

export { readChallengeText, validateChallengeText, REFUSE, TEXT_MAX };

async function submitRefuseResponse(request, url, refused) {
  const status = refused.status || 400;
  const extra = {};
  if (refused.retryAfter) extra["Retry-After"] = String(refused.retryAfter);
  const body = refuseBody(refused.code, refused.error, {
    retry_after: refused.retryAfter || undefined,
    queued: refused.queued,
    accepted: refused.accepted,
    relative_to_intelligent_design: refused.relative_to_intelligent_design,
  });
  if (wantsJson(request, url)) {
    return json(body, status, extra);
  }
  const visibleError = refused.code ? refused.error + " (" + refused.code + ")" : refused.error;
  return html(page("GodLock", homeBody({ stats: {}, error: visibleError }), { path: "/", kind: "home" }), {
    status,
    extraHeaders: extra,
  });
}

export function publicPayload(row) {
  const safe = publicSafeFields(row);
  const score_before = safe.score_before;
  const score_after = safe.score_after;
  const delta = receiptScoreDelta(score_before, score_after);
  const isolated = Number(safe.isolated) ? 1 : 0;
  const payload = {
    id: safe.id,
    created_utc: safe.created_utc,
    label: safe.label,
    summary: hideInternalDetermination(safe.summary),
    explanation: hideInternalDetermination(safe.explanation),
    score_before,
    score_after,
    delta,
    residual: safe.residual,
    text_sha256: safe.text_sha256,
    content_sha256: safe.content_sha256,
    isolated,
  };
  if (!isolated) {
    const retained = safe.challenge_text != null;
    payload.challenge_text = retained ? String(safe.challenge_text) : null;
    const classification = classifyChallenge(retained ? payload.challenge_text : "");
    payload.classification = {
      hits: classification.hits,
      weights: classification.weights,
      primary: classification.primary,
      text_retained: retained,
    };
    if (safe.latest_rescore) {
      payload.triad_display = safe.latest_rescore.display;
      payload.triad_combined = safe.latest_rescore.combined;
      payload.rescore = {
        id: safe.latest_rescore.id,
        reason: safe.latest_rescore.reason,
        previous_display: safe.latest_rescore.previous_display,
        previous_source: safe.latest_rescore.previous_source,
        display: safe.latest_rescore.display,
        changed_note: safe.latest_rescore.changed_note,
        created_utc: safe.latest_rescore.created_utc,
      };
    }
    if (Array.isArray(safe.rescores) && safe.rescores.length) {
      payload.rescores = safe.rescores.map((item) => ({
        id: item.id,
        reason: item.reason,
        previous_display: item.previous_display,
        previous_source: item.previous_source,
        display: item.display,
        changed_note: item.changed_note,
        created_utc: item.created_utc,
      }));
    }
    const reading = publishedReading(safe);
    if (reading) {
      payload.published_reading = {
        status: reading.status,
        display: reading.display,
        combined: reading.combined,
        note: reading.note,
      };
      payload.old_stored_label = safe.label;
      payload.old_stored_score_before = score_before;
      payload.old_stored_score_after = score_after;
      if (reading.ready) {
        payload.triad_display = reading.display;
        payload.triad_combined = reading.combined;
        payload.headline = reading.headline;
        payload.mesh = reading.mesh;
        payload.debate = reading.debate;
        payload.dual_mesh = reading.dual;
        payload.paired = reading.paired;
        payload.headline_residual = reading.residual;
        payload.percents = reading.percents;
      }
    }
  }
  return payload;
}

function throwChallengeRefuse(checked) {
  const err = ChallengeRefuse(checked.code, checked.error, checked.status);
  if (checked.queued != null) err.queued = checked.queued;
  if (checked.accepted != null) err.accepted = checked.accepted;
  if (checked.relative_to_intelligent_design != null) {
    err.relative_to_intelligent_design = checked.relative_to_intelligent_design;
  }
  throw err;
}

export async function processSubmit(env, text, username) {
  const checked = validateChallengeText(text);
  if (!checked.ok) {
    throw ChallengeRefuse(checked.code, checked.error, checked.status);
  }
  const acceptance = debateAcceptance(checked.text);
  if (!acceptance.ok) throwChallengeRefuse(acceptance);
  const created_utc = new Date().toISOString();
  const id = newId();
  const challenge_text = checked.text;
  const text_sha256 = sha256hex(challenge_text);
  const isolated = shouldIsolate(challenge_text) ? 1 : 0;
  const score_before = await currentScore(env);

  if (isolated) {
    const row = {
      id,
      created_utc,
      text_sha256,
      challenge_text,
      label: "Isolated",
      summary: "Isolated locally. Not scored. Not shown on the public feed.",
      explanation: "",
      score_before,
      score_after: score_before,
      residual: residualOf(score_before),
      isolated: 1,
    };
    row.summary = hideInternalDetermination(row.summary);
    row.explanation = hideInternalDetermination(row.explanation);
    row.content_sha256 = hashReceipt(row);
    await env.DB.prepare(RECEIPT_INSERT)
      .bind(id, created_utc, text_sha256, challenge_text, row.label, row.summary, row.explanation, row.score_before, row.score_after, row.residual, 1, row.content_sha256).run();
    await appendAndWrap(env, "ISOLATE", {
      receipt_id: id,
      text_sha256,
      content_sha256: row.content_sha256,
      challenge_preview: ledgerChallengePreview(challenge_text),
    }, username);
    const uses = await usesCount(env);
    try { if (uses > 0) await metaSet(env, "uses", String(uses)); } catch { /* keep prior floor */ }
    return { ...row, isolated: true };
  }

  const review = scoreDebateText(challenge_text, text_sha256);
  const snap = triadSnapshot(review);
  const card = scoreCard(review, challenge_text);
  const priorMeter = await readTriadMeter(env);
  const score_after = card.headline != null ? card.headline : (priorMeter ? priorMeter.display : score_before);
  const scored_before = score_before;
  const residual = card.headline != null ? card.residual : residualOf(score_after);
  const candidates = await rescoreCandidates(env);
  const affected = affectedPriors(challenge_text, candidates, text_sha256);
  const rescoreNotes = [];
  const pendingRescores = [];
  for (const hit of affected) {
    const priorText = hit.prior.challenge_text == null ? "" : String(hit.prior.challenge_text);
    const priorSha = hit.prior.text_sha256 || sha256hex(priorText);
    const priorReview = priorText ? scoreDebateText(priorText, priorSha) : null;
    const afterSnap = priorReview ? triadSnapshot(priorReview) : triadSnapshot(null);
    const fdPrior = priorReview ? factorDetail(priorReview) : null;
    const previous = await latestRescore(env, hit.prior.id);
    const previousSource = previous && previous.display != null ? "triad_display" : "stored_score_after";
    const previousDisplay = previous && previous.display != null
      ? Number(previous.display)
      : (hit.prior.score_after != null ? Number(hit.prior.score_after) : null);
    let beforeSnap = null;
    if (previous && previous.triad_json) {
      try { beforeSnap = JSON.parse(previous.triad_json); } catch { beforeSnap = null; }
    }
    const changed_note = describeRescore({
      affectReason: hit.reason,
      previousDisplay,
      previousSource,
      beforeSnap,
      afterSnap,
    });
    rescoreNotes.push(hit.prior.id + ": " + changed_note);
    pendingRescores.push({
      id: newId(),
      receipt_id: hit.prior.id,
      created_utc,
      reason: hit.reason,
      previous_display: previousDisplay,
      previous_source: previousSource,
      display: afterSnap.display,
      combined: afterSnap.combined,
      changed_note,
      factor_detail: fdPrior,
      triad_json: JSON.stringify({ ...afterSnap, factor_detail: fdPrior }),
    });
  }
  const extra = rescoreNotes.length
    ? "Rescored earlier receipts: " + rescoreNotes.join(" ")
    : "No earlier receipt was in a flawless succession with this question.";
  const row = {
    id,
    created_utc,
    text_sha256,
    challenge_text,
    label: card.headline != null ? HEADLINE_LABEL : (snap.ready ? TRIAD_LABEL : "Unscored"),
    summary: hideInternalDetermination(debateSummary(review, challenge_text)),
    explanation: hideInternalDetermination(debateExplanation(review, extra)),
    score_before: scored_before,
    score_after,
    residual,
    isolated: 0,
  };
  row.content_sha256 = hashReceipt(row);
  await env.DB.prepare(RECEIPT_INSERT)
    .bind(id, created_utc, text_sha256, challenge_text, row.label, row.summary, row.explanation, row.score_before, row.score_after, row.residual, 0, row.content_sha256).run();
  const submitDetail = factorDetail(review);
  const initialNote = "Initial TRIAD_V3 reading of this question. Combined " + (snap.combined == null ? "none" : snap.combined) + ". Display " + (snap.display == null ? "none" : snap.display) + ".";
  const initial = {
    id: newId(),
    receipt_id: id,
    created_utc,
    reason: "initial",
    previous_display: priorMeter ? priorMeter.display : null,
    previous_source: priorMeter ? "triad_display" : "none",
    display: snap.display,
    combined: snap.combined,
    changed_note: initialNote,
    triad_json: JSON.stringify({ ...snap, factor_detail: submitDetail }),
  };
  await insertRescore(env, initial);
  for (const pending of pendingRescores) {
    await insertRescore(env, pending);
    await appendAndWrap(env, "RESCORE", {
      receipt_id: pending.receipt_id,
      rescore_id: pending.id,
      caused_by: id,
      reason: pending.reason,
      previous_display: pending.previous_display,
      previous_source: pending.previous_source,
      display: pending.display,
      combined: pending.combined,
      changed_note: pending.changed_note,
      factor_detail_sha256: pending.factor_detail ? hashPayload(pending.factor_detail) : null,
    }, username);
  }
  row.rescores = [initial];
  row.latest_rescore = initial;
  await appendAndWrap(env, "SUBMIT", {
    receipt_id: id,
    label: row.label,
    text_sha256,
    content_sha256: row.content_sha256,
    challenge_preview: ledgerChallengePreview(challenge_text),
    score_before: row.score_before,
    score_after,
    residual,
    headline: card.headline,
    triad_display: snap.display,
    triad_combined: snap.combined,
    mesh: card.mesh,
    debate: card.debate,
    dual_mesh: card.dual,
    paired: card.paired,
    factor_detail_sha256: submitDetail ? hashPayload(submitDetail) : null,
  }, username);
  const delta = receiptScoreDelta(row.score_before, score_after);
  await appendAndWrap(env, "SCORE", {
    receipt_id: id,
    score_before: row.score_before,
    score_after,
    residual,
    delta,
    headline: card.headline,
    triad_display: snap.display,
    triad_schema: snap.schema,
    mesh: card.mesh,
    debate: card.debate,
    dual_mesh: card.dual,
  }, username);
  if (snap.ready && snap.display != null) {
    await metaSet(env, "triad_display", String(snap.display));
  }
  if (card.headline != null) {
    await metaSet(env, "current_score", String(card.headline));
    await metaSet(env, "headline_residual", String(card.residual));
    await metaSet(env, "mesh_score", String(card.dual));
    let average = card.headline;
    try {
      const avg = await env.DB.prepare(
        "SELECT AVG(score_after) AS n FROM receipts WHERE isolated=0 /* headline-average */"
      ).first();
      if (avg && avg.n != null && Number.isFinite(Number(avg.n))) {
        average = Math.round(Number(avg.n) * 10) / 10;
      }
    } catch { /* keep this headline as the average */ }
    await metaSet(env, "score_average", String(average));
  }
  const uses = await usesCount(env);
  try { if (uses > 0) await metaSet(env, "uses", String(uses)); } catch { /* keep prior floor */ }
  return row;
}

async function healthPayload(env, { wrote, ctx } = {}) {
  const extra = {};
  try {
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM receipts").first();
    const p = await env.DB.prepare("SELECT COUNT(*) AS n FROM receipts WHERE isolated=0").first();
    const l = await env.DB.prepare("SELECT COUNT(*) AS n FROM ledger").first();
    extra.receipts_all = Number(r && r.n) || 0;
    extra.public_receipts = Number(p && p.n) || 0;
    extra.ledger_entries = Number(l && l.n) || 0;
    extra.d1 = "ok";
  } catch (err) {
    extra.d1 = "error";
    extra.error = String(err && err.message ? err.message : err);
  }
  const stats = extra.d1 === "ok" ? await gatherStats(env, { wrote, ctx }) : {};
  return {
    ok: extra.d1 === "ok",
    product: "GodLock",
    site: "godlock.uk",
    author: AUTHOR,
    banner: hideInternalDetermination(BANNER),
    limitation: hideInternalDetermination(BANNER),
    download: DOWNLOAD,
    github: GITHUB,
    ...extra,
    ...stats,
    ...godlockBuildStamp(env),
  };
}


function machineBody(body, contentType, method) {
  const headers = { "Content-Type": contentType, ...corsHeaders() };
  if (method === "HEAD") return new Response(null, { status: 200, headers });
  return new Response(body, { status: 200, headers });
}

function extraHeadersFor(nodeId, more) {
  const h = { ...(more || {}) };
  if (nodeId) h["Set-Cookie"] = nodeCookieHeader(nodeId);
  return h;
}

function isPublicPngPath(path) {
  if (path === BRAND_MARK_PATH || path === OG_IMAGE_PATH) return true;
  const id = donateQrIdFromPath(path);
  return !!id && DONATE_RAILS.some((r) => r.id === id);
}

async function servePublicPng(request, env, path) {
  if (!isPublicPngPath(path)) {
    return new Response("not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
  }
  if (!env || !env.ASSETS) {
    return new Response("not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
  }
  const assetUrl = new URL(path, request.url);
  const assetRes = await env.ASSETS.fetch(new Request(assetUrl, { method: "GET" }));
  if (!assetRes.ok) {
    return new Response("not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
  }
  const headers = new Headers();
  headers.set("Content-Type", "image/png");
  headers.set("Cache-Control", path === OG_IMAGE_PATH ? "public, max-age=86400" : "public, max-age=86400, immutable");
  const len = assetRes.headers.get("Content-Length");
  if (len) headers.set("Content-Length", len);
  for (const [k, v] of Object.entries(corsHeaders())) headers.set(k, v);
  if (request.method === "HEAD") return new Response(null, { status: 200, headers });
  return new Response(assetRes.body, { status: 200, headers });
}

async function handleGodlock(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === "GET" || request.method === "HEAD") {
      const canonical = canonicalHostRedirect(url, request);
      if (canonical) {
        const host = String(url.hostname || "").toLowerCase().replace(/\.$/, "");
        return new Response(null, {
          status: host === "www.godlock.uk" ? 301 : 308,
          headers: {
            Location: canonical,
            ...corsHeaders(),
          },
        });
      }
    }
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (request.method === "OPTIONS") {
      if (isRuntimeRequest(url.pathname) || isRuntimeRequest(path)) {
        return new Response(null, { status: 204, headers: runtimeCors() });
      }
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if ((request.method === "GET" || request.method === "HEAD") && isPublicPngPath(path)) {
      return servePublicPng(request, env, path);
    }

    try {
      await ensureSchema(env);
      const cookieId = readCookie(request, NODE_COOKIE);
      const isSubmitPost = (path === "/submit" || path === "/") && request.method === "POST";
      let parsedSubmit = null;
      if (isSubmitPost) {
        parsedSubmit = await readChallengeText(request);
        if (!parsedSubmit.ok) return submitRefuseResponse(request, url, parsedSubmit);
        const acceptance = debateAcceptance(parsedSubmit.text);
        if (!acceptance.ok) {
          const rated = await checkSubmitGuard(env, request, parsedSubmit.text, Date.now(), { recordHash: false });
          if (!rated.ok) return submitRefuseResponse(request, url, rated);
          return submitRefuseResponse(request, url, acceptance);
        }
        const guard = await checkSubmitGuard(env, request, parsedSubmit.text);
        if (!guard.ok) return submitRefuseResponse(request, url, guard);
      }
      const humanViewer = isHumanSiteViewer(request);
      const presencePath = isSitePresencePath(path, request.method, {
        jsonGet: wantsJson(request, url),
      });
      const countPresence = humanViewer && presencePath;
      const sessionSeed = cookieId || newId();
      let nodeId = sessionIdFrom(request, sessionSeed);
      let wrote = false;
      if (countPresence) {
        const hb = await touchHeartbeat(env, request, sessionSeed);
        nodeId = hb.id;
        wrote = hb.wrote;
      }

      const latticeHttp = await handleLatticeHttp(request, env, path);
      if (latticeHttp) {
        if (request.method === "HEAD") return new Response(null, { status: latticeHttp.status, headers: corsHeaders() });
        return json(latticeHttp.body, latticeHttp.status, extraHeadersFor(nodeId));
      }

      if (path === "/internal" || path.startsWith("/internal/")) {
        return html(page("Not found", `<div class="card"><h2>Not found</h2><p><a href="/">Back</a></p></div>`, { path, kind: "notfound" }), { status: 404 });
      }

      if (isSotOutletPath(path)) {
        return handleSotOutlet(request, env, path);
      }

      let provenancePromise = null;
      const runtimeProvenance = () => {
        if (!provenancePromise) provenancePromise = loadRuntimeProvenance(env);
        return provenancePromise;
      };

      if (isRuntimeRequest(url.pathname) || isRuntimeRequest(path)) {
        const runtime = await handleRuntimeRoot(request, url, env, ctx);
        if (runtime) return runtime;
      }

      if (path === "/robots.txt") {
        return new Response(robotsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
      }
      if (path === INDEXNOW_KEY_PATH || path === INDEXNOW_WELL_KNOWN_PATH) {
        return new Response(indexNowKeyBody(), { headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
      }
      if (path === "/sitemap.xml") {
        const fetched = await fetchCatalogProducts(env);
        const products = softwareSuite(fetched.products, { version: fetched.version });
        const xml = await sitemapXml(env, { products });
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", ...corsHeaders() } });
      }
      if (RSS_ALIAS_PATHS.includes(path)) {
        return new Response(null, {
          status: 308,
          headers: { Location: RSS_CANONICAL_URL, ...corsHeaders() },
        });
      }
      if (path === RSS_PATH) {
        const xml = rssXml(await publicRssRows(env));
        const headers = {
          "Content-Type": "application/rss+xml; charset=utf-8",
          ...corsHeaders(),
        };
        if (request.method === "HEAD") return new Response(null, { status: 200, headers });
        return new Response(xml, { headers });
      }
      if (path === "/cite.json") {
        const products = publicSoftwaresList([], { version: RUNTIME_VERSION });
        const runtime = products.find((p) => p && p.slug === "aziel-runtime");
        const sot = await fetchSurvivalSot(env);
        const pinned = await runtimeProvenance();
        return json({
          ...citeDoc(sot, pinned),
          official_softwares: OFFICIAL_SOFTWARES,
          software_product_count: products.length,
          software_slugs: products.map((p) => p.slug),
          software_source: "godlock-uk",
          runtime_version: citeRuntimeVersion((pinned.live && pinned.live.version) || (runtime && runtime.version) || RUNTIME_VERSION),
        });
      }
      if (path === "/llms.txt") {
        const sot = await fetchSurvivalSot(env);
        return new Response(LLMS_IDENTITY_PREFIX + llmsDoc(sot, await runtimeProvenance()), { headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
      }
      if (path === "/ai.txt") {
        const sot = await fetchSurvivalSot(env);
        return new Response(LLMS_IDENTITY_PREFIX + aiDoc(sot, await runtimeProvenance()), { headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
      }
      if (path === CITATION_CFF_PATH) {
        return machineBody(CITATION_CFF, "text/yaml; charset=utf-8", request.method);
      }
      if (path === LLMS_FULL_PATH) {
        const sot = await fetchSurvivalSot(env);
        const brief = LLMS_IDENTITY_PREFIX + llmsDoc(sot, await runtimeProvenance());
        return machineBody(llmsFullTxt(brief), "text/plain; charset=utf-8", request.method);
      }
      if (path === CITE_BIB_PATH || path === CITE_CSL_PATH) {
        const sot = await fetchSurvivalSot(env);
        const doc = citeDoc(sot, await runtimeProvenance());
        if (path === CITE_BIB_PATH) {
          return machineBody(citeBib(doc), "application/x-bibtex; charset=utf-8", request.method);
        }
        return machineBody(JSON.stringify(citeCsl(doc), null, 2) + "\n", "application/json; charset=utf-8", request.method);
      }
      if (path === ATOM_PATH) {
        return machineBody(atomXml(await publicRssRows(env)), "application/atom+xml; charset=utf-8", request.method);
      }
      if (path === FEED_JSON_PATH) {
        return machineBody(JSON.stringify(feedJson(await publicRssRows(env)), null, 2) + "\n", "application/feed+json; charset=utf-8", request.method);
      }
      if (path === TDMREP_PATH) {
        return machineBody(TDMREP_BODY, TDMREP_TYPE, request.method);
      }
      if (path === "/shelves" || path === "/v1/shelves") {
        return json(shelvesDoc());
      }
      if (path === "/survival" || path === "/v1/survival") {
        const sot = await fetchSurvivalSot(env);
        return json(survivalHubDoc(sot), 200, { "Cache-Control": SURVIVAL_CACHE_CONTROL });
      }
      if (path === "/works.json") {
        return json(worksDoc());
      }
      if (path === "/person.jsonld" || path === "/.well-known/person.jsonld") {
        return new Response(JSON.stringify(personJsonLd(), null, 2), {
          headers: { "Content-Type": "application/ld+json; charset=utf-8", ...corsHeaders() },
        });
      }
      if (path === "/identity.jsonld") {
        return new Response(JSON.stringify(identityJsonLd(), null, 2), {
          headers: { "Content-Type": "application/ld+json; charset=utf-8", ...corsHeaders() },
        });
      }
      if (path === "/graph.jsonld") {
        return new Response(JSON.stringify(graphJsonLd(), null, 2), {
          headers: { "Content-Type": "application/ld+json; charset=utf-8", ...corsHeaders() },
        });
      }
      if (path === "/who-is-aziel-eliab.txt") {
        return new Response(whoIsAzielEliabTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
      }
      if (path === WHY_IS_PATH) {
        return new Response(whyAzielEliabTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
      }
      if (isHelpPath(path)) {
        return new Response(helpDoc(), { headers: { "Content-Type": "text/plain; charset=utf-8", ...corsHeaders() } });
      }
      if (path === WHO_PATH) {
        return html(whoPageHtml(), { extraHeaders: extraHeadersFor(nodeId) });
      }
      if (path === "/.well-known/aziel.json") {
        return json(wellKnownAzielDoc());
      }
      if (path === "/.well-known/mcp.json" || path === "/mcp.json") {
        return json(mcpDiscoveryDoc());
      }
      if (path === "/openapi.json") {
        return json(siteOpenApi());
      }

      const identityTo = permanentIdentityRedirect(path);
      if (identityTo) {
        return new Response(null, {
          status: 308,
          headers: { Location: identityTo, ...corsHeaders(), ...extraHeadersFor(nodeId) },
        });
      }
      if (path === "/health") return json(await healthPayload(env, { wrote, ctx }));

      if (path === "/stats") {
        const stats = await gatherStats(env, { wrote, ctx });
        return json({
          ok: true,
          product: "GodLock",
          site: "godlock.uk",
          author: AUTHOR,
          ...stats,
        }, 200, extraHeadersFor(nodeId));
      }

      if (path === "/count") {
        const stats = await gatherStats(env, { wrote, ctx });
        return json({
          ok: true,
          nodes: stats.nodes,
          live_nodes: stats.live_nodes,
          live_nodes_align: stats.live_nodes_align,
          site_live_nodes: stats.site_live_nodes,
          mesh_enabled: !!(stats.mesh && stats.mesh.enabled),
          mesh_nodes: stats.mesh && stats.mesh.enabled ? (stats.mesh.nodes || 0) : 0,
          mesh_live_nodes: stats.mesh && stats.mesh.enabled ? stats.mesh.live_nodes : 0,
          mesh_locked: stats.mesh && stats.mesh.enabled && stats.mesh.rollup ? stats.mesh.rollup.locked : 0,
          mesh_isolated: stats.mesh && stats.mesh.enabled && stats.mesh.rollup ? stats.mesh.rollup.isolated : 0,
          software_nodes: stats.mesh && stats.mesh.enabled ? (stats.mesh.software_nodes || 0) : 0,
          uses: stats.uses,
          downloads: stats.downloads,
          receipts: stats.receipts,
          views: stats.views,
          current_score: stats.current_score,
          residual: stats.residual,
          triad_display: stats.triad_display,
          meter_remainder: stats.meter_remainder,
          triad_display_source: stats.triad_display_source,
          steer: stats.steer,
          steer_leader: stats.steer_leader,
          scales: stats.scales,
        }, 200, extraHeadersFor(nodeId));
      }

      if (isMeshDisablePath(path)) {
        return json(meshDisableRefused(), 405, extraHeadersFor(nodeId));
      }

      if (isMeshRehealPath(path)) {
        return json(rehealRefused(), 405, extraHeadersFor(nodeId));
      }

      if (isOriginMeshReadPath(path)) {
        if (request.method !== "GET" && request.method !== "HEAD") {
          return json(originMeshWriteRefused(), 405, extraHeadersFor(nodeId));
        }
        const runtimeUrl = new URL(request.url);
        runtimeUrl.pathname = RUNTIME_PATH + path;
        try {
          const proxied = await handleRuntimeRoot(
            new Request(runtimeUrl.toString(), { method: request.method, headers: request.headers }),
            runtimeUrl,
            env,
            ctx,
          );
          if (proxied && proxied.status >= 200 && proxied.status < 400) {
            return proxied;
          }
        } catch { /* read-only local snapshot; GET never enables */ }
        const stats = await gatherStats(env, { wrote, ctx });
        return json(hubMeshStatusDoc(stats, path), 200, extraHeadersFor(nodeId));
      }

      if (path === "/mesh") {
        const stats = await gatherStats(env, { wrote, ctx });
        return json(alignPublicMeshSurface({
          ok: true,
          product: "GodLock",
          site: "godlock.uk",
          author: AUTHOR,
          identity: AUTHOR,
          ...meshOpsDoc(),
          spec: "QNM-BUILD-1.0",
          anonymity_network: false,
          default_off: false,
          mesh_default: "on",
          readonly: true,
          mesh_readonly: true,
          node_gate: false,
          auto_heal: false,
          nodes: stats.nodes,
          live_nodes: stats.live_nodes,
          rollup: stats.mesh && stats.mesh.rollup ? stats.mesh.rollup : { live: 0, locked: 0, isolated: 0 },
          site_live_nodes: stats.site_live_nodes,
          mesh: stats.mesh,
        }), 200, extraHeadersFor(nodeId));
      }

      if (path === "/heartbeat" && request.method === "POST") {
        const stats = await gatherStats(env, { wrote, ctx });
        return json({ ok: true, ...stats }, 200, extraHeadersFor(nodeId));
      }

      if (path === "/verify") {
        const report = await verifyLedger(env);
        const pasted = url.searchParams.get("hash") || url.searchParams.get("tip") || "";
        const paste = verifyPasteHash(pasted);
        const ingest = ingestPublicDoc({ paste });
        const re_expand = reExpandPublicDoc();
        if (wantsJson(request, url)) {
          return json({
            ok: report.ok,
            status: report.ok ? "VERIFIED" : "VERIFICATION FAILED",
            product: "GodLock",
            author: AUTHOR,
            banner: BANNER,
            ledger_entries: report.entries,
            ledger_head: report.ledger_head,
            errors: report.errors,
            verified_utc: new Date().toISOString(),
            ingest_as_receipt: ingest,
            re_expand_from_archive: re_expand,
            yes_no: paste.yes_no,
          });
        }
        return html(page("Verify", verifyBody({ report, paste }), { path: "/verify", kind: "verify" }), {
          extraHeaders: extraHeadersFor(nodeId),
        });
      }

      if (path === RECEIPTS_PATH) {
        const pageNo = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
        const pageSize = RECEIPTS_PAGE_SIZE;
        const total = await receiptsCount(env);
        const rows = await attachRescores(env, await publicReceipts(env, pageSize, (pageNo - 1) * pageSize));
        const stats = await gatherStats(env, { wrote, ctx });
        if (wantsJson(request, url)) {
          return json({
            ok: true,
            product: "GodLock",
            site: "godlock.uk",
            author: AUTHOR,
            path: RECEIPTS_PATH,
            identity: AUTHOR,
            total,
            page: pageNo,
            page_size: pageSize,
            receipts: rows.map(publicPayload),
            stats,
            ingest_as_receipt: ingestPublicDoc(),
            re_expand_from_archive: reExpandPublicDoc(),
          }, 200, extraHeadersFor(nodeId));
        }
        return html(page("Receipts", receiptsBody({
          rows,
          total,
          page: pageNo,
          pageSize,
          stats,
        }), { path: RECEIPTS_PATH, kind: "receipts" }), {
          extraHeaders: extraHeadersFor(nodeId),
        });
      }

      if (path === DONATE_PATH) {
        if (wantsJson(request, url)) {
          return json({
            ...donateDoc(),
            author: AUTHOR,
          }, 200, extraHeadersFor(nodeId));
        }
        return html(page("Donate", donateBody(), { path: DONATE_PATH, kind: "donate" }), {
          extraHeaders: extraHeadersFor(nodeId),
        });
      }

      if (path === REASON_PATH) {
        const stats = await gatherStats(env, { wrote, ctx });
        if (wantsJson(request, url)) {
          return json({
            ok: true,
            product: "GodLock",
            site: "godlock.uk",
            author: AUTHOR,
            title: "How GodLock is scored",
            path: REASON_PATH,
            identity: AUTHOR,
            text: reasonText(),
            current_score: stats.current_score,
            residual: stats.residual,
            triad_display: stats.triad_display,
            meter_remainder: stats.meter_remainder,
            steer: stats.steer,
            steer_leader: stats.steer_leader,
            scales: stats.scales,
          }, 200, extraHeadersFor(nodeId));
        }
        return html(page("How GodLock is scored", reasonBody({ stats }), { path: REASON_PATH, kind: "reason" }), {
          extraHeaders: extraHeadersFor(nodeId),
        });
      }

      if (path === AZIEL_HANDLES_PATH) {
        if (wantsJson(request, url)) {
          return json({
            ok: true,
            product: "GodLock",
            site: "godlock.uk",
            author: AUTHOR,
            title: "Aziel handles",
            path: AZIEL_HANDLES_PATH,
            identity: AUTHOR,
            person_id: AZIEL_PERSON_ID,
            doors: DOORS_URL,
            handles: AZIEL_HANDLES,
            official_aziel_sites: [
              { id: "furnace", label: FURNACE_LABEL, href: FURNACE_SITE },
              { id: "furnace-aziel", label: FURNACE_AZIEL_LABEL, href: FURNACE_AZIEL },
              { id: "unseal", label: UNSEAL_LABEL, href: UNSEAL_DOOR },
            ],
            sister_mesh: SISTER_MESH.slice(),
            he_didnt_jump_is_live_node: false,
            cap7_is_icann: false,
            cap7_note: CAP7_PUBLIC,
            paid_satellite: "HELD",
            pattern_live: false,
            pattern_live_gate: "Dual CLEAR + Aziel merge OK + Cos",
            search_engine_association: searchEngineAssociation(),
            growth: "ON",
            crawl: "Allow",
            text: azielHandlesText(),
          }, 200, extraHeadersFor(nodeId));
        }
        return html(page("Aziel", azielHandlesBody(), { path: AZIEL_HANDLES_PATH, kind: "handles" }), {
          extraHeaders: extraHeadersFor(nodeId),
        });
      }

      if (path === DOORS_PATH) {
        if (wantsJson(request, url)) {
          return json({
            ok: true,
            product: "GodLock",
            site: "godlock.uk",
            author: AUTHOR,
            title: "Ecosystem / Doors",
            path: DOORS_PATH,
            identity: AUTHOR,
            person_id: AZIEL_PERSON_ID,
            verified: "2026-11-19",
            doors: LIVE_PUBLIC_DOORS.map((d) => ({ ...d })),
            glama: {
              aziel_runtime: GLAMA_RUNTIME,
              trades_runtime: GLAMA_TRADES,
            },
            download_trackers_are_doors: false,
            miragegrid_public_icann: false,
            trades_live_backends: false,
            cap7_is_icann: false,
            cap7_note: CAP7_PUBLIC,
            hub_doors: DOORS_URL,
          }, 200, extraHeadersFor(nodeId));
        }
        return html(page("Ecosystem / Doors", doorsBody(), { path: DOORS_PATH, kind: "doors" }), {
          extraHeaders: extraHeadersFor(nodeId),
        });
      }

      if (path === AZIEL_ELIAB_PATH) {
        if (wantsJson(request, url)) {
          return json({
            ok: true,
            product: "GodLock",
            site: "godlock.uk",
            author: AUTHOR,
            title: "Aziel Eliab",
            path: AZIEL_ELIAB_PATH,
            identity: AUTHOR,
            person_id: AZIEL_PERSON_ID,
            host_kind: "product_surface",
            product_not_identity: true,
            disambiguation: BIBLICAL_DISAMBIGUATION_LINE,
            library: "https://www.azielcorpuslibrary.net/AzielEliab",
            what_aziel_eliab_does: WHAT_AZIEL_ELIAB_DOES,
            what_aziel_eliab_does_faq: WHAT_AZIEL_ELIAB_DOES_FAQ_TITLES,
            research_addendum: RESEARCH_ADDENDUM,
            hardware_designs_addendum: HARDWARE_ADDENDUM,
            whitestone: WHITESTONE_URL,
            whitestone_name: WHITESTONE_NAME,
            whitestone_one_line: WHITESTONE_ONE_LINE,
            whitestone_addendum: WHITESTONE_ADDENDUM,
            the_ark: ARK_GITHUB,
            the_ark_name: ARK_NAME,
            the_ark_slug: ARK_SLUG,
            the_ark_one_line: THE_ARK_ONE_LINE,
            the_ark_addendum: THE_ARK_ADDENDUM,
            the_ark_stats: ARK_STATS,
            the_ark_count: ARK_COUNT,
            ...spectrallockCiteFields(),
            ...tradesCiteFields(),
            corpus_master_records: CORPUS_MASTER_RECORDS,
            text: azielEliabText(),
          }, 200, extraHeadersFor(nodeId));
        }
        return html(page("Aziel Eliab", azielEliabBody(), { path: AZIEL_ELIAB_PATH, kind: "aziel" }), {
          extraHeaders: extraHeadersFor(nodeId),
        });
      }

      if (path === "/v1/software") {
        if (!wantsJson(request, url) && (request.headers.get("Accept") || "").toLowerCase().includes("text/html")) {
          return new Response(null, {
            status: 308,
            headers: { Location: SOFTWARE_PATH, ...corsHeaders(), ...extraHeadersFor(nodeId) },
          });
        }
        const pinned = await loadRuntimeProvenance(env);
        return json(softwareApiDoc([], { source: "godlock-uk", version: (pinned.live && pinned.live.version) || RUNTIME_VERSION, runtimeCite: pinned }), 200, extraHeadersFor(nodeId));
      }

      if (path === SOFTWARE_PATH) {
        const pinned = await loadRuntimeProvenance(env, { block: false });
        const extras = { version: (pinned.live && pinned.live.version) || RUNTIME_VERSION, source: "godlock-uk", runtimeCite: pinned };
        const products = publicSoftwaresHtmlList([], extras);
        if (wantsJson(request, url)) {
          return json({
            ...softwareApiDoc([], extras),
            path: SOFTWARE_PATH,
            counters_fetched: 0,
          }, 200, extraHeadersFor(nodeId));
        }
        return html(page("Softwares", softwareBody({ extras }), { path: SOFTWARE_PATH, kind: "software", products, runtimeCite: pinned }), {
          extraHeaders: extraHeadersFor(nodeId, { "Cache-Control": SOFTWARE_HTML_CACHE_CONTROL }),
        });
      }

      if (path.startsWith("/receipt/")) {
        const id = decodeURIComponent(path.slice("/receipt/".length));
        const row = await getReceipt(env, id);
        if (row && !Number(row.isolated)) await attachRescores(env, [row]);
        if (!row || Number(row.isolated)) {
          if (wantsJson(request, url)) return json({ ok: false, error: "not found" }, 404);
          return html(page("Receipt", receiptBody({ id, row: null, entries: [] }), { path: "/receipt/" + id, kind: "receipt", indexable: false }), { status: 404 });
        }
        const { rows: ledgerRows, proof } = await receiptLedgerAndProof(env, id);
        const entries = ledgerRows.map(publicEntry);
        const stats = await gatherStats(env, { wrote, ctx });
        if (wantsJson(request, url)) {
          return json({
            ok: true,
            receipt: (() => {
              const fv = storedFactorView(row.rescores);
              fv.rescore_factor_changes = ledgerRescoreLines(row.rescores, ledgerRows, proof, id);
              return { ...publicPayload(row), ...fv, factor_detail_sealed: factorDetailSealed(fv.factor_detail, ledgerRows, proof), reasoning_sealed: reasoningSealed(row, ledgerRows, proof, hashReceipt), challenge_sealed: challengeSealed(row.challenge_text, ledgerRows, proof) };
            })(),
            ledger: entries,
            proof,
            current_score: stats.current_score,
            residual: stats.residual,
            triad_display: stats.triad_display,
            meter_remainder: stats.meter_remainder,
            steer: stats.steer,
            steer_leader: stats.steer_leader,
            scales: stats.scales,
          });
        }
        return html(page("Receipt", receiptBody({ id, row, entries, stats }), { path: "/receipt/" + id, kind: "receipt" }));
      }

      if (isSubmitPost) {
        const row = await processSubmit(env, parsedSubmit.text, nodeId);
        const stats = await gatherStats(env, { wrote, ctx });
        if (wantsJson(request, url)) {
          if (row.isolated === true || row.isolated === 1) {
            return json({ ok: true, isolated: true, id: row.id, text_sha256: row.text_sha256, stats }, 200, extraHeadersFor(nodeId));
          }
          return json({ ok: true, isolated: false, ...publicPayload(row), stats }, 200, extraHeadersFor(nodeId));
        }
        const loc = (row.isolated === true || row.isolated === 1) ? "/" : "/?r=" + encodeURIComponent(row.id) + "#response";
        return new Response(null, {
          status: 303,
          headers: { Location: loc, ...corsHeaders(), ...extraHeadersFor(nodeId) },
        });
      }

      if (path === "/" && (request.method === "GET" || request.method === "HEAD")) {
        if (request.method === "GET" && countPresence) await metaBump(env, "views");
        const stats = await gatherStats(env, { wrote, visiting: countPresence, ctx });
        const rid = url.searchParams.get("r") || "";
        const prior = await attachRescores(env, await publicReceipts(env, HOME_PRIOR_LIMIT + (rid ? 1 : 0)));
        let latest = null;
        if (rid) {
          const pinnedRow = prior.find((p) => p && p.id === rid) || await getReceipt(env, rid);
          if (pinnedRow && !Number(pinnedRow.isolated)) {
            if (!Array.isArray(pinnedRow.rescores)) await attachRescores(env, [pinnedRow]);
            latest = pinnedRow;
          }
        }
        if (!latest && prior.length) latest = prior[0];
        const pinnedOk = !!(rid && latest && latest.id === rid);
        const priorFiltered = (pinnedOk ? prior.filter((p) => p.id !== latest.id) : prior).slice(0, HOME_PRIOR_LIMIT);
        if (wantsJson(request, url)) {
          const pinned = await loadRuntimeProvenance(env, { block: false });
          return json({
            ok: true,
            stats,
            latest: latest ? publicPayload(latest) : null,
            receipts: priorFiltered.map(publicPayload),
            software: softwareApiDoc([], { source: "godlock-uk", version: (pinned.live && pinned.live.version) || RUNTIME_VERSION, runtimeCite: pinned }),
            ingest_as_receipt: ingestPublicDoc(),
            re_expand_from_archive: reExpandPublicDoc(),
          });
        }
        return html(page("GodLock", homeBody({ stats, latest, prior: priorFiltered }), { path: "/", kind: "home" }), {
          extraHeaders: extraHeadersFor(nodeId),
        });
      }

      if (path === "/ask" || path === "/login" || path === "/signup" || path === "/archive" || path.startsWith("/q/")) {
        return new Response(null, { status: 303, headers: { Location: "/", ...corsHeaders() } });
      }

      return html(page("Not found", `<div class="card"><h2>Not found</h2><p><a href="/">Back</a></p></div>`, { path, kind: "notfound" }), { status: 404 });
    } catch (err) {
      if (err && err.refused) {
        return submitRefuseResponse(request, new URL(request.url), err);
      }
      return json({ ok: false, error: String(err && err.message ? err.message : err), author: AUTHOR, banner: BANNER }, 500);
    }
}

export default {
  async fetch(request, env, ctx) {
    const response = await handleGodlock(request, env, ctx);
    return stampContentSignal(response);
  },
};
