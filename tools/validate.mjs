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
const TRADITIONS = new Set(["vaishnava", "shaiva", "shakta", "advaita", "smarta", "pan-hindu"]);
const TAGS = new Set(["puranic", "folk", "regional"]);
const RELATIONS = new Set([
  "avatar_of", "incarnation_of", "emanates_from", "consort_of", "child_of",
  "appears_in", "narrated_in", "rebirth_of", "curse_consequence", "boon",
  "slays", "slain_by", "devotee_of", "enemy_of",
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

// --- report ---
console.log(`\nSanātana Cosmos — graph validation`);
console.log(`  nodes: ${nodes.size}   edges: ${edgeCount}   sources: ${SOURCE_KEYS.size}`);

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
