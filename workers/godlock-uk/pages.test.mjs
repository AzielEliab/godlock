import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  AZIEL_ELIAB_PATH,
  AZIEL_CORPUS_PATH,
  REASON_PATH,
  SOFTWARE_PATH,
  RUNTIME_PATH,
  DONATE_PATH,
  AZIEL_MANIFESTO,
  AZIEL_SIGNATURE,
  azielEliabBody,
  azielEliabText,
  page,
  brandRow,
  topNav,
  ecosystemNav,
  CSS,
  softwareBody,
  softwaresCard,
  homeBody,
  homeSoftwareLine,
  FEATURED_SOFTWARES,
  featureGodLockFirst,
  answerCard,
  receiptBody,
  receiptsBody,
  CHALLENGE_NOT_RETAINED,
} from "./src/ui.js";
import {
  robotsTxt,
  sitemapXml,
  citeDoc,
  llmsDoc,
  aiDoc,
  mcpDiscoveryDoc,
  defaultDescription,
  headMeta,
  personNode,
  personRef,
  personLocalStub,
  ecosystemLinks,
  documentTitle,
  isIndexCrawler,
  permanentIdentityRedirect,
  CANON_HOST,
  LIBRARY_AZIEL,
  AUTHOR_GITHUB,
  GITHUB,
  GITHUB_SECONDARY,
  WHAT_AZIEL_ELIAB_DOES,
  AZIEL_PERSON_ID,
  AZIEL_OFFICIAL,
  OFFICIAL_SOFTWARES,
  ABOUT_PUBLIC_WORK_LEAD,
  identityMachineUrls,
  IDENTITY_LOCK_LINE,
  PUBLISHER_NOT_LOCK,
  DISAMBIGUATING_DESCRIPTION,
  VISIBLE_IDENTITY_LOCK,
  WHO_PATH,
  LOCAL_PERSON_STUB_ID,
  AI_CRAWLER_AGENTS,
  AI_CLIENTS,
  AI_CLIENTS_SENTENCE,
  RUNTIME_VERSION,
  RUNTIME_GIT_SHA,
  RUNTIME_GIT_SHA_SHORT,
  RUNTIME_VERSION_ID,
  RUNTIME_SOT,
  RUNTIME_ABSTRACT,
  GLAMA_RUNTIME,
  RUNTIME_DOCS_2_0,
  GITHUB_RUNTIME,
  BRAND_MARK,
  BRAND_MARK_PATH,
  BRAND_MARK_ALT,
  canonicalHostRedirect,
  personJsonLd,
  IDENTITY_SAME_AS,
} from "./src/seo.js";
import worker, { publicPayload } from "./src/index.js";
import { CONTENT_SIGNAL, HTML_CSP } from "./src/http.js";
import { responseParagraph, visitorResponse } from "./src/visitorResponse.js";
import {
  CATALOG_FALLBACK_PRODUCTS,
  CATALOG_SLUGS,
  CATALOG_PRODUCT_COUNT,
  RUNTIME_CARD,
  FRAGGATE_CARD,
  AZNET_CARD,
  AZHUB_CARD,
  AZINTERFACE_CARD,
  AZCOHERENCE_CARD,
  softwareApiDoc,
  BINDING_CATALOG_URLS,
  BINDING_SOFTWARE_URLS,
  HTTPS_CATALOG_TRIES,
  SOFTWARE_JSON_PATH,
  FRAGGATE_LIST_PATH,
  EXTRA_SUITE_SLUGS,
  OMIT_UNTIL_WORKER_SLUGS,
  fetchCatalogProducts,
  attachCatalogCounters,
  loadCatalogForHtml,
  packedCatalogSnapshot,
  resetCatalogCache,
  SOFTWARE_HTML_CACHE_CONTROL,
  softwareSuite,
  publicSoftwaresList,
  publicSoftwaresHtmlList,
  productsFromCatalogDoc,
  suiteFamily,
  sortSoftwareSuite,
  parseCounterDoc,
  publicProduct,
  compactProduct,
  hubProductCopy,
  omitUntilWorker,
  stripRuntimeFragGateMash,
} from "./src/catalog.js";
import {
  FRAGGATE_DOWNLOAD, FRAGGATE_WORKER, AZBROWSER_DOWNLOAD, AZBROWSER_WORKER,
  AZNET_DOWNLOAD, AZNET_WORKER,
  AZHUB_DOWNLOAD, AZHUB_WORKER, AZINTERFACE_DOWNLOAD, AZINTERFACE_WORKER,
  AZCOHERENCE_DOWNLOAD, AZCOHERENCE_WORKER, AZCOHERENCE_GITHUB, AZCOHERENCE_SLUG,
  SPECTRALLOCK_SLUG, SPECTRALLOCK_NAME, SPECTRALLOCK_ONE_LINE, SPECTRALLOCK_UNREDACT,
  SPECTRALLOCK_RECOVER, SPECTRALLOCK_HANDWRITING,
  SPECTRALLOCK_GITHUB, SPECTRALLOCK_REFUSE, SPECTRALLOCK_ADDENDUM,
} from "./src/seo.js";

function mockEnv(extra = {}) {
  const stmt = {
    bind() {
      return stmt;
    },
    async first() {
      return null;
    },
    async all() {
      return { results: [] };
    },
    async run() {
      return { success: true };
    },
  };
  return {
    DB: {
      prepare() {
        return stmt;
      },
      async batch() {
        return [];
      },
    },
    MESH_PROBE_ORIGIN: false,
    ...extra,
  };
}

describe("Aziel Eliab page chrome", () => {
  it("uses the corpus identity path /AzielEliab", () => {
    assert.equal(AZIEL_ELIAB_PATH, "/AzielEliab");
    assert.equal(AZIEL_CORPUS_PATH, "/AzielCorpusLibrary");
    assert.equal(REASON_PATH, "/reason");
    assert.equal(SOFTWARE_PATH, "/software");
    assert.equal(RUNTIME_PATH, "/runtime");
    assert.equal(DONATE_PATH, "/donate");
  });

  it("keeps the manifesto paragraphs and signature exactly", () => {
    assert.equal(AZIEL_MANIFESTO.length, 4);
    assert.equal(
      AZIEL_MANIFESTO[0],
      "I made this because a debate with no record becomes a pulpit, and a pulpit with no score becomes a private religion. Intelligent design was never the point by itself. The point was whether a claim could stand in the open, be answered, and leave something behind that was not just my voice.",
    );
    assert.equal(AZIEL_SIGNATURE, "— Aziel Eliab");
    const text = azielEliabText();
    assert.ok(text.endsWith("— Aziel Eliab\n"));
  });

  it("orders nav Engine | Reason | Softwares | Runtime | Receipts | Verify | Donate | Aziel Eliab | Aziel | Aziel Corpus Library | He Didn't Jump", () => {
    const nav = topNav("/verify");
    assert.match(
      nav,
      /href="\/">Engine<\/a><span class="sep">\|<\/span><a href="\/reason">Reason<\/a><span class="sep">\|<\/span><a href="\/software">Softwares<\/a><span class="sep">\|<\/span><a href="\/doors">Doors<\/a><span class="sep">\|<\/span><a href="\/runtime">Runtime<\/a><span class="sep">\|<\/span><a href="\/receipts">Receipts<\/a><span class="sep">\|<\/span><a href="\/verify"/,
    );
    assert.match(
      nav,
      /href="\/verify"[^>]*>Verify<\/a><span class="sep">\|<\/span><a href="\/donate">Donate<\/a><span class="sep">\|<\/span><a href="\/AzielEliab" class="aziel">Aziel Eliab<\/a><span class="sep">\|<\/span><a href="\/aziel" class="aziel">Aziel<\/a><span class="sep">\|<\/span><a href="https:\/\/www\.azielcorpuslibrary\.net\/AzielEliab" class="aziel">Aziel Corpus Library<\/a><span class="sep">\|<\/span><a href="https:\/\/www\.hedidntjump\.com\/" class="aziel">He Didn't Jump<\/a>/,
    );
    assert.match(CSS, /--royal:#6b3fa0/);
    assert.match(CSS, /--royal-deep:#4a2870/);
    assert.match(CSS, /\.brandmark\{width:40px;height:40px/);
    assert.match(CSS, /\.nav2\{display:flex;flex-wrap:wrap/);
    assert.match(CSS, /overflow-wrap:anywhere/);
    assert.match(CSS, /overflow-x:hidden/);
    assert.match(CSS, /\.launch-ready\{[^}]*overflow-wrap:anywhere/);
  });

  it("puts the rose-star brand mark top-left and scrubs everblooming-sigil wording", () => {
    assert.equal(BRAND_MARK_PATH, "/sigil.png");
    assert.equal(BRAND_MARK, "https://godlock.uk/sigil.png");
    assert.equal(BRAND_MARK_ALT, "Aziel Eliab rose-star brand mark. Author Aziel Eliab.");
    assert.match(
      brandRow(),
      /<img class="brandmark" src="\/sigil\.png" width="40" height="40" alt="" decoding="async" fetchpriority="high"><div class="brand">GodLock<\/div>/,
    );
    const html = page("GodLock", "<p>body</p>", { path: "/", kind: "home" });
    const markAt = html.indexOf('class="brandmark"');
    const brandAt = html.indexOf('class="brand"');
    const navAt = html.indexOf('class="nav2"');
    assert.ok(markAt > 0 && markAt < brandAt && brandAt < navAt);
    assert.match(html, /rel="preload" href="\/sigil\.png" as="image" fetchpriority="high"/);
    assert.match(html, /rel="icon" href="\/sigil\.png" type="image\/png"/);
    assert.match(html, /property="og:image" content="https:\/\/godlock\.uk\/og\.png"/);
    assert.match(html, /property="og:image:width" content="1200"/);
    assert.match(html, /property="og:image:height" content="630"/);
    assert.match(html, /property="og:image:alt" content="GodLock\. The Debate Site of Intelligent Design\. Author Aziel Eliab\."/);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    assert.match(html, /name="twitter:image" content="https:\/\/godlock\.uk\/og\.png"/);
    assert.match(html, /name="twitter:image:alt" content="GodLock\. The Debate Site of Intelligent Design\. Author Aziel Eliab\."/);
    assert.doesNotMatch(html, /everblooming/i);
    assert.doesNotMatch(html, /Aziel Eliab sigil/);
    assert.match(html, /Author Aziel Eliab/);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const person = ld["@graph"].find((n) => n["@type"] === "Person");
    assert.equal(person.name, "Aziel Eliab");
    assert.equal(person.image, BRAND_MARK);
    assert.ok(person.alternateName.includes("Elias Artista"));
    assert.equal(person.description, WHAT_AZIEL_ELIAB_DOES);
    assert.equal(person.seeAlso, "https://godlock.uk/person.jsonld");
    assert.doesNotMatch(JSON.stringify(person), /\bABAD\b/);
    assert.doesNotMatch(JSON.stringify(person.knowsAbout || []), /AZDOC-/);
    assert.ok(person.sameAs.includes(AUTHOR_GITHUB));
    assert.ok(person.sameAs.includes(GITHUB_SECONDARY));
    assert.doesNotMatch(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, ""), /Elias Artista/);
  });

  it("renders crawlable manifesto HTML with a Digital Library cross-link", () => {
    const html = page("Aziel Eliab", azielEliabBody(), { path: AZIEL_ELIAB_PATH, kind: "aziel" });
    assert.match(html, /<title>About Aziel Eliab — GodLock<\/title>/);
    assert.match(html, /name="robots" content="index,follow"/);
    assert.match(html, /rel="canonical" href="https:\/\/godlock\.uk\/AzielEliab"/);
    assert.match(html, /name="keywords" content="Aziel Eliab, GodLock, TRIAD_V3, receipt, intelligent design debate, About Aziel Eliab"/);
    assert.ok(html.includes(AZIEL_MANIFESTO[0]));
    assert.ok(html.includes("— Aziel Eliab"));
    assert.match(html, /GodLock is a product/);
    assert.match(html, /Living publisher Aziel Eliab/);
    const authorAt = html.indexOf('<p class="author">Author Aziel Eliab</p>');
    const navAt = html.indexOf('class="nav2"');
    assert.ok(authorAt >= 0 && navAt > authorAt);
    assert.doesNotMatch(html, /class="identity-lock"/);
    assert.ok(!html.includes(VISIBLE_IDENTITY_LOCK));
    assert.match(html, /href="https:\/\/www\.azielcorpuslibrary\.net\/AzielEliab">Aziel Eliab — Digital Library<\/a>/);
    assert.match(html, /href="https:\/\/www\.hedidntjump\.com\/">He Didn't Jump<\/a>/);
    const manifesto = html.match(/<section class="about-aziel"[\s\S]*?<\/section>/)[0];
    assert.ok(!manifesto.includes(IDENTITY_LOCK_LINE));
    assert.doesNotMatch(manifesto, /Person @id https:\/\/www\.azieleliab\.com\/#aziel/);
    assert.doesNotMatch(azielEliabBody(), new RegExp(IDENTITY_LOCK_LINE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.doesNotMatch(manifesto, /MCP|OpenAPI|runtime_session|Workers AI/i);
    assert.doesNotMatch(azielEliabBody(), /MCP|OpenAPI|runtime_session|Workers AI/i);
    assert.match(html, /Part of the Aziel Eliab ecosystem/);
    assert.match(html, /href="https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/aziel-runtime">Try on Glama<\/a>/);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const person = ld["@graph"].find((n) => n["@type"] === "Person");
    assert.equal(person["@id"], AZIEL_PERSON_ID);
    assert.equal(person.name, "Aziel Eliab");
    assert.ok(person.alternateName.includes("Aziel Elroi Eliab"));
    assert.ok(person.alternateName.includes("Elias Artista"));
    assert.ok(person.alternateName.includes("The Revealer of The Sealed"));
    assert.ok(person.alternateName.includes("Revealer of The Sealed"));
    assert.ok(person.alternateName.includes("עזיאל אל ראי אליאב"));
    assert.ok(person.alternateName.includes("AzielEliab"));
    assert.ok(person.alternateName.includes("azieleliab"));
    assert.equal(person.disambiguatingDescription.startsWith("Aziel Eliab (also known as"), true);
    assert.ok(Array.isArray(person.hasOccupation));
    assert.ok(person.workExample.some((work) => work.url === "https://www.azielcorpuslibrary.net/record/AZDOC-E03E61D8E50B"));
    assert.ok(!person.alternateName.includes("Everblooming Flower"));
    assert.equal(person.description, WHAT_AZIEL_ELIAB_DOES);
    assert.equal(person.seeAlso, "https://godlock.uk/person.jsonld");
    assert.doesNotMatch(JSON.stringify(person), /\bABAD\b/);
    assert.equal(person.url, AZIEL_OFFICIAL);
    assert.ok(person.sameAs.includes("https://godlock.uk/AzielEliab"));
    assert.ok(person.sameAs.includes(LIBRARY_AZIEL));
    assert.ok(person.sameAs.includes("https://www.hedidntjump.com/"));
    assert.ok(person.sameAs.includes(AUTHOR_GITHUB));
    assert.ok(person.sameAs.includes(GITHUB_SECONDARY));
    assert.ok(person.sameAs.includes(GITHUB));
    const about = ld["@graph"].find((n) => {
      const types = [].concat(n["@type"] || []);
      return types.includes("AboutPage");
    });
    assert.ok(about);
    assert.ok([].concat(about["@type"]).includes("AboutPage"));
    assert.ok([].concat(about["@type"]).includes("ProfilePage"));
    assert.equal(about.name, "About Aziel Eliab");
    assert.ok((about.relatedLink || []).includes(LIBRARY_AZIEL));
    assert.ok((about.relatedLink || []).includes("https://www.hedidntjump.com/"));
    assert.ok((about.relatedLink || []).includes(CANON_HOST + "/reason"));
    for (const url of identityMachineUrls()) {
      assert.ok((about.relatedLink || []).includes(url), url);
      assert.ok((about.significantLink || []).includes(url), url);
    }
    const aboutWork = ld["@graph"].find((n) => n["@id"] === CANON_HOST + "/AzielEliab#public-work");
    assert.ok(aboutWork);
    assert.equal(aboutWork.description, ABOUT_PUBLIC_WORK_LEAD);
    const faq = ld["@graph"].find((n) => n["@type"] === "FAQPage");
    assert.ok(faq);
    assert.ok((faq.mainEntity || []).some((q) => q.name === "Why does GodLock exist?"));
    assert.ok((about.mentions || []).some((m) => m && m.name === "How GodLock is scored"));
    assert.equal(person.identifier, "Aziel Eliab");
    assert.equal(person.givenName, "Aziel");
    assert.equal(person.familyName, "Eliab");
    assert.ok((person.knowsAbout || []).includes("GodLock"));
    assert.equal(about.identifier, "about-aziel-eliab");
    assert.ok((about.significantLink || []).includes(LIBRARY_AZIEL));
    assert.ok((about.significantLink || []).includes("https://www.hedidntjump.com/"));
    assert.ok((about.mentions || []).some((m) => m && m["@id"] === "https://godlock.uk/software#page"));
    assert.ok(ld["@graph"].some((n) => n["@type"] === "BreadcrumbList"));
  });
});

describe("Aziel Eliab SEO surfaces", () => {
  it("describes the identity page", () => {
    assert.match(defaultDescription("aziel"), /Aziel Eliab/);
    const meta = headMeta({ title: "Aziel Eliab", path: "/AzielEliab", kind: "aziel" });
    assert.match(meta, /name="robots" content="index,follow"/);
    assert.match(meta, /og:title" content="About Aziel Eliab — GodLock"/);
    const person = personNode();
    assert.equal(person["@id"], AZIEL_PERSON_ID);
    assert.deepEqual(personRef(), { "@id": "https://www.azieleliab.com/#aziel" });
    assert.ok(person.alternateName.includes("Elias Artista"));
    assert.equal(person.description, WHAT_AZIEL_ELIAB_DOES);
    assert.equal(person.seeAlso, CANON_HOST + "/person.jsonld");
    assert.doesNotMatch(JSON.stringify(person.knowsAbout || []), /AZDOC-/);
    assert.ok(person.sameAs.includes(CANON_HOST + "/AzielEliab"));
    assert.ok(person.sameAs.includes(LIBRARY_AZIEL));
    assert.ok(person.sameAs.includes("https://www.azielcorpuslibrary.net/"));
    assert.ok(person.sameAs.includes("https://www.hedidntjump.com/"));
    assert.ok(person.sameAs.includes(AUTHOR_GITHUB));
    assert.ok(person.sameAs.includes(GITHUB_SECONDARY));
    assert.ok(person.sameAs.includes(GITHUB));
    assert.ok(person.sameAs.includes(AZIEL_OFFICIAL));
    assert.ok(person.sameAs.includes(CANON_HOST + "/"));
    assert.ok(person.sameAs.includes("https://x.com/AzielEliab"));
  });

  it("lists identity and library pages in robots, sitemap, cite, llms, and ai", async () => {
    const robots = robotsTxt();
    assert.match(robots, /Allow: \/AzielEliab/);
    assert.match(robots, /Allow: \/who\n/);
    assert.match(robots, /Allow: \/reason/);
    assert.match(robots, /Allow: \/donate/);
    assert.match(robots, /Allow: \/receipts/);
    assert.doesNotMatch(robots, /Allow: \/AzielCorpusLibrary/);
    assert.match(robots, /Allow: \/software/);
    assert.match(robots, /Allow: \/v1\/software/);
    assert.match(robots, /Allow: \/mesh/);
    assert.match(robots, /Allow: \/v1\/mesh\nAllow: \/v1\/mesh\/status/);
    assert.match(robots, /Allow: \/runtime\nAllow: \/runtime\//);
    assert.match(robots, /Allow: \/ai\.txt/);
    assert.match(robots, /Allow: \/shelves/);
    assert.match(robots, /Allow: \/v1\/shelves/);
    assert.match(robots, /Allow: \/\.well-known\/mcp\.json/);
    assert.match(robots, /Allow: \/mcp\.json/);
    assert.match(robots, /Allow: \/openapi\.json/);
    assert.match(robots, /MCP discovery: \/\.well-known\/mcp\.json \/mcp\.json → POST \/runtime\/mcp\./);
    assert.match(robots, /Content-Signal: search=yes, ai-input=yes, ai-train=yes/);
    assert.match(robots, /User-agent: Googlebot\nAllow: \//);
    assert.match(robots, /User-agent: Googlebot-Image\nAllow: \//);
    assert.match(robots, /User-agent: Googlebot-News\nAllow: \//);
    assert.match(robots, /User-agent: Claude-Web\nAllow: \//);
    assert.match(robots, /User-agent: xAI-Grok\nAllow: \//);
    assert.match(robots, /User-agent: DeepSeekBot\nAllow: \//);
    assert.match(robots, /User-agent: DuckAssist\nAllow: \//);
    assert.match(robots, /User-agent: Cloudflare-AI-Search\nAllow: \//);
    assert.match(robots, /Sitemap: https:\/\/aziel-runtime\.vibelock\.workers\.dev\/sitemap\.xml/);
    assert.match(robots, /User-agent: GPTBot\nAllow: \//);
    assert.match(robots, /User-agent: ChatGPT-User\nAllow: \//);
    assert.match(robots, /User-agent: OAI-SearchBot\nAllow: \//);
    assert.match(robots, /User-agent: Grok\nAllow: \//);
    assert.match(robots, /User-agent: Venice\nAllow: \//);
    assert.match(robots, /User-agent: Google-Extended\nAllow: \//);
    assert.match(robots, /User-agent: ClaudeBot\nAllow: \//);
    assert.match(robots, /User-agent: PerplexityBot\nAllow: \//);
    assert.match(robots, /User-agent: bingbot\nAllow: \//);
    assert.match(robots, /User-agent: FacebookBot\nAllow: \//);
    assert.match(robots, /User-agent: facebookexternalhit\nAllow: \//);
    assert.match(robots, /User-agent: Meta-ExternalAds\nAllow: \//);
    assert.match(robots, /User-agent: TikTokSpider\nAllow: \//);
    assert.match(robots, /User-agent: Baiduspider\nAllow: \//);
    assert.match(robots, /User-agent: YandexBot\nAllow: \//);
    assert.match(robots, /User-agent: NeevaBot\nAllow: \//);
    assert.equal(new Set(AI_CRAWLER_AGENTS).size, AI_CRAWLER_AGENTS.length);
    for (const agent of [
      "Googlebot",
      "Googlebot-Image",
      "Googlebot-News",
      "Googlebot-Video",
      "Google-Read-Aloud",
      "Claude-Web",
      "DuckAssist",
      "xAI",
      "xAI-Grok",
      "DeepSeekBot",
      "Qwenbot",
      "Kimi",
      "Moonshot",
      "BraveBot",
      "Cloudflare-AI-Search",
      "GPTBot",
      "ChatGPT-User",
      "OAI-SearchBot",
      "Grok",
      "Venice",
      "FacebookBot",
      "facebookexternalhit",
      "Meta-ExternalAds",
      "TikTokSpider",
      "Baiduspider",
      "Baiduspider-render",
      "Baiduspider-ai",
      "YandexBot",
      "PanguBot",
      "Kangaroo Bot",
      "Cotoyogi",
      "aiHitBot",
      "webzio-extended",
      "ICC-Crawler",
      "DataForSeoBot",
      "AwarioBot",
      "AwarioSmartBot",
      "AwarioRssBot",
      "Sentibot",
      "peer39_crawler",
      "Seekr",
      "Meltwater",
      "TurnitinBot",
      "Factset_spyderbot",
      "NeevaBot",
    ]) {
      assert.ok(AI_CRAWLER_AGENTS.includes(agent), agent);
    }
    for (const agent of AI_CRAWLER_AGENTS) {
      const block = "User-agent: " + agent + "\nAllow: /";
      assert.ok(robots.includes(block), agent);
      assert.equal(robots.split(block).length - 1, 1, "deduped " + agent);
    }
    const xml = await sitemapXml({});
    assert.ok(xml.includes(CANON_HOST + "/reason"));
    assert.ok(xml.includes(CANON_HOST + "/donate"));
    assert.ok(xml.includes(CANON_HOST + "/receipts"));
    assert.ok(xml.includes("<loc>" + CANON_HOST + "/who</loc>"));
    assert.ok(xml.includes("<loc>" + CANON_HOST + "/who-is</loc>"));
    assert.ok(xml.includes(CANON_HOST + "/count"));
    assert.ok(xml.includes("<loc>" + CANON_HOST + "/doors</loc>"));
    assert.ok(xml.includes("<lastmod>" + new Date().toISOString().slice(0, 10) + "</lastmod>"));
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.ok(locs.length >= 40);
    for (const loc of locs) {
      assert.equal(new URL(loc).hostname, "godlock.uk", loc);
    }
    assert.ok(!xml.includes("<loc>https://www.azieleliab.com/donate</loc>"));
    assert.ok(xml.includes(CANON_HOST + "/AzielEliab"));
    assert.ok(xml.includes("<changefreq>daily</changefreq>"));
    assert.ok(xml.includes("<priority>1.0</priority>"));
    assert.ok((xml.match(/<loc>/g) || []).length >= 40);
    assert.ok(xml.includes(CANON_HOST + "/software#godlock"));
    assert.ok(xml.includes(CANON_HOST + "/software#aziel-runtime"));
    assert.ok(!xml.includes("<loc>" + OFFICIAL_SOFTWARES + "</loc>"));
    assert.ok(!xml.includes(CANON_HOST + "/software#fraggate"));
    assert.ok(!xml.includes(CANON_HOST + "/software#trades-runtime"));
    assert.ok(!xml.includes(CANON_HOST + "/software#peacelock"));
    assert.ok(!xml.includes(CANON_HOST + "/software#4dmap"));
    assert.ok(!xml.includes(CANON_HOST + "/software#embryolock"));
    assert.ok(!xml.includes(CANON_HOST + "/software#azbrowser"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/fraggate/describe?slug=peacelock"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/fraggate/describe?slug=azbrowser"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/fraggate/describe?slug=azcoherence"));
    assert.ok(xml.includes(CANON_HOST + "/v1/software"));
    assert.ok(xml.includes(CANON_HOST + "/runtime"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/runtime.json"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/uses"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/openapi.json"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/llms.txt"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/cite.json"));
    assert.ok(xml.includes(CANON_HOST + "/shelves"));
    assert.ok(!xml.includes("<loc>https://www.azielcorpuslibrary.net/shelves</loc>"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/mcp"));
    assert.ok(xml.includes(CANON_HOST + "/.well-known/mcp.json"));
    assert.ok(xml.includes(CANON_HOST + "/mcp.json"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/software"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/mesh"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/mesh/status"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/mesh/nodes"));
    assert.ok(!xml.includes(CANON_HOST + "/runtime/v1/mesh/list"));
    assert.ok(xml.includes(CANON_HOST + "/mesh"));
    assert.ok(xml.includes(CANON_HOST + "/v1/mesh"));
    assert.ok(xml.includes(CANON_HOST + "/v1/mesh/status"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/fraggate/list"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/update/check"));
    assert.ok(!xml.includes("<loc>https://github.com/AzielEliab/aziel-runtime/tree/main/docs/2.0</loc>"));
    assert.ok(!xml.includes("<loc>https://glama.ai/mcp/servers/AzielEliab/aziel-runtime</loc>"));
    assert.ok(xml.includes(CANON_HOST + "/openapi.json"));
    assert.ok(!xml.includes("<loc>https://aziel-runtime.vibelock.workers.dev/v1/software</loc>"));
    assert.ok(!xml.includes("<loc>https://www.azielcorpuslibrary.net/runtime</loc>"));
    assert.ok(!xml.includes(CANON_HOST + "/AzielCorpusLibrary"));
    assert.ok(!xml.includes("<loc>" + LIBRARY_AZIEL + "</loc>"));
    assert.ok(!xml.includes("<loc>https://www.hedidntjump.com/</loc>"));
    assert.ok(!xml.includes("<loc>https://trades-runtime.vibelock.workers.dev/</loc>"));
    assert.ok(!xml.includes("<loc>https://github.com/AzielEliab/trades-runtime</loc>"));
    assert.ok(!xml.includes("<loc>https://trades-runtime.vibelock.workers.dev/download</loc>"));
    assert.ok(!xml.includes("<loc>https://trades-runtime.vibelock.workers.dev/cite.json</loc>"));
    assert.ok(!xml.includes("<loc>https://trades-runtime.vibelock.workers.dev/llms.txt</loc>"));
    assert.ok(!xml.includes("<loc>https://trades-runtime.vibelock.workers.dev/openapi.json</loc>"));
    assert.ok(!xml.includes("<loc>https://trades-runtime.vibelock.workers.dev/mcp</loc>"));
    assert.ok(!xml.includes("https://trades-runtime-download-tracker.vibelock.workers.dev"));
    assert.ok(!xml.includes(CANON_HOST + "/software#trades-runtime"));
    assert.ok(xml.includes(CANON_HOST + "/runtime/v1/fraggate/describe?slug=spectrallock"));
    assert.ok(!xml.includes("<loc>" + SPECTRALLOCK_UNREDACT + "</loc>"));
    assert.ok(!xml.includes("<loc>" + SPECTRALLOCK_RECOVER + "</loc>"));
    assert.ok(!xml.includes("<loc>" + SPECTRALLOCK_HANDWRITING + "</loc>"));
    assert.ok(!xml.includes("<loc>" + SPECTRALLOCK_GITHUB + "</loc>"));
    assert.ok(!xml.includes("<loc>https://spectrallock-download-tracker.vibelock.workers.dev/</loc>"));
    assert.ok(!xml.includes(CANON_HOST + "/software#spectrallock"));
    const cite = citeDoc();
    assert.equal(cite.specified_fit, CANON_HOST + "/reason");
    assert.equal(cite.reason, CANON_HOST + "/reason");
    assert.equal(cite.donate, CANON_HOST + "/donate");
    assert.equal(cite.receipts, CANON_HOST + "/receipts");
    assert.equal(cite.donate_canonical, "https://www.azieleliab.com/donate");
    assert.equal(cite.donate_spec, "AZL-DONATE-1.0");
    assert.equal(cite.aziel_eliab, CANON_HOST + "/AzielEliab");
    assert.equal(cite.aziel_corpus_library, LIBRARY_AZIEL);
    assert.equal(cite.library_aziel_eliab, LIBRARY_AZIEL);
    assert.equal(cite.author, "Aziel Eliab");
    assert.equal(cite.author_id, AZIEL_PERSON_ID);
    assert.equal(cite.person_id, "https://www.azieleliab.com/#aziel");
    assert.equal(cite.official_site, AZIEL_OFFICIAL);
    assert.equal(cite.he_didnt_jump, "https://www.hedidntjump.com/");
    assert.equal(cite.hedidntjump, "https://www.hedidntjump.com/");
    assert.equal(cite.identity, "Aziel Eliab");
    assert.match(cite.identity_note, /alternateName only/);
    assert.equal(cite.reasoning_spine, "TRIAD_V3 cycle mean. Published corpus triad. No Specified Fit prior.");
    assert.equal(cite.software_html, CANON_HOST + "/software");
    assert.match(cite.software_api_note, /Door remains \/runtime/);
    assert.equal(cite.priority_pages.home, CANON_HOST + "/");
    assert.equal(cite.priority_pages.software, CANON_HOST + "/software");
    assert.equal(cite.priority_pages.aziel_eliab, CANON_HOST + "/AzielEliab");
    assert.equal(cite.priority_pages.verify, CANON_HOST + "/verify");
    assert.equal(cite.priority_pages.receipts, CANON_HOST + "/receipts");
    assert.equal(cite.priority_pages.donate, CANON_HOST + "/donate");
    assert.equal(cite.priority_pages.runtime, CANON_HOST + "/runtime");
    assert.ok(cite.ai_clients.includes("ChatGPT (GPT Actions / OpenAI)"));
    assert.ok(cite.ai_clients.includes("Grok (xAI)"));
    assert.ok(cite.ai_clients.includes("Venice"));
    assert.ok(cite.ai_clients.includes("Claude (Anthropic)"));
    assert.ok(cite.ai_clients.includes("Cursor (MCP)"));
    assert.ok(cite.ai_clients.includes("other MCP/OpenAPI-capable assistants"));
    assert.ok(cite.ai_clients.length >= 16);
    assert.equal(cite.runtime, CANON_HOST + "/runtime");
    assert.equal(cite.runtime_id, "https://www.azieleliab.com/runtime#runtime");
    assert.equal(cite.runtime_parent, "https://www.azieleliab.com/runtime#runtime");
    assert.equal(cite.godlock_runtime_tool, "https://www.azieleliab.com/runtime#godlock");
    assert.deepEqual(cite.runtime_entity_sameAs, [
      "https://github.com/AzielEliab/aziel-runtime",
      "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime",
    ]);
    assert.equal(cite.runtime_version, "2.0.0-rc1");
    assert.equal(cite.runtime_version, RUNTIME_VERSION);
    assert.equal(cite.runtime_abstract, RUNTIME_ABSTRACT);
    assert.equal(cite.seo_abstract_leads, true);
    assert.equal(cite.runtime_official, CANON_HOST + "/runtime");
    assert.equal(cite.runtime_github, GITHUB_RUNTIME);
    assert.equal(cite.runtime_glama, GLAMA_RUNTIME);
    assert.equal(cite.runtime_glama, "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime");
    assert.match(cite.runtime_glama_note, /Verified Glama listing for AzielEliab\/aziel-runtime/);
    assert.equal(cite.runtime_docs, RUNTIME_DOCS_2_0);
    assert.match(cite.runtime_docs, /docs\/2\.0/);
    assert.ok(Array.isArray(cite.runtime_distribution));
    assert.deepEqual(cite.runtime_distribution.map((b) => b.label), [
      "Try on Glama",
      "Official Runtime",
      "Source on GitHub",
      "Documentation/Architecture",
    ]);
    assert.equal(cite.runtime_distribution[0].id, "glama");
    assert.equal(cite.runtime_distribution[0].primary, true);
    assert.equal(cite.runtime_distribution[1].id, "official");
    assert.notEqual(cite.runtime_distribution[1].primary, true);
    assert.equal(cite.runtime_openapi, CANON_HOST + "/runtime/openapi.json");
    assert.equal(cite.runtime_mcp, CANON_HOST + "/runtime/mcp");
    assert.equal(cite.mcp_discovery, CANON_HOST + "/.well-known/mcp.json");
    assert.equal(cite.mcp_discovery_alias, CANON_HOST + "/mcp.json");
    assert.equal(cite.priority_pages.mcp_discovery, CANON_HOST + "/.well-known/mcp.json");
    assert.equal(cite.priority_pages.mcp_discovery_alias, CANON_HOST + "/mcp.json");
    assert.match(cite.mcp_discovery_note, /Door remains \/runtime/);
    assert.equal(cite.runtime_mesh, CANON_HOST + "/runtime/v1/mesh");
    assert.equal(cite.runtime_mesh_status, CANON_HOST + "/runtime/v1/mesh/status");
    assert.equal(cite.runtime_mesh_nodes, CANON_HOST + "/runtime/v1/mesh/nodes");
    assert.equal(cite.runtime_mesh_list, CANON_HOST + "/runtime/v1/mesh/nodes");
    assert.equal(cite.mesh, CANON_HOST + "/mesh");
    assert.equal(cite.mesh_local, CANON_HOST + "/v1/mesh");
    assert.equal(cite.mesh_status_local, CANON_HOST + "/v1/mesh/status");
    assert.equal(cite.mesh_get_never_enables, true);
    assert.equal(cite.mesh_spec, "QNM-BUILD-1.0");
    assert.equal(cite.mesh_law, "SPLIT THE WIRES");
    assert.equal(cite.mesh_law_spec, "SPLIT-THE-WIRES-1.0");
    assert.equal(cite.mesh_cold_copy, "COLD-COPY SURVIVAL");
    assert.equal(cite.mesh_reheal, "REHEAL");
    assert.equal(cite.mesh_reheal_spec, "REHEAL-1.0");
    assert.equal(cite.mesh_neighbor_talkback, false);
    assert.equal(cite.mesh_reheal_allowed, "live|locked|isolated|tip-hash");
    assert.equal(cite.mesh_reheal_forbidden, "bodies|diffs|vote-to-fix");
    assert.equal(cite.mesh_reheal_action, "isolate+drop-tether+local-phoenix");
    assert.equal(cite.mesh_softwares_runtime_only, true);
    assert.equal(cite.mesh_phoenix_brings_uk_back, false);
    assert.equal(cite.mesh_live_sync, false);
    assert.equal(cite.mesh_server_pull_erases_records, false);
    assert.equal(cite.mesh_data_outlives_creators, true);
    assert.equal(cite.ingest_as_receipt, "INGEST-AS-RECEIPT");
    assert.equal(cite.ingest_as_receipt_spec, "INGEST-AS-RECEIPT-1.0");
    assert.equal(cite.ingest_growth, "ON");
    assert.equal(cite.ingest_cite_dont_merge, "cite, don't merge");
    assert.equal(cite.re_expand_from_archive, "RE-EXPAND-FROM-ARCHIVE");
    assert.equal(cite.re_expand_crawlers, false);
    assert.equal(cite.re_expand_ai_ingest_is_tarball, false);
    assert.equal(cite.cross_network_survival, "CROSS-NETWORK-SURVIVAL");
    assert.match(cite.cross_network_survival_rule, /cold copies across independent shelves/);
    assert.equal(cite.no_lie_no_rewrite, "NO-LIE / NO-REWRITE");
    assert.match(cite.no_lie_no_rewrite_rule, /no rewrite key/);
    assert.match(cite.no_lie_no_rewrite_network, /never allowed to lie/);
    assert.equal(cite.mesh_default, "on");
    assert.equal(cite.mesh_readonly, true);
    assert.equal(cite.mesh_default_off, undefined);
    assert.equal(cite.runtime_mesh_disable, undefined);
    assert.equal(cite.mesh_anonymity_network, false);
    assert.equal(cite.mesh_node_gate, false);
    assert.equal(cite.mesh_auto_heal, false);
    assert.equal(cite.mesh_rollup, "rollup.live is Softwares (software_nodes / active_nodes), not Live Nodes; Live Nodes are live_nodes / rollup.mesh");
    assert.equal(cite.nodes, "human mesh users + cited human uses");
    assert.equal(cite.live_nodes, "one fleet total (human mesh users + site viewers on godlock.uk, azieleliab.com, and azielcorpuslibrary.net; not He Didn't Jump; not Softwares; uses are not live)");
    assert.equal(cite.live_nodes_plane, "human-mesh-users-site-viewers");
    assert.equal(cite.live_nodes_source, CANON_HOST + "/v1/mesh");
    assert.equal(cite.live_nodes_worker, "d7b63ac1");
    assert.equal(cite.live_nodes_sot, "aziel-runtime#151 LIVE Worker d7b63ac1");
    assert.equal(cite.software_nodes, "Softwares {slug}-worker roster (never Nodes or Live Nodes); same plane as rollup.live and active_nodes");
    assert.equal(cite.anon_broadcast, "https://github.com/AzielEliab/anon-broadcast");
    assert.equal(cite.anon_broadcast_publish_path, false);
    assert.match(cite.anon_broadcast_note, /Local communique style tool/);
    assert.equal(cite.runtime_uses, CANON_HOST + "/runtime/v1/uses");
    assert.match(cite.runtime_uses_note, /Not GodLock product Uses/);
    assert.equal(cite.runtime_library, "https://www.azielcorpuslibrary.net/runtime");
    assert.ok(cite.sameAs.includes(CANON_HOST + "/runtime"));
    assert.equal(cite.door, "fraggate");
    assert.equal(cite.software_catalog, CANON_HOST + "/runtime/v1/software");
    assert.equal(cite.software_api, CANON_HOST + "/v1/software");
    assert.equal(cite.azcoherence, OFFICIAL_SOFTWARES + "#azcoherence");
    assert.equal(cite.azcoherence_name, "AZCoherence");
    assert.equal(cite.azcoherence_slug, "azcoherence");
    assert.equal(cite.azcoherence_worker, AZCOHERENCE_WORKER);
    assert.equal(cite.azcoherence_github, AZCOHERENCE_GITHUB);
    assert.equal(cite.azcoherence_download, AZCOHERENCE_DOWNLOAD);
    assert.equal(cite.azcoherence_runtime, CANON_HOST + "/runtime/v1/pull/azcoherence");
    assert.equal(cite.azcoherence_fraggate, CANON_HOST + "/runtime/v1/fraggate/describe?slug=azcoherence");
    assert.equal(cite.azcoherence_peer, "azclce");
    assert.match(cite.azcoherence_note, /Peer AZ-CLCE/);
    assert.equal(cite.software_fraggate, CANON_HOST + "/runtime/v1/fraggate/list");
    assert.equal(cite.openapi, CANON_HOST + "/openapi.json");
    assert.match(cite.update_check, /\/v1\/update\/check\?slug=godlock/);
    const llms = llmsDoc();
    assert.match(llms, /## Priority pages/);
    assert.match(llms, /Softwares: https:\/\/godlock\.uk\/software/);
    assert.match(llms, /About Aziel Eliab: https:\/\/godlock\.uk\/AzielEliab/);
    assert.match(llms, /Runtime FragGate door: https:\/\/godlock\.uk\/runtime/);
    assert.match(llms, /Catalog JSON \(SEO proxy; door remains \/runtime\): https:\/\/godlock\.uk\/v1\/software/);
    assert.match(llms, /How GodLock is scored \(TRIAD_V3\): https:\/\/godlock\.uk\/reason/);
    assert.match(llms, /Receipts: https:\/\/godlock\.uk\/receipts/);
    assert.match(llms, /Donate: https:\/\/godlock\.uk\/donate \(AZL-DONATE-1\.0\)\. Same door: https:\/\/www\.azieleliab\.com\/donate/);
    assert.match(llms, /AZCoherence \(azcoherence\)/);
    assert.match(llms, /AZCoherence Worker: https:\/\/azcoherence-download-tracker\.vibelock\.workers\.dev\//);
    assert.match(llms, /AZCoherence GitHub: https:\/\/github\.com\/AzielEliab\/AZCoherence/);
    assert.match(llms, /AZCoherence runtime: https:\/\/godlock\.uk\/runtime\/v1\/pull\/azcoherence/);
    assert.match(llms, /AZCoherence FragGate: https:\/\/godlock\.uk\/runtime\/v1\/fraggate\/describe\?slug=azcoherence/);
    assert.match(llms, /Software API: https:\/\/godlock\.uk\/v1\/software/);
    assert.match(llms, /Peer AZ-CLCE/);
    assert.match(llms, /Live software catalog: https:\/\/godlock\.uk\/runtime\/v1\/software/);
    assert.match(llms, /FragGate list fallback: https:\/\/godlock\.uk\/runtime\/v1\/fraggate\/list/);
    assert.match(llms, /Aziel Eliab: https:\/\/godlock\.uk\/AzielEliab/);
    assert.match(llms, /Aziel Corpus Library: https:\/\/www\.azielcorpuslibrary\.net\/AzielEliab/);
    assert.match(llms, /He Didn't Jump: https:\/\/www\.hedidntjump\.com\//);
    assert.doesNotMatch(llms, /Aziel Corpus Library: https:\/\/godlock\.uk\/AzielCorpusLibrary/);
    assert.match(llms, /first card is GodLock/);
    assert.match(llms, /\/v1\/software JSON is hub-local/);
    assert.match(llms, /Software listing: https:\/\/www\.azieleliab\.com\/software/);
    assert.doesNotMatch(llms, /Suite doors available from GodLock/);
    assert.doesNotMatch(llms, /Digital Library identity/);
    assert.doesNotMatch(llms, /matching Digital Library Software completeness/);
    assert.doesNotMatch(llms, /same completeness as the Digital Library/);
    assert.doesNotMatch(llms, /Aziel Eliab Softwares catalog/);
    assert.match(llms, /## Runtime \(FragGate door\)/);
    assert.ok(llms.indexOf(RUNTIME_ABSTRACT) < llms.indexOf("Live version: 2.0.0-rc1"));
    assert.ok(llms.indexOf("## Runtime (FragGate door)") < llms.indexOf(RUNTIME_ABSTRACT));
    assert.match(llms, /Try on Glama: https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/aziel-runtime/);
    assert.match(llms, /Official Runtime: https:\/\/godlock\.uk\/runtime/);
    assert.match(llms, /Source on GitHub: https:\/\/github\.com\/AzielEliab\/aziel-runtime/);
    assert.match(llms, /Documentation\/Architecture: https:\/\/github\.com\/AzielEliab\/aziel-runtime\/tree\/main\/docs\/2\.0/);
    assert.ok(llms.indexOf("Try on Glama:") < llms.indexOf("Official Runtime:"));
    assert.doesNotMatch(llms, /glama\.ai\/mcp\/servers\/@[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+/);
    assert.match(llms, /Door: https:\/\/godlock\.uk\/runtime/);
    assert.match(llms, /OpenAPI: https:\/\/godlock\.uk\/runtime\/openapi\.json/);
    assert.match(llms, /MCP: POST https:\/\/godlock\.uk\/runtime\/mcp/);
    assert.match(llms, /MCP discovery: https:\/\/godlock\.uk\/\.well-known\/mcp\.json/);
    assert.match(llms, /MCP discovery alias: https:\/\/godlock\.uk\/mcp\.json/);
    assert.match(llms, /MCP discovery: https:\/\/godlock\.uk\/\.well-known\/mcp\.json and https:\/\/godlock\.uk\/mcp\.json → POST https:\/\/godlock\.uk\/runtime\/mcp/);
    assert.match(llms, /Suite mesh \(read-only, on\): https:\/\/godlock\.uk\/runtime\/v1\/mesh/);
    assert.doesNotMatch(llms, /default off/i);
    assert.doesNotMatch(llms, /Remain-OFF/);
    assert.doesNotMatch(llms, /enable \/ disable/);
    assert.match(llms, /GET \/v1\/mesh never enables/);
    assert.match(llms, /Same-origin mesh \(Live Nodes clients\): https:\/\/godlock\.uk\/v1\/mesh/);
    assert.match(llms, /Same-origin mesh status: https:\/\/godlock\.uk\/v1\/mesh\/status/);
    assert.match(llms, /Mesh status: https:\/\/godlock\.uk\/runtime\/v1\/mesh\/status/);
    assert.match(llms, /Mesh nodes: https:\/\/godlock\.uk\/runtime\/v1\/mesh\/nodes/);
    assert.match(llms, /Nodes: human mesh users \+ cited human uses from Worker \/v1\/mesh\. Not Softwares\./);
    assert.match(llms, /Live Nodes: presence only \(human mesh users \+ current website viewers\)\. Uses are not live presence\./);
    assert.match(llms, /Live Nodes fleet: one total from GET \/v1\/mesh live_nodes \(or rollup\.mesh; plane human-mesh-users-site-viewers\)/);
    assert.match(llms, /rollup\.live is Softwares \(software_nodes \/ active_nodes\), not Live Nodes/);
    assert.match(llms, /Live Nodes SoT: aziel-runtime#151 LIVE Worker d7b63ac1/);
    assert.match(llms, /QNM-BUILD-1\.0 presence: live\|locked\|isolated counts only/);
    assert.match(llms, /SPLIT THE WIRES/);
    assert.match(llms, /COLD-COPY SURVIVAL/);
    assert.match(llms, /REHEAL refuse/);
    assert.match(llms, /No neighbor talk-back-to-health/);
    assert.match(llms, /Softwares stays Runtime-only/);
    assert.match(llms, /## INGEST-AS-RECEIPT/);
    assert.match(llms, /cite, don't merge/i);
    assert.match(llms, /## RE-EXPAND-FROM-ARCHIVE/);
    assert.match(llms, /## CROSS-NETWORK-SURVIVAL/);
    assert.match(llms, /## NO-LIE \/ NO-REWRITE/);
    assert.match(llms, /copies not all on one tunnel/);
    assert.match(llms, /Crawlers don't re-expand/);
    assert.match(llms, /AI ingest is the receipt path/);
    assert.match(llms, /Die-with-pull does not bring godlock\.uk back/);
    assert.match(llms, /No Node Gate/);
    assert.match(llms, /No auto-heal/);
    assert.match(llms, /anon-broadcast local communique style tool/);
    assert.match(llms, /API uses \(this door\): https:\/\/godlock\.uk\/runtime\/v1\/uses/);
    assert.match(llms, /Library door: https:\/\/www\.azielcorpuslibrary\.net\/runtime/);
    assert.match(llms, /Works with ChatGPT \(GPT Actions \/ OpenAI\), Grok \(xAI\), Venice, Claude \(Anthropic\)/);
    assert.match(llms, /Cursor \(MCP\), Glama \(MCP\), Perplexity, Microsoft Copilot \/ Bing, Google Gemini \/ Vertex/);
    assert.match(llms, /GPTBot, ChatGPT-User, OAI-SearchBot, Venice, Grok, Google-Extended/);
    assert.doesNotMatch(llms, /Use with Grok, ChatGPT, Venice/);
    assert.equal(aiDoc(), llmsDoc());
    const openapiRes = await worker.fetch(new Request("https://godlock.uk/openapi.json"), mockEnv());
    assert.equal(openapiRes.status, 200);
    const spec = await openapiRes.json();
    assert.equal(spec.openapi, "3.1.0");
    assert.ok(spec.paths["/software"]);
    assert.ok(spec.paths["/v1/software"]);
    assert.ok(spec.paths["/donate"]);
    assert.ok(spec.paths["/receipts"]);
    assert.ok(spec.paths["/verify"]);
    assert.ok(spec.paths["/reason"]);
    assert.ok(spec.paths["/AzielEliab"]);
    assert.ok(spec.paths["/who"]);
    assert.ok(spec.paths["/who-is"]);
    assert.ok(spec.paths["/person.jsonld"]);
    assert.ok(spec.paths["/.well-known/person.jsonld"]);
    assert.ok(spec.paths["/.well-known/mcp.json"]);
    assert.ok(spec.paths["/mcp.json"]);
    assert.ok(spec.paths["/count"]);
    assert.ok(spec.paths["/runtime"]);
    assert.ok(spec.paths["/runtime/v1/software"]);
    assert.ok(spec.paths["/v1/mesh"]);
    assert.ok(spec.paths["/v1/mesh/status"]);
    assert.ok(spec.paths["/runtime/v1/mesh"]);
    assert.ok(spec.paths["/runtime/v1/mesh/status"]);
    assert.ok(spec.paths["/runtime/v1/mesh/nodes"]);
    assert.ok(!spec.paths["/runtime/v1/mesh/list"]);
    assert.ok(spec.paths["/runtime/v1/mesh/join"]);
    assert.ok(!spec.paths["/runtime/v1/mesh/disable"]);
    assert.ok(spec.paths["/mesh"]);
    assert.ok(spec.paths["/runtime/v1/update/check"]);
    assert.doesNotMatch(JSON.stringify(spec), /\bABAD\b/);
    const wellMcp = await worker.fetch(new Request("https://godlock.uk/.well-known/mcp.json"), mockEnv());
    const aliasMcp = await worker.fetch(new Request("https://godlock.uk/mcp.json"), mockEnv());
    assert.equal(wellMcp.status, 200);
    assert.equal(aliasMcp.status, 200);
    assert.match(wellMcp.headers.get("Content-Type") || "", /application\/json/);
    const wellMcpDoc = await wellMcp.json();
    const aliasMcpDoc = await aliasMcp.json();
    const expectedMcp = mcpDiscoveryDoc();
    assert.deepEqual(wellMcpDoc, expectedMcp);
    assert.deepEqual(aliasMcpDoc, expectedMcp);
    assert.equal(expectedMcp.endpoint, CANON_HOST + "/runtime/mcp");
    assert.equal(expectedMcp.method, "POST");
    assert.equal(expectedMcp.door, "fraggate");
    assert.equal(expectedMcp.product, "GodLock");
    assert.equal(expectedMcp.person_id, AZIEL_PERSON_ID);
    assert.equal(expectedMcp.runtime_id, "https://www.azieleliab.com/runtime#runtime");
    assert.match(expectedMcp.note, /Discovery JSON pointing at the same-origin Runtime MCP door/);
    assert.doesNotMatch(expectedMcp.endpoint, /^https:\/\/godlock\.uk\/mcp$/);
    const hostMcp = await worker.fetch(new Request("https://godlock.uk/mcp", { method: "POST", body: "{}", headers: { "Content-Type": "application/json" } }), mockEnv());
    assert.notEqual(hostMcp.status, 200);
  });

  it("308s about/kebab/case variants to the canonical identity paths", () => {
    assert.equal(permanentIdentityRedirect("/aziel-eliab"), "/AzielEliab");
    assert.equal(permanentIdentityRedirect("/azieleliab"), "/AzielEliab");
    assert.equal(permanentIdentityRedirect("/about"), "/AzielEliab");
    assert.equal(permanentIdentityRedirect("/aboutme"), "/AzielEliab");
    assert.equal(permanentIdentityRedirect("/AzielEliab"), "");
    assert.equal(permanentIdentityRedirect("/specified-fit"), "/reason");
    assert.equal(permanentIdentityRedirect("/specifiedfit"), "/reason");
    assert.equal(permanentIdentityRedirect("/reason"), "");
    assert.equal(permanentIdentityRedirect("/aziel-corpus-library"), LIBRARY_AZIEL);
    assert.equal(permanentIdentityRedirect("/AzielCorpusLibrary"), LIBRARY_AZIEL);
    assert.equal(permanentIdentityRedirect("/AzielCorpusLibrary/"), LIBRARY_AZIEL);
    assert.equal(permanentIdentityRedirect("/prior"), "/receipts");
    assert.equal(permanentIdentityRedirect("/Prior"), "/receipts");
    assert.equal(permanentIdentityRedirect("/receipts"), "");
    assert.equal(permanentIdentityRedirect("/who-is"), "/who-is-aziel-eliab.txt");
    assert.equal(permanentIdentityRedirect("/whois"), "/who-is-aziel-eliab.txt");
    assert.equal(permanentIdentityRedirect("/who-is-aziel-eliab.txt"), "");
    assert.equal(permanentIdentityRedirect("/who"), "");
    assert.equal(WHO_PATH, "/who");
    assert.equal(permanentIdentityRedirect("/why"), "/why-aziel-eliab.txt");
    assert.equal(permanentIdentityRedirect("/why-aziel-eliab"), "/why-aziel-eliab.txt");
    assert.equal(permanentIdentityRedirect("/why-aziel-eliab.txt"), "");
  });
});

describe("priority page SEO", () => {
  it("keeps unique titles and does not suffix GodLock twice", () => {
    assert.equal(documentTitle("GodLock", "home"), "Godlock. The Debate Site of Intelligent Design");
    assert.equal(documentTitle("Softwares", "software"), "GodLock Softwares");
    assert.equal(documentTitle("Aziel Eliab", "aziel"), "About Aziel Eliab — GodLock");
    assert.equal(documentTitle("Verify", "verify"), "Verify — GodLock");
    assert.equal(documentTitle("Receipts", "receipts"), "Receipts — GodLock");
    const homeHead = headMeta({ title: "GodLock", path: "/", kind: "home" });
    assert.match(homeHead, /og:title" content="Godlock\. The Debate Site of Intelligent Design"/);
    assert.match(homeHead, /name="twitter:site" content="@AzielEliab"/);
    assert.match(homeHead, /name="twitter:creator" content="@AzielEliab"/);
    assert.match(homeHead, /rel="me" href="https:\/\/github.com\/AzielEliab"/);
    assert.match(homeHead, /rel="me" href="https:\/\/x.com\/AzielEliab"/);
    assert.match(homeHead, /href="\/why-aziel-eliab.txt"/);
    assert.match(homeHead, /if\(location.pathname!=='\/'\)return;/);
    assert.match(homeHead, /"software":"\/software"/);
    assert.match(homeHead, /"why":"\/why"/);
    assert.match(homeHead, /"receipts":"\/receipts"/);
    assert.match(headMeta({ title: "Softwares", path: "/software", kind: "software" }), /og:title" content="GodLock Softwares"/);
    assert.doesNotMatch(headMeta({ title: "GodLock", path: "/", kind: "home" }), /GodLock — GodLock/);
  });

  it("marks 404s noindex and sends HTML /v1/software to the Softwares page", async () => {
    const missing = await worker.fetch(new Request("https://godlock.uk/no-such-route"), mockEnv());
    assert.equal(missing.status, 404);
    const missingHtml = await missing.text();
    assert.match(missingHtml, /name="robots" content="noindex,follow"/);
    assert.match(missingHtml, /<title>Not found — GodLock<\/title>/);
    const htmlCatalog = await worker.fetch(new Request("https://godlock.uk/v1/software", {
      headers: { Accept: "text/html" },
    }), mockEnv());
    assert.equal(htmlCatalog.status, 308);
    assert.equal(htmlCatalog.headers.get("Location"), "/software");
    assert.equal(isIndexCrawler("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true);
    assert.equal(isIndexCrawler("Mozilla/5.0"), false);
  });

  it("renders Softwares CollectionPage JSON-LD without changing chrome", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/software", {
      headers: { "User-Agent": "Googlebot" },
    }), mockEnv());
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<title>GodLock Softwares<\/title>/);
    assert.match(html, /rel="canonical" href="https:\/\/godlock\.uk\/software"/);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const collection = ld["@graph"].find((n) => n["@type"] === "CollectionPage" && n.url === "https://godlock.uk/software" && n.name === "GodLock Softwares");
    assert.ok(collection);
    assert.equal(collection.identifier, "godlock-softwares");
    assert.ok((collection.significantLink || []).includes("https://godlock.uk/runtime"));
    assert.ok((collection.relatedLink || []).includes("https://godlock.uk/AzielEliab"));
    assert.ok((collection.relatedLink || []).includes("https://www.hedidntjump.com/"));
    assert.ok(ld["@graph"].some((n) => n["@type"] === "BreadcrumbList"));
    const list = ld["@graph"].find((n) => n["@type"] === "ItemList");
    assert.ok(list);
    assert.equal(list.numberOfItems, 2);
    assert.equal(list.itemListElement[0].item.identifier, "godlock");
    assert.ok((list.itemListElement || []).some((it) => it.url === "https://godlock.uk/software#godlock"));
    assert.ok((list.itemListElement || []).some((it) => it.url === "https://godlock.uk/software#aziel-runtime"));
    assert.ok(!(list.itemListElement || []).some((it) => it.url === "https://godlock.uk/software#fraggate"));
    assert.ok(!(list.itemListElement || []).some((it) => it.url === "https://godlock.uk/software#trades-runtime"));
    assert.ok((list.itemListElement || []).some((it) => it.item && it.item["@type"] === "SoftwareApplication" && it.item.identifier === "aziel-runtime"));
    assert.match(html, /<h2 class="soft-heading">Softwares<\/h2>/);
    assert.match(html, /<img class="brandmark" src="\/sigil\.png" width="40" height="40" alt="" decoding="async" fetchpriority="high"><div class="brand">GodLock<\/div><span class="pill">HTTPS engine<\/span>/);
    assert.doesNotMatch(html, /Downloadable software/);
    assert.doesNotMatch(html, /MASTER·WRITABLE|Ask Jeeves|library search/i);
    assert.doesNotMatch(html, /same completeness as the Digital Library/);
    assert.equal(softCardIds(html)[0], "godlock");
    assert.match(html, /<article class="soft-card featured" id="godlock"/);
    assert.match(html, /<article class="soft-card" id="aziel-runtime"/);
    assert.doesNotMatch(html, /<article class="soft-card[^"]*" id="fraggate"/);
    assert.doesNotMatch(html, /<title>[^<]*Trades-Runtime/);
    assert.doesNotMatch(html, /og:title" content="[^"]*Trades-Runtime/);
    assert.match(html, /https:\/\/www\.azieleliab\.com\/software/);
    assert.match(html, /name="keywords" content="GodLock Softwares, GodLock, GodLock.uk/);
    const aboutMeta = headMeta({ title: "Aziel Eliab", path: "/AzielEliab", kind: "aziel" });
    assert.doesNotMatch(aboutMeta, /GodLock Softwares, GodLock.uk/);
    assert.doesNotMatch(html, /<title>GodLock — GodLock<\/title>/);
    assert.doesNotMatch(html, /<title>Aziel Eliab — GodLock<\/title>/);
  });
});

describe("homepage stays a natural argument surface", () => {
  it("puts the triad on the spine and does not coach a paste-block", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/"), mockEnv());
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Godlock\. The Debate Site of Intelligent Design/);
    assert.match(html, /published corpus triad \(TRIAD_V3\)/);
    assert.match(html, /href="\/reason">How it is scored</);
    assert.match(html, /That is not a claim that bias is impossible/);
    assert.doesNotMatch(html, /Specified Fit, Not Pretty Spirals/);
    assert.doesNotMatch(html, /Score floor 33\.3/);
    assert.doesNotMatch(html, /Answers open with Yes, No, Let's review, or Interesting/);
    const visibleHome = html.split(/<body[^>]*>/i)[1] || "";
    assert.doesNotMatch(visibleHome, /Works with ChatGPT \(GPT Actions \/ OpenAI\)/);
    assert.doesNotMatch(visibleHome, /<p class="muted">Works with /);
    assert.match(html, /name="description" content="[^"]*Works with ChatGPT \(GPT Actions \/ OpenAI\), Grok \(xAI\), Venice, Claude \(Anthropic\)/);
    assert.match(html, /Cursor \(MCP\), Glama \(MCP\), Perplexity/);
    assert.match(html, /other MCP\/OpenAPI-capable assistants/);
    assert.match(html, /href="\/runtime">Runtime<\/a>/);
    assert.match(html, /<h2>Softwares<\/h2>/);
    assert.match(html, /id="software"/);
    assert.match(html, /href="\/software#godlock">GodLock<\/a>/);
    assert.doesNotMatch(html, /Suite doors available from GodLock/);
    assert.match(html, /href="\/software#aziel-runtime">Aziel Runtime<\/a>/);
    assert.doesNotMatch(html, /href="\/software#fraggate">FragGate<\/a>/);
    assert.match(html, /https:\/\/www\.azieleliab\.com\/software/);
    assert.doesNotMatch(html, /href="\/software#aziel-corpus">Aziel Digital Library<\/a>/);
    assert.doesNotMatch(html, /<h2>Software<\/h2>/);
    assert.match(html, /href="https:\/\/www\.azieleliab\.com\/software">Official Softwares<\/a>/);
    assert.match(html, /<h2>Prior receipts<\/h2>/);
    assert.match(html, /href="\/receipts">Full receipts chain</);
    assert.match(html, /id="stat-receipts"/);
    assert.doesNotMatch(html, /class="donate-home"/);
    assert.doesNotMatch(html, /id="donate"/);
    assert.match(html, /href="\/donate">Donate</);
    assert.match(html, /class="scorebox"/);
    assert.match(html, /id="mesh-status"/);
    assert.match(html, /Suite mesh: on/);
    assert.doesNotMatch(html, /class="banner"/);
    assert.doesNotMatch(html, /id="ingest-as-receipt"/);
    const visibleHomeChrome = html.replace(/<script[\s\S]*?<\/script>/gi, "");
    assert.doesNotMatch(visibleHomeChrome, /SPLIT THE WIRES|COLD-COPY SURVIVAL|REHEAL refuse|die-with-pull does not bring godlock\.uk back/);
    assert.doesNotMatch(visibleHomeChrome, /QNM-BUILD-1\.0|Not an anonymity network|Public HTTPS engine/);
    assert.doesNotMatch(html, /Suite mesh: off/);
    assert.doesNotMatch(html, /id="node-gate"/);
    assert.match(html, /<title>Godlock\. The Debate Site of Intelligent Design<\/title>/);
    assert.doesNotMatch(html, /<title>GodLock — GodLock<\/title>/);
    const homeLd = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.ok(homeLd["@graph"].some((n) => n["@type"] === "WebSite" && n["@id"] === "https://godlock.uk/#website"));
    assert.ok(homeLd["@graph"].some((n) => n["@type"] === "SoftwareApplication" && n.name === "GodLock" && n["@id"] === "https://godlock.uk/#godlock"));
    assert.ok(homeLd["@graph"].some((n) => n["@type"] === "WebAPI" && n.documentation === "https://godlock.uk/runtime/openapi.json"));
    assert.ok(homeLd["@graph"].some((n) => n["@type"] === "SoftwareApplication" && n.name === "Aziel Runtime" && n["@id"] === "https://www.azieleliab.com/runtime#runtime" && n.softwareVersion === "2.0.0-rc1" && (n.sameAs || []).includes("https://github.com/AzielEliab/aziel-runtime") && (n.sameAs || []).includes("https://glama.ai/mcp/servers/AzielEliab/aziel-runtime") && !(n.sameAs || []).includes("https://www.azielcorpuslibrary.net/runtime")));
    assert.doesNotMatch(html, /Use with Grok, ChatGPT, Venice/);
    assert.doesNotMatch(html, /INTERNAL_CRITERIA|bootstrap lock|paste-block|how the argument works/i);
    assert.doesNotMatch(html, /\bABAD\b/);
    assert.doesNotMatch(html, /id="whitestone"/);
    assert.match(html, /href="https:\/\/whitestone\.vibelock\.workers\.dev\/">Whitestone<\/a>/);
    assert.doesNotMatch(html, /The ARK/);
  });

  it("does not serve the internal operator brief", async () => {
    for (const path of ["/internal", "/internal/", "/internal/SPECIFIED_FIT.md"]) {
      const res = await worker.fetch(new Request("https://godlock.uk" + path), mockEnv());
      assert.equal(res.status, 404, path);
      const html = await res.text();
      assert.doesNotMatch(html, /Steel claim|INTERNAL_CRITERIA|bootstrap lock|how the argument works/i);
      assert.doesNotMatch(html, /Layer A Detection|S without R/);
    }
  });
});

describe("major AI client list", () => {
  it("names the full public client set, not the Grok/ChatGPT/Venice triad alone", () => {
    assert.ok(AI_CLIENTS.includes("ChatGPT (GPT Actions / OpenAI)"));
    assert.ok(AI_CLIENTS.includes("Grok (xAI)"));
    assert.ok(AI_CLIENTS.includes("Venice"));
    assert.ok(AI_CLIENTS.includes("Claude (Anthropic)"));
    assert.ok(AI_CLIENTS.includes("Cursor (MCP)"));
    assert.ok(AI_CLIENTS.includes("Glama (MCP)"));
    assert.ok(AI_CLIENTS.includes("Perplexity"));
    assert.ok(AI_CLIENTS.includes("Microsoft Copilot / Bing"));
    assert.ok(AI_CLIENTS.includes("Google Gemini / Vertex"));
    assert.ok(AI_CLIENTS.includes("Mistral"));
    assert.ok(AI_CLIENTS.includes("Meta AI"));
    assert.ok(AI_CLIENTS.includes("Apple Intelligence surfaces"));
    assert.ok(AI_CLIENTS.includes("Amazon Q tooling"));
    assert.ok(AI_CLIENTS.includes("DuckAssist"));
    assert.ok(AI_CLIENTS.includes("You.com"));
    assert.ok(AI_CLIENTS.includes("Cohere"));
    assert.equal(AI_CLIENTS.length, 16);
    assert.match(AI_CLIENTS_SENTENCE, /other MCP\/OpenAPI-capable assistants/);
    const software = softwareBody({ products: [] });
    assert.match(software, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    assert.doesNotMatch(software, /Works with ChatGPT \(GPT Actions \/ OpenAI\)/);
    assert.doesNotMatch(software, /Use with Grok, ChatGPT, Venice/);
    const home = homeBody({ stats: {}, latest: null, prior: [] });
    assert.doesNotMatch(home, /Works with ChatGPT \(GPT Actions \/ OpenAI\)/);
    assert.doesNotMatch(home, /other MCP\/OpenAPI-capable assistants/);
    assert.match(home, /href="\/software#godlock">GodLock<\/a>/);
    assert.match(home, /href="\/software#aziel-runtime">Aziel Runtime<\/a>/);
    const homeLine = homeSoftwareLine();
    assert.match(homeLine, /href="\/software#godlock">GodLock<\/a>/);
    assert.match(homeLine, /href="\/software#aziel-runtime">Aziel Runtime<\/a>/);
    assert.doesNotMatch(homeLine, /href="\/software#fraggate">FragGate<\/a>/);
    assert.match(homeLine, /https:\/\/www\.azieleliab\.com\/software/);
    assert.doesNotMatch(homeLine, /Suite doors available from GodLock/);
    assert.doesNotMatch(homeLine, /Aziel Digital Library/);
    assert.doesNotMatch(homeLine, /href="\/software#aznet">AZNet<\/a>/);
    const softwareMeta = defaultDescription("software");
    assert.ok(softwareMeta.startsWith("GodLock Softwares is GodLock-first"));
    assert.match(softwareMeta, /first card is GodLock/);
    assert.match(softwareMeta, /2\.0\.0-rc1/);
    assert.match(softwareMeta, /Claude \(Anthropic\)/);
    assert.doesNotMatch(softwareMeta, /Aziel Runtime only on this page/);
    assert.doesNotMatch(softwareMeta, /Trades-Runtime/);
    assert.ok(defaultDescription("runtime").startsWith("Aziel Runtime is a node-meshed"));
    assert.match(defaultDescription("runtime"), /2\.0\.0-rc1/);
    assert.match(defaultDescription("runtime"), /GET \/v1\/mesh never enables/);
    const softwareHead = headMeta({ title: "Software", path: "/software", kind: "software" });
    assert.match(softwareHead, /Claude \(Anthropic\), Cursor \(MCP\), Glama \(MCP\), Perplexity/);
    assert.match(softwareHead, /name="keywords" content="GodLock Softwares, GodLock, GodLock.uk/);
    assert.match(softwareHead, /og:title" content="GodLock Softwares"/);
    assert.doesNotMatch(softwareHead, /Trades-Runtime/);
    assert.match(headMeta({ title: "GodLock", path: "/", kind: "home" }), /Claude, Cursor, Glama, Perplexity/);
  });
});

describe("Aziel Corpus Library off-site", () => {
  it("points the nav tab at the live library identity URL", () => {
    const nav = topNav("/");
    assert.match(nav, /href="https:\/\/www\.azielcorpuslibrary\.net\/AzielEliab" class="aziel">Aziel Corpus Library<\/a>/);
    assert.match(nav, /href="https:\/\/www\.hedidntjump\.com\/" class="aziel">He Didn't Jump<\/a>/);
    assert.doesNotMatch(nav, /href="\/AzielCorpusLibrary"/);
    assert.match(nav, /href="\/AzielEliab" class="aziel">Aziel Eliab<\/a>/);
  });

  it("serves that absolute library href from the homepage", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/"), mockEnv());
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /href="https:\/\/www\.azielcorpuslibrary\.net\/AzielEliab" class="aziel">Aziel Corpus Library<\/a>/);
    assert.match(html, /href="https:\/\/www\.hedidntjump\.com\/" class="aziel">He Didn't Jump<\/a>/);
    assert.match(html, /href="\/AzielEliab" class="aziel">Aziel Eliab<\/a>/);
    assert.doesNotMatch(html, /<h1>About Aziel<\/h1>/);
    assert.doesNotMatch(html, /Who\? Does not matter\./);
  });
});

describe("Aziel Eliab routes", () => {
  it("serves /who 200 with H1 and no standalone visible 15:20 lock paragraph", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/who"), mockEnv());
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<h1>Who is Aziel Eliab<\/h1>/);
    const body = html.replace(/^[\s\S]*<body>/i, "").replace(/<\/body>[\s\S]*$/i, "");
    const visible = body.replace(/<script[\s\S]*?<\/script>/gi, "");
    assert.ok(!visible.includes(VISIBLE_IDENTITY_LOCK));
    assert.doesNotMatch(visible, /<p class="identity-lock"/);
    assert.match(html, /Is Aziel Eliab the two musicians named in 1 Chronicles 15:20\?/);
    assert.doesNotMatch(html, /Works with ChatGPT/);
    assert.doesNotMatch(body, /Elias Artista/);
    assert.doesNotMatch(body, /God is my strength/);
    const htmlPerson = personNode();
    assert.equal(htmlPerson["@id"], "https://www.azieleliab.com/#aziel");
    assert.ok(htmlPerson.alternateName.includes("Elias Artista"));
    assert.equal(htmlPerson.description, WHAT_AZIEL_ELIAB_DOES);
    assert.equal(htmlPerson.seeAlso, CANON_HOST + "/person.jsonld");
    assert.ok(htmlPerson.sameAs.includes(AUTHOR_GITHUB));
    assert.ok(htmlPerson.sameAs.includes(GITHUB_SECONDARY));
  });

  it("serves the manifesto at /AzielEliab", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/AzielEliab"), mockEnv());
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<title>About Aziel Eliab — GodLock<\/title>/);
    assert.match(html, /index,follow/);
    assert.ok(html.includes(AZIEL_MANIFESTO[3]));
    assert.match(html, /How GodLock is scored/);
    assert.doesNotMatch(html, /Specified Fit, Not Pretty Spirals/);
    assert.match(html, /class="aziel current"/);
    assert.doesNotMatch(html, /class="identity-lock"/);
    assert.ok(!html.includes(VISIBLE_IDENTITY_LOCK));
  });

  it("308s the kebab path to /AzielEliab", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/aziel-eliab"), mockEnv());
    assert.equal(res.status, 308);
    assert.equal(res.headers.get("Location"), "/AzielEliab");
  });

  it("returns JSON when asked", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/AzielEliab?format=json"), mockEnv());
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.author, "Aziel Eliab");
    assert.equal(body.path, "/AzielEliab");
    assert.equal(body.person_id, "https://www.azieleliab.com/#aziel");
    assert.equal(body.host_kind, "product_surface");
    assert.equal(body.product_not_identity, true);
    assert.equal(body.disambiguation, DISAMBIGUATING_DESCRIPTION);
    assert.match(body.disambiguation, /1 Chronicles 15:20/);
    assert.match(body.disambiguation, /two Levitical musicians/);
    assert.doesNotMatch(body.text, /Aziel S|Flutter/i);
    assert.ok(body.text.includes("The receipt is the argument that survives the speaker."));
  });

  it("308s /AzielCorpusLibrary off-site to the live library", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/AzielCorpusLibrary"), mockEnv());
    assert.equal(res.status, 308);
    assert.equal(res.headers.get("Location"), "https://www.azielcorpuslibrary.net/AzielEliab");
    const html = await res.text();
    assert.doesNotMatch(html, /<title>Aziel Corpus Library — GodLock<\/title>/);
    assert.doesNotMatch(html, /<h1>About Aziel<\/h1>/);
  });

  it("308s /AzielCorpusLibrary/ and kebab aliases off-site", async () => {
    for (const path of ["/AzielCorpusLibrary/", "/aziel-corpus-library", "/azielcorpuslibrary"]) {
      const res = await worker.fetch(new Request("https://godlock.uk" + path), mockEnv());
      assert.equal(res.status, 308, path);
      assert.equal(res.headers.get("Location"), "https://www.azielcorpuslibrary.net/AzielEliab", path);
    }
  });
});

describe("How GodLock is scored", () => {
  it("serves the published triad method", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/reason"), mockEnv());
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<title>How GodLock is scored — GodLock<\/title>/);
    assert.match(html, /published corpus triad \(TRIAD_V3\)/);
    assert.match(html, /That is not a claim that bias is impossible/);
    assert.match(html, /https:\/\/www\.azielcorpuslibrary\.net\/how-its-scored/);
    assert.doesNotMatch(html, /A\. Detection/);
    assert.doesNotMatch(html, /Score floor 33\.3/);
    assert.doesNotMatch(html, /\bABAD\b/);
    assert.doesNotMatch(html, /id="whitestone"/);
    assert.match(html, /href="https:\/\/whitestone\.vibelock\.workers\.dev\/">Whitestone<\/a>/);
    assert.doesNotMatch(html, /The ARK/);
    assert.doesNotMatch(html, /INTERNAL_CRITERIA|bootstrap lock/i);
  });

  it("308s /specified-fit to /reason", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/specified-fit"), mockEnv());
    assert.equal(res.status, 308);
    assert.equal(res.headers.get("Location"), "/reason");
  });

  it("returns JSON when asked", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/reason?format=json"), mockEnv());
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.author, "Aziel Eliab");
    assert.equal(body.path, "/reason");
    assert.equal(body.title, "How GodLock is scored");
    assert.match(body.text, /TRIAD_V3/);
    assert.match(body.text, /https:\/\/www\.azielcorpuslibrary\.net\/how-its-scored/);
  });
});

function softCardIds(html) {
  return [...String(html).matchAll(/<article class="soft-card[^"]*" id="([^"]+)"/g)].map((m) => m[1]);
}

function softCardH3s(html) {
  return [...String(html).matchAll(/<article class="soft-card[\s\S]*?<h3>([^<]+)<\/h3>/g)].map((m) => m[1]);
}

function suiteCardsHtml(products, extras) {
  return softwareSuite(products, extras).map((p) => softwaresCard(p)).join("");
}

describe("Software page hosts the full aziel-runtime catalog", () => {
  it("keeps a snapshot fallback that is not a 27-only cap, plus the aziel-runtime / FragGate card", () => {
    assert.ok(CATALOG_PRODUCT_COUNT >= 28, "snapshot floor " + CATALOG_PRODUCT_COUNT);
    assert.equal(CATALOG_SLUGS.length, CATALOG_PRODUCT_COUNT);
    assert.ok(CATALOG_SLUGS.includes("godlock"));
    assert.ok(CATALOG_SLUGS.includes("peacelock"));
    assert.ok(CATALOG_SLUGS.includes("azmail"));
    assert.ok(CATALOG_SLUGS.includes("azbrowser"));
    assert.ok(CATALOG_SLUGS.includes("aznet"));
    assert.ok(CATALOG_SLUGS.includes("azhub"));
    assert.ok(CATALOG_SLUGS.includes("azinterface"));
    assert.ok(!CATALOG_SLUGS.includes("aziel-runtime"));
    assert.equal(RUNTIME_CARD.slug, "aziel-runtime");
    assert.equal(RUNTIME_CARD.name, "Aziel Runtime");
    assert.match(RUNTIME_CARD.one_line, /FragGate/);
    assert.doesNotMatch(RUNTIME_CARD.one_line, /runtime\s+\d+\.\d+(?:\.\d+)?\s+FragGate/i);
    assert.doesNotMatch(RUNTIME_CARD.name, /FragGate/);
    assert.equal(FRAGGATE_CARD.slug, "fraggate");
    assert.equal(FRAGGATE_CARD.download, FRAGGATE_DOWNLOAD);
    assert.equal(FRAGGATE_CARD.worker, FRAGGATE_WORKER);
    assert.ok(EXTRA_SUITE_SLUGS.includes("embryolock"));
    const suite = softwareSuite(CATALOG_FALLBACK_PRODUCTS);
    assert.ok(suite.length >= CATALOG_PRODUCT_COUNT);
    assert.equal(suite[0].slug, "aziel-runtime");
    assert.equal(suite.find((p) => p.slug === "fraggate").family, "gate");
    assert.equal(suite.find((p) => p.slug === "azbrowser").family, "plain");
    assert.equal(suite.find((p) => p.slug === "aznet").family, "plain");
    assert.equal(suite.find((p) => p.slug === "azhub").family, "plain");
    assert.equal(suite.find((p) => p.slug === "azinterface").family, "plain");
    for (const slug of CATALOG_SLUGS) {
      assert.ok(suite.some((p) => p.slug === slug), slug);
    }
    const slugs = suite.map((p) => p.slug);
    assert.ok(slugs.indexOf("azcoherence") < slugs.indexOf("azhub"), "Plain A–Z: AZCoherence before AZHub");
    assert.ok(slugs.indexOf("azbrowser") < slugs.indexOf("azhub"), "Plain A–Z: AZBrowser before AZHub");
    assert.ok(slugs.indexOf("azhub") < slugs.indexOf("azinterface"), "Plain A–Z: AZHub before AZInterface");
    assert.ok(slugs.indexOf("azinterface") < slugs.indexOf("aznet"), "Plain A–Z: AZInterface before AZNet");
    assert.ok(slugs.indexOf("aznet") < slugs.indexOf("decisiongate"), "AZNet stays in Plain, before Gate");
    const decision = slugs.indexOf("decisiongate");
    const frag = slugs.indexOf("fraggate");
    const firstLock = suite.findIndex((p) => p.family === "lock");
    assert.ok(decision >= 0 && frag >= 0 && firstLock >= 0);
    assert.ok(decision < frag, "Gate A–Z: DecisionGATE before FragGate");
    assert.ok(frag < firstLock, "FragGate sits before the Lock section");
    const spectral = suite.find((p) => p.slug === SPECTRALLOCK_SLUG);
    assert.ok(spectral);
    assert.equal(spectral.name, SPECTRALLOCK_NAME);
    assert.equal(spectral.family, "lock");
    assert.equal(spectral.one_line, SPECTRALLOCK_ONE_LINE);
    assert.match(spectral.one_line, /Preview a small overlay on an image/);
    assert.match(spectral.one_line, /recover leftover container bytes/);
  });

  it("inherits SpectralLock leftover-bytes + recover + handwriting honesty after spectrallock#13", () => {
    const fallback = CATALOG_FALLBACK_PRODUCTS.find((p) => p.slug === SPECTRALLOCK_SLUG);
    assert.ok(fallback);
    assert.equal(fallback.one_line, SPECTRALLOCK_ONE_LINE);
    assert.doesNotMatch(fallback.one_line, /Overlay preview modes/);
    const healed = hubProductCopy({
      slug: SPECTRALLOCK_SLUG,
      name: "SpectralLock",
      one_line: "Overlay preview modes. 256px hosted preview, not a spectrometer.",
    });
    assert.equal(healed.name, SPECTRALLOCK_NAME);
    assert.equal(healed.one_line, SPECTRALLOCK_ONE_LINE);
    const inherited = hubProductCopy({
      slug: SPECTRALLOCK_SLUG,
      one_line: SPECTRALLOCK_ONE_LINE,
    });
    assert.equal(inherited.one_line, SPECTRALLOCK_ONE_LINE);
    const html = softwareBody({ products: CATALOG_FALLBACK_PRODUCTS });
    assert.deepEqual(softCardIds(html), ["godlock", "aziel-runtime"]);
    assert.doesNotMatch(html, /id="spectrallock"/);
    assert.doesNotMatch(html, /<h2[^>]*>Works with/);
    const cards = publicSoftwaresHtmlList(CATALOG_FALLBACK_PRODUCTS);
    assert.ok(!cards.some((p) => p.slug === SPECTRALLOCK_SLUG));
    const cite = citeDoc();
    assert.equal(cite.spectrallock_one_line, SPECTRALLOCK_ONE_LINE);
    assert.equal(cite.spectrallock_opaque_refuse, SPECTRALLOCK_REFUSE);
    assert.equal(cite.spectrallock_unredact, SPECTRALLOCK_UNREDACT);
    assert.equal(cite.spectrallock_recover, SPECTRALLOCK_RECOVER);
    assert.equal(cite.spectrallock_handwriting, SPECTRALLOCK_HANDWRITING);
    assert.equal(cite.spectrallock_leftover_bytes_recover, true);
    assert.equal(cite.spectrallock_recover_live, true);
    assert.equal(cite.spectrallock_handwriting_live, true);
    assert.equal(cite.spectrallock_handwriting_lab, false);
    assert.equal(cite.spectrallock_godlock_softwares_html_card, false);
    const llms = llmsDoc();
    assert.ok(llms.includes(SPECTRALLOCK_ADDENDUM));
    assert.match(llms, /SL-UNREDACT-OPAQUE/);
    assert.match(llms, /leftover-bytes \+ recover \+ handwriting/);
    assert.match(llms, /pixel heuristics/);
    assert.match(llms, /Recover: /);
    assert.match(llms, /Handwriting: /);
    assert.doesNotMatch(SPECTRALLOCK_ADDENDUM, /Works with ChatGPT/);
    assert.equal(aiDoc(), llmsDoc());
  });

  it("sorts Plain → Gate → Lock and does not treat Clock as Lock", () => {
    assert.equal(suiteFamily({ slug: "azai" }), "plain");
    assert.equal(suiteFamily({ slug: "staticclock", name: "StaticClock" }), "plain");
    assert.equal(suiteFamily({ slug: "decisiongate" }), "gate");
    assert.equal(suiteFamily({ slug: "godlock" }), "lock");
    assert.equal(suiteFamily({ slug: "chronolock" }), "lock");
    assert.equal(suiteFamily({ slug: "peacelock" }), "lock");
    assert.equal(suiteFamily({ slug: "spectrallock" }), "lock");
    assert.equal(suiteFamily({ slug: "aziel-runtime" }), "extra");
    assert.equal(suiteFamily({ slug: "embryolock" }), "extra");
    assert.equal(suiteFamily({ slug: "fraggate" }), "gate");
    assert.equal(suiteFamily({ slug: "azbrowser" }), "plain");
    assert.equal(suiteFamily({ slug: "aznet" }), "plain");
    assert.equal(suiteFamily({ slug: "azhub" }), "plain");
    assert.equal(suiteFamily({ slug: "azinterface" }), "plain");
    assert.equal(suiteFamily({ slug: "azcoherence" }), "plain");
    const ordered = sortSoftwareSuite([
      { slug: "godlock", name: "GodLock" },
      { slug: "staticclock", name: "StaticClock" },
      { slug: "decisiongate", name: "DecisionGATE" },
      { slug: "azai", name: "AZAI" },
      { slug: "embryolock", name: "EmbryoLock" },
    ]).map((p) => p.slug);
    assert.deepEqual(ordered, ["embryolock", "azai", "staticclock", "decisiongate", "godlock"]);
    const suite = softwareSuite([
      { slug: "godlock", name: "GodLock" },
      { slug: "staticclock", name: "StaticClock" },
      { slug: "decisiongate", name: "DecisionGATE" },
      { slug: "azai", name: "AZAI" },
    ]);
    assert.deepEqual(suite.map((p) => p.slug), ["aziel-runtime", "azai", "azcoherence", "azhub", "azinterface", "aznet", "staticclock", "decisiongate", "fraggate", "godlock"]);
    assert.equal(suite.find((p) => p.slug === "staticclock").family, "plain");
    assert.equal(suite.find((p) => p.slug === "godlock").family, "lock");
  });

  it("auto-includes live catalog slugs the snapshot does not know yet", async () => {
    const live = CATALOG_FALLBACK_PRODUCTS.concat([
      { slug: "nextlock", name: "NextLock", version: "0.1.0", one_line: "Future live engine. Author Aziel Eliab.", github: "https://github.com/AzielEliab/nextlock", download: "https://nextlock-download-tracker.vibelock.workers.dev/download" },
    ]);
    const env = {
      ...mockEnv(),
      AZIEL_RUNTIME: {
        async fetch() {
          return new Response(JSON.stringify({ products: live }), { headers: { "Content-Type": "application/json" } });
        },
      },
    };
    const fetched = await fetchCatalogProducts(env, {
      fetch: async () => {
        throw new Error("binding present");
      },
    });
    assert.ok(fetched.products.some((p) => p.slug === "peacelock"));
    assert.ok(fetched.products.some((p) => p.slug === "azmail"));
    assert.ok(fetched.products.some((p) => p.slug === "azbrowser"));
    assert.ok(fetched.products.some((p) => p.slug === "nextlock"));
    assert.ok(fetched.products.length > CATALOG_PRODUCT_COUNT);
    const publicHtml = softwareBody({ products: fetched.products });
    assert.deepEqual(softCardIds(publicHtml), ["godlock", "aziel-runtime"]);
    assert.match(publicHtml, /https:\/\/www\.azieleliab\.com\/software/);
    const html = suiteCardsHtml(fetched.products);
    const ids = softCardIds(html);
    assert.ok(ids.includes("azmail"));
    assert.ok(ids.includes("azbrowser"));
    assert.ok(ids.includes("nextlock"));
    assert.ok(ids.includes("peacelock"));
    assert.match(html, /data-family="plain"/);
    assert.match(html, /id="nextlock"[^>]*data-family="lock"/);
    assert.match(html, /href="\/runtime\/v1\/pull\/nextlock">Invoke via Runtime<\/a>/);
    assert.match(html, /href="https:\/\/nextlock-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
  });

  it("renders catalog cards with Worker, GitHub, Runtime, MCP, and counters when present", () => {
    const runtimeExtras = { runtimeUses: 42 };
    const products = CATALOG_FALLBACK_PRODUCTS.map((p) => (
      p.slug === "godlock" ? { ...p, downloads: 40, uses: 7 } : p
    ));
    const pageHtml = softwareBody({ products, extras: runtimeExtras });
    assert.deepEqual(softCardIds(pageHtml), ["godlock", "aziel-runtime"]);
    assert.match(pageHtml, /id="godlock"/);
    assert.doesNotMatch(pageHtml, /id="fraggate"/);
    assert.match(pageHtml, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    const html = suiteCardsHtml(products, runtimeExtras);
    const ids = softCardIds(html);
    const names = softCardH3s(html);
    assert.ok(ids.length >= CATALOG_PRODUCT_COUNT, "cards " + ids.length);
    assert.ok(names.length >= CATALOG_PRODUCT_COUNT, "h3 " + names.length);
    assert.ok(names.includes("GodLock"));
    assert.ok(names.includes("Aziel Runtime"));
    assert.ok(!names.includes("Aziel Eliab Runtime"));
    assert.ok(names.includes("AZHub"));
    assert.ok(names.includes("AZInterface"));
    assert.ok(ids.includes("aziel-runtime"));
    assert.ok(ids.includes("fraggate"));
    assert.ok(ids.includes("godlock"));
    assert.ok(ids.includes("azbrowser"));
    assert.ok(ids.includes("aznet"));
    assert.ok(ids.includes("azhub"));
    assert.ok(ids.includes("azinterface"));
    assert.ok(ids.includes("azcoherence"));
    assert.ok(ids.includes("azclce"));
    assert.ok(ids.includes("peacelock"));
    for (const slug of CATALOG_SLUGS) {
      assert.ok(ids.includes(slug), slug);
      assert.match(html, new RegExp('id="' + slug + '"'));
    }
    assert.match(html, /class="button" href="https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/aziel-runtime">Try on Glama<\/a>/);
    assert.match(html, /class="button ghost" href="\/runtime">Official Runtime<\/a>/);
    assert.match(html, /href="https:\/\/github\.com\/AzielEliab\/aziel-runtime">Source on GitHub<\/a>/);
    assert.match(html, /href="https:\/\/github\.com\/AzielEliab\/aziel-runtime\/tree\/main\/docs\/2\.0">Documentation\/Architecture<\/a>/);
    assert.doesNotMatch(html, /glama\.ai\/mcp\/servers\/@[A-Za-z0-9_-]+/);
    assert.match(html, /href="\/">Open Engine<\/a>/);
    assert.doesNotMatch(html, /href="\/runtime\/v1\/pull\/godlock">Invoke via Runtime<\/a>/);
    assert.match(html, /href="\/runtime\/mcp">MCP<\/a>/);
    assert.match(html, /href="https:\/\/godlock-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(pageHtml, /href="\/">Open Engine<\/a>/);
    assert.match(html, /href="https:\/\/fraggate-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /href="https:\/\/fraggate-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
    assert.match(html, /href="https:\/\/azbrowser-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /href="https:\/\/azbrowser-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
    assert.match(html, /href="https:\/\/aznet-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /href="https:\/\/aznet-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
    assert.match(html, /href="https:\/\/azhub-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /href="https:\/\/azhub-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
    assert.match(html, /href="https:\/\/azinterface-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /href="https:\/\/azinterface-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
    assert.match(html, /href="https:\/\/github\.com\/AzielEliab\/godlock">GitHub<\/a>/);
    assert.match(html, /href="https:\/\/github\.com\/AzielEliab\/fraggate">FragGate<\/a>/);
    assert.match(html, /40 downloads/);
    assert.match(html, /7 uses/);
    assert.match(html, /42 uses/);
    assert.doesNotMatch(html, /<h2>Runtime<\/h2>/);
    assert.doesNotMatch(html, /Full Aziel Eliab suite/);
    assert.doesNotMatch(html, /catalog engines plus/);
    assert.doesNotMatch(html, /Suite: <a href="#aziel-runtime">/);
    assert.doesNotMatch(html, /runtime\s+\d+\.\d+(?:\.\d+)?\s+FragGate/i);
    assert.doesNotMatch(html, /href="https:\/\/github\.com\/AzielEliab\/anon-broadcast"/);
    assert.match(topNav("/software"), /href="\/runtime">Runtime<\/a>/);
    assert.match(html, /Score text for offline hardening and receive an ephemeral receipt/);
    assert.doesNotMatch(html, /INTERNAL_CRITERIA|bootstrap lock/i);
    assert.doesNotMatch(html, /\bABAD\b/);
    assert.doesNotMatch(html, /id="whitestone"/);
    const extras = new Set([...EXTRA_SUITE_SLUGS, FRAGGATE_CARD.slug]);
    const invented = ids.filter((id) => !extras.has(id) && !CATALOG_SLUGS.includes(id));
    assert.deepEqual(invented, []);
    const pub = publicProduct({ slug: "godlock", name: "GodLock", downloads: 40, github: "https://github.com/AzielEliab/godlock", download: "https://godlock-download-tracker.vibelock.workers.dev/download" });
    assert.equal(pub.family, "lock");
    assert.equal(pub.worker, "https://godlock-download-tracker.vibelock.workers.dev/");
    assert.equal(pub.invoke, "/runtime/v1/pull/godlock");
    assert.equal(pub.mcp, "/runtime/mcp");
  });

  it("falls back to the snapshot when live catalog fetch fails", async () => {
    const fetched = await fetchCatalogProducts({}, {
      fetch: async () => {
        throw new Error("offline");
      },
    });
    assert.equal(fetched.source, "fallback");
    assert.equal(fetched.products.length, CATALOG_PRODUCT_COUNT);
    assert.deepEqual(fetched.products.map((p) => p.slug), CATALOG_SLUGS);
  });

  it("parses products or an alternate catalog list", () => {
    const fromCatalog = productsFromCatalogDoc({
      catalog: CATALOG_FALLBACK_PRODUCTS.map((p) => ({ slug: p.slug, name: p.name })),
    });
    assert.equal(fromCatalog.length, CATALOG_PRODUCT_COUNT);
    assert.ok(fromCatalog.some((p) => p.slug === "godlock" && p.name === "GodLock"));
    const fromProducts = productsFromCatalogDoc({ products: CATALOG_FALLBACK_PRODUCTS });
    assert.equal(fromProducts.length, CATALOG_PRODUCT_COUNT);
    const fromEntries = productsFromCatalogDoc({
      entries: [{ slug: "godlock", name: "GodLock", description: "Specified Fit / GodLock score. Not a VPN and not an anonymity network." }],
    });
    assert.equal(fromEntries[0].slug, "godlock");
    assert.match(fromEntries[0].one_line, /Score text for offline hardening and receive an ephemeral receipt/);
  });

  it("prefers the AZIEL_RUNTIME service binding over HTTPS", async () => {
    const urls = [];
    let httpsHits = 0;
    const env = {
      ...mockEnv(),
      AZIEL_RUNTIME: {
        async fetch(req) {
          urls.push(String(req && req.url));
          return new Response(JSON.stringify({
            catalog: CATALOG_FALLBACK_PRODUCTS.map((p) => ({ ...p, one_line: "bound " + p.slug })),
          }), { headers: { "Content-Type": "application/json" } });
        },
      },
    };
    const fetched = await fetchCatalogProducts(env, {
      fetch: async () => {
        httpsHits += 1;
        throw new Error("should not hit HTTPS");
      },
    });
    assert.equal(fetched.source, "service-binding");
    assert.equal(httpsHits, 0);
    assert.ok(urls.includes("https://aziel-runtime/v1/software"));
    assert.deepEqual(BINDING_CATALOG_URLS[0], "https://aziel-runtime/v1/software");
    assert.deepEqual(BINDING_SOFTWARE_URLS[0], "https://aziel-runtime" + SOFTWARE_JSON_PATH);
    assert.equal(HTTPS_CATALOG_TRIES[0][0], "software");
    assert.equal(HTTPS_CATALOG_TRIES[1][0], "fraggate-list");
    assert.equal(fetched.products.length, CATALOG_PRODUCT_COUNT);
    assert.equal(fetched.products.find((p) => p.slug === "godlock").one_line, "bound godlock");
  });

  it("falls through from empty /v1/software to fraggate/list entries", async () => {
    const urls = [];
    const env = {
      ...mockEnv(),
      AZIEL_RUNTIME: {
        async fetch(req) {
          const u = String(req && req.url);
          urls.push(u);
          if (u.includes(SOFTWARE_JSON_PATH)) {
            return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
          }
          if (u.includes(FRAGGATE_LIST_PATH)) {
            return new Response(JSON.stringify({
              entries: CATALOG_FALLBACK_PRODUCTS.map((p) => ({
                slug: p.slug,
                name: p.name,
                description: "listed " + p.slug,
              })),
            }), { headers: { "Content-Type": "application/json" } });
          }
          return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
        },
      },
    };
    const fetched = await fetchCatalogProducts(env, {
      fetch: async () => {
        throw new Error("binding present");
      },
    });
    assert.ok(urls[0].includes("/v1/software"));
    assert.ok(urls.some((u) => u.includes("/v1/fraggate/list")));
    assert.equal(fetched.source, "service-binding");
    assert.equal(fetched.products.find((p) => p.slug === "godlock").one_line, "listed godlock");
  });

  it("HTTPS prefers /v1/software then fraggate/list", async () => {
    const urls = [];
    const fetched = await fetchCatalogProducts({}, {
      fetch: async (url) => {
        urls.push(String(url));
        if (String(url).includes("/v1/software")) {
          return new Response(JSON.stringify({
            software: CATALOG_FALLBACK_PRODUCTS.map((p) => ({ ...p, one_line: "https " + p.slug })),
          }), { headers: { "Content-Type": "application/json" } });
        }
        throw new Error("should stop after software");
      },
    });
    assert.equal(fetched.source, "software");
    assert.equal(urls.length, 1);
    assert.ok(urls[0].endsWith("/v1/software"));
    assert.equal(fetched.products.find((p) => p.slug === "peacelock").one_line, "https peacelock");
  });

  it("does not use HTTPS when the service binding is present but empty", async () => {
    let httpsHits = 0;
    const fetched = await fetchCatalogProducts({
      ...mockEnv(),
      AZIEL_RUNTIME: {
        async fetch() {
          return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
        },
      },
    }, {
      fetch: async () => {
        httpsHits += 1;
        throw new Error("binding present — skip HTTPS");
      },
    });
    assert.equal(httpsHits, 0);
    assert.equal(fetched.source, "fallback");
    assert.equal(fetched.products.length, CATALOG_PRODUCT_COUNT);
  });

  it("serves GodLock-first Softwares HTML from GET /software even when origin fetch is empty", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/software"), mockEnv());
    assert.equal(res.status, 200);
    const html = await res.text();
    const ids = softCardIds(html);
    const names = softCardH3s(html);
    assert.deepEqual(ids, ["godlock", "aziel-runtime"]);
    assert.deepEqual(names, ["GodLock", "Aziel Runtime"]);
    assert.match(html, /<article class="soft-card featured" id="godlock"/);
    assert.doesNotMatch(html, /<title>[^<]*Trades-Runtime/);
    assert.doesNotMatch(html, /Aziel Runtime only on this page/);
    assert.doesNotMatch(html, /id="fraggate"/);
    assert.doesNotMatch(html, /id="azbrowser"/);
    assert.match(html, /<title>GodLock Softwares<\/title>/);
    assert.match(html, /href="\/runtime">Runtime<\/a>/);
    assert.match(html, /class="button" href="https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/aziel-runtime">Try on Glama<\/a>/);
    assert.match(html, /class="button ghost" href="\/runtime">Official Runtime<\/a>/);
    assert.match(html, /Try on Glama/);
    assert.match(html, /Documentation\/Architecture/);
    assert.match(html, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    assert.match(res.headers.get("Cache-Control") || "", /s-maxage=300/);
    assert.match(html, /https:\/\/www\.azieleliab\.com\/software/);
    assert.match(html, /Suite Softwares catalog \(Worker SSoT\)/);
    assert.match(html, /href="https:\/\/aziel-runtime\.vibelock\.workers\.dev\/v1\/software"/);
    assert.match(html, /href="\/runtime\/v1\/software"/);
    assert.match(html, /FragGate list is fallback only/);
    assert.match(html, /href="\/runtime\/mcp">MCP<\/a>/);
    assert.doesNotMatch(html, /class="banner"/);
    assert.doesNotMatch(html, /Public HTTPS engine\. QNM-BUILD-1\.0/);
    assert.doesNotMatch(html, /<h2>Runtime<\/h2>/);
    assert.doesNotMatch(html, /every live aziel-runtime catalog engine plus aziel-runtime \/ FragGate/);
    assert.doesNotMatch(html, /catalog engines plus/);
    assert.doesNotMatch(html, /Suite: <a href="#aziel-runtime">/);
    assert.doesNotMatch(html, /Suite doors available from GodLock/);
    assert.doesNotMatch(html, /runtime\s+\d+\.\d+(?:\.\d+)?\s+FragGate/i);
    assert.doesNotMatch(html, /Aziel Eliab Runtime \d+\.\d+(?:\.\d+)? FragGate/);
    assert.doesNotMatch(html, /href="https:\/\/github\.com\/AzielEliab\/anon-broadcast"/);
    assert.doesNotMatch(html, /Catalog unavailable/);
    assert.doesNotMatch(html, /INTERNAL_CRITERIA/i);
    assert.doesNotMatch(html, /\bABAD\b/);
    assert.doesNotMatch(html, /id="whitestone"/);
    assert.match(html, /href="https:\/\/whitestone\.vibelock\.workers\.dev\/">Whitestone<\/a>/);
    assert.doesNotMatch(html, /The ARK/);
    assert.doesNotMatch(html, /id="trades-runtime"/);
    assert.doesNotMatch(html, /id="spectrallock"/);
    assert.doesNotMatch(html, /<h2[^>]*>Works with/);
    const jsonRes = await worker.fetch(new Request("https://godlock.uk/software?format=json"), mockEnv());
    const body = await jsonRes.json();
    assert.equal(body.author, "Aziel Eliab");
    assert.equal(body.sort, "plain-gate-lock");
    assert.equal(body.clock_is_not_lock, true);
    assert.equal(body.catalog, "https://godlock.uk/runtime/v1/software");
    assert.equal(body.catalog_origin, "https://aziel-runtime.vibelock.workers.dev/v1/software");
    assert.equal(body.catalog_fraggate, "https://godlock.uk/runtime/v1/fraggate/list");
    assert.equal(body.official_softwares, OFFICIAL_SOFTWARES);
    assert.equal(body.cloned_suite, false);
    assert.equal(body.hub_local, true);
    assert.equal(body.prefer_worker_ssot, true);
    assert.equal(body.fraggate_list_fallback_only, true);
    assert.equal(body.catalog_ssot, "https://aziel-runtime.vibelock.workers.dev/v1/software");
    assert.equal(body.whitestone.slug, "whitestone");
    assert.equal(body.whitestone.engine, false);
    assert.equal(body.whitestone.fraggate, false);
    assert.equal(body.whitestone.door, "none");
    assert.equal(body.whitestone.catalog, "https://aziel-runtime.vibelock.workers.dev/v1/software");
    assert.equal(body.whitestone.catalog_same_origin, "https://godlock.uk/runtime/v1/software");
    assert.equal(body.whitestone.not_a_godlock_softwares_card, true);
    assert.equal(body.whitestone.not_a_fraggate_door, true);
    assert.ok(!body.products.some((p) => p.slug === "whitestone"));
    assert.equal(body.product_count, 1);
    assert.equal(body.suite_count, 1);
    assert.ok(body.products.every((p) => p.slug === "aziel-runtime"));
    assert.ok(!body.products.some((p) => p.slug === "trades-runtime"));
    assert.equal(body.trades_runtime.engine, false);
    assert.ok(body.sister_cites.some((p) => p.slug === "trades-runtime" && p.engine === false));
    assert.ok(body.products.some((p) => p.slug === "aziel-runtime" && p.invoke === "/runtime"));
    assert.ok(!body.products.some((p) => p.slug === "godlock"));
    assert.ok(!body.products.some((p) => p.slug === "fraggate"));
    const cite = await (await worker.fetch(new Request("https://godlock.uk/cite.json"), mockEnv())).json();
    assert.deepEqual(cite.software_slugs, ["aziel-runtime"]);
    assert.equal(cite.software_product_count, 1);
    assert.equal(cite.official_softwares, OFFICIAL_SOFTWARES);
    const llms = llmsDoc();
    assert.match(llms, /first card is GodLock/);
    assert.match(llms, /\/v1\/software JSON is hub-local/);
    assert.match(llms, /Software listing: https:\/\/www\.azieleliab\.com\/software/);
    assert.doesNotMatch(llms, /Suite doors available from GodLock/);
    assert.doesNotMatch(llms, /same completeness|matching Digital Library Software completeness/);
    assert.match(defaultDescription("software"), /first card is GodLock/);
    assert.doesNotMatch(defaultDescription("software"), /Aziel Runtime only on this page/);
    assert.doesNotMatch(defaultDescription("software"), /Trades-Runtime/);
    assert.match(defaultDescription("software"), /https:\/\/www\.azieleliab\.com\/software/);
    assert.doesNotMatch(defaultDescription("software"), /runtime\s+\d+\.\d+(?:\.\d+)?\s+FragGate/i);
    assert.doesNotMatch(defaultDescription("runtime"), /runtime\s+\d+\.\d+(?:\.\d+)?\s+FragGate/i);
  });

  it("renders Softwares HTML from the packed catalog without waiting on a slow upstream", async () => {
    resetCatalogCache();
    const packed = packedCatalogSnapshot();
    assert.equal(packed.source, "packed");
    assert.ok(packed.products.length >= CATALOG_PRODUCT_COUNT);
    let hung = 0;
    const env = {
      ...mockEnv(),
      AZIEL_RUNTIME: {
        async fetch() {
          hung += 1;
          await new Promise(() => { /* never resolve — HTML must not wait */ });
          return new Response("{}", { headers: { "Content-Type": "application/json" } });
        },
      },
    };
    const started = Date.now();
    const res = await worker.fetch(new Request("https://godlock.uk/software", {
      headers: { Accept: "text/html", "User-Agent": "Mozilla/5.0" },
    }), env);
    const elapsed = Date.now() - started;
    assert.equal(res.status, 200);
    assert.ok(elapsed < 1500, "HTML blocked on upstream for " + elapsed + "ms");
    assert.match(res.headers.get("Cache-Control") || "", /s-maxage=300/);
    assert.equal(SOFTWARE_HTML_CACHE_CONTROL.includes("s-maxage=300"), true);
    const html = await res.text();
    assert.match(html, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    assert.match(html, /<title>GodLock Softwares<\/title>/);
    assert.match(html, /name="description" content="GodLock Softwares is GodLock-first/);
    assert.doesNotMatch(html, /Aziel Runtime only on this page/);
    assert.doesNotMatch(html, /<title>[^<]*Trades-Runtime/);
    assert.match(html, /https:\/\/www\.azieleliab\.com\/software/);
    assert.doesNotMatch(html, /Suite doors available from GodLock/);
    assert.doesNotMatch(html, /Aziel Eliab Softwares catalog/);
    assert.doesNotMatch(html, /same completeness as the Digital Library/);
    assert.doesNotMatch(html, /<h2>Runtime<\/h2>/);
    assert.doesNotMatch(html, /Full Aziel Eliab suite/);
    const ids = softCardIds(html);
    assert.deepEqual(ids, ["godlock", "aziel-runtime"]);
    assert.match(html, /id="godlock"/);
    assert.doesNotMatch(html, /id="azcoherence"/);
    assert.doesNotMatch(html, /id="trades-runtime"/);
    const cached = await loadCatalogForHtml(env);
    assert.ok(cached.products.length >= CATALOG_PRODUCT_COUNT);
    assert.equal(hung, 0);
  });

  it("serves GET /v1/software with AZCoherence in Plain A–Z even from the local fallback", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/v1/software"), mockEnv());
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.author, "Aziel Eliab");
    assert.equal(body.identity, "Aziel Eliab");
    assert.equal(body.via, "/v1/software");
    assert.equal(body.html, "https://godlock.uk/software");
    assert.equal(body.aziel_eliab, "https://godlock.uk/AzielEliab");
    assert.equal(body.door, "fraggate");
    assert.equal(body.seo_proxy, true);
    assert.equal(body.not_a_second_fraggate_door, true);
    assert.equal(body.runtime_version, "2.0.0-rc1");
    assert.equal(body.runtime_glama, "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime");
    assert.equal(body.runtime_docs, "https://github.com/AzielEliab/aziel-runtime/tree/main/docs/2.0");
    assert.ok(body.runtime_distribution.some((b) => b.label === "Official Runtime" && b.href === "https://godlock.uk/runtime"));
    assert.equal(body.runtime_distribution[0].label, "Try on Glama");
    assert.equal(body.runtime_distribution[0].href, "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime");
    assert.equal(body.runtime_distribution[0].primary, true);
    assert.equal(body.sort, "plain-gate-lock");
    assert.equal(body.official_softwares, OFFICIAL_SOFTWARES);
    assert.equal(body.cloned_suite, false);
    assert.equal(body.hub_local, true);
    assert.equal(body.prefer_worker_ssot, true);
    assert.equal(body.whitestone.slug, "whitestone");
    assert.equal(body.whitestone.catalog, "https://aziel-runtime.vibelock.workers.dev/v1/software");
    assert.ok(!body.products.some((p) => p.slug === "whitestone"));
    assert.ok(body.products.every((p) => p.slug === "aziel-runtime"));
    assert.ok(!body.products.some((p) => p.slug === "azcoherence"));
    assert.ok(!body.software.some((p) => p.slug === "azcoherence"));
    assert.equal(body.trades_runtime.engine, false);
    assert.equal(body.trades_runtime.slug, "trades-runtime");
    assert.ok(body.sister_cites.some((p) => p.slug === "trades-runtime" && p.engine === false));
    assert.ok(body.extra.some((p) => p.slug === "trades-runtime" && p.live_backends === false));
    assert.ok(!body.products.some((p) => p.slug === "trades-runtime"));
    const suite = softwareSuite(CATALOG_FALLBACK_PRODUCTS);
    assert.ok(suite.some((p) => p.slug === "azcoherence" && p.family === "plain" && p.worker === AZCOHERENCE_WORKER && p.github === AZCOHERENCE_GITHUB && p.download === AZCOHERENCE_DOWNLOAD));
    const names = suite.filter((p) => p.family === "plain").map((p) => p.name);
    assert.ok(names.indexOf("AZ-CLCE") < names.indexOf("AZCoherence"));
    assert.ok(names.indexOf("AZCoherence") < names.indexOf("AZHub"));
    const mapped = compactProduct({
      slug: "azcoherence",
      name: "AZCoherence",
      download_url: AZCOHERENCE_DOWNLOAD,
      worker_home: AZCOHERENCE_WORKER,
      worker: "azcoherence-download-tracker",
      github: AZCOHERENCE_GITHUB,
      one_line: AZCOHERENCE_CARD.one_line,
    });
    assert.equal(mapped.download, AZCOHERENCE_DOWNLOAD);
    assert.equal(mapped.worker, "");
    assert.equal(mapped.worker_home, AZCOHERENCE_WORKER);
    const api = softwareApiDoc([], { source: "fallback" });
    assert.ok(api.products.every((p) => p.slug === "aziel-runtime"));
    assert.ok(!api.products.some((p) => p.slug === AZCOHERENCE_SLUG));
    assert.equal(omitUntilWorker("azcoherence"), false);
  });

  it("parses uses and download counters when the Worker publishes them", async () => {
    assert.deepEqual(parseCounterDoc({ project: "godlock", total: 40 }), { downloads: 40, views: null, uses: null });
    assert.deepEqual(parseCounterDoc({ uses: 42, downloads: 9 }), { downloads: 9, views: null, uses: 42 });
    assert.deepEqual(parseCounterDoc({ project: "azbrowser", views: 7, downloads: 2, total: 2 }), { downloads: 2, views: 7, uses: null });
    const counted = await attachCatalogCounters([
      { slug: "godlock", name: "GodLock", download: "https://godlock-download-tracker.vibelock.workers.dev/download" },
      { slug: "aziel-runtime", name: "Aziel Runtime" },
    ], {}, {
      runtimeUses: 12,
      counterFetch: async (url) => {
        if (String(url).includes("/count")) {
          return new Response(JSON.stringify({ project: "godlock", total: 40 }), { headers: { "Content-Type": "application/json" } });
        }
        throw new Error("unexpected " + url);
      },
    });
    assert.equal(counted.products.find((p) => p.slug === "godlock").downloads, 40);
    assert.equal(counted.runtimeUses, 12);
    assert.ok(counted.countersFetched >= 1);
  });

  it("lists AZBrowser, AZNet, and FragGate as separate cards with Worker /count pills", async () => {
    assert.deepEqual(OMIT_UNTIL_WORKER_SLUGS, []);
    assert.equal(omitUntilWorker("aznet"), false);
    assert.equal(omitUntilWorker("azbrowser"), false);
    assert.equal(omitUntilWorker("azhub"), false);
    assert.equal(omitUntilWorker("azinterface"), false);
    assert.equal(AZNET_CARD.download, AZNET_DOWNLOAD);
    assert.equal(AZNET_CARD.worker, AZNET_WORKER);
    assert.equal(AZHUB_CARD.download, AZHUB_DOWNLOAD);
    assert.equal(AZHUB_CARD.worker, AZHUB_WORKER);
    assert.equal(AZINTERFACE_CARD.download, AZINTERFACE_DOWNLOAD);
    assert.equal(AZINTERFACE_CARD.worker, AZINTERFACE_WORKER);
    const counted = await attachCatalogCounters([
      {
        slug: "azbrowser",
        name: "AZBrowser / AZNet",
        one_line: "AZBrowser / AZNet Phase 1: secure research browser + Lamb Lens ethical search.",
        download: AZBROWSER_DOWNLOAD,
        count: "https://azbrowser-download-tracker.vibelock.workers.dev/count",
      },
      { slug: "aznet", name: "AZNet", download: AZNET_DOWNLOAD, count: "https://aznet-download-tracker.vibelock.workers.dev/count" },
    ], {}, {
      counterFetch: async (url) => {
        const u = String(url);
        if (u.includes("fraggate-download-tracker") && u.endsWith("/count")) {
          return new Response(JSON.stringify({ project: "fraggate", views: 8, downloads: 1, total: 1 }), { headers: { "Content-Type": "application/json" } });
        }
        if (u.includes("azbrowser-download-tracker") && u.endsWith("/count")) {
          return new Response(JSON.stringify({ project: "azbrowser", views: 7, downloads: 2, total: 2 }), { headers: { "Content-Type": "application/json" } });
        }
        if (u.includes("aznet-download-tracker") && u.endsWith("/count")) {
          return new Response(JSON.stringify({ project: "aznet", views: 3, downloads: 1, total: 1 }), { headers: { "Content-Type": "application/json" } });
        }
        if (u.includes("azhub-download-tracker") && u.endsWith("/count")) {
          return new Response(JSON.stringify({ project: "azhub", views: 4, downloads: 1, total: 1 }), { headers: { "Content-Type": "application/json" } });
        }
        if (u.includes("azinterface-download-tracker") && u.endsWith("/count")) {
          return new Response(JSON.stringify({ project: "azinterface", views: 5, downloads: 1, total: 1 }), { headers: { "Content-Type": "application/json" } });
        }
        throw new Error("unexpected " + url);
      },
    });
    const fg = counted.products.find((p) => p.slug === "fraggate");
    const azb = counted.products.find((p) => p.slug === "azbrowser");
    const azn = counted.products.find((p) => p.slug === "aznet");
    assert.ok(fg);
    assert.equal(fg.download, FRAGGATE_DOWNLOAD);
    assert.equal(fg.downloads, 1);
    assert.equal(fg.views, 8);
    assert.ok(azb);
    assert.equal(azb.downloads, 2);
    assert.equal(azb.views, 7);
    assert.ok(azn);
    assert.equal(azn.download, AZNET_DOWNLOAD);
    assert.equal(azn.downloads, 1);
    assert.equal(azn.views, 3);
    const page = softwareBody({ products: counted.products });
    assert.deepEqual(softCardIds(page), ["godlock", "aziel-runtime"]);
    assert.doesNotMatch(page, /id="fraggate"/);
    const html = suiteCardsHtml(counted.products);
    assert.match(html, /id="fraggate"[^>]*data-family="gate"/);
    assert.match(html, /<h3>FragGate<\/h3>/);
    assert.match(html, /href="https:\/\/fraggate-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /href="https:\/\/fraggate-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
    assert.match(html, /id="azbrowser"[^>]*data-family="plain"/);
    assert.match(html, /<h3>AZBrowser<\/h3>/);
    assert.match(html, /href="https:\/\/azbrowser-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /id="aznet"[^>]*data-family="plain"/);
    assert.match(html, /<h3>AZNet<\/h3>/);
    assert.match(html, /href="https:\/\/aznet-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /href="https:\/\/aznet-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
    assert.doesNotMatch(html, /AZBrowser \/ AZNet/);
    assert.doesNotMatch(html, /AZBrowser\s+Phase[-\s]?1/i);
    const copy = hubProductCopy({ slug: "azbrowser", name: "AZBrowser / AZNet", one_line: "AZBrowser / AZNet Phase 1: cite." });
    assert.equal(copy.name, "AZBrowser");
    assert.equal(copy.one_line, "AZBrowser: cite.");
    assert.doesNotMatch(copy.one_line, /AZBrowser\s*\/\s*AZNet/);
    assert.doesNotMatch(copy.one_line, /Phase[-\s]?1/i);
    const slashPhase = hubProductCopy({
      slug: "azbrowser",
      name: "AZBrowser / Phase 1",
      one_line: "AZBrowser / Phase 1: leftover after AZNet strip.",
    });
    assert.equal(slashPhase.name, "AZBrowser");
    assert.equal(slashPhase.one_line, "AZBrowser: leftover after AZNet strip.");
    assert.equal(hubProductCopy({ slug: "aznet", name: "AZNet / AZBrowser", one_line: "AZNet SIDE-NET." }).name, "AZNet");
    const pub = publicProduct(fg);
    assert.equal(pub.worker, FRAGGATE_WORKER);
    assert.equal(pub.downloads, 1);
    assert.equal(pub.views, 8);
    const pubNet = publicProduct(azn);
    assert.equal(pubNet.worker, AZNET_WORKER);
    assert.equal(pubNet.downloads, 1);
    assert.equal(pubNet.views, 3);
  });

  it("keeps grammar on the live AZBrowser catalog banner (no orphaned AZNet subject)", () => {
    const LIVE_AZBROWSER_ONE_LINE = "AZBrowser (AZB-1.0): Lamb Lens ethical research browser. Cite; refuse harvest; no invented visits. FragGate only. AZNet is a separate software (order/token pairing only).";
    const LIVE_AZBROWSER_BANNER = "AZBrowser (AZB-1.0): Lamb Lens ethical research browser. Reached only via FragGate (POST /v1/fraggate/call { slug: \"azbrowser\", op }). Cite; refuse harmful harvest; never invent visit results. Not Chromium. tor_exit / phoenix_wipe / unrestricted proxy stay stub. AZNet is a separate product/engine — pairing is order/token only, not a shared Phase-1 UI. Author Aziel Eliab.";
    const fromOneLine = hubProductCopy({
      slug: "azbrowser",
      name: "AZBrowser",
      one_line: LIVE_AZBROWSER_ONE_LINE,
    });
    assert.equal(fromOneLine.name, "AZBrowser");
    assert.equal(fromOneLine.one_line, LIVE_AZBROWSER_ONE_LINE);
    assert.doesNotMatch(fromOneLine.one_line, /^\s*is a separate/);
    assert.doesNotMatch(fromOneLine.one_line, /\.\s+is a separate/);
    assert.doesNotMatch(fromOneLine.one_line, /FragGate only\.\s+is a separate/);
    assert.match(fromOneLine.one_line, /AZNet is a separate software \(order\/token pairing only\)\./);
    assert.doesNotMatch(fromOneLine.one_line, / {2}/);
    assert.doesNotMatch(fromOneLine.one_line, /AZBrowser\s*\/\s*AZNet/);

    const fromBanner = hubProductCopy({
      slug: "azbrowser",
      name: "AZBrowser / AZNet",
      banner: LIVE_AZBROWSER_BANNER,
    });
    assert.equal(fromBanner.name, "AZBrowser");
    assert.doesNotMatch(fromBanner.one_line, /^\s*is a separate/);
    assert.doesNotMatch(fromBanner.one_line, /\.\s+is a separate/);
    assert.match(fromBanner.one_line, /AZNet is a separate software/);
    assert.doesNotMatch(fromBanner.one_line, / {2}/);
    assert.doesNotMatch(fromBanner.one_line, /AZBrowser\s*\/\s*AZNet/);
    assert.doesNotMatch(fromBanner.one_line, /AZBrowser\s+Phase[-\s]?1/i);
    assert.match(fromBanner.one_line, /not a shared Phase-1 UI/);
    assert.match(fromBanner.one_line, /[A-Za-z0-9)]\.$/);

    const healed = hubProductCopy({
      slug: "azbrowser",
      one_line: "FragGate only. is a separate engine (order/token pairing only).",
    });
    assert.equal(healed.one_line, "FragGate only. AZNet is a separate software (order/token pairing only).");
    const staleBrowser = hubProductCopy({
      slug: "azbrowser",
      one_line: "AZBrowser (AZB-1.0): Lamb Lens ethical research browser. Cite; refuse harvest; no invented visits. FragGate only. AZNet is a separate engine (order/token pairing only).",
    });
    assert.equal(staleBrowser.one_line, LIVE_AZBROWSER_ONE_LINE);

    const liveOrphan = hubProductCopy({
      slug: "azbrowser",
      name: "AZBrowser",
      one_line: "AZBrowser (AZB-1.0): Lamb Lens ethical research browser. Cite; refuse harvest; no invented visits. FragGate only. is a separate engine (order/token pairing only).",
    });
    assert.equal(liveOrphan.one_line, LIVE_AZBROWSER_ONE_LINE);

    const card = compactProduct({
      slug: "azbrowser",
      name: "AZBrowser / AZNet",
      one_line: LIVE_AZBROWSER_ONE_LINE,
    });
    assert.equal(card.one_line, LIVE_AZBROWSER_ONE_LINE);
    const html = softwaresCard(card);
    assert.doesNotMatch(html, /FragGate only\.\s+is a separate/);
    assert.match(html, /AZNet is a separate software \(order\/token pairing only\)\./);
  });

  it("lists AZHub and AZInterface as separate Plain cards and never nests them", async () => {
    const LIVE_AZHUB_ONE_LINE = "AZHub (AIH-WP-1.0): Blank Key / neutral spatial container. Does not interpret. FragGate only. AZInterface is a separate software.";
    const LIVE_AZINTERFACE_ONE_LINE = "AZInterface (AIH-WP-1.0): custodial operating environment. Pre-locked page cycles OFF/integrity/ON/FULL SHUTDOWN/MEMORIAL. FragGate only. AZHub is a separate software.";
    const counted = await attachCatalogCounters([
      {
        slug: "azhub",
        name: "AZHub / AZInterface",
        one_line: "AZHub / AZInterface: Blank Key + custodial page cycles.",
        download: AZHUB_DOWNLOAD,
        count: "https://azhub-download-tracker.vibelock.workers.dev/count",
      },
      {
        slug: "azinterface",
        name: "AZInterface / AZHub",
        one_line: LIVE_AZINTERFACE_ONE_LINE,
        download: AZINTERFACE_DOWNLOAD,
        count: "https://azinterface-download-tracker.vibelock.workers.dev/count",
      },
    ], {}, {
      counterFetch: async (url) => {
        const u = String(url);
        if (u.includes("azhub-download-tracker") && u.endsWith("/count")) {
          return new Response(JSON.stringify({ project: "azhub", views: 4, downloads: 2, total: 2 }), { headers: { "Content-Type": "application/json" } });
        }
        if (u.includes("azinterface-download-tracker") && u.endsWith("/count")) {
          return new Response(JSON.stringify({ project: "azinterface", views: 5, downloads: 3, total: 3 }), { headers: { "Content-Type": "application/json" } });
        }
        if (u.includes("fraggate-download-tracker") && u.endsWith("/count")) {
          return new Response(JSON.stringify({ project: "fraggate", views: 1, downloads: 1, total: 1 }), { headers: { "Content-Type": "application/json" } });
        }
        if (u.includes("aznet-download-tracker") && u.endsWith("/count")) {
          return new Response(JSON.stringify({ project: "aznet", views: 1, downloads: 1, total: 1 }), { headers: { "Content-Type": "application/json" } });
        }
        throw new Error("unexpected " + url);
      },
    });
    const hub = counted.products.find((p) => p.slug === "azhub");
    const iface = counted.products.find((p) => p.slug === "azinterface");
    assert.ok(hub);
    assert.equal(hub.download, AZHUB_DOWNLOAD);
    assert.equal(hub.downloads, 2);
    assert.equal(hub.views, 4);
    assert.ok(iface);
    assert.equal(iface.download, AZINTERFACE_DOWNLOAD);
    assert.equal(iface.downloads, 3);
    assert.equal(iface.views, 5);
    const html = suiteCardsHtml(counted.products);
    assert.match(html, /id="azhub"[^>]*data-family="plain"/);
    assert.match(html, /<h3>AZHub<\/h3>/);
    assert.match(html, /href="https:\/\/azhub-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /href="https:\/\/azhub-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
    assert.match(html, /href="https:\/\/github\.com\/AzielEliab\/azhub">GitHub<\/a>/);
    assert.match(html, /id="azinterface"[^>]*data-family="plain"/);
    assert.match(html, /<h3>AZInterface<\/h3>/);
    assert.match(html, /href="https:\/\/azinterface-download-tracker\.vibelock\.workers\.dev\/download">Download<\/a>/);
    assert.match(html, /href="https:\/\/azinterface-download-tracker\.vibelock\.workers\.dev\/">Worker<\/a>/);
    assert.match(html, /href="https:\/\/github\.com\/AzielEliab\/azinterface">GitHub<\/a>/);
    assert.doesNotMatch(html, /AZHub \/ AZInterface/);
    assert.doesNotMatch(html, /AZInterface \/ AZHub/);
    assert.doesNotMatch(html, /<h3>AZHub \/ AZInterface<\/h3>/);
    const nested = hubProductCopy({ slug: "azhub", name: "AZHub / AZInterface", one_line: "AZHub / AZInterface: Blank Key." });
    assert.equal(nested.name, "AZHub");
    assert.equal(nested.one_line, "AZHub: Blank Key.");
    const ifaceCopy = hubProductCopy({ slug: "azinterface", name: "AZInterface / AZHub", one_line: LIVE_AZINTERFACE_ONE_LINE });
    assert.equal(ifaceCopy.name, "AZInterface");
    assert.equal(ifaceCopy.one_line, LIVE_AZINTERFACE_ONE_LINE);
    assert.match(ifaceCopy.one_line, /AZHub is a separate software\./);
    const hubLive = hubProductCopy({ slug: "azhub", name: "AZHub", one_line: LIVE_AZHUB_ONE_LINE });
    assert.equal(hubLive.name, "AZHub");
    assert.equal(hubLive.one_line, LIVE_AZHUB_ONE_LINE);
    assert.match(hubLive.one_line, /AZInterface is a separate software\./);
    const healedHub = hubProductCopy({
      slug: "azhub",
      one_line: "FragGate only. is a separate engine.",
    });
    assert.equal(healedHub.one_line, "FragGate only. AZInterface is a separate software.");
    const healedIface = hubProductCopy({
      slug: "azinterface",
      one_line: "FragGate only. is a separate engine.",
    });
    assert.equal(healedIface.one_line, "FragGate only. AZHub is a separate software.");
    const staleHub = hubProductCopy({
      slug: "azhub",
      one_line: "AZHub (AIH-WP-1.0): Blank Key / neutral spatial container. Does not interpret. FragGate only. AZInterface is a separate engine.",
    });
    assert.equal(staleHub.one_line, LIVE_AZHUB_ONE_LINE);
    const staleIface = hubProductCopy({
      slug: "azinterface",
      one_line: "AZInterface (AIH-WP-1.0): custodial operating environment. Pre-locked page cycles OFF/integrity/ON/FULL SHUTDOWN/MEMORIAL. FragGate only. AZHub is a separate engine.",
    });
    assert.equal(staleIface.one_line, LIVE_AZINTERFACE_ONE_LINE);
    const pubHub = publicProduct(hub);
    assert.equal(pubHub.worker, AZHUB_WORKER);
    assert.equal(pubHub.family, "plain");
    assert.equal(pubHub.author, "Aziel Eliab");
    const pubIface = publicProduct(iface);
    assert.equal(pubIface.worker, AZINTERFACE_WORKER);
    assert.equal(pubIface.family, "plain");
    assert.equal(pubIface.author, "Aziel Eliab");
    assert.equal(suiteFamily({ slug: "azhub", name: "AZHub" }), "plain");
    assert.equal(suiteFamily({ slug: "azinterface", name: "AZInterface" }), "plain");
  });

  it("heals AZNet live catalog Separate engine to Separate software", () => {
    const LIVE_AZNET_ONE_LINE = "AZNet (AZN-WP-0.1): silent verification side-net. Hash continuity without hosting. Separate engine; functional-order pair with AZBrowser.";
    const HEALED_AZNET_ONE_LINE = "AZNet (AZN-WP-0.1): silent verification side-net. Hash continuity without hosting. Separate software; functional-order pair with AZBrowser.";
    const LIVE_AZNET_BANNER = "AZNet (AZN-WP-0.1): silent verification side-net. Hash continuity without hosting. Custodian garden of hash refs + memorial ledger. Integrity refuse/isolate. Separate engine from AZBrowser (functional-order pair: token AND flag required; own Worker / own UI). FragGate LIVE only. Never hosts payloads. Author Aziel Eliab.";
    const snap = CATALOG_FALLBACK_PRODUCTS.find((p) => p.slug === "aznet");
    assert.ok(snap);
    assert.equal(snap.one_line, "Check hash continuity on a silent side-net.");
    assert.equal(AZNET_CARD.one_line, "Check hash continuity on a silent side-net.");
    assert.doesNotMatch(AZNET_CARD.one_line, /Separate engine/);

    const healed = hubProductCopy({ slug: "aznet", name: "AZNet", one_line: LIVE_AZNET_ONE_LINE });
    assert.equal(healed.name, "AZNet");
    assert.equal(healed.one_line, HEALED_AZNET_ONE_LINE);
    assert.match(healed.one_line, /Separate software; functional-order pair with AZBrowser\./);
    assert.doesNotMatch(healed.one_line, /Separate engine/);

    const fromBanner = hubProductCopy({ slug: "aznet", name: "AZNet", banner: LIVE_AZNET_BANNER });
    assert.equal(fromBanner.name, "AZNet");
    assert.match(fromBanner.one_line, /Separate software from AZBrowser/);
    assert.doesNotMatch(fromBanner.one_line, /Separate engine/);

    const staleGodlock = hubProductCopy({
      slug: "godlock",
      name: "GodLock",
      one_line: "Offline ABAD / hardening score. Not a VPN and not an anonymity network.",
    });
    assert.equal(staleGodlock.one_line, "Score text for offline hardening and receive an ephemeral receipt.");
    assert.doesNotMatch(staleGodlock.one_line, /\bABAD\b/);
    const bound = hubProductCopy({ slug: "godlock", name: "GodLock", one_line: "bound godlock" });
    assert.equal(bound.one_line, "bound godlock");

    const card = compactProduct({ slug: "aznet", name: "AZNet", one_line: LIVE_AZNET_ONE_LINE });
    assert.equal(card.one_line, HEALED_AZNET_ONE_LINE);
    const html = softwaresCard(card);
    assert.match(html, /id="aznet"[^>]*data-family="plain"/);
    assert.match(html, /<h3>AZNet<\/h3>/);
    assert.match(html, /Separate software; functional-order pair with AZBrowser\./);
    assert.doesNotMatch(html, /Separate engine/);
  });

  it("names aziel-runtime Aziel Runtime and never mashes runtime version with FragGate", () => {
    assert.equal(stripRuntimeFragGateMash("Aziel Eliab Runtime 1.6.15 FragGate door"), "Aziel Runtime");
    assert.equal(stripRuntimeFragGateMash("runtime 1.6.15 FragGate"), "aziel-runtime");
    assert.equal(stripRuntimeFragGateMash("FragGate 1.6.15 door"), "aziel-runtime door");
    const mashed = hubProductCopy({
      slug: "aziel-runtime",
      name: "Aziel Eliab Runtime",
      one_line: "Aziel Eliab Runtime 1.6.15 FragGate door. One door — discover, route, refuse.",
    });
    assert.equal(mashed.name, "Aziel Runtime");
    assert.equal(mashed.one_line, "Route catalog Softwares through the FragGate door, mint receipts, and coordinate mesh presence.");
    assert.doesNotMatch(mashed.one_line, /runtime\s+\d+\.\d+(?:\.\d+)?\s+FragGate/i);
    const html = softwareBody({
      products: [{ slug: "aziel-runtime", name: "Aziel Eliab Runtime", one_line: "runtime 1.6.15 FragGate mash" }],
    });
    assert.match(html, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    assert.match(html, /<h3>Aziel Runtime<\/h3>/);
    assert.match(html, /v2\.0\.0-rc1/);
    assert.match(html, /Official Runtime/);
    assert.doesNotMatch(html, /Aziel Eliab Runtime/);
    assert.doesNotMatch(html, /runtime 1\.6\.15 FragGate/i);
    const families = softwareSuite(CATALOG_FALLBACK_PRODUCTS).map((p) => p.family);
    const lastPlain = families.lastIndexOf("plain");
    const firstGate = families.indexOf("gate");
    const firstLock = families.indexOf("lock");
    assert.ok(lastPlain < firstGate);
    assert.ok(firstGate < firstLock);
  });
});

describe("Phase F Aziel Runtime 2.0.0-rc1 hub cite", () => {
  it("leads Softwares and runtime SEO with the crawler abstract and cites live 2.0.0-rc1", () => {
    assert.equal(RUNTIME_VERSION, "2.0.0-rc1");
    assert.match(RUNTIME_ABSTRACT, /node-meshed orchestration suite/);
    const software = defaultDescription("software");
    const runtime = defaultDescription("runtime");
    assert.match(software, /first card is GodLock/);
    assert.doesNotMatch(software, /Aziel Runtime is not merely an API orchestrator/);
    assert.doesNotMatch(software, /Aziel Runtime only on this page/);
    assert.doesNotMatch(software, /Trades-Runtime/);
    assert.ok(runtime.startsWith(RUNTIME_ABSTRACT.slice(0, 80)));
    assert.match(software, /https:\/\/www\.azieleliab\.com\/software/);
    assert.doesNotMatch(software, /Suite doors available from GodLock/);
    assert.doesNotMatch(software, /same completeness as the Digital Library/);
    assert.doesNotMatch(software, /Aziel Eliab Softwares catalog/);
    assert.ok(runtime.indexOf(RUNTIME_ABSTRACT.slice(0, 40)) < runtime.indexOf("2.0.0-rc1"));
    assert.match(runtime, /GET \/v1\/mesh never enables/);
    assert.match(runtime, /Read-only suite presence/);
    assert.doesNotMatch(runtime, /Remain-OFF/);
    assert.doesNotMatch(runtime, /default off/i);
    const html = softwareBody({ products: [] });
    assert.match(html, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    assert.doesNotMatch(html, /<h2>Runtime<\/h2>/);
    assert.doesNotMatch(html, /Full Aziel Eliab suite/);
    assert.match(html, />Official Runtime</);
    assert.match(html, />Source on GitHub</);
    assert.match(html, />Try on Glama</);
    assert.match(html, />Documentation\/Architecture</);
    assert.match(html, /class="button" href="https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/aziel-runtime">Try on Glama<\/a>/);
    assert.match(html, /class="button ghost" href="\/runtime">Official Runtime<\/a>/);
    assert.ok(html.indexOf("Try on Glama") < html.indexOf("Official Runtime"));
    assert.doesNotMatch(html, /glama\.ai\/mcp\/servers\/[0-9a-f]{8,}/i);
  });
});

function graphLd(html) {
  return JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
}

function isSharedPersonRef(value) {
  return !!value && value["@id"] === "https://www.azieleliab.com/#aziel" && Object.keys(value).length === 1;
}

describe("Aziel Public Entity Graph Phases B–D", () => {
  it("uses the shared hub Person @id and never a competing primary", () => {
    assert.equal(AZIEL_PERSON_ID, "https://www.azieleliab.com/#aziel");
    assert.deepEqual(personRef(), { "@id": "https://www.azieleliab.com/#aziel" });
    const person = personNode();
    assert.equal(person["@id"], "https://www.azieleliab.com/#aziel");
    assert.equal(person.url, "https://www.azieleliab.com/");
    assert.ok(person.sameAs.includes("https://godlock.uk/AzielEliab"));
    assert.ok(person.sameAs.includes("https://www.hedidntjump.com/"));
    assert.ok(person.sameAs.includes(AUTHOR_GITHUB));
    assert.ok(person.sameAs.includes(GITHUB_SECONDARY));
    assert.ok(person.alternateName.includes("Elias Artista"));
    assert.equal(person.description, WHAT_AZIEL_ELIAB_DOES);
    assert.equal(person.seeAlso, CANON_HOST + "/person.jsonld");
    const stub = personLocalStub();
    assert.equal(stub["@id"], LOCAL_PERSON_STUB_ID);
    assert.equal(stub["@type"], undefined);
    assert.deepEqual(stub.sameAs, { "@id": "https://www.azieleliab.com/#aziel" });
  });

  it("keeps WebSite and GodLock SoftwareApplication project-specific with shared author/creator", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/"), mockEnv());
    const html = await res.text();
    const ld = graphLd(html);
    const site = ld["@graph"].find((n) => n["@type"] === "WebSite");
    const godlock = ld["@graph"].find((n) => n["@type"] === "SoftwareApplication" && n.name === "GodLock");
    const persons = ld["@graph"].filter((n) => n["@type"] === "Person");
    assert.equal(site["@id"], "https://godlock.uk/#website");
    assert.ok(isSharedPersonRef(site.author));
    assert.ok(isSharedPersonRef(site.publisher));
    assert.ok(isSharedPersonRef(site.creator));
    assert.equal(godlock["@id"], "https://godlock.uk/#godlock");
    assert.ok(isSharedPersonRef(godlock.author));
    const parts = [].concat(godlock.isPartOf || []);
    assert.ok(parts.some((p) => p && p["@id"] === "https://godlock.uk/#website"));
    assert.ok(parts.some((p) => p && p["@id"] === "https://www.azieleliab.com/runtime#godlock"));
    const runtime = ld["@graph"].find((n) => n["@type"] === "SoftwareApplication" && n.name === "Aziel Runtime");
    assert.equal(runtime["@id"], "https://www.azieleliab.com/runtime#runtime");
    assert.deepEqual(runtime.sameAs, [
      "https://github.com/AzielEliab/aziel-runtime",
      "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime",
    ]);
    assert.ok(isSharedPersonRef(runtime.author));
    assert.ok(!ld["@graph"].some((n) => n["@id"] === "https://godlock.uk/runtime#runtime"));
    const mcpOps = ld["@graph"].filter((n) => {
      const types = [].concat(n["@type"] || []);
      return types.includes("Action") || types.includes("EntryPoint") || types.includes("HowTo") || types.includes("ControlAction");
    });
    assert.equal(mcpOps.length, 0);
    assert.equal(persons.length, 1);
    assert.equal(persons[0]["@id"], "https://www.azieleliab.com/#aziel");
    assert.ok(ld["@graph"].some((n) => n["@id"] === LOCAL_PERSON_STUB_ID && n.sameAs && n.sameAs["@id"] === AZIEL_PERSON_ID && !n["@type"]));
    assert.ok(!ld["@graph"].some((n) => n["@type"] === "Person" && n["@id"] === LOCAL_PERSON_STUB_ID));
    for (const node of ld["@graph"]) {
      for (const key of ["author", "publisher", "creator", "provider", "copyrightHolder"]) {
        if (node[key]) assert.ok(isSharedPersonRef(node[key]), key + " on " + node["@type"]);
      }
    }
  });

  it("puts the ecosystem block in footer/nav, not between Softwares heading and list", async () => {
    const links = ecosystemLinks();
    assert.deepEqual(links.map((l) => [l.label, l.href, !!l.secondary]), [
      ["Aziel Eliab", "https://www.azieleliab.com/", false],
      ["Aziel Corpus Library", "https://www.azielcorpuslibrary.net/", false],
      ["GodLock", "https://godlock.uk/", false],
      ["He Didn't Jump", "https://hedidntjump.com/", false],
      ["Furnace Isn't Free", "https://furnaceisntfree.com/", false],
      ["Time to Unseal the Book", "https://timetounsealthebook.net/", false],
      ["Whitestone", "https://whitestone.vibelock.workers.dev/", false],
      ["Aziel Runtime", "https://aziel-runtime.vibelock.workers.dev/", true],
      ["Trades Runtime", "https://trades-runtime.vibelock.workers.dev/", true],
      ["MirageGrid", "https://miragegrid.vibelock.workers.dev/", false],
      ["Try on Glama", "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime", false],
      ["Trades Runtime on Glama", "https://glama.ai/mcp/servers/AzielEliab/trades-runtime", false],
      ["Aziel Runtime on GitHub", "https://github.com/AzielEliab/aziel-runtime", false],
      ["Softwares", "https://www.azieleliab.com/software", false],
      ["Furnace Isn't Free · Aziel", "https://furnaceisntfree.com/aziel/", false],
      ["Doors", "https://godlock.uk/doors", false],
    ]);
    const eco = ecosystemNav();
    assert.match(eco, /Part of the Aziel Eliab ecosystem/);
    assert.match(eco, /href="https:\/\/www\.azieleliab\.com\/">Aziel Eliab<\/a>/);
    assert.match(eco, /href="https:\/\/www\.azielcorpuslibrary\.net\/">Aziel Corpus Library<\/a>/);
    assert.match(eco, /href="https:\/\/hedidntjump\.com\/">He Didn't Jump<\/a>/);
    assert.match(eco, /href="https:\/\/github\.com\/AzielEliab\/aziel-runtime">Aziel Runtime on GitHub<\/a>/);
    assert.match(eco, /href="https:\/\/aziel-runtime\.vibelock\.workers\.dev\/" class="secondary">Aziel Runtime<\/a>/);
    assert.match(eco, /href="https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/aziel-runtime">Try on Glama<\/a>/);
    assert.match(eco, /href="https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/trades-runtime">Trades Runtime on Glama<\/a>/);
    assert.match(eco, /href="https:\/\/trades-runtime\.vibelock\.workers\.dev\/" class="secondary">Trades Runtime<\/a>/);
    assert.match(eco, /href="https:\/\/whitestone\.vibelock\.workers\.dev\/">Whitestone<\/a>/);
    assert.match(eco, /href="https:\/\/miragegrid\.vibelock\.workers\.dev\/">MirageGrid<\/a>/);
    assert.match(eco, /href="https:\/\/furnaceisntfree\.com\/">Furnace Isn't Free<\/a>/);
    assert.match(eco, /href="https:\/\/furnaceisntfree\.com\/aziel\/">Furnace Isn't Free · Aziel<\/a>/);
    assert.match(eco, /href="https:\/\/timetounsealthebook\.net\/">Time to Unseal the Book<\/a>/);
    assert.doesNotMatch(eco, /download-tracker/);
    assert.doesNotMatch(eco, /thefurnaceisntfree\.com/);
    const software = softwareBody({ products: [] });
    assert.match(software, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    assert.doesNotMatch(software, /Part of the Aziel Eliab ecosystem/);
    const html = page("Software", software, { path: "/software", kind: "software" });
    assert.match(html, /<nav class="nav2">[\s\S]*?<nav class="ecosystem"/);
    assert.match(html, /<footer[\s\S]*Part of the Aziel Eliab ecosystem/);
    const between = html.match(/<h2 class="soft-heading">Softwares<\/h2>([\s\S]*?)<div class="soft-grid">/);
    assert.ok(between);
    assert.doesNotMatch(between[1], /Part of the Aziel Eliab ecosystem/);
    const live = await worker.fetch(new Request("https://godlock.uk/software"), mockEnv());
    const liveHtml = await live.text();
    assert.match(liveHtml, /Part of the Aziel Eliab ecosystem/);
    assert.match(liveHtml, />Try on Glama</);
    assert.match(liveHtml, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    const liveLd = graphLd(liveHtml);
    const list = liveLd["@graph"].find((n) => n["@type"] === "ItemList");
    const runtimeItem = (list.itemListElement || []).find((it) => it.item && it.item.identifier === "aziel-runtime");
    assert.ok(runtimeItem);
    assert.ok(isSharedPersonRef(runtimeItem.item.author));
    const siteGod = liveLd["@graph"].find((n) => n["@type"] === "SoftwareApplication" && n["@id"] === "https://godlock.uk/#godlock");
    assert.ok(siteGod);
    const toolParts = [].concat(siteGod.isPartOf || []);
    assert.ok(toolParts.some((p) => p && p["@id"] === "https://www.azieleliab.com/runtime#godlock"));
    assert.ok(isSharedPersonRef(siteGod.author));
  });

  it("self-canonicals godlock.uk pages to themselves and presents read-only mesh ON", async () => {
    const paths = ["/", "/software", "/AzielEliab", "/reason", "/verify", "/donate", "/receipts"];
    for (const path of paths) {
      const res = await worker.fetch(new Request("https://godlock.uk" + path), mockEnv());
      assert.equal(res.status, 200, path);
      const html = await res.text();
      const expected = "https://godlock.uk" + path;
      assert.match(html, new RegExp('rel="canonical" href="' + expected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"'), path);
      assert.doesNotMatch(html, /rel="canonical" href="https:\/\/www\.azieleliab\.com\//);
      assert.doesNotMatch(html, /rel="canonical" href="https:\/\/www\.azielcorpuslibrary\.net/);
      assert.doesNotMatch(html, /rel="canonical" href="https:\/\/aziel-runtime\.vibelock\.workers\.dev/);
    }
    const cite = citeDoc();
    assert.equal(cite.mesh_default, "on");
    assert.equal(cite.mesh_readonly, true);
    assert.equal(cite.mesh_default_off, undefined);
    assert.equal(cite.mesh_get_never_enables, true);
    assert.equal(cite.mesh_auto_heal, false);
    assert.equal(cite.mesh_node_gate, false);
    assert.match(llmsDoc(), /Person @id: https:\/\/www\.azieleliab\.com\/#aziel/);
    assert.match(llmsDoc(), /Runtime @id: https:\/\/www\.azieleliab\.com\/runtime#runtime/);
    assert.match(llmsDoc(), /GodLock Runtime tool: https:\/\/www\.azieleliab\.com\/runtime#godlock/);
    assert.match(llmsDoc(), /Part of the Aziel Eliab ecosystem/);
  });
});

describe("GodLock Softwares identity", () => {
  it("keeps GodLock HTTPS-engine chrome and features GodLock first without library-hub copy", () => {
    assert.deepEqual(FEATURED_SOFTWARES, ["godlock"]);
    const suite = softwareSuite(CATALOG_FALLBACK_PRODUCTS);
    assert.equal(suite[0].slug, "aziel-runtime", "catalog JSON stays Plain→Gate→Lock extras-first");
    const pageCards = featureGodLockFirst(publicSoftwaresHtmlList(suite));
    assert.deepEqual(pageCards.map((p) => p.slug), ["godlock", "aziel-runtime"]);
    const html = page("Softwares", softwareBody({ products: CATALOG_FALLBACK_PRODUCTS }), { path: "/software", kind: "software" });
    assert.match(html, /<title>GodLock Softwares<\/title>/);
    assert.doesNotMatch(html, /<title>[^<]*Trades-Runtime/);
    assert.match(html, /<img class="brandmark" src="\/sigil\.png" width="40" height="40" alt="" decoding="async" fetchpriority="high"><div class="brand">GodLock<\/div><span class="pill">HTTPS engine<\/span>/);
    assert.match(html, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    assert.equal(softCardIds(html)[0], "godlock");
    assert.match(html, /<article class="soft-card featured" id="godlock"/);
    assert.match(html, /<article class="soft-card" id="aziel-runtime"/);
    assert.doesNotMatch(html, /<article class="soft-card[^"]*" id="fraggate"/);
    assert.match(html, /https:\/\/www\.azieleliab\.com\/software/);
    assert.doesNotMatch(html, /Downloadable software/);
    assert.doesNotMatch(html, /same completeness as the Digital Library/);
    assert.doesNotMatch(html, /matching Digital Library Software completeness/);
    assert.doesNotMatch(html, /everblooming/i);
    assert.match(html, /href="https:\/\/www\.hedidntjump\.com\/">He Didn't Jump<\/a>/);
    assert.doesNotMatch(html, /<article class="soft-card[^"]*" id="hedidntjump"/);
    assert.doesNotMatch(html, /MASTER·WRITABLE/);
    assert.doesNotMatch(html, /Ask Jeeves/i);
    assert.doesNotMatch(html, /library search/i);
    assert.doesNotMatch(html, /Aziel Eliab Softwares catalog/);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const collection = ld["@graph"].find((n) => n["@type"] === "CollectionPage");
    assert.equal(collection.name, "GodLock Softwares");
    assert.equal(collection.identifier, "godlock-softwares");
    assert.ok(!(collection.sameAs || []).includes("https://www.azielcorpuslibrary.net/runtime"));
    const cite = citeDoc();
    assert.match(cite.software_suite, /first card is GodLock/);
    assert.match(cite.software_suite, /Aziel Runtime only plus sister_cites/);
    assert.match(cite.software_suite, /https:\/\/www\.azieleliab\.com\/software/);
    assert.doesNotMatch(cite.software_suite, /Suite doors available from GodLock/);
    assert.doesNotMatch(cite.software_suite, /same completeness/);
  });
});

describe("receipts UI and public payload", () => {
  it("lists prior public receipts in caller order (newest-first from publicReceipts)", () => {
    const prior = [
      { id: "new", label: "Yes", summary: "Newer hold", created_utc: "2026-09-11T12:00:00.000Z", content_sha256: "aa" },
      { id: "old", label: "Interesting", summary: "Older row", created_utc: "2026-09-10T12:00:00.000Z", content_sha256: "bb" },
    ];
    const home = homeBody({ stats: { current_score: 49.5, residual: 50.5, uses: 3, receipts: 2 }, latest: null, prior });
    assert.match(home, /<h2>Prior receipts<\/h2>/);
    assert.match(home, /challenge text not retained/);
    assert.match(home, /href="\/receipt\/new">Receipt</);
    assert.match(home, /href="\/receipt\/old">Receipt</);
    const newerAt = home.indexOf("/receipt/new");
    const olderAt = home.indexOf("/receipt/old");
    assert.ok(newerAt > 0 && olderAt > newerAt);
    assert.match(home, /id="stat-current-score">49\.5%/);
    assert.match(home, /id="stat-residual">50\.5%/);
    assert.match(home, /id="stat-uses">3</);
    assert.match(home, /id="stat-receipts">2</);
    assert.match(home, /id="Nodes">0</);
    assert.match(home, /id="LiveNodes">0</);
    assert.match(home, /Nodes \/ Live Nodes/);
    assert.match(home, /href="\/receipts">Full receipts chain</);
  });

  it("caps homepage Prior at the last 5 and leaves the full chain for /receipts", () => {
    const prior = [1, 2, 3, 4, 5, 6, 7].map((n) => ({
      id: "r" + n,
      label: "Yes",
      summary: "Row " + n,
      created_utc: "2026-09-0" + n + "T12:00:00.000Z",
      content_sha256: "h" + n,
    }));
    const home = homeBody({ stats: { receipts: 7 }, latest: null, prior });
    assert.match(home, /href="\/receipt\/r1"/);
    assert.match(home, /href="\/receipt\/r5"/);
    assert.doesNotMatch(home, /href="\/receipt\/r6"/);
    assert.doesNotMatch(home, /href="\/receipt\/r7"/);
    assert.match(home, /href="\/receipts">Full receipts chain</);
    const tab = receiptsBody({ rows: prior, total: 7, page: 1, pageSize: 50, stats: { receipts: 7 } });
    assert.match(tab, /href="\/receipt\/r6"/);
    assert.match(tab, /href="\/receipt\/r7"/);
    assert.match(tab, /id="stat-receipts">7</);
    assert.match(tab, /Public questions and the hash-chained receipt list/);
    assert.match(tab, /triad reading/);
  });

  it("refreshes scorebox from gatherStats fields in the homepage script", () => {
    const html = page("GodLock", homeBody({ stats: { current_score: 50, residual: 50, uses: 0 }, latest: null, prior: [] }), { path: "/", kind: "home" });
    assert.match(html, /id="stat-current-score"/);
    assert.match(html, /id="stat-residual"/);
    assert.match(html, /id="stat-average"/);
    assert.match(html, /id="stat-mesh"/);
    assert.match(html, />Last</);
    assert.match(html, />Average</);
    assert.match(html, />Residual</);
    assert.match(html, />Mesh</);
    assert.match(html, /if\(j\.stats\)\{applyStats\(j\.stats\);\}/);
    assert.match(html, /j\.ok===false/);
    assert.match(html, /Empty text is not scored/);
    assert.match(html, /j\.headline_last!=null\?j\.headline_last:\(j\.current_score!=null\?j\.current_score:null\)/);
    assert.match(html, /j\.residual!=null\?j\.residual:null/);
    assert.match(html, /usesEl&&j\.uses!=null/);
    assert.match(html, /recEl&&j\.receipts!=null/);
    assert.match(html, /id="stat-receipts"/);
  });

  it("exposes score_before, score_after, and delta on public JSON receipts", () => {
    const payload = publicPayload({
      id: "r1",
      created_utc: "2026-09-11T12:00:00.000Z",
      label: "Yes",
      summary: "The challenge holds.",
      explanation: "Score moved down.",
      score_before: 50.5,
      score_after: 49.5,
      residual: 50.5,
      text_sha256: "t",
      content_sha256: "c",
      isolated: 0,
    });
    assert.equal(payload.score_before, 50.5);
    assert.equal(payload.score_after, 49.5);
    assert.equal(payload.delta, -1);
    assert.equal(payload.isolated, 0);
    assert.equal(payload.challenge_text, null);
    assert.equal("weighing" in payload, false);
  });

  it("shows stored challenge text on the latest card, receipt page, and prior preview", () => {
    const row = {
      id: "r-text",
      created_utc: "2026-09-12T00:00:00.000Z",
      label: "Yes",
      summary: "The challenge holds.",
      explanation: "Score moved down.",
      score_before: 50,
      score_after: 49,
      residual: 51,
      challenge_text: "Code plus a reader is specified information; a spiral is not a proof.",
      content_sha256: "c",
      isolated: 0,
    };
    const latest = answerCard(row, true);
    assert.match(latest, /<div class="k">Question<\/div>/);
    assert.match(latest, /Code plus a reader is specified information/);
    const challengeAt = latest.indexOf("Question");
    const summaryAt = latest.indexOf("Summary");
    assert.ok(challengeAt > 0 && summaryAt > challengeAt);
    const receipt = receiptBody({ id: row.id, row, entries: [] });
    assert.match(receipt, /Code plus a reader is specified information/);
    const home = homeBody({ stats: {}, latest: null, prior: [row] });
    assert.match(home, /Code plus a reader is specified information/);
    assert.match(home, /href="\/receipt\/r-text">Receipt</);
  });

  it("shows challenge text not retained for legacy null columns", () => {
    const legacy = {
      id: "old",
      label: "Interesting",
      summary: "Older row",
      explanation: "No body stored.",
      created_utc: "2026-09-10T12:00:00.000Z",
      score_before: 50,
      score_after: 50,
      residual: 50,
      content_sha256: "bb",
      isolated: 0,
    };
    const card = answerCard(legacy, false);
    assert.match(card, new RegExp(CHALLENGE_NOT_RETAINED));
    const receipt = receiptBody({ id: legacy.id, row: legacy, entries: [] });
    assert.match(receipt, new RegExp(CHALLENGE_NOT_RETAINED));
    const home = homeBody({ stats: {}, latest: null, prior: [legacy] });
    assert.match(home, new RegExp(CHALLENGE_NOT_RETAINED));
  });

  it("escapes challenge text in HTML", () => {
    const html = answerCard({
      id: "xss",
      label: "Yes",
      summary: "ok",
      explanation: "ok",
      challenge_text: '<script>alert(1)</script>',
      score_before: 50,
      score_after: 50,
      residual: 50,
      isolated: 0,
    }, false);
    assert.doesNotMatch(html, /<script>alert/);
    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  });
});

describe("Hub launch-update parity — Softwares + runtime SoT", () => {
  it("pins the runtime floor and does not call it the live tip", () => {
    assert.equal(RUNTIME_VERSION, "2.0.0-rc1");
    assert.equal(RUNTIME_GIT_SHA_SHORT, "ce673365");
    assert.equal(RUNTIME_GIT_SHA, "ce673365700d41fc604292ab2b92b1b1ca504016");
    assert.equal(RUNTIME_SOT, "main ce673365 / 2.0.0-rc1");
    const cite = citeDoc();
    assert.equal(cite.runtime_version, "2.0.0-rc1");
    assert.equal(cite.runtime_git_sha, null);
    assert.equal(cite.runtime_git_sha_short, null);
    assert.equal(cite.runtime_sot, null);
    assert.equal(cite.runtime_live, null);
    assert.equal(cite.runtime_expected, null);
    assert.equal(cite.runtime_observation.status, "not-read");
    assert.equal(cite.runtime_floor.git_sha, RUNTIME_GIT_SHA);
    assert.equal(cite.runtime_floor.git_sha_short, "ce673365");
    assert.equal(cite.runtime_floor.version_id, RUNTIME_VERSION_ID);
    assert.equal(cite.runtime_floor.version_id, "eaf0b54c-1e5b-4d54-a582-25c5cdc09f92");
    assert.equal(cite.runtime_floor.live, false);
    assert.equal(cite.runtime_floor.read_at, "2026-10-30");
    assert.match(cite.runtime_floor.note, /not the current live tip/);
    assert.match(cite.runtime_floor.note, /Not a baked suite constant/);
    assert.doesNotMatch(cite.runtime_floor.version_id, /d2958625/);
    assert.equal(cite.runtime_version_id, undefined);
    assert.equal(cite.trades_runtime_version, "0.4.9");
    assert.match(cite.software_suite, /hub-scope/);
    assert.match(cite.software_suite, /not the suite's 42/);
    assert.equal(cite.software_product_count, null);
    assert.equal(cite.runtime_floor_sot, RUNTIME_SOT);
    assert.equal(cite.runtime_sot_live, false);
    assert.equal(cite.runtime_sot_status, "not-read");
    assert.equal(cite.worker_hardware, false);
    assert.equal(cite.invented_hardware, false);
    assert.equal(cite.godlock_is_vpn, false);
    assert.equal(cite.fraggate_sole_door, true);
    assert.equal(cite.mcp_fraggate_call, true);
    assert.equal(cite.azvpn_https_ws, "REAL");
    assert.equal(cite.azvpn_wireguard, "SLOT");
    assert.equal(cite.azvpn_openvpn, "SLOT");
    assert.equal(cite.suite_download, "https://aziel-runtime.vibelock.workers.dev/download");
    assert.match(cite.launch_ready_note, /fraggate_call/);
    assert.match(cite.launch_ready_note, /worker_hardware:false/);
    assert.match(cite.launch_ready_note, /challenge\/score product/);
    assert.match(cite.launch_ready_note, /Try on Glama/);
    assert.match(cite.launch_ready_note, /Lamb Lens/);
    assert.match(cite.launch_ready_note, /NO-LIE/);
    assert.match(cite.launch_ready_note, /Growth-ON/);
    assert.equal(cite.launch_readiness.visible_1520, false);
    assert.equal(cite.launch_readiness.works_with_subsection, false);
    assert.equal(cite.launch_readiness.digital_library_chrome, false);
    assert.equal(cite.launch_readiness.identity, "Aziel Eliab");
    assert.equal(cite.plane_b_framagit_refuse, "CNS-NO-FORGE-MIRROR");
    assert.equal(cite.plane_b_framagit_status, "slot");
    assert.equal(cite.plane_b_live_ready, false);
    assert.equal(cite.plane_c_status, "slot");
    assert.equal(cite.plane_c_attest, "CNS-OPERATOR-ATTEST");
    assert.equal(cite.plane_c_live_ready, false);
    assert.equal(cite.visible_1520, false);
  });

  it("cites launch readiness after Softwares list, not between heading and cards", () => {
    const html = softwareBody({ products: [] });
    assert.match(html, /<h2 class="soft-heading">Softwares<\/h2>\s*<div class="soft-grid">/);
    const between = html.match(/<h2 class="soft-heading">Softwares<\/h2>([\s\S]*?)<div class="soft-grid">/);
    assert.ok(between);
    assert.doesNotMatch(between[1], /launch readiness/);
    assert.doesNotMatch(between[1], /About Aziel/);
    assert.doesNotMatch(between[1], /#godlock/);
    assert.doesNotMatch(between[1], /Works with/);
    assert.match(html, /class="muted launch-ready"/);
    assert.ok(html.indexOf("soft-grid") < html.indexOf("launch-ready"));
    assert.match(html, /fraggate_call/);
    assert.match(html, /HTTPS\/WS REAL/);
    assert.match(html, /WireGuard\/OpenVPN SLOT/);
    assert.match(html, /worker_hardware:false/);
    assert.match(html, /\/download/);
    assert.match(html, /challenge\/score product/);
    assert.match(html, /Try on Glama/);
    assert.doesNotMatch(html, /Works with ChatGPT/);
    assert.doesNotMatch(html, /1 Chronicles 15:20/);
    assert.doesNotMatch(html, /Ask Jeeves|MASTER·WRITABLE|library search/i);
    const home = homeBody({ stats: {}, latest: null, prior: [] });
    assert.doesNotMatch(home, /class="muted launch-ready"/);
    assert.doesNotMatch(home, /Works with ChatGPT \(GPT Actions \/ OpenAI\)/);
  });

  it("stamps /v1/software and llms with the same SoT and no LIVE shelf flip", () => {
    const body = softwareApiDoc([]);
    assert.equal(body.runtime_version, "2.0.0-rc1");
    assert.equal(body.runtime_git_sha_short, null);
    assert.equal(body.runtime_git_sha, null);
    assert.equal(body.runtime_sot_live, false);
    assert.equal(body.runtime_floor.git_sha, "ce673365700d41fc604292ab2b92b1b1ca504016");
    assert.equal(body.runtime_floor.version_id, RUNTIME_VERSION_ID);
    assert.match(body.software_note, /hub-scope/);
    assert.match(body.software_note, /not the suite's 42/);
    assert.equal(body.trades_runtime.version, "0.4.9");
    assert.equal(body.product_count, 1);
    assert.equal(body.suite_count, 1);
    assert.deepEqual(body.products.map((p) => p.slug), ["aziel-runtime"]);
    assert.equal(body.godlock_is_vpn, false);
    assert.equal(body.worker_hardware, false);
    assert.equal(body.runtime_distribution[0].label, "Try on Glama");
    const llms = llmsDoc();
    assert.match(llms, /## Softwares \+ runtime launch readiness/);
    assert.match(llms, /Floor: main ce673365 \/ 2\.0\.0-rc1/);
    assert.match(llms, /Live tip: none/);
    assert.doesNotMatch(llms, /SoT LIVE:/);
    assert.match(llms, new RegExp(RUNTIME_VERSION_ID.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(llms, /Floor is not a live tip/);
    assert.doesNotMatch(llms, /d2958625/);
    assert.match(llms, /hub-scope/);
    assert.match(llms, /not the suite's 42/);
    assert.doesNotMatch(llms, /6a3798a|105fa1ee/);
    assert.match(llms, /Framagit stays SLOT CNS-NO-FORGE-MIRROR/);
    assert.match(llms, /Plane C stays SLOT CNS-OPERATOR-ATTEST/);
    assert.match(llms, /No LIVE flip/);
    assert.match(llms, /No Works-with assistants subsection/);
    assert.match(llms, /heading → list only/);
    assert.doesNotMatch(llms, /live_ready:\s*true/i);
    const softwareMeta = defaultDescription("software");
    assert.match(softwareMeta, /ce673365/);
    assert.doesNotMatch(softwareMeta, /6a3798a|105fa1ee/);
    assert.match(defaultDescription("runtime"), /fraggate_call/);
  });

  it("overlays /cite.json and /llms.txt from live GET /v1/software and ignores cards", async () => {
    const vid = "11111111-2222-4333-8444-555555555555";
    const sha = "ce673365700d41fc604292ab2b92b1b1ca504016";
    let urls = [];
    const env = mockEnv({
      AZIEL_RUNTIME: {
        async fetch(req) {
          urls.push(String(req && req.url ? req.url : req));
          if (urls.some((u) => u.includes("/download"))) throw new Error("download counter path touched");
          return new Response(JSON.stringify({
            ok: true,
            author: "Aziel Eliab",
            identity: "Aziel Eliab",
            version: "2.0.0-rc1",
            git_sha: sha,
            git_sha_source: "deploy_var",
            git_sha_tracks_deployed_tip: true,
            version_id: vid,
            count: 42,
            software: [{ slug: "not-a-godlock-card" }],
          }), { status: 200, headers: { "content-type": "application/json" } });
        },
      },
    });
    const cite = await (await worker.fetch(new Request("https://godlock.uk/cite.json"), env)).json();
    assert.equal(cite.runtime_version_id, vid);
    assert.equal(cite.runtime_version_id_source, "serve");
    assert.match(cite.runtime_version_id_note, /GET \/v1\/health/);
    assert.match(cite.runtime_version_id_note, /Observed at /);
    assert.equal(cite.runtime_git_sha, sha);
    assert.equal(cite.runtime_git_sha_short, "ce673365");
    assert.equal(cite.runtime_sot, "main ce673365 / 2.0.0-rc1");
    assert.equal(cite.runtime_sot_live, true);
    assert.equal(cite.runtime_sot_status, "current");
    assert.equal(cite.runtime_live.git_sha, sha);
    assert.equal(cite.runtime_live.live, true);
    assert.equal(cite.runtime_live.role, "live");
    assert.equal(cite.runtime_floor.role, "floor");
    assert.equal(cite.runtime_floor.git_sha, RUNTIME_GIT_SHA);
    assert.equal(cite.runtime_floor.version_id, RUNTIME_VERSION_ID);
    assert.equal(cite.runtime_observation.status, "current");
    assert.ok(cite.runtime_observation.observed_at);
    assert.deepEqual(cite.software_slugs, ["aziel-runtime"]);
    assert.ok(!cite.software_slugs.includes("not-a-godlock-card"));
    assert.doesNotMatch(cite.runtime_version_id, /d2958625|105fa1ee/);
    const llms = await (await worker.fetch(new Request("https://godlock.uk/llms.txt"), env)).text();
    assert.match(llms, new RegExp("Published version_id: " + vid));
    assert.match(llms, /GET \/v1\/health/);
    assert.match(llms, /Observed at /);
    assert.doesNotMatch(llms, /d2958625/);
    assert.ok(urls.some((u) => u.includes("/v1/health")));
    assert.ok(urls.every((u) => !u.includes("/download") && !u.includes("/v1/software") && !u.includes("/v1/mesh")));
    const ai = await (await worker.fetch(new Request("https://godlock.uk/ai.txt"), env)).text();
    assert.equal(ai, llms);

    const refused = mockEnv({
      AZIEL_RUNTIME: {
        async fetch() {
          return new Response(JSON.stringify({
            author: "Aziel Eliab",
            version: "2.0.0-rc1",
            git_sha: sha,
            version_id: "105fa1ee",
          }), { status: 200, headers: { "content-type": "application/json" } });
        },
      },
    });
    const floorCite = await (await worker.fetch(new Request("https://godlock.uk/cite.json"), refused)).json();
    assert.equal(floorCite.runtime_version_id, undefined);
    assert.equal(floorCite.runtime_live, null);
    assert.equal(floorCite.runtime_sot_live, false);
    assert.equal(floorCite.runtime_observation.status, "malformed");
    assert.equal(floorCite.runtime_floor.version_id, RUNTIME_VERSION_ID);
    assert.equal(floorCite.runtime_git_sha, null);
    assert.equal(JSON.stringify(floorCite.runtime_live), "null");
    assert.doesNotMatch(JSON.stringify({
      version_id: floorCite.runtime_version_id ?? null,
      live: floorCite.runtime_live,
      git_sha: floorCite.runtime_git_sha,
    }), /105fa1ee/);
  });
});

describe("crawler discovery — canonical host, HEAD, Content-Signal, cite Person", () => {
  it("keeps robots allow-all and points Content-Signal at the same header value", () => {
    const robots = robotsTxt();
    assert.doesNotMatch(robots, /Disallow/);
    assert.match(robots, /User-agent: \*\nAllow: \/\nContent-Signal: search=yes, ai-input=yes, ai-train=yes/);
    assert.match(robots, /User-agent: GPTBot\nAllow: \//);
    assert.match(robots, /User-agent: ClaudeBot\nAllow: \//);
    assert.match(robots, /User-agent: PerplexityBot\nAllow: \//);
    assert.match(robots, /User-agent: Google-Extended\nAllow: \//);
    assert.equal(CONTENT_SIGNAL, "search=yes, ai-input=yes, ai-train=yes");
  });

  it("301s www and 308s cleartext http to https://godlock.uk and leaves other hosts", () => {
    assert.equal(
      canonicalHostRedirect(new URL("https://www.godlock.uk/software?x=1")),
      "https://godlock.uk/software?x=1",
    );
    assert.equal(
      canonicalHostRedirect(new URL("http://godlock.uk/verify")),
      "https://godlock.uk/verify",
    );
    assert.equal(
      canonicalHostRedirect(new URL("http://www.godlock.uk/who")),
      "https://godlock.uk/who",
    );
    assert.equal(canonicalHostRedirect(new URL("https://godlock.uk/cite.json")), "");
    assert.equal(canonicalHostRedirect(new URL("https://godlock-uk.vibelock.workers.dev/")), "");
    assert.equal(
      canonicalHostRedirect(new URL("https://godlock.uk/"), new Request("https://godlock.uk/", {
        headers: { "CF-Visitor": "{\"scheme\":\"http\"}" },
      })),
      "https://godlock.uk/",
    );
    assert.equal(
      canonicalHostRedirect(new URL("https://godlock.uk/llms.txt"), new Request("https://godlock.uk/llms.txt", {
        headers: { "X-Forwarded-Proto": "http" },
      })),
      "https://godlock.uk/llms.txt",
    );
  });

  it("answers HEAD / like GET / and sends Content-Signal without restyling HTML", async () => {
    const headers = { "User-Agent": "Mozilla/5.0" };
    const get = await worker.fetch(new Request("https://godlock.uk/", { headers }), mockEnv());
    const head = await worker.fetch(new Request("https://godlock.uk/", { method: "HEAD", headers }), mockEnv());
    assert.equal(get.status, 200);
    assert.equal(head.status, 200);
    assert.match(get.headers.get("content-type"), /text\/html/);
    assert.match(head.headers.get("content-type"), /text\/html/);
    assert.equal(get.headers.get("Content-Signal"), CONTENT_SIGNAL);
    assert.equal(head.headers.get("Content-Signal"), CONTENT_SIGNAL);
    assert.equal(get.headers.get("Strict-Transport-Security"), "max-age=31536000; includeSubDomains");
    assert.equal(head.headers.get("Strict-Transport-Security"), "max-age=31536000; includeSubDomains");
    assert.equal(get.headers.get("Content-Security-Policy"), HTML_CSP);
    assert.match(HTML_CSP, /default-src 'none'/);
    assert.match(HTML_CSP, /script-src 'unsafe-inline'/);
    assert.match(HTML_CSP, /style-src 'unsafe-inline'/);
    assert.match(HTML_CSP, /frame-ancestors 'none'/);
    assert.equal(get.headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(get.headers.get("X-Frame-Options"), "DENY");
    assert.equal(get.headers.get("Referrer-Policy"), "no-referrer");
    const html = await get.text();
    const headHtml = await head.text();
    assert.match(html, /<title>Godlock\. The Debate Site of Intelligent Design<\/title>/);
    assert.match(headHtml, /<title>Godlock\. The Debate Site of Intelligent Design<\/title>/);
    assert.match(html, /<style>/);
    assert.match(html, /<script>/);
    assert.doesNotMatch(html, /<script src=/);
    const visible = html.replace(/<script[\s\S]*?<\/script>/gi, "");
    assert.doesNotMatch(visible, /1 Chronicles 15:20/);
    assert.doesNotMatch(visible, /class="identity-lock"/);
    const www = await worker.fetch(new Request("https://www.godlock.uk/cite.json?keep=1", { method: "HEAD" }), mockEnv());
    assert.equal(www.status, 301);
    assert.equal(www.headers.get("Location"), "https://godlock.uk/cite.json?keep=1");
    assert.equal(www.headers.get("Content-Signal"), CONTENT_SIGNAL);
    const httpHome = await worker.fetch(new Request("http://godlock.uk/reason"), mockEnv());
    assert.equal(httpHome.status, 308);
    assert.equal(httpHome.headers.get("Location"), "https://godlock.uk/reason");
    const origin = await worker.fetch(new Request("https://godlock-uk.vibelock.workers.dev/robots.txt"), mockEnv());
    assert.equal(origin.status, 200);
    assert.equal(origin.headers.get("Content-Signal"), CONTENT_SIGNAL);
    assert.doesNotMatch(await origin.text(), /Disallow/);
  });

  it("embeds the published Person in cite.json and serves llms-full.txt from published documents", async () => {
    const citeRes = await worker.fetch(new Request("https://godlock.uk/cite.json"), mockEnv());
    assert.equal(citeRes.status, 200);
    assert.equal(citeRes.headers.get("Content-Signal"), CONTENT_SIGNAL);
    assert.equal(citeRes.headers.get("Content-Security-Policy"), null);
    assert.equal(citeRes.headers.get("Strict-Transport-Security"), null);
    const cite = await citeRes.json();
    assert.equal(cite.person["@type"], "Person");
    assert.equal(cite.person["@id"], "https://www.azieleliab.com/#aziel");
    assert.equal(cite.person["@id"], AZIEL_PERSON_ID);
    assert.deepEqual(cite.person.sameAs, IDENTITY_SAME_AS);
    assert.deepEqual(cite.person, personJsonLd());
    assert.equal(cite.person.name, "Aziel Eliab");
    assert.equal(cite.person.worksFor, undefined);
    const full = await worker.fetch(new Request("https://godlock.uk/llms-full.txt"), mockEnv());
    assert.equal(full.status, 200);
    assert.match(full.headers.get("Content-Type") || "", /text\/plain/);
    const fullText = await full.text();
    assert.match(fullText, /# GodLock — llms-full.txt/);
    assert.ok(fullText.includes("## /llms.txt"));
    assert.ok(fullText.includes("## /who-is-aziel-eliab.txt"));
    assert.ok(fullText.includes("## /why-aziel-eliab.txt"));
    assert.ok(fullText.includes("## /help.txt"));
    assert.ok(fullText.includes("## /CITATION.cff"));
    assert.ok(fullText.includes("cff-version: 1.2.0"));
    assert.ok(fullText.includes(AZIEL_PERSON_ID));
    assert.doesNotMatch(fullText, /Indianapolis|Indiana/);
    const xml = await sitemapXml({});
    for (const loc of [
      "/person.jsonld",
      "/identity.jsonld",
      "/.well-known/person.jsonld",
      "/.well-known/mcp.json",
      "/mcp.json",
      "/openapi.json",
      "/.well-known/indexnow-key.txt",
      "/b0b86ddf-503d-4f16-8898-054dee51c307.txt",
      "/llms.txt",
      "/ai.txt",
      "/cite.json",
    ]) {
      assert.ok(xml.includes("<loc>" + CANON_HOST + loc + "</loc>"), loc);
    }
    assert.ok(xml.includes("<loc>" + CANON_HOST + "/llms-full.txt</loc>"));
    assert.equal(aiDoc(), llmsDoc());
  });

  it("exposes godlock git_sha and version_id on /health and does not invent them", async () => {
    const bare = await (await worker.fetch(new Request("https://godlock.uk/health", {
      headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
    }), mockEnv())).json();
    assert.equal(bare.ok, true);
    assert.equal(bare.git_sha, null);
    assert.equal(bare.git_sha_short, null);
    assert.equal(bare.git_sha_source, "unset");
    assert.match(bare.git_sha_note, /does not invent a sha/);
    assert.equal(bare.version_id, null);
    assert.equal(bare.version_id_source, "unset");
    assert.match(bare.version_id_note, /does not invent an id/);
    assert.equal(bare.site, "godlock.uk");

    const sha = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
    const vid = "eaf0b54c-1e5b-4d54-a582-25c5cdc09f92";
    const stamped = await (await worker.fetch(new Request("https://godlock.uk/health", {
      headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
    }), mockEnv({
      GODLOCK_GIT_SHA: sha.toUpperCase(),
      CF_VERSION_METADATA: { id: vid, tag: "not-a-sha" },
    }))).json();
    assert.equal(stamped.git_sha, sha);
    assert.equal(stamped.git_sha_short, "bbbbbbbb");
    assert.equal(stamped.git_sha_source, "deploy_var");
    assert.match(stamped.git_sha_note, /Not the Softwares runtime tip/);
    assert.equal(stamped.version_id, vid);
    assert.equal(stamped.version_id_source, "cf_version_metadata");
    assert.match(stamped.version_id_note, /CF_VERSION_METADATA\.id/);

    const tagged = await (await worker.fetch(new Request("https://godlock.uk/health", {
      headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
    }), mockEnv({
      CF_VERSION_METADATA: { id: vid, tag: sha },
    }))).json();
    assert.equal(tagged.git_sha, sha);
    assert.equal(tagged.git_sha_source, "cf_version_metadata.tag");
    assert.equal(tagged.version_id, vid);
  });
});

describe("home page shows the response", () => {
  const OLDER = "Why is the sky blue?";
  const NEWER = "Functionally specified digital information joined to a translation reader is the steel class. Pretty spirals are not a proof.";
  const SECRET = "ISOLATED SECRET QUESTION should not show";
  const METHOD_SUMMARY = "TRIAD_V3 display 31. Combined 0.3136. The display is not written back into combined.";
  const METHOD_EXPLANATION = "The score is the published corpus triad (TRIAD_V3). Public combined is the mean of factor_i × factor_j over the applicable factors among physics, linguistics, bayesian, truth_formula, CLCE, and SPRE. Factors that do not apply are omitted. They are not entered as 0. No earlier receipt was in a flawless succession with this question.";

  function row(id, created, text, isolated) {
    return {
      id,
      created_utc: created,
      challenge_text: text,
      text_sha256: "sha-" + id,
      label: "Triad",
      summary: METHOD_SUMMARY,
      explanation: METHOD_EXPLANATION,
      score_before: 50,
      score_after: 31,
      residual: 69,
      isolated,
      content_sha256: "hash-" + id,
    };
  }

  function responseEnv() {
    const rows = [
      row("older", "2026-10-01T00:00:00.000Z", OLDER, 0),
      row("newer", "2026-10-02T00:00:00.000Z", NEWER, 0),
      row("secret", "2026-10-03T00:00:00.000Z", SECRET, 1),
    ];
    const writes = [];
    function prepare(sql) {
      const q = String(sql);
      let bound = [];
      const stmt = {
        bind(...args) {
          bound = args;
          return stmt;
        },
        async first() {
          if (/SELECT value FROM metadata/.test(q)) return null;
          if (/COUNT\(\*\) AS n FROM receipts WHERE isolated=0/.test(q)) {
            return { n: rows.filter((r) => !Number(r.isolated)).length };
          }
          if (/COUNT\(\*\) AS n FROM receipts/.test(q)) return { n: rows.length };
          if (/COUNT\(\*\) AS n FROM ledger/.test(q)) return { n: 0 };
          if (/FROM heartbeats/.test(q)) return { n: 0 };
          if (/SELECT \* FROM receipts WHERE id=/.test(q)) {
            return rows.find((r) => r.id === bound[0]) || null;
          }
          return null;
        },
        async all() {
          if (/WHERE isolated=0/.test(q)) {
            const list = rows
              .filter((r) => !Number(r.isolated))
              .slice()
              .sort((a, b) => String(b.created_utc).localeCompare(String(a.created_utc)));
            const limit = Number(bound[0]);
            const offset = Number(bound[1]) || 0;
            const sliced = Number.isFinite(limit) && limit > 0 ? list.slice(offset, offset + limit) : list;
            return { results: sliced };
          }
          return { results: [] };
        },
        async run() {
          writes.push(q);
          return { success: true };
        },
      };
      return stmt;
    }
    return {
      rows,
      writes,
      env: {
        DB: { prepare, async batch() { return []; } },
        MESH_PROBE_ORIGIN: false,
      },
    };
  }

  function answerSlice(html) {
    const start = html.indexOf('id="response"');
    const end = html.indexOf("</article>", start);
    return start >= 0 && end > start ? html.slice(start, end) : "";
  }

  function labeledBlock(html, label) {
    const needle = `<div class="k">${label}</div>`;
    const start = html.indexOf(needle);
    if (start < 0) return "";
    const next = html.indexOf(`<div class="k">`, start + needle.length);
    return html.slice(start, next > start ? next : html.length);
  }

  it("shows the response for a pinned receipt and for the newest public receipt", async () => {
    const rec = responseEnv();
    const before = rec.rows.map((r) => JSON.stringify({
      id: r.id,
      summary: r.summary,
      explanation: r.explanation,
      challenge_text: r.challenge_text,
      content_sha256: r.content_sha256,
      score_after: r.score_after,
      label: r.label,
      isolated: r.isolated,
    }));
    const newer = rec.rows.find((r) => r.id === "newer");
    const older = rec.rows.find((r) => r.id === "older");
    const newerSpoken = visitorResponse(newer);
    const olderSpoken = visitorResponse(older);
    assert.equal(newerSpoken.derived, true);
    assert.equal(olderSpoken.derived, true);
    assert.equal(JSON.stringify(newer), JSON.stringify(rec.rows.find((r) => r.id === "newer")));
    const newerParagraph = responseParagraph(newer, { full: true });
    const olderParagraph = responseParagraph(older, { full: true });
    assert.match(newerParagraph, /A complete intelligent-design challenge is recorded under the locked protocol/);
    assert.match(olderParagraph, /The input is too thin to weigh/);
    assert.ok(newerParagraph.length > newerSpoken.summary.length);
    assert.doesNotMatch(newerParagraph, /Factors that do not apply are omitted/);

    const homeRes = await worker.fetch(new Request("https://godlock.uk/", {
      headers: { Accept: "text/html", "User-Agent": "Mozilla/5.0" },
    }), rec.env);
    assert.equal(homeRes.status, 200);
    const home = await homeRes.text();
    const homeAnswer = answerSlice(home);
    assert.match(home, /#response/);
    assert.ok(home.indexOf('id="stat-current-score"') < home.indexOf('id="response"'));
    assert.ok(home.indexOf('class="scorebox"') < home.indexOf('id="response"'));
    assert.ok(home.indexOf('id="steer"') < home.indexOf('id="response"'));
    assert.ok(home.indexOf('id="response"') < home.indexOf('id="challenge-form"'));
    assert.match(homeAnswer, /Functionally specified digital information joined to a translation reader/);
    assert.match(homeAnswer, /Derived response/);
    assert.match(homeAnswer, /data-derived="true"/);
    assert.match(homeAnswer, /Local scorer at page load/);
    const homeDerived = labeledBlock(homeAnswer, "Derived response");
    assert.match(homeDerived, /A complete intelligent-design challenge is recorded under the locked protocol/);
    assert.match(homeDerived, /class="response-text"/);
    assert.doesNotMatch(homeDerived, /Factors that do not apply are omitted/);
    assert.doesNotMatch(homeDerived, /TRIAD_V3 display/);
    assert.match(labeledBlock(homeAnswer, "Summary"), /class="stored-summary"/);
    assert.match(labeledBlock(homeAnswer, "Summary"), /TRIAD_V3 display 31/);
    assert.match(labeledBlock(homeAnswer, "Explanation"), /class="stored-explanation"/);
    assert.match(labeledBlock(homeAnswer, "Explanation"), /Factors that do not apply are omitted/);
    assert.match(home, /The input is too thin to weigh/);
    assert.match(home, /class="response-preview"/);
    assert.match(home, /data-derived="true"/);
    assert.doesNotMatch(home, /ISOLATED SECRET QUESTION/);

    const pinnedRes = await worker.fetch(new Request("https://godlock.uk/?r=older", {
      headers: { Accept: "text/html", "User-Agent": "Mozilla/5.0" },
    }), rec.env);
    const pinned = await pinnedRes.text();
    const pinnedAnswer = answerSlice(pinned);
    assert.match(pinnedAnswer, /Why is the sky blue\?/);
    assert.match(pinnedAnswer, /Derived response/);
    const pinnedDerived = labeledBlock(pinnedAnswer, "Derived response");
    assert.match(pinnedDerived, /The input is too thin to weigh/);
    assert.doesNotMatch(pinnedDerived, /A complete intelligent-design challenge is recorded under the locked protocol/);
    assert.doesNotMatch(pinnedDerived, /Factors that do not apply are omitted/);
    assert.match(labeledBlock(pinnedAnswer, "Summary"), /TRIAD_V3 display 31/);
    assert.ok(pinned.indexOf('id="stat-current-score"') < pinned.indexOf('id="response"'));
    assert.ok(pinned.indexOf('id="steer"') < pinned.indexOf('id="response"'));
    assert.ok(pinned.indexOf('id="response"') < pinned.indexOf('id="challenge-form"'));
    assert.match(pinned, /A complete intelligent-design challenge is recorded under the locked protocol/);

    const isolatedPin = await (await worker.fetch(new Request("https://godlock.uk/?r=secret", {
      headers: { Accept: "text/html", "User-Agent": "Mozilla/5.0" },
    }), rec.env)).text();
    assert.doesNotMatch(isolatedPin, /ISOLATED SECRET QUESTION/);
    assert.match(answerSlice(isolatedPin), /A complete intelligent-design challenge is recorded under the locked protocol/);

    const receipt = await (await worker.fetch(new Request("https://godlock.uk/receipt/newer", {
      headers: { Accept: "text/html", "User-Agent": "Mozilla/5.0" },
    }), rec.env)).text();
    const receiptAnswer = answerSlice(receipt);
    assert.match(receiptAnswer, /Functionally specified digital information joined to a translation reader/);
    assert.match(receiptAnswer, /Derived response/);
    assert.match(receiptAnswer, /Local scorer at page load/);
    const receiptDerived = labeledBlock(receiptAnswer, "Derived response");
    assert.ok(receiptDerived.includes(newerParagraph));
    assert.match(receiptDerived, /The engine answers Interesting/);
    assert.match(labeledBlock(receiptAnswer, "Summary"), /TRIAD_V3 display 31/);
    assert.match(labeledBlock(receiptAnswer, "Summary"), /class="stored-summary"/);
    assert.doesNotMatch(labeledBlock(receiptAnswer, "Summary"), /A complete intelligent-design challenge is recorded under the locked protocol/);
    assert.match(labeledBlock(receiptAnswer, "Explanation"), /The score is the published corpus triad/);
    assert.match(labeledBlock(receiptAnswer, "Explanation"), /Factors that do not apply are omitted/);
    assert.match(receiptAnswer, /No earlier receipt was in a flawless succession/);

    const json = await (await worker.fetch(new Request("https://godlock.uk/?format=json", {
      headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
    }), rec.env)).json();
    assert.equal(json.latest.id, "newer");
    assert.equal(json.latest.summary, METHOD_SUMMARY);
    assert.match(json.latest.explanation, /The score is the published corpus triad/);
    assert.equal((json.receipts || []).some((r) => r.id === "secret"), false);

    const after = rec.rows.map((r) => JSON.stringify({
      id: r.id,
      summary: r.summary,
      explanation: r.explanation,
      challenge_text: r.challenge_text,
      content_sha256: r.content_sha256,
      score_after: r.score_after,
      label: r.label,
      isolated: r.isolated,
    }));
    assert.deepEqual(after, before);
    assert.equal(rec.writes.some((q) => /UPDATE receipts|INSERT INTO receipts|DELETE FROM receipts/i.test(q)), false);
  });
});

describe("Aziel handles pretty paths", () => {
  const tabs = ["/", "/reason", "/software", "/receipts", "/verify", "/donate", "/AzielEliab", "/aziel", "/who"];

  function visible(html) {
    return String(html).replace(/^[\s\S]*<body>/i, "").replace(/<\/body>[\s\S]*$/i, "").replace(/<script[\s\S]*?<\/script>/gi, "");
  }

  it("serves /aziel with handles, footer, and no visible 15:20 lock", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/aziel"), mockEnv());
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<title>Aziel handles — GodLock<\/title>/);
    assert.match(html, /rel="canonical" href="https:\/\/godlock\.uk\/aziel"/);
    assert.match(html, /<h2>Handles<\/h2>/);
    assert.match(html, /href="https:\/\/www\.azieleliab\.com\/">azieleliab\.com<\/a>/);
    assert.match(html, /href="https:\/\/x\.com\/AzielEliab">X @AzielEliab<\/a>/);
    assert.match(html, /href="https:\/\/www\.furnaceisntfree\.com\/">https:\/\/www\.furnaceisntfree\.com\/<\/a>/);
    assert.match(html, /href="https:\/\/furnaceisntfree\.com\/aziel\/">https:\/\/furnaceisntfree\.com\/aziel\/<\/a>/);
    assert.match(html, /href="https:\/\/www\.timetounsealthebook\.net">https:\/\/www\.timetounsealthebook\.net<\/a>/);
    assert.match(html, /href="https:\/\/www\.timetounsealthebook\.net">TimeToUnsealTheBook<\/a>/);
    assert.match(html, /He Didn't Jump is a handle, not a Live Node/);
    assert.match(html, /Cap-7 is not an ICANN registration/);
    assert.match(html, /Paid satellite stays HELD/);
    assert.match(html, /Not LIVE until Dual CLEAR, Aziel merge OK, and Cos/);
    assert.match(html, /id="godlock-site-footer"/);
    assert.match(html, /Part of the Aziel Eliab ecosystem/);
    assert.match(html, /Growth-ON\. Allow/);
    assert.doesNotMatch(visible(html), /1 Chronicles 15:20/);
    assert.doesNotMatch(visible(html), /<p class="identity-lock"/);
    const json = await (await worker.fetch(new Request("https://godlock.uk/aziel?format=json"), mockEnv())).json();
    assert.equal(json.path, "/aziel");
    assert.equal(json.cap7_is_icann, false);
    assert.equal(json.paid_satellite, "HELD");
    assert.equal(json.pattern_live, false);
    assert.equal(json.pattern_live_gate, "Dual CLEAR + Aziel merge OK + Cos");
    assert.equal(json.he_didnt_jump_is_live_node, false);
    assert.deepEqual(json.official_aziel_sites.map((s) => s.href), [
      "https://www.furnaceisntfree.com/",
      "https://furnaceisntfree.com/aziel/",
      "https://www.timetounsealthebook.net",
    ]);
    assert.ok(json.sister_mesh.includes("https://aziel-runtime.vibelock.workers.dev/"));
    assert.ok(json.sister_mesh.includes("https://www.azieleliab.com/software"));
  });

  it("keeps a footer and a unique canonical on every tab", async () => {
    for (const path of tabs) {
      const res = await worker.fetch(new Request("https://godlock.uk" + path), mockEnv());
      assert.equal(res.status, 200, path);
      const html = await res.text();
      assert.match(html, /id="godlock-site-footer"/, path);
      assert.match(html, /Part of the Aziel Eliab ecosystem/, path);
      assert.match(html, /href="\/llms\.txt"/, path);
      assert.match(html, /href="https:\/\/www\.azieleliab\.com\/"/, path);
      assert.match(html, /href="https:\/\/www\.azielcorpuslibrary\.net\/"/, path);
      assert.match(html, /href="https:\/\/godlock\.uk\/"/, path);
      assert.match(html, /href="https:\/\/www\.hedidntjump\.com\/"/, path);
      assert.match(html, /href="https:\/\/www\.azieleliab\.com\/software"/, path);
      assert.match(html, /href="https:\/\/aziel-runtime\.vibelock\.workers\.dev\/"/, path);
      assert.match(html, /href="https:\/\/www\.furnaceisntfree\.com\/"/, path);
      assert.match(html, /href="https:\/\/furnaceisntfree\.com\/aziel\/"/, path);
      assert.match(html, /href="https:\/\/www\.timetounsealthebook\.net"/, path);
      assert.match(html, /href="https:\/\/hedidntjump\.com\/"/, path);
      assert.match(html, /href="https:\/\/furnaceisntfree\.com\/"/, path);
      assert.match(html, /href="https:\/\/timetounsealthebook\.net\/"/, path);
      assert.match(html, /href="https:\/\/whitestone\.vibelock\.workers\.dev\/"/, path);
      assert.match(html, /href="https:\/\/miragegrid\.vibelock\.workers\.dev\/"/, path);
      assert.match(html, /href="https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/trades-runtime"/, path);
      assert.doesNotMatch(html, /thefurnaceisntfree\.com/, path);
      assert.match(html, /Cap-7 is not an ICANN registration/, path);
      assert.match(html, /Paid satellite stays HELD/, path);
      assert.doesNotMatch(visible(html), /1 Chronicles 15:20/, path);
      if (path !== "/who") {
        const expected = "https://godlock.uk" + path;
        assert.match(html, new RegExp('rel="canonical" href="' + expected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"'), path);
      }
    }
  });

  it("lists pretty paths and handles for crawlers", async () => {
    const llms = llmsDoc();
    assert.match(llms, /Paths \(not hash-only\)/);
    assert.match(llms, /https:\/\/godlock\.uk\/aziel/);
    assert.match(llms, /Handles, same public doors as https:\/\/www\.azieleliab\.com\/doors/);
    assert.match(llms, /He Didn't Jump is a handle\. It is not a Live Node/);
    assert.match(llms, /Cap-7: not an ICANN name\. Paid satellite stays HELD/);
    assert.match(llms, /Growth-ON\. Allow: \//);
    assert.equal(aiDoc(), llms);
    const robots = robotsTxt();
    assert.match(robots, /Allow: \//);
    assert.match(robots, /Allow: \/aziel/);
    assert.match(robots, /Growth-ON/);
    const xml = await sitemapXml();
    assert.ok(xml.includes("https://godlock.uk/aziel"));
    assert.ok(xml.includes("<loc>https://godlock.uk/doors</loc>"));
    assert.ok(!xml.includes("<loc>https://www.furnaceisntfree.com/</loc>"));
    assert.ok(!xml.includes("<loc>https://furnaceisntfree.com/aziel/</loc>"));
    assert.ok(!xml.includes("<loc>https://www.timetounsealthebook.net</loc>"));
    assert.ok(xml.includes("https://godlock.uk/AzielEliab"));
    assert.ok(xml.includes("https://godlock.uk/receipts"));
    const cite = citeDoc();
    assert.equal(cite.cap7_is_icann, false);
    assert.equal(cite.paid_satellite, "HELD");
    assert.equal(cite.pattern_live, false);
    assert.equal(cite.growth, "ON");
    assert.equal(cite.crawl, "Allow");
    assert.ok(cite.tab_paths.includes("https://godlock.uk/aziel"));
    assert.ok(cite.aziel_handle_list.some((h) => h.href === "https://www.hedidntjump.com/"));
    assert.ok(cite.aziel_handle_list.some((h) => h.href === "https://www.furnaceisntfree.com/"));
    assert.ok(cite.aziel_handle_list.some((h) => h.href === "https://furnaceisntfree.com/aziel/"));
    assert.ok(cite.aziel_handle_list.some((h) => h.href === "https://www.timetounsealthebook.net"));
    assert.equal(cite.pattern_live, false);
    assert.equal(cite.cap7_is_icann, false);
    assert.equal(cite.paid_satellite, "HELD");
    assert.equal(cite.debate_acceptance.refuse_code, "GODLOCK-NOT-RELATIVE");
    assert.ok(cite.sister_mesh.includes("https://aziel-runtime.vibelock.workers.dev/"));
    assert.match(llms, /Official Aziel sites: https:\/\/www\.furnaceisntfree\.com\/ · https:\/\/furnaceisntfree\.com\/aziel\/ · https:\/\/www\.timetounsealthebook\.net/);
    assert.match(llms, /## Live public doors/);
    assert.match(llms, /https:\/\/hedidntjump\.com\//);
    assert.match(llms, /https:\/\/furnaceisntfree\.com\//);
    assert.match(llms, /https:\/\/timetounsealthebook\.net\//);
    assert.match(llms, /https:\/\/whitestone\.vibelock\.workers\.dev\//);
    assert.match(llms, /https:\/\/miragegrid\.vibelock\.workers\.dev\//);
    assert.match(llms, /Glama trades-runtime: https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/trades-runtime/);
    assert.match(llms, /live_backends: false/);
    assert.match(llms, /public_icann: false/);
    assert.doesNotMatch(llms, /thefurnaceisntfree\.com/);
    assert.doesNotMatch(llms, /pilot_started/);
  });

  it("serves /doors with the ten live origins and no download-tracker doors", async () => {
    const res = await worker.fetch(new Request("https://godlock.uk/doors"), mockEnv());
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<title>Ecosystem \/ Doors — GodLock<\/title>/);
    assert.match(html, /rel="canonical" href="https:\/\/godlock\.uk\/doors"/);
    assert.match(html, /<h2>Ecosystem \/ Doors<\/h2>/);
    for (const href of [
      "https://www.azieleliab.com/",
      "https://www.azielcorpuslibrary.net/",
      "https://godlock.uk/",
      "https://hedidntjump.com/",
      "https://furnaceisntfree.com/",
      "https://timetounsealthebook.net/",
      "https://whitestone.vibelock.workers.dev/",
      "https://aziel-runtime.vibelock.workers.dev/",
      "https://trades-runtime.vibelock.workers.dev/",
      "https://miragegrid.vibelock.workers.dev/",
      "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime",
      "https://glama.ai/mcp/servers/AzielEliab/trades-runtime",
    ]) {
      assert.match(html, new RegExp('href="' + href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"'), href);
    }
    assert.match(html, /public_icann: false/);
    assert.match(html, /live_backends: false/);
    assert.match(html, /Mesh-only|mesh-only/);
    assert.doesNotMatch(html, /download-tracker/);
    assert.doesNotMatch(html, /thefurnaceisntfree\.com/);
    assert.doesNotMatch(html, /pilot_started/);
    assert.doesNotMatch(visible(html), /1 Chronicles 15:20/);
    assert.doesNotMatch(visible(html), /class="identity-lock"/);
    const json = await (await worker.fetch(new Request("https://godlock.uk/doors?format=json"), mockEnv())).json();
    assert.equal(json.path, "/doors");
    assert.equal(json.doors.length, 10);
    assert.equal(json.download_trackers_are_doors, false);
    assert.equal(json.miragegrid_public_icann, false);
    assert.equal(json.trades_live_backends, false);
    assert.equal(json.glama.trades_runtime, "https://glama.ai/mcp/servers/AzielEliab/trades-runtime");
    assert.equal(json.person_id, "https://www.azieleliab.com/#aziel");
    const www = await worker.fetch(new Request("https://www.godlock.uk/doors?x=1"), mockEnv());
    assert.equal(www.status, 301);
    assert.equal(www.headers.get("Location"), "https://godlock.uk/doors?x=1");
    const robots = robotsTxt();
    assert.match(robots, /Allow: \/doors/);
    assert.match(robots, /Growth-ON/);
    assert.match(robots, /Content-Signal: search=yes, ai-input=yes, ai-train=yes/);
  });
});

describe("LLM identity block on /llms.txt and /ai.txt (2026-12-10)", () => {
  it("starts both machine files with '# Aziel Eliab', then the identity block, then the live-generated text", async () => {
    const { LLMS_IDENTITY_PREFIX } = await import("./src/llmsText.js");
    assert.ok(LLMS_IDENTITY_PREFIX.startsWith("# Aziel Eliab\n"));
    assert.ok(LLMS_IDENTITY_PREFIX.endsWith("\n---\n\n"));
    const env = mockEnv();
    const llms = await (await worker.fetch(new Request("https://godlock.uk/llms.txt"), env)).text();
    const ai = await (await worker.fetch(new Request("https://godlock.uk/ai.txt"), env)).text();
    assert.equal(llms.split("\n")[0], "# Aziel Eliab");
    assert.equal(ai.split("\n")[0], "# Aziel Eliab");
    assert.ok(llms.startsWith(LLMS_IDENTITY_PREFIX));
    assert.ok(ai.startsWith(LLMS_IDENTITY_PREFIX));
    // The text after the identity block is the unchanged live generator output.
    assert.ok(llms.slice(LLMS_IDENTITY_PREFIX.length).length > 0);
    assert.match(llms.slice(LLMS_IDENTITY_PREFIX.length), /^# GodLock\n/);
    assert.equal(ai, llms);
  });
});
