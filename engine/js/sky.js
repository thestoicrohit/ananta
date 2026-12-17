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
    illumination: (1 - Math.cos(elong * RAD)) / 2, waxing: t < 15, observance, elong, sun, moon };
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
