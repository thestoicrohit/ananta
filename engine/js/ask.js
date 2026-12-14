// ask.js — "Ask the cosmos": a fully-local natural-language query engine over the
// knowledge graph. No backend, no API. It resolves the entities named in a question,
// detects intent by keyword, runs a graph query (shortest path, or a relation lookup,
// or a node summary), and returns a CITED answer plus an ordered path for the camera.
// Honest by design: it reasons only over the authored graph, never invents facts.

import { FORWARD_LABEL, INVERSE_LABEL } from "./data.js";

function norm(s) {
  return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
const has = (q, words) => words.some((w) => q.includes(w));

const AVATAR = ["avatar", "avatars", "avatara", "avataras", "descent", "descents", "incarnation", "incarnations", "dashavatara", "dasavatara"];
const CHILD = ["child", "children", "son", "sons", "daughter", "daughters", "offspring", "progeny"];
const PARENT = ["parent", "parents", "father", "mother", "sired"];
const CONSORT = ["consort", "consorts", "wife", "wives", "husband", "spouse", "married"];
const DEVOTEE = ["devotee", "devotees", "worship", "worshipper", "worshippers", "revered", "bhakta", "worshipped"];
const AUTHOR = ["wrote", "author", "authored", "composed", "writer", "compiler", "composer", "write"];
const CONNECT = ["connect", "connected", "connection", "connects", "related", "relationship", "relate", "link", "linked", "between", "path", "tie", "thread", "bridge", "how is", "how are", "how does"];
const SLAINBY = ["slain by", "killed by", "defeated by", "death of", "how did", "who killed", "who slew", "who defeated", "died"];
const SLAYS = ["slay", "slays", "slew", "kill", "kills", "killed", "defeat", "defeats", "defeated", "vanquish", "vanquished", "destroy", "destroys", "destroyed"];
const ENEMY = ["enemy", "enemies", "foe", "foes", "rival", "rivals", "fought", "against", "opposed", "war with", "battle"];
const APPEARS = ["appear", "appears", "featured", "found in", "which text", "which story", "which scripture", "told in", "narrated", "recounted", "where is the story"];
const BOON = ["boon", "boons", "blessing", "blessings", "granted"];
const CURSE = ["curse", "cursed", "curses", "cursing"];

export class AskEngine {
  constructor(graph) {
    this.graph = graph;
    // build a phrase → nodeId index from names + aliases (length ≥ 3)
    this.index = [];
    for (const n of graph.all()) {
      const variants = new Set([n.name, ...(n.aliases || [])]);
      for (const v of variants) {
        const nv = norm(v);
        if (nv.length >= 3) this.index.push({ phrase: nv, id: n.id, words: nv.split(" ").length });
      }
    }
    // longest / most-specific phrases first
    this.index.sort((a, b) => b.words - a.words || b.phrase.length - a.phrase.length);
  }

  entities(q) {
    const padded = ` ${q} `;
    const found = [];
    const takenIds = new Set();
    for (const { phrase, id } of this.index) {
      if (takenIds.has(id)) continue;
      const at = padded.indexOf(` ${phrase} `);
      if (at >= 0) { found.push({ id, at }); takenIds.add(id); }
    }
    return found.sort((a, b) => a.at - b.at).map((f) => f.id);
  }

  ask(raw) {
    const q = norm(raw);
    const ents = this.entities(q);

    // An explicit "how are X and Y connected?" between two named beings → the thread.
    if (ents.length >= 2 && has(q, CONNECT)) {
      const ans = this._path(ents[0], ents[1]);
      if (ans) return ans;
    }
    // A relation question about a named being (checked before the two-entity fallback, so
    // "who are the children of X and Y" answers about X's children, not a path to Y).
    if (ents.length >= 1) {
      const id = ents[0];
      if (has(q, AVATAR)) return this._relation(id, "avatar_of", "in", "avatāras", "has no avatāras recorded");
      if (has(q, CONSORT)) return this._relation(id, "consort_of", "both", "consorts", "has no consort recorded");
      if (has(q, PARENT)) return this._relation(id, "child_of", "out", "parents", "has no parent recorded");
      if (has(q, CHILD)) return this._relation(id, "child_of", "in", "children", "has no children recorded");
      if (has(q, DEVOTEE)) return this._relation(id, "devotee_of", "in", "devotees", "has no devotees recorded");
      if (has(q, SLAINBY)) return this._relation(id, "slays", "in", "slain by", "has no recorded slayer");
      if (has(q, SLAYS)) return this._relation(id, "slays", "out", "slays", "has no recorded slayings");
      if (has(q, ENEMY)) return this._relation(id, "enemy_of", "both", "enemies", "has no recorded enemies");
      if (has(q, BOON)) return this._relation(id, "boon", "both", "boons", "has no recorded boons");
      if (has(q, CURSE)) return this._relation(id, "curse_consequence", "both", "curses", "has no recorded curses");
      if (has(q, APPEARS)) return this._relation(id, "appears_in", "out", "appears in", "does not appear in a recorded text or story");
      if (has(q, AUTHOR)) return this._relation(id, "appears_in", "in", "authors & figures", "has no recorded author", "figure");
      // two beings named, no explicit relation asked → show how they connect
      if (ents.length >= 2) { const ans = this._path(ents[0], ents[1]); if (ans) return ans; }
      return this._summary(id);
    }
    // nothing recognised → suggest
    const sugg = this.graph.search(raw).slice(0, 6).map((r) => r.node.id);
    return {
      kind: "none", question: raw,
      headline: "I could not find that in the cosmos yet",
      lead: "Try naming a deity, text, story or sage — or ask how two of them connect.",
      lines: [], path: [], suggestions: sugg,
    };
  }

  // ---- shortest path between two nodes (undirected BFS) ----
  _path(a, b) {
    const prev = new Map([[a, null]]);
    const queue = [a];
    while (queue.length) {
      const u = queue.shift();
      if (u === b) break;
      for (const { other } of this.graph.adjacency.get(u) || []) {
        if (!prev.has(other)) { prev.set(other, u); queue.push(other); }
      }
    }
    if (!prev.has(b)) {
      return {
        kind: "none", question: "",
        headline: `No direct thread between ${this._name(a)} and ${this._name(b)} yet`,
        lead: "They aren't linked in the current graph. Open either to explore outward.",
        lines: [], path: [], suggestions: [a, b],
      };
    }
    const chain = [];
    for (let x = b; x != null; x = prev.get(x)) chain.unshift(x);
    const lines = [];
    for (let i = 0; i < chain.length - 1; i++) {
      const u = chain[i], v = chain[i + 1];
      const entry = (this.graph.adjacency.get(u) || []).find((e) => e.other === v);
      const edge = entry.edge;
      const phrase = edge.from === u ? FORWARD_LABEL[edge.relation] : INVERSE_LABEL[edge.relation];
      lines.push({
        nodeId: v,
        text: `${this._name(u)} — ${phrase || edge.relation} — ${this._name(v)}`,
        note: edge.note || null,
        cites: edge.sources || [],
      });
    }
    return {
      kind: "path", question: "",
      headline: `How ${this._name(a)} connects to ${this._name(b)}`,
      lead: `${chain.length - 1} step${chain.length - 1 > 1 ? "s" : ""} along the thread:`,
      lines, path: chain, suggestions: [],
    };
  }

  // ---- a relation lookup (avatars of X, children of X, author of X …) ----
  _relation(id, relation, dir, label, emptyMsg, nodeType) {
    const self = this.graph.get(id);
    const list = this.graph.neighbors(id).filter((nb) => {
      if (nb.edge.relation !== relation) return false;
      if (dir === "in" && nb.dir !== "in") return false;
      if (dir === "out" && nb.dir !== "out") return false;
      if (nodeType && nb.node.type !== nodeType) return false;
      return true;
    });
    const seen = new Set();
    const lines = [];
    for (const nb of list) {
      if (seen.has(nb.node.id)) continue; seen.add(nb.node.id);
      lines.push({ nodeId: nb.node.id, text: nb.node.name, cites: nb.edge.sources || [] });
    }
    if (!lines.length) return this._summary(id, `${self.name} ${emptyMsg}.`);
    return {
      kind: "relation", question: "",
      headline: `${self.name}: ${label} (${lines.length})`,
      lead: null,
      lines, path: [id, ...lines.slice(0, 6).map((l) => l.nodeId)], suggestions: [],
    };
  }

  // ---- a node summary ----
  _summary(id, prefixNote) {
    const n = this.graph.get(id);
    const lines = [];
    const nbrs = this.graph.neighbors(id);
    const seen = new Set();
    for (const nb of nbrs) {
      if (seen.has(nb.node.id)) continue; seen.add(nb.node.id);
      lines.push({ nodeId: nb.node.id, text: `${nb.label} → ${nb.node.name}`, cites: nb.edge.sources || [] });
      if (lines.length >= 6) break;
    }
    return {
      kind: "summary", question: "",
      headline: n.name,
      lead: prefixNote || n.description || null,
      cites: n.sources || [],
      lines, path: [id], suggestions: [],
    };
  }

  _name(id) { return this.graph.get(id)?.name || id; }
}
