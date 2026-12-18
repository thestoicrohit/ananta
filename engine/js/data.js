// data.js — loads the JSON graph, builds indexes. The engine never hard-codes content.
// Content authors edit data/*.json; this module only reads it.
import { soundOut } from "./hinglish.js";
import { devaName } from "./translit.js";

const NODE_FILES = [
  "cosmology", "deities", "devas", "avatars", "characters",
  "stories", "places", "texts", "yugas", "figures", "lokas",
  // content expansion
  "pantheon", "epics", "sages", "tirthas", "episodes",
  // content expansion — wave 2
  "forms", "asuras", "saints", "scriptures",
  // content expansion — wave 3
  "cosmos3", "dynasties", "episodes3", "devi-episodes", "dham",
  // content expansion — wave 4
  "forms4", "episodes4",
  // content expansion — wave 5
  "saints2", "places2",
  // content expansion — wave 6
  "nakshatras", "pithas2",
  // content expansion — wave 7
  "vedangas", "shastra",
  // content expansion — wave 8
  "epics2", "epic-tales", "folk",
  // content expansion — wave 9
  "navadurga", "kurukshetra", "ramayana2",
  // content expansion — wave 10
  "skanda", "celestials", "skanda-tales",
  // content expansion — wave 11
  "krishna-house", "krishna-tales",
  // content expansion — wave 12
  "nagas-kings", "naga-tales",
  // content expansion — wave 13
  "asura-dynasty", "asura-tales",
  // content expansion — wave 14
  "shaktis", "shakti-tales",
  // content expansion — wave 15
  "aditi-host", "vasu-tales",
  // content expansion — wave 16
  "vanaras", "vanara-tales",
  // content expansion — wave 17
  "lanka-dynasty", "lanka-tales",
  // content expansion — wave 18
  "lunar-dynasty", "lunar-tales",
  // content expansion — wave 19
  "solar-dynasty", "solar-tales",
  // content expansion — wave 20
  "sacred-geography",
  // beings from the texts (2026-12-18): one file per universe
  "new-beings", "new-cosmos", "new-epic", "new-vishnu", "new-brahma", "new-ramayana", "new-devi", "new-time", "new-saints",
];

const DATA_BASE = "../data";

export async function loadGraph() {
  const [sourcesDoc, edgesDoc, versesDoc, ...nodeDocs] = await Promise.all([
    fetchJson(`${DATA_BASE}/sources.json`),
    fetchJson(`${DATA_BASE}/edges/edges.json`),
    fetchJson(`${DATA_BASE}/verses.json`).catch(() => ({ verses: {} })),
    ...NODE_FILES.map((f) => fetchJson(`${DATA_BASE}/nodes/${f}.json`).catch(() => ({ nodes: [] }))),
  ]);

  const sources = sourcesDoc.sources || {};
  const verses = versesDoc.verses || {};

  // nodes
  const nodes = new Map();
  nodeDocs.forEach((doc, i) => {
    for (const n of doc.nodes || []) {
      if (!n.id) continue;
      nodes.set(n.id, { ...n, _domain: NODE_FILES[i] });
    }
  });

  let universesHi = {};
  // optional media manifest — real artwork + attribution, merged over node data.
  // Keeps content files clean: image paths & credits live in one place (data/media.json).
  try {
    const [mediaDoc, hiNames] = await Promise.all([fetchJson(`${DATA_BASE}/media.json`), fetchJson(`${DATA_BASE}/names-hi.json`).catch(() => ({}))]);
    for (const [id, s] of Object.entries(hiNames.names || {})) { const n = nodes.get(id); if (n) n.nameHi = s; }
    universesHi = hiNames.universes || {};
    for (const [id, m] of Object.entries(mediaDoc.art || {})) {
      const n = nodes.get(id);
      if (n) n.media = { ...(n.media || {}), ...m };
    }
  } catch { /* no manifest yet — nodes fall back to generated emblems */ }

  // optional curated tours for Story Mode (data-layer content; unknown ids are dropped)
  let tours = [], tourGroups = [];
  try {
    const toursDoc = await fetchJson(`${DATA_BASE}/tours.json`);
    tourGroups = toursDoc.groups || [];
    tours = (toursDoc.tours || []).map((tr) => ({ ...tr, nodes: (tr.nodes || []).filter((id) => nodes.has(id)) }))
      .filter((tr) => tr.nodes.length >= 2);
  } catch { /* no tours file — Story Mode falls back to auto-generated tours */ }

  // edges + adjacency
  const edges = (edgesDoc.edges || []).filter((e) => nodes.has(e.from) && nodes.has(e.to));
  const adjacency = new Map(); // id -> [{edge, dir:'out'|'in', other}]
  for (const id of nodes.keys()) adjacency.set(id, []);
  for (const e of edges) {
    adjacency.get(e.from).push({ edge: e, dir: "out", other: e.to });
    adjacency.get(e.to).push({ edge: e, dir: "in", other: e.from });
  }

  const graph = new Graph(nodes, edges, adjacency, sources, verses);
  graph.tours = tours; graph.tourGroups = tourGroups;
  assignRelatedArt(nodes, adjacency);
  try { graph.lives = buildLives(await fetchJson(`${DATA_BASE}/lives.json`), nodes, edges); }
  catch { graph.lives = null; } // no timeline data yet — the timeline dock stays hidden
  try { graph.geo = await fetchJson(`${DATA_BASE}/geo.json`); } catch { graph.geo = null; } // the Sacred Atlas (optional)
  try { graph.festivals = await fetchJson(`${DATA_BASE}/festivals.json`); } catch { graph.festivals = null; } // the Sacred Year (optional)
  // Hindi descriptions are fetched only when a reader turns Hindi on
  graph.hindi = false; let hiDoc = null, short = null, livesHi = null;
  graph.universesHi = universesHi;
  graph.setHindi = async (on) => {
    if (on && !hiDoc) { try { short = await fetchJson(`${DATA_BASE}/short-hi.json`); } catch {} try { hiDoc = (await fetchJson(`${DATA_BASE}/hi.json`)).nodes || {}; } catch { on = false; } try { livesHi = await fetchJson(`${DATA_BASE}/lives-hi.json`); } catch {} }
    graph.hindi = on;
    if (graph.lives) { // the timeline is read in many places, so its words change at the source; `en` keeps the original, for searching
      for (const ev of graph.lives.events) { const hi = on && (livesHi?.events[ev.id] || (ev.derived && hiDoc?.[ev.story] && [nodes.get(ev.story).nameHi || ev.en[0], hiDoc[ev.story].split("।")[0] + "।"])); [ev.title, ev.summary] = hi || ev.en; }
      for (const e of graph.lives.eras) [e.name, e.blurb] = (on && livesHi?.eras[e.id]) || e.en;
    }
  };
  graph.inHindi = (n) => !!(graph.hindi && hiDoc?.[n.id]);
  // a being's taglines, a festival's or a journey's few words: in Hindi where we have them, else as written
  graph.epi = (n) => { const all = n.epithets || [], hi = graph.hindi && short ? all.map((e) => short.epithets[e]).filter(Boolean) : []; return hi.length ? hi : all; };
  graph.fest = (f, k) => (graph.hindi && short?.festivals[f.id]?.[["name", "why", "note"].indexOf(k)]) || f[k];
  graph.tour = (t, k) => (graph.hindi && short?.tours[t.id]?.[k === "title" ? 0 : 1]) || t[k] || "";
  graph.telling = (n, i) => (graph.hindi && livesHi?.tellings?.[n.id]?.[i]) || n.tellings[i].summary || "";
  graph.tourLine = (t, id) => (graph.hindi && livesHi?.lines[t.id]?.[id]) || t.lines?.[id] || "";
  graph.tourGroup = (name) => (graph.hindi && short?.groups[name]) || name;
  graph.about = (n) => (graph.hindi && hiDoc?.[n.id]) || n.description || "";
  try { if (["deva", "hing"].includes(localStorage.getItem("ananta.script"))) { document.documentElement.lang = localStorage.getItem("ananta.script") === "hing" ? "hi-Latn" : "hi"; await graph.setHindi(true); } } catch {} // the language is known before anything is drawn
  return graph;
}

async function fetchJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

// Readable inverse labels for the "in" direction of an edge.
const INVERSE_LABEL = {
  avatar_of: "has avatar",
  incarnation_of: "incarnates as",
  emanates_from: "emanates into",
  consort_of: "consort",
  child_of: "parent of",
  appears_in: "features",
  narrated_in: "narrates",
  rebirth_of: "reborn as",
  curse_consequence: "caused by",
  boon: "boon",
  slays: "slain by",
  slain_by: "slays",
  devotee_of: "revered by",
  enemy_of: "enemy of",
  abode_of: "dwells at",
  part_of: "includes",
  followed_by: "follows",
  set_in: "scene of",
  disciple_of: "teacher of",
  comments_on: "explained by",
  critiques: "critiqued by",
  identified_with: "identified with",
  presided_by: "presides over",
  born_under: "birth star of",
  sibling_of: "sibling of",
  serves: "served by",
  companion_of: "companion of",
  descendant_of: "ancestor of",
  linked_with: "linked with",
};

const FORWARD_LABEL = {
  avatar_of: "avatar of",
  incarnation_of: "incarnation of",
  emanates_from: "emanates from",
  consort_of: "consort of",
  child_of: "child of",
  appears_in: "appears in",
  narrated_in: "narrated in",
  rebirth_of: "rebirth of",
  curse_consequence: "leads to",
  boon: "boon",
  slays: "slays",
  slain_by: "slain by",
  devotee_of: "devotee of",
  enemy_of: "enemy of",
  abode_of: "abode of",
  part_of: "one of",
  followed_by: "followed by",
  set_in: "set in",
  disciple_of: "disciple of",
  comments_on: "explains",
  critiques: "critiques",
  identified_with: "identified with",
  presided_by: "presided over by",
  born_under: "born under",
  sibling_of: "sibling of",
  serves: "serves",
  companion_of: "companion of",
  descendant_of: "descendant of",
  linked_with: "linked with",
};

// Every node shows a picture. A node with no faithful artwork of its own borrows the cited
// artwork of its closest kin in the web — the scene it appears in, the god who dwells in a
// world, the speaker of a text — and the picture is always labelled as that kin's art
// (media.related), never passed off as a portrait of the node itself.
const REL_ART = { // [score when node is `from`, score when node is `to`]
  appears_in: [10, 9], set_in: [7, 8], abode_of: [9, 3], part_of: [6, 8], identified_with: [8, 8],
  avatar_of: [7, 5], incarnation_of: [7, 5], emanates_from: [6, 4], consort_of: [6, 6], rebirth_of: [6, 5],
  narrated_in: [4, 8], comments_on: [5, 3], disciple_of: [5, 4], devotee_of: [5, 3], boon: [5, 5],
  curse_consequence: [5, 5], slays: [4, 5], slain_by: [5, 4], enemy_of: [4, 4], child_of: [4, 3],
  followed_by: [2, 2], critiques: [2, 2], presided_by: [3, 1], born_under: [2, 1],
  sibling_of: [4, 4], serves: [4, 3], companion_of: [4, 4], descendant_of: [3, 2], linked_with: [4, 4],
};
const PEOPLE = new Set(["deity", "avatar", "character", "figure"]);
function assignRelatedArt(nodes, adjacency) {
  const own = (n) => n?.media?.image && !n.media.related;
  for (const n of nodes.values()) {
    if (own(n)) continue;
    let best = null, bestS = -1;
    for (const a of adjacency.get(n.id) || []) {
      const o = nodes.get(a.other); if (!own(o)) continue;
      let w = (REL_ART[a.edge.relation] || [1, 1])[a.dir === "out" ? 0 : 1];
      // a person is better shown by someone they knew than by a photograph of their town
      if (o.type === "place" && PEOPLE.has(n.type)) w = Math.min(w, 2);
      const s = w * 10 + Math.min((adjacency.get(o.id) || []).length, 9);
      if (s > bestS) { bestS = s; best = a; }
    }
    if (!best) continue;
    const o = nodes.get(best.other);
    const how = (best.dir === "out" ? FORWARD_LABEL : INVERSE_LABEL)[best.edge.relation] || "related to";
    // the #rel fragment rides along on the image path, so every surface that shows it can label it (picfit.js)
    n.media = { ...o.media, image: o.media.image + "#rel=" + encodeURIComponent(`${how} ${o.name}`), related: { id: o.id, name: o.name, how } };
  }
  // a second, wider step for the few whose every neighbour is itself without art: borrow through that
  // neighbour, still naming the real relation (and the credit names whose art it really is)
  for (const n of nodes.values()) {
    if (n.media?.image) continue;
    const a = (adjacency.get(n.id) || []).map((x) => ({ x, o: nodes.get(x.other) })).filter(({ o }) => o?.media?.related)
      .sort((p, q) => (adjacency.get(q.o.id) || []).length - (adjacency.get(p.o.id) || []).length)[0];
    if (!a) continue;
    const how = (a.x.dir === "out" ? FORWARD_LABEL : INVERSE_LABEL)[a.x.edge.relation] || "related to";
    const base = a.o.media.image.replace(/#rel=.*$/, "");
    n.media = { ...a.o.media, image: base + "#rel=" + encodeURIComponent(`${how} ${a.o.name}`), related: { ...a.o.media.related, via: a.o.id, how } };
  }
}

export class Graph {
  constructor(nodes, edges, adjacency, sources, verses = {}) {
    this.nodes = nodes;
    this.edges = edges;
    this.adjacency = adjacency;
    this.sources = sources;
    this.verses = verses;
    // merged duplicates keep their old ids as redirects, so old links and saved journeys still resolve
    this._former = new Map();
    for (const n of nodes.values()) for (const f of n.formerIds || []) this._former.set(f, n.id);
    this._buildSearchIndex();
  }

  get(id) { return this.nodes.get(id) || this.nodes.get(this._former?.get(id)); }
  // the scripture text for a citation, if the reading layer has it
  getVerse(cite) { return this.verses[cite] || null; }
  all() { return [...this.nodes.values()]; }

  // nodes placed on the orbit ladder (tier != null)
  laddered() { return this.all().filter((n) => n.tier != null); }

  children(id) { return this.all().filter((n) => n.parent === id); }

  neighbors(id) {
    return (this.adjacency.get(id) || []).map(({ edge, dir, other }) => ({
      edge, dir, node: this.nodes.get(other),
      label: dir === "out" ? FORWARD_LABEL[edge.relation] : INVERSE_LABEL[edge.relation],
    })).filter((x) => x.node);
  }

  // resolve a "ABBREV:locus" citation to a display object
  resolveCitation(cite) {
    const [abbrev, ...rest] = cite.split(":");
    const src = this.sources[abbrev];
    const locus = rest.join(":");
    return {
      raw: cite,
      abbrev,
      locus,
      title: src ? src.title : abbrev,
      nodeId: src ? src.node : null,
      tradition: src ? src.tradition : [],
    };
  }

  _buildSearchIndex() {
    this._search = this.all().map((n) => {
      const names = [n.name, ...(n.aliases || [])].filter(Boolean);
      names.push(devaName(n)); // राम finds Rāma, and so does Ram
      const hay = [...names, ...(n.epithets || [])].join(" ");
      return {
        id: n.id, name: n.name, type: n.type,
        hay: foldText(hay),
        names: names.map(foldText),
        tokens: [...new Set(names.flatMap((x) => foldText(x).split(/[\s\-()]+/)).filter((t) => t.length >= 3))],
        weight: (this.adjacency.get(n.id) || []).length,
      };
    });
  }

  // Forgiving search: diacritics optional, common spelling variants folded (sh/s, aa/a, w/v,
  // doubled letters), and — when exact matching finds little — a typo-tolerant pass flagged `fuzzy`.
  search(q) {
    const fq = foldText(q || "");
    if (!fq) return [];
    const terms = fq.split(/\s+/).filter(Boolean);
    const exact = [];
    for (const e of this._search) {
      let score = 0, ok = true;
      for (const t of terms) {
        const idx = e.hay.indexOf(t);
        if (idx < 0) { ok = false; break; }
        score += idx === 0 ? 3 : 1;
        if (e.names[0].startsWith(t)) score += 3;
        if (e.names.some((nm) => nm === t)) score += 6;
      }
      if (ok) exact.push({ id: e.id, score: score + Math.min(e.weight, 40) / 20, node: this.nodes.get(e.id) });
    }
    exact.sort((a, b) => b.score - a.score);
    if (exact.length >= 4 || fq.length < 3) return exact.slice(0, 12);
    // typo pass: compare the whole query (and its last word) against every name token
    const seen = new Set(exact.map((x) => x.id));
    const fuzzy = [];
    const last = terms[terms.length - 1];
    for (const e of this._search) {
      if (seen.has(e.id)) continue;
      let best = Infinity, own = false;
      const primary = new Set(e.names[0].split(/[\s\-()]+/).concat(e.names[0]));
      for (const tok of e.tokens.concat(e.names)) {
        const d = Math.min(editDistance(fq, tok), last.length >= 4 ? editDistance(last, tok) : Infinity);
        if (d < best || (d === best && primary.has(tok))) { best = d; own = primary.has(tok); }
      }
      const L = Math.max(last.length, 3);
      const allow = L <= 4 ? 1 : L <= 7 ? 2 : 3;
      if (best <= allow) fuzzy.push({ id: e.id, score: 10 - best * 3 + (own ? 2.5 : 0) + (e.type === "story" ? -1 : 0) + Math.min(e.weight, 40) / 20, node: this.nodes.get(e.id), fuzzy: true });
    }
    fuzzy.sort((a, b) => b.score - a.score);
    return exact.concat(fuzzy).slice(0, 12);
  }

  // most-connected beings — "popular" suggestions for an empty search box
  popular(k = 6) {
    return [...this._search].sort((a, b) => b.weight - a.weight).slice(0, k).map((e) => this.nodes.get(e.id));
  }
}

// fold a string for matching: no diacritics, lower case, common transliteration variants merged
export function foldText(s) {
  return (/[\u0900-\u097F]/.test(s || "") ? soundOut(s) : s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9\s\-()]/g, "")
    .replace(/sh/g, "s").replace(/ch/g, "c").replace(/w/g, "v").replace(/ee/g, "i").replace(/oo/g, "u")
    .replace(/([a-z])\1+/g, "$1").replace(/\s+/g, " ").trim();
}
// Damerau–Levenshtein (optimal string alignment), bounded early-exit for speed
export function editDistance(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 3) return 9;
  const m = a.length, n = b.length;
  let p2 = null, p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const c = [i]; let rowMin = i;
    for (let j = 1; j <= n; j++) {
      let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      c.push(v); if (v < rowMin) rowMin = v;
    }
    if (rowMin > 3) return 9;
    p2 = p; p = c;
  }
  return p[n];
}

export { FORWARD_LABEL, INVERSE_LABEL };


// ---------------------------------------------------------------------------------------------
// Lives: the cosmos as a history book. Authored events + every cited story node placed on the scale.
// Global position = era index + at/100. A being's life = every event that names it.
// ---------------------------------------------------------------------------------------------
const PERSON = new Set(["deity", "avatar", "character", "figure"]);
function buildLives(doc, nodes, edges) {
  const eras = (doc.eras || []).map((e, i) => ({ ...e, index: i, en: [e.name, e.blurb] }));
  const eraIx = new Map(eras.map((e) => [e.id, e.index]));
  const events = [];
  const covered = new Set();
  for (const ev of doc.events || []) {
    if (!eraIx.has(ev.era)) continue;
    const who = (ev.who || []).filter((id) => nodes.has(id));
    if (!who.length) continue;
    if (ev.story) covered.add(ev.story);
    events.push({ ...ev, who, t: eraIx.get(ev.era) + (ev.at || 0) / 100 });
  }
  // every cited story becomes an event too, its cast drawn from the appears_in threads
  const cast = new Map();
  for (const e of edges) {
    if (e.relation !== "appears_in") continue;
    const st = nodes.get(e.to), who = nodes.get(e.from);
    if (!st || st.type !== "story" || !who || !PERSON.has(who.type)) continue;
    if (!cast.has(st.id)) cast.set(st.id, []);
    cast.get(st.id).push(who.id);
  }
  for (const [sid, at] of Object.entries(doc.storyAt || {})) {
    const st = nodes.get(sid);
    if (!st || covered.has(sid) || !eraIx.has(at[0])) continue;
    const who = [...new Set(cast.get(sid) || [])];
    if (!who.length) continue;
    const src = st.sources?.length ? st.sources : (st.tellings || []).flatMap((t) => t.sources || []).slice(0, 4);
    const first = (st.description || "").split(/(?<=[.!?])\s+/)[0];
    events.push({ id: "story:" + sid, era: at[0], at: at[1], t: eraIx.get(at[0]) + at[1] / 100,
      title: st.name, summary: first, who, story: sid, sources: src, derived: true, tag: st.tellings?.[0]?.tag });
  }
  for (const ev of events) ev.en = [ev.title, ev.summary];
  events.sort((a, b) => a.t - b.t);
  const byPerson = new Map();
  for (const ev of events) for (const id of ev.who) {
    if (!byPerson.has(id)) byPerson.set(id, []);
    byPerson.get(id).push(ev);
  }
  return { eras, events, byPerson, of: (id) => byPerson.get(id) || [] };
}
