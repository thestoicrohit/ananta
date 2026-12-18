// The Pañcāṅga against published values:  node tools/panchanga-test.mjs
// Drik Panchang, day panchang for New Delhi (28.6358 N, 77.2245 E), read 2026-12-18. Tolerance: 3 minutes.
const { panchanga, YOGAS } = await import("../engine/js/panchanga.js");
const { NAKSHATRA_IDS } = await import("../engine/js/sky.js");
const at = { lat: 28.6358, lon: 77.2245, offset: 330 };
const D = [
  [[2026, 11, 18], { sunrise: "07:08", sunset: "17:27", moonrise: "12:50", moonset: "01:43+", tithi: [9, "23:14"], nakshatra: ["uttara-bhadrapada", "16:10"], yoga: ["Vyatīpāta", "12:19"], karana: ["11:26", "23:14"], abhijit: "11:57", vikrama: 2083, saka: 1948, month: "Mārgaśīrṣa", moonSign: 11, sunSign: 8 }],
  [[2027, 5, 21], { sunrise: "05:24", sunset: "19:22", moonrise: "21:22", moonset: "07:01", tithi: [17, "10:35"], yoga: ["Brahma", "07:51"], karana: ["10:35", "23:50"], abhijit: "11:55", vikrama: 2084, saka: 1949, month: "Jyeṣṭha", moonSign: 8, sunSign: 2 }],
  [[2028, 2, 15], { sunrise: "06:30", sunset: "18:30", moonrise: "23:31", moonset: "08:59", tithi: [20, "16:51"], nakshatra: ["vishakha", "20:44"], yoga: ["Harṣaṇa", "00:06+"], karana: ["16:51", "04:25+"], abhijit: null, vikrama: 2084, saka: 1949, month: "Phālguna", moonSign: 6, sunSign: 11 }],
];
let bad = 0, n = 0;
for (const [[y, m, d], w] of D) {
  const p = panchanga(y, m, d, at), tag = `${y}-${m + 1}-${d}`;
  const hm = (s) => { const [a, b] = s.replace("+", "").split(":").map(Number); return p.midnight + (a * 60 + b + (s.endsWith("+") ? 1440 : 0)) * 6e4; };
  const time = (k, got, want, tol = 3) => { n++; const off = (got - hm(want)) / 6e4; if (Math.abs(off) > tol) { bad++; console.log(`✖ ${tag} ${k}: ${off.toFixed(1)} min from ${want}`); } };
  const eq = (k, got, want) => { n++; if (got !== want) { bad++; console.log(`✖ ${tag} ${k}: ${got}, published ${want}`); } };
  for (const k of ["sunrise", "sunset"]) time(k, p[k], w[k]);
  // the Moon's upper limb at the visible horizon (the astronomers' rule); that almanac waits ~4 minutes more
  for (const k of ["moonrise", "moonset"]) time(k, p[k], w[k], 5);
  eq("tithi", p.tithi[0].n + 1, w.tithi[0]); time("tithi ends", p.tithi[0].until, w.tithi[1]);
  if (w.nakshatra) { eq("nakṣatra", NAKSHATRA_IDS[p.nakshatra[0].n], w.nakshatra[0]); time("nakṣatra ends", p.nakshatra[0].until, w.nakshatra[1]); }
  eq("yoga", YOGAS[p.yoga[0].n], w.yoga[0]); time("yoga ends", p.yoga[0].until, w.yoga[1]);
  w.karana.forEach((t, i) => time(`karaṇa ${i + 1} ends`, p.karana[i].until, t));
  if (w.abhijit) time("abhijit", p.abhijit[0], w.abhijit); else eq("abhijit", p.abhijit, null);
  for (const k of ["vikrama", "saka", "moonSign", "sunSign"]) eq(k, p[k], w[k]); eq("month", p.month.name, w.month);
}
// Rāhu-kāla and Brahma-muhūrta through one week, 14–20 December 2026
const WEEK = [["08:23", "05:16"], ["14:51", "05:17"], ["12:17", "05:17"], ["13:35", "05:18"], ["11:00", "05:18"], ["09:43", "05:19"], ["16:11", "05:20"]];
WEEK.forEach(([r, b], i) => {
  const p = panchanga(2026, 11, 14 + i, at);
  for (const [k, got, want] of [["Rāhu-kāla", p.rahu[0], r], ["Brahma-muhūrta", p.brahma[0], b]]) {
    n++; const [hh, mm] = want.split(":").map(Number), off = (got - p.midnight) / 6e4 - hh * 60 - mm;
    if (Math.abs(off) > 3) { bad++; console.log(`✖ ${14 + i} Dec ${k}: ${off.toFixed(1)} min from ${want}`); }
  }
});
console.log(bad ? `${bad} problem(s) of ${n}` : `OK — ${n} published values match`);
process.exit(bad ? 1 : 0);
