// ask.js — "Ask the cosmos": a fully-local natural-language query engine over the
// knowledge graph and the cited timeline. No backend, no API. It resolves the beings named
// in a question (forgiving spelling, remembering "he/she" from the last answer), detects the
// intent by keyword, runs a graph or timeline query, and returns a CITED answer with:
//   lines   — rows (a being, or a moment in the timeline)
//   actions — buttons (open the timeline, compare, see on the map)
//   follow  — follow-up questions that are known to have an answer
// Honest by design: it reasons only over the authored data, never invents facts.

import { SKY_IDS } from "./skyids.js";
import { tithiName, RASHI } from "./year.js";
import { toDevanagari, dateLoc } from "./translit.js";
import { FORWARD_LABEL, INVERSE_LABEL, foldText } from "./data.js";
import { HindiAsk } from "./hindiask.js";
import { COLLECTIONS } from "./journey.js";

function norm(s) {
  return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
const fold = (s) => foldText(s).replace(/[-()]/g, " ").replace(/\s+/g, " ").trim();
const has = (q, words) => words.some((w) => (` ${q} `).includes(` ${w} `) || (w.includes(" ") && q.includes(w)));
const PERSON = new Set(["deity", "avatar", "character", "figure"]);

const AVATAR = ["avatar", "avatars", "avatara", "avataras", "descent", "descents", "incarnation", "incarnations", "incarnate", "dashavatara", "dasavatara"];
const CHILD = ["child", "children", "son", "sons", "daughter", "daughters", "offspring", "progeny", "kids"];
const PARENT = ["parent", "parents", "father", "mother", "sired", "born to", "dad", "mom", "mum"];
const SIBLING = ["sibling", "siblings", "brother", "brothers", "sister", "sisters"];
const FRIEND = ["friend", "friends", "ally", "allies", "companion", "companions", "comrade", "comrades", "befriended"];
const SERVE = ["serve", "serves", "served", "servant", "servants", "general", "generals", "minister", "ministers", "charioteer", "mount", "vahana", "soldiers", "spies"];
const DESCENT = ["descendant", "descendants", "ancestor", "ancestors", "descended"];
const CONSORT = ["consort", "consorts", "wife", "wives", "husband", "husbands", "spouse", "married", "marry", "marries"];
const FAMILY = ["family", "relatives", "kin", "lineage", "clan", "dynasty", "household", "family tree"];
const DEVOTEE = ["devotee", "devotees", "worship", "worshipper", "worshippers", "revered", "bhakta", "bhaktas", "worshipped", "worships"];
const AUTHOR = ["wrote", "author", "authored", "composed", "writer", "compiler", "composer", "write"];
const CONNECT = ["connect", "connected", "connection", "connects", "related", "relationship", "relate", "link", "linked", "between", "path", "tie", "thread", "bridge", "how is", "how are", "how does"];
const MEET = ["meet", "met", "meeting", "together", "interact", "interacted", "encounter", "encountered", "both"];
const COMPARE = ["compare", "comparison", "vs", "versus", "difference", "differ"];
const SLAINBY = ["slain by", "killed by", "defeated by", "death of", "who killed", "who slew", "who defeated", "died", "die", "dies", "death"];
const SLAYS = ["slay", "slays", "slew", "kill", "kills", "killed", "defeat", "defeats", "defeated", "vanquish", "vanquished", "destroy", "destroys", "destroyed"];
const ENEMY = ["enemy", "enemies", "foe", "foes", "rival", "rivals", "fought", "against", "opposed", "war with"];
const APPEARS = ["appear", "appears", "featured", "found in", "which text", "which texts", "which story", "which stories", "which scripture", "told in", "narrated", "recounted", "mentioned"];
const BOON = ["boon", "boons", "blessing", "blessings", "granted"];
const CURSE = ["curse", "cursed", "curses", "cursing"];
const PRESIDE = ["preside", "presides", "presided", "presiding", "ruled by", "rules", "rule", "ruler", "ruling deity", "nakshatra deity", "lord of the nakshatra", "devata", "devatā", "which nakshatra", "which nakshatras", "mansion", "mansions"];
const REBIRTH = ["reborn", "rebirth", "previous life", "past life", "next life", "earlier birth"];
const LIFE = ["life", "lifetime", "when", "timeline", "what happened", "what did", "biography", "journey", "deeds", "events", "story of", "tell me about", "history", "did"];
const WHERE = ["where", "place", "places", "abode", "live", "lives", "lived", "dwell", "dwells", "go", "went", "travel"];
const OLDER = ["older", "elder", "younger", "earlier", "later", "came first", "comes first", "who first", "before", "after"];
const TEACH = ["teacher", "teachers", "guru", "gurus", "taught", "teach", "teaches", "mentor", "student", "students", "disciple", "disciples", "pupil", "learn", "learned", "learnt", "studied", "trained"];
const BIRTH = ["born", "birth", "birthplace", "origin", "came to be", "created"];
const IN_SKY = { mercury: "budha", venus: "shukra", mars: "mangala", jupiter: "brihaspati", saturn: "shani", "the moon": "chandra", "seven sages": "vasishtha", saptarishi: "vasishtha", saptarishis: "vasishtha", "big dipper": "vasishtha",
  "pole star": "dhruva", "north star": "dhruva", arundhati: "arundhati", sirius: "mrigavyadha", canopus: "agastya", pleiades: "krittika", "southern cross": "trishanku", vega: "abhijit" };
const SKY = ["today", "tithi", "nakshatra", "moon", "tonight", "panchang", "panchanga", "ekadashi", "purnima", "amavasya"];
const SURPRISE = ["surprise", "random", "anything", "something"];
const COUNT = ["how many", "number of", "count"];
const PRONOUN = ["he", "she", "him", "her", "his", "hers", "they", "them", "their", "it", "its", "this", "that"];
const STOP = new Set(("a an the of to in on at by for with and or is are was were be been do does did who whom whose what which when where why how " +
  "me tell about show give list name all any some many much there here from into than then this that these those its it his her he she they them their " +
  "i you we my your our can could would should will shall please story life one ones each very also just only about").split(" "));

export class AskEngine {
  constructor(graph, { sky } = {}) {
    this.graph = graph;
    this.sky = sky;
    this.hindi = new HindiAsk(graph);
    this.last = null; // the being the previous answer was about — so "his children" works
    // a phrase → nodeId index from names + aliases (length ≥ 3), in folded spelling
    this.index = [];
    for (const n of graph.all()) {
      const variants = new Set([n.name, ...(n.aliases || [])]);
      const m = /^The (\S+) of (.+)$/.exec(n.name);
      if (m) variants.add(`${m[2]} ${m[1]}`);          // "The War of Kurukṣetra" → "Kurukṣetra War"
      if (/^The /.test(n.name)) variants.add(n.name.slice(4));
      const par = /^(.+?)\s*\((.+)\)$/.exec(n.name);       // "Kāśī (Vārāṇasī)" → "Kāśī", "Vārāṇasī"
      if (par) { variants.add(par[1]); variants.add(par[2]); }
      for (const v of variants) {
        const nv = fold(v);
        if (nv.length >= 3) this.index.push({ phrase: nv, id: n.id, words: nv.split(" ").length, own: v === n.name ? 1 : 0 });
      }
    }
    // named groups ("the Pāṇḍavas", "the twelve jyotirliṅgas") from the journey collections
    this.groups = COLLECTIONS.map((c) => {
      const ids = c.ids ? c.ids.filter((id) => graph.get(id)) : graph.all().filter(c.pred).map((n) => n.id);
      const words = new Set([fold(c.key.replace(/-/g, " ")), fold(c.name.replace(/^The /, ""))]);
      for (const w of [...words]) { words.add(w.replace(/s$/, "")); words.add(w + "s"); }
      return { ...c, ids, words: [...words].filter((w) => w.length >= 4) };
    }).filter((g) => g.ids.length);
    const extra = { dashavatara: ["ten avatars", "ten avataras", "dasavatara", "avatars of visnu"], navadurga: ["nine durgas", "navadurgas", "nine forms of durga"],
      saptarishi: ["seven rishis", "seven sages", "saptarsis", "saptarishis"], jyotirlinga: ["jyotirlingas", "jyotirlingam"], vedas: ["four vedas", "vedas"],
      matrikas: ["seven mothers", "saptamatrika", "matrkas"], "char-dham": ["char dham", "four dhams", "four dhamas"], navagraha: ["nine planets", "navagrahas", "grahas"],
      nayanmars: ["nayanars", "nayanmars"], alvars: ["alvars", "azhvars", "alwars"], "rama-house": ["rama's family", "house of rama"], trimurti: ["trinity", "trimurti"] };
    for (const g of this.groups) for (const w of extra[g.key] || []) g.words.push(fold(w));
    this.index.sort((a, b) => b.words - a.words || b.phrase.length - a.phrase.length || b.own - a.own); // a being's own name beats another's alias
  }

  // beings named in the question, in the order they appear; spans they cover are returned too
  entities(fq) {
    const padded = ` ${fq} `;
    const found = [];
    const takenIds = new Set();
    const covered = [];
    for (const { phrase, id } of this.index) {
      if (takenIds.has(id)) continue;
      const at = padded.indexOf(` ${phrase} `);
      if (at < 0) continue;
      if (covered.some(([s, e]) => at < e && at + phrase.length > s)) continue; // inside a longer name already taken
      found.push({ id, at }); takenIds.add(id); covered.push([at, at + phrase.length + 1]);
    }
    return { ids: found.sort((a, b) => a.at - b.at).map((f) => f.id), covered, padded };
  }

  // forgiving pass: leftover words that look like a misspelt name ("krisna", "hanumaan")
  _guess(q, skip) {
    const words = q.split(" ").filter((w) => w.length >= 4 && !STOP.has(w) && !skip.has(w) && !ALL_INTENT.has(w));
    const out = [];
    for (let i = 0; i < words.length && out.length < 2; i++) {
      const tries = i + 1 < words.length ? [words[i] + " " + words[i + 1], words[i]] : [words[i]];
      for (const t of tries) {
        const r = this.graph.search(t)[0];
        if (r && !out.some((o) => o.id === r.node.id)) { out.push({ id: r.node.id, word: t }); if (t.includes(" ")) i++; break; }
      }
    }
    return out;
  }

  // Hindi and Hinglish are put into English first; the answer says how the question was read
  ask(raw) {
    raw = String(raw || "").trim();
    const told = this.epic?.answer(raw); if (told) return told; // a day of the great war, or an epic from the beginning
    const put = this.hindi.looksHindi(raw) && this.hindi.toEnglish(raw, { last: this.last, year: this.year });
    let ans = this._ask(put || raw);
    if (put) { ans.question = raw; if (ans.kind !== "none") ans.note = `Read as “${put.replace(/\?$/, "")}”.`; }
    return ans;
  }
  _ask(raw) {
    const clean = raw.replace(/['’]s\b/gi, ""); // Śiva's → Śiva
    const q = norm(clean);
    const fq = fold(clean);
    // festivals: "when is Diwali", "next festival", "festivals this month"
    const fest = this._festival(q, fq);
    if (fest) { fest.question = raw; fest.follow = (fest.follow || []).slice(0, 4); fest.actions = fest.actions || []; if (fest.subject) this.last = fest.subject; return fest; }
    if (/\b(fourteen|14|seven (upper|lower|higher)) (worlds|lokas)\b|\b(show|open|see|explore|climb)( me)? (all )?(the )?(lokas|worlds)\b|\b(structure|map|shape) of the (universe|cosmos)\b/.test(q)) {
      const a = { label: "❁ Open the Fourteen Worlds", type: "worlds" };
      return { question: raw, kind: "worlds", subject: null, headline: "The fourteen worlds", lead: "Seven worlds rise from the earth to Satya, and seven lie below it. The view shows them in order, with the distances the Viṣṇu Purāṇa gives.", lines: [], path: [], actions: [a], autoAction: a, follow: ["Who rules Sutala?", "What is Mount Meru?", "Where is Jupiter in the sky?"] };
    }
    if (/\bconstellations?\b|\bmeteors?\b|\bshooting stars?\b|\bcomets?\b|\bnebulae?\b|\bbook of stars\b|\bzodiac (signs|stars)\b/.test(q) && !/nak[sṣ]h?atra/.test(q)) {
      const named = /\b(orion|leo|taurus|gemini|virgo|scorpius|perseids|geminids|leonids|quadrantids|orionids|lyrids|ursids)\b/.exec(q)?.[1], id = { orion: "ori", taurus: "tau", gemini: "gem", virgo: "vir", scorpius: "sco" }[named] || named || (/halley/.test(q) ? "1p-halley" : /hale.?bopp/.test(q) ? "c-1995-o1" : undefined);
      const a = { label: "✶ Open the Book of Stars", type: "stars", id };
      return { question: raw, kind: "stars", subject: null, headline: "The Book of Stars", lead: "The sky has 88 official constellations. The Book of Stars shows them all from real star positions, with 627 comets and their orbits, the nebulae, and the date of the next meteor shower.", lines: [], path: [], actions: [a], autoAction: a, follow: ["Where is Jupiter in the sky?", "Show me the fourteen worlds", "Who are the Seven Sages?"] };
    }
    const up = this._inSky(q, fq); if (up) { up.question = raw; return up; }
    const { ids, covered, padded } = this.entities(fq);
    let ents = ids;
    let guessed = [];
    // words that are part of a recognised name are not "topic" words
    const nameWords = new Set();
    for (const [s, e] of covered) for (const w of padded.slice(s, e).trim().split(" ")) nameWords.add(w);
    // no name at all: a well-matched moment ("the dice game") beats guessing at a misspelt name
    const sky = !ents.length && (has(q, SKY) || /\bsky\b/.test(q));
    const titled = /\b(god|goddess|lord|deity|king|queen|mother|father|teacher|guardian|keeper)s?\s+of\b/.test(q);
    if (!ents.length && !sky && !has(q, SURPRISE) && !titled && !this._groupIn(fq)) {
      const m = this._moments(fq, null, nameWords);
      if (m && m.strong) { m.question = raw; this.last = m.subject; m.follow = (m.follow || []).slice(0, 4); return m; }
    }
    if (!ents.length && !sky && !titled && !this._groupIn(fq)) {
      const g = this._guess(q, nameWords);
      // only trust a guess when the question has no other clear subject
      if (g.length) { ents = g.map((x) => x.id); guessed = g; }
    }
    let usedPronoun = false;
    if (!ents.length && this.last && q.split(" ").some((w) => PRONOUN.includes(w))) { ents = [this.last]; usedPronoun = true; }

    const ans = this._route(q, fq, ents, nameWords, raw) || this._none(raw);
    ans.question = raw;
    if (guessed.length && ans.kind !== "none") ans.note = `Reading “${guessed.map((g) => g.word).join("”, “")}” as ${guessed.map((g) => this._name(g.id)).join(", ")}.`;
    if (usedPronoun && ans.kind !== "none") ans.note = `About ${this._name(this.last)}, from your last question.`;
    if (ans.subject) this.last = ans.subject;
    ans.follow = (ans.follow || []).slice(0, 4);
    ans.actions = ans.actions || [];
    return ans;
  }

  _route(q, fq, ents, nameWords, raw) {
    const grp = this._groupIn(fq);
    if (grp && (!ents.length || has(q, ["who are", "list", "all", "name", "which are", "what are"]) || this._groupBeatsEntity(grp, fq, ents))) return this._group(grp);
    if (!ents.length || has(q, ["god of", "goddess of", "lord of", "deity of", "king of", "queen of"])) {
      const t = this._byTitle(q);
      if (t) return t;
    }
    if (!ents.length) {
      if (has(q, SKY) || /\bsky\b/.test(q)) { const s = this._sky(); if (s) return s; }
      if (has(q, SURPRISE)) return this._surprise();
      const m = this._moments(fq, null, nameWords);
      if (m) return m;
      return null;
    }
    const a = ents[0], b = ents[1];
    if (b) {
      if (has(q, COMPARE)) return this._compare(a, b);
      if (has(q, MEET)) { const m = this._met(a, b); if (m) return m; }
      if (has(q, CONNECT)) { const p = this._path(a, b); if (p) return p; }
    }
    const count = has(q, COUNT);
    if (b && has(q, OLDER)) { const o = this._older(a, b); if (o) return o; }
    if (has(q, TEACH)) { const t = this._teachers(a); if (t) return t; }
    const n = this.graph.get(a);
    if (has(q, REBIRTH)) { const r = this._relations(a, [["rebirth_of", "both"]], "births", "has no other birth recorded", count); if (r) return r; }
    if (has(q, FAMILY)) return this._family(a);
    if (has(q, SIBLING)) return this._siblings(a, count);
    const any = (r, dir) => this.graph.neighbors(a).some((x) => x.edge.relation === r && (!dir || x.dir === dir));
    if (has(q, FRIEND) && any("companion_of")) return this._relations(a, [["companion_of", "both"]], "companions & allies", "has no companions recorded", count);
    if (has(q, SERVE) && any("serves")) {
      const outward = /\b(does|did|whom|charioteer of|mount of|minister of|servant of)\b/.test(q) && any("serves", "out");
      return this._relations(a, [["serves", outward || !any("serves", "in") ? "out" : "in"]], outward || !any("serves", "in") ? "serves" : "served by", "has no servants recorded", count);
    }
    if (has(q, DESCENT) && a === "pitrs" && b) return this.ask("descended " + this._name(b)); // "ancestors" is also a name of the Pitṛs
    if (has(q, DESCENT) && any("descendant_of")) return this._relations(a, [["descendant_of", /ancestor|descended/.test(q) ? "out" : "in"]], /ancestor|descended/.test(q) ? "ancestors" : "descendants", "has no distant kin recorded", count);
    if (has(q, AVATAR)) return this._relations(a, [["avatar_of", "in"], ["incarnation_of", "in"]], "avatāras", "has no avatāras recorded", count)
      || this._relations(a, [["avatar_of", "out"], ["incarnation_of", "out"]], "an avatāra of", "is not recorded as anyone's avatāra", count);
    if (has(q, CONSORT)) return this._relations(a, [["consort_of", "both"]], "consorts", "has no consort recorded", count);
    if (has(q, PARENT)) return this._relations(a, [["child_of", "out"]], "parents", "has no parent recorded", count);
    if (has(q, CHILD)) return this._relations(a, [["child_of", "in"]], "children", "has no children recorded", count);
    if (has(q, DEVOTEE)) return this._relations(a, [["devotee_of", "in"]], "devotees", "has no devotees recorded", count);
    if (/\b(born under|birth ?star|janma ?nakshatra|nakshatra of|star of)\b/.test(q)) {
      const rel = (dir) => this.graph.neighbors(a).some((x) => x.edge.relation === "born_under" && x.dir === dir);
      if (rel("out")) {
        const r = this._relations(a, [["born_under", "out"]], "birth star", "has no birth star recorded", count);
        const star = this.graph.neighbors(a).find((x) => x.edge.relation === "born_under" && x.dir === "out")?.node.id;
        if (r && star && this.year?.openMansions) r.actions = [...(r.actions || []), { label: "☾ The 27 mansions", type: "year", id: "mansions/" + star }];
        return r;
      }
      if (rel("in") || this.graph.neighbors(a).some((x) => x.edge.relation === "presided_by" && x.dir === "out")) {
        const r = this._relations(a, [["born_under", "in"]], "born under it", "has no one recorded as born under it", count);
        if (r) { r.actions = [...(r.actions || []), { label: "☾ The 27 mansions", type: "year", id: "mansions/" + a }]; return r; }
      }
    }
    if (has(q, BIRTH)) { const m = this._pinned(a, /\b(born|birth|shapes|fashions|fashioned|emerges|emerge|arises|rises|created|springs|hatch|hatches|drawn)\b/, "How %s came to be"); if (m) return m; }
    if (has(q, SLAINBY) && !(has(q, SLAYS) && !q.includes(" by") && !q.startsWith("who"))) {
      const hasSlayer = this.graph.neighbors(a).some((nb) => (nb.edge.relation === "slays" && nb.dir === "in") || (nb.edge.relation === "slain_by" && nb.dir === "out"));
      if (!hasSlayer) { const life = this._life(a); if (life.length) return this._pinned(a, null, "How %s's story ends", life[life.length - 1]); }
      const r = this._relations(a, [["slays", "in"], ["slain_by", "out"]], "slain by", "has no recorded slayer", count);
      if (r) return r;
    }
    if (has(q, SLAYS)) return this._relations(a, [["slays", "out"], ["slain_by", "in"]], "slays", "has no recorded slayings", count);
    if (has(q, ENEMY)) return this._relations(a, [["enemy_of", "both"], ["slays", "both"], ["slain_by", "both"]], "foes", "has no recorded foes", count);
    if (has(q, PRESIDE)) {
      const rel = (dir) => this.graph.neighbors(a).some((x) => x.edge.relation === "presided_by" && x.dir === dir);
      if (rel("out")) return this._relations(a, [["presided_by", "out"]], "presiding deity", "has no presiding deity recorded", count);
      if (rel("in")) return this._relations(a, [["presided_by", "in"]], "presides over", "presides over no nakṣatra", count);
    }
    if (has(q, BOON)) return this._relations(a, [["boon", "both"]], "boons", "has no recorded boons", count);
    if (has(q, CURSE)) return this._relations(a, [["curse_consequence", "both"]], "curses", "has no recorded curses", count);
    if (has(q, APPEARS)) return this._relations(a, [["appears_in", "out"], ["narrated_in", "out"]], "appears in", "does not appear in a recorded text or story", count);
    if (has(q, AUTHOR)) return this._relations(a, [["appears_in", "in"]], "authors & figures", "has no recorded author", count, "figure");
    // a question about a moment in this being's life ("when did arjuna win draupadi", "rama exile")
    const m = this._moments(fq, a, nameWords, b);
    if (m && (m.strong || has(q, LIFE) || has(q, WHERE))) return m;
    if (has(q, WHERE) && n && PERSON.has(n.type)) { const w = this._places(a); if (w) return w; }
    if (has(q, LIFE) && this._life(a).length) return this._lifeAnswer(a);
    if (b) { const p = this._path(a, b); if (p) return p; }
    return this._summary(a);
  }

  // ---------- answers ----------

  _none(raw) {
    const sugg = this.graph.search(raw).slice(0, 6).map((r) => r.node.id);
    return {
      kind: "none", headline: "I could not find that in the cosmos yet",
      lead: "Try naming a deity, sage, text or story — or ask how two of them connect, who someone's family is, or what happened in their life.",
      lines: [], path: [], suggestions: sugg,
      follow: ["Who are Śiva's children?", "When did Arjuna win Draupadī?", "How is Hanumān connected to Bhīma?", "What is today's tithi?"],
    };
  }

  // shortest path between two nodes (undirected BFS)
  _path(a, b) {
    const chain = this._chain(a, b);
    if (!chain) {
      return {
        kind: "none", headline: `No thread between ${this._name(a)} and ${this._name(b)} yet`,
        lead: "They aren't linked in the current graph. Open either to explore outward.",
        lines: [], path: [], suggestions: [a, b],
      };
    }
    const lines = [];
    for (let i = 0; i < chain.length - 1; i++) {
      const u = chain[i], v = chain[i + 1];
      const edge = (this.graph.adjacency.get(u) || []).find((e) => e.other === v).edge;
      const phrase = edge.from === u ? FORWARD_LABEL[edge.relation] : INVERSE_LABEL[edge.relation];
      lines.push({ nodeId: v, text: `${this._name(u)} — ${phrase || edge.relation} — ${this._name(v)}`, note: edge.note || null, cites: edge.sources || [] });
    }
    const shared = this._shared(a, b);
    const follow = [];
    if (shared.length) follow.push(`Where did ${this._name(a)} and ${this._name(b)} meet?`);
    follow.push(`Compare ${this._name(a)} and ${this._name(b)}`);
    if (this._life(a).length) follow.push(`Life of ${this._name(a)}`);
    return {
      kind: "path", subject: a, headline: `How ${this._name(a)} connects to ${this._name(b)}`,
      lead: `${chain.length - 1} step${chain.length - 1 > 1 ? "s" : ""} along the thread:`,
      lines, path: chain, suggestions: [],
      actions: [{ label: "⇄ Compare them", type: "compare", a, b }],
      follow,
    };
  }
  _chain(a, b) {
    const prev = new Map([[a, null]]);
    const queue = [a];
    while (queue.length) {
      const u = queue.shift();
      if (u === b) break;
      for (const { other } of this.graph.adjacency.get(u) || []) if (!prev.has(other)) { prev.set(other, u); queue.push(other); }
    }
    if (!prev.has(b)) return null;
    const chain = [];
    for (let x = b; x != null; x = prev.get(x)) chain.unshift(x);
    return chain;
  }

  // a relation lookup over one or more [relation, direction] pairs
  _relations(id, specs, label, emptyMsg, count, nodeType) {
    const self = this.graph.get(id);
    const seen = new Set();
    const lines = [];
    for (const nb of this.graph.neighbors(id)) {
      const ok = specs.some(([rel, dir]) => nb.edge.relation === rel && (dir === "both" || nb.dir === dir));
      if (!ok || (nodeType && nb.node.type !== nodeType) || seen.has(nb.node.id)) continue;
      seen.add(nb.node.id);
      lines.push({ nodeId: nb.node.id, text: nb.node.name, note: nb.edge.note || null, cites: nb.edge.sources || [] });
    }
    if (!lines.length) {
      if (label === "avatāras") return null; // let the caller try the other direction
      return this._summary(id, `${self.name} ${emptyMsg}.`);
    }
    const headline = count ? `${self.name} — ${lines.length} ${label}` : `${self.name}: ${label} (${lines.length})`;
    return {
      kind: "relation", subject: id, headline,
      lead: count ? `The cited threads record ${lines.length}:` : null,
      lines, path: [id, ...lines.slice(0, 6).map((l) => l.nodeId)], suggestions: [],
      actions: this._actionsFor(id),
      follow: this._followFor(id, label),
    };
  }

  _kin(id) {
    const parents = [], children = [], consorts = [], births = [];
    for (const nb of this.graph.neighbors(id)) {
      const r = nb.edge.relation;
      if (r === "child_of" && nb.dir === "out") parents.push(nb);
      else if (r === "child_of" && nb.dir === "in") children.push(nb);
      else if (r === "consort_of") consorts.push(nb);
      else if (r === "rebirth_of") births.push(nb);
    }
    const sib = new Map();
    for (const nb of this.graph.neighbors(id)) if (nb.edge.relation === "sibling_of") sib.set(nb.node.id, { ...nb });
    for (const p of parents) for (const nb of this.graph.neighbors(p.node.id)) {
      if (nb.edge.relation === "child_of" && nb.dir === "in" && nb.node.id !== id && !sib.has(nb.node.id)) sib.set(nb.node.id, { ...nb, via: p.node });
    }
    const uniq = (arr) => { const s = new Set(); return arr.filter((x) => !s.has(x.node.id) && s.add(x.node.id)); };
    return { parents: uniq(parents), children: uniq(children), consorts: uniq(consorts), births: uniq(births), siblings: [...sib.values()] };
  }

  _siblings(id, count) {
    const k = this._kin(id);
    if (!k.siblings.length) return this._summary(id, `${this._name(id)} has no siblings recorded${k.parents.length ? "" : " (no parents are recorded either)"}.`);
    const lines = k.siblings.map((s) => ({ nodeId: s.node.id, text: s.node.name, note: s.via ? `also a child of ${s.via.name}` : (s.edge.note || "named as brother or sister"), cites: s.edge.sources || [] }));
    return {
      kind: "relation", subject: id, headline: count ? `${this._name(id)} — ${lines.length} siblings` : `${this._name(id)}: siblings (${lines.length})`,
      lead: "Beings who share a parent or are named as brother or sister:", lines, path: [id, ...lines.slice(0, 6).map((l) => l.nodeId)],
      actions: this._actionsFor(id), follow: this._followFor(id, "siblings"),
    };
  }

  _family(id) {
    const k = this._kin(id);
    const lines = [];
    const add = (group, arr, notef) => { for (const nb of arr) lines.push({ nodeId: nb.node.id, text: nb.node.name, group, note: notef ? notef(nb) : (nb.edge.note || null), cites: nb.edge.sources || [] }); };
    add("Parents", k.parents);
    add("Siblings", k.siblings, (s) => (s.via ? `through ${s.via.name}` : (s.edge.note || null)));
    add("Consorts", k.consorts);
    add("Children", k.children);
    add("Other births", k.births);
    if (!lines.length) return this._summary(id, `${this._name(id)} has no family recorded in the cited threads.`);
    return {
      kind: "family", subject: id, headline: `The family of ${this._name(id)}`,
      lead: [k.parents.length && `${k.parents.length} parent${k.parents.length > 1 ? "s" : ""}`, k.siblings.length && `${k.siblings.length} sibling${k.siblings.length > 1 ? "s" : ""}`,
        k.consorts.length && `${k.consorts.length} consort${k.consorts.length > 1 ? "s" : ""}`, k.children.length && `${k.children.length} child${k.children.length > 1 ? "ren" : ""}`].filter(Boolean).join(" · "),
      lines, path: [id, ...lines.slice(0, 7).map((l) => l.nodeId)],
      actions: this._actionsFor(id), follow: this._followFor(id, "family"),
    };
  }

  // ---------- the timeline ----------

  _life(id) { return this.graph.lives ? this.graph.lives.of(id) : []; }
  _era(ev) { return this.graph.lives?.eras.find((e) => e.id === ev.era); }
  _evLine(ev, person) {
    const era = this._era(ev);
    const others = ev.who.filter((w) => w !== person).slice(0, 4).map((w) => this._name(w));
    const bits = [era?.name, ev.place && this._name(ev.place), others.length && "with " + others.join(", ")].filter(Boolean);
    return { eventId: ev.id, person: person || ev.who[0], text: ev.title, sub: bits.join(" · "), note: ev.summary || null, cites: ev.sources || [], who: ev.who };
  }
  _shared(a, b) { return this._life(a).filter((ev) => ev.who.includes(b)); }

  _lifeAnswer(id) {
    const life = this._life(id);
    const n = this.graph.get(id);
    const met = new Set(); for (const ev of life) for (const w of ev.who) if (w !== id) met.add(w);
    const pick = life.length <= 8 ? life : [...life.slice(0, 3), ...pickSpread(life.slice(3, -2), 3), ...life.slice(-2)];
    const first = this._era(life[0]), last = this._era(life[life.length - 1]);
    return {
      kind: "life", subject: id, headline: `The life of ${n.name}`,
      lead: `${life.length} cited moment${life.length > 1 ? "s" : ""}${first ? `, from ${first.name}${last && last !== first ? " to " + last.name : ""}` : ""} · meets ${met.size} being${met.size === 1 ? "" : "s"}.${life.length > pick.length ? " Highlights:" : ""}`,
      lines: pick.map((ev) => this._evLine(ev, id)),
      path: [id],
      actions: [{ label: `⏳ Open the timeline · ${life.length}`, type: "lifeline", id }, ...this._actionsFor(id)],
      follow: this._followFor(id, "life"),
    };
  }

  // moments whose words match the question; `person` narrows to one being's life
  _moments(fq, person, nameWords, other) {
    const L = this.graph.lives; if (!L) return null;
    const terms = fq.split(" ").filter((w) => w.length >= 3 && !STOP_F.has(w) && !nameWords.has(w) && !ALL_INTENT_F.has(w));
    const pool = person ? this._life(person) : L.events;
    if (!pool.length) return null;
    const scored = [];
    for (const ev of pool) {
      if (!ev._askT) { ev._askT = fold(ev.en[0]); ev._askS = fold(ev.en[1] || ""); }
      let s = 0;
      for (const t of terms) {
        const stem = t.length > 5 ? t.slice(0, -1) : t;
        if (ev._askT.includes(stem)) s += 3; else if (ev._askS.includes(stem)) s += 1;
      }
      if (other && ev.who.includes(other)) s += 4;
      if (s > 0) scored.push({ ev, s });
    }
    if (!scored.length) return null;
    scored.sort((x, y) => y.s - x.s || x.ev.t - y.ev.t);
    const top = scored[0].s;
    const keep = scored.filter((x) => x.s >= Math.max(1, top - 2)).slice(0, 6).map((x) => x.ev);
    const strong = top >= 3;
    const single = keep.length === 1 || top >= 6 || (top >= 3 && (scored[1]?.s ?? 0) < top);
    if (!person && !strong) return null;
    const lead0 = keep[0];
    const subject = person || lead0.who[0];
    return {
      kind: "moments", subject, strong,
      headline: single ? lead0.title : person ? `Moments in the life of ${this._name(person)}` : "Moments in the timeline",
      lead: single ? lead0.summary : null,
      cites: single ? lead0.sources : null,
      lines: (single ? keep.slice(1) : keep).map((ev) => ({ ...this._evLine(ev, person || ev.who[0]), group: single ? "Related moments" : null })),
      path: lead0.who.slice(0, 6),
      actions: [{ label: "⏳ See it on the timeline", type: "moment", ev: lead0.id, id: subject }, { label: "◎ Show them on the map", type: "frame", ids: lead0.who }],
      follow: this._followFor(subject, "moments"),
    };
  }

  // one particular moment of a life: the first matching `re`, or `ev` itself
  _pinned(id, re, title, ev) {
    const life = this._life(id);
    if (!ev) ev = life.find((e) => re.test(norm(e.en[0]))) || life.find((e) => re.test(norm(e.en[1] || "")));
    if (!ev) return null;
    const i = life.indexOf(ev);
    const around = [life[i - 1], life[i + 1]].filter(Boolean);
    return {
      kind: "moments", subject: id, headline: `${title.replace("%s", this._name(id))}: ${ev.title}`,
      lead: ev.summary, cites: ev.sources,
      lines: around.map((e, k) => ({ ...this._evLine(e, id), group: e === life[i - 1] ? "Just before" : "Just after" })),
      path: ev.who.slice(0, 6),
      actions: [{ label: "⏳ See it on the timeline", type: "moment", ev: ev.id, id }, { label: "◎ Show them on the map", type: "frame", ids: ev.who }],
      follow: this._followFor(id, "moments"),
    };
  }

  _met(a, b) {
    const shared = this._shared(a, b);
    if (!shared.length) return null;
    return {
      kind: "moments", subject: a,
      headline: `${this._name(a)} and ${this._name(b)}: where their stories cross`,
      lead: `${shared.length} shared moment${shared.length > 1 ? "s" : ""} in the cited timeline:`,
      lines: shared.map((ev) => this._evLine(ev, a)),
      path: [a, b],
      actions: [{ label: "⏳ See it on the timeline", type: "moment", ev: shared[0].id, id: a }, { label: "⇄ Compare them", type: "compare", a, b }],
      follow: [`How is ${this._name(a)} connected to ${this._name(b)}?`, `Life of ${this._name(b)}`, `Family of ${this._name(a)}`],
    };
  }

  _places(id) {
    const byPlace = new Map();
    for (const ev of this._life(id)) if (ev.place && this.graph.get(ev.place)) {
      if (!byPlace.has(ev.place)) byPlace.set(ev.place, []);
      byPlace.get(ev.place).push(ev);
    }
    if (!byPlace.size) return null;
    const lines = [...byPlace].map(([pid, evs]) => ({ nodeId: pid, text: this._name(pid), sub: evs.map((e) => e.title).join(" · "), cites: evs[0].sources || [] }));
    return {
      kind: "relation", subject: id, headline: `Where ${this._name(id)}'s story happens`,
      lead: `${lines.length} place${lines.length > 1 ? "s" : ""} named in the cited moments:`,
      lines, path: [id, ...lines.slice(0, 6).map((l) => l.nodeId)],
      actions: this._actionsFor(id), follow: this._followFor(id, "places"),
    };
  }

  _compare(a, b) {
    return {
      kind: "compare", subject: a, headline: `${this._name(a)} ⇄ ${this._name(b)}`,
      lead: "Opening them side by side…", lines: [], path: [a, b],
      actions: [{ label: "⇄ Compare them", type: "compare", a, b }], autoAction: { type: "compare", a, b },
      follow: [`How is ${this._name(a)} connected to ${this._name(b)}?`, `Where did ${this._name(a)} and ${this._name(b)} meet?`],
    };
  }

  // "where is Saturn in the sky", "show me the Seven Sages", "is Venus up tonight": the Living Sky answers
  _inSky(q, fq) {
    const seek = /\b(in the (night )?sky|(up|visible|out) (now|tonight)|where can i see|show me|find|point (me )?to)\b/.test(q);
    const word = Object.keys(IN_SKY).find((w) => (` ${fq} `).includes(` ${w} `));
    let id = word ? IN_SKY[word] : null;
    if (!id && /\bin the (night )?sky\b|\b(up|visible|out) (now|tonight)\b/.test(q)) id = this.entities(fq).ids.find((x) => SKY_IDS.has(x)) || null;
    if (!id && /\b(living|night|real) sky\b|\b(show|open|see)( me)? the (sky|stars)\b|\bstars (are )?(up )?(now|tonight)\b/.test(q)) return this._toSky(null);
    if (!id || !(seek || (word && /\bwhere\b/.test(q)))) return null;
    return this._toSky(id);
  }
  _toSky(id) {
    const n = id && this.graph.get(id), a = { label: "☾ Open the Living Sky", type: "sky", id };
    return { kind: "sky", subject: n ? n.id : null, headline: n ? `${n.name}, in the sky above you` : "The sky above you, now",
      lead: "The Living Sky shows the true place of the stars and grahas for this hour, worked out in your browser. Choose your place at the foot of the view.",
      lines: [], path: [], actions: [a], autoAction: a, follow: ["Where is Jupiter in the sky?", "Show me the pole star", "What is today's tithi?"] };
  }

  _sky() {
    if (!this.sky) return null;
    const s = this.sky();
    const nk = this.graph.get(s.nakshatra);
    const lines = [];
    if (nk) lines.push({ nodeId: nk.id, text: `Moon in ${nk.name}`, note: this.graph.about(nk).split(/(?<=[.!?।])\s+/)[0] || null, cites: nk.sources || [] });
    const lords = nk ? this.graph.neighbors(nk.id).filter((x) => x.edge.relation === "presided_by" && x.dir === "out") : [];
    for (const x of lords) lines.push({ nodeId: x.node.id, text: `Presiding deity: ${x.node.name}`, note: x.edge.note || null, cites: x.edge.sources || [] });
    const fest = this.year?.ready ? this.year.next() : null;
    return {
      kind: "sky", subject: nk ? nk.id : null, headline: `Today: ${s.paksha} ${s.tithi}`,
      lead: `Tithi ${s.tithiIndex} of 30 · the Moon is ${Math.round(s.illumination * 100)}% lit and ${s.waxing ? "waxing" : "waning"}${s.observance ? ` · ${s.observance}` : ""}. Computed in your browser (Lahiri ayanāṃśa) — near a boundary it may be off by a few minutes.`,
      lines, path: nk ? [nk.id] : [],
      actions: nk ? [{ label: "✧ See the sky now", type: "sky", id: "chandra" }, ...(this.year?.openToday ? [{ label: "☀ Today's Pañcāṅga", type: "year", id: "today" }] : []), { label: "◎ Find it on the map", type: "open", id: nk.id }, ...(this.year?.openMansions ? [{ label: "☾ The 27 mansions", type: "year", id: "mansions/" + nk.id }] : [])] : [],
      follow: nk ? [`Who is ${nk.name}?`, ...lords.slice(0, 1).map((x) => `Who is ${x.node.name}?`), fest ? `When is ${fest.fest.name.split(" · ")[0]}?` : "Who are the children of Candra?", "Surprise me"] : [],
    };
  }

  _festival(q, fq) {
    const y = this.year; if (!y?.ready) return null;
    // the day's hours — sunrise, moonrise, Rāhu-kāla, the whole pañcāṅga
    if (/\b(pan?ch?ang\w*|rahu ?ka+l\w*|sun ?(rise|set)|moon ?(rise|set)|abhijit|brahma ?muhu?rt\w*)\b/.test(q) && !/\b(abhimanyu|born)\b/.test(q)) {
      const { place, p, time } = y.today(), where = place.id === "me" ? "where you are" : `at ${place.name}`, span = ([a, b]) => `${time(a)} – ${time(b)}`;
      const t = (x) => ({ text: x, note: null, cites: [] });
      return {
        kind: "festival", headline: "Today's Pañcāṅga",
        lead: `${p.polar ? "The Sun does not rise and set today" : `Sunrise ${time(p.sunrise)}, sunset ${time(p.sunset)}`} ${where}. Worked out in your browser; other almanacs can differ by a few minutes.`,
        lines: [t(`Moonrise ${time(p.moonrise, p.sunrise)} · moonset ${time(p.moonset, p.sunrise)}`), t(`Rāhu-kāla ${span(p.rahu)}`),
          t(p.abhijit ? `Abhijit ${span(p.abhijit)}` : "No Abhijit — it is not counted on Wednesdays"), t(`Brahma-muhūrta ${span(p.brahma)}`)],
        path: [], actions: [{ label: "☀ Open today's Pañcāṅga", type: "year", id: "today" }],
        follow: ["What is today's tithi?", "When is the next Ekādaśī?", "What is the next festival?"],
      };
    }
    // "what is my nakshatra / birth star" — the answer needs a birthday, which stays on this device
    if (/\b(my|mine)\b.*\b(nakshatra|naksatra|birth ?star|janma|star|tithi|lunar birthday|rashi|moon sign)\b|\b(am i|was i|i was)\b.*\b(born|star)\b|^\s*(what is |whats )?(my |a )?(birth ?star|janma ?nakshatra)\s*\??\s*$/.test(fq)) {
      return {
        kind: "festival", headline: "Your birth star",
        lead: "Your janma-nakṣatra is the mansion the Moon held when you were born; with it come the tithi and lunar month of your birth, and a lunar birthday that moves through the solar calendar each year. Give your date of birth in the Sacred Year — it is worked out in your browser and never sent anywhere.",
        lines: [], path: [],
        actions: [{ label: "✦ Find my birth star", type: "year", id: "me" }],
        follow: ["What is today's tithi?", "What is the next festival?", "Who rules Rohiṇī?"],
      };
    }
    const ask = /\b(when|date|festival|festivals|celebrat\w*|next|upcoming|kept|observed|falls?|days? (until|to|till)|how long|this (month|year)|utsava|parva)\b/.test(q);
    const evs = y.obsEvents ? [...y.events(), ...y.obsEvents()].sort((p, r) => p.date - r.date) : y.events();
    const words = (t) => fold(t).replace(/[^a-z0-9 ]+/g, " ").trim();
    const fqw = " " + words(fq) + " ";
    let hit = null;
    for (const e of evs) {
      const names = [...e.fest.name.split(/\s*·\s*/), ...(e.fest.aka || [])].map(words).filter((x) => x.length > 2);
      const m = names.find((nm) => fqw.includes(" " + nm + " "));
      if (m && (ask || fqw.trim() === m)) { hit = e; break; }
    }
    const hi = this.graph.hindi, F = (fest, k) => (hi && this.graph.fest(fest, k)) || fest[k];
    const told = (e) => `${fmt(e.date)}${e.month ? `, ${toDevanagari(`${e.month.name} ${tithiName(e.fest.tithi)}`)}` : ""}। ${F(e.fest, "why")} गणना आपके ब्राउज़र में हुई है; क्षेत्र के अनुसार एक दिन का अंतर हो सकता है।`;
    const fmt = (d) => d.toLocaleDateString(dateLoc(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const days = (d) => Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
    const when = (n) => hi ? (n === 0 ? "आज" : n === 1 ? "कल" : `${n} दिन में`) : n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
    const lineFor = (e) => {
      const lead = this.graph.get(e.fest.nodes[0]);
      return { nodeId: lead?.id, text: `${F(e.fest, "name")} — ${fmt(e.date)} (${when(days(e.date))})`, note: F(e.fest, "why"), cites: [] };
    };
    if (hit) {
      const ids = hit.fest.nodes.filter((id) => this.graph.get(id));
      const n = days(hit.date);
      const lines = ids.map((id) => { const b = this.graph.get(id); return { nodeId: id, text: b.name, note: this.graph.about(b).split(/(?<=[.!?।])\s+/)[0] || null, cites: b.sources || [] }; });
      return {
        kind: "festival", subject: ids[0], headline: hi ? `${F(hit.fest, "name").split(" · ")[0]}: ${when(n)}` : `${hit.fest.name.split(" · ")[0]} is ${when(n)}`,
        lead: hi ? told(hit) : `${fmt(hit.date)}${hit.month ? ` — ${hit.month.name} ${tithiName(hit.fest.tithi)}` : ` — the Sun enters ${RASHI[hit.fest.solar]}`}. ${hit.fest.why}${hit.fest.note ? " " + hit.fest.note : ""} Computed in your browser; regional calendars can differ by a day.`,
        lines, path: ids.slice(0, 1),
        actions: [{ label: "🪔 Open in the Sacred Year", type: "year", id: hit.fest.id }],
        follow: ["What is the next festival?", ...ids.slice(0, 2).map((id) => `Who is ${this._name(id)}?`), "What is today's tithi?"],
      };
    }
    // "when is the next ekadashi / full moon / new moon"
    const qq = q + " " + fq; // "full moon" folds to "ful mun", so test the plain words too
    const kindQ = /\b(ekadashi|ekadasi|ekadashis)\b/.test(qq) ? "ekadashi" : /\b(purnima|full moon|full moons)\b/.test(qq) ? "purnima" : /\b(amavasya|amavasi|new moon|new moons)\b/.test(qq) ? "amavasya" : null;
    if (kindQ && /\b(when|next|upcoming|date|coming)\b/.test(q)) {
      const T = { ekadashi: [11, 26], purnima: [15], amavasya: [30] }[kindQ];
      const ahead = evs.filter((e) => e.fest.solar == null && T.includes(e.fest.tithi));
      const first = ahead[0];
      if (first) {
        const n = days(first.date);
        const label = { ekadashi: "Ekādaśī", purnima: "full moon", amavasya: "new moon" }[kindQ];
        return {
          kind: "festival", subject: first.fest.nodes[0], headline: hi ? `${{ ekadashi: "अगली एकादशी", purnima: "अगली पूर्णिमा", amavasya: "अगली अमावस्या" }[kindQ]}: ${F(first.fest, "name").split(" · ")[0]}, ${when(n)}` : `The next ${label}: ${first.fest.name.split(" · ")[0]} — ${when(n)}`,
          lead: hi ? told(first) : `${fmt(first.date)} — ${first.month ? `${first.month.name} ${tithiName(first.fest.tithi)}` : ""}. ${first.fest.why} Computed in your browser; regional calendars can differ by a day.`,
          lines: ahead.slice(1, 5).map(lineFor), path: [],
          actions: [{ label: "🪔 Open in the Sacred Year", type: "year", id: first.fest.id }],
          follow: ["What is the next festival?", "What is today's tithi?", "What is my birth star?"],
        };
      }
    }
    if (!/\b(festival|festivals|utsava|parva)\b/.test(q)) return null;
    // "festivals at Puri", "what festivals are kept in Kashi"
    if (y.forPlace) {
      const { ids } = this.entities(fq);
      const pl = ids.map((id) => this.graph.get(id)).find((n) => n && y.forPlace(n.id).length);
      if (pl) {
        const list = y.forPlace(pl.id);
        return {
          kind: "festival", subject: pl.id, headline: `Festivals kept at ${pl.name}`,
          lead: `Where these are kept above all — each on its true day, computed in your browser.`,
          lines: list.map(lineFor), path: [pl.id],
          actions: [{ label: "🪔 Open in the Sacred Year", type: "year", id: list[0].fest.id }, { label: "◎ Open on the map", type: "open", id: pl.id }],
          follow: list.slice(0, 2).map((e) => `When is ${e.fest.name.split(" · ")[0]}?`).concat([`Who is worshipped at ${pl.name}?`]),
        };
      }
    }
    let list = evs.filter((e, i, a) => a.findIndex((o) => o.fest.id === e.fest.id) === i);
    let head = "The festivals ahead";
    if (/this month|month/.test(q)) { const cut = Date.now() + 31 * 864e5; list = list.filter((e) => e.date.getTime() < cut); head = "Festivals in the next month"; }
    else if (/\bnext\b|upcoming|coming|soon/.test(q)) { list = list.slice(0, 4); head = list[0] ? (hi ? `आगामी: ${F(list[0].fest, "name").split(" · ")[0]}, ${when(days(list[0].date))}` : `Next: ${list[0].fest.name.split(" · ")[0]} — ${when(days(list[0].date))}`) : ""; }
    else list = list.slice(0, 8);
    if (!list.length) return null;
    return {
      kind: "festival", subject: list[0].fest.nodes[0], headline: head,
      lead: "Each on the day whose sunrise (or noon, dusk, midnight, as its custom asks) sees its tithi — computed in your browser.",
      lines: list.map(lineFor), path: [],
      actions: [{ label: "🪔 The whole Sacred Year", type: "year", id: list[0].fest.id }],
      follow: list.slice(0, 3).map((e) => `When is ${e.fest.name.split(" · ")[0]}?`),
    };
  }

  _surprise() {
    const pool = this.graph.all().filter((n) => n.media?.image && !n.media.related && (PERSON.has(n.type) || n.type === "story") && n.description);
    const n = pool[Math.floor(Math.random() * pool.length)];
    const a = this._summary(n.id);
    a.headline = "✦ " + a.headline;
    a.follow = [...(a.follow || []).slice(0, 3), "Surprise me"];
    return a;
  }

  // a being or text, in a few lines
  _summary(id, prefixNote) {
    const n = this.graph.get(id);
    const k = PERSON.has(n.type) ? this._kin(id) : null;
    const life = this._life(id);
    const facts = [];
    if (k) {
      if (k.parents.length) facts.push(`child of ${k.parents.slice(0, 2).map((x) => x.node.name).join(" & ")}`);
      if (k.consorts.length) facts.push(`consort of ${k.consorts.slice(0, 2).map((x) => x.node.name).join(", ")}${k.consorts.length > 2 ? "…" : ""}`);
      if (k.children.length) facts.push(`${k.children.length} child${k.children.length > 1 ? "ren" : ""}`);
    }
    if (life.length) facts.push(`${life.length} moment${life.length > 1 ? "s" : ""} in the timeline`);
    const lines = [];
    const seen = new Set();
    const nbrs = [...this.graph.neighbors(id)].sort((x, y) => (this._weight(y.node.id) - this._weight(x.node.id)));
    for (const nb of nbrs) {
      if (seen.has(nb.node.id)) continue; seen.add(nb.node.id);
      lines.push({ nodeId: nb.node.id, text: `${nb.label} → ${nb.node.name}`, cites: nb.edge.sources || [] });
      if (lines.length >= 6) break;
    }
    const desc = this.graph.about(n);
    return {
      kind: "summary", subject: id, headline: n.name,
      lead: prefixNote ? `${prefixNote} ${desc.split(/(?<=[.!?।])\s+/).slice(0, 2).join(" ")}` : desc,
      facts, cites: n.sources || [], image: n.media?.image || null,
      lines, path: [id], suggestions: [],
      actions: this._actionsFor(id, true),
      follow: this._followFor(id, "summary"),
    };
  }

  // ---------- groups, titles, teachers, who came first ----------

  _groupIn(fq) {
    const padded = ` ${fq} `;
    let best = null;
    for (const g of this.groups) for (const w of g.words) if (padded.includes(` ${w} `) && (!best || w.length > best.len)) best = { g, len: w.length };
    return best?.g || null;
  }
  // "the Pāṇḍavas" names a group even though "Pāṇḍu" also matches a being
  _groupBeatsEntity(g, fq, ents) { return ents.every((id) => g.ids.includes(id)); }

  _group(g) {
    const lines = g.ids.map((id) => {
      const n = this.graph.get(id);
      return { nodeId: id, text: n.name, note: (n.epithets && n.epithets[0]) || null, cites: n.sources?.slice(0, 1) || [] };
    });
    return {
      kind: "relation", subject: g.ids[0], headline: g.key === "dashavatara" ? `The avatāras of Viṣṇu (${lines.length})` : `${g.name} (${lines.length})`,
      lead: null, lines, path: g.ids.slice(0, 12),
      actions: [{ label: "◎ Show them all on the map", type: "frame", ids: g.ids }],
      follow: g.ids.slice(0, 3).map((id) => `Who is ${this._name(id)}?`),
    };
  }

  // "god of fire", "goddess of wealth", "teacher of the princes" → the being whose title says so
  _byTitle(q) {
    const m = /\b(god|goddess|lord|deity|king|queen|mother|father|teacher|guardian|keeper)s?\s+of\s+(?:the\s+)?([a-z ]+)/.exec(q);
    if (!m) return null;
    const role = m[1], topicW = m[2].split(" ").filter((w) => w.length >= 3 && !STOP.has(w)).slice(0, 3);
    if (!topicW.length) return null;
    const SYN = { wealth: ["wealth", "fortune", "prosperity", "abundance"], fortune: ["fortune", "wealth", "prosperity"], knowledge: ["knowledge", "learning", "wisdom", "speech"],
      learning: ["learning", "knowledge", "wisdom"], wisdom: ["wisdom", "knowledge", "learning"], death: ["death", "dead", "dharma"], war: ["war", "battle"], rain: ["rain", "storm", "thunder"],
      love: ["love", "desire"], wind: ["wind", "air"], sea: ["sea", "ocean", "waters"], water: ["water", "waters", "ocean"], beginnings: ["beginnings", "obstacles"], obstacles: ["obstacles", "beginnings"],
      destruction: ["destruction", "destroyer", "dissolution"], creation: ["creation", "creator"], preservation: ["preservation", "preserver", "sustainer"], sun: ["sun"], moon: ["moon"], snakes: ["serpents", "snakes", "nagas"] };
    const topics = topicW.flatMap((w) => SYN[w] || [w.replace(/s$/, ""), w]);
    const female = role === "goddess" || role === "queen" || role === "mother";
    const scored = [];
    for (const n of this.graph.all()) {
      if (!PERSON.has(n.type)) continue;
      const ep = (n.epithets || []).map((e) => e.toLowerCase());
      const d0 = (n.description || "").split(/(?<=[.!?])\s+/)[0].toLowerCase();
      let s = 0;
      for (const t of topics) {
        if (ep.some((e) => new RegExp(`\\b(god|goddess|lord|deity|king|queen|mother|father|teacher|keeper|guardian|ruler|master)\\w* of (the )?${t}`).test(e))) s += 6;
        else if (ep.some((e) => e.includes(t))) s += 3;
        else if (d0.includes(t)) s += 1;
      }
      if (!s) continue;
      if (female && /\b(goddess|she|her|consort)\b/.test(d0 + " " + ep.join(" "))) s += 2;
      if (!female && role === "god" && /\bgoddess\b/.test(d0)) s -= 2;
      s += Math.min(this._weight(n.id), 30) / 30;
      scored.push({ n, s });
    }
    scored.sort((a, b) => b.s - a.s);
    if (!scored.length || scored[0].s < 3) return null;
    const top = scored[0].n;
    const ans = this._summary(top.id);
    ans.headline = `${top.name} — ${(top.epithets || [])[0] || role + " of " + m[2]}`;
    const others = scored.slice(1, 4).filter((x) => x.s >= 3);
    if (others.length) ans.suggestions = others.map((x) => x.n.id);
    return ans;
  }

  _teachers(id) {
    const RE = /\b(teach|teaches|taught|teacher|guru|preceptor|disciple|pupil|student|learns?|learned|instruct|instructs|instructed|lesson|initiat\w*|weapons? from|trains?|trained)\b/i;
    const lines = [];
    const seen = new Set();
    for (const nb of this.graph.neighbors(id)) {
      const ep = (nb.node.epithets || []).join(" ") + " " + (nb.edge.note || "");
      if (/\b(teacher|guru|preceptor|instructor)\b/i.test(ep) && !seen.has(nb.node.id)) { seen.add(nb.node.id); lines.push({ nodeId: nb.node.id, text: nb.node.name, note: (nb.node.epithets || []).find((e) => /teacher|guru|preceptor/i.test(e)) || nb.edge.note, cites: nb.edge.sources || [] }); }
    }
    const evs = this._life(id).filter((ev) => RE.test(ev.en[0] + " " + (ev.en[1] || "")));
    for (const ev of evs) lines.push({ ...this._evLine(ev, id), group: "Moments of learning" });
    if (!lines.length) return null;
    return {
      kind: "relation", subject: id, headline: `${this._name(id)}: teachers & lessons`,
      lead: "From the cited threads and timeline:", lines,
      path: [id, ...lines.filter((l) => l.nodeId).map((l) => l.nodeId).slice(0, 5)],
      actions: this._actionsFor(id, true), follow: this._followFor(id, "teachers"),
    };
  }

  _older(a, b) {
    const YUGA = { "satya-yuga": 0, "treta-yuga": 1, "dvapara-yuga": 2, "kali-yuga": 3 };
    const when = (id) => {
      const life = this._life(id);
      if (life.length) return { t: life[0].t, label: this._era(life[0])?.name, ev: life[0] };
      const y = this.graph.get(id)?.yuga;
      return y in YUGA ? { t: YUGA[y] * 2, label: this._name(y) } : null;
    };
    const wa = when(a), wb = when(b);
    if (!wa || !wb) return null;
    const [first, second] = wa.t <= wb.t ? [[a, wa], [b, wb]] : [[b, wb], [a, wa]];
    const same = Math.abs(wa.t - wb.t) < 0.02;
    const lines = [first, second].map(([id, w]) => w.ev ? { ...this._evLine(w.ev, id), group: this._name(id) + " first appears" } : { nodeId: id, text: this._name(id), sub: w.label });
    return {
      kind: "moments", subject: first[0],
      headline: same ? `${this._name(a)} and ${this._name(b)} appear together` : `${this._name(first[0])} comes first`,
      lead: same ? `Both first appear in ${first[1].label}.` : `${this._name(first[0])} first appears in ${first[1].label}; ${this._name(second[0])} in ${second[1].label}. (By the order of the cited timeline — the traditions' own chronology, not history.)`,
      lines, path: [first[0], second[0]],
      actions: [{ label: "⇄ Compare them", type: "compare", a, b }],
      follow: [`How is ${this._name(a)} connected to ${this._name(b)}?`, `Life of ${this._name(first[0])}`],
    };
  }

  // ---------- helpers ----------

  _actionsFor(id, withTimeline) {
    const out = [];
    const life = this._life(id);
    if (withTimeline && life.length) out.push({ label: `⏳ Timeline · ${life.length}`, type: "lifeline", id });
    if (this.atlas?.hasJourney(id)) out.push({ label: "🗺 Follow the journey", type: "atlas-journey", id });
    if (this.atlas?.hasPlace(id)) out.push({ label: "📍 On the Sacred Atlas", type: "atlas", id });
    out.push({ label: "◎ Open on the map", type: "open", id });
    return out;
  }

  // follow-up questions that are known to have answers (never suggest an empty one)
  _followFor(id, from) {
    const name = this._name(id);
    const n = this.graph.get(id);
    const out = [];
    const k = n && PERSON.has(n.type) ? this._kin(id) : null;
    if (from !== "life" && this._life(id).length) out.push(`Life of ${name}`);
    if (k && from !== "family" && (k.parents.length + k.children.length + k.consorts.length + k.siblings.length) >= 2) out.push(`Family of ${name}`);
    const rel = (r, d) => this.graph.neighbors(id).some((nb) => nb.edge.relation === r && (d === "both" || nb.dir === d));
    if (from !== "slain by" && (rel("slays", "in") || rel("slain_by", "out"))) out.push(`Who slew ${name}?`);
    if (from !== "slays" && (rel("slays", "out") || rel("slain_by", "in"))) out.push(`Whom did ${name} slay?`);
    if (from !== "avatāras" && rel("avatar_of", "in")) out.push(`Avatāras of ${name}`);
    if (from !== "devotees" && rel("devotee_of", "in")) out.push(`Devotees of ${name}`);
    if (from !== "places" && this._life(id).some((ev) => ev.place)) out.push(`Where did ${name} go?`);
    // and a thread to someone famous they're not obviously next to
    const far = ["shiva", "vishnu", "krishna", "rama", "devi", "hanuman", "ganesha"].find((x) => x !== id && this.graph.get(x) && !this.graph.neighbors(id).some((nb) => nb.node.id === x));
    if (far) out.push(`How is ${name} connected to ${this._name(far)}?`);
    return out;
  }

  _weight(id) { return (this.graph.adjacency.get(id) || []).length; }
  _name(id) { return this.graph.get(id)?.name || id; }
}

function pickSpread(arr, k) {
  if (arr.length <= k) return arr;
  const out = [];
  for (let i = 0; i < k; i++) out.push(arr[Math.floor(((i + 0.5) * arr.length) / k)]);
  return out;
}

const ALL_INTENT = new Set([AVATAR, CHILD, PARENT, SIBLING, CONSORT, FAMILY, DEVOTEE, AUTHOR, CONNECT, MEET, COMPARE, SLAINBY, SLAYS, ENEMY, APPEARS, BOON, CURSE, REBIRTH, LIFE, WHERE, BIRTH, OLDER, TEACH, SKY, SURPRISE, COUNT]
  .flat().filter((w) => !w.includes(" ")));
const ALL_INTENT_F = new Set([...ALL_INTENT].map(fold));
const STOP_F = new Set([...STOP].map(fold).concat([...STOP]));
