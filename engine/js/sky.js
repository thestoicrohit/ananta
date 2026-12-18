// sky.js — the living sky: today's tithi (lunar day) and the Moon's nakṣatra, computed in the
// browser from short solar & lunar series (good to a few minutes of a tithi's edge) with the Lahiri ayanāṃśa.
// Near a boundary the true tithi / nakṣatra may differ by some minutes — the card says "about".

const RAD = Math.PI / 180;
const TITHI = ["Pratipadā", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī", "Ṣaṣṭhī", "Saptamī", "Aṣṭamī",
  "Navamī", "Daśamī", "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī"];
export const NAKSHATRA_IDS = ["ashvini", "bharani", "krittika", "rohini", "mrigashira", "ardra", "punarvasu", "pushya",
  "ashlesha", "magha", "purva-phalguni", "uttara-phalguni", "hasta", "chitra", "svati", "vishakha", "anuradha",
  "jyeshtha", "mula", "purva-ashadha", "uttara-ashadha", "shravana", "dhanishtha", "shatabhisha",
  "purva-bhadrapada", "uttara-bhadrapada", "revati"];

const norm = (x) => ((x % 360) + 360) % 360;
const sin = (x) => Math.sin(x * RAD);

// [amplitude°, multiples of D, M☉, M☾, F]
const MOON = [[6.288774, 0, 0, 1, 0], [1.274027, 2, 0, -1, 0], [0.658314, 2, 0, 0, 0], [0.213618, 0, 0, 2, 0], [-0.185116, 0, 1, 0, 0],
  [-0.114332, 0, 0, 0, 2], [0.058793, 2, 0, -2, 0], [0.057066, 2, -1, -1, 0], [0.053322, 2, 0, 1, 0], [0.045758, 2, -1, 0, 0],
  [-0.040923, 0, 1, -1, 0], [-0.034720, 1, 0, 0, 0], [-0.030383, 0, 1, 1, 0], [0.015327, 2, 0, 0, -2], [-0.012528, 0, 0, 1, 2],
  [0.010980, 0, 0, 1, -2], [0.010675, 4, 0, -1, 0], [0.010034, 0, 0, 3, 0], [0.008548, 4, 0, -2, 0], [-0.007888, 2, 1, -1, 0],
  [-0.006766, 2, 1, 0, 0], [-0.005163, 1, 0, -1, 0], [0.004987, 1, 1, 0, 0], [0.004036, 2, -1, 1, 0], [0.003994, 2, 0, 2, 0]];

export function skyAt(date = new Date()) {
  const d = date.getTime() / 864e5 + 2440587.5 - 2451545.0; // days since J2000.0
  // Sun (apparent ecliptic longitude, ~0.01°)
  const g = norm(357.529 + 0.98560028 * d);
  const sun = norm(280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.020 * sin(2 * g));
  // Moon (the larger periodic terms of the ELP series, after Meeus; ~0.02°)
  const D = 297.8502 + 12.19074912 * d, M = 134.9634 + 13.06499295 * d, F = 93.2721 + 13.22935024 * d;
  let moon = 218.3164 + 13.17639648 * d;
  for (const [c, a, b, m, f] of MOON) moon += c * sin(a * D + b * g + m * M + f * F);
  moon = norm(moon);
  const year = 2000 + d / 365.25;
  const ayanamsha = 23.853 + (year - 2000) * 0.013969; // Lahiri (Citrapakṣa), linear — fine for centuries near now
  const elong = norm(moon - sun);
  const t = Math.floor(elong / 12);           // 0..29
  const paksha = t < 15 ? "Śukla" : "Kṛṣṇa";
  const k = t % 15;
  const tithi = k === 14 ? (t < 15 ? "Pūrṇimā" : "Amāvasyā") : TITHI[k];
  const sid = norm(moon - ayanamsha);
  const nx = Math.floor(sid / (360 / 27));
  const into = (sid % (360 / 27)) / (360 / 27);
  const observance =
    k === 14 ? (t < 15 ? "Pūrṇimā — the full moon" : "Amāvasyā — the new moon, for the ancestors") :
    k === 10 ? "Ekādaśī — Viṣṇu's fast day" :
    k === 3 && t >= 15 ? "Saṅkaṣṭī Caturthī — kept for Gaṇeśa" :
    k === 3 ? "Vināyaka Caturthī — Gaṇeśa's day" :
    k === 13 && t >= 15 ? "Māsa Śivarātri — Śiva's night" :
    k === 12 ? "Pradoṣa — Śiva at twilight" : null;
  return { tithiIndex: t + 1, tithi, paksha, nakshatra: NAKSHATRA_IDS[nx], nakshatraIndex: nx, into,
    illumination: (1 - Math.cos(elong * RAD)) / 2, waxing: t < 15, observance, elong, sun, moon,
    sunSid: norm(sun - ayanamsha) };
}

// ---------------------------------------------------------------------------------------------
// The lunar month (amānta: new moon to new moon). A month is named for the sidereal sign the Sun
// holds at the new moon that opens it (Sun in Mīna → Caitra, Meṣa → Vaiśākha …). When two new
// moons fall with the Sun in the same sign, the first month is adhika — an extra, intercalary month.
export const MONTHS = ["Caitra", "Vaiśākha", "Jyeṣṭha", "Āṣāḍha", "Śrāvaṇa", "Bhādrapada", "Āśvina", "Kārttika",
  "Mārgaśīrṣa", "Pauṣa", "Māgha", "Phālguna"];
const DAY = 864e5;
const elongMs = (ms) => skyAt(new Date(ms)).elong;
// the new moon at or before `ms`
export function newMoonBefore(ms) {
  let b = ms, eb = elongMs(b);
  for (let i = 0; i < 33; i++) {
    const a = b - DAY, ea = elongMs(a);
    if (ea > eb + 180 || (ea > 300 && eb < 60)) { // the elongation wrapped through 0 between a and b
      let lo = a, hi = b;
      for (let k = 0; k < 36; k++) { const m = (lo + hi) / 2; if (elongMs(m) > 180) lo = m; else hi = m; }
      return hi;
    }
    b = a; eb = ea;
  }
  return ms - 29.53 * DAY; // unreachable in practice
}
const signAt = (ms) => Math.floor(skyAt(new Date(ms)).sunSid / 30); // 0 = Meṣa … 11 = Mīna
const _monthCache = new Map();
// the lunar month in force at `date`: { index 0–11, name, adhika, start, end }
export function lunarMonth(date = new Date()) {
  const ms = date.getTime();
  for (const m of _monthCache.values()) if (ms >= m.start && ms < m.end) return m; // already worked out
  const start = newMoonBefore(ms);
  const key = Math.round(start / 36e5);
  const next = newMoonBefore(start + 32 * DAY);
  const r0 = signAt(start), r1 = signAt(next);
  const index = (r0 + 1) % 12;
  const m = { index, name: MONTHS[index], adhika: r0 === r1, start, end: next };
  _monthCache.set(key, m);
  return m;
}

// The festivals of the coming year. Each is kept on the day whose chosen moment sees its tithi:
// sunrise by default; `at: "midday"` (Gaṇeśa, Rāma — born at noon), `"afternoon"` (aparāhṇa: Vijayādaśamī),
// `"dusk"` (pradoṣa: Lakṣmī Pūjā, Narasiṁha), `"midnight"` (Śivarātri, Janmāṣṭamī — the night after that
// day), `"forenoon"` (Akṣaya Tṛtīyā). A tithi that slips between two such moments (kṣaya) is kept on the day it passes; one that spans
// two (vṛddhi) on the first. Special customs, each a field in festivals.json:
//   at: "evening"     once dusk is over (Kālabhairava) · last: true  of two fitting days, the second (Narasiṁha)
//   adhika: true      kept in the extra month when the year has one (Gaṅgā Dussehrā)
//   adhika: "only"    exists only in an extra month (Padminī, Paramā Ekādaśī)
//   bhadra: true      Holikā: leaves the Bhadrā half of the full moon for the next evening when it can
//   star: "rohini"    a second day that carries the star wins over a first that does not (Janmāṣṭamī)
//   dayAfter: "<id>"  always the day after another festival (Holī)
// Checked against published New Delhi dates by tools/calendar-test.mjs.
const LAT = 28.6, RAD1 = Math.PI / 180;
// sunrise and sunset by the local clock, for north India (elsewhere: the same latitude on that zone's meridian)
function sunTimes(noonMs) {
  const d = noonMs / 864e5 + 2440587.5 - 2451545.0, g = (357.529 + 0.98560028 * d) * RAD1;
  const q = 280.459 + 0.98564736 * d, L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD1;
  const e = 23.439 * RAD1, dec = Math.asin(Math.sin(e) * Math.sin(L));
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD1;
  const eot = ((q - ra + 180) % 360 + 360) % 360 - 180; // degrees the true Sun runs ahead of the clock
  const H = Math.acos((Math.sin(-0.833 * RAD1) - Math.sin(LAT * RAD1) * Math.sin(dec)) / (Math.cos(LAT * RAD1) * Math.cos(dec))) / RAD1;
  const y = new Date(noonMs).getFullYear();
  const off = (dt) => -dt.getTimezoneOffset() / 60;
  const std = Math.min(off(new Date(y, 0, 1)), off(new Date(y, 6, 1))), dst = off(new Date(noonMs)) - std;
  const noon = 12 + dst + (std === 5.5 ? (82.5 - 77.2) / 15 : 0) - eot / 15;
  return { rise: noon - H / 15, set: noon + H / 15, noon };
}
export function sacredYear(festivals, from = new Date(), days = 380) {
  const out = [];
  const d0 = new Date(from); d0.setHours(0, 0, 0, 0);
  const dayAt = (i) => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i);
  const suns = new Map(), memo = new Map();
  const sun = (i) => { if (!suns.has(i)) suns.set(i, sunTimes(dayAt(i).getTime() + DAY / 2)); return suns.get(i); };
  const hourOf = (i, when) => {
    const { rise, set, noon } = sun(i);
    return { sunrise: rise, midday: noon, afternoon: rise + 0.6 * (set - rise), dusk: set + 0.4, evening: set + 2.8, midnight: noon + 12, sunset: set, forenoon: rise + 0.2 * (set - rise), late: rise + 0.875 * (set - rise) }[when];
  };
  const at = (i, when) => {
    const k = i + when; if (memo.has(k)) return memo.get(k);
    const t = new Date(dayAt(i).getTime() + hourOf(i, when) * 36e5);
    const s = skyAt(t), m = lunarMonth(t);
    const v = { tithi: s.tithiIndex, half: (s.elong % 12) / 12, star: s.nakshatra, sign: Math.floor(s.sunSid / 30), month: m.index, adhika: m.adhika, mon: m };
    memo.set(k, v); return v;
  };
  const followers = festivals.filter((f) => f.dayAfter);
  const push = (f, i, mon) => {
    if (i >= 0 && i < days) out.push({ fest: f, date: new Date(dayAt(i).getTime() + DAY / 2), month: mon });
    for (const g of followers) if (g.dayAfter === f.id) push(g, i + 1, mon);
  };
  const last = new Map();
  for (let i = -3; i < days; i++) { // a few days early, so a shifted or doubled day is judged the same whenever we look
    for (const f of festivals) {
      if (f.dayAfter) continue;
      if (f.solar != null) { // Makara entered after sunset is kept the next day; the others, until midnight, the same day
        const edge = f.solar === 9 ? "sunset" : "midnight";
        if (at(i - 1, edge).sign !== at(i, edge).sign && at(i, edge).sign === f.solar) push(f, i, null);
        continue;
      }
      const when = f.at || "sunrise";
      const x = at(i, when), y = at(i + 1, when);
      const owned = [x.tithi];
      if ((((y.tithi - x.tithi) + 30) % 30) === 2) owned.push((x.tithi % 30) + 1);
      if (!owned.includes(f.tithi)) continue;
      const v = f.tithi === x.tithi ? x : y;
      if (f.adhika === "only") { if (!v.adhika) continue; }
      else {
        if (v.month !== f.month || (v.adhika && !f.adhika)) continue;
        if (f.adhika && !v.adhika) { const pm = lunarMonth(new Date(v.mon.start - DAY)); if (pm.adhika && pm.index === f.month) continue; }
      }
      if (last.has(f.id) && i - last.get(f.id) < 5) continue; // vṛddhi: keep the first day
      last.set(f.id, i);
      let day = i;
      if (f.last && y.tithi === f.tithi) day = i + 1;
      if (when === "midnight" && f.tithi !== x.tithi) day = i + 1; // begins and ends between two midnights: the day it fills
      if (f.tithi % 15 === 11 && when === "sunrise" && f.tithi === x.tithi) {
        if (y.tithi === f.tithi) day = i + 1;                     // Ekādaśī at two sunrises: the second
        else if (y.tithi === f.tithi + 2) day = i - 1;            // no Dvādaśī sunrise to break the fast on: a day early
      }
      if (f.bhadra && x.half < 0.5 && at(i + 1, "late").tithi === f.tithi) day = i + 1;
      if (f.star && x.star !== f.star && y.star === f.star && at(i + 1, "sunrise").tithi === f.tithi) day = i + 1;
      push(f, day, v.mon);
    }
  }
  return out.sort((p, q) => p.date - q.date);
}

// a little moon glyph drawn for the phase
export function moonSVG(s, size = 26) {
  const r = size / 2 - 1, c = size / 2;
  const f = Math.cos(s.elong * RAD); // 1 new → -1 full
  const rx = Math.abs(f) * r;
  const lit = "#f3e6c4", dark = "#1b2530";
  // lit half on the right when waxing
  const side = s.waxing ? 1 : 0;
  const halfLit = `M ${c} ${c - r} A ${r} ${r} 0 0 ${side} ${c} ${c + r}`;
  const term = `A ${rx} ${r} 0 0 ${f > 0 ? side : 1 - side} ${c} ${c - r}`;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="${dark}" stroke="rgba(243,230,196,0.4)"/><path d="${halfLit} ${term} Z" fill="${lit}"/></svg>`;
}
