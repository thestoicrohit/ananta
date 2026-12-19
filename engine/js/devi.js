// devi.js — the stage of the Devī Māhātmya (epic.js). The text gives no road to follow: it happens in the sky, on a snow
// mountain, and on a sea at the end of time. So the land gives way to a field of light. The Goddess is a radiance, the gods
// and demons are stars, and what they do is drawn with sparks. Nothing here is a portrait, and every number is a drawing's.
const TAU = Math.PI * 2, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (t) => 1 - Math.pow(1 - clamp(t), 3), smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const GOLD = "#ffd78a", RED = "#ff6a55", EMBER = "#ff9a5c", ASH = "#8d8f9c";

// ---- the forms of Mahiṣa: x and y from -1 to 1, y downwards ----
const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const poly = (...p) => (x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
const any = (...f) => (x, y) => f.some((g) => g(x, y)), twin = (f) => (x, y) => f(Math.abs(x), y), but = (f, ...holes) => (x, y) => f(x, y) && !holes.some((g) => g(x, y));
const eyes = (x, y, r) => twin(ell(x, y, r, r * 0.8));
export const FORMS = {
  buffalo: but(any(but(ell(0, -0.3, 1, 0.62), ell(0, -0.52, 0.82, 0.6)), ell(0, 0.28, 0.3, 0.42), ell(0, 0.66, 0.22, 0.2), twin(ell(0.4, 0.12, 0.17, 0.07))), eyes(0.14, 0.2, 0.06), twin(ell(0.08, 0.7, 0.04, 0.05))),
  lion: but((x, y) => { const r = Math.hypot(x, y * 0.94), a = Math.atan2(y, x); return r < 0.4 || twin(ell(0.34, -0.36, 0.12, 0.12))(x, y) || (r > 0.54 && r < 0.84 + 0.14 * Math.cos(a * 14)); }, eyes(0.16, -0.1, 0.07), twin(poly([-0.01, 0.08], [0.1, 0.08], [-0.01, 0.2])), twin(poly([0, 0.25], [0.2, 0.2], [0.2, 0.27], [0, 0.32]))),
  man: any(ell(0, -0.66, 0.13, 0.16), poly([-0.28, -0.46], [0.28, -0.46], [0.18, 0.12], [-0.18, 0.12]), poly([-0.18, 0.12], [0.02, 0.12], [-0.12, 0.95], [-0.28, 0.95]), poly([-0.02, 0.12], [0.18, 0.12], [0.34, 0.95], [0.18, 0.95]), poly([0.2, -0.46], [0.3, -0.36], [0.62, -0.56], [0.56, -0.66]), poly([0.54, -0.54], [0.62, -0.6], [0.98, -0.98], [0.94, -1]), poly([-0.28, -0.46], [-0.2, -0.32], [-0.46, 0.02], [-0.56, -0.04]), ell(-0.56, 0.04, 0.2, 0.24)),
  elephant: but(any(ell(0, -0.2, 0.34, 0.44), twin(ell(0.66, -0.2, 0.32, 0.48)), poly([-0.17, 0.1], [0.17, 0.1], [0.12, 0.6], [0.24, 0.86], [0.16, 0.96], [-0.02, 0.74], [-0.1, 0.55]), twin(poly([0.19, 0.16], [0.28, 0.12], [0.42, 0.5], [0.36, 0.52]))), eyes(0.2, -0.12, 0.05), twin((x, y) => Math.abs(x - 0.345) < 0.025)),
};
const N = 620, cloud = {}; // each form as the same number of sparks, so that one can turn into the next
const sparks = (id) => { if (cloud[id]) return cloud[id]; const out = []; for (let i = 0; out.length < N && i < 60000; i++) { const x = rnd(i, 3) * 2 - 1, y = rnd(i, 4) * 2 - 1; if (FORMS[id](x, y)) out.push([x, y]); } return (cloud[id] = out); };

// who stands in the sky when the gods give their light, and what each gave (chapter 2)
const GODS = ["shiva", "vishnu", "brahma", "indra", "agni", "vayu", "varuna", "yama", "surya", "chandra", "kubera"];
const GIFT = [["shiva", "the trident", "त्रिशूल"], ["vishnu", "the discus", "चक्र"], ["varuna", "the conch", "शंख"], ["agni", "the spear", "शक्ति"], ["vayu", "the bow", "धनुष"], ["indra", "the thunderbolt", "वज्र"], ["yama", "the rod", "दंड"], ["surya", "his rays", "किरणें"], ["himavan", "the lion", "सिंह"], ["ananta-shesha", "a serpent necklace", "नागहार"], ["brahma", "the water-pot", "कमंडलु"], ["kubera", "the cup", "मधु-पात्र"]];
const SEVEN = ["brahmani", "maheshvari", "kaumari", "vaishnavi", "varahi", "indrani"], NAR = ["Nārasiṃhī", "नारसिंही", "#f0a860"];
const AGAIN = [["vindhyavasini", 0], ["Raktadantikā", "रक्तदंतिका", "#ff7d6a"], ["Śatākṣī", "शताक्षी", "#9fc4ff"], ["shakambhari", 0], ["Bhīmā", "भीमा", "#c7a0ff"], ["bhramari", 0]];
const SKY = { night: ["#060a1e", "#0f1230", "#1a1830"], blaze: ["#150c22", "#38182c", "#51251f"], snow: ["#0a1230", "#1c2a55", "#3a4672"], sea: ["#04091a", "#071a33", "#0a2c48"], dawn: ["#1b1c46", "#6a4460", "#c98258"], clear: ["#0d1c44", "#2c5388", "#7fa3c4"], blood: ["#12081a", "#330f20", "#4c1418"], violet: ["#0c0a26", "#241a4c", "#3c2858"] };
const ACT = { forest: "night", ocean: "sea", wrestle: "sea", lights: "violet", gifts: "violet", host: "blaze", shapes: "blaze", fall: "blaze", hymn: "dawn", river: "snow", messenger: "snow", ash: "snow", brow: "blood", mothers: "violet", drops: "blood", second: "blood", one: "violet", sky: "clear", again: "dawn", reading: "night", bank: "dawn" };
export const ACTS = Object.keys(ACT), NAMED = [...GODS, ...GIFT.map((g) => g[0]), ...SEVEN, ...AGAIN.filter((a) => !a[1]).map((a) => a[0])];

export class DeviStage {
  constructor() { this.act = this.was = null; this.t0 = 0; }
  set(act, now) { if (act === this.act) return; this.was = this.act && { act: this.act, t0: this.t0 }; this.act = act; this.t0 = now; }
  clear() { this.act = this.was = null; }
  _glow(col) { // a spark's soft light, painted once for each colour
    this.glows ||= new Map(); let cv = this.glows.get(col); if (cv) return cv; cv = document.createElement("canvas"); cv.width = cv.height = 32;
    const c = cv.getContext("2d"), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "#fff8e8"); g.addColorStop(0.16, col); g.addColorStop(0.42, col + "55"); g.addColorStop(1, col + "00"); c.fillStyle = g; c.fillRect(0, 0, 32, 32); this.glows.set(col, cv); return cv;
  }
  draw(c, B, now, o) { // the last scene stays behind the new one while it fades in
    if (!this.act) return; const p = this.was && !o.still ? clamp((now - this.t0) / 700) : 1; if (p < 1) this._scene(c, B, now, { ...o, ...this.was, fade: 1 }); else this.was = null; this._scene(c, B, now, { ...o, act: this.act, t0: this.t0, fade: p });
  }
  _scene(c, B, now, { T, nameOf, colorOf, still, fade, font, act, t0 }) {
    const age = still ? 60 : Math.max(0, now - t0) / 1000, small = B.w < 560 || B.h < 430, cx = B.x + B.w / 2, cy = B.y + B.h * 0.5, ux = Math.min(B.w * 0.45, B.h * 0.72), uy = Math.min(B.h * 0.42, B.w * 0.6), k = Math.max(0.55, Math.min(1.2, Math.min(ux, uy) / 280));
    const X = (x) => cx + x * ux, Y = (y) => cy + y * uy, beat = still ? 0 : now / 1000, taken = []; c.save(); c.globalAlpha = fade;
    const g = c.createLinearGradient(0, B.y, 0, B.y + B.h); SKY[ACT[act]].forEach((col, i) => g.addColorStop(i / 2, col)); c.fillStyle = g; c.fillRect(0, 0, innerWidth, innerHeight);
    const al = (v) => { c.globalAlpha = fade * clamp(v); };
    const spark = (x, y, r, col, a = 1) => { if (a <= 0.02) return; al(a); c.drawImage(this._glow(col), x - r * 4, y - r * 4, r * 8, r * 8); };
    const halo = (x, y, r, col, a) => { if (a <= 0.01) return; al(a); const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, col + "00"); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); };
    const say = (text, x, y, col = "#f3e6c8", a = 1, fs = small ? 11.5 : 14) => {
      if (a < 0.05) return; c.font = `600 ${fs}px ${font}`; const w = c.measureText(text).width / 2; x = Math.max(B.x + w + 6, Math.min(B.x + B.w - w - 6, x)); y = Math.max(B.y + fs + 4, Math.min(B.y + B.h - 6, y)); const b = [x - w - 3, y - fs, x + w + 3, y + 4]; if (taken.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return; taken.push(b);
      al(a); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = "rgba(9,10,26,0.78)"; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y);
    };
    const star = (x, y, id, { r = 4.5, a = 1, col, label = true, up = true } = {}) => { const q = col || colorOf(id); spark(x, y, r * k * 1.5, q, a); if (label) say(nameOf(id).replace(/\s*\(.*\)$/, ""), x, up ? y - 13 * k - 4 : y + 13 * k + 12, q, a); };
    const ring = (x, y, r, col, a, w = 2) => { if (a <= 0.02 || r <= 0) return; al(a); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
    const streak = (x0, y0, x1, y1, t, col, a = 1, w = 1.6) => { if (t <= 0 || t >= 1) return; const s = Math.max(0, t - 0.16); al(a * Math.sin(t * Math.PI)); c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(mix(x0, x1, s), mix(y0, y1, s)); c.lineTo(mix(x0, x1, t), mix(y0, y1, t)); c.stroke(); };
    // the Goddess: a light with many arms of light
    const goddess = (x, y, p = 1, { col = GOLD, arms = 18, id, label = true } = {}) => {
      if (p <= 0.02) return; const R = 92 * k * p * (1 + 0.04 * Math.sin(beat * 1.7)); halo(x, y, R * 1.9, col, 0.42 * p); c.save(); c.translate(x, y); c.rotate(beat * 0.07); c.globalCompositeOperation = "lighter"; al(0.5 * p); c.fillStyle = col;
      for (let i = 0; i < arms; i++) { const a = (i / arms) * TAU, l = R * (i % 2 ? 0.78 : 1.06); c.beginPath(); c.moveTo(Math.cos(a - 0.4) * R * 0.1, Math.sin(a - 0.4) * R * 0.1); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.lineTo(Math.cos(a + 0.4) * R * 0.1, Math.sin(a + 0.4) * R * 0.1); c.fill(); } c.restore();
      spark(x, y, 11 * k * p, col, 1); if (label && id) say(nameOf(id).replace(/\s*\(.*\)$/, ""), x, y + R * 0.96 + 16, "#fff0cc", p, small ? 14 : 18);
    };
    const lion = (x, y, a = 1) => { spark(x, y, 6 * k, "#ffb54d", a); for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU + beat * 0.5; spark(x + Math.cos(t) * 9 * k, y + Math.sin(t) * 9 * k, 1.6 * k, "#ffcf7a", a * 0.8); } };
    const peaks = (base = 0.72, high = 0.5, col = "#131a38") => {
      for (const [s, f, tone] of [[0.6, 11, "#232d58"], [1, 7, col]]) {
        const top = (i) => Y(base - (1 - s) * 0.14 - (i % 2 ? high * (0.45 + 0.55 * rnd(i, f)) * s : 0.06)), px = (i) => B.x + (B.w * i) / (f * 2); al(1); c.fillStyle = tone; c.beginPath(); c.moveTo(B.x - 20, B.y + B.h + 20); for (let i = 0; i <= f * 2; i++) c.lineTo(px(i), top(i)); c.lineTo(B.x + B.w + 20, B.y + B.h + 20); c.fill();
        c.fillStyle = "rgba(232,240,255,0.75)"; for (let i = 1; i <= f * 2; i += 2) { const x = px(i), y = top(i), t = 0.26, zig = [[-t, 0], [-t * 0.45, 0.06], [0, -0.03], [t * 0.4, 0.05], [t, 0]]; c.beginPath(); c.moveTo(x, y); c.lineTo(mix(x, px(i - 1), t), mix(y, top(i - 1), t)); for (const [u, v] of zig.slice(1, 4)) c.lineTo(x + u * (B.w / (f * 2)), mix(y, (top(i - 1) + top(i + 1)) / 2, t + v)); c.lineTo(mix(x, px(i + 1), t), mix(y, top(i + 1), t)); c.fill(); }
      }
    };
    const heavens = (n, a = 0.7) => { for (let i = 0; i < n; i++) spark(B.x + rnd(i, 40) * B.w, B.y + rnd(i, 41) * B.h * 0.8, 0.5 + rnd(i, 42) * 0.7, "#cfdcff", a * (0.4 + 0.5 * Math.abs(Math.sin(beat * (0.3 + rnd(i, 43)) + i)))); };
    const trees = () => { for (let i = 0; i < 26; i++) { const x = B.x + ((i + rnd(i, 50)) / 26) * B.w, h = (0.34 + rnd(i, 51) * 0.4) * uy, y = B.y + B.h; al(0.92); c.fillStyle = i % 2 ? "#0a1a1a" : "#0d2220"; c.beginPath(); c.moveTo(x, y - h - uy * 0.2); c.lineTo(x + h * 0.26, y); c.lineTo(x - h * 0.26, y); c.fill(); } };
    const sea = (top) => { for (let j = 0; j < 7; j++) { al(0.2 + j * 0.07); c.strokeStyle = "#69b4d6"; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i <= 40; i++) { const x = B.x + (B.w * i) / 40, y = Y(top + j * 0.11) + Math.sin(i * 0.55 + beat * (0.5 + j * 0.08) + j * 2) * 4 * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } };
    const horde = (n, inner, gone = 0, spin = 0.05) => { for (let i = 0; i < n; i++) { if (rnd(i, 60) < gone) continue; const a = rnd(i, 61) * TAU + beat * spin * (0.5 + rnd(i, 62)), r = inner + (1.15 - inner) * Math.sqrt(rnd(i, 63)) + 0.02 * Math.sin(beat * 2 + i); spark(X(Math.cos(a) * r), Y(Math.sin(a) * r), 1.5 * k + rnd(i, 64), i % 5 ? RED : EMBER, 0.85); } };
    const gods = () => GODS.map((id, i) => { const a = -Math.PI / 2 + ((i + 0.5) / GODS.length - 0.5) * TAU * 0.86, x = X(Math.cos(a) * 0.95), y = Y(Math.sin(a) * 0.86); star(x, y, id, { r: 3.6, up: Math.sin(a) < 0.3 }); return [x, y, colorOf(id)]; });

    const A = {
      forest: () => {
        heavens(60); trees(); const x = X(0), y = Y(0.28); halo(x, y, 130 * k, "#ffb765", 0.4 + 0.05 * Math.sin(beat * 5)); spark(x, y, 5 * k, "#ffc878", 1); star(X(0), Y(0.02), "medhas"); star(X(-0.42), Y(0.36), "suratha", { a: ease(age / 2) }); star(X(0.42), Y(0.36), "samadhi-vaishya", { a: ease(age / 2 - 0.4) });
        goddess(X(0), Y(-0.62), 0.34 * ease((age - 2) / 5), { label: false });
      },
      ocean: () => {
        sea(0.4); const wake = smooth((age - 3) / 4), vx = X(0), vy = Y(0.26), lx = X(0.1), ly = Y(-0.44); // the serpent's coils, the sleeper, the lotus on its stalk
        al(0.9); c.strokeStyle = "#a9c9e8"; c.lineWidth = 7 * k; c.lineCap = "round"; for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(vx, vy + (14 + j * 13) * k, (120 + j * 20) * k, (16 + j * 3) * k, 0, 0.12, Math.PI - 0.12); c.stroke(); }
        c.lineWidth = 4 * k; for (let i = 0; i < 7; i++) { const a = Math.PI * (0.42 + i * 0.09); c.beginPath(); c.moveTo(vx - 118 * k, vy + 12 * k); c.quadraticCurveTo(vx - 158 * k, vy - 30 * k, vx - 112 * k + Math.cos(a) * 62 * k, vy - 26 * k - Math.sin(a) * 50 * k); c.stroke(); c.fillStyle = "#cfe4f7"; c.beginPath(); c.ellipse(vx - 112 * k + Math.cos(a) * 62 * k, vy - 26 * k - Math.sin(a) * 50 * k, 6.5 * k, 4.4 * k, -a, 0, TAU); c.fill(); }
        halo(vx, vy, 80 * k, "#4f8fe8", 0.35 + 0.35 * wake); al(0.8); c.strokeStyle = "#8fbf8a"; c.lineWidth = 2.4 * k; c.beginPath(); c.moveTo(vx, vy); c.quadraticCurveTo(X(0.2), Y(-0.1), lx, ly + 10 * k); c.stroke();
        al(0.95); c.fillStyle = "#e7a3bf"; for (let i = 0; i < 7; i++) { c.save(); c.translate(lx, ly + 12 * k); c.rotate((i - 3) * 0.36); c.beginPath(); c.ellipse(0, -13 * k, 5 * k, 15 * k, 0, 0, TAU); c.fill(); c.restore(); }
        star(vx, vy, "vishnu", { r: 6, up: false }); star(lx, ly - 8 * k, "brahma");
        for (let i = 0; i < 70; i++) { const a = rnd(i, 70) * TAU, r = rnd(i, 71) * 46 * k, rise = wake * (0.6 + rnd(i, 72) * 0.5); spark(mix(vx + Math.cos(a) * r, X(-0.48), rise) + Math.sin(beat + i) * 3, mix(vy - 4 + Math.sin(a) * r * 0.5, Y(-0.5), rise), 2 * k, "#b79cff", 0.65); } goddess(X(-0.48), Y(-0.5), 0.6 * wake, { col: "#c9b2ff", id: "devi" });
        const n = ease((age - 1) / 3); star(X(0.64) + Math.sin(beat) * 5, Y(mix(0.3, -0.16, n)), "madhu", { col: RED, a: n }); star(X(0.52) + Math.cos(beat * 0.9) * 5, Y(mix(0.36, 0.1, n)), "kaitabha", { col: RED, a: n });
      },
      wrestle: () => {
        sea(0.5); const end = still ? 0 : smooth((age - 9) / 1.2), t = still ? 0.6 : beat * 1.3, r = 0.34; halo(X(0), Y(-0.05), 150 * k, "#4f8fe8", 0.5); star(X(0) + Math.sin(t * 2) * 5, Y(-0.05), "vishnu", { r: 7 });
        for (const [i, id] of ["madhu", "kaitabha"].entries()) { const a = t + i * Math.PI, x = X(Math.cos(a) * r), y = Y(-0.05 + Math.sin(a) * r * 0.75), hit = (beat * 2 + i) % 1; star(x, y, id, { col: end > 0.5 ? ASH : RED, r: 5.5, a: 1 - end * 0.6 }); if (!still && hit < 0.3) ring(mix(x, X(0), 0.5), mix(y, Y(-0.05), 0.5), 72 * k * hit, "#ffe9c4", 0.6 * (1 - end)); }
        if (end > 0) ring(X(0), Y(-0.05), (36 + end * 110) * k, "#ffe8a8", 1.1 - end, 3);
      },
      lights: () => {
        heavens(30, 0.4); const at = gods(), p = smooth((age - 1) / 8);
        for (let i = 0; i < 260; i++) { const s = at[i % at.length], u = still ? rnd(i, 80) : (age * (0.16 + rnd(i, 81) * 0.1) + rnd(i, 80)) % 1, f = u * u, sw = Math.sin(f * 5 + i) * 26 * k * (1 - f) * f * 2; spark(mix(s[0], cx, f) + sw, mix(s[1], cy, f) + sw * 0.4, 1.8 * k, s[2], ease(age) * (0.3 + 0.7 * f)); }
        for (let i = 0; i < 60; i++) { const u = (beat * 0.35 + rnd(i, 82)) % 1; spark(cx + (rnd(i, 83) - 0.5) * 80 * k * (1 - u), cy + 20 * k - u * 110 * k * p, 2.2 * k * (1 - u), EMBER, p * (1 - u)); } goddess(cx, cy, 0.25 + 0.9 * p, { id: "durga" });
      },
      gifts: () => {
        heavens(30, 0.4); goddess(cx, cy, 1.1, { id: "durga" }); const n = GIFT.length;
        GIFT.forEach(([id, en, hi], i) => { const a = -Math.PI / 2 + ((i + 0.5) / n) * TAU, x = X(Math.cos(a) * 0.93), y = Y(Math.sin(a) * 0.86), t = clamp((age - 0.6 - i * 0.9) / 1.8), f = smooth(t), q = a + beat * 0.12, ox = cx + Math.cos(q) * 112 * k, oy = cy + Math.sin(q) * 112 * k; star(x, y, id, { r: 3.4, up: Math.sin(a) < 0.1, a: 0.9 }); if (t <= 0) return; streak(x, y, ox, oy, t, colorOf(id)); const gx = mix(x, ox, f), gy = mix(y, oy, f); spark(gx, gy, 3.6 * k, "#fff1c4", 1); if (!still && t < 1) say(T(en, hi), gx, gy - 12 * k, "#fff1c4", Math.sin(t * Math.PI) * 1.4); });
        const L = ease((age - 8) / 2); if (L > 0) lion(cx, cy + 80 * k, L); if (age > 12 && !still) { const r = (age * 60) % 260; ring(cx, cy, r * k, GOLD, 0.4 * (1 - r / 260)); }
      },
      host: () => {
        horde(small ? 240 : 420, 0.5, still ? 0.35 : 0.75 * smooth((age - 2) / 16)); for (let i = 0; i < 16; i++) { const u = beat * 1.4 + i / 16, a = rnd(i + Math.floor(u) * 17, 90) * TAU; streak(cx, cy, X(Math.cos(a) * 1.05), Y(Math.sin(a) * 1.05), still ? 0.6 : u % 1, "#fff0bd", 0.95, 2); }
        for (let i = 0; i < 50; i++) { const a = rnd(i, 91) * TAU, u = (beat * 0.2 + rnd(i, 92)) % 1; spark(cx + Math.cos(a) * (60 + u * 90) * k, cy + Math.sin(a) * (60 + u * 90) * k, 1.7 * k, GOLD, 1 - u); } goddess(cx, cy, 0.95, { id: "durga" });
        const q = beat * 0.9; for (let i = 14; i > 0; i--) spark(X(Math.cos(q - i * 0.06) * 0.62), Y(Math.sin(q - i * 0.06) * 0.62), 2.6 * k * (1 - i / 14), EMBER, 1 - i / 14); lion(X(Math.cos(q) * 0.62), Y(Math.sin(q) * 0.62));
      },
      shapes: () => {
        const turn = ["buffalo", "lion", "man", "elephant"], words = { buffalo: ["A buffalo", "भैंसा"], lion: ["A lion", "सिंह"], man: ["A man with a sword", "खड्गधारी मनुष्य"], elephant: ["An elephant", "हाथी"] }, step = still ? 0 : Math.floor(age / 4.2), u = still || !step ? 1 : smooth((age % 4.2) / 1.1), a = sparks(turn[(step + 3) % 4]), b = sparks(turn[step % 4]), R = Math.min(ux, uy) * (small ? 0.62 : 0.6), px = X(small ? 0.36 : 0.38), py = Y(0) + Math.sin(beat * 3) * 4;
        halo(px, py, R * 1.5, "#ff5a3c", 0.22); for (let i = 0; i < N; i++) { const p = a[i], q = b[i]; if (!p || !q) break; const burst = Math.sin(u * Math.PI) * 0.5, d = rnd(i, 95) * TAU; spark(px + (mix(p[0], q[0], u) + Math.cos(d) * burst) * R, py + (mix(p[1], q[1], u) + Math.sin(d) * burst) * R, (1.3 + rnd(i, 96) * 0.9) * Math.max(0.6, k * 0.9), i % 4 ? RED : EMBER, 0.95); }
        const gx = X(-0.6), gy = Y(-0.1); goddess(gx, gy, 0.85, { id: "durga" }); lion(gx + 34 * k, gy + 78 * k); const t = still ? 0.5 : clamp(((age % 4.2) - 2.9) / 1.1); streak(gx, gy, px, py, t, "#fff0bd", 1, 3.4); say(T(...words[turn[step % 4]]), px, py + R + 20, "#ffc2ac", u, small ? 13 : 16);
      },
      fall: () => {
        const done = still ? 1 : smooth((age - 2.2) / 1.1), R = Math.min(ux, uy) * 0.62, f = sparks("buffalo"), py = Y(0.22), drop = still ? 0.4 : Math.max(0, age - 3.3) * 0.12; for (let i = 0; i < f.length; i++) { const q = f[i], d = rnd(i, 97) * TAU, s = done * (0.5 + rnd(i, 98) * 1.6); spark(cx + (q[0] + Math.cos(d) * s) * R, py + (q[1] * 0.9 + Math.sin(d) * s * 0.6 + drop * rnd(i, 99)) * R, 1.8 * k, done > 0.6 ? "#c98a6a" : RED, still ? 0.45 : 1 - clamp((age - 5) / 9) * 0.75); }
        goddess(cx, mix(Y(-0.62), Y(-0.16), ease((age - 1) / 1.3)), 1.15, { id: "durga" }); if (done > 0) for (let j = 0; j < 3; j++) { const r = ((still ? 1.4 : age - 2.4) - j * 0.35) * 170 * k; ring(cx, Y(0.02), r, GOLD, 0.8 - r / (430 * k), 3); }
      },
      hymn: () => {
        gods(); goddess(cx, cy, 1.1, { id: "durga" });
        for (let i = 0; i < 90; i++) { const u = (beat * (0.05 + rnd(i, 100) * 0.04) + rnd(i, 101)) % 1, x = B.x + rnd(i, 102) * B.w + Math.sin(beat + i) * 12, y = B.y + u * B.h; al(0.9); c.fillStyle = ["#ffd3e0", "#fff2cf", "#ffb8a0"][i % 3]; c.save(); c.translate(x, y); c.rotate(beat * 0.8 + i); c.beginPath(); c.ellipse(0, 0, 4.4 * k, 2.1 * k, 0, 0, TAU); c.ellipse(0, 0, 2.1 * k, 4.4 * k, 0, 0, TAU); c.fill(); c.restore(); }
      },
      river: () => {
        heavens(40, 0.5); peaks(0.5, 0.62); al(0.9); const w = c.createLinearGradient(0, Y(0.4), 0, B.y + B.h); w.addColorStop(0, "#3f6fa6"); w.addColorStop(1, "#16305a"); c.fillStyle = w; c.beginPath(); c.moveTo(X(-0.1), Y(0.42)); c.bezierCurveTo(X(0.5), Y(0.6), X(-0.5), Y(0.78), X(-0.8), B.y + B.h + 4); c.lineTo(X(0.9), B.y + B.h + 4); c.bezierCurveTo(X(0.2), Y(0.8), X(0.9), Y(0.6), X(0.06), Y(0.42)); c.fill();
        const p = smooth((age - 2.2) / 3), px = X(mix(0, -0.36, p)), gx = X(mix(0, 0.34, p)), y = Y(0.1), dark = p > 0.7; for (let i = 0; i < 80 && p > 0; i++) { const u = (beat * 0.3 + rnd(i, 103)) % 1; spark(mix(px, gx, u), y - Math.sin(u * Math.PI) * (24 + rnd(i, 104) * 40) * k, 1.6 * k, GOLD, p * Math.sin(u * Math.PI)); }
        halo(px, y, 70 * k, dark ? "#4a4a9a" : "#e8a9c8", 0.6); star(px, y, dark ? "kali" : "parvati", { r: 6.5, col: dark ? "#9c9cf0" : "#f2b6d0" }); goddess(gx, y, 0.95 * p, { id: "devi" });
      },
      messenger: () => {
        heavens(40, 0.5); peaks(0.78, 0.7); goddess(cx, Y(-0.2), 1, { id: "devi" }); lion(cx + 62 * k, Y(-0.2) + 52 * k); const u = still ? 0.3 : (age / 12) % 1, go = u < 0.4 ? smooth(u / 0.4) : u < 0.6 ? 1 : 1 - smooth((u - 0.6) / 0.4), x = mix(X(0.84), X(0.34), go), y = mix(Y(0.44), Y(-0.3), go);
        star(X(0.86), Y(0.56), "shumbha", { col: RED, r: 6 }); star(X(0.56), Y(0.74), "nishumbha", { col: EMBER, r: 4.6, up: false }); spark(x, y, 3.6 * k, "#ffd0b0"); if (go > 0.25) say(T("the messenger", "दूत"), x, y - 13 * k, "#ffd0b0");
      },
      ash: () => {
        heavens(40, 0.5); peaks(0.8, 0.5); const gx = X(-0.42), gy = Y(-0.05), hum = still ? 1 : clamp((age - 3.4) / 1.2), r = hum * ux * 1.9;
        for (let i = 0; i < 260; i++) { const run = still ? 1 : ease(age / 3.6), x = X(mix(1.25, 0.1, run) + rnd(i, 105) * 0.85), y = Y(-0.35 + rnd(i, 106) * 0.8), hit = hum > 0 && Math.hypot(x - gx, y - gy) < r, f = hit ? (still ? 0.6 : clamp((age - 3.6) / 8)) : 0; spark(x + (hit ? Math.sin(i + beat * 0.6) * 18 * f : 0), y + f * uy * (0.25 + rnd(i, 107) * 0.5), 1.8 * k, hit ? ASH : i % 5 ? RED : EMBER, 1 - f * 0.5); }
        if (hum < 1) for (let j = 0; j < 4; j++) ring(gx, gy, r - j * 26 * k, "#fff0c4", 0.9 - j * 0.2, 3); goddess(gx, gy, 1 + (still ? 0 : 0.25 * Math.sin(hum * Math.PI)), { id: "devi" }); lion(gx + 60 * k, gy + 60 * k);
      },
      brow: () => {
        const out = smooth((age - 1.6) / 1.6); horde(small ? 200 : 340, 0.55, still ? 0.45 : 0.92 * smooth((age - 4) / 10), 0.08); goddess(cx, Y(-0.14), 0.95, { col: out > 0.5 ? "#e9b273" : GOLD, id: "devi" }); if (out <= 0) return; const q = beat * 1.15, kx = mix(cx, X(Math.cos(q) * 0.56), out), ky = mix(Y(-0.34), Y(Math.sin(q) * 0.56), out);
        for (let i = 0; i < 46; i++) { const u = (beat * 0.9 + rnd(i, 108)) % 1, a = rnd(i, 109) * TAU, r = (1 - u) * 78 * k; spark(kx + Math.cos(a + u * 3) * r, ky + Math.sin(a + u * 3) * r, 1.7 * k, RED, u * out * 0.9); }
        al(0.9 * out); const d = c.createRadialGradient(kx, ky, 0, kx, ky, 34 * k); d.addColorStop(0, "#05030c"); d.addColorStop(0.62, "#150a2c"); d.addColorStop(1, "rgba(70,40,130,0)"); c.fillStyle = d; c.beginPath(); c.arc(kx, ky, 34 * k, 0, TAU); c.fill(); ring(kx, ky, 17 * k, "#a78bff", 0.8 * out, 1.6); spark(kx, ky - 4 * k, 2.6 * k, "#ff4d4d", out); say(nameOf(age > 11 ? "chamunda" : "kali"), kx, ky - 30 * k, "#c9b6ff", out, small ? 13 : 16);
      },
      mothers: () => {
        heavens(40, 0.4); goddess(cx, cy, 1, { id: "devi" });
        for (let i = 0; i < 7; i++) { const t = smooth((age - 0.6 - i * 0.6) / 2), a = -Math.PI / 2 + (i / 7) * TAU + beat * 0.06, r = mix(1.5, 0.74, t), x = X(Math.cos(a) * r), y = Y(Math.sin(a) * r), id = SEVEN[i], col = id ? colorOf(id) : NAR[2]; if (t <= 0) continue; halo(x, y, 44 * k, col, 0.5 * t); for (let j = 8; j > 0; j--) spark(X(Math.cos(a - j * 0.035) * r), Y(Math.sin(a - j * 0.035) * r), 2.4 * k * (1 - j / 9), col, t * (1 - j / 9)); spark(x, y, 7.5 * k, col, t); say(id ? nameOf(id) : T(NAR[0], NAR[1]), x, y - 18 * k, col, t); }
        const s = still ? 0.5 : clamp((age - 7) / 7); if (s > 0 && s < 1) star(X(mix(0.1, 0.98, s)), Y(mix(0.1, 0.84, s)), "shiva", { a: Math.min(1, (1 - s) * 4), up: false });
      },
      drops: () => {
        const t = still ? 7 : age % 22, n = Math.round(Math.pow(2, clamp(t / 9) * 7.4)), drink = smooth((t - 10.5) / 7), kx = X(-0.34), ky = Y(0.06), rx = X(0.3), ry = Y(0.1), left = 1 - drink;
        for (let i = 1; i < n; i++) { const a = i * 2.39996, r = (0.12 + 0.95 * Math.sqrt(i / 170)) * 0.85, f = clamp(drink * 1.7 - rnd(i, 110) * 0.7), w = f * f, sp = Math.sin(f * Math.PI) * 36 * k; if (f < 1) spark(mix(X(0.3 + Math.cos(a) * r), kx, w) + Math.cos(a + f * 4) * sp, mix(Y(0.1 + Math.sin(a) * r), ky, w) + Math.sin(a + f * 4) * sp, 2.7 * k, RED, 0.95); }
        halo(rx, ry, 60 * k, left > 0.4 ? RED : "#b9b3bd", 0.5); star(rx, ry, "raktabija", { col: left > 0.4 ? RED : "#c9c3cd", r: 7 }); const p = still ? 0.95 : smooth((t - 9) / 1.6) * (1 - smooth((t - 21) / 1));
        if (p > 0) { const o = (20 + 22 * Math.sin(clamp((t - 10) / 8) * Math.PI)) * k; al(p); c.fillStyle = "#0a0616"; c.beginPath(); c.ellipse(kx, ky, o * 0.8, o, 0, 0, TAU); c.fill(); ring(kx, ky, o * 1.05, "#a78bff", 0.85 * p, 2); say(nameOf("kali"), kx, ky - o - 12, "#c9b6ff", p, small ? 13 : 16); }
        if (!still && t < 10) { const m = (t * 1.6) % 1; streak(X(-0.9), Y(-0.75), rx, ry, m, "#bfe0ff", 1, 2.6); if (m > 0.9) ring(rx, ry, 26 * k, "#fff", 0.6); } goddess(X(-0.7), Y(-0.58), 0.6, { id: "devi" });
      },
      second: () => {
        const t = still ? 8.4 : age % 15, gx = X(-0.48), gy = Y(-0.02), nx = X(0.42), ny = Y(0.1), hit = smooth((t - 6) / 0.8), step = smooth((t - 6.6) / 2), dead = smooth((t - 10.5) / 1.4), arms = Math.round(mix(8, 140, ease((t - 2.5) / 2))); halo(nx, ny, 130 * k, RED, 0.3 * (1 - hit * 0.5));
        c.lineCap = "round"; for (let i = 0; i < arms; i++) { const a = (i / arms) * TAU + beat * 0.12, l = (54 + rnd(i, 111) * 46) * k * (1 - hit * 0.65); al(0.5 * (1 - hit * 0.6)); c.strokeStyle = i % 3 ? RED : EMBER; c.lineWidth = 1.3; c.beginPath(); c.moveTo(nx + Math.cos(a) * 12 * k, ny + Math.sin(a) * 12 * k); c.lineTo(nx + Math.cos(a) * l, ny + Math.sin(a) * l); c.stroke(); }
        star(nx, ny, "nishumbha", { col: hit > 0.5 ? "#c87a6c" : RED, r: 7, up: false }); streak(gx, gy, nx, ny, clamp(t - 5.2), "#fff0bd", 1, 4);
        if (step > 0) { const sx = mix(nx, X(0.16), step), sy = mix(ny, Y(-0.42), step); halo(sx, sy, 54 * k, "#ffd0a0", 0.5 * step * (1 - dead)); spark(sx, sy, 7 * k, "#ffe0b8", step * (1 - dead)); if (dead < 0.5) say(T("another man", "दूसरा पुरुष"), sx, sy - 16 * k, "#ffe0b8", step); if (dead > 0 && dead < 1) ring(sx, sy, 70 * k * dead, "#fff0bd", 1 - dead, 3); }
        star(X(0.84), Y(-0.5), "shumbha", { col: EMBER, r: 5 }); goddess(gx, gy, 1, { id: "devi" }); lion(gx + 60 * k, gy + 62 * k);
      },
      one: () => {
        heavens(40, 0.4); let home = 0; const ids = [...SEVEN, null, "kali"]; ids.forEach((id, i) => {
          const t = still ? (i < 4 ? 1 : 0.35) : smooth((age - 2 - i * 0.8) / 1.5), b = (q) => { const a = -Math.PI / 2 + (i / ids.length) * TAU + q * 1.1; return [X(Math.cos(a) * 0.76 * (1 - q)), Y(Math.sin(a) * 0.76 * (1 - q))]; }, [x, y] = b(t), col = id === "kali" ? "#a78bff" : id ? colorOf(id) : NAR[2]; home += t / ids.length; if (t >= 1) return;
          for (let j = 13; j > 0 && t > 0; j--) spark(...b(Math.max(0, t - j * 0.03)), 2.4 * k * (1 - j / 14), col, 1 - j / 14); halo(x, y, 40 * k, col, 0.5); spark(x, y, 7 * k, col, 1); say(id ? nameOf(id) : T(NAR[0], NAR[1]), x, y - 17 * k, col, 1 - t * 2); });
        goddess(cx, cy, 0.8 + 0.62 * home, { id: "devi", arms: 24 }); if (home > 0.98) star(X(0.82), Y(0.5), "shumbha", { col: RED, r: 6 });
      },
      sky: () => {
        const t = still ? 99 : age, rise = smooth(t / 5), duel = clamp(1 - (t - 8) / 0.7), fall = smooth((t - 8.6) / 1), clear = smooth((t - 10) / 5); if (clear < 1) { al(1 - clear); const d = c.createLinearGradient(0, B.y, 0, B.y + B.h); d.addColorStop(0, "#150c22"); d.addColorStop(1, "#4a2030"); c.fillStyle = d; c.fillRect(0, 0, innerWidth, innerHeight); } peaks(0.95, 0.3, "#16203f");
        for (let i = 0; i < 9; i++) { const x = B.x + rnd(i, 112) * B.w + Math.sin(beat * 0.1 + i) * 16, y = Y(-0.7 + rnd(i, 114) * 0.9), away = clear * (x < cx ? -1 : 1) * B.w * 0.5; for (let j = 0; j < 4; j++) halo(x + away + (j - 1.5) * 34 * k, y + (j % 2) * 10 * k, 52 * k, "#70506e", 0.4 * (1 - clear * 0.6)); }
        if (clear > 0) { halo(X(0.72), Y(-0.72), 200 * k, "#ffe6a8", 0.55 * clear); spark(X(0.72), Y(-0.72), 16 * k, "#fff0c0", clear); } const q = beat * 3.1, my = mix(Y(0.6), Y(-0.4), rise), R = 46 * k * duel, hx = X(0.12), hy = Y(0.74);
        if (duel > 0.4 && !still && (beat * 3) % 1 < 0.4) ring(cx, my, 90 * k * ((beat * 3) % 1), "#fff", 0.5); if (fall > 0.98) for (let j = 0; j < 3; j++) { const r = ((still ? 1.4 : t - 9.6) - j * 0.3) * 190 * k; ring(hx, hy, r, "#ffe9c4", 0.7 - r / (520 * k), 3); }
        star(mix(cx - Math.cos(q) * R, hx, fall), mix(my - Math.sin(q) * R * 0.6, hy, fall * fall), "shumbha", { col: fall > 0.95 ? ASH : RED, r: 6.5, a: 1 - clear * 0.4, up: false }); goddess(cx + Math.cos(q) * R, my + Math.sin(q) * R * 0.6, 1.05, { id: "devi", label: duel < 0.2 });
      },
      again: () => {
        goddess(cx, Y(0.55), 0.95, { id: "devi" }); AGAIN.forEach(([id, hi, col], i) => {
          const t = smooth((age - 0.8 - i * 0.9) / 1.6), a = Math.PI * (1.06 + (i / 5) * 0.88), x = X(Math.cos(a) * 0.82), y = Y(0.42 + Math.sin(a) * 0.98), q = col || colorOf(id); if (t <= 0) return; al(0.35 * t); c.strokeStyle = q; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx, Y(0.55)); c.quadraticCurveTo(mix(cx, x, 0.3), y, x, y); c.stroke(); halo(x, y, 46 * k, q, 0.5 * t); spark(x, y, 7 * k, q, t);
          if (i === 5) for (let j = 0; j < 46; j++) { const b = rnd(j, 115) * TAU + beat * (0.8 + rnd(j, 116)), r = (16 + rnd(j, 117) * 34) * k; spark(x + Math.cos(b) * r, y + Math.sin(b * 1.3) * r * 0.8, 1.1 * k, "#ffc94d", t); } if (i === 3) for (let j = 0; j < 22; j++) { const b = (j / 22) * TAU; spark(x + Math.cos(b) * 26 * k, y + Math.sin(b) * 26 * k, 1.8 * k, "#7fd07a", t); } if (i === 2) for (let j = 0; j < 30; j++) { const b = j * 2.4, r = 6 * Math.sqrt(j) * k; spark(x + Math.cos(b) * r, y + Math.sin(b) * r, 1.2 * k, "#dfeaff", t * (0.5 + 0.5 * Math.sin(beat * 2 + j))); }
          say(hi ? T(id, hi) : nameOf(id), x, y - 36 * k, q, t); });
      },
      reading: () => {
        heavens(90); const x = cx, y = Y(0.3); halo(x, y - 40 * k, 190 * k, "#ffb765", 0.42 + 0.04 * Math.sin(beat * 6)); al(1); c.fillStyle = "#e9d6ac"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 50 * k, y - 22 * k, x + s * 98 * k, y - 4 * k); c.lineTo(x + s * 98 * k, y + 34 * k); c.quadraticCurveTo(x + s * 50 * k, y + 16 * k, x, y + 38 * k); c.fill(); }
        c.strokeStyle = "rgba(110,70,40,0.6)"; c.lineWidth = 1.2; for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(x + s * 12 * k, y + (5 + j * 7) * k); c.quadraticCurveTo(x + s * 50 * k, y + (-10 + j * 7) * k, x + s * 88 * k, y + (4 + j * 7) * k); c.stroke(); }
        for (let i = 0; i < 60; i++) { const u = (beat * 0.09 + rnd(i, 118)) % 1, w = (rnd(i, 119) - 0.5) * 170 * k; spark(x + w * (1 - u * 0.8) + Math.sin(u * 9 + i) * 10, mix(y, Y(-0.5), u), 1.8 * k, GOLD, Math.sin(u * Math.PI) * 0.9); } goddess(x, Y(-0.5), 0.62, { id: "devi" });
      },
      bank: () => {
        al(0.95); const w = c.createLinearGradient(0, Y(0.3), 0, B.y + B.h), p = smooth((age - 1.5) / 4); w.addColorStop(0, "#a9694f"); w.addColorStop(1, "#3a3560"); c.fillStyle = w; c.fillRect(0, Y(0.3), innerWidth, innerHeight); for (let j = 0; j < 12; j++) { al(0.4); c.strokeStyle = "#ffd9a8"; c.lineWidth = 1.3; const y = Y(0.36 + j * 0.06), x = cx + Math.sin(beat * 0.5 + j * 1.7) * 30, l = (50 + j * 9) * k; c.beginPath(); c.moveTo(x - l, y); c.lineTo(x + l, y); c.stroke(); }
        al(1); c.fillStyle = "#c69a6c"; c.beginPath(); c.ellipse(cx, Y(0.72), ux * 0.74, uy * 0.2, 0, 0, TAU); c.fill(); for (let i = 0; i < 7; i++) { const x = X(-0.3 + i * 0.1), y = Y(0.76); halo(x, y, 18 * k, "#ffb765", 0.7); spark(x, y, 2.2 * k, "#ffd9a0", 1); }
        star(X(-0.46), Y(0.62), "suratha", { r: 5 }); star(X(0.46), Y(0.62), "samadhi-vaishya", { r: 5 }); goddess(cx, Y(mix(0.5, -0.22, p)), 0.3 + 0.85 * p, { id: "devi" });
      },
    };
    A[act]?.(); c.restore();
  }
}
