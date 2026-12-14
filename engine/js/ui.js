// ui.js — the DOM overlay: info panel, search, breadcrumb, filters, legend.
// Groups edges by relation, resolves citations to full text titles, surfaces tellings.

import { toDevanagari } from "./translit.js";

const TRADITION_LABEL = {
  vaishnava: "Vaiṣṇava", shaiva: "Śaiva", shakta: "Śākta",
  advaita: "Advaita", smarta: "Smārta", "pan-hindu": "Pan-Hindu",
};
const TAG_LABEL = { puranic: "Purāṇic", folk: "Folk", regional: "Regional" };

// Wikimedia artist strings arrive HTML-encoded (&amp;, &#39; …); decode for clean display.
function decodeEnt(s) {
  if (!s) return s;
  return s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ").trim();
}

// a glyph that hints at what kind of thing each node is — shown on its generated emblem
const EMBLEM_GLYPH = {
  deity: "✦", avatar: "✸", character: "❂", figure: "☉",
  text: "❖", story: "❧", place: "⛰", loka: "◉", yuga: "☸",
};

// ---- procedural emblem art ------------------------------------------------
// Every node without cited artwork gets a finished, distinct "picture": a layered
// sacred-geometry mandala whose petal count, bead ring, spokes, rotation and central
// motif are all seeded deterministically from the node id (so it is stable across
// loads), tinted in the node's tradition colour, and varied by type. No external
// images, no copyright risk, no chance of showing the wrong subject — and never a
// bare glyph on a flat disc again.
function _hash(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function _rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function _hexToHsl(hex) {
  hex = (hex || "#c9a24b").replace("#", "");
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  const r = parseInt(hex.slice(0, 2), 16) / 255, g = parseInt(hex.slice(2, 4), 16) / 255, b = parseInt(hex.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s: s * 100, l: l * 100 };
}
const _HSL = (h, s, l, a = 1) =>
  `hsla(${(((h % 360) + 360) % 360) | 0},${Math.max(0, Math.min(100, s)) | 0}%,${Math.max(0, Math.min(100, l)) | 0}%,${a})`;
const _pol = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const _n = (x) => Math.round(x * 10) / 10;

// the symbolic heart of each emblem, drawn in cream line-art, varying by node type
function _motif(type, cx, cy, cream, accent2) {
  const ln = `stroke="${cream}" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  const fl = `fill="${cream}"`;
  switch (type) {
    case "deity": {
      let rays = "";
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const [x1, y1] = _pol(cx, cy, 9, a), [x2, y2] = _pol(cx, cy, 19, a);
        rays += `<line x1="${_n(x1)}" y1="${_n(y1)}" x2="${_n(x2)}" y2="${_n(y2)}" stroke="${cream}" stroke-width="1.4" stroke-opacity="0.9"/>`;
      }
      return rays + `<circle cx="${cx}" cy="${cy}" r="6" ${fl}/><circle cx="${cx}" cy="${cy}" r="10.5" ${ln} stroke-opacity="0.8"/>`;
    }
    case "avatar": {
      // a descending flame — the divine stepping down into form
      return `<path d="M${cx},${cy - 15} C${cx + 11},${cy - 3} ${cx + 8},${cy + 14} ${cx},${cy + 14} C${cx - 8},${cy + 14} ${cx - 11},${cy - 3} ${cx},${cy - 15} Z" ${fl} fill-opacity="0.92"/>` +
        `<circle cx="${cx}" cy="${cy + 4}" r="4" fill="${accent2}"/>`;
    }
    case "character": {
      // a being seated on a lotus: head + shoulders over an open lotus base
      return `<circle cx="${cx}" cy="${cy - 7}" r="5.5" ${fl}/>` +
        `<path d="M${cx - 9},${cy + 6} C${cx - 7},${cy - 3} ${cx + 7},${cy - 3} ${cx + 9},${cy + 6}" ${ln}/>` +
        `<path d="M${cx - 14},${cy + 9} Q${cx},${cy + 2} ${cx + 14},${cy + 9} Q${cx},${cy + 17} ${cx - 14},${cy + 9} Z" fill="${cream}" fill-opacity="0.28" stroke="${cream}" stroke-width="1" stroke-opacity="0.7"/>`;
    }
    case "figure": {
      // a sage's upward triangle (aspiration / meditation) with a crowning bindu
      return `<path d="M${cx},${cy - 15} L${cx + 14},${cy + 11} L${cx - 14},${cy + 11} Z" ${ln} stroke-opacity="0.9"/>` +
        `<circle cx="${cx}" cy="${cy - 15}" r="3.2" ${fl}/>` +
        `<line x1="${cx - 8}" y1="${cy + 2}" x2="${cx + 8}" y2="${cy + 2}" ${ln} stroke-opacity="0.6"/>`;
    }
    case "text": {
      // a palm-leaf manuscript: two bound leaves with text lines
      let lines = "";
      for (let i = 0; i < 3; i++) lines += `<line x1="${cx - 11}" y1="${cy - 6 + i * 6}" x2="${cx + 11}" y2="${cy - 6 + i * 6}" stroke="${cream}" stroke-width="1.3" stroke-opacity="0.75"/>`;
      return `<rect x="${cx - 15}" y="${cy - 12}" width="30" height="24" rx="3" ${ln} stroke-opacity="0.9"/>` +
        `<line x1="${cx}" y1="${cy - 12}" x2="${cx}" y2="${cy + 12}" stroke="${cream}" stroke-width="1.6" stroke-opacity="0.5"/>` + lines;
    }
    case "story": {
      // a narrative spiral / unfolding thread
      let d = `M${cx},${cy}`;
      for (let i = 1; i <= 42; i++) {
        const t = i / 42, a = t * Math.PI * 4.3, r = t * 16;
        const [x, y] = _pol(cx, cy, r, a);
        d += ` L${_n(x)},${_n(y)}`;
      }
      return `<path d="${d}" ${ln} stroke-opacity="0.9"/><circle cx="${cx}" cy="${cy}" r="2.6" ${fl}/>`;
    }
    case "place": {
      // a temple spire / sacred mountain with a kalaśa finial
      return `<path d="M${cx - 15},${cy + 13} L${cx - 8},${cy - 6} L${cx},${cy - 15} L${cx + 8},${cy - 6} L${cx + 15},${cy + 13} Z" fill="${cream}" fill-opacity="0.22" stroke="${cream}" stroke-width="1.6" stroke-opacity="0.9"/>` +
        `<circle cx="${cx}" cy="${cy - 18}" r="3" ${fl}/>` +
        `<line x1="${cx - 17}" y1="${cy + 13}" x2="${cx + 17}" y2="${cy + 13}" ${ln} stroke-opacity="0.6"/>`;
    }
    case "loka": {
      // stacked worlds — tiers of being
      let t = "";
      const ws = [26, 20, 13];
      for (let i = 0; i < 3; i++) t += `<rect x="${cx - ws[i] / 2}" y="${cy - 13 + i * 10}" width="${ws[i]}" height="6" rx="3" fill="${cream}" fill-opacity="${0.85 - i * 0.18}"/>`;
      return t;
    }
    case "yuga": {
      // the wheel of the ages
      let sp = "";
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const [x, y] = _pol(cx, cy, 15, a); sp += `<line x1="${cx}" y1="${cy}" x2="${_n(x)}" y2="${_n(y)}" stroke="${cream}" stroke-width="1.3" stroke-opacity="0.8"/>`; }
      return `<circle cx="${cx}" cy="${cy}" r="16" ${ln} stroke-opacity="0.9"/>` + sp + `<circle cx="${cx}" cy="${cy}" r="3.5" ${fl}/>`;
    }
    default:
      return `<circle cx="${cx}" cy="${cy}" r="6" ${fl}/>`;
  }
}

// assemble the full layered mandala SVG for a node
function emblemSVG(node) {
  const accent = (emblemSVG._accent && emblemSVG._accent(node.id)) || "#c9a24b";
  const base = _hexToHsl(accent);
  const H = base.h, S = Math.max(30, Math.min(85, base.s));
  const rng = _rng(_hash(node.id || node.name || "x"));
  const safe = (node.name || "").replace(/[<>&"]/g, "");
  const uid = (node.id || "x").replace(/[^a-z0-9]/gi, "") + ((_hash(node.id || "x")) % 9973);

  const cx = 120, cy = 120;
  const cream = "#f4ead1";
  const accentBright = _HSL(H, S * 0.95, 66);
  const accent2 = _HSL(H + (rng() * 46 - 23), S, 60);

  const petals = [12, 16, 18, 24][Math.floor(rng() * 4)];
  const beads = [24, 30, 36][Math.floor(rng() * 3)];
  const spokes = [8, 12, 16, 24][Math.floor(rng() * 4)];
  const rot = rng() * Math.PI * 2;
  const starPts = [6, 7, 8, 9, 12][Math.floor(rng() * 5)];

  const parts = [];
  // backdrop + vignette
  parts.push(
    `<defs>` +
    `<radialGradient id="bg-${uid}" cx="50%" cy="46%" r="62%">` +
    `<stop offset="0%" stop-color="${_HSL(H, S, 16)}"/>` +
    `<stop offset="60%" stop-color="${_HSL(H, S * 0.9, 9)}"/>` +
    `<stop offset="100%" stop-color="${_HSL(H, S, 5)}"/>` +
    `</radialGradient>` +
    `<radialGradient id="core-${uid}" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0%" stop-color="${_HSL(H, S * 0.7, 30)}"/>` +
    `<stop offset="70%" stop-color="${_HSL(H, S, 14)}"/>` +
    `<stop offset="100%" stop-color="${_HSL(H, S, 9)}"/>` +
    `</radialGradient></defs>`);
  parts.push(`<rect width="240" height="240" fill="url(#bg-${uid})"/>`);

  // outer twin rings
  parts.push(`<circle cx="${cx}" cy="${cy}" r="112" fill="none" stroke="${accentBright}" stroke-opacity="0.28" stroke-width="1"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="107" fill="none" stroke="${accentBright}" stroke-opacity="0.16" stroke-width="0.6"/>`);

  // bead ring (a rosary of light)
  {
    let b = "";
    for (let i = 0; i < beads; i++) {
      const a = rot + (i / beads) * Math.PI * 2;
      const [x, y] = _pol(cx, cy, 99, a);
      b += `<circle cx="${_n(x)}" cy="${_n(y)}" r="1.7" fill="${accentBright}" fill-opacity="0.7"/>`;
    }
    parts.push(b);
  }

  // lotus petal ring
  {
    const ri = 60, ro = 94, hw = (Math.PI / petals) * 0.86;
    let pth = "";
    for (let i = 0; i < petals; i++) {
      const a = rot + (i / petals) * Math.PI * 2;
      const [bx, by] = _pol(cx, cy, ri, a);
      const [tx, ty] = _pol(cx, cy, ro, a);
      const [c1x, c1y] = _pol(cx, cy, (ri + ro) / 2, a + hw);
      const [c2x, c2y] = _pol(cx, cy, (ri + ro) / 2, a - hw);
      pth += `<path d="M${_n(bx)},${_n(by)} Q${_n(c1x)},${_n(c1y)} ${_n(tx)},${_n(ty)} Q${_n(c2x)},${_n(c2y)} ${_n(bx)},${_n(by)} Z" fill="${accent2}" fill-opacity="0.16" stroke="${accentBright}" stroke-opacity="0.5" stroke-width="0.9"/>`;
    }
    parts.push(pth);
  }

  // radiating spokes between the petal ring and the core
  {
    let s = "";
    for (let i = 0; i < spokes; i++) {
      const a = rot + (i / spokes) * Math.PI * 2;
      const [x1, y1] = _pol(cx, cy, 40, a), [x2, y2] = _pol(cx, cy, 57, a);
      s += `<line x1="${_n(x1)}" y1="${_n(y1)}" x2="${_n(x2)}" y2="${_n(y2)}" stroke="${accentBright}" stroke-opacity="0.35" stroke-width="0.8"/>`;
    }
    parts.push(s);
  }

  // inner geometric star (interlaced yantra)
  {
    let p1 = "", p2 = "";
    for (let i = 0; i < starPts; i++) {
      const a = rot + (i / starPts) * Math.PI * 2 - Math.PI / 2;
      const [x, y] = _pol(cx, cy, 38, a);
      p1 += (i ? " L" : "M") + _n(x) + "," + _n(y);
    }
    for (let i = 0; i < starPts; i++) {
      const a = rot + (i / starPts) * Math.PI * 2 - Math.PI / 2 + Math.PI / starPts;
      const [x, y] = _pol(cx, cy, 38, a);
      p2 += (i ? " L" : "M") + _n(x) + "," + _n(y);
    }
    parts.push(`<path d="${p1} Z" fill="none" stroke="${accentBright}" stroke-opacity="0.4" stroke-width="0.9"/>`);
    parts.push(`<path d="${p2} Z" fill="none" stroke="${accentBright}" stroke-opacity="0.4" stroke-width="0.9"/>`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="38" fill="none" stroke="${accentBright}" stroke-opacity="0.22" stroke-width="0.6"/>`);
  }

  // luminous core + the type motif
  parts.push(`<circle cx="${cx}" cy="${cy}" r="30" fill="url(#core-${uid})" stroke="${accentBright}" stroke-opacity="0.6" stroke-width="1"/>`);
  parts.push(_motif(node.type, cx, cy, cream, accent2));

  return `<svg viewBox="0 0 240 240" role="img" aria-label="${safe}" class="emblem-svg">${parts.join("")}</svg>`;
}

export class UI {
  constructor(graph, handlers = {}) {
    this.graph = graph;
    this.handlers = handlers; // { onNavigate(id), onSearchFocus() }
    this.$panel = document.getElementById("panel");
    this.$crumb = document.getElementById("breadcrumb");
    this.$search = document.getElementById("search");
    this.$results = document.getElementById("results");
    this.trail = [];
    this._bindSearch();
    this.renderCrumb();
  }

  close() {
    this.$panel.classList.remove("open");
    this.trail = [];
    this.renderCrumb();
  }

  // A small provenance line under real artwork: artist · licence, linking to the Wikimedia source.
  _artCredit(m) {
    if (!m || (!m.artist && !m.license && !m.source)) return null;
    const cap = el("div", "art-credit");
    const bits = [];
    if (m.artist) bits.push(decodeEnt(m.artist));
    if (m.license) bits.push(m.license);
    const txt = (bits.join(" · ") || "Wikimedia Commons") + " — Wikimedia Commons";
    if (m.source) {
      const a = document.createElement("a");
      a.href = m.source; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = txt;
      cap.appendChild(a);
    } else {
      cap.textContent = txt;
    }
    return cap;
  }

  // Every node deserves a face. When there is no cited artwork, we draw a clean emblem:
  // a disc in its tradition's colour, a glyph for its kind, and its initial — so a newcomer
  // can read what sort of thing it is at a glance, with no external images and no broken icons.
  _emblem(n) {
    const fig = el("div", "hero hero-emblem");
    emblemSVG._accent = this.accentFn; // let the generator reach the tradition-colour fn
    fig.innerHTML = emblemSVG(n);
    return fig;
  }

  // ---------- breadcrumb ----------
  pushTrail(id) {
    const i = this.trail.indexOf(id);
    if (i >= 0) this.trail = this.trail.slice(0, i + 1);
    else this.trail.push(id);
    this.renderCrumb();
  }
  renderCrumb() {
    this.$crumb.innerHTML = "";
    const home = el("button", "crumb crumb-home", "✦ Cosmos");
    home.onclick = () => this.handlers.onHome && this.handlers.onHome();
    this.$crumb.appendChild(home);

    // the universe this path runs through — a step you can click to fly back out to it
    if (this.trail.length && this.universeFn) {
      const u = this.universeFn(this.trail[0]);
      if (u && u.dom) {
        this.$crumb.appendChild(sep("▸"));
        const uc = el("button", "crumb crumb-universe", u.label);
        uc.style.setProperty("--cc", u.color);
        uc.onclick = () => this.handlers.onUniverse && this.handlers.onUniverse(u.dom);
        this.$crumb.appendChild(uc);
      }
    }

    // the dived-through nodes; a long trail keeps the first and last two, collapsing the middle
    let items = this.trail.map((id, i) => ({ id, i }));
    let collapsed = null;
    if (items.length > 4) {
      collapsed = items.slice(1, items.length - 2);
      items = [items[0], { ellipsis: true }, ...items.slice(items.length - 2)];
    }
    items.forEach((it) => {
      this.$crumb.appendChild(sep("▸"));
      if (it.ellipsis) {
        const e = el("button", "crumb crumb-more", "…");
        e.title = collapsed.map((c) => this.graph.get(c.id)?.name).filter(Boolean).join(" ▸ ");
        e.onclick = () => this.handlers.onNavigate(collapsed[collapsed.length - 1].id);
        this.$crumb.appendChild(e);
        return;
      }
      const n = this.graph.get(it.id); if (!n) return;
      const last = it.i === this.trail.length - 1;
      const a = el("button", "crumb" + (last ? " crumb-current" : ""), n.name);
      a.onclick = () => this.handlers.onNavigate(it.id);
      this.$crumb.appendChild(a);
    });
  }

  // ---------- info panel ----------
  show(id) {
    const n = this.graph.get(id);
    if (!n) return;
    this.pushTrail(id);
    const p = this.$panel;
    p.innerHTML = "";
    p.scrollTop = 0;
    // tint the whole panel with the node's universe colour
    if (this.accentFn) p.style.setProperty("--accent", this.accentFn(id));

    const kicker = el("div", "kicker", typeLabel(n.type));
    p.appendChild(kicker);

    p.appendChild(el("h1", "node-name", n.name));
    const deva = toDevanagari(n.name);
    if (deva && deva !== n.name) p.appendChild(el("div", "node-deva", deva));
    if (n.epithets?.length) p.appendChild(el("div", "epithets", n.epithets.join(" · ")));

    // quick actions: hear it read aloud, or watch its story unfold
    const acts = el("div", "node-acts");
    const listen = el("button", "node-act", "🔊 Listen");
    listen.onclick = () => this.handlers.onSpeak && this.handlers.onSpeak(n.name + ". " + (n.description || n.epithets?.join(". ") || ""));
    acts.appendChild(listen);
    const tell = el("button", "node-act", "✧ Play story");
    tell.onclick = () => this.handlers.onStory && this.handlers.onStory(id);
    acts.appendChild(tell);
    p.appendChild(acts);

    // tradition + tag badges
    const badges = el("div", "badges");
    for (const t of n.tradition || []) badges.appendChild(el("span", "badge badge-trad", TRADITION_LABEL[t] || t));
    if (n.aliases?.length) badges.appendChild(el("span", "badge badge-alias", "also: " + n.aliases.join(", ")));
    if (badges.children.length) p.appendChild(badges);

    // every node gets a visual — real cited artwork where we have it, else a generated emblem
    if (n.media?.image) {
      const fig = el("div", "hero");
      const img = document.createElement("img");
      img.src = "../" + n.media.image; img.alt = n.name; img.loading = "lazy";
      img.onerror = () => fig.replaceWith(this._emblem(n)); // missing art → emblem, never a broken icon
      fig.appendChild(img);
      const credit = this._artCredit(n.media);
      if (credit) fig.appendChild(credit);
      p.appendChild(fig);
    } else {
      p.appendChild(this._emblem(n));
    }

    if (n.description) p.appendChild(el("p", "desc", n.description));

    // parallel tellings
    if (n.tellings?.length) {
      p.appendChild(el("h2", "section-h", "Parallel tellings"));
      for (const tel of n.tellings) {
        const card = el("div", "telling");
        const head = el("div", "telling-head");
        head.appendChild(el("span", "telling-label", tel.label || "Account"));
        if (tel.tag) head.appendChild(el("span", `tag tag-${tel.tag}`, TAG_LABEL[tel.tag] || tel.tag));
        card.appendChild(head);
        card.appendChild(el("p", "telling-sum", tel.summary || ""));
        if (tel.sources?.length) card.appendChild(this._citeRow(tel.sources, tel.verify));
        p.appendChild(card);
      }
    }

    // sources for the node itself
    if (n.sources?.length) {
      p.appendChild(el("h2", "section-h", "Sources"));
      p.appendChild(this._citeRow(n.sources, n.verify));
    }

    // connections grouped by relation
    const nbrs = this.graph.neighbors(id);
    if (nbrs.length) {
      p.appendChild(el("h2", "section-h", `Threads (${nbrs.length})`));
      const groups = new Map();
      for (const nb of nbrs) {
        const key = nb.label;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(nb);
      }
      for (const [label, list] of groups) {
        const grp = el("div", "rel-group");
        grp.appendChild(el("div", "rel-label", label));
        const seen = new Set();
        for (const nb of list) {
          if (seen.has(nb.node.id)) continue; seen.add(nb.node.id);
          const chip = el("button", "chip", nb.node.name);
          chip.style.setProperty("--chip", typeColor(nb.node.type));
          if (nb.edge.tag === "folk") chip.appendChild(el("span", "chip-folk", "folk"));
          chip.onclick = () => this.handlers.onNavigate(nb.node.id);
          grp.appendChild(chip);
        }
        p.appendChild(grp);
      }
    }

    if (n.verify) {
      p.appendChild(el("div", "verify-note",
        "⚑ Some precise scripture loci on this node are flagged for human verification before they are treated as study-grade."));
    }
    p.classList.add("open");
    if (this.handlers.onReveal) this.handlers.onReveal(id); // mark it beheld (the journey)
  }

  _citeRow(sources, verify) {
    const row = el("div", "cites");
    for (const c of sources) {
      const r = this.graph.resolveCitation(c);
      const verse = this.graph.getVerse(c);
      const chip = el("button", "cite", `${r.title} ${r.locus}`.trim());
      chip.title = verse ? "Read the verse" : r.raw;
      if (verse) {
        chip.classList.add("cite-verse");
        chip.appendChild(el("span", "cite-read", "📖"));
        chip.onclick = () => this.showVerse(c);
      } else if (r.nodeId && this.graph.get(r.nodeId)) {
        chip.onclick = () => this.handlers.onNavigate(r.nodeId);
      } else {
        chip.classList.add("cite-static");
      }
      row.appendChild(chip);
    }
    return row;
  }

  // ---------- the scripture reader ----------
  showVerse(cite) {
    const v = this.graph.getVerse(cite);
    if (!v) return;
    if (this.handlers.onVerse) this.handlers.onVerse(cite); // mark it studied (the journey)
    let modal = document.getElementById("verse-modal");
    if (!modal) {
      modal = el("div", "verse-modal");
      modal.id = "verse-modal";
      modal.addEventListener("click", (e) => { if (e.target === modal) this.closeVerse(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") this.closeVerse(); });
      document.body.appendChild(modal);
    }
    modal.innerHTML = "";
    const card = el("div", "verse-card");

    const top = el("div", "verse-top");
    top.appendChild(el("div", "verse-ref", v.ref || this.graph.resolveCitation(cite).title));
    const x = el("button", "verse-close", "✕");
    x.onclick = () => this.closeVerse();
    top.appendChild(x);
    card.appendChild(top);

    for (const t of v.tradition || []) card.appendChild(el("span", "badge badge-trad", TRADITION_LABEL[t] || t));

    if (v.devanagari) {
      const dev = el("div", "verse-dev");
      dev.textContent = v.devanagari;
      card.appendChild(dev);
    }
    if (v.iast) {
      const iast = el("div", "verse-iast");
      iast.textContent = v.iast;
      card.appendChild(iast);
    }
    if (v.translation) {
      card.appendChild(el("div", "verse-trans-label", "Translation"));
      card.appendChild(el("div", "verse-trans", v.translation));
    }
    if (v.note) card.appendChild(el("div", "verse-note", v.note));

    const foot = el("div", "verse-foot");
    const nodeId = v.node && this.graph.get(v.node) ? v.node : this.graph.resolveCitation(cite).nodeId;
    if (nodeId && this.graph.get(nodeId)) {
      const go = el("button", "verse-open", `Open ${this.graph.get(nodeId).name} ↗`);
      go.onclick = () => { this.closeVerse(); this.handlers.onNavigate(nodeId); };
      foot.appendChild(go);
    }
    foot.appendChild(el("span", "verse-src", cite));
    card.appendChild(foot);

    if (v.verify) card.appendChild(el("div", "verse-verify",
      "⚑ Sanskrit transcribed for this project; translation is the project's own. Confirm against a critical edition before citing as study-grade."));

    modal.appendChild(card);
    modal.classList.add("open");
  }
  closeVerse() {
    const modal = document.getElementById("verse-modal");
    if (modal) modal.classList.remove("open");
  }

  // ---------- the Verse Hall: a browsable, read-along gallery of every scripture verse ----------
  showVerseHall() {
    const entries = Object.entries(this.graph.verses || {});
    entries.sort((a, b) => (a[1].ref || a[0]).localeCompare(b[1].ref || b[0]));
    let modal = document.getElementById("versehall-modal");
    if (!modal) {
      modal = el("div", "verse-modal versehall-modal");
      modal.id = "versehall-modal";
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.classList.remove("open"); });
      document.body.appendChild(modal);
    }
    modal.innerHTML = "";
    const card = el("div", "verse-card versehall-card");
    const top = el("div", "verse-top");
    top.appendChild(el("div", "verse-ref", "The Verse Hall · " + entries.length));
    const x = el("button", "verse-close", "✕");
    x.onclick = () => modal.classList.remove("open");
    top.appendChild(x);
    card.appendChild(top);
    card.appendChild(el("div", "versehall-intro", "The living word — original Sanskrit with the project's plain rendering. Tap 🔊 to hear a verse read."));

    const list = el("div", "versehall-list");
    for (const [cite, v] of entries) {
      const row = el("div", "vh-row");
      row.appendChild(el("div", "vh-ref", v.ref || this.graph.resolveCitation(cite).title));
      if (v.devanagari) { const d = el("div", "verse-dev"); d.textContent = v.devanagari; row.appendChild(d); }
      if (v.iast) { const i = el("div", "verse-iast"); i.textContent = v.iast; row.appendChild(i); }
      if (v.translation) row.appendChild(el("div", "verse-trans", v.translation));
      const foot = el("div", "vh-foot");
      const voice = this.voiceFn && this.voiceFn();
      if (voice && voice.supported) {
        const sp = el("button", "vh-listen", "🔊 Listen");
        sp.onclick = () => voice.speak((v.translation || v.iast || ""), { force: true });
        foot.appendChild(sp);
      }
      const nodeId = v.node && this.graph.get(v.node) ? v.node : this.graph.resolveCitation(cite).nodeId;
      if (nodeId && this.graph.get(nodeId)) {
        const go = el("button", "vh-open", "Open " + this.graph.get(nodeId).name + " ↗");
        go.onclick = () => { modal.classList.remove("open"); this.handlers.onNavigate(nodeId); };
        foot.appendChild(go);
      }
      foot.appendChild(el("span", "vh-cite", cite));
      row.appendChild(foot);
      list.appendChild(row);
    }
    card.appendChild(list);
    modal.appendChild(card);
    modal.classList.add("open");
  }

  // ---------- image credits ----------
  // A live roll of every cited artwork, read from the merged node media, with attribution
  // and a link to each Wikimedia source. Reflects whatever art is currently in media.json.
  showCredits() {
    const credited = this.graph.all()
      .filter((n) => n.media && n.media.image && (n.media.artist || n.media.license || n.media.source))
      .sort((a, b) => (a.name || a.id).localeCompare(b.name || b.id));
    let modal = document.getElementById("credits-modal");
    if (!modal) {
      modal = el("div", "verse-modal credits-modal");
      modal.id = "credits-modal";
      modal.addEventListener("click", (e) => { if (e.target === modal) this.closeCredits(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") this.closeCredits(); });
      document.body.appendChild(modal);
    }
    modal.innerHTML = "";
    const card = el("div", "verse-card credits-card");

    const top = el("div", "verse-top");
    top.appendChild(el("div", "verse-ref", `Image credits · ${credited.length}`));
    const x = el("button", "verse-close", "✕");
    x.onclick = () => this.closeCredits();
    top.appendChild(x);
    card.appendChild(top);

    card.appendChild(el("div", "credits-intro",
      "Every photograph and painting is drawn from Wikimedia Commons under public-domain, CC0, or Creative Commons Attribution (CC BY / CC BY-SA) terms, credited to its author with a link to the source. Nodes without cited artwork show a generated emblem."));

    const list = el("div", "credits-list");
    for (const n of credited) {
      const row = el("div", "credit-row");
      const name = el("button", "credit-name", n.name || n.id);
      name.onclick = () => { this.closeCredits(); (this.handlers.onLocate || this.handlers.onNavigate)(n.id); };
      row.appendChild(name);
      const artist = decodeEnt((n.media.artist || "").replace(/^(.*?)\1$/, "$1").trim()); // collapse doubled "XX"
      const meta = [];
      if (artist) meta.push(artist);
      if (n.media.license) meta.push(n.media.license);
      const metaTxt = meta.join(" · ") || "Wikimedia Commons";
      if (n.media.source) {
        const a = document.createElement("a");
        a.className = "credit-src"; a.href = n.media.source; a.target = "_blank"; a.rel = "noopener noreferrer";
        a.textContent = metaTxt + " ↗";
        row.appendChild(a);
      } else {
        row.appendChild(el("span", "credit-src", metaTxt));
      }
      list.appendChild(row);
    }
    card.appendChild(list);
    modal.appendChild(card);
    modal.classList.add("open");
  }
  closeCredits() {
    const modal = document.getElementById("credits-modal");
    if (modal) modal.classList.remove("open");
  }

  // ---------- search ----------
  _bindSearch() {
    this.$search.addEventListener("input", () => this._runSearch());
    this.$search.addEventListener("focus", () => this._runSearch());
    this.$search.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { this.$search.value = ""; this._results([]); this.$search.blur(); }
      if (e.key === "Enter") {
        const first = this.$results.querySelector(".result");
        if (first) first.click();
      }
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".searchbox")) this._results([]);
    });
  }
  _runSearch() {
    const q = this.$search.value;
    this._results(this.graph.search(q));
  }
  _results(list) {
    this.$results.innerHTML = "";
    for (const { node } of list) {
      const row = el("button", "result");
      row.appendChild(el("span", "result-name", node.name));
      row.appendChild(el("span", "result-type", typeLabel(node.type)));
      row.onclick = () => {
        this.$search.value = ""; this._results([]); this.$search.blur();
        (this.handlers.onLocate || this.handlers.onNavigate)(node.id);
      };
      this.$results.appendChild(row);
    }
    this.$results.style.display = list.length ? "block" : "none";
  }
}

// ---------- tiny DOM helpers ----------
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function sep(ch) { return el("span", "crumb-sep", ch); }

const TYPE_LABELS = {
  deity: "Deity", avatar: "Avatāra", character: "Character", figure: "Figure",
  text: "Text", story: "Story", place: "Place", loka: "Loka", yuga: "Yuga",
};
function typeLabel(t) { return TYPE_LABELS[t] || t; }

const TYPE_COLOR = {
  deity: "#e8c07d", avatar: "#d8a657", character: "#c58a63", figure: "#b0a0b8",
  text: "#7fb0a6", story: "#d98f6d", place: "#86a878", loka: "#6f93a6", yuga: "#b38bc0",
};
function typeColor(t) { return TYPE_COLOR[t] || "#cccccc"; }

export { TYPE_COLOR, typeLabel };
