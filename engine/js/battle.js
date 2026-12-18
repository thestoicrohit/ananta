// battle.js — the field of Kurukṣetra, day by day. Each army is a few hundred lights standing in the formation the
// Mahābhārata names for that day. The shapes are drawings after the names; where the text names none, the army stands in
// plain ranks and the label says so. Nothing here is to scale except the two hosts' sizes to each other (eleven to seven).
const TAU = Math.PI * 2;
const GOLD = "#f2c777", ROSE = "#e0736a";

// name, what it means (en), name, what it means (hi)
export const ARRAYS = {
  vajra: ["Vajra", "the thunderbolt", "वज्र", "इंद्र का वज्र"], krauncha: ["Krauñca", "the crane", "क्रौंच", "क्रौंच पक्षी"],
  garuda: ["Garuḍa", "the great eagle", "गरुड़", "विशाल गरुड़"], halfmoon: ["Ardhacandra", "the half-moon", "अर्धचंद्र", "आधा चाँद"],
  makara: ["Makara", "the sea-beast", "मकर", "समुद्री जीव"], shyena: ["Śyena", "the hawk", "श्येन", "बाज़"],
  mandala: ["Maṇḍala", "the circle", "मंडल", "गोल घेरा"], ocean: ["Like the ocean", "wave behind wave", "सागर जैसा", "लहर पर लहर"],
  shringataka: ["Śṛṅgāṭaka", "the horned array", "शृंगाटक", "सींगों वाला व्यूह"], sarvatobhadra: ["Sarvatobhadra", "safe on every side", "सर्वतोभद्र", "हर ओर से सुरक्षित"],
  shakata: ["Śakaṭa", "the cart", "शकट", "गाड़ी"], chakra: ["Cakravyūha", "the wheel", "चक्रव्यूह", "पहिया"],
  chakrashakata: ["Cart, lotus and needle", "one hidden inside another", "शकट, पद्म और सूची", "एक के भीतर दूसरा"],
  brihaspati: ["After Bṛhaspati's plan", "wings beyond wings", "बृहस्पति की रचना", "पंखों के आगे पंख"], three: ["Three divisions", "one host in three bodies", "तीन दल", "एक सेना, तीन भाग"],
  "-": ["In ranks", "the text names no shape", "पंक्तियों में", "ग्रंथ ने नाम नहीं दिया"],
};

// ---- shapes: x runs towards the enemy, y across the line, both about -1…1 ----
const ell = (cx, cy, rx, ry, a = 0) => { const c = Math.cos(a), s = Math.sin(a); return (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry; return u * u + v * v <= 1; }; };
const poly = (...p) => (x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
const any = (...f) => (x, y) => f.some((g) => g(x, y));
const both = (...p) => any(poly(...p), poly(...p.map(([x, y]) => [x, -y]))); // a wing, and its twin
const SHAPE = {
  "-": (x, y) => Math.abs(y) < 0.95 && Math.abs(x) < 0.42 && Math.abs(((x + 1) * 5) % 1 - 0.5) < 0.36,
  vajra: any(poly([-0.95, 0], [-0.6, -0.14], [0.6, -0.14], [1, 0], [0.6, 0.14], [-0.6, 0.14]), both([0.1, 0.12], [0.35, 0.5], [0.8, 0.3], [0.5, 0.62], [0.2, 0.64]), both([-0.1, 0.12], [-0.35, 0.5], [-0.8, 0.3], [-0.5, 0.62], [-0.2, 0.64])),
  krauncha: any(poly([1, 0], [0.74, -0.05], [0.74, 0.05]), ell(0.68, 0, 0.1, 0.09), poly([0.62, -0.045], [0.15, -0.1], [0.15, 0.1], [0.62, 0.045]), ell(-0.1, 0, 0.34, 0.2), both([0.16, 0.1], [0.05, 0.6], [-0.18, 0.95], [-0.34, 0.88], [-0.3, 0.14]), both([-0.4, 0.02], [-0.95, 0.07], [-0.95, 0.14], [-0.4, 0.1])),
  garuda: any(poly([0.95, 0], [0.66, -0.09], [0.66, 0.09]), ell(0.56, 0, 0.15, 0.14), ell(0.02, 0, 0.46, 0.23), both([0.3, 0.15], [0.44, 0.6], [0.2, 1], [-0.12, 1], [-0.22, 0.6], [-0.28, 0.15]), poly([-0.38, -0.08], [-0.92, -0.34], [-0.82, 0], [-0.92, 0.34], [-0.38, 0.08])),
  shyena: any(poly([1, 0], [0.7, -0.07], [0.7, 0.07]), ell(0.6, 0, 0.14, 0.11), ell(0.12, 0, 0.44, 0.17), both([0.42, 0.1], [0.2, 0.55], [-0.5, 0.98], [-0.3, 0.5], [-0.12, 0.12]), poly([-0.26, -0.06], [-0.85, -0.2], [-0.85, 0.2], [-0.26, 0.06])),
  halfmoon: (x, y) => Math.hypot(x + 0.15, y) < 0.95 && Math.hypot(x - 0.36, y) > 0.85 && x < 0.72,
  makara: any(both([0.4, 0.04], [0.98, 0.16], [0.9, 0.27], [0.34, 0.3]), ell(0.1, 0, 0.44, 0.31), ell(-0.36, 0, 0.32, 0.18), both([-0.6, 0.02], [-0.98, 0.42], [-0.78, 0.04]), both([0.06, 0.26], [-0.12, 0.56], [-0.24, 0.5], [-0.14, 0.22])),
  ocean: (x, y) => { const w = x - 0.09 * Math.sin(y * 9); return Math.abs(y) < 1 && w > -0.72 && w < 0.72 && Math.abs(((w + 1) * 3.4) % 1 - 0.5) < 0.32; },
  shringataka: any(both([-0.2, 0.2], [0.3, 0.38], [0.98, 0.72], [0.42, 0.78], [-0.2, 0.62]), ell(-0.2, 0, 0.3, 0.42), poly([-0.4, -0.3], [-0.95, 0], [-0.4, 0.3])),
  shakata: any(poly([0.15, -0.46], [-0.75, -0.46], [-0.75, 0.46], [0.15, 0.46]), poly([0.15, -0.34], [0.96, -0.05], [0.96, 0.05], [0.15, 0.34]), ell(-0.3, 0.7, 0.24, 0.17), ell(-0.3, -0.7, 0.24, 0.17)),
  brihaspati: any(poly([0.7, -0.2], [0.1, -0.26], [0.1, 0.26], [0.7, 0.2]), both([0.4, 0.34], [-0.05, 0.36], [-0.05, 0.62], [0.4, 0.56]), both([0.14, 0.7], [-0.3, 0.7], [-0.3, 0.98], [0.14, 0.94]), poly([-0.1, -0.2], [-0.7, -0.3], [-0.7, 0.3], [-0.1, 0.2])),
  three: any(ell(0.12, 0, 0.34, 0.24), ell(-0.08, 0.68, 0.34, 0.24), ell(-0.08, -0.68, 0.34, 0.24)),
};
// shapes made of lines of men: rings, squares, spokes; each a curve walked from 0 to 1, with its length
const arc = (r, cut = 0) => [TAU * r * (1 - cut), (t) => { const a = Math.PI * cut + TAU * (1 - cut) * t; return [Math.cos(a) * r, Math.sin(a) * r]; }];
const square = (r) => [8 * r, (t) => { const u = (t * 4) % 1, k = Math.floor(t * 4) % 4, a = -r + 2 * r * u; return [[r, a], [-a, r], [-r, -a], [a, -r]][k]; }];
const petals = (cx, r) => [TAU * r * 1.9, (t) => { const a = t * TAU, q = r * (0.62 + 0.38 * Math.abs(Math.cos(a * 4))); return [cx + Math.cos(a) * q, Math.sin(a) * q]; }];
const line = (a, b) => [Math.hypot(b[0] - a[0], b[1] - a[1]), (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]];
const spoke = (a) => [0.62, (t) => { const r = 0.38 + 0.52 * t, q = a + t * 0.5; return [Math.cos(q) * r, Math.sin(q) * r]; }];
const LINES = {
  "-": [0.4, 0.24, 0.08, -0.08, -0.24, -0.4].map((x) => line([x, -0.95], [x, 0.95])),
  chakra: [arc(0.97, 0.05), arc(0.9, 0.06), arc(0.63, 0.07), arc(0.36, 0.1), ...Array.from({ length: 8 }, (_, i) => spoke(((i + 0.5) / 8) * TAU)), arc(0.12)],
  mandala: [arc(0.98), arc(0.9), arc(0.68), arc(0.6), arc(0.38), arc(0.3), arc(0.08)], sarvatobhadra: [square(0.88), square(0.8), square(0.56), square(0.48), square(0.25), square(0.06)],
  chakrashakata: [line([0.98, -0.42], [0.98, 0.42]), line([0.9, -0.46], [0.9, 0.46]), line([0.82, -0.5], [0.82, 0.5]), line([0.74, -0.54], [0.74, 0.54]), line([0.66, -0.54], [0.66, 0.54]), petals(-0.18, 0.62), petals(-0.18, 0.5), petals(-0.18, 0.34), line([0.14, 0.02], [-0.98, 0.02]), line([0.14, -0.03], [-0.98, -0.03])],
};
// n places inside a shape, in ranks, front rank first
const stood = new Map();
function places(key, n) {
  const id = key + n; if (stood.has(id)) return stood.get(id); const f = SHAPE[key] || SHAPE["-"], L = LINES[key]; if (L) { const all = L.reduce((a, c) => a + c[0], 0), out = []; for (let i = 0; i < n; i++) { let d = ((i + 0.5) / n) * all, j = 0; while (j < L.length - 1 && d > L[j][0]) d -= L[j++][0]; out.push(L[j][1](Math.min(1, d / L[j][0]))); } stood.set(id, out); return out; } let lo = 0.01, hi = 0.3, best = [];
  for (let k = 0; k < 18; k++) {
    const d = (lo + hi) / 2, got = []; let row = 0;
    for (let x = -1; x <= 1; x += d * 0.87, row++) for (let y = -1 + (row % 2) * d * 0.5; y <= 1; y += d) if (f(x, y)) got.push([x, y]);
    if (got.length >= n) { best = got; lo = d; } else hi = d;
  }
  if (best.length > n) { const step = best.length / n; best = Array.from({ length: n }, (_, i) => best[Math.floor(i * step)]); }
  while (best.length < n) best.push(best[best.length % Math.max(1, best.length)] || [0, 0]);
  best.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]) || a[0] - b[0]); stood.set(id, best); return best;
}

// Who crosses the field on the days one person decides: path inside the enemy's array, x towards its rear
const HEROES = {
  13: { id: "abhimanyu", side: 1, path: [[1.5, 0], [0.98, 0], [0.7, 0.42], [0.1, 0.66], [-0.5, 0.36], [-0.46, -0.28], [0.02, -0.36], [0.2, -0.04], [0, 0]], stay: true },
  14: { id: "arjuna", side: 1, path: [[1.6, 0.1], [0.98, 0.12], [0.72, -0.2], [0.35, 0.1], [-0.05, -0.24], [-0.5, 0.12], [-0.92, 0]] },
  6: { id: "bhima", side: 1, path: [[1.5, 0.3], [0.7, 0.1], [0.2, -0.1], [-0.2, 0.06]] },
  3: { id: "krishna", side: 1, path: [[1.6, 0], [1.28, 0.02], [1.12, 0]] }, 9: { id: "krishna", side: 1, path: [[1.6, 0], [1.28, 0.02], [1.12, 0]] },
  17: { id: "arjuna", side: 1, path: [[1.5, -0.1], [1.1, 0]] }, 10: { id: "shikhandi", side: 1, path: [[1.6, 0], [1.15, 0]] },
};

const round = (p) => { const out = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push([f(0), f(1)]); } } out.push(p.at(-1)); return out; };

export class Battle {
  constructor() { this.N = { p: 350, k: 550 }; this.dots = null; this.day = null; this.arrows = []; this.t0 = 0; }
  // the host thins as the days pass, the Kauravas' faster; on the last day a handful are left
  _left(side, n) { return side === "k" ? 1 - 0.78 * Math.pow(Math.max(0, n - 1) / 17, 2.4) : 1 - 0.7 * Math.pow(Math.max(0, n - 1) / 17, 2.4); }
  set(day, now, still) {
    if (this.day === day) return; const first = !this.dots; this.day = day; this.t0 = now; this.arrows = [];
    if (first) this.dots = { p: [], k: [] };
    for (const s of ["p", "k"]) {
      const all = this.N[s], live = Math.round(all * this._left(s, day.n)), at = places(day[s], live), D = this.dots[s];
      for (let i = 0; i < all; i++) {
        const d = D[i] || (D[i] = { x: 0, y: 0, a: 0, seed: (i * 0.6180339) % 1 }), q = at[i];
        d.fx = first ? -1.6 - d.seed * 0.6 : d.x; d.fy = first ? (d.seed * 2 - 1) : d.y; d.fa = first ? 0 : d.a;
        d.tx = q ? q[0] : d.fx - 0.5; d.ty = q ? q[1] : d.fy * 1.2; d.ta = q ? 1 : 0; if (still) { d.fx = d.tx; d.fy = d.ty; d.fa = d.ta; }
      }
    }
  }
  _glow(s) { // a soft light each man stands in, drawn once
    this.lit ||= {}; if (this.lit[s]) return this.lit[s]; const v = document.createElement("canvas"); v.width = v.height = 48; const g = v.getContext("2d"), q = g.createRadialGradient(24, 24, 0, 24, 24, 24), rgb = s === "p" ? "242,190,104" : "224,96,86"; q.addColorStop(0, `rgba(${rgb},0.2)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 48, 48); return (this.lit[s] = v);
  }
  clear() { this.day = null; this.dots = null; this.arrows = []; }

  // box: the part of the canvas the field has to itself. T(en, hi) chooses the language, nameOf(id) the person's name
  draw(c, box, now, { T, nameOf, colorOf, still, fade = 1, font }) {
    const day = this.day; if (!day) return; const { x: X, y: Y, w: W, h: H } = box, age = still ? 99 : (now - this.t0) / 1000, small = W < 560 || H < 430, night = day.night, cy = Y + H * (small ? 0.52 : 0.5);
    const R = Math.min(W * 0.205, H * (small ? 0.27 : 0.3)), march = still ? 1 : Math.min(1, age / 5), gap = W * (0.27 - 0.025 * march), cx = { p: X + W / 2 - gap, k: X + W / 2 + gap };
    c.save(); c.globalAlpha = fade;
    // the sky of that hour, the sun on its way, the plain
    const sky = c.createLinearGradient(0, Y, 0, Y + H); const dusk = day.n === 14 && !night;
    for (const [p, col] of night ? [[0, "#070a1c"], [0.6, "#0c1026"], [1, "#1a1420"]] : dusk ? [[0, "#191433"], [0.5, "#4a2638"], [1, "#2a1a20"]] : [[0, "#10162e"], [0.5, "#2a2338"], [1, "#2b2022"]]) sky.addColorStop(p, col);
    c.fillStyle = sky; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    const sun = night ? 0.72 : dusk ? Math.min(0.97, 0.7 + age * 0.018) : 0.2 + 0.6 * ((age / 40) % 1), sx = X + W * sun, sy = Y + H * (night ? 0.2 : 0.16) + Math.pow(Math.abs(sun - 0.5) * 2, 2) * H * 0.12, sr = small ? 10 : 15;
    const g = c.createRadialGradient(sx, sy, 0, sx, sy, sr * 9); g.addColorStop(0, night ? "rgba(214,224,255,0.34)" : "rgba(255,196,120,0.42)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(sx - sr * 9, sy - sr * 9, sr * 18, sr * 18);
    c.fillStyle = night ? "#dfe6ff" : "#ffd9a0"; c.beginPath(); c.arc(sx, sy, sr * 0.8, 0, TAU); c.fill();
    const dust = c.createRadialGradient(X + W / 2, cy, 0, X + W / 2, cy, W * 0.5); dust.addColorStop(0, night ? "rgba(255,150,70,0.13)" : "rgba(240,180,120,0.16)"); dust.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = dust; c.fillRect(0, cy - H * 0.5, c.canvas.width, H);

    // the two hosts
    const k = still ? 1 : 1 - Math.pow(1 - Math.min(1, age / 2.6), 3), size = Math.max(0.95, R / 112), at = { p: [], k: [] };
    for (const s of ["p", "k"]) {
      const dir = s === "p" ? 1 : -1, col = s === "p" ? GOLD : ROSE; c.fillStyle = col;
      for (const d of this.dots[s]) {
        d.x = d.fx + (d.tx - d.fx) * k; d.y = d.fy + (d.ty - d.fy) * k; d.a = d.fa + (d.ta - d.fa) * k; if (d.a < 0.02) continue;
        const b = still || !day.n ? 0 : Math.sin(now / 420 + d.seed * 40) * 0.9, x = cx[s] + dir * d.x * R + b * 0.5, y = cy + d.y * R + b; at[s].push([x, y]);
        c.globalAlpha = fade * d.a * (night ? 0.55 + 0.45 * Math.sin(now / 130 + d.seed * 99) * (d.seed > 0.5) : 0.72 + d.seed * 0.28); const z = size * 9; c.drawImage(this._glow(s), x - z, y - z, z * 2, z * 2); c.beginPath(); c.arc(x, y, size * (0.8 + d.seed * 0.5), 0, TAU); c.fill();
      }
      const halo = c.createRadialGradient(cx[s], cy, 0, cx[s], cy, R * 1.4); halo.addColorStop(0, s === "p" ? "rgba(242,199,119,0.13)" : "rgba(224,115,106,0.14)"); halo.addColorStop(1, "rgba(0,0,0,0)"); c.globalAlpha = fade; c.fillStyle = halo; c.fillRect(cx[s] - R * 1.4, cy - R * 1.4, R * 2.8, R * 2.8);
    }
    // arrows between them; none before the first day
    if (day.n && !still && age > 2.6) {
      if (this.arrows.length < (small ? 9 : 18) && Math.random() < 0.35) { const s = Math.random() < 0.5 ? "p" : "k", a = at[s], b = at[s === "p" ? "k" : "p"]; if (a.length && b.length) this.arrows.push({ a: a[(Math.random() * a.length) | 0], b: b[(Math.random() * b.length) | 0], t: now, d: 900 + Math.random() * 700, h: 0.12 + Math.random() * 0.2, s }); }
      c.lineWidth = 1.1; c.lineCap = "round";
      this.arrows = this.arrows.filter((r) => { const t = (now - r.t) / r.d; if (t >= 1) return false; const P = (u) => [r.a[0] + (r.b[0] - r.a[0]) * u, r.a[1] + (r.b[1] - r.a[1]) * u - Math.sin(u * Math.PI) * H * r.h], p = P(t), q = P(Math.max(0, t - 0.06)); c.globalAlpha = fade * 0.8 * Math.sin(t * Math.PI); c.strokeStyle = r.s === "p" ? "#ffe3ab" : "#ffb3a8"; c.beginPath(); c.moveTo(...q); c.lineTo(...p); c.stroke(); return true; });
    }
    c.globalAlpha = fade; c.textAlign = "center"; c.textBaseline = "alphabetic";
    const say = (text, x, y, fs, col, w = 500) => { c.font = `${w} ${fs}px ${font}`; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgba(14,12,24,0.75)"; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); };
    const star = (x, y, r, col) => { const q = c.createRadialGradient(x, y, 0, x, y, r * 5); q.addColorStop(0, col); q.addColorStop(0.25, col + "66"); q.addColorStop(1, col + "00"); c.fillStyle = q; c.beginPath(); c.arc(x, y, r * 5, 0, TAU); c.fill(); c.fillStyle = "#fff8e8"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
    // whose day it is
    const hero = HEROES[day.night ? 0 : day.n];
    if (hero && age > 2.6) {
      const u = still ? 1 : Math.min(1, (age - 2.6) / (hero.path.length * 1.1)), pts = round(hero.path).map(([x, y]) => [cx.k - x * R, cy + y * R]), L = (pts.length - 1) * u, i = Math.min(pts.length - 2, Math.floor(L)), f = L - i, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
      c.strokeStyle = "rgba(255,240,205,0.75)"; c.lineWidth = 2; c.beginPath(); pts.slice(0, i + 1).forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); c.lineTo(x, y); c.stroke(); star(x, y, small ? 2.8 : 3.6, colorOf(hero.id)); say(nameOf(hero.id), x, y - 14, small ? 12 : 14, "#fff3d6", 600);
    }
    // the names: who stands where, in what shape, under whom
    const fs = small ? 12 : 14, low = Math.min(Y + H - (small ? 22 : 44), cy + R + (small ? 24 : 40)), tag = (s, who) => { const a = ARRAYS[day[s]], x = cx[s]; const top = cy - R - (small ? 12 : 22), lead = day.n && (s === "k" ? day.lead : "dhrishtadyumna"); say(T(who[0], who[1]), x, top - (small || !lead ? 0 : 19), small ? fs : 17, s === "p" ? GOLD : "#f19a92", 600); if (lead && !small) say(T(`under ${nameOf(lead)}`, `सेनापति ${nameOf(lead)}`), x, top, 13, "#c3c6d4"); say(T(a[0], a[2]), x, low, small ? 14 : 19, "#f6eeda", 600); say(T(a[1], a[3]), x, low + (small ? 15 : 20), small ? 11 : 13, "#c3c6d4"); };
    tag("p", ["Pāṇḍavas", "पांडव"]); tag("k", ["Kauravas", "कौरव"]);
    c.restore();
  }
}
