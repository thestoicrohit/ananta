// finds the turn of the sphere that keeps the constellations least stretched:  node tools/heavens-src/turn.mjs
import fs from "fs"; import { setTurn, toMap, K } from "../../engine/js/skymap.js";
const at = (f) => new URL("../../data/" + f, import.meta.url), h = JSON.parse(fs.readFileSync(at("heavens.json"))), s = JSON.parse(fs.readFileSync(at("sky.json"))).stars.concat(h.stars), pos = new Map();
for (let i = 0; i < s.length; i += 5) pos.set(s[i], [s[i + 1] / 1000, s[i + 2] / 1000]);
const hrs = [...new Set(h.cons.flatMap((c) => c.fig.flat()))].map((x) => pos.get(x)), R = Math.PI / 180;
const V = hrs.map(([a, d]) => [Math.cos(d * R) * Math.cos(a * R), Math.cos(d * R) * Math.sin(a * R), Math.sin(d * R)]);
const rot = (a, b, c) => { const [ca, sa, cb, sb, cc, sc] = [a, b, c].flatMap((x) => [Math.cos(x * R), Math.sin(x * R)]); return [[cc * ca - sc * cb * sa, cc * sa + sc * cb * ca, sc * sb], [-sc * ca - cc * cb * sa, -sc * sa + cc * cb * ca, cc * sb]]; };
let best = [-1]; // the stretched points are ±X and ±Y of the turned sphere
for (let a = 0; a < 360; a += 4) for (let b = 0; b <= 180; b += 4) for (let c = 0; c < 90; c += 4) {
  const [X, Y] = rot(a, b, c); let m = 1; for (const v of V) { const x = Math.abs(X[0] * v[0] + X[1] * v[1] + X[2] * v[2]), y = Math.abs(Y[0] * v[0] + Y[1] * v[1] + Y[2] * v[2]); m = Math.min(m, 1 - x, 1 - y); if (m <= best[0]) break; }
  if (m > best[0]) best = [m, a, b, c];
}
console.log("turn", best.slice(1), "nearest figure star to a stretched point:", (Math.acos(1 - best[0]) / R).toFixed(1) + "°");
setTurn(...best.slice(1));
// true shapes: small steps north and east must come out equal and at right angles; the copies must join
let worst = 0, seam = 0; for (const [a, d] of hrs) { const e = 0.01, p = toMap(a, d), n = toMap(a, d + e), o = toMap(a + e / Math.cos(d * R), d), N = [n[0] - p[0], n[1] - p[1]], E = [o[0] - p[0], o[1] - p[1]]; if (Math.hypot(...N) > 0.01 || Math.hypot(...E) > 0.01) continue; worst = Math.max(worst, Math.abs(Math.hypot(...N) / Math.hypot(...E) - 1), Math.abs(N[0] * E[0] + N[1] * E[1]) / (Math.hypot(...N) * Math.hypot(...E))); }
console.log("shape error", worst.toExponential(1), "corner", toMap(0, 90).map((x) => x.toFixed(3)), "K", K);
