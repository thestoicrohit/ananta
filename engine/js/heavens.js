// heavens.js — the true stars behind the universes, and the Book of Stars that opens them.
// All 88 constellations, every star the eye can see, the Messier objects, the numbered comets where their orbits put
// them today, and the year's meteor showers. The sky is one seamless square that repeats for ever (skymap.js). Far out
// only the great figures show; each step closer brings fainter stars, then nebulae, then comets. Data: data/heavens.json.
import { toMap, copy, nearest, K, orbitAt, period, turned, radec } from "./skymap.js";
import { grahas, helio } from "./ephem.js";
import { flightPath, easeFlight } from "./look.js";

const TAU = Math.PI * 2, RAD = Math.PI / 180, SIDE = 2 * K;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const mjdOf = (ms) => ms / 864e5 + 40587, msOf = (mjd) => (mjd - 40587) * 864e5;
const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const slug = (n) => plain(n.replace(/\s*\(.*\)/, "")).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// the great figures, seen from the widest view
const GREAT = new Set("ori uma sco leo cyg cas tau gem vir sgr cru cen cma peg and aql lyr per aur boo her dra car ari".split(" "));
const ZODIAC = "ari tau gem cnc leo vir lib sco sgr cap aqr psc".split(" ");
const GROUPS = [["N", "Round the north pole", "उत्तरी ध्रुव के चारों ओर"], ["P", "Northern spring", "उत्तरी वसंत"], ["S", "Northern summer", "उत्तरी ग्रीष्म"], ["A", "Northern autumn", "उत्तरी शरद"], ["W", "Northern winter", "उत्तरी शीत"], ["F", "The southern sky", "दक्षिणी आकाश"]];
const BY = { P: ["one of Ptolemy's 48, from the 2nd century", "टॉलेमी के 48 में से एक, दूसरी शताब्दी"], K: ["charted by the Dutch navigators Keyser and de Houtman in the 1590s", "1590 के दशक में डच नाविक कीज़र और डे हाउटमान द्वारा अंकित"], C: ["introduced by Petrus Plancius around 1600", "लगभग 1600 में पेट्रस प्लान्सियस द्वारा जोड़ा गया"],
  H: ["named by Johannes Hevelius, 1687", "योहानेस हेवेलियस का दिया नाम, 1687"], L: ["named by Lacaille from the Cape, in the 1750s", "1750 के दशक में केप से लाकाय का दिया नाम"], V: ["made a constellation in the 16th century", "16वीं शताब्दी में तारामंडल बना"], S: ["named by European sailors about 1500", "लगभग 1500 में यूरोपीय नाविकों का दिया नाम"] };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_HI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
const TYPES = { Gx: ["Galaxy", "आकाशगंगा", "#c9b8ff"], OC: ["Open star cluster", "खुला तारागुच्छ", "#a9d4ff"], Gb: ["Globular star cluster", "गोलाकार तारागुच्छ", "#ffe0a6"], Nb: ["Nebula", "नीहारिका", "#ff9fb4"], Pl: ["Planetary nebula", "ग्रहीय नीहारिका", "#8fe6d6"], "C+N": ["Cluster and nebula", "गुच्छ और नीहारिका", "#ffb0c4"], SNR: ["Wreck of a supernova", "सुपरनोवा के अवशेष", "#ffb27a"], BH: ["Black hole", "कृष्ण विवर", "#ffcf8a"], "D*": ["Double star", "युग्म तारा", "#ffffff"], Ast: ["Group of stars", "तारों का समूह", "#dfe8ff"], Kt: ["Nebulous knot", "नीहारिका-गाँठ", "#ff9fb4"] };
const PLANETS = { surya: ["Sun", "सूर्य", "#ffe08a", 9], chandra: ["Moon", "चंद्र", "#f4f1e6", 7.5], budha: ["Mercury · Budha", "बुध", "#d9cdb8", 3.4], shukra: ["Venus · Śukra", "शुक्र", "#fff6d8", 5], mangala: ["Mars · Maṅgala", "मंगल", "#ff9a6b", 4.2], brihaspati: ["Jupiter · Bṛhaspati", "बृहस्पति", "#ffe3b4", 4.8], shani: ["Saturn · Śani", "शनि", "#f0d9a0", 4.2] };
const COLS = ["#bcd0ff", "#e2eaff", "#fff8ea", "#ffe2b4", "#ffc592"];
const colour = (bv) => (bv < 0 ? 0 : bv < 0.3 ? 1 : bv < 0.7 ? 2 : bv < 1.2 ? 3 : 4);

// ---------- the sky itself ----------
export class Firmament {
  constructor() { this.items = new Map(); this.hits = []; this.meteors = []; this.born = 0; this.found = new Set(); try { this.found = new Set(JSON.parse(localStorage.getItem("ananta.stars") || "[]")); } catch {} }
  t(en, hi) { return this.isHindi?.() ? hi : en; }
  load() {
    return (this._loading ||= (async () => {
      const [a, b] = await Promise.all(["sky", "heavens"].map((f) => fetch(`../data/${f}.json`).then((r) => { if (!r.ok) throw new Error(f + " " + r.status); return r.json(); })));
      this._build(a, b); this.data = b; this.born = performance.now();
    })().catch((e) => { this._loading = null; throw e; }));
  }
  _build(a, b) {
    const raw = [...a.stars, ...b.stars], n = raw.length / 5, list = [], hr = new Map();
    for (let i = 0; i < n; i++) { const [id, ra, dec, m, bv] = raw.slice(i * 5, i * 5 + 5), [x, y] = toMap(ra / 1000, dec / 1000); list.push({ hr: id, x, y, m: m / 100, c: colour(bv / 100), ra: ra / 1000, dec: dec / 1000 }); }
    list.sort((p, q) => p.m - q.m); this.stars = list; for (const s of list) hr.set(s.hr, s);
    const put = (o) => { this.items.set(o.id, o); return o; };
    const figure = (o) => { // each figure in one piece, even where the squares join
      const at = new Map(); let first = null;
      o.paths = o.fig.map((p) => p.map((k) => { const s = hr.get(k); if (!at.has(k)) { let near = null; if (first) { near = [...at.values()].reduce((b2, q) => { const c = nearest(s.x, s.y, q[0], q[1]), d = Math.hypot(c[0] - q[0], c[1] - q[1]); return !b2 || d < b2[2] ? [...c, d] : b2; }, null); } at.set(k, near ? [near[0], near[1]] : [s.x, s.y]); first = true; } return at.get(k); }));
      const pts = [...at.values()], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); o.x = (Math.min(...xs) + Math.max(...xs)) / 2; o.y = (Math.min(...ys) + Math.max(...ys)) / 2; o.r = Math.max(0.02, ...pts.map((p) => Math.hypot(p[0] - o.x, p[1] - o.y))); return o;
    };
    this.cons = b.cons.map((c) => put(figure({ ...c, kind: "con", great: GREAT.has(c.id) })));
    this.asts = b.asterisms.map((c) => put(figure({ ...c, kind: "ast" })));
    for (const [k, [name, hi]] of Object.entries(b.names)) { const s = hr.get(+k); s.name = name; s.hi = hi; s.kind = "star"; s.id = "hr" + k; put(s); }
    for (const c of this.cons) { const s = hr.get(c.top); if (s) c.topStar = s; }
    this.deep = b.deep.map((d) => { const [x, y] = toMap(d.ra, d.dec); return put({ ...d, kind: "deep", x, y, title: d.name || d.no, famous: !!(d.name && d.en) || d.id === "m45" }); });
    this.showers = b.showers.map((s) => { const [x, y] = toMap(s.ra, s.dec); return put({ ...s, kind: "shower", x, y }); });
    this.comets = b.comets.map((c) => put({ id: slug(c[0]), kind: "comet", name: c[0], el: c, told: b.told[c[0]], lost: /^\d+D\//.test(c[0]), rock: /^(3200|196256) /.test(c[0]) }));
    this.planets = Object.entries(PLANETS).map(([id, p]) => put({ id, kind: "graha", name: p[0], hi: p[1], col: p[2], size: p[3] }));
    // the Milky Way: soft light strung along the plane of our galaxy, thickest toward its heart
    this.milk = []; const P = [192.859 * RAD, 27.128 * RAD];
    for (let l = 0; l < 360; l += 5) for (const off of l % 10 ? [0] : [-5, 5]) {
      const b0 = off * RAD, L = (122.932 - l) * RAD, sd = Math.sin(P[1]) * Math.sin(b0) + Math.cos(P[1]) * Math.cos(b0) * Math.cos(L), d = Math.asin(sd), ra = P[0] + Math.atan2(Math.cos(b0) * Math.sin(L), Math.cos(P[1]) * Math.sin(b0) - Math.sin(P[1]) * Math.cos(b0) * Math.cos(L));
      const [x, y] = toMap(((ra / RAD) + 360) % 360, d / RAD), heart = Math.exp(-((((l + 180) % 360) - 180) ** 2) / 2600); this.milk.push([x, y, 0.1 + 0.07 * heart, 0.35 + 0.65 * heart]);
    }
    this.moveBodies(Date.now());
  }
  moveBodies(ms) { // the wanderers: planets, comets
    this.ms = ms; const T = (mjdOf(ms) - 51544.5) / 36525, prec = 1.396971 * T, g = grahas(ms), mjd = mjdOf(ms), E = helio("earth", T);
    for (const p of this.planets) { const L = (g[p.id].lon - prec) * RAD, B = (g[p.id].lat || 0) * RAD, [ra, dec] = radec(Math.cos(B) * Math.cos(L), Math.cos(B) * Math.sin(L), Math.sin(B)); [p.x, p.y] = toMap(ra, dec); p.ra = ra; p.dec = dec; }
    const sun = this.planets[0];
    for (const c of this.comets) {
      if (c.lost) continue; const p = orbitAt(c.el, mjd), q = radec(p[0] - E[0], p[1] - E[1], p[2] - E[2]); c.sunDist = Math.hypot(...p); c.dist = q[2]; c.ra = q[0]; c.dec = q[1]; [c.x, c.y] = toMap(q[0], q[1]);
      const s = nearest(sun.x, sun.y, c.x, c.y); c.away = Math.atan2(c.y - s[1], c.x - s[0]); // tails point away from the Sun
    }
    for (const s of this.showers) Object.assign(s, this.peak(s, ms));
  }
  // when the Sun next reaches the shower's place on its road
  peak(s, ms) {
    const sun = (x) => grahas(x).surya.lon - 1.396971 * ((mjdOf(x) - 51544.5) / 36525), turn = (a) => ((a % 360) + 360) % 360;
    const back = turn(sun(ms) - s.lam); let at = ms + (back < 2 ? -back : turn(s.lam - sun(ms))) * 1.01456 * 864e5; // a peak of the last two days still counts as now
    for (let i = 0; i < 4; i++) at += (((s.lam - sun(at) + 540) % 360) - 180) * 1.01456 * 864e5;
    const day = (x) => { const d = new Date(x); return `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }, d = day(ms), on = s.from <= s.to ? d >= s.from && d <= s.to : d >= s.from || d <= s.to;
    const g = grahas(at), moon = (1 - Math.cos((g.chandra.lon - g.surya.lon) * RAD)) / 2; return { at, on, moon };
  }
  label(o) { return this.t(o.kind === "con" ? o.name : o.kind === "deep" ? o.title : o.name, o.hi || o.title || o.name); }
  mark(id) { if (this.found.has(id)) return false; this.found.add(id); try { localStorage.setItem("ananta.stars", JSON.stringify([...this.found])); } catch {} return true; }

  base(W, H) { return clamp(Math.max(W, H) * 0.72, 460, 1150); } // pixels for one unit of the map, in the widest ordinary view
  _sprite(col) {
    const m = (this._spr ||= new Map()); if (m.has(col)) return m.get(col);
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), n = parseInt(col.slice(1), 16), q = [n >> 16, (n >> 8) & 255, n & 255].join(","), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.1, `rgba(${q},0.95)`); g.addColorStop(0.24, `rgba(${q},0.3)`); g.addColorStop(1, `rgba(${q},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); m.set(col, c); return c;
  }
  _cloud() {
    if (this._cl) return this._cl; const c = this._cl = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(190,200,235,0.5)"); g.addColorStop(0.45, "rgba(170,180,225,0.17)"); g.addColorStop(1, "rgba(150,165,220,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
  }

  /** Paint the sky. v: { x, y, s } — the centre of the view on the map, and pixels to a unit. o.map: behind the universes. */
  draw(ctx, W, H, v, o = {}) {
    const { map = false, sel = null, quiz = null, time = 0, calm = false, dim = 1 } = o, s = v.s, lv = Math.log(s / this.base(W, H)) / Math.log(6.6), hx = W / 2, hy = H / 2;
    const A = dim * clamp((performance.now() - this.born) / 1400, 0, 1), hits = this.hits = [], boxes = [], hindi = this.isHindi?.(), names = [];
    const tiles = []; { const i0 = Math.round((v.x - hx / s) / SIDE), i1 = Math.round((v.x + hx / s) / SIDE), j0 = Math.round((v.y - hy / s) / SIDE), j1 = Math.round((v.y + hy / s) / SIDE); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const f = (i + j) & 1 ? -1 : 1; tiles.push([f * s, (SIDE * i - v.x) * s + hx, (SIDE * j - v.y) * s + hy]); } }
    const each = (x, y, pad, fn) => { for (const [k, ox, oy] of tiles) { const X = ox + x * k, Y = oy + y * k; if (X > -pad && X < W + pad && Y > -pad && Y < H + pad) fn(X, Y, k); } };
    // a figure may reach past its own square, so its neighbours are looked at as well
    const wide = []; { const R = 0.5, i0 = Math.round((v.x - hx / s - R) / SIDE), i1 = Math.round((v.x + hx / s + R) / SIDE), j0 = Math.round((v.y - hy / s - R) / SIDE), j1 = Math.round((v.y + hy / s + R) / SIDE); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const f = (i + j) & 1 ? -1 : 1; wide.push([f * s, (SIDE * i - v.x) * s + hx, (SIDE * j - v.y) * s + hy]); } }
    const figs = (o2, fn) => { for (const [k, ox, oy] of wide) { const X = ox + o2.x * k, Y = oy + o2.y * k, r = o2.r * s + 20; if (X > -r && X < W + r && Y > -r && Y < H + r) fn(X, Y, (p) => [ox + p[0] * k, oy + p[1] * k]); } };
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";

    const milk = (map ? 0.11 : 0.22) * clamp(1.5 - lv, 0, 1) * clamp(1.15 + lv, 0.45, 1) * A;
    if (milk > 0.01) { const c = this._cloud(); ctx.globalCompositeOperation = "lighter"; for (const [x, y, r, a] of this.milk) { const R = r * s * 1.5; each(x, y, R, (X, Y) => { ctx.globalAlpha = a * milk; ctx.drawImage(c, X - R, Y - R, R * 2, R * 2); }); } ctx.globalCompositeOperation = "source-over"; }

    // ---- figures ----
    const line = (o2, a, col, w) => figs(o2, (X, Y, at) => { ctx.globalAlpha = a * A; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (const p of o2.paths) p.forEach((q, i) => { const [x, y] = at(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); });
    const rest = map ? clamp((lv - 0.06) / 0.16, 0, 1) : clamp((lv + 0.5) / 0.25, 0, 1);
    if (!quiz) for (const c of this.cons) {
      const on = sel === c, a = (c.great ? 1 : rest) * (map ? 0.2 - 0.06 * clamp(lv * 2, 0, 1) : sel?.paths && !on ? 0.15 : 0.32); if (a < 0.02) continue;
      line(c, on ? 0.95 : a, on ? "#ffd98a" : this.found.has(c.id) && !map ? "#b9d6ee" : "#8fb4d8", on ? 1.8 : 1);
      const size = c.r * s; if (!on && size < 26) continue;
      figs(c, (X, Y) => names.push([X, Y, this.label(c), on ? 17 : clamp(10 + size / 60, 10.5, map ? 13 : 16), on ? "#ffe7b5" : map ? "#9fb9d2" : "#b9d0e6", (on ? 1 : (c.great ? 1 : rest) * (map ? 0.42 - 0.08 * clamp(lv * 2, 0, 1) : 0.75)), c, on ? 9 : c.great ? 5 : 3]));
    }
    if (quiz?.shown) { line(quiz.con, 0.95, "#ffd98a", 2); figs(quiz.con, (X, Y) => names.push([X, Y, this.label(quiz.con), 18, "#ffe7b5", 1, quiz.con, 9])); }
    if (sel?.kind === "ast") { line(sel, 0.95, "#ffd98a", 2); figs(sel, (X, Y) => names.push([X, Y, this.label(sel), 17, "#ffe7b5", 1, sel, 9])); }

    // ---- stars: fainter ones come as you draw near ----
    const lim = clamp((map ? 3.9 : 4.9) + 3.2 * lv, 2.8, 6.6), grow = 1 + 0.4 * clamp(lv, 0, 1.6), tw = calm ? 0 : time / 900; let last = -1;
    for (const st of this.stars) {
      if (st.m > lim) break; const a = clamp((lim - st.m) * 1.6, 0, 1) * (map ? 0.48 : 0.72) * A, r = clamp(3.1 - 0.43 * st.m, 0.7, 4.2) * grow;
      each(st.x, st.y, r * 5, (X, Y) => {
        if (st.m < 2.6) { const R = r * (map ? 3.4 : 4.2) * (tw ? 1 + 0.07 * Math.sin(tw + st.hr) : 1); ctx.globalAlpha = a; ctx.drawImage(this._sprite(COLS[st.c]), X - R, Y - R, R * 2, R * 2); last = -1; }
        else { if (last !== st.c) { ctx.fillStyle = COLS[st.c]; last = st.c; } ctx.globalAlpha = a * clamp(1.35 - st.m * 0.13, 0.45, 0.95); ctx.fillRect(X - r * 0.8, Y - r * 0.8, r * 1.6, r * 1.6); }
        if (!quiz && st.name && (sel === st || lv > (st.m < 0.6 ? 0.12 : st.m < 1.6 ? 0.26 : 0.42) + (map ? 0.1 : 0))) { names.push([X, Y + 15 + r, this.label(st), 12, sel === st ? "#ffe7b5" : "#dfe6ee", sel === st ? 1 : map ? 0.36 : 0.7, st, sel === st ? 9 : 4 - st.m * 0.4]); }
        else if (st.name) hits.push([X, Y, 13, st]);
      });
    }
    // ---- nebulae, clusters, galaxies ----
    if (!quiz) for (const d of this.deep) {
      const on = sel === d, need = d.famous ? 0.3 : 0.62, a = on ? 1 : clamp((lv - need) / 0.06, 0, 1) * (map ? 0.38 : 0.8); if (a < 0.03) continue;
      const R = clamp((d.size / 60) * RAD * 0.6 * s * 0.5, 4, 90), col = (TYPES[d.t] || TYPES.Ast)[2];
      each(d.x, d.y, R * 3, (X, Y) => { ctx.globalAlpha = a * 0.55 * A; const q = R * 2.3; ctx.drawImage(this._sprite(col), X - q, Y - q, q * 2, q * 2); ctx.globalAlpha = a * 0.6 * A; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X, Y, R + 3, 0, TAU); ctx.stroke(); hits.push([X, Y, Math.max(13, R), d]); if (d.famous || lv > 0.85 || on) names.push([X, Y + R + 15, this.label(d), 11.5, on ? "#ffe7b5" : col, a, d, on ? 9 : d.famous ? 3 : 1]); });
    }
    // ---- comets ----
    if (!quiz) for (const c of this.comets) {
      if (c.lost) continue; const on = sel === c, need = c.told ? 0.2 : 0.75, a = on ? 1 : clamp((lv - need) / 0.06, 0, 1) * (map ? 0.48 : 0.9); if (a < 0.03) continue;
      const tail = c.rock ? 0 : clamp(54 / Math.pow(Math.max(c.sunDist, 0.4), 0.8), 7, 70) * (c.told ? 1 : 0.6);
      each(c.x, c.y, 80, (X, Y, k) => {
        const an = c.away + (k < 0 ? Math.PI : 0); ctx.globalAlpha = a * A;
        if (tail) { const ex = X + Math.cos(an) * tail, ey = Y + Math.sin(an) * tail, nx = -Math.sin(an) * tail * 0.13, ny = Math.cos(an) * tail * 0.13, g = ctx.createLinearGradient(X, Y, ex, ey); g.addColorStop(0, "rgba(160,235,225,0.75)"); g.addColorStop(1, "rgba(160,235,225,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(ex + nx, ey + ny); ctx.lineTo(ex - nx, ey - ny); ctx.fill(); last = -1; }
        const R = c.told ? 8 : 5; ctx.drawImage(this._sprite(c.rock ? "#d8c3a2" : "#9ff0e0"), X - R, Y - R, R * 2, R * 2); hits.push([X, Y, 13, c]);
        if (c.told || lv > 1.15 || on) names.push([X, Y + 17, c.name.replace(/^(3200 Phaethon).*/, "$1").replace(/[()]/g, ""), 11.5, on ? "#ffe7b5" : "#a9ebe0", a, c, on ? 9 : c.told ? 2.5 : 0.5]);
      });
    }
    // ---- showers: where the meteors seem to come from ----
    if (!quiz) for (const m of this.showers) {
      const on = sel === m, a = on ? 1 : m.on ? (map ? 0.55 : 0.9) : clamp((lv - 0.3) / 0.06, 0, 1) * (map ? 0.4 : 0.75); if (a < 0.03) continue;
      each(m.x, m.y, 60, (X, Y) => { ctx.globalAlpha = a * A; ctx.strokeStyle = m.on ? "#ffcf8a" : "#c9b48a"; ctx.lineWidth = 1.2; ctx.beginPath(); const spin = calm ? 0 : time / 9000; for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU + spin, r0 = 5, r1 = i % 2 ? 10 : 14; ctx.moveTo(X + Math.cos(q) * r0, Y + Math.sin(q) * r0); ctx.lineTo(X + Math.cos(q) * r1, Y + Math.sin(q) * r1); } ctx.stroke(); hits.push([X, Y, 16, m]); names.push([X, Y + 26, this.label(m), 12, on ? "#ffe7b5" : "#ffd9a0", a, m, on ? 9 : m.on ? 6 : 2]); });
    }
    // ---- the Sun, the Moon and the planets, where they are today ----
    if (!quiz) for (const p of this.planets) each(p.x, p.y, 40, (X, Y) => { const R = p.size * 2.6 * (map ? 0.8 : 1); ctx.globalAlpha = (map ? 0.5 : 0.9) * A; ctx.drawImage(this._sprite(p.col), X - R, Y - R, R * 2, R * 2); hits.push([X, Y, 15, p]); if (!map || lv > 0.08) names.push([X, Y + R * 0.6 + 12, this.label(p), 12, sel === p ? "#ffe7b5" : p.col, map ? 0.42 : 0.9, p, sel === p ? 9 : 7]); });

    // ---- names, the weightier first, none on top of another ----
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; names.sort((a, b) => b[7] - a[7]);
    for (const [x, y, text, fs, col, a, ref] of names) {
      if (o.keep?.some((q) => Math.hypot(x - q.x, y - q.y) < q.r)) continue; // the universes speak for themselves
      const con = ref.kind === "con", spaced = con && !hindi; ctx.font = `${con ? 600 : 500} ${fs}px Georgia, "Noto Serif Devanagari", serif`; if ("letterSpacing" in ctx) ctx.letterSpacing = spaced ? "1.5px" : "0px";
      const w = ctx.measureText(text).width / 2 + 3, b = [x - w, y - fs * 0.65, x + w, y + fs * 0.65]; if (b[2] < 0 || b[0] > W || b[3] < 0 || b[1] > H) continue;
      if (boxes.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) { if (!con && ref.kind !== "star") continue; if (con) continue; hits.push([x, y - 15, 12, ref]); continue; }
      boxes.push(b); ctx.globalAlpha = a * A; if (!map) { ctx.strokeStyle = "rgba(5,8,18,0.8)"; ctx.lineWidth = 3; ctx.strokeText(text, x, y); } ctx.fillStyle = col; ctx.fillText(text, x, y); hits.push([x, y, 0, ref, w, fs * 0.8]); if (ref.kind === "star") hits.push([x, y - 15, 12, ref]);
    }
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    if (!map) this.events(ctx, W, H, v, o); // behind the map they come after its veil
    ctx.restore(); this.view = { ...v }; this.W = W; this.H = H;
  }
  // ---- what happens in the sky: the only bright things in it ----
  // shooting stars now and then, slow fireballs that leave a glowing train, bolides that break apart, and short bursts
  // from the radiant of the shower that is active. Kinds: 0 meteor, 1 fireball, 2 bolide.
  strike(kind, W, H, src, v) {
    const now = performance.now(), R = Math.random, side = R() < 0.5; let x = W * (0.12 + R() * 0.76), y = H * (0.06 + R() * 0.4), an = side ? 0.25 + R() * 0.7 : Math.PI - 0.25 - R() * 0.7;
    if (src && v) { const p = nearest(src.x, src.y, v.x, v.y), ox = (p[0] - v.x) * v.s + W / 2, oy = (p[1] - v.y) * v.s + H / 2, tx = R() * W, ty = R() * H, far = 0.35 + R() * 0.5; an = Math.atan2(ty - oy, tx - ox); x = ox + (tx - ox) * far; y = oy + (ty - oy) * far; }
    const big = Math.min(1, W / 900) * 0.4 + 0.6, m = { kind, x, y, an, t0: now, len: (kind ? 300 + R() * 160 : 130 + R() * 190) * big, ms: kind ? 1300 + R() * 500 : (src ? 46000 / (src.v + 25) : 620) * (0.75 + R() * 0.6), w: kind ? 3.6 : 1.3 + R() * 1.2 };
    if (kind === 2) m.bits = Array.from({ length: 9 }, () => ({ a: (R() - 0.5) * 1.5, d: 26 + R() * 95, w: 1 + R() * 1.8, s: 0.65 + R() * 0.5 }));
    this.meteors.push(m);
  }
  events(ctx, W, H, v, { map, still, rain, dim = 1 } = {}) {
    if (still || !this.showers) return; const now = performance.now(), src = rain || this.showers.find((s) => s.on), L = this.meteors, R = Math.random;
    if (!this._nextM || now - this._lastM > 4000) { if (!rain) this._nextM = now + 1800; L.length = 0; } this._lastM = now; // after a pause, start afresh
    if (now > this._nextM && L.length < 30) {
      if (rain) { this._nextM = now + 60 + R() * 420; this.strike(R() < 0.05 ? 2 : R() < 0.1 ? 1 : 0, W, H, rain, v); }
      else if (this._left > 0) { this._left--; this._nextM = now + 130 + R() * 480; this.strike(0, W, H, src, v); }
      else { const q = R(); this._nextM = now + (map ? 4200 : 3600) + R() * 6500; if (q < 0.1) this._left = 5 + Math.floor(R() * 5); this.strike(q > 0.8 ? 2 : q > 0.66 ? 1 : 0, W, H, R() < 0.6 ? src : null, v); } // one in five breaks apart
    }
    if (!L.length) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; const A = dim < 1 ? 0.6 : 1;
    const streak = (x, y, an, l, w, a, warm) => { const X = x - Math.cos(an) * l, Y = y - Math.sin(an) * l, g = ctx.createLinearGradient(x, y, X, Y); g.addColorStop(0, "rgba(255,252,240,1)"); g.addColorStop(0.3, warm ? "rgba(255,184,104,0.65)" : "rgba(196,228,255,0.6)"); g.addColorStop(1, "rgba(120,170,255,0)"); ctx.globalAlpha = a * A; ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(X, Y); ctx.stroke(); };
    const glow = (x, y, r, a, col) => { if (a <= 0.01) return; ctx.globalAlpha = Math.min(1, a) * A; ctx.drawImage(this._sprite(col), x - r, y - r, r * 2, r * 2); };
    for (let i = L.length - 1; i >= 0; i--) {
      const m = L[i], t = now - m.t0, k = t / m.ms, cut = m.kind === 2 ? 0.74 : 1, after = m.kind ? 2400 : 0; if (t > m.ms * cut + after) { L.splice(i, 1); continue; }
      const c = Math.cos(m.an), s = Math.sin(m.an), at = (e) => [m.x + c * m.len * e, m.y + s * m.len * e];
      if (k < cut) { const [x, y] = at(k), a = m.kind ? clamp(k * 5, 0, 1) * clamp((1 - k) * 5, 0, 1) : Math.sin(Math.PI * k), l = m.len * (m.kind ? 0.5 : 0.6) * clamp(k * 3, 0, 1); streak(x, y, m.an, l, m.w, a); glow(x, y, m.kind ? 20 + 12 * k : 8, a, m.kind ? "#c8ffe6" : "#dcebff"); }
      if (m.kind) { // the train it leaves hangs in the air, then fades
        const [x, y] = at(Math.min(k, cut)), fade = clamp(1 - (t - m.ms * cut) / after, 0, 1), l = m.len * Math.min(k, cut); if (l > 1) streak(x, y, m.an, l, 2.2 + (1 - fade) * 4, 0.34 * fade * fade);
        if (m.bits && k >= cut) { // it breaks
          const q = (t - m.ms * cut) / 1500, e = 1 - Math.pow(1 - clamp(q, 0, 1), 2.2); glow(x, y, 46 + 60 * e, 1 - q * 2.6, "#fff0c8"); glow(x, y, 110, 0.5 - q * 1.2, "#ffb060");
          for (const b of m.bits) { const f = q / b.s; if (f >= 1) continue; const an = m.an + b.a, d = b.d * e, X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d + 16 * q * q, a = (1 - f) * (1 - f); streak(X, Y, an, 8 + 26 * (1 - e), b.w, a, true); glow(X, Y, 7, a, "#ffc27a"); }
        }
      }
    }
    ctx.restore();
  }
  /** What lies under a point of the screen: the smallest mark, then a name, then (if asked) the figure whose line is nearest. */
  at(x, y, lines = true) {
    let best = null, bs = Infinity; for (const [X, Y, r, ref, w, hh] of this.hits) { const d = w ? (Math.abs(x - X) <= w && Math.abs(y - Y) <= hh ? 20 : Infinity) : Math.hypot(x - X, y - Y); if (d <= (r || 20) && d < bs) { bs = d; best = ref; } }
    return best || (lines ? this.figureAt(x, y, 14) : null);
  }
  figureAt(x, y, reach) {
    const v = this.view; if (!v) return null; const mx = v.x + (x - this.W / 2) / v.s, my = v.y + (y - this.H / 2) / v.s; let best = null, bd = reach / v.s;
    const I = Math.round(mx / SIDE), J = Math.round(my / SIDE);
    for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) {
      const f = (i + j) & 1 ? -1 : 1, X = (mx - SIDE * i) * f, Y = (my - SIDE * j) * f; // the point as that square sees it
      for (const c of this.cons) { if (Math.hypot(X - c.x, Y - c.y) > c.r + bd) continue;
        for (const path of c.paths) for (let n = 1; n < path.length; n++) { const [ax, ay] = path[n - 1], [bx, by] = path[n], dx = bx - ax, dy = by - ay, k = clamp(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(X - ax - dx * k, Y - ay - dy * k); if (d < bd) { bd = d; best = c; } } }
    }
    return best;
  }
}

/** The sky behind the map. It follows the map's camera from farther away: it slides and grows more slowly than the universes. */
export class MapSky {
  constructor(firm, before) { this.f = firm; this.before = before; this.v = null; this.p = null; }
  draw(ctx, W, H, cam, t, lite, o = {}) {
    if (!this.f.data) { this.before.draw(ctx, W, H, cam, t, lite); return; }
    const A = 0.45, home = o.home || 0.08, s = this.f.base(W, H) * Math.pow(cam.scale / home, A), v = (this.v ||= { ...this._first(), s }), p = this.p;
    if (p) { // the same movement, softened: whatever point the map zooms about, the sky zooms about too
      const r = cam.scale / p.s, rs = s / v.s, k = Math.abs(r - 1) < 1e-5 ? A : (1 - rs) / (1 - r); v.x += ((cam.x - p.x) * cam.scale * k) / s; v.y += ((cam.y - p.y) * cam.scale * k) / s;
    }
    v.s = s; this.p = { x: cam.x, y: cam.y, s: cam.scale }; this.f.draw(ctx, W, H, v, { map: true, time: t, calm: o.calm, dim: o.dim ?? 1, keep: o.keep });
  }
  _first() { const c = this.f.items.get("ori"); return { x: c.x + 0.25, y: c.y + 0.1 }; }
}

// ---------- the Book of Stars ----------
export class HeavensView {
  constructor(firm, handlers = {}) { this.f = firm; Object.assign(this, handlers); this.v = { x: 0, y: 0, s: 800 }; this._frame = this._frame.bind(this); this._key = this._key.bind(this); this.tab = "con"; }
  isOpen() { return !!this.root?.classList.contains("open"); }
  has(id) { return this.f.items.has(id); }
  t(en, hi) { return this.f.t(en, hi); }
  date(ms, year = true) { return new Date(ms).toLocaleDateString(this.f.isHindi?.() ? "hi-IN" : "en-GB", { day: "numeric", month: "long", ...(year ? { year: "numeric" } : {}) }); }

  async open(id, from) {
    const was = this.isOpen(); if (!this.root) this._build();
    if (!was) {
      this.prev = document.activeElement; this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches; document.body.classList.add("gal-open", "stars-open"); this.root.classList.add("open");
      window.addEventListener("keydown", this._key, true); this._size(); if (!id) this.setHash?.("stars");
    }
    try { await this.f.load(); } catch { this.note.textContent = this.t("The star book could not be loaded. Check your connection and open it again.", "तारों की पुस्तक नहीं खुल सकी। कनेक्शन जाँचकर फिर खोलें।"); return; }
    if (!this.isOpen()) return;
    if (!was) {
      this.f.moveBodies(Date.now()); this._words(); this.sel = null; this.quiz = null; this.rain = null; this._shut(); const c = from || this.f.items.get("ori"); this.v = { x: c.x, y: c.y, s: from?.s || this.f.base(this.W, this.H) };
      if (!id && from) this._to({ ...this.v, s: clamp(this.v.s, this.f.base(this.W, this.H) * 0.9, this.f.base(this.W, this.H) * 2) }, 900);
      cancelAnimationFrame(this.raf); this.last = 0; this.raf = requestAnimationFrame(this._frame); this.x.focus({ preventScroll: true });
    }
    if (id && this.has(id)) this.pick(id);
  }
  close() {
    if (!this.isOpen()) return; cancelAnimationFrame(this.raf); clearTimeout(this._walkT); this.walk = null; this.root.classList.remove("open"); document.body.classList.remove("gal-open", "stars-open");
    window.removeEventListener("keydown", this._key, true); this.prev?.focus?.({ preventScroll: true }); this.onClose?.();
  }

  _frame(now) {
    if (!this.isOpen()) return; this.raf = requestAnimationFrame(this._frame); if (document.hidden) return;
    const dt = Math.min(60, now - (this.last || now)), v = this.v; this.last = now;
    if (this.fly) { const f = this.fly, k = clamp((now - f.t0) / f.ms, 0, 1), p = f.at(easeFlight(k)); v.x = p.x; v.y = p.y; v.s = p.scale; if (k >= 1) { Object.assign(v, f.to); this.fly = null; } }
    else if (this.zoom) { const z = this.zoom, e = 1 - Math.exp(-dt / 70), s = Math.abs(Math.log(z.s / v.s)) < 0.002 ? z.s : v.s * Math.pow(z.s / v.s, e); this._about(z.mx, z.my, s); if (s === z.s) this.zoom = null; }
    else if (this.vel && !this.held) { v.x -= (this.vel[0] * dt) / v.s; v.y -= (this.vel[1] * dt) / v.s; const q = Math.exp(-dt / 220); this.vel[0] *= q; this.vel[1] *= q; if (Math.hypot(...this.vel) < 0.01) this.vel = null; }
    this._paint(now);
  }
  _paint(now) {
    const c = this.cx; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.fillStyle = this.bg; c.fillRect(0, 0, this.W, this.H);
    this.f.draw(c, this.W, this.H, this.v, { sel: this.sel, quiz: this.quiz, time: now, calm: this.calm, still: this.calm, rain: this.rain });
  }
  _about(mx, my, s) { const v = this.v, x = v.x + mx / v.s, y = v.y + my / v.s; v.s = s; v.x = x - mx / s; v.y = y - my / s; }
  _lim(s) { return clamp(s, 280, 30000); }
  _to(to, ms) {
    to = { ...to, s: this._lim(to.s) }; this.vel = this.zoom = null; if (this.calm) { Object.assign(this.v, to); this.fly = null; return; }
    const f = flightPath({ x: this.v.x, y: this.v.y, scale: this.v.s }, { x: to.x, y: to.y, scale: to.s }, this.W); this.fly = { ...f, to, t0: performance.now(), ms: ms || clamp(700 + f.S * 480, 800, 2800) };
  }
  // the middle of the sky no panel covers
  _free() { const ph = this.W < 761, side = !ph && this.root.classList.contains("sided") ? 320 : 0, card = this.card.classList.contains("on") ? 1 : 0; return ph ? { dx: 0, dy: card ? -this.H * 0.17 : -10, r: Math.min(this.W, card ? this.H * 0.5 : this.H * 0.75) } : { dx: (side - card * 372) / 2, dy: 10, r: Math.min(this.W - side - card * 372, this.H - 150) }; }
  look(o) { const f = this._free(), s = this._lim(o.r ? (f.r * 0.4) / o.r : Math.max(this.v.s, this.f.base(this.W, this.H) * (o.kind === "comet" || o.kind === "deep" ? 3.4 : 2.2))), p = nearest(o.x, o.y, this.v.x, this.v.y); this._to({ x: p[0] - f.dx / s, y: p[1] - f.dy / s, s }); }

  pick(id, quiet) {
    const o = this.f.items.get(id); if (!o) return; if (!quiet) this.stopWalk(); if (this.quiz && !quiet) this.endQuiz(); this.sel = o; this.rain = null;
    if (o.kind === "con" && this.f.mark(o.id)) { this._tally(); if (this.f.found.size === 88) this.say(this.t("All 88 found. You have walked the whole sky.", "सभी 88 मिल गए। आपने पूरा आकाश देख लिया।")); }
    this._card(o); this.setHash?.("stars/" + id); if (this.W < 761) this._side(false); if (!o.lost) this.look(o);
  }
  leaveSel() { this.sel = null; this.rain = null; this._shut(); this.setHash?.("stars"); }
  _shut() { this.card.classList.remove("on"); this.root.classList.remove("carded"); }
  say(text) { this.toast.textContent = text; this.toast.classList.add("on"); clearTimeout(this._say); this._say = setTimeout(() => this.toast.classList.remove("on"), 4200); }

  // ---- the card ----
  _card(o) {
    const T = this.t.bind(this), card = this.card, f = this.f; card.replaceChildren(); card.scrollTop = 0;
    const x = h("button", "lsk-cx", "✕"); x.setAttribute("aria-label", T("Close this card", "बंद करें")); x.onclick = () => this.leaveSel();
    const top = (eye, name) => { const d = h("div", "lsk-ctop"), q = h("div"); q.append(h("p", "lsk-west", eye), h("h3", null, name)); d.append(q); card.append(x, d); }, p = (cls, text) => text && card.appendChild(h("p", cls, text));
    const acts = h("div", "lsk-acts"), btn = (text, fn, gold) => { const b = h("button", gold ? "gal-cta" : "lsk-btn", text); b.onclick = fn; acts.appendChild(b); return b; };
    const chips = (title, list) => { if (!list.length) return; card.appendChild(h("p", "lwd-eye", title)); const r = h("div", "lwd-who"); for (const [text, fn] of list) { const b = h("button", "lwd-p bare", text); b.onclick = fn; r.appendChild(b); } card.appendChild(r); };
    if (o.kind === "con") {
      const i = f.cons.indexOf(o), n = new Set(o.fig.flat()).size; top(T(`${o.means} · one of the 88`, "88 तारामंडलों में से एक"), T(o.name, o.hi)); p("lsk-note", T(o.en, o.hiText));
      p("lsk-where", T(`Best seen on ${MONTHS[o.month]} evenings. ${o.topStar?.name ? `Brightest star: ${o.topStar.name}.` : ""}`, `${MONTHS_HI[o.month]} की संध्या में सबसे अच्छा दिखता है। ${o.topStar?.name ? `सबसे चमकीला तारा: ${o.topStar.hi}।` : ""}`));
      p("lsk-cite", T(`${BY[o.by][0][0].toUpperCase() + BY[o.by][0].slice(1)}. Drawn here with ${n} stars.`, `${BY[o.by][1]}। यहाँ ${n} तारों से बना।`));
      chips(T("Nakṣatras here", "यहाँ के नक्षत्र"), o.nak.map((k) => [this.nameOf?.(k) || k, () => this.leave(k)]));
      const inside = [...f.deep.filter((d) => d.famous), ...f.showers, ...f.asts].filter((d) => { const q = nearest(d.x, d.y, o.x, o.y); return Math.hypot(q[0] - o.x, q[1] - o.y) < o.r * (d.kind === "ast" ? 0.6 : 1.05); }).slice(0, 4); chips(T("Look closer", "और पास से देखें"), inside.map((d) => [f.label(d), () => this.pick(d.id)]));
      btn(T("Next ›", "अगला ›"), () => this.pick(f.cons[(i + 1) % 88].id), true); if (o.nak[0]) btn(T("✧ In tonight's sky", "✧ आज के आकाश में"), () => { this.close(); this.toSky?.(o.nak[0]); });
    } else if (o.kind === "ast") { top(T("A pattern of bright stars", "चमकीले तारों की आकृति"), f.label(o)); p("lsk-note", T(o.en, o.hiText)); }
    else if (o.kind === "star") {
      const c = this._home(o); top(T(`Star${c ? " · " + c.name : ""}`, `तारा${c ? " · " + c.hi : ""}`), f.label(o));
      p("lsk-where", T(`Magnitude ${o.m.toFixed(1)}; the smaller the number, the brighter. ${["Blue-white and very hot", "White", "Yellow-white, like our Sun", "Orange", "Red-orange and cool"][o.c]}.`, `कांतिमान ${o.m.toFixed(1)}; संख्या जितनी छोटी, तारा उतना चमकीला। ${["नीला-सफ़ेद, अत्यंत गर्म", "सफ़ेद", "पीला-सफ़ेद, सूर्य जैसा", "नारंगी", "लाल-नारंगी, ठंडा"][o.c]}।`));
      p("lsk-cite", `HR ${o.hr}, Yale Bright Star Catalogue`); if (c) btn(T(`Open ${c.name}`, `${c.hi} खोलें`), () => this.pick(c.id), true);
    } else if (o.kind === "deep") {
      const ty = TYPES[o.t] || TYPES.Ast, c = this._home(o); top(T(ty[0], ty[1]), f.label(o)); if (o.en) p("lsk-note", T(o.en, o.hiText));
      p("lsk-where", T(`${o.mag == null ? "Not visible to the eye" : o.mag < 6 ? "Visible to the eye in a dark sky" : o.mag < 9 ? "Needs binoculars" : "Needs a telescope"}${o.mag == null ? "" : ` (magnitude ${o.mag})`}. ${o.size >= 2 && o.t !== "BH" ? `${Math.round(o.size)}′ wide; the Moon is 31′.` : ""}`, `${o.mag == null ? "आँख से नहीं दिखता" : o.mag < 6 ? "अँधेरे आकाश में आँख से दिखता है" : o.mag < 9 ? "दूरबीन (बाइनॉक्युलर) चाहिए" : "टेलिस्कोप चाहिए"}${o.mag == null ? "" : ` (कांतिमान ${o.mag})`}। ${o.size >= 2 && o.t !== "BH" ? `चौड़ाई ${Math.round(o.size)}′; चंद्र 31′ का है।` : ""}`));
      p("lsk-cite", [o.no, o.cat].filter(Boolean).join(" · ")); if (o.id === "m45") btn(T("Open Kṛttikā", "कृत्तिका खोलें"), () => this.leave("krittika"), true); if (c) btn(T(`Open ${c.name}`, `${c.hi} खोलें`), () => this.pick(c.id));
    } else if (o.kind === "comet") this._comet(o, top, p, btn, chips);
    else if (o.kind === "shower") {
      top(o.on ? (o.at - Date.now() > 150 * 864e5 ? T("Meteor shower · just past its peak", "उल्का-वर्षा · चरम अभी बीता") : T("Meteor shower · active now", "उल्का-वर्षा · अभी सक्रिय")) : T("Meteor shower", "उल्का-वर्षा"), f.label(o)); p("lsk-note", T(o.en, o.hiText)); const days = Math.round((o.at - Date.now()) / 864e5), lit = Math.round(o.moon * 100);
      p("lsk-where", T(`${days > 150 && o.on ? "Next peak" : "Peak"}: the night around ${this.date(o.at)}${days > 0 ? `, in ${days} day${days > 1 ? "s" : ""}` : ", now"}. The Moon will be ${lit}% lit${lit < 35 ? ", so the sky is dark" : lit > 70 ? ", which hides the faint ones" : ""}.`, `चरम: ${this.date(o.at)} के आसपास की रात${days > 0 ? `, ${days} दिन में` : ", अभी"}। चंद्र ${lit}% प्रकाशित रहेगा${lit < 35 ? ", इसलिए आकाश अँधेरा होगा" : lit > 70 ? ", जिससे मंद उल्काएँ छिपेंगी" : ""}।`));
      p("lsk-cite", T(`Up to about ${o.rate} an hour under a perfect sky, less for most of us. They strike the air at ${o.v} km a second.`, `आदर्श आकाश में प्रति घंटे लगभग ${o.rate} तक, प्रायः कम। गति ${o.v} किमी प्रति सेकंड।`));
      if (o.parent) { const c = f.comets.find((k) => k.name === o.parent); chips(T("Dust of", "किसकी धूल"), [[c.name, () => this.pick(c.id)]]); }
      const b = btn(T("☄ Play the shower", "☄ वर्षा देखें"), () => { this.rain = this.rain ? null : o; this.f._nextM = 0; b.textContent = this.rain ? T("❚❚ Stop", "❚❚ रोकें") : T("☄ Play the shower", "☄ वर्षा देखें"); }, true); if (this.calm) b.remove();
    } else if (o.kind === "graha") { const c = this._home(o, 1); top(T("Where it stands today", "आज की स्थिति"), f.label(o)); p("lsk-where", T(`Now near ${c?.name}.`, `अभी ${c?.hi} के पास।`)); btn(T("Open its story", "इसकी कथा खोलें"), () => this.leave(o.id), true); btn(T("✧ In tonight's sky", "✧ आज के आकाश में"), () => { this.close(); this.toSky?.(o.id); }); if (c) btn(T(`Open ${c.name}`, `${c.hi} खोलें`), () => this.pick(c.id)); }
    card.appendChild(acts); card.classList.add("on"); this.root.classList.add("carded");
  }
  _home(o, loose) { // the constellation a thing lies in or beside: the one whose stars are nearest
    if (o._home && o.kind !== "graha" && o.kind !== "comet") return o._home; let best = null, bd = Infinity; for (const c of this.f.cons) for (const path of c.paths) for (let j = 0; j < path.length; j++) { const a = path[Math.max(0, j - 1)], b = path[j], q = nearest(o.x, o.y, b[0], b[1]), dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(q[0] - a[0] - dx * k, q[1] - a[1] - dy * k); if (d < bd) { bd = d; best = c; } }
    return (o._home = best);
  }
  leave(id) { this.close(); this.onOpenBeing?.(id); }
  _comet(o, top, p, btn, chips) {
    const T = this.t.bind(this), [, ep, e, q, , , , tp, km] = o.el, P = period(e, q), yr = P / 365.25, now = mjdOf(Date.now());
    top(o.rock ? T("Asteroid, parent of meteors", "क्षुद्रग्रह, उल्काओं का जनक") : o.lost ? T("Lost comet", "खोया हुआ धूमकेतु") : e > 1.05 ? T("Visitor from another star", "दूसरे तारे से आया अतिथि") : yr < 200 ? T("Returning comet", "लौटने वाला धूमकेतु") : T("Long-period comet", "दीर्घकालिक धूमकेतु"), o.name);
    if (o.told) p("lsk-note", T(...o.told)); if (o.lost) return; const c = this._home(o, 1), au = (x) => (x < 10 ? x.toFixed(1) : Math.round(x)), next = yr < 400 ? tp + P * Math.ceil((now - tp) / P) : tp, ny = new Date(msOf(next)).getFullYear();
    p("lsk-where", T(`Now near ${c?.name}, ${au(o.sunDist)} times as far from the Sun as we are. ${yr < 400 ? `It goes round in ${yr < 20 ? yr.toFixed(1) : Math.round(yr)} years; next nearest the Sun ${yr < 40 ? "in " + MONTHS[new Date(msOf(next)).getMonth()] + " " : "about "}${ny}.` : e >= 1 ? "It is not expected to return." : "It returns only after many centuries."}`,
      `अभी ${c?.hi} के पास, सूर्य से पृथ्वी की दूरी का ${au(o.sunDist)} गुना दूर। ${yr < 400 ? `${yr < 20 ? yr.toFixed(1) : Math.round(yr)} वर्ष में एक चक्कर; अगली बार सूर्य के सबसे पास ${yr < 40 ? MONTHS_HI[new Date(msOf(next)).getMonth()] + " " : "लगभग "}${ny}।` : e >= 1 ? "इसके लौटने की संभावना नहीं है।" : "यह कई शताब्दियों बाद ही लौटेगा।"}`));
    this.card.appendChild(this._orbit(o)); p("lsk-cite", T(`${km ? `About ${km} km across. ` : ""}Orbit: NASA/JPL.${now - ep > 3650 && yr < 400 && !o.told ? " Its place here is approximate." : ""}`, `${km ? `लगभग ${km} किमी चौड़ा। ` : ""}कक्षा: NASA/JPL।${now - ep > 3650 && yr < 400 && !o.told ? " यहाँ इसका स्थान अनुमानित है।" : ""}`));
    chips(T("Its meteors", "इसकी उल्काएँ"), this.f.showers.filter((s) => s.parent === o.name).map((s) => [this.f.label(s), () => this.pick(s.id)]));
  }
  // the path seen from above the Sun's north, with the Earth and the giants for scale
  _orbit(o) {
    const c = h("canvas", "hv-orbit"), d = Math.min(devicePixelRatio || 1, 2), W = 300, H = 190, x = c.getContext("2d"), [, , e, q, inc, node, peri] = o.el, far = e < 1 ? (q * (1 + e)) / (1 - e) : Infinity, R = Math.max(1.6, Math.min(far * 1.06, Math.max(6, o.sunDist * 1.15, q * 4)));
    c.width = W * d; c.height = H * d; x.scale(d, d); c.setAttribute("role", "img"); c.setAttribute("aria-label", this.t("The comet's path round the Sun, seen from above", "सूर्य के चारों ओर धूमकेतु का पथ, ऊपर से"));
    const k = (H / 2 - 12) / R, at = (p) => [W / 2 + p[0] * k, H / 2 - p[1] * k]; x.font = "11px system-ui, sans-serif"; x.textAlign = "left";
    for (const [r, en, hi] of [[1, "Earth", "पृथ्वी"], [5.2, "Jupiter", "बृहस्पति"], [30.1, "Neptune", "नेपच्यून"]]) { if (r > R * 1.5 || r * k < 7) continue; x.strokeStyle = "rgba(190,205,225,0.3)"; x.beginPath(); x.arc(W / 2, H / 2, r * k, 0, TAU); x.stroke(); x.fillStyle = "rgba(220,230,240,0.75)"; x.fillText(this.t(en, hi), W / 2 + r * k * 0.71 + 4, H / 2 + r * k * 0.71 + 4); }
    const lim = e < 1 ? Math.PI : Math.acos(-1 / e) - 0.02; x.strokeStyle = "#9ff0e0"; x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i <= 240; i++) { const n = -lim + (2 * lim * i) / 240, r = (q * (1 + e)) / (1 + e * Math.cos(n)), [X, Y] = at(turned(Math.cos(n) * r, Math.sin(n) * r, inc, node, peri)); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke();
    const dot = (p, col, r) => { const [X, Y] = at(p); x.fillStyle = col; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); }, m = mjdOf(Date.now()); dot([0, 0], "#ffe08a", 4); if (k > 7) dot(helio("earth", (m - 51544.5) / 36525), "#8fc2ff", 3); dot(orbitAt(o.el, m), "#eafffb", 4); return c;
  }

  // ---- the side list ----
  _side(on) { this.root.classList.toggle("sided", on); this.listBtn.classList.toggle("on", on); this.listBtn.setAttribute("aria-expanded", on); }
  _tally() { this.sub.textContent = this.t(`${this.f.found.size} of 88 constellations found`, `88 में से ${this.f.found.size} तारामंडल मिले`); if (this.tab === "con") this._list(); }
  _list() {
    const T = this.t.bind(this), f = this.f, q = plain(this.search.value.trim()), box = this.list, keep = box.scrollTop; box.replaceChildren();
    for (const b of this.tabs) { const on = b.dataset.tab === this.tab && !q; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); }
    const row = (o, small, tick) => { const b = h("button", "hv-row"); b.append(h("b", null, f.label(o)), h("span", null, small)); if (tick) b.append(h("i", null, "✓")); b.onclick = () => this.pick(o.id); box.appendChild(b); };
    const small = (o) => (o.kind === "con" ? T(o.means, o.name) : o.kind === "shower" ? (o.on ? T("Active now · peak ", "अभी सक्रिय · चरम ") : T("Peak ", "चरम ")) + this.date(o.at, false) : o.kind === "comet" ? (o.lost ? T("Lost", "खोया हुआ") : T(`${o.sunDist < 10 ? o.sunDist.toFixed(1) : Math.round(o.sunDist)} au from the Sun`, `सूर्य से ${o.sunDist < 10 ? o.sunDist.toFixed(1) : Math.round(o.sunDist)} au`)) : o.kind === "deep" ? T((TYPES[o.t] || TYPES.Ast)[0], (TYPES[o.t] || TYPES.Ast)[1]) + (o.name && o.no ? " · " + o.no : "") : o.kind === "star" ? T("Star", "तारा") : o.kind === "ast" ? T("Star pattern", "तारों की आकृति") : T("Today's place", "आज का स्थान"));
    const head = (t) => box.appendChild(h("h4", null, t));
    if (q) { const hit = [...f.items.values()].filter((o) => plain([o.name, o.title, o.hi, o.means, o.no, o.cat].filter(Boolean).join(" ")).includes(q)).slice(0, 60); if (!hit.length) box.appendChild(h("p", "hv-none", T("Nothing in the sky by that name.", "इस नाम का कुछ नहीं मिला।"))); for (const o of hit) row(o, small(o), o.kind === "con" && f.found.has(o.id)); return; }
    if (this.tab === "con") { for (const [g, en, hi] of GROUPS) { const l = f.cons.filter((c) => c.g === g).sort((a, b) => a.name.localeCompare(b.name)); head(`${T(en, hi)} · ${l.length}`); for (const c of l) row(c, small(c), f.found.has(c.id)); } head(T("Star patterns", "तारों की आकृतियाँ")); for (const a of f.asts) row(a, small(a)); }
    else if (this.tab === "met") { head(T("The next to come first", "अगली सबसे पहले")); for (const s of [...f.showers].sort((a, b) => a.at - b.at)) row(s, small(s)); head(T("Rocks from space, in plain words", "अंतरिक्ष के पत्थर, सरल शब्दों में")); for (const w of f.data.words) { const d = h("div", "hv-word"); d.append(h("b", null, T(w.name, w.hi)), h("p", null, T(w.en, w.hiText))); const kind = { Meteor: 0, Fireball: 1, Bolide: 2 }[w.name]; if (kind != null && !this.calm) { const b = h("button", "lsk-btn", T("See one", "एक देखें")); b.onclick = () => { if (this.W < 761) this._side(false); f.strike(kind, this.W, this.H); }; d.append(b); } box.appendChild(d); } }
    else if (this.tab === "com") { const l = f.comets; head(T("Famous", "प्रसिद्ध")); for (const c of l.filter((o) => o.told)) row(c, small(c)); head(T("Nearest the Sun now", "अभी सूर्य के सबसे पास")); for (const c of l.filter((o) => !o.told && !o.lost).sort((a, b) => a.sunDist - b.sunDist).slice(0, 25)) row(c, small(c)); box.appendChild(h("p", "hv-none", T(`All ${l.length} are on the sky, each with its catalogue number. Zoom in, or search by name or number.`, `सभी ${l.length} अपनी सूची-संख्या के साथ आकाश में हैं। पास जाएँ, या नाम या संख्या से खोजें।`))); }
    else { head(T("Famous", "प्रसिद्ध")); for (const d of f.deep.filter((o) => o.name)) row(d, small(d)); head(T("The rest of Messier's list", "मेसिए सूची के शेष")); for (const d of f.deep.filter((o) => !o.name)) row(d, small(d)); }
    box.scrollTop = keep;
  }

  // ---- things to do ----
  startQuiz() {
    this.stopWalk(); this.sel = null; this._shut(); if (this.W < 761) this._side(false); const pool = this.f.cons.filter((c) => c.great && c !== this.quiz?.con), con = pool[Math.floor(Math.random() * pool.length)]; this.quiz = { con, n: 0, right: this.quiz?.right || 0 }; this.quizBtn.classList.add("on");
    const a = Math.random() * TAU, far = 0.28, s = this.f.base(this.W, this.H) * (this.W < 761 ? 1.5 : 1.15), p = nearest(con.x, con.y, this.v.x, this.v.y); this._to({ x: p[0] + Math.cos(a) * far, y: p[1] + Math.sin(a) * far, s }); this._quizBar();
  }
  _quizBar(msg) {
    const T = this.t.bind(this), q = this.quiz, b = this.bar; b.replaceChildren(); b.classList.add("on"); b.append(h("b", null, q.shown ? T(`This is ${q.con.name}`, `यह ${q.con.hi} है`) : T(`Find ${q.con.name}, ${q.con.means.replace(/^The /, "the ")}`, `खोजें: ${q.con.hi}`)), h("span", null, msg || T("Tap its stars. No names, no lines.", "इसके तारों पर टैप करें। न नाम, न रेखाएँ।")));
    const add = (t, fn, gold) => { const x = h("button", "lsk-btn" + (gold ? " gold" : ""), t); x.onclick = fn; b.appendChild(x); }; if (q.shown) add(T("Next", "अगला"), () => this.startQuiz(), true); else add(T("Show me", "दिखाएँ"), () => { q.shown = true; this.look(q.con); this._quizBar(T(q.con.en, q.con.hiText)); }); add(T("Stop", "रोकें"), () => this.endQuiz());
  }
  _guess(x, y) {
    const T = this.t.bind(this), q = this.quiz; if (q.shown) return; const g = this.f.figureAt(x, y, 46); if (g === q.con) { q.shown = true; q.right++; if (this.f.mark(g.id)) this._tally(); this.look(g); this._quizBar(T(`Right${q.right > 1 ? `, ${q.right} so far` : ""}. ${g.en}`, `सही। ${g.hiText}`)); }
    else this._quizBar(g ? T(`Not yet: that is ${g.name}.`, `अभी नहीं: यह ${g.hi} है।`) : T("No figure there. Try a brighter group.", "वहाँ कोई आकृति नहीं। किसी चमकीले समूह पर टैप करें।"));
  }
  endQuiz() { this.quiz = null; this.bar.classList.remove("on"); this.quizBtn.classList.remove("on"); }
  startWalk() { this.endQuiz(); this.walk = 0; this.walkBtn.classList.add("on"); this._stepWalk(); }
  _stepWalk() { const id = ZODIAC[this.walk]; if (!id) { this.stopWalk(); return; } this.pick(id, true); this.walk++; this._walkT = setTimeout(() => this._stepWalk(), 7800); }
  stopWalk() { clearTimeout(this._walkT); this.walk = null; this.walkBtn?.classList.remove("on"); }

  // ---- building ----
  _build() {
    const root = this.root = h("div", "lsk hv"); root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "The Book of Stars");
    this.cv = h("canvas", "lsk-cv"); this.cv.setAttribute("role", "img"); this.cv.setAttribute("aria-label", "The whole sky with its 88 constellations. Drag to move, scroll or pinch to zoom, or use the list."); this.cx = this.cv.getContext("2d", { alpha: false });
    const head = h("header", "lsk-head"), tt = h("div", "lsk-tt"); this.titleEl = h("h2", "gal-title"); this.sub = h("p", "lsk-clock"); this.note = this.sub; tt.append(this.titleEl, this.sub); this.x = h("button", "gal-x", "✕"); this.x.setAttribute("aria-label", "Close the Book of Stars (Esc)"); this.x.onclick = () => this.close(); head.append(tt, this.x);
    this.side = h("aside", "hv-side"); this.search = h("input", "hv-search"); this.search.type = "search"; this.search.oninput = () => this._list(); const tabs = h("div", "hv-tabs"); tabs.setAttribute("role", "tablist");
    this.tabs = ["con", "met", "com", "deep"].map((k) => { const b = h("button", "hv-tab"); b.dataset.tab = k; b.setAttribute("role", "tab"); b.onclick = () => { this.tab = k; this.search.value = ""; this.list.scrollTop = 0; this._list(); }; tabs.appendChild(b); return b; }); this.list = h("div", "hv-list"); this.side.append(this.search, tabs, this.list);
    this.card = h("section", "lsk-card"); this.card.setAttribute("aria-live", "polite"); this.bar = h("div", "hv-quiz"); this.bar.setAttribute("aria-live", "polite"); this.toast = h("p", "hv-toast"); this.toast.setAttribute("role", "status");
    this.foot = h("footer", "lwd-foot"); root.append(this.cv, head, this.side, this.card, this.bar, this.toast, this.foot); document.body.appendChild(root); this._hands(); new ResizeObserver(() => { if (this.isOpen() && (root.clientWidth !== this.W || root.clientHeight !== this.H)) { this._size(); if (this.f.data) this._paint(performance.now()); } }).observe(root); if (innerWidth > 1000) root.classList.add("sided");
  }
  _words() {
    const T = this.t.bind(this), B = (t, fn, gold) => { const b = h("button", "lsk-btn" + (gold ? " gold" : ""), t); b.onclick = fn; return b; }; this.titleEl.textContent = T("The Book of Stars", "तारों की पुस्तक"); this.search.placeholder = T("Find a star, comet, M31…", "तारा, धूमकेतु, M31 खोजें…"); this.search.setAttribute("aria-label", this.search.placeholder); this.search.value = "";
    [["Constellations", "तारामंडल"], ["Meteors", "उल्काएँ"], ["Comets", "धूमकेतु"], ["Nebulae", "नीहारिकाएँ"]].forEach((w, i) => (this.tabs[i].textContent = T(...w)));
    this.listBtn = B(T("☰ List", "☰ सूची"), () => this._side(!this.root.classList.contains("sided"))); this.quizBtn = B(T("✧ Find it", "✧ ढूँढें"), () => (this.quiz ? this.endQuiz() : this.startQuiz()), true); this.walkBtn = B(T("Walk the zodiac", "राशियों की सैर"), () => (this.walk != null ? this.stopWalk() : this.startWalk()));
    const next = [...this.f.showers].sort((a, b) => a.at - b.at)[0], all = B(T("Whole sky", "पूरा आकाश"), () => { this.stopWalk(); this.leaveSel(); const p = nearest(0, 0, this.v.x, this.v.y); this._to({ x: p[0], y: p[1], s: Math.min(this.W - (this.W > 1000 && this.root.classList.contains("sided") ? 340 : 0), this.H) / SIDE }); });
    this.foot.replaceChildren(this.listBtn, this.quizBtn, this.walkBtn, B(T(`☄ Next shower: ${next.name}`, `☄ अगली वर्षा: ${next.hi}`), () => this.pick(next.id)), all); this.endQuiz(); this._side(this.root.classList.contains("sided")); this._tally(); this._list();
  }
  _size() { const W = this.W = this.root.clientWidth, H = this.H = this.root.clientHeight, d = this.dpr = Math.min(devicePixelRatio || 1, 2); this.cv.width = W * d; this.cv.height = H * d; const g = (this.bg = this.cx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75)); g.addColorStop(0, "#0c1426"); g.addColorStop(1, "#04060e"); }
  _hands() {
    const cv = this.cv, pts = new Map(); let moved = 0, gap = 0, last = 0; const two = () => { const [a, b] = [...pts.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2 - this.W / 2, (a[1] + b[1]) / 2 - this.H / 2]; };
    cv.addEventListener("pointerdown", (e) => { try { cv.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; else gap = two()[0]; this.held = true; this.fly = this.zoom = this.vel = null; last = e.timeStamp; });
    cv.addEventListener("pointermove", (e) => {
      const p = pts.get(e.pointerId); if (!p) { cv.style.cursor = !this.quiz && this.f.data && this.f.at(e.clientX, e.clientY) ? "pointer" : "grab"; return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (moved < 6) return; if (this.walk != null) this.stopWalk();
      if (pts.size === 2) { const [g, mx, my] = two(); if (gap && g) this._about(mx, my, this._lim((this.v.s * g) / gap)); gap = g; return; }
      const dt = Math.max(8, e.timeStamp - last); last = e.timeStamp; this.v.x -= dx / this.v.s; this.v.y -= dy / this.v.s; const o = this.vel || [0, 0]; this.vel = [o[0] * 0.5 + (dx / dt) * 0.5, o[1] * 0.5 + (dy / dt) * 0.5];
    });
    const up = (e) => { if (!pts.delete(e.pointerId)) return; gap = 0; if (pts.size) return; this.held = false; if (e.timeStamp - last > 70 || this.calm || moved < 6) this.vel = null; if (moved < 8 && e.type === "pointerup") this._tap(e.clientX, e.clientY); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", (e) => { e.preventDefault(); if (this.walk != null) this.stopWalk(); this.fly = this.vel = null; const s = this._lim((this.zoom?.s || this.v.s) * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0013))); this.zoom = { s, mx: e.clientX - this.W / 2, my: e.clientY - this.H / 2 }; }, { passive: false });
  }
  _tap(x, y) { if (!this.f.data) return; if (this.quiz) { this._guess(x, y); return; } const o = this.f.at(x, y); if (o) this.pick(o.id); else if (this.sel) this.leaveSel(); }
  _key(e) {
    if (!this.isOpen()) return; const typing = e.target === this.search;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); if (typing && this.search.value) { this.search.value = ""; this._list(); } else if (this.quiz) this.endQuiz(); else if (this.sel) this.leaveSel(); else this.close(); return; }
    if (e.ctrlKey || e.metaKey) return; if (typing) { e.stopImmediatePropagation(); return; }
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (a) { e.preventDefault(); this._to({ x: this.v.x + (a[0] * 160) / this.v.s, y: this.v.y + (a[1] * 160) / this.v.s, s: this.v.s }, 420); } else if (/^[+=_-]$/.test(e.key)) this.zoom = { s: this._lim((this.zoom?.s || this.v.s) * (/[-_]/.test(e.key) ? 1 / 1.4 : 1.4)), mx: 0, my: 0 };
    e.stopImmediatePropagation(); // the map's keys rest while the book is open
  }
}
