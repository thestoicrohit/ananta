// Checks engine/js/ephem.js against JPL Horizons (tools/sky-ref.json). node tools/sky-test.mjs
import fs from "fs";
import { grahas, frames, place, altaz } from "../engine/js/ephem.js";
const ref = JSON.parse(fs.readFileSync(new URL("./sky-ref.json", import.meta.url)));
const dif = (a, b) => Math.abs(((a - b + 540) % 360) - 180); let bad = 0;
for (const [id, rows] of Object.entries(ref.ecl)) {
  let L = 0, B = 0; for (const [ms, lon, lat] of rows) { const g = grahas(ms)[id]; L = Math.max(L, dif(g.lon, lon)); B = Math.max(B, Math.abs(g.lat - lat)); }
  const ok = L < 0.25 && B < 0.1; if (!ok) bad++;
  console.log(`${ok ? "ok " : "BAD"} ${id}: worst longitude ${L.toFixed(3)}°, latitude ${B.toFixed(3)}° over ${rows.length} dates`);
}
for (const [id, rows] of Object.entries(ref.azalt)) {
  let m = 0; for (const [ms, az, alt] of rows) { const p = altaz(place(frames(ms, 28.6, 77.2), grahas(ms), id)); m = Math.max(m, Math.abs(p.alt - alt), dif(p.az, az) * Math.cos(alt * Math.PI / 180)); }
  if (m > 0.3) bad++; console.log(`${m > 0.3 ? "BAD" : "ok "} ${id} in the Delhi sky: worst ${m.toFixed(3)}°`);
}
console.log(bad ? `${bad} FAILED` : "OK"); process.exit(bad ? 1 : 0);
