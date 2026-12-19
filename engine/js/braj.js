// braj.js — the cowherds' country, for the life of Kṛṣṇa (epic.js). All of his childhood happens within about thirty
// kilometres, so the story's map draws close here: the Yamunā, the groves, the hill, the villages, and each scene's weather.
// Places stand where pilgrims visit them today; the river's bends and the trees between are drawn, not surveyed.
const TAU = Math.PI * 2, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (t) => 1 - Math.pow(1 - clamp(t), 3);
const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
export const BRAJ = new Set(["mathura", "gokul", "vrindavan", "govardhana", "akrura-ghat"]);
const RIVER = [[27.98, 77.5], [27.86, 77.54], [27.77, 77.62], [27.69, 77.64], [27.63, 77.67], [27.605, 77.7], [27.585, 77.722], [27.56, 77.72], [27.535, 77.7], [27.505, 77.69], [27.475, 77.695], [27.45, 77.703], [27.425, 77.715], [27.39, 77.77], [27.33, 77.83], [27.24, 77.95], [27.18, 78.03]];
const HILL = [[27.536, 77.478], [27.52, 77.47], [27.503, 77.462], [27.486, 77.453], [27.47, 77.446]];
const TOWN = { mathura: [27.49, 77.665], gokul: [27.44, 77.722], vrindavan: [27.578, 77.695] };
// each mood: the light laid over the land, and how strong
const LIGHT = { night: ["5,9,32", 0.6], storm: ["12,18,34", 0.6], moon: ["26,38,84", 0.42], stars: ["6,8,30", 0.66], eclipse: ["14,10,26", 0.66], dawn: ["214,120,64", 0.16], dust: ["120,88,46", 0.4], fire: ["70,18,6", 0.44], poison: ["22,14,44", 0.5] };

export class Braj {
  constructor(proj) {
    this.proj = proj; this.river = RIVER.map((p) => proj(...p)); this.hill = HILL.map((p) => proj(...p)); this.town = Object.fromEntries(Object.entries(TOWN).map(([k, p]) => [k, proj(...p)]));
    const off = (x, y) => Math.min(...this._near(x, y)); this.trees = []; // trees stand thick near the river and the hill, never in the water or the streets
    for (let i = 0; this.trees.length < 300 && i < 2600; i++) { const [x, y] = proj(27.3 + rnd(i) * 0.46, 77.34 + rnd(i, 1) * 0.52), d = off(x, y); if (d < 0.1 || Object.values(this.town).some((t) => Math.hypot(t[0] - x, t[1] - y) < 0.17) || rnd(i, 2) > 0.32 + 0.9 * Math.exp(-d * 1.6)) continue; this.trees.push([x, y, 0.7 + rnd(i, 3) * 0.7, Math.floor(rnd(i, 4) * 3)]); }
    this.trees.sort((a, b) => a[1] - b[1]);
  }
  _near(x, y) { const R = this.river, out = []; for (let i = 1; i < R.length; i++) { const [ax, ay] = R[i - 1], [bx, by] = R[i], dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); out.push(Math.hypot(ax + dx * t - x, ay + dy * t - y)); } return out; }
  // three round trees, painted once
  _tree(k) {
    this.leaf ||= []; if (this.leaf[k]) return this.leaf[k]; const cv = document.createElement("canvas"); cv.width = cv.height = 48; const c = cv.getContext("2d"), tone = [["#5f8250", "#2f4a33"], ["#4f7752", "#274232"], ["#7b8a4c", "#42502d"]][k];
    c.fillStyle = "rgba(6,12,10,0.4)"; c.beginPath(); c.ellipse(25, 41, 14, 4.5, 0, 0, TAU); c.fill(); c.strokeStyle = "#4a3826"; c.lineWidth = 3; c.beginPath(); c.moveTo(24, 41); c.lineTo(24, 26); c.stroke();
    for (const [x, y, r] of [[16, 24, 9], [32, 24, 9], [24, 16, 11], [24, 26, 10]]) { const g = c.createRadialGradient(x - 3, y - 4, 1, x, y, r); g.addColorStop(0, tone[0]); g.addColorStop(1, tone[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    return (this.leaf[k] = cv);
  }
  // where the river's name goes when the map is close: the bend furthest from any town that is still on the screen
  name(at, B) { let best = [-99, -99], far = 0; for (const [i, p] of this.river.entries()) { const q = at(...p), next = at(...this.river[Math.min(i + 1, this.river.length - 1)]), x = (q[0] + next[0]) / 2 + 52, y = (q[1] + next[1]) / 2; if (x < B.x + 60 || x > B.x + B.w - 60 || y < 40 || y > B.y + B.h - 40) continue; const d = Math.min(...Object.values(this.town).map((t) => { const z = at(...t); return Math.hypot(z[0] - x, (z[1] - y) * 1.6); })); if (d > far) { far = d; best = [x, y]; } } return best; }
  // S: pixels for one unit of the map; near: how far the eye has come down, 0 to 1
  draw(c, { at, S, B, now, still, scene, mood, since, past }) {
    const near = clamp((S - 45) / 90); if (near > 0) this._land(c, at, S, B, now, still, scene, mood, since, near);
    if (past && near < 1) this._dvaraka(c, at, S, now, still, scene, since, 1 - near);
    this._mood(c, at, S, B, now, still, scene, mood, since, near);
  }
  _ribbon(c, at, pts) { const q = pts.map((p) => at(...p)); c.beginPath(); c.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); c.lineTo(...q.at(-1)); return q; }
  _land(c, at, S, B, now, still, scene, mood, since, near) {
    const small = B.w < 560, k = Math.max(0.5, Math.min(1.25, S / 300)) * (small ? 0.8 : 1), inside = ([x, y], m = 40) => x > B.x - m && x < B.x + B.w + m && y > B.y - m && y < B.y + B.h + m;
    c.save(); c.globalAlpha = near; const g = c.createLinearGradient(0, B.y, 0, B.y + B.h); g.addColorStop(0, "#26331f"); g.addColorStop(0.55, "#2f3822"); g.addColorStop(1, "#3b3622"); c.fillStyle = g; c.fillRect(0, 0, B.x + B.w, B.y + B.h);
    for (let i = 0; i < 46; i++) { const p = at(...this.proj(27.3 + rnd(i, 7) * 0.46, 77.34 + rnd(i, 8) * 0.52)); if (!inside(p, 160)) continue; const r = (46 + rnd(i, 9) * 90) * k; c.fillStyle = i % 3 ? "rgba(104,126,66,0.1)" : "rgba(168,142,80,0.09)"; c.beginPath(); c.ellipse(p[0], p[1], r, r * 0.45, rnd(i, 10) * 0.8 - 0.4, 0, TAU); c.fill(); }
    // the Yamunā: sand, water, light upon it
    c.lineJoin = c.lineCap = "round"; const w = 30 * k, sick = mood === "poison"; this._ribbon(c, at, this.river); c.strokeStyle = "rgba(196,176,124,0.3)"; c.lineWidth = w * 1.7; c.stroke(); c.strokeStyle = "#1d4a66"; c.lineWidth = w; c.stroke(); c.strokeStyle = "rgba(92,164,196,0.34)"; c.lineWidth = w * 0.45; c.stroke();
    if (mood === "moon") { c.strokeStyle = "rgba(226,232,255,0.4)"; c.lineWidth = w * 0.18; c.stroke(); }
    c.setLineDash([10 * k, 46 * k]); c.lineDashOffset = still ? 0 : -now / 46; c.strokeStyle = "rgba(206,236,248,0.45)"; c.lineWidth = 1.4; c.stroke(); c.setLineDash([]);
    const lift = scene === "govardhana" ? (still ? 1 : ease((since - 900) / 1800)) : 0;
    for (const t of this.trees) { const p = at(t[0], t[1]); if (!inside(p)) continue; const z = 34 * k * t[2], sway = still ? 0 : Math.sin(now / (mood === "storm" || mood === "dust" ? 260 : 1500) + t[0] * 9) * (mood === "storm" || mood === "dust" ? 2.6 : 0.8); c.drawImage(this._tree(t[3]), p[0] - z / 2 + sway, p[1] - z * 0.85, z, z); }
    this._ridge(c, at, k, lift, now, still); this._huts(c, at, k, now, still, mood, scene);
    if (sick) { const p = at(...this.proj(27.592, 77.715)), r = 46 * k, q = c.createRadialGradient(...p, 2, ...p, r); q.addColorStop(0, "rgba(146,92,220,0.95)"); q.addColorStop(0.55, "rgba(82,46,140,0.75)"); q.addColorStop(1, "rgba(60,40,110,0)"); c.fillStyle = q; c.beginPath(); c.arc(...p, r, 0, TAU); c.fill(); c.strokeStyle = "rgba(190,150,255,0.5)"; c.lineWidth = 1.3; for (let i = 0; i < 3; i++) { const t = still ? i / 3 : (now / 2600 + i / 3) % 1; c.globalAlpha = near * (1 - t); c.beginPath(); c.ellipse(...p, r * t, r * t * 0.55, 0, 0, TAU); c.stroke(); } c.globalAlpha = near; }
    c.restore();
  }
  // Govardhana, seven kilometres of low hill; in its own scene it rises, and the village stands beneath
  _ridge(c, at, k, lift, now, still) {
    const p = this.hill.map((h) => at(...h)), a = p[0], b = p.at(-1), up = lift * 64 * k + (lift && !still ? Math.sin(now / 900) * 1.6 : 0), mid = at(...this.hill[2]);
    if (lift) { c.fillStyle = `rgba(6,10,14,${0.5 * lift})`; c.beginPath(); c.ellipse(mid[0], mid[1] + 10 * k, 96 * k, 22 * k, 0, 0, TAU); c.fill(); for (let i = 0; i < 26; i++) { const x = mid[0] + (rnd(i, 20) - 0.5) * 150 * k, y = mid[1] + (4 + rnd(i, 21) * 14) * k; c.fillStyle = i % 4 ? "#f3d9a4" : "#fff"; c.globalAlpha = lift * 0.9; c.beginPath(); c.arc(x, y, (i % 4 ? 1.7 : 2.4) * k, 0, TAU); c.fill(); } c.globalAlpha = 1; const g = c.createLinearGradient(0, mid[1] - up, 0, mid[1] + 12 * k); g.addColorStop(0, "rgba(255,222,150,0)"); g.addColorStop(1, "rgba(255,222,150,0.55)"); c.fillStyle = g; c.fillRect(mid[0] - 1.6 * k, mid[1] - up, 3.2 * k, up + 8 * k); }
    const flat = (q, i) => [mid[0] + (i - 2) * 46 * k * lift + (q[0] - mid[0]) * (1 - lift) , mid[1] + (q[1] - mid[1]) * (1 - lift) - up], s = p.map(flat);
    for (let i = 0; i < 13; i++) { const t = (i / 12) * 4, j = Math.min(3, Math.floor(t)), f = t - j, x = s[j][0] + (s[j + 1][0] - s[j][0]) * f, y = s[j][1] + (s[j + 1][1] - s[j][1]) * f, h = (17 + 15 * Math.sin((i / 12) * Math.PI) + rnd(i, 30) * 6) * k, w = 22 * k, g = c.createLinearGradient(x - w, y, x + w, y); g.addColorStop(0, "#8c7b57"); g.addColorStop(0.5, "#6a6244"); g.addColorStop(1, "#453f31"); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y + 5 * k); c.quadraticCurveTo(x - w * 0.4, y - h, x + w * 0.05, y - h); c.quadraticCurveTo(x + w * 0.6, y - h * 0.8, x + w, y + 5 * k); c.closePath(); c.fill(); c.fillStyle = "rgba(92,122,72,0.5)"; c.beginPath(); c.arc(x - w * 0.2, y - h * 0.5, 4 * k, 0, TAU); c.arc(x + w * 0.35, y - h * 0.25, 3.4 * k, 0, TAU); c.fill(); }
  }
  _huts(c, at, k, now, still, mood, scene) {
    const dark = /night|storm|moon|stars|eclipse/.test(mood || ""), lamp = (x, y, r) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(255,206,120,0.8)"); q.addColorStop(1, "rgba(255,170,70,0)"); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
    const hut = (x, y, z, i) => { c.fillStyle = "#6d5638"; c.fillRect(x - z * 0.7, y - z * 0.2, z * 1.4, z * 0.8); c.fillStyle = i % 2 ? "#b59355" : "#a48148"; c.beginPath(); c.moveTo(x - z, y - z * 0.1); c.quadraticCurveTo(x, y - z * 1.7, x + z, y - z * 0.1); c.closePath(); c.fill(); c.fillStyle = dark ? "#ffd489" : "#33261a"; c.fillRect(x - z * 0.18, y + z * 0.05, z * 0.36, z * 0.55); if (dark && i % 3 === 0) lamp(x, y + z * 0.2, z * 1.9); };
    const M = at(...this.town.mathura), z = 7.5 * k; // Mathurā: walls, gates, towers
    c.fillStyle = "#5a4632"; c.beginPath(); c.ellipse(M[0], M[1], 48 * k, 31 * k, 0, 0, TAU); c.fill(); c.strokeStyle = "#c79f66"; c.lineWidth = 3 * k; c.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = M[0] + Math.cos(a) * 48 * k, y = M[1] + Math.sin(a) * 31 * k; c.fillStyle = "#d8b27a"; c.fillRect(x - 3 * k, y - 8 * k, 6 * k, 10 * k); }
    for (let i = 0; i < 17; i++) { const r = Math.sqrt((i + 0.6) / 17) * 0.8, a = i * 2.4, x = M[0] + Math.cos(a) * 46 * k * r, y = M[1] + Math.sin(a) * 28 * k * r, h = (8 + (i % 4) * 4) * k; c.fillStyle = i % 2 ? "#c8a06a" : "#b68a56"; c.fillRect(x - 4 * k, y - h, 8 * k, h + 2 * k); c.fillStyle = "#e6c88e"; c.beginPath(); c.arc(x, y - h, 4 * k, Math.PI, TAU); c.fill(); if (dark && i % 4 === 0) lamp(x, y - h * 0.4, 13 * k); }
    const G = at(...this.town.gokul); for (let i = 0; i < 11; i++) { const r = Math.sqrt((i + 0.5) / 11), a = i * 2.4; hut(G[0] + Math.cos(a) * 46 * k * r, G[1] + Math.sin(a) * 30 * k * r, z, i); }
    const V = at(...this.town.vrindavan); for (let i = 0; i < 13; i++) { const a = Math.PI * (0.62 + (i / 12) * 0.98); hut(V[0] - 8 * k + Math.cos(a) * 50 * k, V[1] + 8 * k + Math.sin(a) * 34 * k, z * 0.95, i); } // the carts were drawn up in a half moon
    if (!dark && mood !== "fire") for (let i = 0; i < 18; i++) { const t = still ? 0 : now / 14000, x = V[0] + (Math.sin(i * 1.7 + t) * 62 + (i % 5) * 9 + 4) * k, y = V[1] + (34 + Math.cos(i * 2.3 + t * 1.3) * 16) * k; c.fillStyle = i % 4 ? "#f1e6d2" : "#b98c62"; c.beginPath(); c.ellipse(x, y, 3.6 * k, 2.1 * k, 0, 0, TAU); c.arc(x + (Math.cos(i * 1.7 + t) > 0 ? 3.6 : -3.6) * k, y - 1.4 * k, 1.5 * k, 0, TAU); c.fill(); }
    if (scene === "circle") { const C = [V[0] + 18 * k, V[1] + 52 * k], n = 28; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + (still ? 0 : now / 5200), x = C[0] + Math.cos(a) * 44 * k, y = C[1] + Math.sin(a) * 20 * k; c.fillStyle = i % 2 ? "#7aa6ff" : "#ffd9a0"; c.beginPath(); c.arc(x, y, 2.7 * k, 0, TAU); c.fill(); } lamp(C[0], C[1], 26 * k); }
  }
  // Dvārakā, gold, a little way out to sea; it stays until the last scene
  _dvaraka(c, at, S, now, still, scene, since, a) {
    const [x, y0] = at(...this.proj(22.16, 68.72)), k = Math.max(0.5, Math.min(1.5, S / 7)), sink = scene === "sea" ? (still ? 1 : clamp((since - 1200) / 5200)) : 0, y = y0 + sink * 34 * k; c.save(); c.globalAlpha = a; c.beginPath(); c.rect(x - 60 * k, y0 - 70 * k, 120 * k, 74 * k); c.clip();
    const q = c.createRadialGradient(x, y - 10 * k, 2, x, y - 10 * k, 46 * k); q.addColorStop(0, `rgba(255,212,120,${0.5 * (1 - sink)})`); q.addColorStop(1, "rgba(255,200,100,0)"); c.fillStyle = q; c.fillRect(x - 50 * k, y - 60 * k, 100 * k, 100 * k);
    [[-18, 12], [-10, 20], [0, 30], [10, 21], [18, 13]].forEach(([dx, h], i) => { c.fillStyle = i % 2 ? "#d9a94f" : "#f0c66c"; c.fillRect(x + (dx - 4) * k, y - h * k, 8 * k, h * k + 3 * k); c.beginPath(); c.arc(x + dx * k, y - h * k, 4 * k, Math.PI, TAU); c.fill(); c.fillRect(x + (dx - 0.5) * k, y - (h + 8) * k, k, 5 * k); }); c.restore();
    c.save(); c.globalAlpha = a; c.strokeStyle = "rgba(150,208,230,0.6)"; c.lineWidth = 1.3; for (let j = 0; j < 3; j++) { c.beginPath(); for (let i = -6; i <= 6; i++) { const X = x + i * 6 * k, Y = y0 + (3 + j * 4) * k + (still ? 0 : Math.sin(now / 700 + i + j) * 1.6); i === -6 ? c.moveTo(X, Y) : c.lineTo(X, Y); } c.stroke(); } c.restore();
  }
  // the light and weather of the scene, over whatever land is shown
  _mood(c, at, S, B, now, still, scene, mood, since, near) {
    const L = LIGHT[mood]; if (!L) return; const on = still ? 1 : clamp(since / 900), k = B.w < 560 ? 0.7 : 1; c.save(); c.beginPath(); c.rect(0, B.y, B.x + B.w, B.h); c.clip(); c.fillStyle = `rgba(${L[0]},${L[1] * on})`; c.fillRect(0, B.y, B.x + B.w, B.h);
    const X = B.x + B.w * 0.82, Y = B.y + Math.max(46, B.h * 0.14);
    if (mood === "moon" || mood === "night" || mood === "eclipse") {
      const r = (mood === "moon" ? 30 : 17) * k, q = c.createRadialGradient(X, Y, r * 0.4, X, Y, r * 7); q.addColorStop(0, mood === "eclipse" ? "rgba(255,196,120,0.5)" : "rgba(226,232,255,0.34)"); q.addColorStop(1, "rgba(200,210,255,0)"); c.globalAlpha = on; c.fillStyle = q; c.beginPath(); c.arc(X, Y, r * 7, 0, TAU); c.fill();
      if (mood === "eclipse") { c.fillStyle = "#ffe2a8"; c.beginPath(); c.arc(X, Y, r * 1.5, 0, TAU); c.fill(); const t = still ? 0.96 : ease(since / 5200) * 0.96; c.fillStyle = "#0a0912"; c.beginPath(); c.arc(X + (1 - t) * r * 3.2, Y - (1 - t) * r, r * 1.45, 0, TAU); c.fill(); }
      else if (mood === "moon") { c.fillStyle = "#f7ead0"; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); c.fillStyle = "rgba(196,184,160,0.35)"; for (const [dx, dy, s] of [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.28], [-0.1, 0.45, 0.16]]) { c.beginPath(); c.arc(X + dx * r, Y + dy * r, s * r, 0, TAU); c.fill(); } }
      else { c.fillStyle = "#e9edff"; c.beginPath(); c.arc(X, Y, r, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(X + r * 0.5, Y, X, Y - r); c.fill(); } // the waning half moon of the eighth night
    }
    if (mood === "storm") { c.strokeStyle = "rgba(178,206,236,0.4)"; c.lineWidth = 1.1; c.beginPath(); const n = B.w < 560 ? 70 : 170, hill = scene === "govardhana" && near > 0.5 ? at(...this.hill[2]) : null; for (let i = 0; i < n; i++) { const v = 0.75 + rnd(i, 40) * 0.6, x = B.x + rnd(i, 41) * B.w, y = B.y + ((rnd(i, 42) + (still ? 0 : (now / 900) * v)) % 1) * B.h; if (hill && Math.abs(x - hill[0]) < 105 * k && y > hill[1] - 80 * k && y < hill[1] + 40) continue; c.moveTo(x, y); c.lineTo(x - 5, y + 19 * v); } c.globalAlpha = on; c.stroke();
      const f = (now % 7300) / 7300; if (!still && f < 0.03 && since > 1500) { c.fillStyle = `rgba(222,232,255,${0.13 * (1 - f / 0.03)})`; c.fillRect(0, B.y, B.x + B.w, B.h); } } // one soft flash every seven seconds, never a strobe
    if (mood === "stars") { const M = [B.x + B.w / 2, B.y + B.h * 0.46]; for (let i = 0; i < 150; i++) { const a = i * 2.39996 + (still ? 0 : now / 60000), r = Math.sqrt(i / 150) * Math.min(B.w, B.h) * 0.62 * ease(since / 2600 + (still ? 1 : 0)); c.globalAlpha = on * (0.25 + 0.5 * rnd(i, 50)); c.fillStyle = ["#fff4d8", "#bcd0ff", "#ffd2a0"][i % 3]; c.beginPath(); c.arc(M[0] + Math.cos(a) * r, M[1] + Math.sin(a) * r, 0.7 + rnd(i, 51) * 1.3, 0, TAU); c.fill(); } }
    if (mood === "dust") { c.lineWidth = 1.5; const M = [B.x + B.w * 0.5, B.y + B.h * 0.55]; for (let i = 0; i < 26; i++) { const t = still ? i / 26 : (now / 5200 + i / 26) % 1, r = (20 + t * Math.min(B.w, B.h) * 0.5), a = (still ? 0 : now / 700) + i * 1.9; c.globalAlpha = on * 0.4 * (1 - t); c.strokeStyle = i % 2 ? "#d9b878" : "#a98a56"; c.beginPath(); c.ellipse(M[0], M[1] - t * 60, r, r * 0.34, 0, a, a + 1.6); c.stroke(); } }
    if (mood === "fire") for (let i = 0; i < 80; i++) { const a = (i / 80) * TAU, t = still ? 0.4 : (now / (900 + (i % 5) * 170) + i * 0.37) % 1, M = [B.x + B.w / 2, B.y + B.h * 0.52], x = M[0] + Math.cos(a) * B.w * 0.4 + Math.sin(i * 7) * 24, y = M[1] + Math.sin(a) * B.h * 0.34 - t * 64 * k, gone = still ? 0.4 : 1 - clamp((since - 5200) / 1800); c.globalAlpha = on * (1 - t) * 0.85 * gone; c.fillStyle = i % 3 ? "#ff9a3c" : "#ffcf6a"; c.beginPath(); c.arc(x, y, (7 * (1 - t) + 1.4) * k, 0, TAU); c.fill(); } // and then he swallows it
    c.restore();
  }
}
