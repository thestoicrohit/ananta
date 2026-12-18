// checks the heavens behind the map:  node tools/heavens-test.mjs
import fs from "fs"; import { toMap, K, copy, nearest, orbitAt, radec } from "../engine/js/skymap.js"; import { helio } from "../engine/js/ephem.js";
const at = (f) => new URL("../" + f, import.meta.url), h = JSON.parse(fs.readFileSync(at("data/heavens.json"))), sky = JSON.parse(fs.readFileSync(at("data/sky.json")));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("✗", m); } };
const s = sky.stars.concat(h.stars), hr = new Set(); for (let i = 0; i < s.length; i += 5) { ok(!hr.has(s[i]), "star twice " + s[i]); hr.add(s[i]); }
ok(h.cons.length === 88 && new Set(h.cons.map((c) => c.id)).size === 88, "88 constellations");
for (const c of [...h.cons, ...h.asterisms]) { for (const x of c.fig.flat()) ok(hr.has(x), c.id + " star " + x); ok(c.name && c.hi && c.en && c.hiText && /[ऀ-ॿ]/.test(c.hi + c.hiText), c.id + " words"); }
for (const x of [...h.showers, ...h.words]) ok(x.name && x.hi && x.en && x.hiText, x.name + " words"); for (const [k, v] of Object.entries(h.told)) ok(v.length === 2 && h.comets.some((c) => c[0] === k), k);
ok(h.deep.filter((d) => /^m\d/.test(d.id)).length === 110, "110 Messier objects"); for (const d of h.deep) ok(d.ra >= 0 && d.ra < 360 && Math.abs(d.dec) <= 90, d.id + " place");
// the map: whole sky inside the square, shapes kept, never mirrored, edges joined
const R = Math.PI / 180; let shape = 0;
for (let a = 1; a < 360; a += 7) for (let d = -84; d < 88; d += 6) {
  const p = toMap(a, d), n = toMap(a, d + 0.02), e = toMap(a + 0.02 / Math.cos(d * R), d); ok(Math.abs(p[0]) <= K + 1e-9 && Math.abs(p[1]) <= K + 1e-9, "outside");
  const N = [nearest(...n, ...p), p].reduce((x, y) => [x[0] - y[0], x[1] - y[1]]), E = [nearest(...e, ...p), p].reduce((x, y) => [x[0] - y[0], x[1] - y[1]]), ln = Math.hypot(...N), le = Math.hypot(...E);
  ok(ln < 0.01 && le < 0.01, `seam at ${a}, ${d}`); ok(N[0] * E[1] - N[1] * E[0] < 0, `mirrored at ${a}, ${d}`); shape = Math.max(shape, Math.abs(ln / le - 1));
}
ok(shape < 0.05, "shape " + shape); const c = copy(0.3, 0.2, 1, 0); ok(Math.abs(c[0] - (2 * K - 0.3)) < 1e-12 && c[1] === -0.2, "copy");
// comets against JPL Horizons (astrometric place from the Earth's centre)
const ref = JSON.parse(fs.readFileSync(at("tools/comet-ref.json"))); let worst = 0;
for (const [name, mjd, ra, dec] of ref) { const o = h.comets.find((x) => x[0].startsWith(name)), E = helio("earth", (mjd - 51544.5) / 36525), p = orbitAt(o, mjd), q = radec(p[0] - E[0], p[1] - E[1], p[2] - E[2]); const sep = Math.acos(Math.min(1, Math.sin(dec * R) * Math.sin(q[1] * R) + Math.cos(dec * R) * Math.cos(q[1] * R) * Math.cos((ra - q[0]) * R))) / R; worst = Math.max(worst, sep); console.log(`  ${name} ${mjd}: off by ${sep.toFixed(2)}°`); ok(sep < 2.5, name + " place"); }
console.log(bad ? bad + " faults" : `OK — 88 figures, ${hr.size} stars, ${h.comets.length} comets (worst ${worst.toFixed(2)}°), shapes within ${(shape * 100).toFixed(1)}%`); process.exit(bad ? 1 : 0);
