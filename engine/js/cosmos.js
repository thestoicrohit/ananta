// cosmos.js — the view engine. The cosmos is a DIVINE MANDALA revealed by zoom:
//   centre      : Mahā-Viṣṇu, the radiant source
//   ring 1      : the Trimūrti — Brahmā, Viṣṇu, Śiva (all you see at the start)
//   ring 2      : the great deities, their worlds, the universe-structure, the yugas
//   ring 3      : the avatāras, the Devas & Navagraha, the 14 lokas, the rishis
//   ring 4      : the characters and the stories
//   ring 5      : the whole text library and the sacred places
// Scroll out and ring after ring opens — "nesting outward endlessly". The whole
// mandala revolves slowly around the source. Network & Timeline are alternate layouts.

import { inHindi } from "./script.js";
import { starSprite, orbSprite, STAR_REACH, galaxySprite, BEND, along, thread, threadOfLight, DeepSky, flightPath, easeFlight } from "./look.js";
import { Firmament, MapSky } from "./heavens.js";
import { FIGURES, DRAW, TOWER_VIEW } from "./figures.js";

const TYPE_COLOR = {
  deity: "#e8c07d", avatar: "#d8a657", character: "#c58a63", figure: "#b0a0b8",
  text: "#7fb0a6", story: "#d98f6d", place: "#86a878", loka: "#6f93a6", yuga: "#b38bc0",
};
const TYPE_RADIUS = { deity: 7, avatar: 7, character: 5.5, figure: 5.5, text: 5.5, story: 8, place: 6, loka: 7, yuga: 9 };

// each domain is its own universe within the cosmos, with a signature hue.
// these colour the sector nebulae, the sub-cosmos sky, and every node's outer halo.
export const DOMAIN_COLOR = {
  vishnu:  "#4f9fd6", // Nārāyaṇa blue — the preserving waters
  epic:    "#cf9460", // earthen bronze — the human world of the epics
  shiva:   "#9fc0cf", // ash and moonlight — the ascetic cool
  devi:    "#d86a86", // śakti crimson-rose — the Mother's power
  brahma:  "#e3b24e", // creative gold-saffron — Brahmā's making, and the devas who keep it
  cosmos:  "#8f86d8", // the indigo void — the fourteen worlds, the grahas and the stars
  time:    "#b98bc8", // yuga violet — the turning of the ages
  library: "#74b2a4", // scripture teal — the living word
  ramayana: "#77bf6e", // the green of dūrvā grass, Rāma's own colour, and of the forest years
  saints:  "#ee9a4d", // the ochre of the renouncer's robe
  beings:  "#c9533c", // ember red — asuras, nāgas and every wondrous creature
};
const DOMAINS = new Set(Object.keys(DOMAIN_COLOR));
// the sun each universe turns around, where the best-connected being would not be the natural one
const DOMAIN_SUN = {
  ramayana: "rama", epic: "arjuna", time: "kala", cosmos: "maha-vishnu", brahma: "trimurti", saints: "vyasa",
  beings: "kashyapa", // husband of Aditi, Diti, Danu, Kadrū, Vinatā…: father of gods, asuras, serpents, birds and beasts
};
const DOMAIN_LABEL = {
  vishnu: "Vaiṣṇava", epic: "The Mahābhārata", shiva: "Śaiva", devi: "Śākta",
  brahma: "Creation & the Devas", cosmos: "The Fourteen Worlds", time: "The Ages", library: "The Library",
  ramayana: "The Rāmāyaṇa", beings: "Beings & Creatures", saints: "Saints & Sages",
};

// ---------- THE MULTIVERSE ----------
// Each domain is a separate island-galaxy floating in the void. "The Cosmos"
// sits at the heart (0,0); the other universes gather round it. Every galaxy is
// a little mandala of its own — a radiant core at centre, members packed into
// concentric shells that spread across a FULL circle (so nothing crowds), the
// outer shells resolving into view only as you zoom INTO that universe.
// Within a galaxy the graph becomes an ORBITAL HIERARCHY: a central sun (the
// galaxy's chief deity), planets orbiting it (its avatāras, consorts, kin,
// stories), moons orbiting each planet (their associates), and so on — every
// body revolving around its own parent, as a solar system nests inside a galaxy.
const START_SCALE = 0.42;          // opening frame, eased outward to the whole multiverse on enter
const ORBIT_BY_DEPTH = [0, 440, 170, 82, 48, 30]; // a child's orbit radius around its parent, by depth
const SUBRING_STEP = 42;           // extra radius for crowded sibling rings
const ORBIT_GAP = 150;             // target arc-spacing between siblings sharing a parent
// Keplerian revolution: period grows with radius (ω ∝ r^-1.5), so a body close to
// its parent laps quickly while a far one crawls — just like planets round a sun.
const ORBIT_SPEED_K = 0.2;         // tuning constant for angular speed
const ORBIT_SPEED_MAX = 0.00042;   // cap so the innermost bodies never spin dizzyingly
// bubble-tree spacing — keeps the top levels (what you see first) clear of overlap
const MAX_ORBIT_DEPTH = 3;          // a body may hang at most 4 levels below its galaxy's sun
const DEPTH_MIN_R = [0, 300, 132, 74, 48, 34]; // floor radius of a parent's child-ring, by the children's depth
const RING_GAP = 22;               // clear space kept between adjacent sibling sub-trees
const GALAXY_GAP = 560;            // clear space kept between whole universes
const WORLDS_GAP = 620;            // and between them all and the Fourteen Worlds, which stand apart
// how much of each child's sub-tree width to reserve. 1 = never-overlap everywhere (very spread);
// a little under 1 packs the deep, late-revealed leaves tighter so galaxies stay compact & legible.
const SUBTREE_SPREAD = 0.62;
// the ring of universes turns very slowly around the cosmic heart (radians/ms of scene-clock);
// tied to the scene clock, so it stills together with the orbits when you rest on a body.
const GALAXY_DRIFT = (Math.PI * 2) / (16 * 60 * 1000); // ~one revolution every 16 minutes

// where each universe sits. Creation and the devas hold the centre, the rest gather round, and the
// Fourteen Worlds stand apart in clear sky beyond them all (see _placeWorlds).
// Bearings and order were searched offline for the tightest cluster (after adding many beings, search again).
const ISLAND_ANGLE = {
  saints: 189, devi: 280, vishnu: 28, beings: 330, library: 235,
  shiva: 354, epic: 139, ramayana: 67, time: 298,
};
// the deeper a body sits in the hierarchy, the closer you must zoom to see it;
// suns and the great deities always shine so every galaxy reads from afar.
const DEPTH_REVEAL = { 1: 0.3, 2: 0.62, 3: 0.92 };
const DEPTH_REVEAL_DEEP = 1.15;    // depth 4 and beyond
const REVEAL_BAND = 0.22;          // zoom-span over which a body fades in

const TRIMURTI = new Set(["vishnu", "shiva", "brahma"]);
const MAJOR_DEITIES = new Set(["devi", "lakshmi", "parvati", "saraswati", "ganesha", "kartikeya", "indra", "hanuman", "garuda"]);
const DEITY_WORLDS = new Set(["vaikuntha", "kailasa", "satyaloka", "devi-realm", "svarga"]);
const STRUCTURE = new Set(["multiverse", "one-universe", "causal-ocean", "ananta-shesha", "trimurti", "navagraha"]);

const VISHNU_DOMAIN = new Set(["vishnu", "lakshmi", "garuda", "hanuman", "vaikuntha", "gajendra-moksha", "sita", "radha"]);
const SHIVA_DOMAIN = new Set(["shiva", "parvati", "ganesha", "kartikeya", "kailasa", "kama", "daksha-yajna"]);
const DEVI_DOMAIN = new Set(["devi", "durga", "kali", "devi-realm", "mahishasura-mardini"]);
const BRAHMA_DOMAIN = new Set(["brahma", "saraswati", "satyaloka", "creation-sequence", "prajapati-creation"]);
const COSMOS_DOMAIN = new Set([
  "maha-vishnu", "multiverse", "one-universe", "causal-ocean", "ananta-shesha", "trimurti",
  "navagraha", "meru", "samudra-manthan",
  "indra", "agni", "vayu", "varuna", "yama", "kubera", "ashvins",
  "surya", "chandra", "mangala", "budha", "brihaspati", "shukra", "shani", "rahu", "ketu",
]);
// thematic lenses — the nine planetary deities (Navagraha), hub included
const GRAHAS = new Set(["navagraha", "surya", "chandra", "mangala", "budha", "brihaspati", "shukra", "shani", "rahu", "ketu"]);

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// "#rrggbb" + alpha(0..1) -> "rgba(r,g,b,a)"
const hexA = (hex, a) => {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
};

export class ViewEngine {
  constructor(canvas, graph, handlers = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.graph = graph;
    this.handlers = handlers;
    this.mode = "cosmos";
    this.selected = null;
    this.root = null;      // when set, cosmos shows the sub-cosmos of this node
    this._local = null;
    this.epoch = null;     // current yuga (deep-time), highlighted in the timeline view
    this.discoveredFn = null; // journey: (id) => has the user beheld this node?
    this._blooms = [];     // transient reveal rings for newly discovered nodes
    this.hover = null;
    this.filter = { traditions: null };
    this.lens = null;      // active thematic lens: "yuga" | "loka" | "place" | "graha" | null
    this.t0 = performance.now();
    // accessibility / input: honour reduced-motion, and give fingers a bigger target than a cursor
    const mq = (q) => (window.matchMedia ? window.matchMedia(q) : { matches: false, addEventListener() {} });
    const rm = mq("(prefers-reduced-motion: reduce)");
    this.reducedMotion = rm.matches; rm.addEventListener?.("change", (e) => { this.reducedMotion = e.matches; });
    this.coarse = mq("(pointer: coarse)").matches;
    this.savedFn = null;   // (id) => bool — draws a small marker on bodies the viewer has saved
    this.festFn = null;    // (id) => bool — a festival of this being is near: a soft lamp-glow
    this._labelBoxes = []; // screen-space label rects from the last frame (names are tappable too)
    this.dpr = clamp(window.devicePixelRatio || 1, 1, 2); // beyond 2 the eye gains nothing and the device pays for it
    this.firm = new Firmament(); this.sky = new MapSky(this.firm, new DeepSky()); // the true stars, once their book has arrived
    this._names = new Map(); // how far each name has faded in

    this.cam = { x: 0, y: 0, scale: START_SCALE };
    this.camTarget = { x: 0, y: 0, scale: START_SCALE };
    this._zoomLock = 0;

    this._layoutMandala();
    this._bindEvents();
    this._resize();
    window.addEventListener("resize", () => this._resize());
  }

  // ---------- reveal level & domain ----------
  _revealLevel(n) {
    if (n.id === "maha-vishnu") return 0;
    if (typeof n.revealLevel === "number") return n.revealLevel; // data-driven override
    if (TRIMURTI.has(n.id)) return 1;
    if (MAJOR_DEITIES.has(n.id) || DEITY_WORLDS.has(n.id) || STRUCTURE.has(n.id)) return 2;
    if (n.type === "yuga") return n.meta?.order ? 2 : 3; // the four ages; then the measures of time
    if (n.type === "avatar") return 3;
    if (n.type === "loka" || n.id === "meru") return 3;
    if (n.type === "deity") return 3;   // the remaining Devas, Durgā, Kālī, planets
    if (n.type === "figure") return 3;   // rishis, prajāpatis, ācāryas
    if (n.type === "character") return 4;
    if (n.type === "story") return 4;
    if (n.type === "text") return 5;
    if (n.type === "place") return 5;
    return 4;
  }

  _domain(n) {
    if (DOMAINS.has(n.domain)) return n.domain; // data-driven sector placement
    if (n.type === "avatar") return "vishnu";
    if (n.type === "yuga") return "time";
    if (n.type === "text") return "library";
    if (VISHNU_DOMAIN.has(n.id)) return "vishnu";
    if (SHIVA_DOMAIN.has(n.id)) return "shiva";
    if (DEVI_DOMAIN.has(n.id)) return "devi";
    if (BRAHMA_DOMAIN.has(n.id)) return "brahma";
    if (COSMOS_DOMAIN.has(n.id) || n.type === "loka") return "cosmos";
    if (n.type === "figure") return "saints";
    if (n.type === "character") return "epic";
    if (n.type === "place") return "epic";          // earthly places of the epics
    return "cosmos";
  }

  // public: which universe a node belongs to, and that universe's signature colour
  colorOfUniverse(d) { return DOMAIN_COLOR[d] || "#e8c07d"; }
  domainOf(id) { const n = this.graph.get(id); return n ? this._domain(n) : "cosmos"; }
  domainColor(id) { const n = this.graph.get(id); return (n && DOMAIN_COLOR[this._domain(n)]) || "#e8c07d"; }
  // which universe a node belongs to — for the trail's "Cosmos › <Universe> › …" step
  universeOf(id) {
    const n = this.graph.get(id); if (!n) return null;
    const dom = this._domain(n);
    return { dom, label: this._uni(dom), color: DOMAIN_COLOR[dom] || "#e8c07d" };
  }

  _uni(dom) { return (this.script === "deva" && this.graph.universesHi?.[dom]) || DOMAIN_LABEL[dom] || dom; }

  _layoutMandala() {
    const nodes = this.graph.all();
    const byDom = new Map();
    const deg = new Map();
    for (const n of nodes) {
      const dom = this._domain(n);
      if (!byDom.has(dom)) byDom.set(dom, []);
      byDom.get(dom).push(n);
      deg.set(n.id, this.graph.neighbors(n.id).length);
    }
    this.islandCenter = new Map(); // dom -> {x,y}
    this.islandMaxR = new Map();   // dom -> outer radius (atmospheres, labels, framing)
    this.mandala = new Map();

    // importance: the great deities (low reveal level) first, then the best-connected
    const rank = (n) => this._revealLevel(n) * 100000 - (deg.get(n.id) || 0);

    for (const [dom, list] of byDom) {
      list.sort((p, q) => rank(p) - rank(q) || (p.id < q.id ? -1 : 1));

      // --- the orbital tree: each body hangs off its most important same-galaxy relative ---
      const parent = new Map(), depth = new Map(), assigned = new Set();
      const sun = list.findIndex((n) => n.id === DOMAIN_SUN[dom]);
      if (sun > 0) list.unshift(...list.splice(sun, 1));
      const root = list[0];
      const inDom = new Set(list.map((n) => n.id));
      const fig = FIGURES[dom], fixed = (id) => !!fig && fig.at.has(id); // a universe with a shape of its own (figures.js)
      parent.set(root.id, null); depth.set(root.id, 0); assigned.add(root.id);
      // In rank order, each body joins its most important already-placed kin. A body whose kin are
      // all still unplaced waits for a later sweep instead of falling straight onto the sun — so a
      // family (the eight Vasus under "The Vasus", the nāga kings under "The Nāgas") stays together.
      // Those late joiners hang no deeper than MAX_ORBIT_DEPTH, so sweeps never stack long chains.
      const join = (n, cap) => {
        let best = null, bestRank = Infinity;
        for (const nb of this.graph.neighbors(n.id)) {
          const pid = nb.node.id;
          if (!assigned.has(pid) || !inDom.has(pid)) continue;
          if (fixed(pid) && pid !== root.id && !fixed(n.id) && !fig.hubs.has(pid)) continue; // nothing orbits a world of the tower or a star on its wheel
          if (cap && (depth.get(pid) || 0) >= MAX_ORBIT_DEPTH) continue;
          // a body's own mother, father or company comes before the sun itself, so Tāmrā's
          // daughters gather round Tāmrā and not in one crowded ring round Kaśyapa
          const own = pid !== root.id && nb.dir === "out" && (nb.edge.relation === "child_of" || nb.edge.relation === "part_of");
          const r = rank(nb.node) + (pid === root.id ? 1e6 : own ? 0 : 5e5);
          if (r < bestRank) { bestRank = r; best = pid; }
        }
        if (!best) return false;
        parent.set(n.id, best); depth.set(n.id, (depth.get(best) || 0) + 1); assigned.add(n.id);
        return true;
      };
      // First pass (rank order): join the best already-placed kin, else wait. A hub that outranks
      // all its kin (the Mahābhārata) anchors straight on the sun, so its family can gather round it.
      const orbitSun = (n) => { parent.set(n.id, root.id); depth.set(n.id, 1); assigned.add(n.id); };
      const waiting = [];
      for (const n of list.slice(1)) {
        if (join(n, false)) continue;
        const kinLater = this.graph.neighbors(n.id).some((nb) => inDom.has(nb.node.id) && !assigned.has(nb.node.id));
        if (kinLater) waiting.push(n); else orbitSun(n);
      }
      // Sweeps: a body that waited joins kin placed since (no deeper than MAX_ORBIT_DEPTH);
      // any still unplaced anchors on the sun, its own kin can then gather round it.
      for (const n of waiting) if (!assigned.has(n.id) && !join(n, true)) orbitSun(n);

      // in a figure, a body left alone on the rim joins its company there
      if (fig?.gather) {
        const hasKids = new Set(parent.values());
        for (const n of list.slice(1)) {
          const to = fig.gather(n);
          if (parent.get(n.id) === root.id && !fixed(n.id) && !hasKids.has(n.id) && n.id !== to && inDom.has(to)) { parent.set(n.id, to); depth.set(n.id, 2); }
        }
      }

      // one mandala entry per node; the bubble-tree pass below fills in localR / localAngle
      for (const n of list) {
        const pid = parent.get(n.id);
        this.mandala.set(n.id, {
          dom, parent: pid, depth: depth.get(n.id) || 0, localR: 0, localAngle: 0,
          rl: this._revealLevel(n), seed: hash(n.id), isRoot: pid == null,
          fig: fixed(n.id) ? fig.at.get(n.id) : null, onRim: !!fig && pid === root.id,
        });
      }
      const childrenOf = new Map();
      for (const n of list) {
        const p = parent.get(n.id); if (p == null || fixed(n.id)) continue;
        if (!childrenOf.has(p)) childrenOf.set(p, []);
        childrenOf.get(p).push(n.id);
      }

      // --- BUBBLE-TREE placement ---
      // Every parent's children sit on ONE ring (so they share an angular speed and revolve
      // together without ever drifting into each other). The ring's radius is made large
      // enough that each child's WHOLE sub-tree gets an angular wedge wide enough to hold it,
      // so no two sub-trees can touch. Returns the radius of the disc this sub-tree fills.
      const place = (id, d) => {
        const kids = childrenOf.get(id);
        const selfR = fig && id === root.id ? fig.core : this._baseRadius(id, parent.get(id) == null);
        if (!kids || !kids.length) return selfR;
        const rho = kids.map((k) => place(k, d + 1));               // each child's sub-tree radius
        const w = rho.map((cr) => 2 * cr * SUBTREE_SPREAD + RING_GAP); // arc each child reserves
        let sum = 0; for (const s of w) sum += s;                    // total arc the children need
        const maxChild = Math.max(...rho);
        const minR = DEPTH_MIN_R[Math.min(d + 1, DEPTH_MIN_R.length - 1)];
        const R = Math.max(minR, sum / TAU, selfR + maxChild * SUBTREE_SPREAD + RING_GAP);
        const phase = hash("k" + id) * TAU;
        let acc = 0;
        kids.forEach((k, i) => {
          const slot = w[i];
          const m = this.mandala.get(k);
          m.localR = R; m.localAngle = phase + ((acc + slot / 2) / sum) * TAU;
          acc += slot;
        });
        return R + maxChild;
      };
      this.islandMaxR.set(dom, place(root.id, 0));
      if (fig) for (const n of list) if (fixed(n.id) && n.id !== root.id) place(n.id, 1); // those who gather round a body of the figure
    }

    // --- SPACE THE GALAXIES so no two universes overlap ---
    // "brahma" (creation and the devas) keeps the centre; the rest ride an orbit widened until it
    // clears both the centre galaxy and every neighbour, given how large each has grown.
    this.islandCenter.set("brahma", { x: 0, y: 0 });
    const midR = this.islandMaxR.get("brahma") || 0;
    // Each slides outward along its own bearing (or a little to either side) until it has clear sky
    // all round, so they nest like a cluster of galaxies instead of one wide, hollow ring.
    const set = [["brahma", { x: 0, y: 0 }]];
    for (const d of Object.keys(ISLAND_ANGLE)) {
      if (!byDom.has(d)) continue;
      const r = this.islandMaxR.get(d) || 0; let best = null;
      for (let off = -24; off <= 24; off += 4) {
        const a = (ISLAND_ANGLE[d] + off) * DEG, ux = Math.cos(a), uy = Math.sin(a);
        let dist = midR + r + GALAXY_GAP;
        for (let moved = true; moved;) {
          moved = false;
          for (const [o, c] of set) {
            const need = r + (this.islandMaxR.get(o) || 0) + GALAXY_GAP;
            if (Math.hypot(ux * dist - c.x, uy * dist - c.y) < need - 1) { dist += 40; moved = true; }
          }
        }
        const cost = dist + Math.abs(off) * 8;
        if (!best || cost < best.cost) best = { cost, x: ux * dist, y: uy * dist };
      }
      set.push([d, best]); this.islandCenter.set(d, { x: best.x, y: best.y });
    }
    this._cluster = Math.max(...[...this.islandCenter].map(([d, c]) => Math.hypot(c.x, c.y) + (this.islandMaxR.get(d) || 0)));
    this._placeWorlds();
    // undrifted anchors — the live islandCenter is rotated from these each frame (galaxy drift)
    this._islandBase = new Map([...this.islandCenter].map(([d, c]) => [d, { x: c.x, y: c.y }]));

    // nested positioning needs parents placed before their children
    this._depthOrder = [...this.mandala.keys()].sort((a, b) => this.mandala.get(a).depth - this.mandala.get(b).depth);

    // who orbits whom — for drawing the lineage links and lighting the path on hover
    this._childrenOf = new Map();
    for (const [id, m] of this.mandala) {
      if (m.parent == null) continue;
      if (!this._childrenOf.has(m.parent)) this._childrenOf.set(m.parent, []);
      this._childrenOf.get(m.parent).push(id);
    }

    const mv = this.mandala.get("maha-vishnu"); // the source, anchored at the very heart
    if (mv) { mv.isRoot = true; mv.parent = null; mv.depth = 0; mv.localR = 0; }

    this._computeGalaxyLinks();
  }

  // The Fourteen Worlds have a place of their own: to the right of the cluster on a wide screen, below it on a tall one.
  // The cluster turns within its own circle, so nothing ever drifts across them.
  _placeWorlds() {
    const r = this.islandMaxR.get("cosmos"); if (!r) return;
    const d = this._cluster + WORLDS_GAP + r, tall = (this.canvas?.clientWidth || 1200) < (this.canvas?.clientHeight || 800);
    const c = tall ? { x: 0, y: d } : { x: d, y: 0 };
    this.islandCenter.set("cosmos", c); this._islandBase?.set("cosmos", { ...c });
  }

  // the chain of parents from a body up to its galaxy's sun
  _ancestryOf(id) {
    const chain = []; let cur = id, guard = 0;
    while (cur != null && guard++ < 40) { chain.push(cur); cur = this.mandala.get(cur)?.parent; }
    return chain;
  }

  // when the cursor rests on a body, light its whole lineage (sun → … → it → its moons)
  _computeLit() {
    if (this.hover && this.mandala.has(this.hover)) {
      const s = new Set(this._ancestryOf(this.hover));
      for (const kid of (this._childrenOf.get(this.hover) || [])) s.add(kid);
      // its story-web too: every being it is directly related to, in any galaxy
      for (const nb of this.graph.neighbors(this.hover)) s.add(nb.node.id);
      this._lit = s;
    } else if (this.eventLight && this.eventLight.ids.length) {
      this._lit = new Set(this.eventLight.ids); // the beings of the timeline's current event
    } else this._lit = null;
  }

  // timeline → map: light everyone who took part in an event, joined to its protagonist
  setEventLight(ids, center, label) {
    this.eventLight = ids && ids.length ? { ids: ids.filter((i) => this.graph.get(i)), center, label, since: performance.now() } : null;
    this._computeLit();
  }

  _drawEventLight(ctx) {
    const sp = this.eventLight; if (!sp || this.mode !== "cosmos" || this.lens) return;
    const pos = this.positions; const a = pos && pos.get(sp.center); if (!a) return;
    const age = Math.min(1, (performance.now() - sp.since) / 400);
    const s = this.cam.scale;
    ctx.save();
    ctx.lineWidth = 1.4 / s;
    ctx.setLineDash([6 / s, 5 / s]);
    ctx.lineDashOffset = -((performance.now() / 60) % 11) / s; // a slow march along the thread
    for (const o of sp.ids) {
      if (o === sp.center) continue;
      const b = pos.get(o); if (!b) continue;
      ctx.strokeStyle = `rgba(255,214,140,${0.55 * age})`;
      thread(ctx, a, b);
    }
    ctx.setLineDash([]);
    for (const o of sp.ids) {
      const b = pos.get(o); if (!b) continue;
      const nn = this.graph.get(o); const r = Math.max(nn ? this._nodeRadius(nn) : 6, 5 / s);
      ctx.strokeStyle = `rgba(255,214,140,${0.7 * age})`;
      ctx.beginPath(); ctx.arc(b.x, b.y, r + 7 / s, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // the faint lines that show what orbits what — the "path" you follow as you zoom in.
  // Everything shows softly; the lineage under the cursor blazes gold while the rest dims.
  _drawOrbitLinks(ctx) {
    const pos = this.positions; if (!pos) return;
    const lit = this._lit, vb = this._vb;
    ctx.save();
    ctx.lineCap = "round";
    for (const [id, m] of this.mandala) {
      if (m.parent == null) continue;
      const a = pos.get(id), b = pos.get(m.parent);
      if (!a || !b) continue;
      // both endpoints off the same side of the screen → the link can't cross it
      if (vb && ((a.x < vb.l && b.x < vb.l) || (a.x > vb.r && b.x > vb.r) ||
                 (a.y < vb.t && b.y < vb.t) || (a.y > vb.b && b.y > vb.b))) continue;
      const ra = this._revealAlpha(id);
      if (ra <= 0.05) continue;
      const onPath = lit && lit.has(id) && lit.has(m.parent);
      if (!onPath && (m.fig || m.onRim)) continue; // the figure itself shows how these belong together
      if (onPath) {
        ctx.globalAlpha = (m.parent === this.hover ? Math.min(0.3, 3 / (this._childrenOf.get(m.parent)?.length || 1)) : 0.5) * ra; // a sun with sixty planets stays a web, not a burst
        ctx.strokeStyle = "#e9cf98";
        ctx.lineWidth = 1.4 / this.cam.scale;
      } else {
        ctx.globalAlpha = (lit ? 0.04 : 0.1) * ra;
        ctx.strokeStyle = DOMAIN_COLOR[m.dom] || "#8899aa";
        ctx.lineWidth = 1 / this.cam.scale;
      }
      thread(ctx, b, a, 0.12);
    }
    ctx.restore();
  }

  // the faint web binding the universes: which galaxies share threads, and how many
  _computeGalaxyLinks() {
    const pairs = new Map();
    for (const e of this.graph.edges) {
      const a = this.mandala.get(e.from)?.dom, b = this.mandala.get(e.to)?.dom;
      if (!a || !b || a === b) continue;
      const key = a < b ? a + "|" + b : b + "|" + a;
      pairs.set(key, (pairs.get(key) || 0) + 1);
    }
    this.galaxyLinks = [...pairs.entries()].map(([k, count]) => { const [a, b] = k.split("|"); return { a, b, count }; });
  }

  // nested orbits: every body's position is its parent's position plus its own orbit
  _mandalaPositions(t) {
    const map = new Map();
    for (const id of this._depthOrder) {
      const m = this.mandala.get(id); if (!m) continue;
      if (m.isRoot || m.fig) {
        const c = this.islandCenter.get(m.dom) || { x: 0, y: 0 }, f = m.fig;
        if (f && f.R) { const a = f.a + t * f.w; map.set(id, { x: c.x + Math.cos(a) * f.R, y: c.y + Math.sin(a) * f.R }); }
        else map.set(id, { x: c.x + (f?.x || 0), y: c.y + (f?.y || 0) });
        continue;
      }
      const p = (!m.onRim && map.get(m.parent)) || this.islandCenter.get(m.dom) || { x: 0, y: 0 };
      const omega = Math.min(ORBIT_SPEED_K / Math.pow(Math.max(m.localR, 40), 1.5), ORBIT_SPEED_MAX); // near=fast, far=slow
      const a = m.localAngle + t * omega;
      const r = m.localR + Math.sin(t * 0.0005 + m.seed * TAU) * 3;
      map.set(id, { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r });
    }
    return map;
  }

  // the drawn radius of a body from its importance — used by the layout before mandala is filled
  _baseRadius(id, isRoot) {
    const n = this.graph.get(id);
    const rl = this._revealLevel(n);
    let factor = rl === 0 ? 2.6 : rl === 1 ? 1.9 : rl === 2 ? 1.4 : 1;
    if (isRoot) factor = Math.max(factor, 1.8);
    return (TYPE_RADIUS[n.type] || 6) * factor;
  }

  // a four-pointed star path (the "story" node silhouette)
  _spark(ctx, x, y, outer, inner) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const rr = i % 2 === 0 ? outer : inner;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  _nodeRadius(n) {
    if (this.root && n.id === this.root) return (TYPE_RADIUS[n.type] || 6) * 2.4; // centre of a sub-cosmos
    const m = this.mandala.get(n.id);
    if (m?.fig && this.mode === "cosmos" && !this.root) return m.fig.size;
    const rl = m?.rl ?? 3;
    let factor = rl === 0 ? 2.6 : rl === 1 ? 1.9 : rl === 2 ? 1.4 : 1;
    if (m && m.isRoot) factor = Math.max(factor, 1.8); // a galaxy's sun
    return (TYPE_RADIUS[n.type] || 6) * factor;
  }

  // ---------- fly-into: a node's own sub-cosmos ----------
  // The focus node sits at the centre; its connections orbit it, grouped by relation.
  // Clicking any of them dives further; the breadcrumb surfaces back out.
  _localLayout(id) {
    const local = new Map();
    local.set(id, { r: 0, angle: 0 });
    const nbrs = dedupeNeighbors(this.graph.neighbors(id));
    const groups = new Map();
    for (const nb of nbrs) {
      if (!groups.has(nb.label)) groups.set(nb.label, []);
      groups.get(nb.label).push(nb);
    }
    const keys = [...groups.keys()];
    const baseR = 340;
    keys.forEach((k, gi) => {
      const members = groups.get(k);
      const gCenter = (TAU * gi) / keys.length - Math.PI / 2;
      const span = Math.min((TAU / keys.length) * 0.82, 0.45 + members.length * 0.14);
      members.forEach((nb, i) => {
        const a = members.length === 1 ? gCenter : gCenter - span / 2 + (span * i) / (members.length - 1);
        local.set(nb.node.id, { r: baseR + (i % 2) * 52, angle: a });
      });
    });
    return local;
  }

  _localPositions(t) {
    const spin = t * 0.00003;
    const map = new Map();
    for (const [id, m] of this._local) {
      if (m.r === 0) { map.set(id, { x: 0, y: 0 }); continue; }
      const a = m.angle + spin;
      map.set(id, { x: Math.cos(a) * m.r, y: Math.sin(a) * m.r });
    }
    return map;
  }

  // ---------- network (ego graph) ----------
  // the chosen being at the centre, everyone tied to it around; each kind of tie keeps together and is named
  _layoutNetwork(id) {
    const map = new Map(); this._netGroups = []; this._netOf = id;
    if (!this.graph.get(id)) return map;
    map.set(id, { x: 0, y: 0 });
    const nbrs = dedupeNeighbors(this.graph.neighbors(id)), n = nbrs.length, size = {};
    for (const nb of nbrs) size[nb.label] = (size[nb.label] || 0) + 1;
    nbrs.sort((a, b) => size[b.label] - size[a.label] || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0));
    const v = this._freeSky(), wide = clamp(v.w / v.h, 0.7, 1.7), kx = Math.sqrt(wide), ky = 1 / kx;
    const rings = Math.max(1, Math.ceil(n / 20)), R0 = 200 + Math.min(n, 20) * 5 + (rings - 1) * 45, at = (i, r) => { const a = (TAU * i) / Math.max(1, n) - Math.PI / 2; return { x: Math.cos(a) * r * kx, y: Math.sin(a) * r * ky }; };
    nbrs.forEach((nb, i) => map.set(nb.node.id, at(i, R0 + (i % rings) * 95))); // many ties stand in several rings, so their names have room
    for (let i = 0; i < n;) { const label = nbrs[i].label, k = size[label]; this._netGroups.push({ ...at(i + (k - 1) / 2, R0 * 0.62), text: label, d: n - k, age: 1 }); i += k; }
    this._networkEdges = collectEgoEdges(this.graph, id, nbrs);
    return map;
  }

  // ---------- timeline ----------
  // the four ages side by side, the best-known of each at the top. Those who belong to every age are not here.
  _layoutTimeline() {
    const yugas = this.graph.all().filter((n) => n.meta?.order && n.type === "yuga")
      .sort((a, b) => (a.meta?.order ?? 0) - (b.meta?.order ?? 0));
    const colW = 520, map = new Map(), count = [];
    yugas.forEach((y, i) => {
      map.set(y.id, { x: i * colW, y: -262 });
      const who = this.graph.all().filter((n) => n.yuga === y.id && n.id !== y.id).sort((a, b) => this.graph.neighbors(b.id).length - this.graph.neighbors(a.id).length);
      count.push(who.length);
      who.forEach((n, k) => map.set(n.id, { x: i * colW + ((k % 4) - 1.5) * 124, y: -200 + Math.floor(k / 4) * 62 + (k % 2) * 26 }));
    });
    this._timelineMeta = { yugas, colW, count, rows: Math.ceil(Math.max(...count) / 4) };
    return map;
  }

  // ---------- public API ----------
  setMode(mode) {
    this._exitLens(); // a lens is a cosmos-overview tool; leave it when changing views
    this.mode = mode;
    if (mode === "network") this.positions = this._layoutNetwork(this.selected);
    if (mode === "timeline") this.positions = this._layoutTimeline();
    if (mode === "network" || mode === "timeline") this._fitCamera();
    if (mode === "cosmos") { if (this.selected) this.focus(this.selected); else this.home(); }
  }

  setFilter(filter) { this.filter = filter; }

  // ---------- thematic lenses ----------
  // does a node belong to the currently active lens's theme?
  _lensMatch(n) {
    switch (this.lens) {
      case "yuga":  return this._domain(n) === "time";
      case "loka":  { const f = this.mandala.get(n.id)?.fig; return !!(f?.tower || f?.beside); }
      case "place": return n.type === "place" && !(n.tags && n.tags.includes("nakshatra"));
      case "graha": return GRAHAS.has(n.id);
      default:      return false;
    }
  }
  // toggle a lens on/off; on, fly out to the overview and frame that theme's constellation
  setLens(key) {
    const next = (this.lens === key) ? null : key;
    this.lens = null; // clear first so the internal mode/home reset doesn't ghost the map
    if (this.mode !== "cosmos") this.setMode("cosmos");
    if (this.handlers.onExit) this.handlers.onExit();
    this.selected = null; this.root = null; this._local = null;
    this.lens = next;
    const t = this._clock != null ? this._clock : (performance.now() - this.t0);
    this.positions = this._mandalaPositions(t);
    if (this.lens === "yuga") this._flyToGalaxy("time", true);
    else if (this.lens === "loka") this._fitTower();
    else if (this.lens) this._fitTo((n) => this._lensMatch(n));
    else this._frameMultiverse();
    this._zoomLock = performance.now() + 400;
    if (this.handlers.onLens) this.handlers.onLens(this.lens);
    return this.lens;
  }
  // navigating anywhere (home, dive, travel) drops any active lens and tells the UI
  _exitLens() {
    if (!this.lens) return;
    this.lens = null;
    if (this.handlers.onLens) this.handlers.onLens(null);
  }
  // frame the camera on the matching nodes — robust to far-flung strays (e.g. Goloka among the lokas),
  // so the camera lands on the main cluster, not the empty space between it and an outlier.
  _fitTo(pred) {
    const pos = this.positions; if (!pos || !pos.size) { this._frameMultiverse(); return; }
    const pts = [];
    for (const [id, p] of pos) { const n = this.graph.get(id); if (n && pred(n)) pts.push(p); }
    if (!pts.length) { this._frameMultiverse(); return; }
    // centroid, then drop points far beyond the median distance (outliers)
    let cx = 0, cy = 0; for (const p of pts) { cx += p.x; cy += p.y; } cx /= pts.length; cy /= pts.length;
    const dist = pts.map((p) => Math.hypot(p.x - cx, p.y - cy)).sort((a, b) => a - b);
    const med = dist[Math.floor(dist.length / 2)] || 0;
    const cut = Math.max(med * 3, 400); // generous floor so tight groups keep every member
    let keep = pts.filter((p) => Math.hypot(p.x - cx, p.y - cy) <= cut);
    if (keep.length < 2) keep = pts;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of keep) {
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    const w = this.canvas.clientWidth || 1200, h = this.canvas.clientHeight || 800;
    const padX = 150, padTop = 72, padBot = 185; // clear band between the header and the legend/ask bar
    const availW = Math.max(w - padX * 2, 100), availH = Math.max(h - padTop - padBot, 100);
    const scale = clamp(Math.min(availW / Math.max(maxX - minX, 1), availH / Math.max(maxY - minY, 1)), 0.09, 1.1);
    const bandCenterY = padTop + availH / 2; // screen-y where the group's centre should sit
    this.camTarget.scale = scale;
    this.camTarget.x = (minX + maxX) / 2;
    this.camTarget.y = (minY + maxY) / 2 + (h / 2 - bandCenterY) / scale;
  }

  // the whole tower of worlds in the free sky, with room on its right for the names
  _fitTower() {
    const c = this.islandCenter.get("cosmos"), v = this._freeSky(), b = TOWER_VIEW, phone = v.w < 500, names = phone ? 150 : 210;
    const s = clamp(Math.min((v.h - (phone ? 70 : 100)) / (2 * b.half), (v.w - names - (phone ? 26 : 0)) / (b.left + b.right)), 0.12, 1.1);
    this.camTarget = { x: c.x + (b.right - b.left) / 2 + (names - (phone ? 26 : 0)) / 2 / s - v.dx / s, y: c.y - (v.dy + (phone ? 20 : -30)) / s, scale: s };
  }

  // deep-time: mark the current age and glide the timeline to its column
  setEpoch(id) {
    this.epoch = id;
    if (this.mode !== "timeline") return;
    const m = this._timelineMeta; if (!m) return;
    const i = m.yugas.findIndex((y) => y.id === id);
    if (i < 0) return;
    // the age fills the free sky from its heading down, and no empty space is left at either end
    const v = this._freeSky(), s = clamp(v.w / (m.colW * 2.3), 0.66, 0.95), half = v.w / 2 / s, l = -m.colW / 2 + half, r = (m.yugas.length - 0.5) * m.colW - half;
    this.camTarget.x = (l > r ? (v.w / s < m.colW * 1.6 ? i * m.colW : (l + r) / 2) : clamp(i * m.colW, l, r)) - v.dx / s;
    this.camTarget.y = -352 - (v.dy - v.h / 2 + (innerWidth < 760 ? 46 : 0)) / s; // on a phone the trail sits above the heading
    this.camTarget.scale = s;
  }

  // return to the grand overview — the whole multiverse of island-galaxies
  home() {
    this._exitLens();
    this.selected = null; this.root = null; this._local = null;
    this._frameMultiverse();
    this._zoomLock = performance.now() + 500; // ignore the trailing wheel from the enter gesture
  }

  // as far out as a hand may pull: never closer than the overview itself
  _minZoom() { return Math.min(0.08, this._homeScale || 0.08); }

  // frame every galaxy at once, centred on the cosmic heart
  _frameMultiverse() {
    this._placeWorlds(); this._toward = null;
    const E = (this._cluster || 400) + 300, w0 = this.islandCenter?.get("cosmos") || { x: 0, y: 0 }, wr = (this.islandMaxR?.get("cosmos") || 0) + 200;
    const box = { l: -E, t: -E, r: Math.max(E, w0.x + wr), b: Math.max(E, w0.y + wr) }; // the turning cluster, and the Worlds beyond it
    const w = this.canvas.clientWidth || 1200, h = this.canvas.clientHeight || 800;
    // fit inside the free sky (not under the top bar, the tool rail or the dock), leaving a margin
    // for the galaxy titles that float just beyond each galaxy
    const ins = (this.insetsFn && this.insetsFn()) || { top: 0, bottom: 0, left: 0, right: 0 };
    const phone = w <= 760;
    const L = phone ? 0 : Math.max(ins.left || 0, 175), R = ins.right || 0, T = ins.top || 0, B = Math.max(ins.bottom || 0, phone ? 126 : 156); // the travel bar always has its place
    const fw = Math.max(240, w - L - R - (phone ? 24 : 110)), fh = Math.max(240, h - T - B - (phone ? 60 : 70));
    const s = clamp(Math.min(fw / (box.r - box.l), fh / (box.b - box.t)), 0.026, 1.5);
    this._homeScale = s;
    // centre the cosmos on the middle of the free sky
    this.camTarget = { x: (box.l + box.r) / 2 - ((L - R) / 2) / s, y: (box.t + box.b) / 2 - ((T - B) / 2) / s, scale: s };
  }

  // suns and great deities always shine; deeper bodies resolve as you zoom IN.
  _depthAlpha(m) {
    if (!m) return 1;
    if (m.isRoot || m.rl <= 2 || m.fig) return 1;
    const thr = DEPTH_REVEAL[m.depth] ?? DEPTH_REVEAL_DEEP;
    return clamp((this.cam.scale - (thr - REVEAL_BAND)) / REVEAL_BAND, 0, 1);
  }
  _revealAlpha(id) {
    if (this.root || this.mode !== "cosmos") return 1; // sub-cosmos & other views: always show
    return this._depthAlpha(this.mandala.get(id));
  }

  // frame the whole mandala (everything)
  frameAll() { this.root = null; this.positions = this._mandalaPositions(performance.now() - this.t0); this._fitCamera(); }

  // fly the camera through an ordered path of nodes — the "Ask the cosmos" tour.
  // Dives into each node in turn (lighting its threads), pausing at each station.
  tour(ids, dwell = 1700) {
    this.cancelTour();
    if (!ids || !ids.length) return;
    const seq = ids.slice();
    let i = 0;
    const step = () => {
      if (i >= seq.length) { this._tourTimer = null; return; }
      if (this.graph.get(seq[i])) this.focus(seq[i]);
      i++;
      if (i < seq.length) this._tourTimer = setTimeout(step, dwell);
      else this._tourTimer = null;
    };
    step();
  }
  cancelTour() { if (this._tourTimer) { clearTimeout(this._tourTimer); this._tourTimer = null; } }

  // select a node. In cosmos this DIVES into its sub-cosmos; elsewhere it eases to it.
  focus(id) {
    this._exitLens();
    this.selected = id;
    if (this.mode === "cosmos") {
      // remember where the body sits on screen, so the new sub-cosmos can grow out of that very point
      const W = this.canvas.clientWidth, H = this.canvas.clientHeight;
      const was = this.positions && this.positions.get(id);
      const sx = was ? (was.x - this.cam.x) * this.cam.scale + W / 2 : W / 2;
      const sy = was ? (was.y - this.cam.y) * this.cam.scale + H / 2 : H / 2;
      this.root = id;
      this._local = this._localLayout(id);
      this.positions = this._localPositions(performance.now() - this.t0);
      this._fitCamera();
      this._stopDrift();
      const pr = this.positions.get(id);
      if (pr && !this.reducedMotion && sx > -50 && sx < W + 50 && sy > -50 && sy < H + 50) {
        this.cam.scale = this.camTarget.scale * 0.12;
        this.cam.x = pr.x - (sx - W / 2) / this.cam.scale;
        this.cam.y = pr.y - (sy - H / 2) / this.cam.scale;
        this._diveAt = performance.now();
      }
    } else if (this.mode === "network") {
      this.positions = this._layoutNetwork(id);
      this._fitCamera();
    } else {
      const p = this._focusPoint(id);
      if (p) { this.camTarget.x = p.x; this.camTarget.y = p.y; }
    }
    if (this.handlers.onSelect) this.handlers.onSelect(id);
    if (this.mode === "network") { this.positions = this._layoutNetwork(id); this._fitCamera(); }
    if (this.mode === "cosmos" && this.root === id) this._fitCamera(); // the card is open now: settle in the sky beside it
  }

  _focusPoint(id) {
    const pos = this.positions;
    if (pos && pos.has(id)) return pos.get(id);
    const lad = this.graph.neighbors(id).map((nb) => pos && pos.get(nb.node.id)).filter(Boolean);
    if (lad.length) return { x: avg(lad, "x"), y: avg(lad, "y") };
    return { x: this.cam.x, y: this.cam.y };
  }

  _fitCamera() {
    if (!this.positions || this.positions.size === 0) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of this.positions.values()) {
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    const v = this._freeSky(), pad = this.mode === "cosmos" ? 84 : 130;
    this.camTarget.scale = clamp(Math.min(v.w / ((maxX - minX) + pad * 2), v.h / ((maxY - minY) + pad * 2)), 0.08, 2.2);
    this._fitScale = this.camTarget.scale;
    this.camTarget.x = (minX + maxX) / 2 - v.dx / this.camTarget.scale;
    this.camTarget.y = (minY + maxY) / 2 - v.dy / this.camTarget.scale;
  }

  // the part of the screen no card, rail or bar covers, and how far its middle sits from the screen's middle
  _freeSky() {
    const W = this.canvas.clientWidth || 1200, H = this.canvas.clientHeight || 800;
    const i = (this.insetsFn && this.insetsFn()) || { top: 0, bottom: 0, left: 0, right: 0 };
    const side = W - i.left - i.right >= 240, l = side ? i.left : 0, r = side ? i.right : 0;
    return { w: W - l - r, h: Math.max(200, H - i.top - i.bottom), dx: (l - r) / 2, dy: (i.top - i.bottom) / 2 };
  }

  // the orbiting universes wheel very slowly around the cosmic heart; the Fourteen Worlds stand still.
  // Driven by the scene clock, so it stills with the orbits when the cursor rests on a body.
  _applyGalaxyDrift(t) {
    if (!this.islandCenter || !this._islandBase) return;
    const ang = t * GALAXY_DRIFT, cs = Math.cos(ang), sn = Math.sin(ang);
    for (const [dom, b] of this._islandBase) {
      if (dom === "cosmos") { this.islandCenter.set(dom, { x: b.x, y: b.y }); continue; }
      this.islandCenter.set(dom, { x: b.x * cs - b.y * sn, y: b.x * sn + b.y * cs });
    }
  }

  // the universe you are in, or flying to, stays still beneath you while the rest wheel on
  _rideAlong() {
    const body = !this.root && (this._tourAt || this.selected), on = body && this.positions?.get(body); // a being you are looking at holds you closer still
    const dom = this.root ? null : on ? "being " + body : this._flight ? this._toward : this.nearUniverse(), p = on || (dom && this.islandCenter?.get(dom)), was = this._ride;
    if (p && was?.dom === dom) {
      const dx = p.x - was.x, dy = p.y - was.y;
      for (const q of [this.cam, this.camTarget, this._aim]) if (q) { q.x += dx; q.y += dy; }
      if (this._flight) { const o = (this._flight.off ||= { x: 0, y: 0 }); o.x += dx; o.y += dy; }
    }
    this._ride = p ? { dom, x: p.x, y: p.y } : null;
  }

  start() { let last = 0; const loop = (now = 0) => { this._raf = requestAnimationFrame(loop); if (now - last < this._rest(now)) return; last = now; this._frame(); }; loop(); }
  // On a touch screen the sky keeps full pace while anything flies, glides or is held; at rest its slow wheeling needs
  // only 30 pictures a second, and 12 when a card covers most of it. Less heat, longer battery, and cards that scroll freely.
  _rest(now) {
    if ((this._touch ??= matchMedia("(pointer: coarse)").matches) === false) return 0;
    const c = this.cam, g = this.camTarget; if (this._flight || this._wheel || this._drift || this._hand || this._keys?.size || this._diveAt || this._blooms.length || this._comets?.length || Math.abs(c.scale / g.scale - 1) > 0.002 || Math.hypot(c.x - g.x, c.y - g.y) * c.scale > 0.5) return 0;
    if (!(now - this._coverAt < 400)) { let open = 0; for (let i = 0; i < 9; i++) if (document.elementFromPoint(innerWidth * (0.2 + 0.3 * (i % 3)), innerHeight * (0.25 + 0.25 * Math.floor(i / 3))) === this.canvas) open++; this._coverAt = now; this._covered = open < 4; }
    return this._covered ? 80 : 30;
  }
  stop() { cancelAnimationFrame(this._raf); }

  _frame() {
    if (this.paused) return; // 2D render suspended while the 3D universe is active
    // A hand-rolled clock, so the cosmos can slow its dance when you rest on a body.
    const now = performance.now();
    if (this._lastFrame == null) { this._lastFrame = now; this._clock = now - this.t0; this._timeScale = 1; }
    const dt = Math.min(now - this._lastFrame, 60); this._lastFrame = now;
    // Resting the cursor on a body nearly stills the heavens so you can trace its lineage;
    // move away and the gentle revolution resumes.
    const want = (this.hover && this.mode === "cosmos") ? 0.07 : (this.reducedMotion ? 0.12 : 1);
    this._timeScale = lerp(this._timeScale, want, 0.08);
    this._clock += dt * this._timeScale;
    const t = this._clock;
    if (this.mode === "cosmos") {
      this._applyGalaxyDrift(t); this._rideAlong();
      this.positions = this.root ? this._localPositions(t) : this._mandalaPositions(t);
    }
    this._moveCamera(now, dt);
    this._render(t);
  }

  // ---------- the camera ----------
  // Callers only ever set camTarget. A far target is flown to along a smooth arc (draw back, sail
  // across, come in); a near one is eased to. The wheel and a released drag glide on their own.
  _moveCamera(now, dt) {
    const c = this.cam, g = this.camTarget, last = this._aim, still = Math.exp(-dt / 60);
    const retarget = !last || last.x !== g.x || last.y !== g.y || last.scale !== g.scale;
    const there = c.x === g.x && c.y === g.y && c.scale === g.scale;
    if (retarget) {
      this._aim = { x: g.x, y: g.y, scale: g.scale };
      const far = Math.hypot(g.x - c.x, g.y - c.y) * Math.min(c.scale, g.scale) > 160 || Math.abs(Math.log(g.scale / c.scale)) > 0.4;
      if (there) this._flight = null;
      else if (far && !this.reducedMotion) {
        const f = flightPath({ ...c }, { ...g }, Math.max(this.canvas.clientWidth, 400));
        const under = this._flight && now - this._flight.t0 > 120;
        this._flight = { ...f, t0: Math.max(now, this._holdUntil || 0), ms: clamp(560 + f.S * 520, 650, 2500), moving: under };
        this._stopDrift();
      } else this._flight = null;
    }
    const keys = this._keys?.size ? [...this._keys.values()] : null;
    if (keys) { // held keys: one steady glide, however the keyboard repeats
      this._flight = this._wheel = this._drift = null; const v = (this._kv ||= [0, 0, 0]), e = 1 - Math.exp(-dt / 90);
      for (let i = 0; i < 3; i++) v[i] += (keys.reduce((a, q) => a + q[i], 0) - v[i]) * e;
      c.x += (v[0] * 0.72 * dt) / c.scale; c.y += (v[1] * 0.72 * dt) / c.scale; c.scale = clamp(c.scale * Math.exp(v[2] * 0.0017 * dt), this._minZoom(), 2.6);
      g.x = c.x; g.y = c.y; g.scale = c.scale; this._aim = { ...c }; if (v[2] < 0) this._stepOut(c.scale);
    }
    const f = this._flight, w = this._wheel, d = this._drift;
    if (keys) { /* moved above */ } else if (f) {
      const k = clamp((now - f.t0) / f.ms, 0, 1);
      if (k >= 1) { c.x = g.x; c.y = g.y; c.scale = g.scale; this._flight = null; }
      else if (k > 0) { Object.assign(c, f.at(easeFlight(k, f.moving))); if (f.off) { c.x += f.off.x; c.y += f.off.y; } }
    } else if (w) { // the wheel: the point under the cursor stays under the cursor
      const ns = Math.abs(Math.log(w.to / c.scale)) < 0.002 ? w.to : c.scale * Math.pow(w.to / c.scale, 1 - still);
      this._zoomAt(w.mx, w.my, ns);
      if (ns === w.to) this._wheel = null;
    } else if (d) {
      c.x -= (d.x * dt) / c.scale; c.y -= (d.y * dt) / c.scale; g.x = c.x; g.y = c.y;
      const slow = Math.exp(-dt / 190); d.x *= slow; d.y *= slow;
      if (Math.hypot(d.x, d.y) < 0.015) this._drift = null;
      this._aim = { x: g.x, y: g.y, scale: g.scale };
    } else if (!there) {
      const k = this.reducedMotion ? 0.3 : 1 - Math.exp(-dt / 150);
      c.x = lerp(c.x, g.x, k); c.y = lerp(c.y, g.y, k); c.scale = lerp(c.scale, g.scale, k);
      if (Math.hypot(c.x - g.x, c.y - g.y) * c.scale < 0.05 && Math.abs(c.scale / g.scale - 1) < 0.0005) { c.x = g.x; c.y = g.y; c.scale = g.scale; }
    }
    // while the hands are on the sky, the furniture around it steps back
    const busy = !!(keys || this._wheel || this._drift || this._hand);
    if (busy) this._movedAt = now;
    const roaming = busy || now - (this._movedAt || -1e9) < 900;
    if (roaming !== this.roaming) { this.roaming = roaming; this.handlers.onRoam?.(roaming); }
    this._hud = lerp(this._hud ?? 1, this.hudShown && !this.hudShown() ? 0.22 : 1, 0.12);
  }
  _zoomAt(mx, my, ns) {
    const c = this.cam, wx = c.x + mx / c.scale, wy = c.y + my / c.scale;
    c.x = wx - mx / ns; c.y = wy - my / ns; c.scale = ns;
    this.camTarget.x = c.x; this.camTarget.y = c.y; this.camTarget.scale = ns;
    this._aim = { x: c.x, y: c.y, scale: ns };
  }
  hold(key, v) { (this._keys ||= new Map()).set(key, v); }
  letGo(key) {
    if (!this._keys?.size) return; key ? this._keys.delete(key) : this._keys.clear(); if (this._keys.size) return;
    const v = this._kv || [0, 0, 0]; this._kv = null; // and it coasts to rest
    if (Math.abs(v[2]) > 0.05) this._wheel = { to: clamp(this.cam.scale * Math.exp(v[2] * 0.22), this._minZoom(), 2.6), mx: 0, my: 0 }; else if (Math.hypot(v[0], v[1]) > 0.05) this._drift = { x: -v[0] * 0.72, y: -v[1] * 0.72 };
  }
  // drawing back far enough from a being's own little cosmos leaves it for the universe it lives in
  _stepOut(to) {
    if (!this.root || this.mode !== "cosmos" || !this._fitScale || to > this._fitScale * 0.5) return false;
    this._keys?.clear(); this.travelTo(this._domain(this.graph.get(this.root) || {})); this._zoomLock = performance.now() + 700; return true;
  }
  _stopDrift() { this._wheel = this._drift = null; }
  /** The opening scene holds the first flight until its light has filled the screen. */
  holdFlight(ms) { this._holdUntil = performance.now() + ms; }

  _render(t) {
    const ctx = this.ctx, W = this.canvas.clientWidth, H = this.canvas.clientHeight;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    this._paintBackground(ctx, W, H, t);

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(this.cam.scale, this.cam.scale);
    ctx.translate(-this.cam.x, -this.cam.y);
    // world-space bounds of what's on screen — used to skip drawing anything off-screen
    const _hw = (W / 2) / this.cam.scale, _hh = (H / 2) / this.cam.scale;
    this._vb = { l: this.cam.x - _hw, t: this.cam.y - _hh, r: this.cam.x + _hw, b: this.cam.y + _hh };

    if (this.mode === "cosmos" && !this.root) {
      this._computeLit();
      if (!this.lens) { // a lens shows only its constellation — skip the orbit web, rings & atmospheres
        this._drawGalaxyLinks(ctx);
        this._paintDomainAtmospheres(ctx, t);
        this._drawRevealRings(ctx, t);
        this._drawOrbitLinks(ctx);
      }
      this._drawFigures(ctx, t);
    } else { this._lit = null; }
    if (this.mode === "timeline") this._drawTimelineBands(ctx);

    this._drawHoverWeb(ctx);
    this._drawEventLight(ctx);
    this._drawComets(ctx);
    this._drawThreads(ctx);
    this._drawNodes(ctx, t);
    this._drawBlooms(ctx);
    if (this.mode === "cosmos" && !this.root && !this.lens) this._drawDomainLabels(ctx, t);
    ctx.restore();
    if (this._diveAt) { // a sub-cosmos emerges out of the dark as the camera dives into it
      const k = (performance.now() - this._diveAt) / 700;
      if (k >= 1) this._diveAt = null;
      else { ctx.fillStyle = `rgba(6,9,14,${0.85 * Math.pow(1 - k, 1.6)})`; ctx.fillRect(0, 0, W, H); }
    }
    this._drawLabels(ctx, W, H);

    // the locator map floats in screen space, on top of everything — in the overview AND
    // after you dive into a node, so you always know which universe you're inside.
    if (this.mode === "cosmos") {
      const dim = (this._hud ?? 1) < 0.99;
      if (!dim) this._drawMinimap(ctx, W, H);
      else { this._hudDim = this._hud; this._drawMinimap(ctx, W, H); this._hudDim = null; }
    }
  }

  // ---------- locator minimap: "where am I, where is my view" ----------
  // the nearest galaxy to a world point, if the point falls within its reach
  _galaxyAt(wx, wy, loose = false) {
    if (!this.islandCenter) return null;
    let best = null, bestD = Infinity;
    for (const [dom, c] of this.islandCenter) {
      const R = (this.islandMaxR.get(dom) || 200) * (loose ? 1.35 : 1.0) + 70;
      const d = Math.hypot(wx - c.x, wy - c.y);
      if (d < R && d < bestD) { bestD = d; best = dom; }
    }
    return best;
  }

  // glide the camera to frame a whole universe
  _flyToGalaxy(dom, quiet) {
    const c = this.islandCenter.get(dom); if (!c) return; this._toward = dom;
    const r = FIGURES[dom] ? FIGURES[dom].core + (dom === "saints" ? 260 : dom === "cosmos" ? 60 : 115) : (this.islandMaxR.get(dom) || 300) + 140;
    const v = this._freeSky(), up = dom === "cosmos" ? 84 : 0, s = clamp(Math.min(v.w, v.h - up) / (2 * r), 0.08, 2.0); // the Worlds leave room above for their name and the way in
    this.camTarget.x = c.x - v.dx / s; this.camTarget.y = c.y - (v.dy + up / 2) / s; this.camTarget.scale = s;
    this._zoomLock = performance.now() + 450;
    if (!quiet && this.handlers.onGalaxy) this.handlers.onGalaxy(dom); // for shareable deep-links
  }

  // the universe that fills the view, if you have come close to one
  nearUniverse() {
    const dom = this._galaxyAt(this.cam.x, this.cam.y); return dom && (this.islandMaxR.get(dom) || 0) * this.cam.scale > Math.min(170, Math.min(this.canvas.clientWidth, this.canvas.clientHeight) * 0.28) ? dom : null; // a phone's whole width is a smaller thing
  }

  // where the Worlds' name stands on the screen, for the way in that floats above it
  worldsDoor() {
    const c = this.islandCenter?.get("cosmos"), R = (this.islandMaxR.get("cosmos") || 0) * this.cam.scale; if (!c) return null;
    const n = this.cam.scale < 0.7 && this._worldsName; if (n) return { x: n.x, y: n.y - n.h - 8 }; // just over the name
    return { x: (c.x - this.cam.x) * this.cam.scale + this.canvas.clientWidth / 2, y: (c.y - this.cam.y) * this.cam.scale + this.canvas.clientHeight / 2 - R * 1.06 - 8 };
  }
  // true when no universe is anywhere in view
  adrift() {
    if (!this.islandCenter) return false; const w = this.canvas.clientWidth / 2 / this.cam.scale, h = this.canvas.clientHeight / 2 / this.cam.scale, b = { l: this.cam.x - w, r: this.cam.x + w, t: this.cam.y - h, b: this.cam.y + h };
    for (const [dom, c] of this.islandCenter) { const r = this.islandMaxR.get(dom) || 200; if (c.x + r > b.l && c.x - r < b.r && c.y + r > b.t && c.y - r < b.b) return false; } return true;
  }

  _minimapToWorld(sx, sy) {
    const mm = this._minimap; if (!mm) return { x: this.cam.x, y: this.cam.y };
    return { x: mm.minX + (sx - mm.offX) / mm.scaleM, y: mm.minY + (sy - mm.offY) / mm.scaleM };
  }

  // search: fly to a node IN THE OVERVIEW and light it in context (don't dive straight in,
  // so you see where it lives and what it's bound to). A second click dives in.
  locate(id) {
    const n = this.graph.get(id); if (!n) return;
    this._exitLens();
    if (this.mode !== "cosmos") { this.focus(id); return; }
    this.root = null; this._local = null;
    const t = this._clock != null ? this._clock : (performance.now() - this.t0);
    this.positions = this._mandalaPositions(t);
    const p = this.positions.get(id);
    if (!p) { this.focus(id); return; }           // orphan with no mandala seat → dive in
    const m = this.mandala.get(id);
    const thr = m ? (DEPTH_REVEAL[m.depth] ?? DEPTH_REVEAL_DEEP) : 0.6;
    this.camTarget.x = p.x; this.camTarget.y = p.y;
    this.camTarget.scale = clamp(thr + 0.3, 0.55, 1.8);
    this.selected = id; this.hover = id; this._computeLit();
    this._zoomLock = performance.now() + 550;
    if (this.handlers.onSelect) this.handlers.onSelect(id);
    const v = this._freeSky(); // and come to rest in the open sky, not behind the card
    this.camTarget.x = p.x - v.dx / this.camTarget.scale; this.camTarget.y = p.y - v.dy / this.camTarget.scale;
  }

  // come to rest before a being without opening its card (the fly-around)
  visit(id) {
    this.root = null; this._local = null; this.selected = null; this.positions = this._mandalaPositions(this._clock ?? performance.now() - this.t0);
    const p = this.positions.get(id), m = this.mandala.get(id); if (!p) return false; const s = clamp((m ? (DEPTH_REVEAL[m.depth] ?? DEPTH_REVEAL_DEEP) : 0.6) + 0.25, 0.6, 1.4), v = this._freeSky();
    this._tourAt = this.hover = id; this._computeLit(); this.camTarget.x = p.x - v.dx / s; this.camTarget.y = p.y - v.dy / s; this.camTarget.scale = s; return true;
  }
  endVisit() { if (!this._tourAt) return; this._tourAt = null; this.hover = null; this._computeLit(); }

  // a comet that flies from one being to another (story steps, timeline play)
  comet(fromId, toId) {
    if (!fromId || !toId || fromId === toId || this.reducedMotion) return;
    (this._comets ||= []).push({ a: fromId, b: toId, t0: performance.now() });
  }

  _drawComets(ctx) {
    const list = this._comets; if (!list || !list.length) return;
    const pos = this.positions; if (!pos) return;
    const now = performance.now(), D = 1500, s = this.cam.scale;
    this._comets = list.filter((c) => now - c.t0 < D + 600);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const c of this._comets) {
      const a = pos.get(c.a), b = pos.get(c.b); if (!a || !b) continue;
      const k = Math.min(1, (now - c.t0) / D);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // ease in-out
      const fade = k < 1 ? 1 : Math.max(0, 1 - (now - c.t0 - D) / 600);
      // a gentle arc rather than a straight line
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
      const cx = mx - dy * BEND, cy = my + dx * BEND;
      const at = (u) => ({ x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * cx + u * u * b.x, y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * cy + u * u * b.y });
      // trail
      ctx.lineCap = "round";
      for (let i = 0; i < 14; i++) {
        const u0 = Math.max(0, e - (i + 1) * 0.025), u1 = Math.max(0, e - i * 0.025);
        const p0 = at(u0), p1 = at(u1);
        ctx.strokeStyle = `rgba(255,214,140,${(0.55 * (1 - i / 14)) * fade})`;
        ctx.lineWidth = (3.2 * (1 - i / 14) + 0.4) / s;
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
      // head
      const h = at(e);
      const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, 14 / s);
      g.addColorStop(0, `rgba(255,246,220,${0.95 * fade})`); g.addColorStop(0.35, `rgba(255,205,120,${0.55 * fade})`); g.addColorStop(1, "rgba(255,190,90,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, 14 / s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Devanāgarī names for map labels (cached — transliteration runs once per body)
  _deva(n) {
    const c = (this._devaCache ||= new Map());
    if (!c.has(n.id)) c.set(n.id, this.devaFn ? this.devaFn(n) : n.name);
    return c.get(n.id);
  }

  // fit the overview camera around a set of beings (a timeline event's cast)
  frame(ids) {
    if (this.mode !== "cosmos") return;
    this._exitLens();
    this.root = null; this._local = null;
    const t = this._clock != null ? this._clock : (performance.now() - this.t0);
    this.positions = this._mandalaPositions(t);
    const pts = ids.map((i) => this.positions.get(i)).filter(Boolean);
    if (!pts.length) return;
    let l = Infinity, r = -Infinity, tp = Infinity, b = -Infinity;
    for (const p of pts) { l = Math.min(l, p.x); r = Math.max(r, p.x); tp = Math.min(tp, p.y); b = Math.max(b, p.y); }
    // what the chrome covers (top bar, timeline dock, card) — frame inside what is actually visible
    const ins = (this.insetsFn && this.insetsFn()) || { top: 0, bottom: 0, left: 0, right: 0 };
    const w = (this.canvas.clientWidth || 1200) - ins.left - ins.right, h = (this.canvas.clientHeight || 800) - ins.top - ins.bottom;
    const pw = Math.max(r - l, 260), ph = Math.max(b - tp, 200);
    const sc = clamp(Math.min(w * 0.8 / pw, h * 0.72 / ph), 0.03, 1.2);
    this.camTarget.scale = sc;
    this.camTarget.x = (l + r) / 2 - ((ins.left - ins.right) / 2) / sc;
    this.camTarget.y = (tp + b) / 2 - ((ins.top - ins.bottom) / 2) / sc;
    this._zoomLock = performance.now() + 550;
  }

  // cinematic spotlight: fly to a node in the overview and light its lineage, WITHOUT
  // diving in or opening the side panel — used by Story Mode so the camera glides across
  // the living cosmos while narration plays.
  spotlight(id) {
    const n = this.graph.get(id); if (!n) return;
    this._exitLens();
    this.root = null; this._local = null;
    const t = this._clock != null ? this._clock : (performance.now() - this.t0);
    this.positions = this._mandalaPositions(t);
    const p = this.positions.get(id);
    if (!p) return;
    const m = this.mandala.get(id);
    const thr = m ? (DEPTH_REVEAL[m.depth] ?? DEPTH_REVEAL_DEEP) : 0.6;
    this.camTarget.x = p.x; this.camTarget.y = p.y;
    this.camTarget.scale = clamp(thr + 0.45, 0.7, 2.0);
    this.selected = id; this.hover = id; this._computeLit();
    this.bloom(id);
    this._zoomLock = performance.now() + 600;
  }

  // leave a sub-cosmos and fly straight to a universe (used by the map while dived in)
  travelTo(dom) {
    this._exitLens();
    this.selected = null; this.root = null; this._local = null;
    if (this.handlers.onExit) this.handlers.onExit();
    this._flyToGalaxy(dom);
  }

  _drawMinimap(ctx, W, H) {
    if (!this.islandCenter || this.islandCenter.size === 0) return;
    // on phones the header wraps into this corner — the trail breadcrumb orients you instead
    if (W <= 760 || document.body.classList.contains("chron-open")) { this._minimap = null; return; }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [dom, c] of this.islandCenter) {
      const r = this.islandMaxR.get(dom) || 200;
      minX = Math.min(minX, c.x - r); maxX = Math.max(maxX, c.x + r);
      minY = Math.min(minY, c.y - r); maxY = Math.max(maxY, c.y + r);
    }
    const pad = 14, box = { x: 18, y: this.minimapTop || 104, w: 150, h: 150 };
    const innerW = box.w - pad * 2, innerH = box.h - pad * 2;
    const spanX = Math.max(1, maxX - minX), spanY = Math.max(1, maxY - minY);
    const scaleM = Math.min(innerW / spanX, innerH / spanY);
    const offX = box.x + pad + (innerW - spanX * scaleM) / 2;
    const offY = box.y + pad + (innerH - spanY * scaleM) / 2;
    const toMM = (wx, wy) => ({ x: offX + (wx - minX) * scaleM, y: offY + (wy - minY) * scaleM });
    this._minimap = { x: box.x, y: box.y, w: box.w, h: box.h, minX, minY, scaleM, offX, offY };

    // which universe is in focus: the one your view sits in (overview) or the home
    // galaxy of the node you've dived into (sub-cosmos).
    const inSub = !!this.root;
    const curDom = inSub ? this._domain(this.graph.get(this.root) || {})
                         : this._galaxyAt(this.cam.x, this.cam.y, true);
    const H0 = this._hudDim ?? 1;
    ctx.save(); ctx.globalAlpha = H0;
    roundRect(ctx, box.x, box.y, box.w, box.h, 10);
    ctx.fillStyle = "rgba(10,16,22,0.62)"; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.clip();
    // galaxies
    for (const [dom, c] of this.islandCenter) {
      const m = toMM(c.x, c.y);
      const rr = clamp((this.islandMaxR.get(dom) || 200) * scaleM * 0.5, 2.5, 7);
      ctx.globalAlpha = H0 * (dom === curDom ? 1 : (inSub ? 0.4 : 0.92));
      ctx.fillStyle = DOMAIN_COLOR[dom] || "#e8c07d";
      ctx.beginPath(); ctx.arc(m.x, m.y, rr, 0, TAU); ctx.fill();
      if (dom === curDom) {
        ctx.globalAlpha = H0; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(m.x, m.y, rr + 3, 0, TAU); ctx.stroke();
      }
    }
    if (!inSub) {
      // the slice of the cosmos your screen currently shows
      const vL = this.cam.x - (W / 2) / this.cam.scale, vT = this.cam.y - (H / 2) / this.cam.scale;
      const vR = this.cam.x + (W / 2) / this.cam.scale, vB = this.cam.y + (H / 2) / this.cam.scale;
      const a = toMM(vL, vT), b = toMM(vR, vB);
      ctx.globalAlpha = H0; ctx.strokeStyle = "rgba(255,240,200,0.9)"; ctx.lineWidth = 1.2;
      ctx.strokeRect(a.x, a.y, Math.max(3, b.x - a.x), Math.max(3, b.y - a.y));
    } else if (curDom && this.islandCenter.get(curDom)) {
      // a pulsing beacon on the universe you dived into
      const c = this.islandCenter.get(curDom), m = toMM(c.x, c.y);
      const pulse = 5 + 2.4 * Math.sin(performance.now() * 0.004);
      ctx.globalAlpha = 0.85 * H0; ctx.strokeStyle = "rgba(255,240,200,0.9)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(m.x, m.y, 7 + pulse, 0, TAU); ctx.stroke();
    }
    ctx.restore();
    // caption
    const hi = this.script === "deva";
    ctx.save(); ctx.globalAlpha = H0;
    ctx.textAlign = "left"; ctx.textBaseline = "top";
    if (inSub) {
      const rn = this.graph.get(this.root);
      ctx.font = "600 12px Georgia, serif";
      ctx.fillStyle = hexA(DOMAIN_COLOR[curDom] || "#e8c07d", 0.95);
      ctx.fillText("▸ " + (rn ? (hi && this.devaFn?.(rn)) || rn.name : ""), box.x, box.y + box.h + 6);
      ctx.font = "400 10px Georgia, serif"; ctx.fillStyle = "rgba(200,212,220,0.5)";
      ctx.fillText(hi ? this._uni(curDom) + " में · बाहर आने के लिए मानचित्र दबाएँ" : "in " + this._uni(curDom) + " · click map to leave", box.x, box.y + box.h + 22);
    } else {
      if (curDom) {
        ctx.font = "600 12px Georgia, serif";
        ctx.fillStyle = hexA(DOMAIN_COLOR[curDom] || "#e8c07d", 0.95);
        ctx.fillText("● " + this._uni(curDom), box.x, box.y + box.h + 6);
      }
      ctx.font = "400 10px Georgia, serif"; ctx.fillStyle = "rgba(200,212,220,0.42)";
      ctx.fillText(hi ? "यात्रा के लिए मानचित्र दबाएँ" : "click the map to travel", box.x, box.y + box.h + 22);
    }
    ctx.restore();
  }

  // a golden ring blossoming outward the moment a node is first beheld
  bloom(id) { this._blooms.push({ id, start: performance.now() }); }
  _drawBlooms(ctx) {
    if (!this._blooms.length) return;
    const now = performance.now(), pos = this.positions;
    ctx.save();
    for (let i = this._blooms.length - 1; i >= 0; i--) {
      const b = this._blooms[i];
      const age = (now - b.start) / 950;
      if (age >= 1 || !pos || !pos.has(b.id)) { this._blooms.splice(i, 1); continue; }
      const p = pos.get(b.id);
      const n = this.graph.get(b.id);
      const r = n ? this._nodeRadius(n) : 6;
      const rr = r + age * r * 10;
      ctx.globalAlpha = (1 - age) * 0.85;
      ctx.strokeStyle = "#ffe9b0";
      ctx.lineWidth = 2 / this.cam.scale;
      ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  _paintBackground(ctx, W, H, t) {
    // the sky takes the hue of the universe you are in, deepening as you come closer
    const rootDom = this.mode === "cosmos" && this.root ? this._domain(this.graph.get(this.root) || {}) : null;
    const near = rootDom || (this.mode === "cosmos" ? this._galaxyAt(this.cam.x, this.cam.y, true) : null);
    const want = rootDom ? 1 : near ? clamp((this.cam.scale - 0.12) / 0.55, 0, 0.85) : 0;
    const hue = (near && DOMAIN_COLOR[near]) || "#4a6b8c", aim = [1, 3, 5].map((i) => parseInt(hue.slice(i, i + 2), 16));
    const tint = (this._tint ||= { c: aim, k: want });
    tint.c = tint.c.map((v, i) => lerp(v, aim[i], 0.05)); tint.k = lerp(tint.k, want, 0.05);
    const shade = (base, deep) => { const b = [1, 3, 5].map((i) => parseInt(base.slice(i, i + 2), 16)); return `rgb(${b.map((v, i) => Math.round(lerp(v, lerp(tint.c[i], 9, deep), tint.k * 0.6))).join(",")})`; };
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.8);
    g.addColorStop(0, shade("#17223d", 0.64));
    g.addColorStop(0.45, shade("#0d152a", 0.82));
    g.addColorStop(1, shade("#060914", 0.97));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // where the universes stand: no star names there, and the sky softens behind the one you are near
    const keep = []; if (this.mode === "cosmos" && !this.root && this.islandCenter) for (const [dom, c] of this.islandCenter) { const r = (this.islandMaxR.get(dom) || 200) * this.cam.scale, x = (c.x - this.cam.x) * this.cam.scale + W / 2, y = (c.y - this.cam.y) * this.cam.scale + H / 2; if (x + r > 0 && x - r < W && y + r > 0 && y - r < H) keep.push({ x, y, r: r * 1.04 }); }
    this.sky.draw(ctx, W, H, this.cam, this.reducedMotion ? 0 : t, this.lite, { home: this._homeScale, calm: this.reducedMotion || this.lite, dim: this.lens ? 0.45 : this.mode !== "cosmos" ? 0.5 : this.root ? 0.6 : 1, keep });
    for (const q of keep) { const k = clamp((q.r - 120) / 200, 0, 0.72); if (k < 0.02) continue; const v = ctx.createRadialGradient(q.x, q.y, q.r * 0.6, q.x, q.y, q.r * 1.12); v.addColorStop(0, `rgba(9,13,26,${k})`); v.addColorStop(1, "rgba(9,13,26,0)"); ctx.fillStyle = v; ctx.fillRect(q.x - q.r * 1.12, q.y - q.r * 1.12, q.r * 2.24, q.r * 2.24); }
    if (this.firm.data && this.sky.v) this.firm.events(ctx, W, H, this.sky.v, { map: true, still: this.reducedMotion || document.body.classList.contains("gal-open"), dim: this.mode !== "cosmos" || this.lens || this.root ? 0.6 : 1 }); // shooting stars and fireballs shine at full strength

    // a soft luminous bloom of the same hue at the heart of the sub-cosmos
    if (rootDom) {
      const dc = DOMAIN_COLOR[rootDom] || "#5a6b8c";
      const gw = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
      gw.addColorStop(0, hexA(dc, 0.16));
      gw.addColorStop(0.55, hexA(dc, 0.05));
      gw.addColorStop(1, hexA(dc, 0));
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = gw; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  // the orbit each family travels — one faint circle per parent, drawn through its children's ring.
  // Brightens for the lineage under the cursor; hidden until its bodies begin to resolve on zoom.
  // the wheel of time, the tower of worlds and the lotus of saints, under their bodies
  _drawFigures(ctx, t) {
    const vb = this._vb, sc = this.cam.scale, lensDom = { yuga: "time", loka: "cosmos", graha: "cosmos" }[this.lens];
    for (const dom of Object.keys(DRAW)) {
      const c = this.islandCenter.get(dom); if (!c || (this.lens && dom !== lensDom)) continue;
      const R = FIGURES[dom].core + 40;
      if (c.x + R < vb.l || c.x - R > vb.r || c.y + R < vb.t || c.y - R > vb.b) continue;
      const fade = clamp((sc * R - 90) / 160, 0, 1) * (this._lit ? 0.55 : 1) * (this.lens === "graha" ? 0.35 : 1); // from afar a galaxy like the rest
      if (fade > 0.02) DRAW[dom](ctx, c, t, sc, fade, this.script === "deva");
    }
  }

  _drawRevealRings(ctx, t) {
    const pos = this.positions; if (!pos) return;
    const lit = this._lit;
    ctx.save();
    const vb = this._vb;
    for (const [pid, kids] of this._childrenOf) {
      if (!kids || !kids.length) continue;
      const pp = pos.get(pid); if (!pp) continue;
      const first = kids.find((k) => !this.mandala.get(k)?.fig), m0 = this.mandala.get(first); if (!m0 || !m0.localR || m0.onRim) continue;
      const R = m0.localR;
      if (vb && (pp.x + R < vb.l || pp.x - R > vb.r || pp.y + R < vb.t || pp.y - R > vb.b)) continue; // ring off-screen
      const ra = this._revealAlpha(first);
      if (ra <= 0.04) continue;
      const onPath = lit && lit.has(pid);
      ctx.beginPath(); ctx.arc(pp.x, pp.y, m0.localR, 0, TAU);
      ctx.lineWidth = (onPath ? 1.3 : 0.7) / this.cam.scale;
      ctx.strokeStyle = hexA(DOMAIN_COLOR[m0.dom] || "#e8c07d", (onPath ? 0.2 : 0.055) * ra);
      ctx.stroke();
    }
    ctx.restore();
  }

  // the web of light binding the universes — threads that cross from one galaxy to another
  _drawGalaxyLinks(ctx) {
    if (!this.galaxyLinks || !this.islandCenter) return;
    // resting on a body lights the threads running from ITS universe to the others it binds
    const hoverDom = this.hover ? this._domain(this.graph.get(this.hover) || {}) : null;
    ctx.save();
    for (const lk of this.galaxyLinks) {
      const A = this.islandCenter.get(lk.a), B = this.islandCenter.get(lk.b);
      if (!A || !B) continue;
      const w = clamp(lk.count / 14, 0.04, 0.5);
      const lit = hoverDom && (lk.a === hoverDom || lk.b === hoverDom);
      if (lit) {
        ctx.lineWidth = 1.6 / this.cam.scale;
        ctx.strokeStyle = `rgba(196,228,248,${0.12 + w * 0.3})`;
      } else {
        ctx.lineWidth = 1 / this.cam.scale;
        ctx.strokeStyle = `rgba(150,195,215,${(hoverDom ? 0.015 : 0.03) + w * 0.1})`;
      }
      thread(ctx, A, B, 0.1);
    }
    ctx.restore();
  }

  // a luminous nebula for each universe, glowing around its own galactic centre.
  _paintDomainAtmospheres(ctx, t) {
    if (!this.islandCenter) return;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const [dom, c] of this.islandCenter) {
      const dc = DOMAIN_COLOR[dom]; if (!dc) continue;
      const R = ((this.islandMaxR.get(dom) || 140) + 360) * lerp(1.45, 1, clamp((this.cam.scale - 0.1) / 0.3, 0, 1)) * (1 + 0.03 * Math.sin(t * 0.0005 + (ISLAND_ANGLE[dom] || 0))), vb = this._vb;
      if (vb && (c.x + R < vb.l || c.x - R > vb.r || c.y + R < vb.t || c.y - R > vb.b)) continue;
      const { cloud, dust } = galaxySprite(dom, dc, hash(dom)), span = R * this.cam.scale;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(t * 0.000012);
      ctx.globalAlpha = lerp(1, 0.34, clamp((span - 200) / 380, 0, 1)); // a galaxy from afar; a quiet mist once you are inside, so its beings stand out
      ctx.drawImage(cloud, -R, -R, R * 2, R * 2);
      const fine = clamp((460 - span) / 220, 0, 1); // the fine dust dissolves before it could be mistaken for beings
      if (fine > 0.02 && !this.lite) { ctx.globalAlpha = fine; ctx.drawImage(dust, -R, -R, R * 2, R * 2); }
      ctx.restore();
    }
    ctx.restore();
  }

  // the name of each universe, set beside its galaxy where there is clear sky — fades as you dive in.
  _drawDomainLabels(ctx, t) {
    this._titleBoxes = [];
    if (!this.islandCenter) return;
    const sc = this.cam.scale, la = clamp((0.92 - sc) / 0.32, 0, 1); // fade out when zoomed into a galaxy
    if (la <= 0.02) return;
    const W = this.canvas.clientWidth, H = this.canvas.clientHeight, phone = W <= 760;
    const near = clamp((sc - 0.1) / 0.2, 0, 1); // far off the names are small; they grow as you approach
    const fs = Math.round(lerp(phone ? 13 : 16.5, phone ? 18 : 24, near) * 2) / 2, hh = fs * 0.62;
    const now = performance.now(), ins = now - (this._insAt || -1e9) < 250 ? this._ins : ((this._insAt = now), (this._ins = (this.insetsFn && this.insetsFn()) || { top: 0, bottom: 0, left: 0, right: 0 })); // measuring the page is dear: a few times a second is enough
    const sky = { l: (phone ? 0 : Math.max(ins.left || 0, 175)) + 12, r: W - (ins.right || 0) - 12, t: (ins.top || 0) + 12, b: H - (ins.bottom || 0) - 12 };
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); // screen pixels
    ctx.font = `600 ${fs}px Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.85)"; ctx.shadowBlur = 8;
    const all = [];
    for (const [dom, c] of this.islandCenter) {
      const x = (c.x - this.cam.x) * sc + W / 2, y = (c.y - this.cam.y) * sc + H / 2, R = (this.islandMaxR.get(dom) || 140) * sc;
      if (x + R < -80 || x - R > W + 80 || y + R < -40 || y - R > H + 40) continue;
      const full = this._uni(dom), text = phone && near < 0.5 ? full.replace(/^The /, "") : full;
      all.push({ dom, x, y, R, text, w: ctx.measureText(text).width / 2 + 5 });
    }
    all.sort((a, b) => Math.hypot(a.x - W / 2, a.y - H / 2) - Math.hypot(b.x - W / 2, b.y - H / 2)); // the crowded middle chooses first
    const sides = this._titleSide || (this._titleSide = new Map());
    const over = (p, w, o) => Math.max(0, Math.min(p[0] + w, o.r) - Math.max(p[0] - w, o.l)) * Math.max(0, Math.min(p[1] + hh, o.b) - Math.max(p[1] - hh, o.t));
    const room = phone ? 3 : 8; // clear air kept around every name
    for (let pass = 0; pass < 3; pass++) for (const g of all) { // the first to choose may choose again once the rest have settled
      const up = Math.max(g.R * lerp(0.86, 1.06, near), 14) + hh, out = Math.max(g.R * 0.8, 14) + g.w;
      const spots = [[0, -up], [0, up], [out, 0], [-out, 0], [out * 0.8, -up * 0.75], [-out * 0.8, -up * 0.75], [out * 0.8, up * 0.75], [-out * 0.8, up * 0.75], [g.w * 0.6, -up], [-g.w * 0.6, -up], [g.w * 0.6, up], [-g.w * 0.6, up], [0, -up - hh * 1.6], [0, up + hh * 1.6]];
      const inView = g.x - g.R > 0 && g.x + g.R < W && g.y - g.R > 0 && g.y + g.R < H, held = sides.get(g.dom);
      let best = null;
      spots.forEach(([dx, dy], k) => {
        const p = [g.x + dx, g.y + dy];
        // only a galaxy that is itself in view has its name nudged into the free sky
        if (inView) { p[0] = clamp(p[0], sky.l + g.w, Math.max(sky.l + g.w, sky.r - g.w)); p[1] = clamp(p[1], sky.t + hh, Math.max(sky.t + hh, sky.b - hh)); }
        if (g.dom === "cosmos" && g.R > 170) p[1] = Math.max(p[1], sky.t + hh + 46); // under its button
        let cost = k * 12 + (k === held ? -90 : 0); // and it keeps its side while it can, so names do not hop about
        for (const o of all) {
          if (o !== g && o.box) cost += over(p, g.w + room, { l: o.box.l, r: o.box.r, t: o.box.t - room / 2, b: o.box.b + room / 2 }) * 8;
          const q = Math.max(o.R * (o === g ? 0.5 : 0.72), 7); cost += over(p, g.w, { l: o.x - q, r: o.x + q, t: o.y - q, b: o.y + q }) * (phone ? 3 : 1.5); // and off the galaxies themselves
        }
        if (!best || cost < best.cost) best = { cost, k, p };
      });
      g.best = best; g.box = { l: best.p[0] - g.w, r: best.p[0] + g.w, t: best.p[1] - hh, b: best.p[1] + hh };
    }
    for (const g of all) {
      const best = g.best; sides.set(g.dom, best.k);
      // glide to a new side rather than jump there
      const at = g.at = this._titleAt?.get(g.dom) || [best.p[0] - g.x, best.p[1] - g.y], e = this.reducedMotion || near > 0 ? 1 : 0.14;
      at[0] += (best.p[0] - g.x - at[0]) * e; at[1] += (best.p[1] - g.y - at[1]) * e;
      (this._titleAt ||= new Map()).set(g.dom, at);
      if (la > 0.3) this._titleBoxes.push(g.box); // the names of beings keep clear of it
      if (!phone && g.box.b < sky.t - 4) continue; // a name that would slide beneath the header waits for its signpost
      ctx.fillStyle = hexA(DOMAIN_COLOR[g.dom] || "#eac482", 0.96 * la);
      ctx.fillText(g.text, g.x + at[0], g.y + at[1]); if (g.dom === "cosmos") this._worldsName = { x: g.x + at[0], y: g.y + at[1], h: hh };
    }
    ctx.restore();
  }


  _drawTimelineBands(ctx) {
    const m = this._timelineMeta; if (!m) return;
    const hi = this.script === "deva", tall = 180 + m.rows * 62;
    ctx.save(); ctx.textAlign = "center";
    m.yugas.forEach((y, i) => {
      const x = i * m.colW, on = y.id === this.epoch;
      ctx.fillStyle = on ? "rgba(234,196,130,0.09)" : "rgba(255,255,255,0.03)";
      ctx.beginPath(); ctx.roundRect(x - m.colW / 2 + 8, -346, m.colW - 16, tall, 22); ctx.fill();
      ctx.font = "600 24px Georgia, serif"; ctx.fillStyle = on ? "#f8e3b6" : TYPE_COLOR.yuga; ctx.fillText(hi ? this._deva(y) : y.name, x, -310);
      ctx.font = "15px Georgia, serif"; ctx.fillStyle = "#b4bacb"; ctx.fillText(hi ? `${m.count[i]} पात्र` : `${m.count[i]} beings`, x, -286);
    });
    ctx.restore();
  }

  // hovering a body draws its relationships across the cosmos, each thread labelled
  _drawHoverWeb(ctx) {
    this._relLabels = this.mode === "network" ? (this._netGroups || []).map((g) => ({ ...g, text: this.script === "deva" ? inHindi(g.text) : g.text })) : [];
    const h = this.hover, s = this.cam.scale;
    if (!h || (h === this.selected && !this.root) || this.mode !== "cosmos" || this.lens || h === this.root) { this._hoverSince = this._hoverId = null; return; }
    if (this._hoverId !== h) { this._hoverId = h; this._hoverSince = performance.now(); }
    const pos = this.positions; const a = pos && pos.get(h); if (!a) return;
    const age = Math.min(1, (performance.now() - this._hoverSince) / 280); // fade in, no flicker
    const nbs = this.graph.neighbors(h), seen = new Set(), k = Math.min(1, Math.sqrt(10 / Math.max(10, nbs.length)));
    const col = this.domainColor(h), lights = [];
    ctx.save();
    for (const nb of nbs) {
      const o = nb.node.id; if (seen.has(o)) continue; seen.add(o);
      const b = pos.get(o); if (!b) continue;
      if (!this.root && this._revealAlpha(o) <= 0.05 && !this.mandala.get(o)?.isRoot) continue;
      ctx.setLineDash(nb.edge.tag === "folk" ? [5 / s, 4 / s] : []);
      const c = threadOfLight(ctx, a, b, "#ffe3ae", this.domainColor(o) || col, 0.85 * k * age, 1.5 / s);
      lights.push([a, c, b]);
      if (nb.label) { const q = along(a, c, b, 0.5); this._relLabels.push({ x: q.x, y: q.y, text: this.script === "deva" ? inHindi(nb.label) : nb.label, d: Math.hypot(b.x - a.x, b.y - a.y), age }); }
    }
    ctx.restore();
    this._runLights(ctx, lights, age);
  }

  // small lights running outward along lit threads, so the eye sees what leads where
  _runLights(ctx, list, age) {
    if (this.reducedMotion || this.lite || !list.length) return;
    const s = this.cam.scale, dot = starSprite("#ffe3ae", "#ffd08a", false), T = performance.now() / 2600;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    list.slice(0, 40).forEach(([a, c, b], i) => {
      const u = (T + i * 0.618) % 1, q = along(a, c, b, u), r = 7 / s;
      ctx.globalAlpha = Math.sin(Math.PI * u) * 0.8 * age; ctx.drawImage(dot, q.x - r, q.y - r, r * 2, r * 2);
    });
    ctx.restore();
  }

  _drawThreads(ctx) {
    const net = this.mode === "network", me = this.selected || (net && this._netOf);
    if (!me) return;
    const pos = this.positions; if (!pos) return;
    const s = this.cam.scale, from = this._focusPoint(me);
    const threads = net ? (this._networkEdges || []) : this.graph.neighbors(me).map((nb) => ({ edge: nb.edge }));
    // a soft web at rest; when the eye settles on one of its stars, the rest of the web steps back
    const other = this.hover && this.hover !== me && pos.has(this.hover);
    const base = (threads.length > 24 ? 0.26 : 0.42) * (other ? 0.35 : 1), lights = [];
    ctx.save();
    for (const { edge } of threads) {
      const otherId = edge.from === me ? edge.to : edge.from;
      const a = net ? pos.get(edge.from) : from, b = pos.get(net ? edge.to : otherId);
      if (!a || !b || a === b) continue;
      if (this.mode === "cosmos" && !this.root && this._revealAlpha(otherId) <= 0.05) continue; // don't draw a thread to a hidden node
      const vb = this._vb;
      if (vb && ((a.x < vb.l && b.x < vb.l) || (a.x > vb.r && b.x > vb.r) || (a.y < vb.t && b.y < vb.t) || (a.y > vb.b && b.y > vb.b))) continue;
      const folk = edge.tag === "folk", hot = net && other && (edge.from === this.hover || edge.to === this.hover);
      ctx.setLineDash(folk ? [6 / s, 5 / s] : []);
      const c = threadOfLight(ctx, a, b, folk ? "#d8a657" : "#bfe3ea", this.domainColor(net ? edge.to : otherId), hot ? 0.85 : base, 1.2 / s);
      if (!net && !other) lights.push([a, c, b]);
    }
    ctx.restore();
    this._runLights(ctx, lights.filter((_, i) => i % Math.ceil(lights.length / 12) === 0), 0.7);
  }

  _drawNodes(ctx, t) {
    const pos = this.positions; if (!pos) return;
    const sc = this.cam.scale;
    const lit = this._lit;
    const lq = this._labelQ = [];
    for (const [id, p] of pos) {
      const n = this.graph.get(id); if (!n) continue;
      if (!this._passesFilter(n)) continue;
      const lensHit = this.lens && this._lensMatch(n);
      let a = lensHit ? 1 : this._revealAlpha(id);     // the lens's theme always resolves, even deep bodies
      if (this.lens && !lensHit) a *= 0.05;            // ghost everything outside the theme
      const evHit = this.eventLight && this.mode === "cosmos" && this.eventLight.ids.includes(id);
      if (evHit) a = Math.max(a, 0.95);                // a timeline moment's cast always shows
      if (this.mode === "timeline" && this.epoch) {
        a *= (n.yuga === this.epoch || n.id === this.epoch) ? 1 : 0.18; // dim other ages
      }
      if (a <= 0.01) continue; // not yet revealed at this zoom
      const sel = id === this.selected, hov = id === this.hover;
      const onPath = lit && lit.has(id);
      if (lit && !onPath && !lensHit) a *= 0.4; // dim everything outside the lineage under the cursor
      const seen = !this.discoveredFn || this.discoveredFn(id);
      if (!seen && this.mode !== "network" && !lensHit && !evHit) a *= 0.68; // undiscovered: a fainter star
      let r = Math.max(this._nodeRadius(n), ((this.mandala.get(id)?.depth ?? 2) <= 1 ? 2.3 : 1.6) / sc);
      if (lensHit) r = Math.max(r, 3.5 / sc); // keep the theme's bodies visible, but crisp (no bloom)
      if (evHit) r = Math.max(r, 5 / sc);       // and a timeline moment's cast stays visible when framed far out
      const vb = this._vb; // skip anything whose body+glow lies entirely off-screen
      if (vb) { const m = r * 8; if (p.x + m < vb.l || p.x - m > vb.r || p.y + m < vb.t || p.y - m > vb.b) continue; }
      const screenR = r * sc;
      // in a sub-cosmos there are few nodes — label them all; else gate by on-screen size.
      // the lineage under the cursor is always named; a lens names its theme (hidden only when framed very far out).
      // labels are placed later in screen space, by priority, with collision avoidance —
      // so names appear as soon as there's room on screen for them (zoom-aware), never piled up.
      const mm = this.mandala.get(id), mmRl = mm?.rl ?? 3;
      const force = sel || hov || onPath || (this.mode === "cosmos" && this.root);
      const far = this.mode === "cosmos" && !this.root && !this.lens && !evHit && this.cam.scale < 0.15; // from afar only the universes are named
      const eligible = force || (!far && (lensHit ? this.cam.scale >= 0.2 : (!this.lens && a > 0.12 && screenR >= (mm?.isRoot ? 0.5 : mmRl <= 2 ? 0.8 : 1.15))));
      if (eligible) {
        const rl = mmRl;
        const pri = (sel ? 1e6 : 0) + (hov ? 5e5 : 0) + (onPath ? 1e5 : 0) + (lensHit ? 1e4 : 0) + (mm?.fig ? (mm.fig.tower ? 900 : 500) : 0) + (mm?.isRoot ? 400 : 0) + (5 - rl) * 40 + screenR * 3 + a * 10;
        lq.push({ n, p, r, a, sel, force: sel || hov, pri, rl });
      }
      this._drawBody(ctx, n, p, sel, false, r, a);
    }
  }

  // ---------- zoom-aware node names (screen space) ----------
  // Every visible body competes for a name; higher-priority ones (selected, hovered, lineage,
  // big/central bodies) claim space first and anything that would overlap is skipped. As you zoom
  // in, bodies spread apart and more names fit — no need to zoom all the way or tap to read them.
  _drawLabels(ctx, W, H) {
    const q = this._labelQ; if (!q || !q.length) return;
    q.sort((x, y) => y.pri - x.pri);
    const sc = this.cam.scale, cx = this.cam.x, cy = this.cam.y;
    const small = W < 640;
    const cap = this.root ? (small ? 60 : 120) : small ? 34 : 75, air = this.root ? 0 : small ? 4 : 9; // fewer names, with room around each
    const seenNow = new Set(), names = this._names;
    const placed = this.mode === "cosmos" && !this.root && !this.lens ? [...(this._titleBoxes || [])] : [];
    this._labelBoxes = [];
    const hit = (b) => { for (const o of placed) if (b.l < o.r && b.r > o.l && b.t < o.b && b.b > o.t) return true; return false; };
    ctx.save();
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.lineJoin = "round";
    let count = 0;
    // relation pills on the hover web (only once the eye has settled on a body)
    const rels = (this._relLabels || []).filter((r) => r.age > 0.6).sort((x, y) => x.d - y.d).slice(0, small ? 6 : 14);
    const pills = [];
    ctx.font = "italic 12.5px Georgia, serif";
    for (const r of rels) {
      const sx = (r.x - cx) * sc + W / 2, sy = (r.y - cy) * sc + H / 2;
      if (sx < 0 || sx > W || sy < 0 || sy > H) continue;
      const tw = ctx.measureText(r.text).width + 12;
      const box = { l: sx - tw / 2, r: sx + tw / 2, t: sy - 9, b: sy + 9 };
      if (hit(box)) continue;
      placed.push(box); pills.push({ box, sx, sy, text: r.text });
    }
    for (const L of q) {
      if (!L.force && count >= cap) break;
      const sx = (L.p.x - cx) * sc + W / 2, sy = (L.p.y - cy) * sc + H / 2;
      if (sx < -80 || sx > W + 80 || sy < -30 || sy > H + 30) continue;
      const big = L.sel || L.rl <= 1;
      const fs = L.sel ? 15.5 : big ? 14 : (small ? 12.5 : 13);
      ctx.font = `${L.sel ? 600 : (big ? 500 : 400)} ${fs}px Georgia, serif`;
      const name = this.script === "deva" ? this._deva(L.n) : L.n.name;
      const tw = ctx.measureText(name).width;
      const f = !this.root && this.mode === "cosmos" ? this.mandala.get(L.n.id)?.fig : null;
      const beside = f?.side ? tw / 2 + f.side * sc + 7 : 0; // the worlds of the tower carry their names at their side
      const note = f?.note && sc >= (beside ? 0.3 : 0.42) ? f.note[this.script === "deva" ? 1 : 0] : null; // a few words more, once there is room
      const top = beside ? sy - (note ? fs * 0.95 : fs / 2) : sy + L.r * sc + 3;
      const box = { l: sx + beside - tw / 2 - 2, r: sx + beside + tw / 2 + 2, t: top - 1, b: top + fs + 2 };
      const roomy = names.has(L.n.id) || f ? 0 : air; // a name already showing holds its place, so names do not flicker
      if (note) box.b += fs;
      if (!L.force && hit({ l: box.l - roomy, r: box.r + roomy, t: box.t - roomy, b: box.b + roomy })) continue;
      placed.push(box); count++;
      this._labelBoxes.push({ id: L.n.id, l: box.l, r: box.r, t: box.t, b: box.b });
      const shown = this.reducedMotion || L.force ? 1 : Math.min(1, (names.get(L.n.id) || 0) + 0.07); // names arrive softly
      names.set(L.n.id, shown); seenNow.add(L.n.id);
      ctx.globalAlpha = shown * Math.min(1, L.force ? 1 : 0.74 + L.a * 0.26);
      ctx.strokeStyle = "rgba(6,8,14,0.85)"; ctx.lineWidth = 3;
      ctx.strokeText(name, sx + beside, top);
      ctx.fillStyle = (!L.sel && this.kin?.color(L.n.id)) || (L.sel ? "#fff4d6" : big ? "#f1e6cc" : "#dfe8ea"); // in the colour of its family
      if (f?.here) ctx.fillStyle = "#ffd98a";
      ctx.fillText(name, sx + beside, top);
      if (note) {
        ctx.font = "italic 10px Georgia, serif"; ctx.fillStyle = f.here ? "rgba(255,217,138,0.95)" : "rgba(200,210,220,0.72)";
        if (beside) ctx.textAlign = "left";
        const nx = beside ? sx + beside - tw / 2 : sx;
        ctx.strokeText(note, nx, top + fs + 1); ctx.fillText(note, nx, top + fs + 1); ctx.textAlign = "center";
      }
    }
    for (const id of names.keys()) if (!seenNow.has(id)) names.delete(id);
    ctx.globalAlpha = 1; ctx.font = "italic 12.5px Georgia, serif"; ctx.textBaseline = "middle";
    for (const p of pills) {
      ctx.fillStyle = "rgba(14,20,27,0.88)"; ctx.strokeStyle = "rgba(240,214,160,0.45)"; ctx.lineWidth = 1;
      roundRect(ctx, p.box.l, p.box.t, p.box.r - p.box.l, p.box.b - p.box.t, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f0d9a8"; ctx.fillText(p.text, p.sx, p.sy + 0.5);
    }
    ctx.restore();
  }

  _drawBody(ctx, n, p, selected, label, r, alpha = 1) {
    const col = TYPE_COLOR[n.type] || "#ccc";
    const isCore = n.id === "maha-vishnu";
    ctx.save();
    ctx.globalAlpha = alpha;
    // its light: pre-painted, so hundreds cost little. The great ones have rays and breathe slowly.
    const m = this.mandala.get(n.id), great = !this.lens && (isCore || (m && (m.isRoot || m.rl <= 1)) || n.id === this.root);
    const dc = this.kin?.color(n.id) || DOMAIN_COLOR[this._domain(n)] || col; // its family's colour, or the node's universe hue
    const breathe = great && !this.reducedMotion ? 1 + 0.06 * Math.sin(performance.now() / 1900 + (m?.seed || 0) * TAU) : 1;
    const glowR = r * (this.lens ? 2.6 : STAR_REACH) * (isCore ? 1.5 : great ? 1.25 : 1) * breathe;
    ctx.drawImage(starSprite(isCore ? "#ffe2a0" : col, isCore ? "#e8b765" : dc, great), p.x - glowR, p.y - glowR, glowR * 2, glowR * 2);
    // core — its silhouette says what kind of thing it is:
    //   deity/avatar/character/figure → a disc · story → a spark · text → a slab
    //   place/loka → a ring (a realm) · yuga → a spoked wheel (the turning age)
    const cc = isCore ? "#fff2d4" : col;
    ctx.fillStyle = cc; ctx.strokeStyle = cc;
    const ty = n.type;
    if (ty === "story") {
      this._spark(ctx, p.x, p.y, r * 1.35, r * 0.44); ctx.fill();
    } else if (ty === "text") {
      const s = r * 1.5; roundRect(ctx, p.x - s / 2, p.y - s * 0.6, s, s * 1.2, s * 0.22); ctx.fill();
    } else if (ty === "place" || ty === "loka") {
      ctx.lineWidth = Math.max(r * 0.42, 1.1 / this.cam.scale);
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.92, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.24, 0, TAU); ctx.fill();
    } else if (ty === "yuga") {
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(28,22,36,0.55)"; ctx.lineWidth = Math.max(0.6, r * 0.12);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); ctx.stroke(); }
    } else {
      ctx.drawImage(orbSprite(cc), p.x - r, p.y - r, r * 2, r * 2);
    }
    if (this.festFn && this.festFn(n.id)) { // its festival is near: a warm dīpa glow that breathes
      const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pulse = still ? 0.6 : 0.5 + 0.5 * Math.sin(performance.now() / 700);
      const R = r + (9 + 5 * pulse) / this.cam.scale;
      const g = ctx.createRadialGradient(p.x, p.y, r * 0.9, p.x, p.y, R);
      g.addColorStop(0, "rgba(255,206,120,0.85)"); g.addColorStop(1, "rgba(255,160,60,0)");
      ctx.save(); ctx.globalAlpha = alpha * (0.35 + 0.4 * pulse); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, TAU); ctx.fill(); ctx.restore();
    }
    if (this.savedFn && this.savedFn(n.id)) { // saved to "My constellation": a small gold star-ring
      ctx.save(); ctx.strokeStyle = "#f3d18c"; ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 1.2 / this.cam.scale; ctx.setLineDash([3 / this.cam.scale, 3 / this.cam.scale]);
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 4 / this.cam.scale, 0, TAU); ctx.stroke(); ctx.restore();
    }
    if (!selected && n.id === this.hover) { // "this is clickable" — a soft ring under the cursor
      ctx.save(); ctx.strokeStyle = "rgba(255,244,214,0.7)"; ctx.lineWidth = 1.2 / this.cam.scale;
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 5 / this.cam.scale, 0, TAU); ctx.stroke(); ctx.restore();
    }
    if (selected) {
      ctx.strokeStyle = "rgba(255,246,222,0.9)"; ctx.lineWidth = 1.3 / this.cam.scale;
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 7 / this.cam.scale, 0, TAU); ctx.stroke();
    }
    if (label) {
      ctx.fillStyle = this.kin?.color(n.id) || "#edf2f3";
      const fs = clamp(13 / this.cam.scale, 9 / this.cam.scale, r * 1.6);
      ctx.font = `${selected ? 600 : 400} ${fs}px Georgia, serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 4;
      ctx.fillText(n.name, p.x, p.y + r + 3 / this.cam.scale);
    }
    ctx.restore();
  }

  _passesFilter(n) {
    const f = this.filter;
    if (f.traditions && f.traditions.size) {
      const tr = n.tradition || [];
      if (!tr.some((t) => f.traditions.has(t))) return false;
    }
    return true;
  }

  // ---------- interaction ----------
  _bindEvents() {
    const c = this.canvas;
    let dragging = false, moved = false, lastX = 0, lastY = 0;
    // a drag remembers its speed, and lets go of the sky gently
    let vx = 0, vy = 0, vAt = 0;
    const grab = () => { this._stopDrift(); this._flight = null; this.camTarget.x = this.cam.x; this.camTarget.y = this.cam.y; this.camTarget.scale = this.cam.scale; vx = vy = 0; vAt = performance.now(); };
    const feel = (dx, dy) => { const n = performance.now(), d = Math.max(8, n - vAt); vAt = n; vx = vx * 0.6 + (dx / d) * 0.4; vy = vy * 0.6 + (dy / d) * 0.4; this._hand = true; };
    const release = () => { this._hand = false; if (moved && !this.reducedMotion && performance.now() - vAt < 60 && Math.hypot(vx, vy) > 0.12) this._drift = { x: clamp(vx, -3, 3), y: clamp(vy, -3, 3) }; };
    c.addEventListener("mousedown", (e) => { grab(); dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY; });
    window.addEventListener("mouseup", () => { if (dragging) release(); dragging = false; });
    window.addEventListener("mousemove", (e) => {
      if (dragging) {
        const dx = (e.clientX - lastX) / this.cam.scale, dy = (e.clientY - lastY) / this.cam.scale;
        if (Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY) > 3) moved = true;
        this.cam.x -= dx; this.cam.y -= dy;
        this.camTarget.x = this.cam.x; this.camTarget.y = this.cam.y;
        if (moved) feel(e.clientX - lastX, e.clientY - lastY);
        lastX = e.clientX; lastY = e.clientY;
      } else {
        const id = this._hit(e);
        if (!id && this.hover == null && this.firm.data && this.mode === "cosmos" && !this.root && e.target === c) { const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; c.style.cursor = !this._galaxyAt(this.cam.x + (x - c.clientWidth / 2) / this.cam.scale, this.cam.y + (y - c.clientHeight / 2) / this.cam.scale) && this.firm.at(x, y) ? "pointer" : "grab"; }
        if (id !== this.hover) { this.hover = id; c.style.cursor = id ? "pointer" : "grab"; if (this.handlers.onHover) this.handlers.onHover(id); }
      }
    });
    c.addEventListener("click", (e) => {
      if (moved) return;
      if (this._suppressClick && performance.now() < this._suppressClick) return; // a long-press peek just ended
      const rect = c.getBoundingClientRect();
      const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
      // 1) a click on the locator map travels there (even from inside a dived-in node)
      if (this.mode === "cosmos" && this._minimap) {
        const mm = this._minimap;
        if (sx >= mm.x && sx <= mm.x + mm.w && sy >= mm.y && sy <= mm.y + mm.h) {
          const world = this._minimapToWorld(sx, sy);
          const dom = this._galaxyAt(world.x, world.y, true);
          if (this.root) {
            this.travelTo(dom || this._domain(this.graph.get(this.root) || {}));
          } else if (dom) {
            this._flyToGalaxy(dom);
          } else {
            this.camTarget.x = world.x; this.camTarget.y = world.y;
          }
          return;
        }
      }
      // 2) a click on a body opens it
      const id = this._hit(e);
      if (id) { this.focus(id); return; }
      // 3) a click on empty space while a card is open just closes the card (stays where you are)
      if (this.selected || (this.isPanelOpen && this.isPanelOpen())) {
        this.selected = null; this.hover = null; this._computeLit();
        if (this.handlers.onDismiss) this.handlers.onDismiss();
        return;
      }
      // 4) a click on empty space within a universe flies in to frame it
      if (this.mode === "cosmos" && !this.root) {
        const wx = this.cam.x + (sx - c.clientWidth / 2) / this.cam.scale;
        const wy = this.cam.y + (sy - c.clientHeight / 2) / this.cam.scale;
        const dom = this._galaxyAt(wx, wy);
        if (dom === "cosmos" && this.nearUniverse() === "cosmos" && this.handlers.onWorlds) { this.handlers.onWorlds(); return; } // already before the tower: go in
        if (dom) { if (this.nearUniverse() !== dom) this._flyToGalaxy(dom); return; } // already there: an idle tap moves nothing
        const star = this.firm.data && this.firm.at(sx, sy); if (star) this.handlers.onStar?.(star.id);
      }
    });
    // two quick taps on open sky draw closer to that point
    c.addEventListener("dblclick", (e) => {
      if (this.mode !== "cosmos" || this._hit(e) || (!this.root && !this.nearUniverse())) return; const r = c.getBoundingClientRect(); this._flight = this._drift = null;
      this._wheel = { to: clamp(this.cam.scale * 2, this._minZoom(), 2.6), mx: e.clientX - r.left - c.clientWidth / 2, my: e.clientY - r.top - c.clientHeight / 2 };
    });
    c.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (this._zoomLock && performance.now() < this._zoomLock) return; // swallow the enter-gesture's trailing wheel
      const rect = c.getBoundingClientRect();
      this._flight = this._drift = null;
      const to = clamp((this._wheel ? this._wheel.to : this.cam.scale) * Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 30 : 1), -260, 260) * (e.ctrlKey ? 0.01 : 0.0012)), this._minZoom(), 2.6); // a pinch on a trackpad comes as small steps with Ctrl
      if (e.deltaY > 0 && this._stepOut(to)) return;
      this._wheel = { to, mx: e.clientX - rect.left - c.clientWidth / 2, my: e.clientY - rect.top - c.clientHeight / 2 };
      if (this.reducedMotion) { this._zoomAt(this._wheel.mx, this._wheel.my, to); this._wheel = null; }
    }, { passive: false });

    // ---- touch: one finger pans, two fingers pinch-zoom (taps fall through to click) ----
    let pinchDist = 0, pinchX = 0, pinchY = 0;
    c.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        grab(); dragging = true; moved = false; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        dragging = false; this._flight = null; this._stopDrift();
        const a = e.touches[0], b = e.touches[1]; pinchX = (a.clientX + b.clientX) / 2; pinchY = (a.clientY + b.clientY) / 2;
        pinchDist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      }
    }, { passive: false });
    c.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (e.touches.length === 1 && dragging) {
        const t = e.touches[0];
        const dx = (t.clientX - lastX) / this.cam.scale, dy = (t.clientY - lastY) / this.cam.scale;
        if (Math.abs(t.clientX - lastX) + Math.abs(t.clientY - lastY) > 3) moved = true;
        this.cam.x -= dx; this.cam.y -= dy;
        this.camTarget.x = this.cam.x; this.camTarget.y = this.cam.y;
        if (moved) feel(t.clientX - lastX, t.clientY - lastY);
        lastX = t.clientX; lastY = t.clientY;
      } else if (e.touches.length === 2) {
        const a = e.touches[0], b = e.touches[1];
        const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (pinchDist > 0) {
          const rect = c.getBoundingClientRect();
          const mx = (a.clientX + b.clientX) / 2 - rect.left - c.clientWidth / 2;
          const my = (a.clientY + b.clientY) / 2 - rect.top - c.clientHeight / 2;
          const ox = mx - ((a.clientX + b.clientX) / 2 - pinchX), oy = my - ((a.clientY + b.clientY) / 2 - pinchY); // the two fingers carry the sky as well as stretch it
          const wx = this.cam.x + ox / this.cam.scale, wy = this.cam.y + oy / this.cam.scale;
          const ns = clamp(this.cam.scale * (dist / pinchDist), this._minZoom(), 2.6);
          this.cam.x = wx - mx / ns; this.cam.y = wy - my / ns; this.cam.scale = ns;
          this.camTarget.x = this.cam.x; this.camTarget.y = this.cam.y; this.camTarget.scale = ns; this._aim = { ...this.cam }; this._hand = true;
          if (dist < pinchDist && this._stepOut(ns)) pinchDist = 0;
        }
        pinchX = (a.clientX + b.clientX) / 2; pinchY = (a.clientY + b.clientY) / 2; pinchDist = dist; moved = true;
      }
    }, { passive: false });
    c.addEventListener("touchend", (e) => {
      if (e.touches.length === 0) { if (dragging) release(); this._hand = false; dragging = false; pinchDist = 0; }
      else if (e.touches.length === 1) { dragging = true; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; pinchDist = 0; }
    }, { passive: false });

    c.style.cursor = "grab";
  }

  // keyboard navigation: arrows pan, +/- zoom (called from app.js)
  nudge(dx, dy, zoom = 1) {
    const step = 120 / this.cam.scale;
    this.camTarget.x += dx * step; this.camTarget.y += dy * step;
    this.camTarget.scale = clamp(this.camTarget.scale * zoom, this._minZoom(), 2.6);
  }

  _hit(e) {
    const pos = this.positions; if (!pos) return null;
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left - this.canvas.clientWidth / 2;
    const my = e.clientY - rect.top - this.canvas.clientHeight / 2;
    const wx = this.cam.x + mx / this.cam.scale, wy = this.cam.y + my / this.cam.scale;
    let best = null, bestD = Infinity;
    const slop = (this.coarse || e._touch ? 18 : 8) / this.cam.scale; // fingers get a generous target
    for (const [id, p] of pos) {
      const n = this.graph.get(id); if (!n || !this._passesFilter(n)) continue;
      if (this._revealAlpha(id) < 0.4) continue; // can't click a node that isn't revealed yet
      const r = this._nodeRadius(n) + slop;
      const d = (p.x - wx) ** 2 + (p.y - wy) ** 2;
      if (d < r * r && d < bestD) { bestD = d; best = id; }
    }
    if (best) return best;
    // a visible name is a target too — tap the word, open the being
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    for (const b of this._labelBoxes) if (sx >= b.l && sx <= b.r && sy >= b.t && sy <= b.b) return b.id;
    return null;
  }

  _resize() {
    const c = this.canvas, w = c.clientWidth, h = c.clientHeight;
    c.width = w * this.dpr; c.height = h * this.dpr;
  }
}

// ---------- helpers ----------
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
}
const avg = (arr, k) => arr.reduce((s, p) => s + p[k], 0) / arr.length;

// a rounded rectangle path (used for the "text" node silhouette)
function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function dedupeNeighbors(nbrs) {
  const seen = new Set(); const out = [];
  for (const nb of nbrs) { if (seen.has(nb.node.id)) continue; seen.add(nb.node.id); out.push(nb); }
  return out;
}
function collectEgoEdges(graph, id, nbrs) {
  const ids = new Set([id, ...nbrs.map((n) => n.node.id)]);
  return graph.edges.filter((e) => ids.has(e.from) && ids.has(e.to)).map((edge) => ({ edge }));
}
