/**
 * Machine shelves for citation, full LLM text, and TDM reservation.
 * Bodies are generated from published cite / help / identity documents.
 * No new claims. Author: Aziel Eliab.
 */
import { CITATION_CFF } from "./citationCff.js";
import { helpDoc } from "./help.js";
import {
  AUTHOR,
  AZIEL_PERSON_ID,
  CANON_HOST,
  HOW_TO_CITE,
  PUBLIC_ALLOW,
  SITE,
  whoIsAzielEliabTxt,
  whyAzielEliabTxt,
} from "./seo.js";

export { CITATION_CFF };

export const TDMREP_PATH = "/.well-known/tdmrep.json";
export const TDMREP_TYPE = "application/tdmrep+json";
/** No reservation. Same policy as Content-Signal ai-train=yes. */
export const TDMREP_BODY = "[{\"location\":\"/\",\"tdm-reservation\":0}]";

export const CITE_BIB_PATH = "/cite.bib";
export const CITE_CSL_PATH = "/cite.csl.json";
export const LLMS_FULL_PATH = "/llms-full.txt";
export const CITATION_CFF_PATH = "/CITATION.cff";

function bibEscape(value) {
  return String(value == null ? "" : value).replace(/[{}\\]/g, "");
}

/** Fields taken from the published how-to-cite sentence and cite license. */
export function publishedCitation(doc) {
  const how = String((doc && doc.how_to_cite) || HOW_TO_CITE);
  const author = ((how.match(/^([^.(]+)\./) || [])[1] || "").trim();
  const year = ((how.match(/\((\d{4})\)/) || [])[1] || "");
  const title = ((how.match(/\)\.\s+(.+?)\s+\[/) || [])[1] || (doc && doc.title) || SITE).trim();
  const url = ((how.match(/https:\/\/\S+/) || [])[0] || (doc && doc.site) || (CANON_HOST + "/")).replace(/[.)]+$/, "");
  const parts = author.split(",").map((s) => s.trim()).filter(Boolean);
  return {
    how,
    author,
    family: parts[0] || "",
    given: parts.slice(1).join(" ") || "",
    literal: (doc && doc.author) || AUTHOR,
    year,
    title,
    url,
    license: (doc && doc.license) || "Apache-2.0",
    person: (doc && (doc.author_id || doc.person_id)) || AZIEL_PERSON_ID,
  };
}

export function citeKey(cite) {
  const family = (cite.family || "Eliab").replace(/[^A-Za-z0-9]/g, "") || "Eliab";
  const year = cite.year || "";
  const title = (cite.title || SITE).replace(/[^A-Za-z0-9]/g, "") || "GodLock";
  return family + year + title;
}

export function citeBib(doc) {
  const cite = publishedCitation(doc);
  const key = citeKey(cite);
  const note = "Person @id " + cite.person + ". Do not invent a DOI.";
  const lines = [
    "@software{" + key + ",",
    "  author = {" + bibEscape(cite.author) + "},",
    "  title = {" + bibEscape(cite.title) + "},",
  ];
  if (cite.year) lines.push("  year = {" + bibEscape(cite.year) + "},");
  lines.push("  url = {" + bibEscape(cite.url) + "},");
  lines.push("  license = {" + bibEscape(cite.license) + "},");
  lines.push("  note = {" + bibEscape(note) + "}");
  lines.push("}");
  lines.push("");
  return lines.join("\n");
}

export function citeCsl(doc) {
  const cite = publishedCitation(doc);
  const item = {
    id: citeKey(cite),
    type: "software",
    title: cite.title,
    author: cite.family
      ? [{ family: cite.family, given: cite.given }]
      : [{ literal: cite.literal }],
    URL: cite.url,
    publisher: cite.literal,
    rights: cite.license,
    note: "Person @id " + cite.person + ". Do not invent a DOI.",
  };
  if (cite.year) item.issued = { "date-parts": [[Number(cite.year)]] };
  return [item];
}

export function llmsFullTxt(llmsBody) {
  const routes = PUBLIC_ALLOW.map((p) => "- GET " + CANON_HOST + (p === "/" ? "/" : p)).join("\n");
  const blocks = [
    "# GodLock — llms-full.txt",
    "",
    "This file concatenates published machine documents already served on " + CANON_HOST + ". It adds no claims. Short brief: " + CANON_HOST + "/llms.txt",
    "",
    "## /llms.txt",
    "",
    String(llmsBody || "").replace(/\s+$/, ""),
    "",
    "## /who-is-aziel-eliab.txt",
    "",
    whoIsAzielEliabTxt().replace(/\s+$/, ""),
    "",
    "## /why-aziel-eliab.txt",
    "",
    whyAzielEliabTxt().replace(/\s+$/, ""),
    "",
    "## /help.txt",
    "",
    helpDoc().replace(/\s+$/, ""),
    "",
    "## /CITATION.cff",
    "",
    CITATION_CFF.replace(/\s+$/, ""),
    "",
    "## Published routes",
    "",
    routes,
    "",
  ];
  return blocks.join("\n");
}
