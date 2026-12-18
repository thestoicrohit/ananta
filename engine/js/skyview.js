// =====================================================================================
// The Living Sky — Jyotiṣa-darśana. The real sky over a chosen place at a chosen moment: 2,300 true
// stars, the nine grahas, the 27 nakṣatras, the Seven Sages, Dhruva and Agastya, each tied to its
// topic on the map. Drag to look about; on a phone, hold it up and turn (motion sensors), or let the
// camera show through behind the stars. Everything is worked out on the device: location, motion
// and camera pictures never leave it. Data: data/sky.json · positions: ephem.js · air: skyair.js.
// =====================================================================================
import { grahas, frames, place, apply, vec, altaz, nextCrossing, GRAHAS } from "./ephem.js";
import { skyAt } from "./sky.js";
import { SKY_IDS } from "./skyids.js";
import { PLACES, savedPlace, KEY } from "./panchanga.js";
import { setThumb } from "./thumb.js";
import { Air } from "./skyair.js";

const RAD = Math.PI / 180, DAY = 864e5;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const wrap = (x) => ((x + 540) % 360 + 360) % 360 - 180;
const dirOf = (az, alt) => [Math.sin(az * RAD) * Math.cos(alt * RAD), Math.cos(az * RAD) * Math.cos(alt * RAD), Math.sin(alt * RAD)];
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

const LOOK = { surya: ["#ffd978", 13], chandra: ["#f4ead0", 12], mangala: ["#ff8a5c", 5], budha: ["#bfe3c0", 4], brihaspati: ["#ffe2ac", 6.5],
  shukra: ["#fffbe9", 7.5], shani: ["#e8cf95", 5], rahu: ["#8f86b8", 5], ketu: ["#a98a7a", 5] };
const WEST = { surya: ["The Sun", "सूर्य"], chandra: ["The Moon", "चंद्रमा"], mangala: ["Mars", "मंगल ग्रह"], budha: ["Mercury", "बुध ग्रह"],
  brihaspati: ["Jupiter", "बृहस्पति ग्रह"], shukra: ["Venus", "शुक्र ग्रह"], shani: ["Saturn", "शनि ग्रह"],
  rahu: ["The Moon's ascending node: a point, not a body", "चंद्र का आरोही पात, पिंड नहीं"], ketu: ["The Moon's descending node: a point, not a body", "चंद्र का अवरोही पात, पिंड नहीं"] };
const DIRS = [["N", "उत्तर", "north"], ["NE", "ईशान", "northeast"], ["E", "पूर्व", "east"], ["SE", "आग्नेय", "southeast"],
  ["S", "दक्षिण", "south"], ["SW", "नैर्ऋत्य", "southwest"], ["W", "पश्चिम", "west"], ["NW", "वायव्य", "northwest"]];

export class SkyView {
  constructor(graph, { onOpenBeing, setHash, onClose, labelOf, say, speak, isHindi } = {}) {
    Object.assign(this, { graph, onOpenBeing, setHash, onClose, labelOf, say, speak, isHindi });
    this.az = 180; this.alt = 28; this.fov = 80; this.ms = Date.now(); this.live = true; this.rate = 0;
    for (const k of ["_key", "_orient", "_frame"]) this[k] = this[k].bind(this);
  }
  has(id) { return SKY_IDS.has(id); }
  isOpen() { return !!this.root?.classList.contains("open"); }
  t(en, hi) { return this.isHindi?.() ? hi : en; }

  async _load() {
    if (this.data) return;
    const r = await fetch("../data/sky.json"); if (!r.ok) throw new Error("sky.json " + r.status);
    const d = await r.json(), s = d.stars;
    this.stars = []; this.byHr = new Map(); this.items = new Map();
    for (let i = 0; i < s.length; i += 5) {
      const bv = s[i + 4] / 100;
      const o = { hr: s[i], j: vec(s[i + 1] / 1000, s[i + 2] / 1000), mag: s[i + 3] / 100, v: [0, 0, 0], tw: ((s[i] * 7) % 63) / 10,
        col: bv < 0 ? "#b9cdff" : bv < 0.3 ? "#dbe5ff" : bv < 0.7 ? "#fff6e6" : bv < 1.2 ? "#ffe0b0" : "#ffc08a" };
      this.stars.push(o); this.byHr.set(o.hr, o);
    }
    const star = (x) => this.byHr.get(x);
    for (const f of d.figures) this.items.set(f.id, { id: f.id, kind: "nak", hr: f.hr.map(star).filter(Boolean), lines: f.lines, west: f.west, pr: 3 });
    for (const p of d.points) this.items.set(p.id, { ...p, kind: "star", hr: [star(p.hr)], pr: p.sage ? 4 : 5 });
    for (const x of d.extra) this.items.set(x.id, { ...x, kind: "star", hr: [star(x.hr)], pr: 3.5 });
    for (const g of GRAHAS) this.items.set(g, { id: g, kind: "graha", pr: g === "chandra" || g === "surya" ? 9 : g === "rahu" || g === "ketu" ? 4.5 : 8 });
    this.data = d;
  }
  name(it) {
    if (it.name) return this.t(it.name, it.nameHi);
    const n = this.graph.get(it.id);
    return !n ? it.id : this.isHindi?.() && this.labelOf ? this.labelOf(n) : n.name;
  }

  // ---- the moment ----
  _compute() {
    const p = this.place, fr = frames(this.ms, p.lat, p.lon), g = grahas(this.ms);
    for (const s of this.stars) s.v = apply(fr.star, s.j);
    for (const it of this.items.values()) {
      if (it.kind === "graha") it.v = place(fr, g, it.id);
      else if (it.hr.length === 1) it.v = it.hr[0].v;
      else it.v = unit(it.hr.reduce((a, s) => [a[0] + s.v[0], a[1] + s.v[1], a[2] + s.v[2]], [0, 0, 0]));
    }
    this.sun = this.items.get("surya").v; this.moonNow = skyAt(new Date(this.ms));
    this.gp = apply(fr.star, vec(192.859, 27.128)); this.gc = apply(fr.star, vec(266.405, -28.936)); // the galaxy's pole and heart
    this.ecl = []; for (let l = 0; l <= 360; l += 4) this.ecl.push(apply(fr.ecl, vec(l, 0)));
    this._at = this.ms; this._pl = p;
  }
  _fresh() { if (this._at !== this.ms || this._pl !== this.place) this._compute(); }
  _altAt(it) {
    const p = this.place;
    return (ms) => { const fr = frames(ms, p.lat, p.lon); return altaz(it.kind === "graha" ? place(fr, grahas(ms), it.id) : apply(fr.star, it.hr[0].j)).alt; };
  }

  // ---- the look ----
  _cam() {
    if (this.sensor && this.sensorCam) return this.sensorCam;
    const f = dirOf(this.az, this.alt), r = [Math.cos(this.az * RAD), -Math.sin(this.az * RAD), 0];
    return { f, r, u: cross(r, f) };
  }
  _project(v, cam, F) {
    const z = dot(v, cam.f); if (z < -0.55) return null;
    const k = (2 / (1 + z)) * F;
    return [this.W / 2 + dot(v, cam.r) * k, this.H / 2 - dot(v, cam.u) * k];
  }
  _size() {
    const W = this.W = this.root.clientWidth, H = this.H = this.root.clientHeight, d = this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.cv.width = W * d; this.cv.height = H * d;
    const k = this.airK = W * H > 9e5 ? 0.6 : 0.75; // the air is soft: fewer pixels do
    this.airCv.width = Math.round(W * k); this.airCv.height = Math.round(H * k); this.dirty = true;
  }
  _frame(now) {
    if (!this.isOpen()) return;
    this.raf = requestAnimationFrame(this._frame);
    const dt = Math.min(60, now - (this.last || now)); this.last = now;
    if (document.hidden) return;
    if (this.rate) {
      this.ms += this.rate * dt; this.live = false; this.dirty = true;
      if (now - (this._clockAt || 0) > 120) { this._clockAt = now; this._clock(); }
    } else if (this.live && Date.now() - this.ms > 15000) { this.ms = Date.now(); this.dirty = true; this._clock(); }
    if (this.fly) { // ease toward what was asked for
      const f = this.fly, k = Math.min(1, Math.max(0, (now - f.t0) / f.dur)), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.az = f.az + f.daz * e; this.alt = f.alt + f.dalt * e; this.fov = f.fov + f.dfov * e;
      if (k >= 1) this.fly = null; this.dirty = true;
    } else if (this.vel && !this.drag) {
      this.az += this.vel[0] * dt; this.alt = clamp(this.alt + this.vel[1] * dt, -60, 89);
      const q = Math.pow(0.994, dt); this.vel = this.vel.map((x) => x * q);
      if (Math.hypot(...this.vel) < 0.001) this.vel = null; this.dirty = true;
    }
    if (!this.dirty && (this.calm || now - (this._drawn || 0) < 66)) return; // only the twinkle is left: fifteen frames a second is plenty
    this._drawn = now; this.dirty = false;
    this._paint(now);
  }

  _paint(now = 0) {
    this._fresh();
    const { W, H, dpr } = this, c = this.cx, cam = this._cam(), F = Math.max(W, H) / 2 / (2 * Math.tan(this.fov * RAD / 4));
    if (this.air.ok) this.air.draw(this.airCv.width, this.airCv.height, F * this.airK, cam, this.sun, this.gp, this.gc, !!this.stream);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const day = clamp((this.sun[2] + 0.1) / 0.25, 0, 1), hit = this.hits = [], sel = this.sel, zoom = clamp(80 / this.fov, 0.7, 2.6);
    const at = (v) => this._project(v, cam, F), near = (p, m) => p && p[0] > -m && p[1] > -m && p[0] < W + m && p[1] < H + m;

    // the ecliptic: the road of the grahas
    c.lineWidth = 1; c.setLineDash([2, 7]); c.strokeStyle = "rgba(240,205,130,0.34)"; c.beginPath();
    for (let i = 1; i < this.ecl.length; i++) { const a = at(this.ecl[i - 1]), b = at(this.ecl[i]); if (near(a, 400) && near(b, 400)) { c.moveTo(...a); c.lineTo(...b); } }
    c.stroke(); c.setLineDash([]);

    // the stars
    const lim = 5.35 - day * 2.2;
    for (const s of this.stars) {
      if (s.mag > lim) continue;
      const p = at(s.v); if (!near(p, 5)) continue;
      const below = s.v[2] < 0, tw = this.calm ? 1 : 0.86 + 0.14 * Math.sin(now / 260 + s.tw * 3) * (s.v[2] < 0.5 ? 1 : 0.5);
      const r = clamp(0.62 + (5.2 - s.mag) * 0.46, 0.65, 3.9) * Math.sqrt(zoom), al = clamp(0.5 + (4.8 - s.mag) * 0.2, 0.36, 1) * (below ? 0.3 : 1) * (1 - 0.45 * day) * tw;
      c.fillStyle = s.col;
      if (s.mag < 2.2 && !below) for (const [w, q] of [[4.2, 0.1], [2.3, 0.22]]) { c.globalAlpha = al * q; c.beginPath(); c.arc(p[0], p[1], r * w, 0, 7); c.fill(); }
      c.globalAlpha = al; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill();
    }
    c.globalAlpha = 1;

    // the figures
    const L = this.data.lines, moonIn = this.moonNow.nakshatra, GOLD = "rgba(255,222,150,0.95)";
    const seg = (pairs, col, w) => {
      c.strokeStyle = col; c.lineWidth = w; c.beginPath();
      for (const [a, b] of pairs) {
        const x = this.byHr.get(a), y = this.byHr.get(b); if (!x || !y) continue;
        const p = at(x.v), q = at(y.v); if (near(p, 600) && near(q, 600)) { c.moveTo(...p); c.lineTo(...q); }
      }
      c.stroke();
    };
    for (const it of this.items.values()) if (it.kind === "nak") {
      const on = sel === it.id;
      seg(it.lines, on ? GOLD : it.id === moonIn ? "rgba(244,226,180,0.6)" : it.v[2] < 0 ? "rgba(140,190,200,0.12)" : "rgba(150,205,215,0.34)", on ? 1.8 : 1);
    }
    const sageSel = this.items.get(sel)?.sage || sel === "arundhati";
    seg(L.saptarishi, sageSel ? GOLD : "rgba(240,205,130,0.45)", sageSel ? 1.8 : 1.2);
    seg(L.trishanku, sel === "trishanku" ? GOLD : "rgba(240,205,130,0.35)", 1.2);

    // names: the important first, and none over another
    const boxes = [], labels = [];
    const fits = (x, y, w, hh) => { if (boxes.some((b) => x < b[2] && x + w > b[0] && y < b[3] && y + hh > b[1])) return false; boxes.push([x, y, x + w, y + hh]); return true; };
    for (const it of this.items.values()) {
      const p = at(it.v); if (!near(p, 40)) continue;
      const below = it.v[2] < -0.005, graha = it.kind === "graha"; let r = 3;
      if (graha) r = this._graha(c, it, p, cam, zoom, below);
      if (it.kind === "nak") for (const s of it.hr) { const q = at(s.v); if (q) hit.push([q[0], q[1], it, 16]); }
      hit.push([p[0], p[1], it, graha ? 30 : 22]);
      if (sel === it.id) { c.strokeStyle = "rgba(255,222,150,0.9)"; c.lineWidth = 1.5; c.beginPath(); c.arc(p[0], p[1], r + 9 + (this.calm ? 0 : Math.sin(now / 400) * 1.5), 0, 7); c.stroke(); }
      if (sel !== it.id && ((this.fov > 118 && !graha && it.pr < 5) || (it.sage && this.fov > 62) || (it.id === "arundhati" && this.fov > 24))) continue;
      labels.push([it, p, r, below]);
    }
    if (this.fov > 62 && !sageSel) { // from afar, one name for the seven
      const a = this.byHr.get(4905).v, p = at(a);
      if (near(p, 40)) { labels.push([{ id: "_seven", pr: 5.5, text: this.t("The Seven Sages", "सप्तर्षि") }, p, 8, a[2] < 0]); hit.push([p[0], p[1] + 16, this.items.get("vasishtha"), 30]); }
    }
    labels.sort((a, b) => (b[0].id === sel) - (a[0].id === sel) || b[0].pr - a[0].pr);
    c.textAlign = "center"; c.textBaseline = "top"; c.shadowColor = "rgba(0,0,0,0.9)"; c.shadowBlur = 5;
    for (const [it, p, r, below] of labels) {
      const on = it.id === sel, graha = it.kind === "graha", text = it.text || this.name(it);
      c.font = `${on || graha ? 600 : 500} ${on ? 16 : graha || it.pr >= 5 ? 14 : 12.5}px Georgia, "Noto Serif Devanagari", "Nirmala UI", serif`;
      const w = c.measureText(text).width; if (!fits(p[0] - w / 2 - 4, p[1] + r + 4, w + 8, 18) && !on) continue;
      c.globalAlpha = below ? 0.42 : 1; c.fillStyle = on ? "#ffe3a6" : graha ? "#ffeecb" : it.pr >= 4 ? "#f0d59c" : it.id === moonIn ? "#f6e3b4" : "#b8d8dc";
      c.fillText(text, p[0], p[1] + r + 6);
    }
    // the eight quarters along the horizon
    c.globalAlpha = 1; c.font = '600 13px "Segoe UI", "Nirmala UI", system-ui, sans-serif';
    DIRS.forEach(([en, hi], i) => {
      const p = at(dirOf(i * 45, 0)); if (!near(p, 0)) return;
      c.fillStyle = i === 0 ? "#ffd98e" : i % 2 ? "rgba(232,238,240,0.45)" : "rgba(232,238,240,0.8)"; c.fillText(this.t(en, hi), p[0], p[1] + 7);
    });
    c.shadowBlur = 0;
  }
  _graha(c, it, p, cam, zoom, below) {
    const [col, r0] = LOOK[it.id], r = r0 * Math.sqrt(zoom);
    c.save(); c.globalAlpha = below ? 0.35 : 1; c.translate(p[0], p[1]);
    if (it.id === "rahu" || it.id === "ketu") { c.strokeStyle = col; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.restore(); return r; }
    const g = c.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 3.4); g.addColorStop(0, col + "88"); g.addColorStop(1, col + "00");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 3.4, 0, 7); c.fill();
    if (it.id === "chandra") { // the lit side always faces the Sun
      const m = it.v, s = this.sun, k = dot(m, s), t = [s[0] - k * m[0], s[1] - k * m[1], s[2] - k * m[2]], f = Math.cos(this.moonNow.elong * RAD);
      c.rotate(Math.atan2(-dot(t, cam.u), dot(t, cam.r)));
      c.fillStyle = "#2b3038"; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); c.ellipse(0, 0, Math.abs(f) * r, r, 0, Math.PI / 2, -Math.PI / 2, f > 0); c.fill();
    } else {
      c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
      if (it.id === "shani") { c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, r * 2, r * 0.6, -0.35, 0, 7); c.stroke(); }
    }
    c.restore(); return r;
  }

  // ---- finding and telling ----
  lookAt(v, fov = Math.min(this.fov, 62)) {
    if (this.sensor) return;
    const a = altaz(v), lift = this.W < 700 ? -fov * 0.1 : 0; // the card covers the lower part of a phone
    this.vel = null;
    this.fly = { t0: performance.now(), dur: this.calm ? 1 : 1400, az: this.az, alt: this.alt, fov: this.fov, daz: wrap(a.az - this.az), dalt: clamp(a.alt + lift, -60, 88) - this.alt, dfov: fov - this.fov };
  }
  _where(v) {
    const a = altaz(v), d = DIRS[Math.round(a.az / 45) % 8], n = Math.round(a.alt);
    if (a.alt < 0) return this.t("Below the horizon now", "अभी क्षितिज के नीचे");
    return a.alt > 80 ? this.t("Almost straight overhead", "लगभग सिर के ऊपर") : this.t(`${n}° up in the ${d[2]}`, `${d[1]} में ${n}° ऊपर`);
  }
  _time(ms, day) {
    const z = typeof this.place.offset === "function" ? {} : { timeZone: "Asia/Kolkata" };
    return new Intl.DateTimeFormat(this.t(undefined, "hi-IN"), day ? { weekday: "short", day: "numeric", month: "short", year: "numeric", ...z } : { hour: "numeric", minute: "2-digit", ...z }).format(ms);
  }
  // step: { last } while the guided walk is on; quiet: the same card told again for a new hour
  select(id, { step = null, quiet = false } = {}) {
    const it = this.items.get(id); if (!it) return;
    this._fresh(); this.sel = id; this.step = step; this.dirty = true; if (!step) this.tour = null;
    this.lookAt(it.v, id === "arundhati" ? 14 : it.sage ? 46 : undefined);
    const n = this.graph.get(it.of || it.id), card = this.card; card.replaceChildren();
    const x = h("button", "lsk-cx", "✕"); x.setAttribute("aria-label", "Close this card"); x.onclick = () => this.unselect(); card.appendChild(x);
    const top = h("div", "lsk-ctop"), tt = h("div");
    if (n?.media?.image) { const im = h("img"); im.alt = ""; setThumb(im, n.media.image); top.appendChild(im); }
    tt.append(h("h3", null, this.name(it)), h("p", "lsk-west", it.kind === "graha" ? this.t(...WEST[id]) : it.west)); top.appendChild(tt); card.appendChild(top);
    const cr = nextCrossing(this._altAt(it), this.ms), tm = cr && this._time(cr.ms);
    const when = cr ? (cr.up ? this.t(`rises about ${tm}`, `उदय लगभग ${tm}`) : this.t(`sets about ${tm}`, `अस्त लगभग ${tm}`))
      : it.v[2] > 0 ? this.t("never sets from here", "यहाँ से कभी अस्त नहीं") : this.t("never rises here", "यहाँ कभी उदय नहीं");
    card.appendChild(h("p", "lsk-where", `${this._where(it.v)} · ${when}`));
    let note = this.t(it.note, it.noteHi) || "", cite = it.cite;
    if (it.sage) {
      note = this.t("One of the Seven Sages who turn about Dhruva. From the east the line runs Marīci, Vasiṣṭha, Aṅgiras, Atri, Pulastya, Pulaha, Kratu.",
        "ध्रुव की परिक्रमा करते सप्तर्षियों में एक। पूर्व से क्रम: मरीचि, वसिष्ठ, अंगिरा, अत्रि, पुलस्त्य, पुलह, क्रतु।");
      cite = "Bṛhat Saṁhitā 13";
    }
    if (!note && n) { const a = this.graph.about(n) || ""; note = (a.match(/^.{40,260}?[.।](?=\s|$)/s) || [a.slice(0, 220)])[0]; }
    if (id === this.moonNow.nakshatra) note = this.t("The Moon is in this mansion at this hour. ", "इस समय चंद्रमा इसी नक्षत्र में हैं। ") + note;
    card.appendChild(h("p", "lsk-note", note)); if (cite) card.appendChild(h("p", "lsk-cite", cite));
    const acts = h("div", "lsk-acts");
    if (step) acts.appendChild(this._btn(step.last ? this.t("Finish", "समाप्त") : this.t("Next ›", "आगे ›"), () => this._tourStep(), null, "gal-cta"));
    if (n) acts.appendChild(this._btn(this.t("Open the story", "पूरी कथा"), () => { this.close(); this.onOpenBeing?.(n.id); }, null, step ? "lsk-btn" : "gal-cta"));
    if (id === "vasishtha") acts.appendChild(this._btn(this.t("Find Arundhatī", "अरुंधती देखें"), () => this.select("arundhati")));
    card.appendChild(acts); card.classList.add("on"); this.root.classList.add("carded");
    this.setHash?.(SKY_IDS.has(id) ? "sky/" + id : "sky"); if (!quiet) this.speak?.(note);
  }
  unselect() {
    this.sel = null; this.tour = null; this.step = null; this.dirty = true;
    this.card.classList.remove("on"); this.root.classList.remove("carded"); this.setHash?.("sky");
  }
  // a short walk round whatever is really up there
  startTour() {
    if (this.sensor) this._sensorOff();
    this._fresh();
    const want = ["chandra", this.moonNow.nakshatra, "shukra", "brihaspati", "shani", "mangala", "vasishtha", "dhruva", "agastya", "mrigavyadha", "rohini", "krittika", "svati", "trishanku"];
    const list = [...new Set(want)].filter((id) => this.items.get(id)?.v[2] > 0.08).slice(0, 8);
    if (!list.length) { this.say?.(this.t("Nothing named is up right now", "अभी कुछ नहीं दिख रहा")); return; }
    this.rate = 0; this._play(); this.tour = list; this._tourStep();
  }
  _tourStep() {
    const t = this.tour; if (!t?.length) { this.unselect(); return; }
    const id = t.shift(); this.select(id, { step: { last: !t.length } });
  }

  // ---- the controls ----
  _btn(text, fn, title, cls = "lsk-btn") { const b = h("button", cls, text); if (title) b.title = title; b.onclick = fn; return b; }
  _build() {
    const root = this.root = h("div", "lsk"); root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "The Living Sky");
    this.video = h("video", "lsk-video"); this.video.muted = true; this.video.playsInline = true; this.video.setAttribute("aria-hidden", "true");
    this.airCv = h("canvas", "lsk-air"); this.cv = h("canvas", "lsk-cv"); this.cv.setAttribute("role", "img");
    this.cv.setAttribute("aria-label", "The sky. Drag to look around, or use the buttons below to find a star or planet.");
    this.cx = this.cv.getContext("2d"); this.air = new Air(this.airCv);
    const head = h("header", "lsk-head"), tt = h("div", "lsk-tt"); this.titleEl = h("h2", "gal-title"); this.clockEl = h("p", "lsk-clock"); tt.append(this.titleEl, this.clockEl);
    const x = h("button", "gal-x", "✕"); x.setAttribute("aria-label", "Close the sky (Esc)"); x.onclick = () => this.close(); head.append(tt, x);
    this.card = h("section", "lsk-card"); this.card.setAttribute("aria-live", "polite");
    this.foot = h("footer", "lsk-foot");
    root.append(this.video, this.airCv, this.cv, head, this.card, this.foot); document.body.appendChild(root);
    this._look(); this._foot();
    new ResizeObserver(() => { if (this.isOpen()) this._size(); }).observe(root);
  }
  _foot() {
    const f = this.foot, T = this.t.bind(this); f.replaceChildren(); this.titleEl.textContent = T("The Living Sky", "सजीव आकाश");
    const chips = h("div", "lsk-chips"), touch = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 1;
    chips.appendChild(this._btn(T("✧ Show me around", "✧ आकाश दिखाइए"), () => this.startTour(), null, "lsk-btn gold"));
    if (window.DeviceOrientationEvent && touch) chips.appendChild(this.sensorBtn = this._btn(T("🧭 Hold up my phone", "🧭 फ़ोन ऊपर उठाएँ"), () => (this.sensor ? this._sensorOff() : this._sensorOn()), "The sky follows your phone as you turn"));
    if (navigator.mediaDevices?.getUserMedia && touch) chips.appendChild(this.camBtn = this._btn(T("📷 Camera", "📷 कैमरा"), () => { if (this.stream) { this._camOff(); return; } if (!this.sensor) this._sensorOn(); this._camOn(); } /* both leaves are asked within the tap itself, as iPhones require */, "Show the real view behind the stars. The picture never leaves your phone"));
    for (const id of ["chandra", "vasishtha", "dhruva", "shukra", "brihaspati", "shani", "mangala", "budha", "surya", "krittika", "rohini", "svati", "agastya", "mrigavyadha", "trishanku"])
      chips.appendChild(this._btn(id === "vasishtha" ? T("The Seven Sages", "सप्तर्षि") : this.name(this.items.get(id)), () => { if (this.sensor) this._sensorOff(); this.select(id); }));
    const row = h("div", "lsk-time");
    this.playBtn = this._btn("▶", () => { this.rate = this.rate ? 0 : 1800; this._play(); }, T("Watch the sky turn: half an hour every second", "आकाश को घूमते देखें")); this._play();
    const day = (n, text, label) => { const b = this._btn(text, () => { this.live = false; this.ms += n * DAY; this._moved(); }, label); b.setAttribute("aria-label", label); return b; };
    const sl = this.slider = h("input"); sl.type = "range"; sl.min = 0; sl.max = 1439; sl.step = 1; sl.setAttribute("aria-label", T("Time of day", "दिन का समय"));
    sl.oninput = () => { this.live = false; this.rate = 0; this._play(); this.ms += (+sl.value - this._minute()) * 6e4; this._moved(); };
    this.nowBtn = this._btn(T("Now", "अभी"), () => { this.live = true; this.rate = 0; this._play(); this.ms = Date.now(); this._moved(); });
    const eve = this._btn(T("Tonight", "आज रात"), () => { // nine in the evening there, today
      this.live = false; this.rate = 0; this._play(); this.ms = Date.now(); this.ms += (21 * 60 - this._minute()) * 6e4; this._moved();
      if (!this.sel) { const a = ["chandra", "brihaspati", "shukra", "shani", "mangala"].map((k) => this.items.get(k)); this._fresh(); const up = a.find((i) => i.v[2] > 0.1); if (up) this.lookAt(up.v, this.fov); }
    });
    const sel = this.placeSel = h("select", "lsk-place"); sel.setAttribute("aria-label", T("The sky over which place?", "किस स्थान का आकाश?"));
    for (const p of [...PLACES, { id: "me", name: T("📍 Where I am", "📍 जहाँ मैं हूँ") }]) { const o = h("option", null, p.name); o.value = p.id; sel.appendChild(o); }
    sel.value = this.place.id; sel.onchange = () => this._pick(sel.value);
    row.append(this.playBtn, day(-1, "‹", T("A day earlier", "एक दिन पहले")), sl, day(1, "›", T("A day later", "एक दिन बाद")), this.nowBtn, eve, sel);
    f.append(chips, row); this._clock();
  }
  _play() {
    if (!this.playBtn) return;
    this.playBtn.textContent = this.rate ? "❚❚" : "▶"; this.playBtn.setAttribute("aria-label", this.rate ? "Pause the sky" : "Watch the sky turn"); this.playBtn.classList.toggle("on", !!this.rate);
  }
  _minute() { const o = this.place.offset, off = typeof o === "function" ? o(new Date(this.ms)) : o; return Math.floor((((this.ms / 6e4 + off) % 1440) + 1440) % 1440); }
  _moved() {
    this.dirty = true; this._clock();
    clearTimeout(this._re); if (this.sel) this._re = setTimeout(() => { if (this.sel && this.isOpen()) this.select(this.sel, { step: this.step, quiet: true }); }, 350);
  }
  _clock() {
    if (!this.clockEl) return;
    const s = skyAt(new Date(this.ms)), p = this.place, nk = this.graph.get(s.nakshatra), up = altaz(place(frames(this.ms, p.lat, p.lon), grahas(this.ms), "surya")).alt > -0.8;
    this.clockEl.textContent = `${p.id === "me" ? this.t("Where you are", "जहाँ आप हैं") : p.name} · ${this._time(this.ms, true)} · ${this._time(this.ms)}${this.live ? this.t(" · now", " · अभी") : ""}`;
    this.clockEl.appendChild(h("i", null, up ? this.t("The Sun is up. These stars are there, behind the blue.", "सूर्य उदित हैं। तारे नीले आकाश के पीछे हैं।")
      : this.t(`${s.paksha} ${s.tithi} · the Moon is in ${nk?.name}`, `चंद्रमा ${nk ? this.labelOf?.(nk) : ""} में`)));
    if (this.slider && document.activeElement !== this.slider) this.slider.value = this._minute();
    this.nowBtn?.classList.toggle("on", this.live);
  }
  _pick(id) {
    const set = (p, save) => { this.place = p; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} this.placeSel.value = p.id; this._moved(); };
    if (id !== "me") { set(PLACES.find((p) => p.id === id) || PLACES[0], { id }); return; }
    const fail = () => { this.placeSel.value = this.place.id; this.say?.(this.t("Your location wasn't shared. Choose a place from the list", "स्थान नहीं मिला। सूची से चुनें")); };
    if (!navigator.geolocation) { fail(); return; }
    navigator.geolocation.getCurrentPosition((r) => { // rounded to about 10 km: plenty for the sky
      const lat = Math.round(r.coords.latitude * 10) / 10, lon = Math.round(r.coords.longitude * 10) / 10;
      set({ id: "me", lat, lon, offset: (d) => -d.getTimezoneOffset() }, { id: "me", lat, lon });
    }, fail, { maximumAge: 36e5, timeout: 12000 });
  }

  // ---- the phone as a window ----
  async _sensorOn() {
    try { const D = window.DeviceOrientationEvent; if (D.requestPermission && (await D.requestPermission()) !== "granted") throw 0; }
    catch { this.say?.(this.t("Motion access wasn't given. You can still drag the sky", "अनुमति नहीं मिली। आकाश को उँगली से घुमाएँ")); return; }
    this.sensor = true; this.sensorCam = null; this._head = null; this._abs = false; this.fly = null; this.sensorBtn?.classList.add("on");
    window.addEventListener("deviceorientationabsolute", this._orient); window.addEventListener("deviceorientation", this._orient);
    this.say?.(this.t("Hold your phone up and turn slowly", "फ़ोन ऊपर उठाकर धीरे-धीरे घूमें"));
    setTimeout(() => { if (this.sensor && !this.sensorCam) { this._sensorOff(); this.say?.(this.t("This device has no compass to follow", "इस उपकरण में दिशासूचक नहीं मिला")); } }, 2500);
  }
  _sensorOff() {
    this.sensor = false; window.removeEventListener("deviceorientationabsolute", this._orient); window.removeEventListener("deviceorientation", this._orient); this.sensorBtn?.classList.remove("on");
    if (this.sensorCam) { const a = altaz(this.sensorCam.f); this.az = a.az; this.alt = clamp(a.alt, -60, 89); }
    this.sensorCam = null; this.dirty = true;
  }
  _orient(e) {
    if (e.alpha == null) return;
    const abs = e.type === "deviceorientationabsolute" || e.absolute, compass = e.webkitCompassHeading;
    if (abs) this._abs = true; else if (this._abs || compass == null) return; // without a north, the stars would be in the wrong place
    let al = e.alpha;
    if (!abs) { // iPhone: alpha starts anywhere; the compass says where north is
      const off = 360 - compass - e.alpha; this._head = this._head == null ? off : this._head + wrap(off - this._head) * 0.04; al += this._head;
    }
    const a = al * RAD, b = (e.beta || 0) * RAD, g = (e.gamma || 0) * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
    // the phone's axes in (east, north, up): X to the right of the screen, Y to its top, Z out of it
    const X = [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg], Y = [-sa * cb, ca * cb, sb], Z = [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg];
    const o = (screen.orientation?.angle ?? window.orientation ?? 0) * RAD, co = Math.cos(o), so = Math.sin(o), old = this.sensorCam, k = old ? 0.22 : 1;
    const ease = (v, w) => v.map((q, i) => (old ? w[i] * (1 - k) : 0) + q * k);
    const f = unit(ease(Z.map((v) => -v), old?.f)), r1 = ease(X.map((v, i) => v * co - Y[i] * so), old?.r), d = dot(r1, f), r = unit(r1.map((v, i) => v - d * f[i]));
    this.sensorCam = { f, r, u: cross(r, f) }; this.dirty = true;
  }
  async _camOn() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      if (!this.isOpen()) { s.getTracks().forEach((t) => t.stop()); return; }
      this.stream = s; this.video.srcObject = s; await this.video.play();
      this.root.classList.add("cam"); this.camBtn?.classList.add("on"); this.dirty = true;
    } catch { this._camOff(); this.say?.(this.t("The camera couldn't be opened. The sky works without it", "कैमरा नहीं खुला। आकाश इसके बिना भी चलेगा")); }
  }
  _camOff() {
    this.stream?.getTracks().forEach((t) => t.stop()); this.stream = null; this.video.srcObject = null;
    this.root.classList.remove("cam"); this.camBtn?.classList.remove("on"); this.dirty = true;
  }

  _look() {
    const cv = this.cv, pts = new Map(); let moved = 0, gap = 0, lastT = 0;
    const apart = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    cv.addEventListener("pointerdown", (e) => {
      try { cv.setPointerCapture(e.pointerId); } catch {}
      pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0;
      this.drag = true; this.vel = null; this.fly = null; lastT = e.timeStamp; if (pts.size === 2) gap = apart();
    });
    cv.addEventListener("pointermove", (e) => {
      const p = pts.get(e.pointerId);
      if (!p) { cv.style.cursor = this._hit(e) ? "pointer" : "grab"; return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) { const g = apart(); if (gap && g) this.fov = clamp(this.fov * gap / g, 12, 125); gap = g; this.dirty = true; moved = 99; return; }
      if (this.sensor) { if (moved > 60) this._sensorOff(); return; } // a real drag takes the sky back from the sensors
      const k = this.fov / Math.max(this.W, this.H), az = -dx * k / Math.max(0.25, Math.cos(this.alt * RAD)), al = dy * k, dt = Math.max(8, e.timeStamp - lastT); lastT = e.timeStamp;
      this.az += az; this.alt = clamp(this.alt + al, -60, 89); this.vel = [az / dt, al / dt]; this.dirty = true;
    });
    const up = (e) => {
      if (!pts.delete(e.pointerId)) return; gap = 0; if (pts.size) return;
      this.drag = false; if (e.timeStamp - lastT > 80 || this.calm) this.vel = null;
      if (moved < 8 && e.type === "pointerup") { const it = this._hit(e); if (it) this.select(it.id); else if (this.sel) this.unselect(); }
    };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", (e) => { e.preventDefault(); this.fly = null; this.fov = clamp(this.fov * Math.exp(e.deltaY * 0.0012), 12, 125); this.dirty = true; }, { passive: false });
  }
  _hit(e) {
    const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 1e9;
    for (const [a, b, it, rad] of this.hits || []) { const d = Math.hypot(a - x, b - y); if (d < rad && d - it.pr * 2 < bd) { bd = d - it.pr * 2; best = it; } }
    return best;
  }

  async open(id) {
    if (this._opening) return; this._opening = true;
    try { await this._load(); } catch { this.say?.("The sky could not be loaded. Check your connection and try again"); return; } finally { this._opening = false; }
    const was = this.isOpen();
    if (!was) {
      this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.place = savedPlace(); this.ms = Date.now(); this.live = true; this.rate = 0;
      if (!this.root) this._build(); else this._foot();
      this.prevFocus = document.activeElement; document.body.classList.add("gal-open", "sky-open"); this.root.classList.add("open"); this._size(); this._compute();
      window.addEventListener("keydown", this._key, true); this.last = 0; cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this._frame);
      this.foot.querySelector("button")?.focus({ preventScroll: true });
      // begin facing the Moon if she is up, else the brightest wanderer, else the south
      this.sel = null; this.card.classList.remove("on"); this.root.classList.remove("carded"); this.fov = this.W < 700 ? 88 : 96;
      const a = ["chandra", "shukra", "brihaspati", "shani"].map((k) => this.items.get(k)).find((i) => i.v[2] > 0.1), p = a && altaz(a.v);
      this.az = p ? p.az : 180; this.alt = p ? clamp(p.alt - 8, 24, 60) : 30;
    }
    if (id && this.items.has(id)) this.select(id); else if (!was) this.setHash?.("sky");
  }
  close() {
    if (!this.isOpen()) return;
    this._sensorOff(); this._camOff(); this.rate = 0; clearTimeout(this._re); cancelAnimationFrame(this.raf);
    this.root.classList.remove("open"); document.body.classList.remove("gal-open", "sky-open");
    window.removeEventListener("keydown", this._key, true); this.prevFocus?.focus?.({ preventScroll: true }); this.onClose?.();
  }
  _key(e) {
    if (!this.isOpen()) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); this.sel ? this.unselect() : this.close(); return; }
    if (e.ctrlKey || e.metaKey) return;
    const field = /^(INPUT|SELECT)$/.test(e.target?.tagName || ""), m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!field && m) { e.preventDefault(); this.fly = null; this.az += m[0] * this.fov / 12; this.alt = clamp(this.alt + m[1] * this.fov / 14, -60, 89); this.dirty = true; }
    else if (!field && /^[+=-]$/.test(e.key)) { this.fov = clamp(this.fov * (e.key === "-" ? 1.2 : 1 / 1.2), 12, 125); this.dirty = true; }
    e.stopImmediatePropagation(); // the map's keys rest while the sky is open
  }
}
