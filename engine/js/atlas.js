// =====================================================================================
// The Sacred Atlas — the cosmos laid on the land of Bhārata.
// Every earthly tīrtha of the graph at its real place (data/geo.json); the seven rivers and
// the great ranges for orientation; pilgrimage circuits (12 Jyotirliṅgas, the Char Dhām, the
// Śakti Pīṭhas, the Mokṣa-purīs); and the journey of any being whose cited timeline moments
// name places — Rāma's exile, Kṛṣṇa from Mathurā to Dvārakā, the Pāṇḍavas — drawn as an
// animated route you can play stop by stop. Schematic map: coast and rivers are drawn for
// orientation only; "traditional" sites are marked as identifications, not certainties.
// =====================================================================================

import { dateLoc } from "./translit.js";
import { setThumb } from "./thumb.js";
const LAT0 = 22, K = 10, COS = Math.cos((LAT0 * Math.PI) / 180);
const proj = (lat, lon) => [(lon - 60) * COS * K, (38 - lat) * K];
const SVGNS = "http://www.w3.org/2000/svg";

const CAT = {
  jyot:  { label: "Jyotirliṅga", color: "#f2b866" },
  pitha: { label: "Śakti Pīṭha", color: "#ec8fbd" },
  dham:  { label: "Dhām", color: "#78d2d7" },
  epic:  { label: "Epic site", color: "#7fb6ef" },
  mount: { label: "Mountain", color: "#b9c7a0" },
  tirtha:{ label: "Tīrtha", color: "#d6dde0" },
};
const KIND_NOTE = { trad: "Traditional identification", region: "A region — plotted at its centre", mountain: "Mountain", site: "" };

function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function s(tag, attrs = {}, parent) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const ease = (t) => 1 - Math.pow(1 - t, 3);
const smoothPath = (pts) => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");

export class Atlas {
  constructor(graph, ui, { onOpenBeing, onClose, setHash, voice, visitedFn, onVisit, onCircuit } = {}) {
    this.visitedFn = visitedFn || (() => false); this.onVisit = onVisit; this.onCircuit = onCircuit;
    this.graph = graph; this.ui = ui;
    this.onOpenBeing = onOpenBeing; this.onClose = onClose; this.setHash = setHash; this.voice = voice;
    this.view = { s: 1, tx: 0, ty: 0 };
    this.root = null; this.mode = "home"; this.sel = null; this.journey = null; this.circuit = null;
    this._onKey = (e) => this._key(e);
    this._prep();
  }
  get ready() { return !!this.pins?.length; }
  isOpen() { return !!this.root?.classList.contains("open"); }

  // ---------- data ----------
  _prep() {
    const geo = this.graph.geo;
    if (!geo?.places) { this.pins = []; return; }
    this.alias = new Map();                 // duplicate node → its pin
    for (const [id, g] of Object.entries(geo.places)) if (g.same) this.alias.set(id, g.same);
    const evAt = new Map();
    for (const ev of this.graph.lives?.events || []) {
      if (!ev.place) continue;
      const pid = this.alias.get(ev.place) || ev.place;
      if (!evAt.has(pid)) evAt.set(pid, []);
      evAt.get(pid).push(ev);
    }
    this.pins = [];
    for (const [id, g] of Object.entries(geo.places)) {
      if (g.same) continue;
      const n = this.graph.get(id); if (!n) continue;
      const [x, y] = proj(g.lat, g.lon);
      const tags = new Set(n.tags || []);
      for (const [a, b] of this.alias) if (b === id) for (const t of this.graph.get(a)?.tags || []) tags.add(t);
      const events = (evAt.get(id) || []).sort((a, b) => a.t - b.t);
      const cat = tags.has("jyotirlinga") ? "jyot" : (tags.has("shakti-pitha") || /-pitha$/.test(id)) ? "pitha"
        : (tags.has("char-dham") || tags.has("dham")) ? "dham" : events.length ? "epic" : g.kind === "mountain" ? "mount" : "tirtha";
      const deg = this.graph.neighbors(id).length;
      this.pins.push({ id, n, g, x, y, tags, events, cat, imp: events.length * 2 + Math.min(deg, 12) + (cat === "dham" ? 6 : 0) });
    }
    this.pinById = new Map(this.pins.map((p) => [p.id, p]));
    // journeys: beings whose placed moments touch at least three plotted places
    const by = new Map();
    for (const ev of this.graph.lives?.events || []) {
      if (!ev.place) continue;
      for (const w of ev.who) { if (!by.has(w)) by.set(w, []); by.get(w).push(ev); }
    }
    this.journeys = [];
    for (const [id, evs] of by) {
      const n = this.graph.get(id);
      if (!n || !["deity", "avatar", "character", "figure"].includes(n.type)) continue;
      const placed = new Set(evs.map((e) => this._pinOf(e.place)).filter(Boolean));
      if (placed.size >= 3) this.journeys.push({ id, n, count: placed.size });
    }
    this.journeys.sort((a, b) => b.count - a.count || a.n.name.localeCompare(b.n.name));
    // circuits
    const tagged = (t) => this.pins.filter((p) => p.tags.has(t)).map((p) => p.id);
    this.circuits = [
      { key: "jyot", name: "The Twelve Jyotirliṅgas", blurb: "The twelve self-manifest liṅgas of light, from Somnāth by the western sea to Rāmeśvaram at the tip of the south.", ids: tagged("jyotirlinga") },
      { key: "dham", name: "The Char Dhām", blurb: "The four abodes at the four quarters of the land — Badrīnāth, Purī, Rāmeśvaram and Dvārakā — joined into one great circuit.", ids: ["badrinath", "puri", "rameshwaram", "dvaraka"].filter((i) => this.pinById.has(i)), loop: true },
      { key: "pitha", name: "The Śakti Pīṭhas", blurb: "Seats of the Goddess, where the parts of Satī's body fell as Śiva carried her through the worlds.", ids: this.pins.filter((p) => p.cat === "pitha").map((p) => p.id) },
      { key: "moksha", name: "The Mokṣa-purīs", blurb: "The cities held to grant liberation — Ayodhyā, Mathurā, Haridvār, Kāśī, Kāñcī, Ujjayinī and Dvārakā (those on this map).", ids: tagged("moksha-puri") },
      { key: "mbh", name: "The land of the Mahābhārata", blurb: "Where the great war's story happens — from Hāstinapura and Indraprastha to Kurukṣetra, Mathurā and Dvārakā.", ids: this.pins.filter((p) => p.events.some((e) => e.era === "mahabharata" || e.era === "lunar")).map((p) => p.id) },
      { key: "ram", name: "The land of the Rāmāyaṇa", blurb: "Every place a cited Rāmāyaṇa moment names, from Ayodhyā and Mithilā down to Laṅkā.", ids: this.pins.filter((p) => p.events.some((e) => e.era === "ramayana" || e.era === "solar")).map((p) => p.id) },
    ].filter((c) => c.ids.length >= 3);
  }
  _pinOf(placeId) { if (!placeId) return null; const id = this.alias.get(placeId) || placeId; return this.pinById.has(id) ? id : null; }
  hasPlace(id) { return !!this._pinOf(id); }
  hasJourney(id) { return this.journeys.some((j) => j.id === id); }

  // ---------- build ----------
  _build() {
    const geo = this.graph.geo;
    const root = this.root = h("div", "atlas");
    root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "The Sacred Atlas");
    const svg = this.svg = s("svg", { class: "atlas-svg" });
    const defs = s("defs", {}, svg);
    defs.innerHTML = `
      <radialGradient id="at-land" cx="50%" cy="58%" r="70%"><stop offset="0" stop-color="#1d2b33"/><stop offset="1" stop-color="#121c23"/></radialGradient>
      <radialGradient id="at-fade" gradientUnits="userSpaceOnUse" cx="${proj(21, 80)[0]}" cy="${proj(21, 80)[1]}" r="215"><stop offset="0.6" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
      <mask id="at-mask" maskUnits="userSpaceOnUse" x="-100" y="-100" width="600" height="560"><rect x="-100" y="-100" width="600" height="560" fill="url(#at-fade)"/></mask>
      <filter id="at-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>`;
    const world = this.world = s("g", { class: "at-world" }, svg);
    const landG = s("g", { mask: "url(#at-mask)" }, world);
    for (const poly of geo.land || []) {
      const d = smoothPath(poly.map(([la, lo]) => proj(la, lo))) + "Z";
      s("path", { d, class: "at-land", fill: "url(#at-land)" }, landG);
    }
    for (const line of geo.coast || []) s("path", { d: smoothPath(line.map(([la, lo]) => proj(la, lo))), class: "at-coast" }, world);
    // lat/lon graticule, very faint
    const grat = s("g", { class: "at-grat" }, world);
    for (let lat = 10; lat <= 35; lat += 5) { const [x1, y] = proj(lat, 62), [x2] = proj(lat, 97); s("line", { x1, y1: y, x2, y2: y }, grat); }
    for (let lon = 65; lon <= 95; lon += 5) { const [x, y1] = proj(36, lon), [, y2] = proj(5, lon); s("line", { x1: x, y1, x2: x, y2 }, grat); }
    this.rangeEls = [];
    for (const r of geo.ranges || []) {
      const pts = r.pts.map(([la, lo]) => proj(la, lo));
      s("path", { d: smoothPath(pts), class: "at-range" }, world);
      this.rangeEls.push({ name: r.name, at: pts[Math.floor(pts.length / 2)] });
    }
    this.riverEls = [];
    for (const r of geo.rivers || []) {
      const pts = r.pts.map(([la, lo]) => proj(la, lo));
      const p = s("path", { d: smoothPath(pts), class: "at-river" }, world);
      p.addEventListener("click", (e) => { e.stopPropagation(); this.select(r.id, true); });
      const mid = pts[Math.floor(pts.length * 0.45)];
      this.riverEls.push({ id: r.id, name: r.name, at: mid });
    }
    this.routeG = s("g", { class: "at-route" }, world);
    this.overlay = s("g", { class: "at-over" }, svg);
    this.labelsG = s("g", { class: "at-labels" }, this.overlay);
    this.stopsG = s("g", { class: "at-stops" }, this.overlay);
    this.pinsG = s("g", { class: "at-pins" }, this.overlay);
    this.traveler = s("circle", { class: "at-traveler", r: 6 }, this.overlay);
    this.meEl = s("g", { class: "at-me", style: "display:none" }, this.overlay);
    s("circle", { r: 14, class: "at-me-halo" }, this.meEl); s("circle", { r: 5.5, class: "at-me-dot" }, this.meEl);
    for (const p of [...this.pins].sort((a, b) => a.imp - b.imp)) {
      const g = s("g", { class: `at-pin c-${p.cat}`, tabindex: "0", role: "button", "aria-label": p.n.name }, this.pinsG);
      g.style.setProperty("--c", CAT[p.cat].color);
      s("circle", { class: "halo", r: 9 }, g);
      s("circle", { class: "dot", r: p.imp > 14 ? 4.6 : p.imp > 7 ? 3.8 : 3.1 }, g);
      const t = s("text", { class: "lbl", x: 8, y: 4 }, g); t.textContent = p.n.name.replace(/\s*\(.*\)$/, "");
      g.addEventListener("click", (e) => { e.stopPropagation(); this.select(p.id); });
      g.addEventListener("keydown", (e) => { if (e.key === "Enter") this.select(p.id); });
      g.addEventListener("pointerenter", () => g.classList.add("hover"));
      g.addEventListener("pointerleave", () => g.classList.remove("hover"));
      p.el = g; p.lbl = t;
    }
    for (const r of [...this.riverEls, ...this.rangeEls]) {
      const t = s("text", { class: r.id ? "at-rlabel" : "at-glabel" }, this.labelsG);
      t.textContent = r.name; r.el = t;
    }

    const stage = h("div", "atlas-stage");
    stage.appendChild(svg);
    const side = this.side = h("aside", "atlas-side");
    const ctl = h("div", "atlas-ctl");
    const mk = (txt, label, fn) => { const b = h("button", "atlas-cbtn", txt); b.setAttribute("aria-label", label); b.title = label; b.onclick = fn; ctl.appendChild(b); return b; };
    mk("+", "Zoom in", () => this._zoomBy(1.6));
    mk("−", "Zoom out", () => this._zoomBy(1 / 1.6));
    mk("⤢", "Show all of Bhārata", () => this.fit());
    const close = h("button", "atlas-close", "✕");
    close.setAttribute("aria-label", "Close the atlas (Esc)"); close.title = "Close (Esc)";
    close.onclick = () => this.close();
    const note = h("div", "atlas-note", "Schematic map · modern sites; “traditional” places are identifications, not certainties");
    root.append(stage, side, ctl, close, note);
    document.body.appendChild(root);
    this._wire(stage);
  }

  // ---------- camera ----------
  _avail() {
    const W = innerWidth, H = innerHeight, phone = W <= 760;
    const sr = this.side?.getBoundingClientRect();
    if (phone) return { x: 0, y: 0, w: W, h: sr ? sr.top : H * 0.5 };
    const left = sr ? sr.right : 0;
    return { x: left, y: 0, w: W - left, h: H };
  }
  _fitTo(x0, y0, x1, y1, pad = 0.12, maxS = 40) {
    const a = this._avail();
    const w = Math.max(x1 - x0, 8), hh = Math.max(y1 - y0, 8);
    const sc = Math.min((a.w * (1 - pad * 2)) / w, (a.h * (1 - pad * 2)) / hh, maxS);
    return { s: sc, tx: a.x + a.w / 2 - ((x0 + x1) / 2) * sc, ty: a.y + a.h / 2 - ((y0 + y1) / 2) * sc };
  }
  fit(instant) {
    const [x0, y0] = proj(36.5, 66), [x1, y1] = proj(6.5, 93.5);
    this.home = this._fitTo(x0, y0, x1, y1, 0.04);
    this._fly(this.home, instant ? 0 : 900);
  }
  _frameIds(ids, maxS) {
    const ps = ids.map((i) => this.pinById.get(i)).filter(Boolean);
    if (!ps.length) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of ps) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    const pad = ps.length === 1 ? 30 : 6;
    this._fly(this._fitTo(x0 - pad, y0 - pad, x1 + pad, y1 + pad, 0.14, maxS || (this.home?.s || 2) * 7));
  }
  _fly(to, dur = 900) {
    cancelAnimationFrame(this._raf);
    const from = { ...this.view };
    if (!dur) { this.view = { ...to }; this.render(); return; }
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = ease(k);
      // zoom in log-space so the flight feels even
      const ls = Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e;
      const sc = Math.exp(ls);
      const cx0 = (innerWidth / 2 - from.tx) / from.s, cy0 = (innerHeight / 2 - from.ty) / from.s;
      const cx1 = (innerWidth / 2 - to.tx) / to.s, cy1 = (innerHeight / 2 - to.ty) / to.s;
      const cx = cx0 + (cx1 - cx0) * e, cy = cy0 + (cy1 - cy0) * e;
      this.view = { s: sc, tx: innerWidth / 2 - cx * sc, ty: innerHeight / 2 - cy * sc };
      this.render();
      if (k < 1) this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);
  }
  _zoomBy(f, cx = null, cy = null) {
    const a = this._avail();
    cx = cx ?? a.x + a.w / 2; cy = cy ?? a.y + a.h / 2;
    const v = this.view, min = (this.home?.s || 1) * 0.7, max = (this.home?.s || 1) * 16;
    const sc = Math.max(min, Math.min(max, v.s * f));
    const wx = (cx - v.tx) / v.s, wy = (cy - v.ty) / v.s;
    return { s: sc, tx: cx - wx * sc, ty: cy - wy * sc };
  }
  _wire(stage) {
    const pts = new Map();
    let last = null, moved = 0;
    stage.addEventListener("wheel", (e) => {
      e.preventDefault(); cancelAnimationFrame(this._raf);
      this.view = this._zoomBy(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY); this.render();
    }, { passive: false });
    stage.addEventListener("pointerdown", (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0;
      if (pts.size === 1) last = { x: e.clientX, y: e.clientY };
      stage.setPointerCapture?.(e.pointerId);
      cancelAnimationFrame(this._raf);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const other = [...pts.entries()].find(([k]) => k !== e.pointerId)[1];
        const d0 = Math.hypot(prev.x - other.x, prev.y - other.y), d1 = Math.hypot(a.x - b.x, a.y - b.y);
        if (d0 > 0) { this.view = this._zoomBy(d1 / d0, (a.x + b.x) / 2, (a.y + b.y) / 2); this.render(); }
        moved += 10;
      } else if (last) {
        const dx = e.clientX - last.x, dy = e.clientY - last.y;
        moved += Math.abs(dx) + Math.abs(dy);
        this.view.tx += dx; this.view.ty += dy; last = { x: e.clientX, y: e.clientY };
        this.render();
      }
    });
    const up = (e) => {
      pts.delete(e.pointerId);
      if (pts.size === 1) { const [p] = pts.values(); last = { ...p }; } else if (!pts.size) last = null;
    };
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    stage.addEventListener("click", (e) => { if (moved < 6 && e.target.closest(".at-pin") == null && this.sel) this.back(); });
    addEventListener("resize", () => {
      if (!this.isOpen()) return;
      clearTimeout(this._rz);
      this._rz = setTimeout(() => { // keep the land in frame when the window (or phone) changes shape
        if (this.mode === "home") this.fit(true);
        else { const [x0, y0] = proj(36.5, 66), [x1, y1] = proj(6.5, 93.5); this.home = this._fitTo(x0, y0, x1, y1, 0.04); this.render(); }
      }, 120);
    });
  }

  render() {
    const { s: sc, tx, ty } = this.view;
    this.world.setAttribute("transform", `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${sc.toFixed(4)})`);
    const z = sc / (this.home?.s || sc);                                // 1 = whole land in view
    const scr = (x, y) => [x * sc + tx, y * sc + ty];
    const focus = this._focusSet;
    // labels: most important first, skip any that would collide
    const boxes = [];
    const fits = (x, y, w) => { for (const b of boxes) if (x < b[2] && x + w > b[0] && y - 9 < b[3] && y + 4 > b[1]) return false; boxes.push([x, y - 9, x + w, y + 4]); return true; };
    const order = [...this.pins].sort((a, b) => (focus ? (focus.has(b.id) - focus.has(a.id)) : 0) || b.imp - a.imp);
    for (const p of order) {
      const [x, y] = scr(p.x, p.y);
      p.el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      const dim = focus && !focus.has(p.id);
      p.el.classList.toggle("dim", !!dim);
      p.el.classList.toggle("sel", this.sel === p.id);
      const want = this.sel === p.id || (focus ? focus.has(p.id) : (p.imp >= 12 / z || z > 3.2));
      const w = p.lbl.textContent.length * 6.3 + 8;
      p.lbl.style.display = want && !dim && fits(x + 8, y + 4, w) ? "" : "none";
    }
    for (const r of this.riverEls) {
      const [x, y] = scr(r.at[0], r.at[1]);
      r.el.setAttribute("x", x + 6); r.el.setAttribute("y", y - 4);
      r.el.style.display = z > 1.25 && !focus ? "" : "none";
    }
    for (const r of this.rangeEls) {
      const [x, y] = scr(r.at[0], r.at[1]);
      r.el.setAttribute("x", x); r.el.setAttribute("y", y - 8);
      r.el.style.display = z < 4 && !focus ? "" : "none";
    }
    if (this.stopEls) for (const st of this.stopEls) {
      const [x, y] = scr(st.x, st.y);
      st.el.setAttribute("transform", `translate(${(x + st.dx).toFixed(1)} ${(y - 12).toFixed(1)})`);
    }
    if (this._trav) { const [x, y] = scr(this._trav[0], this._trav[1]); this.traveler.setAttribute("cx", x); this.traveler.setAttribute("cy", y); }
    if (this.me?.on) { const [x, y] = scr(this.me.x, this.me.y); this.meEl.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); this.meEl.style.display = ""; }
    else this.meEl.style.display = "none";
  }

  // ---------- near me: the browser gives a position, which never leaves this page ----------
  nearMe(btn, out) {
    if (!navigator.geolocation) { out.textContent = "This browser cannot share a location."; return; }
    btn.disabled = true; btn.textContent = "📍 Finding you…";
    navigator.geolocation.getCurrentPosition((pos) => {
      btn.disabled = false; btn.textContent = "📍 Near me";
      const { latitude: la, longitude: lo } = pos.coords;
      const R = 6371, rad = Math.PI / 180;
      const km = (g) => { const dLa = (g.lat - la) * rad, dLo = (g.lon - lo) * rad;
        const a = Math.sin(dLa / 2) ** 2 + Math.cos(la * rad) * Math.cos(g.lat * rad) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(a)); };
      const near = this.pins.map((p) => ({ p, d: km(p.g) })).sort((a, b) => a.d - b.d).slice(0, 6);
      const [x, y] = proj(la, lo);
      const inLand = la > 4 && la < 40 && lo > 60 && lo < 100;
      this.me = { x, y, on: inLand };
      out.replaceChildren();
      out.appendChild(h("div", "at-near-note", inLand ? "Your location stays on this device — it is never sent anywhere." : `You are far from Bhārata — the nearest is ${Math.round(near[0].d).toLocaleString()} km away. (Your location stays on this device.)`));
      for (const { p, d } of near) {
        const b = h("button", "at-row");
        b.innerHTML = `<i class="at-row-dot" style="--c:${CAT[p.cat]?.color || "#e8c07d"}"></i><span class="at-row-name">${p.n.name}</span><span class="at-row-sub">${d < 10 ? d.toFixed(1) : Math.round(d).toLocaleString()} km</span>${this.visitedFn(p.id) ? '<span class="at-row-seen">✓</span>' : ""}`;
        b.onclick = () => this.select(p.id);
        out.appendChild(b);
      }
      if (inLand) {
        const ps = near.slice(0, 3).map((n) => n.p);
        let x0 = x, y0 = y, x1 = x, y1 = y;
        for (const q of ps) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
        this._fly(this._fitTo(x0 - 20, y0 - 20, x1 + 20, y1 + 20, 0.14, (this.home?.s || 2) * 7));
      } else this.render();
    }, (err) => {
      btn.disabled = false; btn.textContent = "📍 Near me";
      out.textContent = err.code === 1 ? "Location was not shared — that's fine; the map works the same without it." : "Your location could not be found just now.";
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
  }

  // ---------- open / close ----------
  open(arg) {
    if (!this.ready) return;
    // already showing exactly this? (our own address changes come back through the router)
    const want = arg?.place ? "p:" + this._pinOf(arg.place) : arg?.journey ? "j:" + arg.journey : arg?.circuit ? "c:" + arg.circuit : "home";
    if (this.isOpen() && want === this._state()) return;
    if (!this.root) this._build();
    document.body.classList.add("atlas-open");
    const wasOpen = this.isOpen();
    if (!wasOpen) addEventListener("keydown", this._onKey, true);
    this.root.classList.add("open");
    this._stamp();
    if (!wasOpen || !arg) { this._home(false, true); this.fit(true); }
    if (arg?.place) this.select(arg.place);
    else if (arg?.journey) this.startJourney(arg.journey);
    else if (arg?.circuit) this.showCircuit(arg.circuit);
    else this.setHash?.("atlas");
  }
  _state() {
    return this.mode === "place" ? "p:" + this.sel : this.mode === "journey" ? "j:" + this.journey?.id : this.mode === "circuit" ? "c:" + this.circuit?.key : "home";
  }
  close() {
    if (!this.isOpen()) return;
    this.stopPlay();
    this.root.classList.remove("open");
    document.body.classList.remove("atlas-open");
    removeEventListener("keydown", this._onKey, true);
    this.onClose?.();
  }
  _key(e) {
    const tag = e.target?.tagName || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    const take = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.key === "Escape") { take(); if (this.mode !== "home") this.back(); else this.close(); }
    else if (e.key === "+" || e.key === "=") { take(); this._fly(this._zoomBy(1.6), 350); }
    else if (e.key === "-") { take(); this._fly(this._zoomBy(1 / 1.6), 350); }
    else if (this.mode === "journey" && (e.key === "ArrowRight" || e.key === "ArrowDown")) { take(); this.stopPlay(); this.goStop(this.journey.i + 1); }
    else if (this.mode === "journey" && (e.key === "ArrowLeft" || e.key === "ArrowUp")) { take(); this.stopPlay(); this.goStop(this.journey.i - 1); }
    else if (this.mode === "journey" && e.key === " ") { take(); this.playing ? this.stopPlay() : this.play(); }
    else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      take(); const d = 80; const v = this.view;
      this._fly({ ...v, tx: v.tx + (e.key === "ArrowLeft" ? d : e.key === "ArrowRight" ? -d : 0), ty: v.ty + (e.key === "ArrowUp" ? d : e.key === "ArrowDown" ? -d : 0) }, 250);
    }
  }
  back() {
    this.stopPlay();
    if (this.sel && this._prevMode && this._prevMode !== "home") { const m = this._prevMode; this._prevMode = null; this.sel = null; if (m === "journey") this._renderJourney(); else if (m === "circuit") this._renderCircuit(); this.render(); return; }
    this._home(true);
  }

  // ---------- the side panel ----------
  _clearRoute() { this.routeG.replaceChildren(); this.stopsG.replaceChildren(); this.stopEls = null; this._trav = null; this.traveler.style.display = "none"; }
  // your yātrā: places you have opened are stamped on the map
  _stamp() { for (const p of this.pins) p.el?.classList.toggle("seen", !!this.visitedFn(p.id)); }
  _seenOf(ids) { return ids.filter((i) => this.visitedFn(i)).length; }

  _home(fly, noHash) {
    this.mode = "home"; this.sel = null; this.journey = null; this.circuit = null; this._focusSet = null; this._prevMode = null;
    this._clearRoute();
    const side = this.side; side.replaceChildren();
    side.append(
      h("div", "at-kicker", "Ānanta · The Sacred Atlas"),
      h("h2", "at-title", "Bhārata, the land of the stories"),
      h("p", "at-lede", `${this.pins.length} sacred places of the cosmos at their place on the earth — the rivers, the ranges, the pilgrim circuits, and the journeys the cited texts tell across them.`),
    );
    const seen = this._seenOf(this.pins.map((p) => p.id));
    const y = h("div", "at-yatra");
    y.innerHTML = `<div class="at-y-top"><b>Your yātrā</b><span>${seen} of ${this.pins.length} places</span></div><div class="at-y-bar"><i style="width:${(seen / this.pins.length) * 100}%"></i></div><div class="at-y-sub">${seen ? "Every place you open is stamped on your map with a white ring." : "Tap any pin to receive its darśana — it is stamped on your map."}</div>`;
    side.appendChild(y);
    const nm = h("div", "at-near");
    const nb = h("button", "at-near-btn", "📍 Near me"); nb.title = "Find the sacred places closest to you — your location stays on this device";
    const nout = h("div", "at-near-out");
    nb.onclick = () => this.nearMe(nb, nout);
    nm.append(nb, nout); side.appendChild(nm);
    side.appendChild(h("div", "at-h", "Follow a life"));
    const jw = h("div", "at-chips");
    for (const j of this.journeys.slice(0, 14)) {
      const b = h("button", "at-chip at-chip-j");
      b.innerHTML = `<span>${j.n.name}</span><em>${j.count}</em>`;
      b.title = `${j.n.name}'s journey — ${j.count} places`;
      b.onclick = () => this.startJourney(j.id);
      jw.appendChild(b);
    }
    side.appendChild(jw);
    side.appendChild(h("div", "at-h", "Pilgrim circuits"));
    const cw = h("div", "at-list");
    for (const c of this.circuits) {
      const b = h("button", "at-row");
      const k = this._seenOf(c.ids);
      b.innerHTML = `<span class="at-row-name">${c.name}</span><span class="at-row-n${k === c.ids.length ? " full" : ""}">${k ? `${k}/` : ""}${c.ids.length}</span>`;
      b.onclick = () => this.showCircuit(c.key);
      cw.appendChild(b);
    }
    side.appendChild(cw);
    side.appendChild(h("div", "at-h", "Key"));
    const key = h("div", "at-key");
    for (const k of Object.keys(CAT)) { const r = h("span", "at-key-i"); r.style.setProperty("--c", CAT[k].color); r.append(h("i"), document.createTextNode(CAT[k].label)); key.appendChild(r); }
    side.appendChild(key);
    side.scrollTop = 0;
    if (fly) this.fit();
    this.render();
    if (!noHash) this.setHash?.("atlas");
  }

  _visit(id) {
    if (!id) return;
    const first = !this.visitedFn(id);
    this.onVisit?.(id);
    this._stamp();
    if (!first) return;
    for (const c of this.circuits) if (c.ids.includes(id) && c.ids.every((i) => this.visitedFn(i))) this.onCircuit?.(c);
  }

  select(id, isRiver = false) {
    if (!isRiver && !this._pinOf(id)) isRiver = (this.graph.geo.rivers || []).some((r) => r.id === id);
    if (!isRiver && !this._pinOf(id)) return;
    const pid = isRiver ? null : this._pinOf(id);
    const n = this.graph.get(isRiver ? id : (pid || id)); if (!n) return;
    this.stopPlay();
    if (this.mode !== "place") this._prevMode = this.mode;
    this.mode = "place"; this.sel = pid;
    const p = pid && this.pinById.get(pid);
    this._visit(isRiver ? id : pid);
    const side = this.side; side.replaceChildren();
    const back = h("button", "at-back", this._prevMode === "journey" ? "‹ Back to the journey" : this._prevMode === "circuit" ? "‹ Back to the circuit" : "‹ The Atlas");
    back.onclick = () => this.back();
    side.appendChild(back);
    if (n.media?.image) {
      const fig = h("figure", "at-pic");
      const im = document.createElement("img"); im.alt = n.name; im.loading = "lazy"; setThumb(im, n.media.image);
      fig.appendChild(im);
      const cr = this.ui._artCredit?.(n.media); if (cr) fig.appendChild(cr);
      side.appendChild(fig);
    } else if (this.ui._emblem) { const e = this.ui._emblem(n); e.classList.add("at-pic"); side.appendChild(e); }
    const kick = isRiver ? "River" : [CAT[p.cat].label, KIND_NOTE[p.g.kind]].filter(Boolean).join(" · ");
    side.append(h("div", "at-kicker", kick), h("h2", "at-title at-title-sm", n.name));
    if (n.epithets?.length) side.appendChild(h("div", "at-epi", this.graph.epi(n).slice(0, 2).join(" · ")));
    side.appendChild(h("p", "at-text", this.graph.about(n)));
    if (p?.g.note) side.appendChild(h("p", "at-geo-note", "📍 " + p.g.note));
    if (n.sources?.length && this.ui._citeRow) { const c = this.ui._citeRow(n.sources.slice(0, 4), n.verify); c.classList.add("at-cites"); side.appendChild(c); }
    if (p?.events.length) {
      side.appendChild(h("div", "at-h", `What happened here · ${p.events.length}`));
      const list = h("div", "at-evs");
      for (const ev of p.events) list.appendChild(this._evItem(ev));
      side.appendChild(list);
    }
    const fests = pid && this.yearFn?.ready ? this.yearFn.forPlace(pid) : [];
    if (fests.length) {
      side.appendChild(h("div", "at-h", "Festivals kept here"));
      const fr = h("div", "at-chips at-fests");
      for (const e of fests) {
        const d = Math.round((new Date(e.date).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
        const b = h("button", "at-chip", `🪔 ${e.fest.name.split(" · ")[0]} · ${d === 0 ? "today" : d === 1 ? "tomorrow" : e.date.toLocaleDateString(dateLoc(), { day: "numeric", month: "short" })}`);
        b.title = `${e.fest.name} — open the Sacred Year`;
        b.onclick = () => { this.close(); this.yearFn.open(e.fest.id); };
        fr.appendChild(b);
      }
      side.appendChild(fr);
    }
    const acts = h("div", "at-acts");
    const open = h("button", "at-cta", "Open the full card");
    open.onclick = () => { this.close(); this.onOpenBeing?.(n.id); };
    acts.appendChild(open);
    side.appendChild(acts);
    side.scrollTop = 0;
    if (p) {
      if (this.mode === "place" && this._prevMode !== "journey") this._focusSet = null;
      this._frameIds([pid], (this.home?.s || 2) * 6);
    } else this.render();
    this.setHash?.("atlas/" + (pid || id));
  }

  _evItem(ev, open = false) {
    const it = h("div", "at-ev" + (open ? " open" : ""));
    const era = this.graph.lives.eras.find((e) => e.id === ev.era);
    const head = h("button", "at-ev-h");
    head.append(h("span", "at-ev-t", ev.title), h("span", "at-ev-era", era?.name || ""));
    head.onclick = () => it.classList.toggle("open");
    const body = h("div", "at-ev-b");
    body.appendChild(h("p", null, ev.summary || ""));
    const who = h("div", "at-chips");
    for (const id of ev.who.slice(0, 6)) {
      const n = this.graph.get(id); if (!n) continue;
      const b = h("button", "at-chip", n.name);
      b.onclick = () => (this.hasJourney(id) ? this.startJourney(id) : (this.close(), this.onOpenBeing?.(id)));
      b.title = this.hasJourney(id) ? `Follow ${n.name}'s journey` : `Open ${n.name}`;
      who.appendChild(b);
    }
    body.appendChild(who);
    if (ev.sources?.length && this.ui._citeRow) body.appendChild(this.ui._citeRow(ev.sources.slice(0, 3), ev.verify));
    it.append(head, body);
    return it;
  }

  // ---------- circuits ----------
  showCircuit(key) {
    const c = this.circuits.find((x) => x.key === key); if (!c) return;
    this.stopPlay(); this.mode = "circuit"; this.circuit = c; this.sel = null; this._prevMode = null;
    this._renderCircuit();
    this._frameIds(c.ids);
    this.setHash?.("atlas/c/" + key);
  }
  _renderCircuit() {
    const c = this.circuit; this.mode = "circuit";
    this._focusSet = new Set(c.ids);
    this._clearRoute();
    if (c.loop) {
      const ps = c.ids.map((i) => this.pinById.get(i));
      const d = smoothPath(ps.map((p) => [p.x, p.y])) + "Z";
      s("path", { d, class: "at-loop" }, this.routeG);
    }
    const side = this.side; side.replaceChildren();
    const back = h("button", "at-back", "‹ The Atlas"); back.onclick = () => this._home(true);
    const ck = this._seenOf(c.ids);
    side.append(back, h("div", "at-kicker", `Circuit · ${ck ? `${ck} of ${c.ids.length} visited` : `${c.ids.length} places`}`), h("h2", "at-title at-title-sm", c.name), h("p", "at-lede", c.blurb));
    const list = h("div", "at-list");
    c.ids.map((i) => this.pinById.get(i)).sort((a, b) => a.y - b.y).forEach((p) => {
      const b = h("button", "at-row");
      b.style.setProperty("--c", CAT[p.cat].color);
      b.innerHTML = `<i class="at-row-dot"></i><span class="at-row-name">${p.n.name}</span><span class="at-row-sub">${(p.n.epithets || [])[0] || ""}</span>${this.visitedFn(p.id) ? '<span class="at-row-seen">✓</span>' : ""}`;
      b.onclick = () => this.select(p.id);
      b.onmouseenter = () => p.el.classList.add("hover"); b.onmouseleave = () => p.el.classList.remove("hover");
      list.appendChild(b);
    });
    side.appendChild(list);
    side.scrollTop = 0;
    this.render();
  }

  // ---------- journeys ----------
  startJourney(id) {
    const n = this.graph.get(id); if (!n) return;
    const evs = (this.graph.lives?.events || []).filter((e) => e.who.includes(id) && e.place).sort((a, b) => a.t - b.t);
    const stops = [];
    for (const ev of evs) {
      const pid = this._pinOf(ev.place);
      const lastS = stops[stops.length - 1];
      const key = pid || "~" + ev.place;
      if (lastS && lastS.key === key) { lastS.events.push(ev); continue; }
      stops.push({ key, pid, place: ev.place, events: [ev] });
    }
    if (!stops.some((st) => st.pid)) return;
    this.stopPlay();
    this.mode = "journey"; this.sel = null; this._prevMode = null;
    this.journey = { id, n, stops, i: -1 };
    this._renderJourney(true);
    this.setHash?.("atlas/j/" + id);
    const onMap = stops.filter((st) => st.pid).map((st) => st.pid);
    this._frameIds(onMap);
  }
  _renderJourney(fresh) {
    const J = this.journey; this.mode = "journey";
    const onMap = J.stops.filter((st) => st.pid);
    this._focusSet = new Set(onMap.map((st) => st.pid));
    this._clearRoute();
    // the route, one segment per leg, each drawn in when its leg is travelled
    J.segs = [];
    let prev = null;
    for (const st of J.stops) {
      if (!st.pid) continue;
      const p = this.pinById.get(st.pid);
      if (prev) {
        const mx = (prev.x + p.x) / 2, my = (prev.y + p.y) / 2;
        const dx = p.x - prev.x, dy = p.y - prev.y, len = Math.hypot(dx, dy) || 1;
        const bend = Math.min(len * 0.18, 40);
        const cx = mx - (dy / len) * bend, cy = my + (dx / len) * bend;
        const d = `M${prev.x} ${prev.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${p.x} ${p.y}`;
        s("path", { d, class: "at-leg-ghost" }, this.routeG);
        const path = s("path", { d, class: "at-leg", pathLength: "1" }, this.routeG);
        J.segs.push({ path, to: st });
      }
      prev = p;
    }
    // numbered stops
    this.stopEls = [];
    const seen = new Map();
    J.stops.forEach((st, i) => {
      if (!st.pid) return;
      const p = this.pinById.get(st.pid);
      const k = (seen.get(st.pid) || 0); seen.set(st.pid, k + 1);
      const g = s("g", { class: "at-stop" }, this.stopsG);
      s("circle", { r: 8 }, g);
      const t = s("text", { y: 3.5 }, g); t.textContent = i + 1;
      g.addEventListener("click", (e) => { e.stopPropagation(); this.stopPlay(); this.goStop(i); });
      this.stopEls.push({ el: g, x: p.x, y: p.y, dx: k * 17, i });
    });
    const side = this.side; side.replaceChildren();
    const back = h("button", "at-back", "‹ The Atlas"); back.onclick = () => this._home(true);
    const places = new Set(onMap.map((st) => st.pid)).size;
    side.append(back, h("div", "at-kicker", `Journey · ${places} places · ${J.stops.reduce((a, st) => a + st.events.length, 0)} moments`),
      h("h2", "at-title at-title-sm", `${J.n.name}'s journey`));
    const bar = h("div", "at-acts");
    const play = this.playBtn = h("button", "at-cta", "▶  Travel it");
    play.onclick = () => (this.playing ? this.stopPlay() : this.play());
    const card = h("button", "at-ghost", "Open card"); card.onclick = () => { this.close(); this.onOpenBeing?.(J.id); };
    bar.append(play, card);
    side.appendChild(bar);
    const list = this.stopList = h("ol", "at-stops-list");
    J.stops.forEach((st, i) => {
      const li = h("li", "at-stop-i" + (st.pid ? "" : " off"));
      const head = h("button", "at-stop-h");
      const name = st.pid ? this.pinById.get(st.pid).n.name : (this.graph.get(st.place)?.name || st.place);
      head.append(h("span", "at-stop-n", String(i + 1)), h("span", "at-stop-p", name + (st.pid ? "" : " · beyond the map")));
      head.onclick = () => { this.stopPlay(); this.goStop(i); };
      li.appendChild(head);
      const evs = h("div", "at-stop-evs");
      for (const ev of st.events) evs.appendChild(this._evItem(ev, false));
      li.appendChild(evs);
      list.appendChild(li);
    });
    side.appendChild(list);
    if (fresh) side.scrollTop = 0;
    if (J.i >= 0) this._markStop(J.i, false);
    this.render();
  }
  _markStop(i, scroll = true) {
    const J = this.journey;
    [...this.stopList.children].forEach((li, k) => { li.classList.toggle("cur", k === i); li.classList.toggle("past", k < i); if (k === i) li.querySelectorAll(".at-ev").forEach((e) => e.classList.add("open")); });
    for (const st of this.stopEls || []) st.el.classList.toggle("cur", st.i === i);
    if (scroll) this.stopList.children[i]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    // legs up to here are drawn
    const reached = J.stops[i]; let past = true;
    for (const sg of J.segs) { sg.path.classList.toggle("on", past); if (sg.to === reached) past = false; }
    if (!reached.pid) for (const sg of J.segs) sg.path.classList.toggle("on", J.stops.indexOf(sg.to) <= i);
  }
  goStop(i) {
    const J = this.journey; if (!J) return;
    i = Math.max(0, Math.min(J.stops.length - 1, i));
    const prevI = J.i; J.i = i;
    const st = J.stops[i];
    this._markStop(i);
    if (!st.pid) return;
    const seg = J.segs.find((sg) => sg.to === st);
    const p = this.pinById.get(st.pid);
    // frame where we are and where we came from, then send the traveller along the leg
    const prevPin = i > 0 ? [...J.stops.slice(0, i)].reverse().find((x) => x.pid) : null;
    this._frameIds(prevPin && prevPin.pid !== st.pid ? [prevPin.pid, st.pid] : [st.pid], (this.home?.s || 2) * 3.2);
    if (seg && prevI === i - 1) this._travel(seg.path);
    else { this._trav = [p.x, p.y]; this.traveler.style.display = ""; this.render(); }
  }
  _travel(path) {
    const L = path.getTotalLength(); const t0 = performance.now(), dur = 1400;
    this.traveler.style.display = "";
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const pt = path.getPointAtLength(L * ease(k));
      this._trav = [pt.x, pt.y]; this.render();
      if (k < 1 && this.isOpen()) this._travRaf = requestAnimationFrame(step);
    };
    cancelAnimationFrame(this._travRaf);
    this._travRaf = requestAnimationFrame(step);
  }
  play() {
    const J = this.journey; if (!J) return;
    this.playing = true; const tok = this._tok = (this._tok || 0) + 1;
    this.playBtn.textContent = "❚❚  Pause";
    const step = async () => {
      if (tok !== this._tok) return;
      const st = J.stops[J.i];
      const text = st ? st.events.map((e) => `${e.title}. ${e.summary || ""}`).join(" ") : "";
      if (text && this.voice?.enabled) await this.voice.speak(text);
      else await new Promise((r) => setTimeout(r, 2600 + Math.min(st ? st.events.length : 1, 3) * 1600));
      if (tok !== this._tok) return;
      if (J.i >= J.stops.length - 1) { this.stopPlay(); return; }
      this.goStop(J.i + 1);
      step();
    };
    if (J.i < 0 || J.i >= J.stops.length - 1) { this.goStop(0); }
    step();
  }
  stopPlay() {
    this.playing = false; this._tok = (this._tok || 0) + 1;
    this.voice?.cancel?.();
    if (this.playBtn) this.playBtn.textContent = "▶  Travel it";
  }
}
