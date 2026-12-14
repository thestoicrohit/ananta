// data.js — loads the JSON graph, builds indexes. The engine never hard-codes content.
// Content authors edit data/*.json; this module only reads it.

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

  // optional media manifest — real artwork + attribution, merged over node data.
  // Keeps content files clean: image paths & credits live in one place (data/media.json).
  try {
    const mediaDoc = await fetchJson(`${DATA_BASE}/media.json`);
    for (const [id, m] of Object.entries(mediaDoc.art || {})) {
      const n = nodes.get(id);
      if (n) n.media = { ...(n.media || {}), ...m };
    }
  } catch { /* no manifest yet — nodes fall back to generated emblems */ }

  // optional curated tours for Story Mode (data-layer content; unknown ids are dropped)
  let tours = [];
  try {
    const toursDoc = await fetchJson(`${DATA_BASE}/tours.json`);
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
  graph.tours = tours;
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
};

export class Graph {
  constructor(nodes, edges, adjacency, sources, verses = {}) {
    this.nodes = nodes;
    this.edges = edges;
    this.adjacency = adjacency;
    this.sources = sources;
    this.verses = verses;
    this._buildSearchIndex();
  }

  get(id) { return this.nodes.get(id); }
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
    this._search = this.all().map((n) => ({
      id: n.id,
      hay: [n.name, ...(n.aliases || []), ...(n.epithets || [])]
        .filter(Boolean).join(" ").toLowerCase(),
      name: n.name, type: n.type,
    }));
  }

  search(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/);
    return this._search
      .map((e) => {
        let score = 0;
        for (const t of terms) {
          const idx = e.hay.indexOf(t);
          if (idx < 0) return null;
          score += idx === 0 ? 3 : 1;
          if (e.name.toLowerCase().startsWith(t)) score += 2;
        }
        return { id: e.id, score, node: this.nodes.get(e.id) };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
  }
}

export { FORWARD_LABEL, INVERSE_LABEL };
