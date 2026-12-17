import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import worker from "./src/index.js";
import { isMachinePresencePath, isSitePresencePath } from "./src/presence.js";
import { atomXml, feedJson, rssXml } from "./src/rss.js";
import {
  ATOM_PATH,
  CANON_HOST,
  DISCOVERY_AGENTS,
  FEED_JSON_PATH,
  HOW_TO_CITE,
  OG_IMAGE,
  OG_IMAGE_PATH,
  headMeta,
  robotsTxt,
  siteOpenApi,
} from "./src/seo.js";
import { page, whoPageHtml } from "./src/ui.js";
import { CITATION_CFF, TDMREP_BODY, TDMREP_TYPE, citeBib, citeCsl } from "./src/knowledge.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const PUBLIC_DIR = join(HERE, "public");
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const QUESTION = "Specified Fit & the reader <phi> are not a \"spiral\" proof.";

function mockEnv(rows) {
  const stmt = {
    bind() { return stmt; },
    async first() { return null; },
    async all() { return { results: rows || [] }; },
    async run() { return { success: true }; },
  };
  return {
    DB: {
      prepare() { return stmt; },
      async batch() { return []; },
    },
    MESH_PROBE_ORIGIN: false,
    ASSETS: {
      async fetch(request) {
        const url = new URL(request.url);
        const file = join(PUBLIC_DIR, url.pathname.replace(/^\/+/, ""));
        if (!existsSync(file)) return new Response("missing", { status: 404 });
        return new Response(readFileSync(file), { status: 200, headers: { "Content-Type": "image/png" } });
      },
    },
  };
}

function pngSize(buf) {
  assert.deepEqual(buf.subarray(0, 8), PNG_MAGIC);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function visibleBody(html) {
  return String(html)
    .replace(/^[\s\S]*<body[^>]*>/i, "")
    .replace(/<\/body>[\s\S]*$/i, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "");
}

function rssItemLinks(xml) {
  return xml.split("<item>").slice(1).map((item) => (item.match(/<link>([^<]+)<\/link>/) || [])[1]);
}

function atomItemLinks(xml) {
  return xml.split("<entry>").slice(1).map((entry) => (entry.match(/<link href="([^"]+)" rel="alternate"\/>/) || [])[1]);
}

describe("knowledge shelves", () => {
  it("serves the repo CITATION.cff bytes", async () => {
    const onDisk = readFileSync(join(ROOT, "CITATION.cff"), "utf8");
    assert.equal(CITATION_CFF, onDisk);
    assert.match(onDisk, /given-names: Aziel/);
    assert.match(onDisk, /family-names: Eliab/);
    assert.doesNotMatch(onDisk, /doi:/i);
    const res = await worker.fetch(new Request("https://godlock.uk/CITATION.cff"), mockEnv());
    assert.equal(res.status, 200);
    assert.match(res.headers.get("Content-Type") || "", /^text\/yaml/);
    assert.match(res.headers.get("Content-Signal") || "", /ai-train=yes/);
    assert.equal(await res.text(), onDisk);
    const head = await worker.fetch(new Request("https://godlock.uk/CITATION.cff", { method: "HEAD" }), mockEnv());
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");
    assert.match(head.headers.get("Content-Type") || "", /^text\/yaml/);
    const lower = await worker.fetch(new Request("https://godlock.uk/citation.cff"), mockEnv());
    assert.equal(lower.status, 404);
  });

  it("serves a 1200x630 preview card and points social tags at it", async () => {
    const file = join(PUBLIC_DIR, "og.png");
    const size = pngSize(readFileSync(file));
    assert.deepEqual(size, { width: 1200, height: 630 });
    const res = await worker.fetch(new Request("https://godlock.uk/og.png"), mockEnv());
    assert.equal(res.status, 200);
    assert.match(res.headers.get("Content-Type") || "", /image\/png/);
    assert.doesNotMatch(res.headers.get("Cache-Control") || "", /immutable/);
    const served = pngSize(Buffer.from(await res.arrayBuffer()));
    assert.deepEqual(served, { width: 1200, height: 630 });
    const meta = headMeta({ title: "GodLock", path: "/", kind: "home" });
    assert.match(meta, new RegExp('property="og:image" content="' + OG_IMAGE.replace(/[.]/g, "\\.") + '"'));
    assert.match(meta, /property="og:image:width" content="1200"/);
    assert.match(meta, /property="og:image:height" content="630"/);
    assert.match(meta, /name="twitter:card" content="summary_large_image"/);
    assert.match(meta, /name="citation_title" content="Godlock\. The Debate Site of Intelligent Design"/);
    assert.match(meta, /name="citation_author" content="Aziel Eliab"/);
    assert.match(meta, /name="citation_public_url" content="https:\/\/godlock\.uk\/"/);
    assert.match(meta, /name="citation_date" content="2026"/);
    assert.match(meta, /name="DC\.title" content="Godlock\. The Debate Site of Intelligent Design"/);
    assert.match(meta, /name="DC\.creator" content="Aziel Eliab"/);
    assert.match(meta, /name="DC\.identifier" content="https:\/\/godlock\.uk\/"/);
    assert.match(meta, /name="DC\.rights" content="Apache-2\.0"/);
    assert.match(meta, /rel="alternate" href="\/atom\.xml" type="application\/atom\+xml"/);
    assert.match(meta, /rel="alternate" href="\/feed\.json" type="application\/feed\+json"/);
    const html = page("GodLock", "<p>Engine</p>", { path: "/", kind: "home" });
    const body = visibleBody(html);
    assert.doesNotMatch(body, /citation_title|citation_author|DC\.title|atom\.xml|feed\.json|cite\.bib|CITATION\.cff|og\.png/);
    assert.match(body, /src="\/sigil\.png"/);
    const who = whoPageHtml();
    assert.match(who, /<head>[\s\S]*name="citation_author" content="Aziel Eliab"[\s\S]*<\/head>/);
    assert.match(who, /<head>[\s\S]*href="\/atom\.xml"[\s\S]*<\/head>/);
    assert.doesNotMatch(visibleBody(who), /citation_author|atom\.xml|feed\.json/);
  });

  it("exports BibTeX and CSL-JSON from the published citation sentence", async () => {
    assert.match(HOW_TO_CITE, /Eliab, Aziel\. \(2026\)\. GodLock/);
    const bib = citeBib();
    assert.match(bib, /^@software\{Eliab2026GodLock,/);
    assert.match(bib, /author = \{Eliab, Aziel\}/);
    assert.match(bib, /title = \{GodLock\}/);
    assert.match(bib, /year = \{2026\}/);
    assert.match(bib, /license = \{Apache-2\.0\}/);
    assert.match(bib, /url = \{https:\/\/godlock\.uk\/\}/);
    assert.match(bib, /Person @id https:\/\/www\.azieleliab\.com\/#aziel/);
    assert.match(bib, /Do not invent a DOI/);
    assert.doesNotMatch(bib, /doi\s*=/i);
    const csl = citeCsl();
    assert.equal(csl.length, 1);
    assert.equal(csl[0].type, "software");
    assert.equal(csl[0].title, "GodLock");
    assert.deepEqual(csl[0].author, [{ family: "Eliab", given: "Aziel" }]);
    assert.deepEqual(csl[0].issued, { "date-parts": [[2026]] });
    assert.equal(csl[0].URL, "https://godlock.uk/");
    assert.equal(csl[0].publisher, "Aziel Eliab");
    assert.equal(csl[0].rights, "Apache-2.0");
    assert.equal(csl[0].DOI, undefined);
    assert.equal(Object.hasOwn(csl[0], "DOI"), false);

    const bibRes = await worker.fetch(new Request("https://godlock.uk/cite.bib"), mockEnv());
    assert.equal(bibRes.status, 200);
    assert.match(bibRes.headers.get("Content-Type") || "", /application\/x-bibtex/);
    assert.match(await bibRes.text(), /@software\{Eliab2026GodLock,/);
    const cslRes = await worker.fetch(new Request("https://godlock.uk/cite.csl.json"), mockEnv());
    assert.equal(cslRes.status, 200);
    assert.match(cslRes.headers.get("Content-Type") || "", /application\/json/);
    const served = await cslRes.json();
    assert.equal(served[0].author[0].given, "Aziel");
    assert.equal(served[0].author[0].family, "Eliab");
    assert.equal(served[0].DOI, undefined);
  });

  it("mirrors RSS items on Atom and JSON Feed and reserves no TDM right", async () => {
    const rows = [
      {
        id: "new",
        created_utc: "2026-11-01T12:00:00.000Z",
        challenge_text: QUESTION,
        label: "Let's review",
        summary: "public reading",
        isolated: 0,
      },
      {
        id: "hidden",
        created_utc: "2026-11-02T00:00:00.000Z",
        challenge_text: "isolated question",
        label: "No",
        summary: "secret",
        isolated: 1,
      },
    ];
    const rss = rssXml(rows);
    const atom = atomXml(rows);
    const json = feedJson(rows);
    assert.deepEqual(rssItemLinks(rss), json.items.map((item) => item.url));
    assert.deepEqual(atomItemLinks(atom), json.items.map((item) => item.url));
    assert.ok(atom.includes("Specified Fit &amp; the reader &lt;phi&gt;"));
    assert.ok(!atom.includes("isolated question"));
    assert.ok(!JSON.stringify(json).includes("isolated question"));
    assert.ok(json.items[0].date_published === "2026-11-01T12:00:00.000Z");
    assert.equal(json.items.find((item) => item.url === CANON_HOST + "/").date_published, undefined);
    assert.ok(atom.includes("<updated>2026-11-01T12:00:00.000Z</updated>"));
    const homeEntry = atom.slice(atom.indexOf("<id>" + CANON_HOST + "/</id>"));
    assert.ok(!homeEntry.slice(0, 280).includes("<updated>"));

    const env = mockEnv(rows);
    const atomRes = await worker.fetch(new Request("https://godlock.uk" + ATOM_PATH), env);
    assert.equal(atomRes.status, 200);
    assert.match(atomRes.headers.get("Content-Type") || "", /application\/atom\+xml/);
    assert.ok((await atomRes.text()).includes(CANON_HOST + "/receipt/new"));
    const feedRes = await worker.fetch(new Request("https://godlock.uk" + FEED_JSON_PATH), env);
    assert.equal(feedRes.status, 200);
    assert.match(feedRes.headers.get("Content-Type") || "", /application\/feed\+json/);
    const feed = await feedRes.json();
    assert.equal(feed.version, "https://jsonfeed.org/version/1.1");
    assert.equal(feed.authors[0].name, "Aziel Eliab");
    assert.ok(feed.items.some((item) => item.id === CANON_HOST + "/receipt/new"));

    const tdm = await worker.fetch(new Request("https://godlock.uk/.well-known/tdmrep.json"), env);
    assert.equal(tdm.status, 200);
    assert.equal(tdm.headers.get("Content-Type"), TDMREP_TYPE);
    assert.equal(await tdm.text(), TDMREP_BODY);
    assert.deepEqual(JSON.parse(TDMREP_BODY), [{ location: "/", "tdm-reservation": 0 }]);
    const tdmHead = await worker.fetch(new Request("https://godlock.uk/.well-known/tdmrep.json", { method: "HEAD" }), env);
    assert.equal(tdmHead.status, 200);
    assert.equal(await tdmHead.text(), "");
    assert.equal(tdmHead.headers.get("Content-Type"), TDMREP_TYPE);
  });

  it("appends Allow groups and does not add security.txt or Disallow", async () => {
    const robots = robotsTxt();
    assert.doesNotMatch(robots, /Disallow/);
    assert.match(robots, /User-agent: \*\nAllow: \/\nContent-Signal: search=yes, ai-input=yes, ai-train=yes/);
    assert.match(robots, /Allow: \/CITATION\.cff/);
    assert.match(robots, /Allow: \/llms-full\.txt/);
    assert.match(robots, /Allow: \/cite\.bib/);
    assert.match(robots, /Allow: \/atom\.xml/);
    assert.match(robots, /Allow: \/feed\.json/);
    assert.match(robots, /Allow: \/\.well-known\/tdmrep\.json/);
    for (const agent of DISCOVERY_AGENTS) {
      const block = "User-agent: " + agent + "\nAllow: /";
      assert.equal(robots.split(block).length - 1, 1, agent);
    }
    const neeva = robots.indexOf("User-agent: NeevaBot");
    const archive = robots.indexOf("User-agent: archive.org_bot");
    assert.ok(neeva > 0 && archive > neeva);
    assert.equal(isMachinePresencePath("/CITATION.cff"), true);
    assert.equal(isMachinePresencePath("/cite.bib"), true);
    assert.equal(isMachinePresencePath("/llms-full.txt"), true);
    assert.equal(isMachinePresencePath(OG_IMAGE_PATH), true);
    assert.equal(isMachinePresencePath("/.well-known/tdmrep.json"), true);
    assert.equal(isSitePresencePath("/CITATION.cff", "GET"), false);
    assert.equal(isSitePresencePath("/atom.xml", "GET"), false);
    const openapi = siteOpenApi();
    for (const path of ["/CITATION.cff", "/llms-full.txt", "/cite.bib", "/cite.csl.json", "/atom.xml", "/feed.json", "/.well-known/tdmrep.json", "/og.png"]) {
      assert.ok(openapi.paths[path], path);
    }
    const env = mockEnv();
    for (const path of ["/security.txt", "/.well-known/security.txt"]) {
      const res = await worker.fetch(new Request("https://godlock.uk" + path), env);
      assert.equal(res.status, 404, path);
    }
  });
});
