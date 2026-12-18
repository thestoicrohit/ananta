// sky.js — the living sky: today's tithi (lunar day) and the Moon's nakṣatra, computed in the
// browser from low-precision solar & lunar theory (Moon good to ~0.3°) with the Lahiri ayanāṃśa.
// Near a boundary the true tithi / nakṣatra may differ by a few hours — the card says "about".

const RAD = Math.PI / 180;
const TITHI = ["Pratipadā", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī", "Ṣaṣṭhī", "Saptamī", "Aṣṭamī",
  "Navamī", "Daśamī", "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī"];
export const NAKSHATRA_IDS = ["ashvini", "bharani", "krittika", "rohini", "mrigashira", "ardra", "punarvasu", "pushya",
  "ashlesha", "magha", "purva-phalguni", "uttara-phalguni", "hasta", "chitra", "svati", "vishakha", "anuradha",
  "jyeshtha", "mula", "purva-ashadha", "uttara-ashadha", "shravana", "dhanishtha", "shatabhisha",
  "purva-bhadrapada", "uttara-bhadrapada", "revati"];

const norm = (x) => ((x % 360) + 360) % 360;
const sin = (x) => Math.sin(x * RAD);

export function skyAt(date = new Date()) {
  const d = date.getTime() / 864e5 + 2440587.5 - 2451545.0; // days since J2000.0
  // Sun (apparent ecliptic longitude, ~0.01°)
  const g = norm(357.529 + 0.98560028 * d);
  const sun = norm(280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.020 * sin(2 * g));
  // Moon (main periodic terms)
  const L = 218.316 + 13.176396 * d, M = 134.963 + 13.064993 * d, D = 297.850 + 12.190749 * d, Ms = g;
  const moon = norm(L + 6.289 * sin(M) - 1.274 * sin(M - 2 * D) + 0.658 * sin(2 * D) - 0.186 * sin(Ms)
    - 0.059 * sin(2 * M - 2 * D) - 0.057 * sin(M - 2 * D + Ms) + 0.053 * sin(M + 2 * D) + 0.046 * sin(2 * D - Ms)
    + 0.041 * sin(M - Ms) - 0.035 * sin(D) - 0.031 * sin(M + Ms));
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
  const start = newMoonBefore(date.getTime());
  const key = Math.round(start / 36e5);
  if (_monthCache.has(key)) return _monthCache.get(key);
  const next = newMoonBefore(start + 32 * DAY);
  const r0 = signAt(start), r1 = signAt(next);
  const index = (r0 + 1) % 12;
  const m = { index, name: MONTHS[index], adhika: r0 === r1, start, end: next };
  _monthCache.set(key, m);
  return m;
}

// The festivals of the coming year. Each is kept on the day whose chosen moment sees its tithi:
// sunrise by default; `at: "midday"` (Gaṇeśa, Rāma — born at noon), `"afternoon"` (aparāhṇa: Vijayādaśamī), `"dusk"` (pradoṣa: Lakṣmī Pūjā,
// Holikā, Narasiṁha), `"midnight"` (Śivarātri, Janmāṣṭamī — the night after that day). A tithi that
// slips between two such moments (kṣaya) is kept on the day it passes; one that spans two (vṛddhi)
// on the first. Local time, so near a boundary the true day may differ by one.
const AT = { sunrise: 6, midday: 12, afternoon: 14.5, dusk: 18.5, midnight: 24 };
export function sacredYear(festivals, from = new Date(), days = 380) {
  const out = [];
  const d0 = new Date(from); d0.setHours(0, 0, 0, 0);
  const memo = new Map();
  const at = (dayIdx, hour) => {
    const k = dayIdx * 100 + hour; if (memo.has(k)) return memo.get(k);
    const t = new Date(d0.getTime() + dayIdx * DAY + hour * 36e5);
    const s = skyAt(t), m = lunarMonth(t);
    const v = { tithi: s.tithiIndex, sign: Math.floor(s.sunSid / 30), month: m.index, adhika: m.adhika, mon: m };
    memo.set(k, v); return v;
  };
  const last = new Map();
  for (let i = 0; i < days; i++) {
    const date = new Date(d0.getTime() + i * DAY + 12 * 36e5);
    for (const f of festivals) {
      if (f.solar != null) {
        const a = at(i, 6).sign, b = at(i + 1, 6).sign;
        if (a !== b && b === f.solar) out.push({ fest: f, date, month: null });
        continue;
      }
      const hr = AT[f.at || "sunrise"];
      const x = at(i, hr), y = at(i + 1, hr);
      if (x.adhika) continue; // festivals are not kept in an intercalary month
      const owned = [x.tithi];
      if ((((y.tithi - x.tithi) + 30) % 30) === 2) owned.push((x.tithi % 30) + 1);
      if (!owned.includes(f.tithi)) continue;
      const month = f.tithi === x.tithi ? x.month : y.month;
      if (month !== f.month) continue;
      if (last.has(f.id) && i - last.get(f.id) < 5) continue; // vṛddhi: keep the first day
      last.set(f.id, i);
      out.push({ fest: f, date, month: f.tithi === x.tithi ? x.mon : y.mon });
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
