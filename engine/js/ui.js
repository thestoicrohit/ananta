// ui.js — the DOM overlay: info panel, search, breadcrumb, filters, legend.
// Groups edges by relation, resolves citations to full text titles, surfaces tellings.

import { setThumb } from "./thumb.js";
import { devaName } from "./translit.js";
import { foldText } from "./data.js";

const TRADITION_LABEL = {
  vaishnava: "Vaiṣṇava", shaiva: "Śaiva", shakta: "Śākta",
  advaita: "Advaita", smarta: "Smārta", "pan-hindu": "Pan-Hindu",
};
const TAG_LABEL = { puranic: "Purāṇic", folk: "Folk", regional: "Regional" };

// Wikimedia artist strings arrive HTML-encoded (&amp;, &#39; …); decode for clean display.
export function decodeEnt(s) {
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

  // hide the card but keep the trail (empty-space click)
  hide() { this.$panel.classList.remove("open"); }
  isOpen() { return this.$panel.classList.contains("open"); }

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
    if (m.artist) bits.push(decodeEnt(m.artist).replace(/(Unknown author)(\s*\1)+/gi, "$1").replace(/(anonymous)(\s*\1)+/gi, "$1"));
    if (m.license) bits.push(m.license);
    const txt = (m.related ? `Art of ${m.related.name} · ` : "") + (bits.join(" · ") || "Wikimedia Commons") + " — Wikimedia Commons";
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
    this.pushTrail(id); this.current = id;
    const p = this.$panel;
    p.innerHTML = "";
    p.scrollTop = 0;
    // tint the whole panel with the node's universe colour
    if (this.accentFn) p.style.setProperty("--accent", this.accentFn(id));

    const px = el("button", "panel-close", "✕");
    px.setAttribute("aria-label", "Close card");
    px.title = "Close (or click empty space)";
    px.onclick = () => this.handlers.onDismiss && this.handlers.onDismiss();
    p.appendChild(px);
    const kicker = el("div", "kicker", typeLabel(n.type));
    p.appendChild(kicker);

    // the heading is in the reader's language, with the other script beneath it
    const deva = devaName(n), hi = this.graph.hindi && deva, under = hi && !document.body.classList.contains("script-hing") ? n.name : deva;
    p.appendChild(el("h1", "node-name", hi ? deva : n.name));
    if (deva && deva !== n.name) p.appendChild(el("div", "node-deva", under));
    if (n.epithets?.length) p.appendChild(el("div", "epithets", this.graph.epi(n).join(" · ")));

    // quick actions: hear it read aloud, or watch its story unfold
    const acts = el("div", "node-acts");
    if (this.savedFn) { // react: keep it in your own constellation, or send it to someone
      const on = this.savedFn(id);
      const sv = el("button", "node-act node-save" + (on ? " on" : ""), on ? "★ Saved" : "☆ Save");
      sv.setAttribute("aria-pressed", on ? "true" : "false");
      sv.onclick = () => {
        const now = this.handlers.onSave && this.handlers.onSave(id);
        sv.textContent = now ? "★ Saved" : "☆ Save"; sv.classList.toggle("on", !!now);
        sv.setAttribute("aria-pressed", now ? "true" : "false");
      };
      acts.appendChild(sv);
    }
    if (this.handlers.onShare) {
      const sh = el("button", "node-act node-share", "↗ Share");
      sh.onclick = () => this.handlers.onShare(id);
      acts.appendChild(sh);
    }
    const lc = this.lifeCount ? this.lifeCount(id) : 0;
    if (lc && this.handlers.onLifeline) {
      const lb = el("button", "node-act node-life", `⏳ Timeline · ${lc}`);
      lb.title = `Walk through ${n.name}'s ${lc} moments in the texts, and who was there`;
      lb.onclick = () => this.handlers.onLifeline(id);
      acts.appendChild(lb);
    }
    if (this.atlasFn?.hasPlace(id) && this.handlers.onAtlas) {
      const ab = el("button", "node-act node-atlas", "📍 Atlas");
      ab.title = `See ${n.name} on the Sacred Atlas, with what happened there`;
      ab.onclick = () => this.handlers.onAtlas({ place: id });
      acts.appendChild(ab);
    } else if (this.atlasFn?.hasJourney(id) && this.handlers.onAtlas) {
      const ab = el("button", "node-act node-atlas", "🗺 Journey");
      ab.title = `Follow ${n.name}'s journey across the land, stop by stop`;
      ab.onclick = () => this.handlers.onAtlas({ journey: id });
      acts.appendChild(ab);
    }
    if (this.handlers.onCompare) {
      const cb = el("button", "node-act", "⇄ Compare");
      cb.title = `Compare ${n.name} with another being — how they're linked and where they met`;
      cb.onclick = () => this.handlers.onCompare(id);
      acts.appendChild(cb);
    }
    const listen = el("button", "node-act", "🔊 Listen");
    listen.onclick = () => this.handlers.onSpeak && this.handlers.onSpeak((this.graph.inHindi(n) ? "" : n.name + ". ") + (this.graph.about(n) || n.epithets?.join(". ") || ""));
    acts.appendChild(listen);
    const tell = el("button", "node-act", "✧ Play story");
    tell.onclick = () => this.handlers.onStory && this.handlers.onStory(id);
    acts.appendChild(tell);
    p.appendChild(acts);

    // tradition + tag badges
    const badges = el("div", "badges");
    if (this.starFn) { const st = this.starFn(id); const sb = el("span", "badge badge-star s-" + st.key, `${st.glyph} ${st.name}`); sb.title = `How hidden this being is in the web of threads — a ${st.name.toLowerCase()} is worth ${st.pts} puṇya when first revealed`; badges.appendChild(sb); }
    for (const t of n.tradition || []) badges.appendChild(el("span", "badge badge-trad", TRADITION_LABEL[t] || t));
    if (n.aliases?.length) badges.appendChild(el("span", "badge badge-alias", "also: " + n.aliases.join(", ")));
    if (badges.children.length) p.appendChild(badges);

    // the festivals that remember this being, with their next true date
    const fests = this.yearFn?.ready ? [...new Map([...this.yearFn.forBeing(id), ...(this.yearFn.forPlace?.(id) || [])].sort((x, y) => x.date - y.date).map((e) => [e.fest.id, e])).values()].slice(0, 3) : [];
    if (fests.length) {
      const fr = el("div", "card-fest");
      for (const e of fests) {
        const d = Math.round((new Date(e.date).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
        const b = el("button", null, `🪔 ${this.graph.fest(e.fest, "name").split(" · ")[0]} · ${d === 0 ? (this.graph.hindi ? "आज" : "today") : e.date.toLocaleDateString(this.graph.hindi ? "hi" : undefined, { day: "numeric", month: "short" })}`);
        b.title = `${e.fest.name} — ${d === 0 ? "today" : "in " + d + " days"}. Open the Sacred Year`;
        b.onclick = () => this.yearFn.open(e.fest.id);
        fr.appendChild(b);
      }
      p.appendChild(fr);
    }
    // a nakṣatra — or one who rules or was born under one — opens the wheel of the 27 mansions
    if (this.yearFn?.ready && this.yearFn.openMansions) {
      const nb = this.graph.neighbors(id);
      const nakId = nb.some((x) => x.edge.relation === "presided_by" && x.dir === "out") ? id
        : (nb.find((x) => x.edge.relation === "born_under" && x.dir === "out") || nb.find((x) => x.edge.relation === "presided_by" && x.dir === "in"))?.node.id;
      if (nakId && this.graph.neighbors(nakId).some((x) => x.edge.relation === "presided_by")) {
        const fr = p.querySelector(".card-fest") || p.appendChild(el("div", "card-fest"));
        const b = el("button", null, `☾ ${nakId === id ? "Among the 27 mansions" : this.graph.get(nakId).name + " · the 27 mansions"}`);
        b.title = "Open the wheel of the Moon's twenty-seven mansions";
        b.onclick = () => this.yearFn.openMansions(nakId);
        fr.appendChild(b);
      }
    }

    // one who shines in the real sky can be found there, now
    if (this.skyFn?.has(id)) {
      const fr = p.querySelector(".card-fest") || p.appendChild(el("div", "card-fest"));
      const b = el("button", null, "✧ See in the sky"); b.title = "Find it in the real sky above you now";
      b.onclick = () => this.skyFn.open(id); fr.prepend(b);
    }

    if (this.worldsFn?.has(id)) {
      const fr = p.querySelector(".card-fest") || p.appendChild(el("div", "card-fest"));
      const b = el("button", null, "❁ See in the worlds"); b.title = "See where it stands among the fourteen worlds";
      b.onclick = () => this.worldsFn.open(id); fr.prepend(b);
    }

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

    if (n.description) { p.appendChild(el("p", "desc", this.graph.about(n)));
      if (this.graph.hindi && !this.graph.inHindi(n)) p.appendChild(el("p", "desc-note", "इसका हिंदी अनुवाद अभी बाकी है — मूल अंग्रेज़ी में")); }
    const glance = this._glance(n);
    if (glance) p.appendChild(glance);
    const dyk = this._didYouKnow(n);
    if (dyk) p.appendChild(dyk);
    const fam = this._family(n);
    if (fam) p.appendChild(fam);
    const mom = this._moments(n);
    if (mom) p.appendChild(mom);
    const scenes = this.epicFn?.cardRow(id);
    if (scenes) p.appendChild(scenes);

    // parallel tellings
    if (n.tellings?.length) {
      const tbox = this._fold(p, `Parallel tellings (${n.tellings.length})`, n.tellings.length <= 3);
      for (const [i, tel] of n.tellings.entries()) {
        const card = el("div", "telling");
        const head = el("div", "telling-head");
        head.appendChild(el("span", "telling-label", tel.label || "Account"));
        if (tel.tag) head.appendChild(el("span", `tag tag-${tel.tag}`, TAG_LABEL[tel.tag] || tel.tag));
        card.appendChild(head);
        card.appendChild(el("p", "telling-sum", this.graph.telling(n, i)));
        if (tel.sources?.length) card.appendChild(this._citeRow(tel.sources, tel.verify));
        tbox.appendChild(card);
      }
    }

    // sources for the node itself
    if (n.sources?.length) {
      const sbox = this._fold(p, `Sources (${n.sources.length})`, false);
      sbox.appendChild(this._citeRow(n.sources, n.verify));
    }

    // connections grouped by relation
    const nbrs = this.graph.neighbors(id);
    if (nbrs.length) {
      const nexts = this._exploreNext(n, nbrs);
      if (nexts) p.appendChild(nexts);
      const rbox = this._fold(p, `All threads (${nbrs.length})`, nbrs.length <= 14);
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
        rbox.appendChild(grp);
      }
    }

    if (n.verify) {
      p.appendChild(el("div", "verify-note",
        "⚑ Some precise scripture loci on this node are flagged for human verification before they are treated as study-grade."));
    }
    p.classList.add("open");
    if (this.handlers.onReveal) this.handlers.onReveal(id); // mark it beheld (the journey)
  }

  // a collapsible section: summary line always visible, body one tap away
  _fold(parent, title, open) {
    const d = document.createElement("details");
    d.className = "fold"; if (open) d.open = true;
    const sm = document.createElement("summary"); sm.className = "section-h fold-h"; sm.textContent = title;
    d.appendChild(sm);
    const body = el("div", "fold-body"); d.appendChild(body);
    parent.appendChild(d);
    return body;
  }

  // "At a glance": the being's place in the cosmos, all derived from the cited graph
  _glance(n) {
    const g = el("div", "glance");
    const row = (k, v, onClick, dot) => {
      if (!v) return;
      const r = el("div", "gl-row");
      r.appendChild(el("span", "gl-k", k));
      const val = el(onClick ? "button" : "span", "gl-v" + (onClick ? " gl-link" : ""), v);
      if (dot) { const d = el("span", "gl-dot"); d.style.background = dot; val.prepend(d); }
      if (onClick) val.onclick = onClick;
      r.appendChild(val); g.appendChild(r);
    };
    row("Kind", typeLabel(n.type));
    const u = this.universeFn && this.universeFn(n.id);
    if (u) row("Galaxy", u.label, this.handlers.onUniverse ? () => this.handlers.onUniverse(u.dom) : null, u.color);
    if (n.tradition?.length) row("Tradition", n.tradition.map((t) => TRADITION_LABEL[t] || t).join(", "));
    const yg = n.yuga && this.graph.get(n.yuga);
    if (yg) row("Age", yg.name, () => this.handlers.onNavigate(yg.id));
    const pl = n.place && this.graph.get(n.place);
    if (pl) row("Place", pl.name, () => this.handlers.onNavigate(pl.id));
    const nbrs = this.graph.neighbors(n.id);
    const star = nbrs.find((x) => x.edge.relation === "born_under" && x.dir === "out");
    if (star) row("Birth star", star.node.name, () => this.handlers.onNavigate(star.node.id));
    const lord = nbrs.filter((x) => x.edge.relation === "presided_by" && x.dir === "out").map((x) => x.node);
    if (lord.length) row("Ruled by", lord.map((x) => x.name).join(" & "), () => this.handlers.onNavigate(lord[0].id));
    if (nbrs.length) {
      const doms = new Set(nbrs.map((x) => this.universeFn && this.universeFn(x.node.id)?.label).filter(Boolean));
      row("Threads", `${new Set(nbrs.map((x) => x.node.id)).size} beings` + (doms.size > 1 ? ` · across ${doms.size} galaxies` : ""));
    }
    const sc = (n.sources?.length || 0) + (n.tellings || []).reduce((a, t) => a + (t.sources?.length || 0), 0);
    if (sc) row("Citations", `${sc} source reference${sc === 1 ? "" : "s"}`);
    if (n.tellings?.length) row("Tellings", `${n.tellings.length} version${n.tellings.length === 1 ? "" : "s"} of the story`);
    if (this.discoveredFn) row("You", this.discoveredFn(n.id) ? "beheld ✦" : "first sight ✧");
    return g.children.length ? g : null;
  }

  // "Did you know?": a sentence from one of its cited relationships (prefers ones with a note)
  _didYouKnow(n) {
    const VERB = { avatar_of: "is an avatāra of", incarnation_of: "is an incarnation of", emanates_from: "emanates from",
      consort_of: "is the consort of", child_of: "is a child of", appears_in: "appears in", narrated_in: "is narrated in",
      rebirth_of: "is a rebirth of", curse_consequence: "follows from", boon: "is bound by a boon to", slays: "slays",
      slain_by: "is slain by", devotee_of: "is a devotee of", enemy_of: "is an enemy of",
      abode_of: "is the abode of", part_of: "is one of", followed_by: "is followed by", set_in: "is set in", disciple_of: "is a disciple of", comments_on: "comments on", critiques: "critiques", identified_with: "is identified with", presided_by: "is presided over by", born_under: "was born under",
      sibling_of: "is a sibling of", serves: "serves", companion_of: "is a companion of", descendant_of: "is a descendant of", linked_with: "is linked with" };
    const DRAMA = ["slays", "slain_by", "rebirth_of", "curse_consequence", "boon", "avatar_of", "incarnation_of", "enemy_of", "consort_of", "child_of", "devotee_of"];
    const edges = this.graph.neighbors(n.id).map((x) => x.edge);
    if (!edges.length) return null;
    const ranked = edges.slice().sort((a, b) => ((b.note ? 2 : 0) + (DRAMA.includes(b.relation) ? 1 : 0)) - ((a.note ? 2 : 0) + (DRAMA.includes(a.relation) ? 1 : 0)));
    const top = ranked.filter((e) => (e.note ? 2 : 0) + (DRAMA.includes(e.relation) ? 1 : 0) === ((ranked[0].note ? 2 : 0) + (DRAMA.includes(ranked[0].relation) ? 1 : 0)));
    const day = Math.floor(Date.now() / 864e5);
    const e = top[(day + n.id.length) % top.length];
    const a = this.graph.get(e.from), b = this.graph.get(e.to);
    if (!a || !b || !VERB[e.relation]) return null;
    const box = el("div", "dyk");
    box.appendChild(el("div", "dyk-k", "Did you know?"));
    const line = el("p", "dyk-line");
    const link = (node) => { const x = el("button", "dyk-name", node.name); x.onclick = () => this.handlers.onNavigate(node.id); return x; };
    line.append(a.id === n.id ? el("b", null, a.name) : link(a), ` ${(this.graph.hindi && { appears_in: "यहाँ आते हैं:", slays: "इन्हें मारते हैं:", serves: "इनकी सेवा करते हैं:", critiques: "इसका खंडन करता है:" }[e.relation]) || VERB[e.relation]} `, b.id === n.id ? el("b", null, b.name) : link(b), ".");
    box.appendChild(line);
    if (e.note) box.appendChild(el("p", "dyk-note", e.note));
    return box;
  }

  // "Family": a small tree from the cited child_of / consort_of / rebirth_of threads
  // a few moments of this being's life, straight from the cited timeline
  _moments(n) {
    const life = this.lifeFn ? this.lifeFn(n.id) : [];
    if (!life.length || !this.handlers.onMoment) return null;
    let pick = life;
    if (life.length > 4) { const mid = life.slice(1, -1); pick = [life[0], mid[Math.floor(mid.length / 3)], mid[Math.floor((2 * mid.length) / 3)], life[life.length - 1]]; }
    const box = el("div", "moments");
    box.appendChild(el("h2", "section-h", "In the timeline"));
    for (const ev of pick) {
      const row = el("button", "mom-row");
      row.appendChild(el("span", "mom-dot"));
      const t = el("span", "mom-text");
      t.appendChild(el("span", "mom-title", ev.title));
      const others = ev.who.filter((w) => w !== n.id).length;
      t.appendChild(el("span", "mom-sub", [this.eraNameFn ? this.eraNameFn(ev.era) : "", others ? `with ${others} other${others > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ")));
      row.appendChild(t);
      row.title = ev.summary || ev.title;
      row.onclick = () => this.handlers.onMoment(ev, n.id);
      box.appendChild(row);
    }
    if (life.length > pick.length && this.handlers.onLifeline) {
      const all = el("button", "mom-all", `⏳ All ${life.length} moments`);
      all.onclick = () => this.handlers.onLifeline(n.id);
      box.appendChild(all);
    }
    return box;
  }

  _family(n) {
    const g = this.graph, id = n.id;
    const parents = [], children = [], consorts = [], past = [], next = [];
    for (const nb of g.neighbors(id)) {
      const e = nb.edge, o = nb.node.id;
      if (e.relation === "child_of") (e.from === id ? parents : children).push(o);
      else if (e.relation === "consort_of") consorts.push(o);
      else if (e.relation === "rebirth_of") (e.from === id ? past : next).push(o);
    }
    const sib = new Set();
    for (const nb of g.neighbors(id)) if (nb.edge.relation === "sibling_of") sib.add(nb.node.id);
    for (const par of parents) for (const nb of g.neighbors(par)) {
      if (nb.edge.relation === "child_of" && nb.edge.to === par && nb.node.id !== id) sib.add(nb.node.id);
    }
    const uniq = (a) => [...new Set(a)];
    const rows = [["Earlier birth", uniq(past)], ["Parents", uniq(parents)], ["Siblings", [...sib]], ["Consorts", uniq(consorts)], ["Children", uniq(children)], ["Reborn as", uniq(next)]];
    if (!rows.some(([, l]) => l.length)) return null;
    const box = el("div", "family");
    box.appendChild(el("h2", "section-h", "Family"));
    const tree = el("div", "fam-tree");
    const chip = (oid) => {
      const o = g.get(oid); const c = el("button", "fam-chip");
      if (o.media?.image) { const im = document.createElement("img"); im.alt = ""; im.loading = "lazy"; setThumb(im, o.media.image); c.appendChild(im); }
      c.appendChild(el("span", null, o.name));
      c.onclick = () => this.handlers.onNavigate(oid);
      return c;
    };
    const line = (label, list, cls) => {
      if (!list.length) return;
      const r = el("div", "fam-row " + (cls || ""));
      r.appendChild(el("span", "fam-k", label));
      const w = el("div", "fam-list");
      for (const oid of list.slice(0, 14)) w.appendChild(chip(oid));
      if (list.length > 14) w.appendChild(el("span", "fam-more", `+${list.length - 14}`));
      r.appendChild(w); tree.appendChild(r);
    };
    for (const [label, list] of rows.slice(0, 3)) line(label, list, "up");
    const me = el("div", "fam-row fam-me"); me.appendChild(el("span", "fam-k", "")); me.appendChild(el("b", "fam-self", n.name)); tree.appendChild(me);
    for (const [label, list] of rows.slice(3)) line(label, list, "down");
    box.appendChild(tree);
    return box;
  }

  // "Explore next": up to three neighbours you haven't opened yet, pictured first
  _exploreNext(n, nbrs) {
    const seen = new Set(); const picks = [];
    const cand = nbrs.filter((x) => { if (seen.has(x.node.id) || x.node.id === n.id) return false; seen.add(x.node.id); return true; });
    const fresh = (x) => !this.discoveredFn || !this.discoveredFn(x.node.id);
    cand.sort((x, y) => (fresh(y) - fresh(x)) || ((y.node.media?.image ? 1 : 0) - (x.node.media?.image ? 1 : 0)));
    for (const x of cand) { picks.push(x); if (picks.length === 3) break; }
    if (!picks.length) return null;
    const box = el("div", "next");
    box.appendChild(el("h2", "section-h", "Explore next"));
    const row = el("div", "next-row");
    for (const x of picks) {
      const b = el("button", "next-card");
      const pic = el("div", "next-pic");
      if (x.node.media?.image) { const im = document.createElement("img"); im.alt = ""; im.loading = "lazy"; setThumb(im, x.node.media.image); pic.appendChild(im); }
      else pic.innerHTML = this._emblem(x.node).innerHTML;
      b.append(pic, el("span", "next-rel", x.label), el("span", "next-name", x.node.name));
      const hook = this._hook(x.node);
      if (hook) b.appendChild(el("span", "next-hook", hook));
      if (fresh(x)) {
        const st = this.starFn ? this.starFn(x.node.id) : null;
        b.appendChild(el("span", "next-new" + (st && (st.key === "hidden" || st.key === "lost") ? " next-rare" : ""), st && st.key !== "bright" ? `${st.glyph} +${st.pts}` : "new"));
      }
      b.onclick = () => this.handlers.onNavigate(x.node.id);
      row.appendChild(b);
    }
    box.appendChild(row);
    return box;
  }

  // a one-line curiosity hook: an epithet, or the first clause of the description, left open
  _hook(n) {
    const ep = (n.epithets || [])[0];
    if (ep && ep.length <= 46) return `“${ep}”`;
    const d = this.graph.about(n).split(/(?<=[.;:—।])\s+/)[0] || "";
    if (!d) return null;
    const w = d.split(/\s+/); return w.length > 9 ? w.slice(0, 9).join(" ") + "…" : d;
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
      card.appendChild(el("div", "verse-trans", (this.graph.hindi && v.hindi) || v.translation));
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
      if (v.translation) row.appendChild(el("div", "verse-trans", (this.graph.hindi && v.hindi) || v.translation));
      const foot = el("div", "vh-foot");
      const voice = this.voiceFn && this.voiceFn();
      if (voice && voice.supported) {
        const sp = el("button", "vh-listen", "🔊 Listen");
        sp.onclick = () => voice.speak((this.graph.hindi && v.hindi) || v.translation || v.iast || "", { force: true });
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
      .filter((n) => n.media && n.media.image && !n.media.related && (n.media.artist || n.media.license || n.media.source))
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
    if (this.galleryFn) { const gb = el("button", "verse-close credits-gal", "🖼 Gallery"); gb.title = "See them all as a gallery"; gb.onclick = () => { this.closeCredits(); this.galleryFn.open(); }; top.appendChild(gb); }
    const x = el("button", "verse-close", "✕");
    x.onclick = () => this.closeCredits();
    top.appendChild(x);
    card.appendChild(top);

    card.appendChild(el("div", "credits-intro",
      "Every photograph and painting is drawn from Wikimedia Commons under public-domain, CC0, or Creative Commons Attribution (CC BY / CC BY-SA) terms, credited to its author with a link to the source. Nodes without cited artwork show a generated emblem."));

    const list = el("div", "credits-list"), scenes = this.epicFn?.pictures?.() || [];
    if (scenes.length) top.firstChild.textContent = `Image credits · ${credited.length + scenes.length}`;
    for (const s of scenes) { // the paintings of the great stories, scene by scene
      const row = el("div", "credit-row"), name = el("button", "credit-name", s.title), a = el("a", "credit-src", [s.img.artist, s.img.license].filter(Boolean).join(" · ") + " ↗");
      name.onclick = () => { this.closeCredits(); this.epicFn.open(s.epic, s.id); }; a.href = s.img.source; a.target = "_blank"; a.rel = "noopener noreferrer"; row.append(name, a); list.appendChild(row);
    }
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
    if (!q.trim()) { this._suggest(); return; }
    const list = this.graph.search(q);
    const moments = this._searchMoments(q);
    if (!list.length && !moments.length) { this._results([], `No match for “${q.trim()}” — try another spelling or a title (e.g. “Lord of Kailāsa”).`); return; }
    this._results(list);
    if (moments.length) this._momentRows(moments);
  }
  // timeline moments whose title (or summary) matches — "svayamvara", "crocodile", "dice"…
  _searchMoments(q) {
    const L = this.graph.lives; if (!L || !this.handlers.onMoment) return [];
    const fq = foldText(q).trim(); if (fq.length < 3) return [];
    const terms = fq.split(/\s+/);
    const scored = [];
    for (const ev of L.events) {
      if (!ev._f) { ev._ft = foldText(ev.en[0]); ev._f = ev._ft + " " + foldText(ev.en[1] || ""); }
      const hi = this.graph.hindi && ev.title !== ev.en[0] ? (ev._fh ||= foldText(ev.title)) : "";
      if (!terms.every((t) => ev._f.includes(t)) && !(hi && terms.every((t) => hi.includes(t)))) continue;
      scored.push({ ev, s: terms.every((t) => ev._ft.includes(t)) ? 2 : 1 });
    }
    return scored.sort((a, b) => b.s - a.s).slice(0, 5).map((x) => x.ev);
  }
  _momentRows(moments) {
    this.$results.appendChild(el("div", "result-group", "Moments in the timeline"));
    for (const ev of moments) {
      const row = el("button", "result result-moment");
      row.appendChild(el("span", "result-name", "⏳ " + ev.title));
      const era = this.graph.lives.eras.find((e) => e.id === ev.era);
      row.appendChild(el("span", "result-type", era ? era.name : ""));
      row.onclick = () => { this.$search.value = ""; this._results([]); this.$search.blur(); this.handlers.onMoment(ev); };
      this.$results.appendChild(row);
    }
    this.$results.style.display = "block";
  }
  // empty box: what you searched recently, then the most-connected beings
  _suggest() {
    let recent = [];
    try { recent = JSON.parse(localStorage.getItem("ananta.recentSearch") || "[]"); } catch (e) {}
    const rec = recent.map((id) => this.graph.get(id)).filter(Boolean).slice(0, 5);
    const pop = (this.graph.popular ? this.graph.popular(8) : []).filter((n) => !rec.includes(n)).slice(0, 6 - Math.min(rec.length, 3));
    const list = [...rec.map((node) => ({ node, group: "Recent" })), ...pop.map((node) => ({ node, group: "Popular" }))];
    this._results(list);
  }
  _remember(id) {
    try {
      let r = JSON.parse(localStorage.getItem("ananta.recentSearch") || "[]");
      r = [id, ...r.filter((x) => x !== id)].slice(0, 8);
      localStorage.setItem("ananta.recentSearch", JSON.stringify(r));
    } catch (e) {}
  }
  _results(list, emptyMsg) {
    this.$results.innerHTML = "";
    let lastGroup = null;
    if (!list.length && emptyMsg) this.$results.appendChild(el("div", "result-empty", emptyMsg));
    for (const item of list) {
      const { node } = item;
      const group = item.group || (item.fuzzy ? "Did you mean…" : null);
      if (group && group !== lastGroup) { this.$results.appendChild(el("div", "result-group", group)); lastGroup = group; }
      const row = el("button", "result");
      row.appendChild(el("span", "result-name", node.name));
      row.appendChild(el("span", "result-type", typeLabel(node.type)));
      row.onclick = () => {
        this.$search.value = ""; this._results([]); this.$search.blur();
        this._remember(node.id);
        (this.handlers.onLocate || this.handlers.onNavigate)(node.id);
      };
      this.$results.appendChild(row);
    }
    this.$results.style.display = (list.length || emptyMsg) ? "block" : "none";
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
  text: "Text", story: "Story", place: "Place", loka: "Loka", yuga: "Age & time",
};
function typeLabel(t) { return TYPE_LABELS[t] || t; }

const TYPE_COLOR = {
  deity: "#e8c07d", avatar: "#d8a657", character: "#c58a63", figure: "#b0a0b8",
  text: "#7fb0a6", story: "#d98f6d", place: "#86a878", loka: "#6f93a6", yuga: "#b38bc0",
};
function typeColor(t) { return TYPE_COLOR[t] || "#cccccc"; }

export { TYPE_COLOR, typeLabel };
