#!/usr/bin/env node
/**
 * Sanātana Cosmos — graph validator (see data/SCHEMA.md §10).
 *
 *   node tools/validate.mjs
 *
 * Exit code 0 if there are no ERRORS (warnings are allowed). Non-zero on any error.
 * No dependencies — plain Node 18+ ESM.
 */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA = resolve(__dirname, "..", "data");
const NODES_DIR = join(DATA, "nodes");
const EDGES_DIR = join(DATA, "edges");

const NODE_TYPES = new Set(["deity", "avatar", "character", "figure", "text", "story", "place", "loka", "yuga"]);
const DOMAINS = new Set(["vishnu", "shiva", "devi", "brahma", "cosmos", "time", "library", "epic", "ramayana", "beings", "saints"]); // as in engine/js/cosmos.js
const TRADITIONS = new Set(["vaishnava", "shaiva", "shakta", "advaita", "smarta", "pan-hindu"]);
const TAGS = new Set(["puranic", "folk", "regional"]);
const RELATIONS = new Set([
  "avatar_of", "incarnation_of", "emanates_from", "consort_of", "child_of",
  "appears_in", "narrated_in", "rebirth_of", "curse_consequence", "boon",
  "slays", "slain_by", "devotee_of", "enemy_of",
  "abode_of", "part_of", "followed_by", "set_in", "disciple_of", "comments_on", "critiques", "identified_with", "presided_by", "born_under",
  "sibling_of", "serves", "companion_of", "descendant_of", "linked_with",
]);

const errors = [];
const warnings = [];
const verifyList = [];

function err(m) { errors.push(m); }
function warn(m) { warnings.push(m); }

function loadJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    err(`Cannot parse ${path}: ${e.message}`);
    return null;
  }
}

// --- sources registry ---
const sourcesDoc = loadJson(join(DATA, "sources.json"));
const SOURCE_KEYS = new Set(sourcesDoc ? Object.keys(sourcesDoc.sources || {}) : []);

function checkCitations(list, where) {
  if (list == null) return;
  if (!Array.isArray(list)) { err(`${where}: sources must be an array`); return; }
  for (const c of list) {
    if (typeof c !== "string" || !c.includes(":")) { err(`${where}: bad citation "${c}" (expected ABBREV:locus)`); continue; }
    const abbrev = c.split(":")[0];
    if (!SOURCE_KEYS.has(abbrev)) err(`${where}: citation "${c}" uses unknown source "${abbrev}" (not in sources.json)`);
  }
}

// --- load all nodes ---
const nodes = new Map(); // id -> node
const nodeFiles = readdirSync(NODES_DIR).filter((f) => f.endsWith(".json"));
for (const f of nodeFiles) {
  const doc = loadJson(join(NODES_DIR, f));
  if (!doc) continue;
  const arr = doc.nodes;
  if (!Array.isArray(arr)) { err(`${f}: expected { "nodes": [...] }`); continue; }
  for (const n of arr) {
    const where = `${f} node "${n.id ?? "<no id>"}"`;
    if (!n.id) { err(`${where}: missing id`); continue; }
    if (nodes.has(n.id)) err(`${where}: duplicate id (also in another file)`);
    nodes.set(n.id, { ...n, _file: f });

    if (!n.name) err(`${where}: missing name`);
    if (!n.type) err(`${where}: missing type`);
    else if (!NODE_TYPES.has(n.type)) err(`${where}: unknown type "${n.type}"`);

    for (const t of n.tradition ?? []) if (!TRADITIONS.has(t)) err(`${where}: unknown tradition "${t}"`);
    if (n.domain && !DOMAINS.has(n.domain)) err(`${where}: unknown domain (universe) "${n.domain}"`);

    checkCitations(n.sources, where);

    if (n.type === "story") {
      if (!Array.isArray(n.tellings) || n.tellings.length === 0) err(`${where}: story must have at least one telling`);
    }
    for (const [i, tel] of (n.tellings ?? []).entries()) {
      const tw = `${where} telling[${i}] (${tel.label ?? "?"})`;
      if (!tel.summary) err(`${tw}: missing summary`);
      if (tel.tag && !TAGS.has(tel.tag)) err(`${tw}: unknown tag "${tel.tag}"`);
      checkCitations(tel.sources, tw);
      for (const t of tel.tradition ?? []) if (!TRADITIONS.has(t)) err(`${tw}: unknown tradition "${t}"`);
      if (tel.verify || tel.needsLocus) verifyList.push(`${tw}: ${tel._verifyNote ?? "needs verification"}`);
    }

    // reference content should carry at least one source or telling
    if (n.description && (!n.sources || n.sources.length === 0) && (!n.tellings || n.tellings.length === 0)) {
      warn(`${where}: has a description but no sources or tellings`);
    }

    if (n.verify) verifyList.push(`${where}: ${n._verifyNote ?? "needs verification"}`);
  }
}

// --- second pass: parent / tier integrity ---
for (const n of nodes.values()) {
  const where = `${n._file} node "${n.id}"`;
  if (n.parent != null) {
    if (!nodes.has(n.parent)) err(`${where}: parent "${n.parent}" is not an existing node`);
  }
  if (n.place != null && !nodes.has(n.place)) {
    warn(`${where}: place "${n.place}" is not an existing node`);
  }
  if (n.yuga != null && !nodes.has(n.yuga)) {
    warn(`${where}: yuga "${n.yuga}" is not an existing node`);
  }
}

// --- load edges ---
let edgeCount = 0;
const edgeIds = new Set();
const edgeFiles = readdirSync(EDGES_DIR).filter((f) => f.endsWith(".json"));
for (const f of edgeFiles) {
  const doc = loadJson(join(EDGES_DIR, f));
  if (!doc) continue;
  const arr = doc.edges;
  if (!Array.isArray(arr)) { err(`${f}: expected { "edges": [...] }`); continue; }
  for (const e of arr) {
    edgeCount++;
    const where = `${f} edge "${e.id ?? `${e.from}->${e.to}`}"`;
    if (e.id) {
      if (edgeIds.has(e.id)) err(`${where}: duplicate edge id`);
      edgeIds.add(e.id);
    }
    if (!e.from || !nodes.has(e.from)) err(`${where}: from "${e.from}" is not an existing node`);
    if (!e.to || !nodes.has(e.to)) err(`${where}: to "${e.to}" is not an existing node`);
    if (!e.relation) err(`${where}: missing relation`);
    else if (!RELATIONS.has(e.relation)) err(`${where}: unknown relation "${e.relation}"`);
    if (e.tag && !TAGS.has(e.tag)) err(`${where}: unknown tag "${e.tag}"`);
    checkCitations(e.sources, where);
    if (e.verify || e.needsLocus) verifyList.push(`${where}: ${e.note ?? "needs verification"}`);
  }
}

// --- geography for the Sacred Atlas (data/geo.json) ---
try {
  const geo = JSON.parse(readFileSync(join(DATA, "geo.json"), "utf8"));
  for (const [id, g] of Object.entries(geo.places || {})) {
    if (!nodes.has(id)) { err(`geo.json place "${id}": not an existing node`); continue; }
    if (g.same) { if (!geo.places[g.same] || geo.places[g.same].same) err(`geo.json place "${id}": "same" must name a plotted place`); continue; }
    if (typeof g.lat !== "number" || typeof g.lon !== "number" || g.lat < 0 || g.lat > 45 || g.lon < 55 || g.lon > 100) err(`geo.json place "${id}": lat/lon missing or off the map`);
    if (!["site", "trad", "region", "mountain"].includes(g.kind)) err(`geo.json place "${id}": unknown kind "${g.kind}"`);
    if (g.kind === "trad" && !g.note) warn(`geo.json place "${id}": a traditional identification should say so in a note`);
  }
  for (const r of geo.rivers || []) {
    if (!nodes.has(r.id)) err(`geo.json river "${r.id}": not an existing node`);
    if (!Array.isArray(r.pts) || r.pts.length < 2) err(`geo.json river "${r.id}": needs at least two points`);
  }
} catch (e) { if (e.code !== "ENOENT") err(`geo.json: ${e.message}`); }

// --- Hindi descriptions (data/hi.json) ---
try {
  const H = JSON.parse(readFileSync(join(DATA, "hi.json"), "utf8")).nodes;
  for (const [id, t] of Object.entries(H)) {
    if (!nodes.has(id)) err(`hi.json: node "${id}" does not exist`);
    if (!/[\u0900-\u097F]/.test(t) || /[a-z]{4}/i.test(t)) err(`hi.json "${id}": not Hindi throughout`);
  }
  console.log(`hindi descriptions: ${Object.keys(H).length} of ${nodes.size}`);
} catch (e) { if (e.code !== "ENOENT") err(`hi.json: ${e.message}`); }

// --- guided journeys (data/tours.json) ---
try {
  const T = JSON.parse(readFileSync(join(DATA, "tours.json"), "utf8")), seen = new Set(), groups = new Set((T.groups || []).map((g) => g[0]));
  for (const t of T.tours) {
    if (!t.id || seen.has(t.id)) err(`tours.json: missing or duplicate id "${t.id}"`); seen.add(t.id);
    if (!t.title || !t.nodes?.length) err(`tours.json "${t.id}": needs a title and nodes`);
    if (!groups.has(t.group)) err(`tours.json "${t.id}": unknown group "${t.group}"`);
    for (const id of t.nodes || []) if (!nodes.has(id)) err(`tours.json "${t.id}": node "${id}" does not exist`);
    for (const id of Object.keys(t.lines || {})) if (!t.nodes.includes(id)) err(`tours.json "${t.id}": a line for "${id}", which is not a stop`);
  }
} catch (e) { if (e.code !== "ENOENT") err(`tours.json: ${e.message}`); }

// --- small previews: every picture in assets/art should have one (python tools/thumbs.py) ---
try {
  const { readdirSync } = await import("fs");
  const stem = (f) => f.replace(/\.[^.]+$/, ""), have = new Set(readdirSync(join(DATA, "..", "assets", "thumb")).map(stem));
  const none = readdirSync(join(DATA, "..", "assets", "art")).filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !have.has(stem(f)));
  if (none.length) console.log(`  note: ${none.length} picture(s) without a preview — run: python tools/thumbs.py`);
} catch (e) { if (e.code !== "ENOENT") err(`previews: ${e.message}`); }

// --- the two epics (data/epics.json, built by tools/build-epics.mjs) ---
try {
  const { existsSync } = await import("fs"), ep = JSON.parse(readFileSync(join(DATA, "epics.json"), "utf8")), hi = JSON.parse(readFileSync(join(DATA, "epics-hi.json"), "utf8"));
  for (const [key, e] of Object.entries(ep.epics)) for (const b of e.books) for (const s of b.scenes) {
    const at = `epics.json "${key}/${s.id}"`; for (const id of s.who) if (!nodes.has(id)) err(`${at}: being "${id}" does not exist`);
    if (!s.sources?.length) err(`${at}: no source`); if (!hi.scenes[`${key}/${b.id}/${s.id}`]?.[1]) err(`${at}: no Hindi`);
    if (s.img) { if (!existsSync(join(DATA, "..", s.img.image))) err(`${at}: missing picture ${s.img.image}`); if (!s.img.license || !s.img.source) err(`${at}: picture without licence or source`); }
    else if (!s.pic || !nodes.has(s.pic)) err(`${at}: no picture`);
  }
} catch (e) { if (e.code !== "ENOENT") err(`epics.json: ${e.message}`); }

// --- the Sacred Year (data/festivals.json) ---
try {
  const fy = JSON.parse(readFileSync(join(DATA, "festivals.json"), "utf8"));
  if (!Array.isArray(fy.months) || fy.months.length !== 12) err(`festivals.json: "months" must list the 12 lunar months`);
  const fids = new Set();
  for (const f of fy.festivals || []) {
    const where = `festivals.json "${f.id}"`;
    if (!f.id || fids.has(f.id)) err(`${where}: missing or duplicate id`); fids.add(f.id);
    if (!f.name || !f.why) err(`${where}: needs a name and a why`);
    if (f.solar != null) { if (!(Number.isInteger(f.solar) && f.solar >= 0 && f.solar <= 11)) err(`${where}: solar must be a sign 0–11`); }
    else {
      if (!(Number.isInteger(f.month) && f.month >= 0 && f.month <= 11)) err(`${where}: month must be 0–11`);
      if (!(Number.isInteger(f.tithi) && f.tithi >= 1 && f.tithi <= 30)) err(`${where}: tithi must be 1–30`);
    }
    if (f.at && !["sunrise", "forenoon", "midday", "afternoon", "late", "dusk", "evening", "midnight"].includes(f.at)) err(`${where}: unknown observance time "${f.at}"`);
    if (f.adhika != null && f.adhika !== true && f.adhika !== "only") err(`${where}: adhika must be true or "only"`);
    if (f.star && !nodes.has(f.star)) err(`${where}: star "${f.star}" does not exist`);
    if (f.dayAfter && !fy.festivals.some((g) => g.id === f.dayAfter)) err(`${where}: dayAfter "${f.dayAfter}" does not exist`);
    if (!Array.isArray(f.nodes) || !f.nodes.length) err(`${where}: needs at least one node`);
    for (const id of f.nodes || []) if (!nodes.has(id)) err(`${where}: node "${id}" does not exist`);
    if (f.places != null) {
      let geoPlaces = {};
      try { geoPlaces = JSON.parse(readFileSync(join(DATA, "geo.json"), "utf8")).places || {}; } catch {}
      if (!Array.isArray(f.places)) err(`${where}: "places" must be a list of geo.json place ids`);
      else for (const pid of f.places) if (!geoPlaces[pid]) err(`${where}: place "${pid}" is not in geo.json`);
    }
  }
} catch (e) { if (e.code !== "ENOENT") err(`festivals.json: ${e.message}`); }

// --- lives / timeline (data/lives.json) ---
let lifeEvents = 0;
const LIVES_PATH = join(DATA, "lives.json");
let livesDoc = null;
try { livesDoc = JSON.parse(readFileSync(LIVES_PATH, "utf8")); } catch (e) { if (e.code !== "ENOENT") err(`lives.json: ${e.message}`); }
if (livesDoc) {
  const eras = new Map();
  for (const er of livesDoc.eras || []) {
    if (!er.id || eras.has(er.id)) err(`lives.json era "${er.id}": missing or duplicate id`);
    eras.set(er.id, er);
    if (er.yuga && !nodes.has(er.yuga)) err(`lives.json era "${er.id}": yuga "${er.yuga}" is not a node`);
  }
  for (const [sid, at] of Object.entries(livesDoc.storyAt || {})) {
    if (!nodes.has(sid)) err(`lives.json storyAt "${sid}": not an existing node`);
    else if (nodes.get(sid).type !== "story") warn(`lives.json storyAt "${sid}": not a story node`);
    if (!Array.isArray(at) || !eras.has(at[0]) || typeof at[1] !== "number" || at[1] < 0 || at[1] > 100) err(`lives.json storyAt "${sid}": expected ["<era>", 0..100]`);
  }
  const evIds = new Set();
  for (const ev of livesDoc.events || []) {
    lifeEvents++;
    const where = `lives.json event "${ev.id}"`;
    if (!ev.id || evIds.has(ev.id)) err(`${where}: missing or duplicate id`);
    evIds.add(ev.id);
    if (!eras.has(ev.era)) err(`${where}: unknown era "${ev.era}"`);
    if (typeof ev.at !== "number" || ev.at < 0 || ev.at > 100) err(`${where}: "at" must be 0..100`);
    if (!ev.title) err(`${where}: missing title`);
    if (!Array.isArray(ev.who) || !ev.who.length) err(`${where}: needs who[]`);
    for (const w of ev.who || []) if (!nodes.has(w)) err(`${where}: who "${w}" is not an existing node`);
    if (ev.place && !nodes.has(ev.place)) err(`${where}: place "${ev.place}" is not an existing node`);
    if (ev.story && !nodes.has(ev.story)) err(`${where}: story "${ev.story}" is not an existing node`);
    if (ev.tag && !TAGS.has(ev.tag)) err(`${where}: unknown tag "${ev.tag}"`);
    if (!ev.sources?.length) err(`${where}: every event must cite a source`);
    checkCitations(ev.sources, where);
    if (ev.verify) verifyList.push(`${where}: ${ev.title}`);
  }
}

// --- first-load list in index.html: every module app.js reaches by static import, and no file that is gone ---
{
  const ENGINE = resolve(__dirname, "..", "engine"), html = readFileSync(join(ENGINE, "index.html"), "utf8"), reach = ["app.js"];
  for (const m of reach) for (const x of readFileSync(join(ENGINE, "js", m), "utf8").matchAll(/^\s*(?:import|export)\b[^;]*?from\s+"\.\/([\w-]+\.js)"/gm)) if (!reach.includes(x[1])) reach.push(x[1]);
  const named = [...html.matchAll(/rel="modulepreload" href="js\/([\w-]+\.js)"/g)].map((x) => x[1]);
  for (const m of reach) if (!named.includes(m)) warnings.push(`index.html: js/${m} is not in the first-load list`);
  for (const m of named) if (!reach.includes(m)) errors.push(`index.html: first-load list names js/${m}, which nothing imports`);
  if (html.indexOf("importmap") > html.indexOf("modulepreload")) errors.push("index.html: the import map must come before the module hints");
}

// --- report ---
console.log(`\nSanātana Cosmos — graph validation`);
console.log(`  nodes: ${nodes.size}   edges: ${edgeCount}   sources: ${SOURCE_KEYS.size}   life-events: ${lifeEvents}`);

if (warnings.length) {
  console.log(`\n⚠  ${warnings.length} warning(s):`);
  for (const w of warnings) console.log("   - " + w);
}
if (errors.length) {
  console.log(`\n✖  ${errors.length} error(s):`);
  for (const e of errors) console.log("   - " + e);
}
console.log(`\n🔎 ${verifyList.length} item(s) flagged for human verification against scripture:`);
for (const v of verifyList) console.log("   - " + v);

if (errors.length) {
  console.log(`\nFAILED with ${errors.length} error(s).\n`);
  process.exit(1);
} else {
  console.log(`\nOK — no errors.${warnings.length ? ` (${warnings.length} warning(s))` : ""}\n`);
}
