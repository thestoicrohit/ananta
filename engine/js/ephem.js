// ephem.js — where the Sun, Moon, planets and stars stand, for any moment and place.
// Planets: the Keplerian elements published by JPL for 1800–2050 (E. M. Standish), good to a few
// hundredths of a degree near now; the Moon: the larger terms after Meeus. All in the browser, no network.
// Checked against JPL Horizons by tools/sky-test.mjs.
import { skyAt } from "./sky.js";

const RAD = Math.PI / 180;
export const norm = (x) => ((x % 360) + 360) % 360;
const S = (x) => Math.sin(x * RAD), C = (x) => Math.cos(x * RAD);
const daysJ2000 = (ms) => ms / 864e5 + 2440587.5 - 2451545.0;

// a (au), e, I, L, ϖ, Ω (degrees) — value at J2000 and change per century
const EL = {
  budha: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  shukra: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  mangala: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  brihaspati: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  shani: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
};
// heliocentric place, ecliptic of J2000
export function helio(id, T) {
  const k = EL[id], v = [0, 1, 2, 3, 4, 5].map((i) => k[i] + k[i + 6] * T);
  const [a, e, I, L, peri, node] = v, M = norm(L - peri) * RAD, w = peri - node;
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  return [(C(w) * C(node) - S(w) * S(node) * C(I)) * x + (-S(w) * C(node) - C(w) * S(node) * C(I)) * y,
    (C(w) * S(node) + S(w) * C(node) * C(I)) * x + (-S(w) * S(node) + C(w) * C(node) * C(I)) * y,
    S(w) * S(I) * x + C(w) * S(I) * y];
}
// [amplitude°, D, M☉, M☾, F]: the Moon's latitude
const MLAT = [[5.128122, 0, 0, 0, 1], [0.280602, 0, 0, 1, 1], [0.277693, 0, 0, 1, -1], [0.173237, 2, 0, 0, -1], [0.055413, 2, 0, -1, 1],
  [0.046271, 2, 0, -1, -1], [0.032573, 2, 0, 0, 1], [0.017198, 0, 0, 2, 1], [0.009266, 2, 0, 1, -1], [0.008822, 0, 0, 2, -1], [0.008216, 2, -1, 0, -1]];

export const GRAHAS = ["surya", "chandra", "mangala", "budha", "brihaspati", "shukra", "shani", "rahu", "ketu"];
// geocentric ecliptic longitude and latitude of date, for the nine grahas
export function grahas(ms) {
  const d = daysJ2000(ms), T = d / 36525, prec = 1.396971 * T, s = skyAt(new Date(ms)), out = {};
  out.surya = { lon: s.sun, lat: 0 };
  const D = 297.8502 + 12.19074912 * d, g = 357.529 + 0.98560028 * d, M = 134.9634 + 13.06499295 * d, F = 93.2721 + 13.22935024 * d;
  out.chandra = { lon: s.moon, lat: MLAT.reduce((q, [c, a, b, m, f]) => q + c * S(a * D + b * g + m * M + f * F), 0) };
  const E = helio("earth", T);
  for (const id of ["mangala", "budha", "brihaspati", "shukra", "shani"]) {
    let lag = 0, v;
    for (let i = 0; i < 2; i++) { const p = helio(id, T - lag / 36525); v = [p[0] - E[0], p[1] - E[1], p[2] - E[2]]; lag = 0.0057755 * Math.hypot(...v); }
    out[id] = { lon: norm(Math.atan2(v[1], v[0]) / RAD + prec), lat: Math.atan2(v[2], Math.hypot(v[0], v[1])) / RAD };
  }
  const node = norm(125.0445 - 0.0529538 * d); // the Moon's mean ascending node: Rāhu, with Ketu opposite
  out.rahu = { lon: node, lat: 0 }; out.ketu = { lon: norm(node + 180), lat: 0 };
  return out;
}

const mul = (A, B) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));
export const apply = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1] + A[0][2] * v[2], A[1][0] * v[0] + A[1][1] * v[1] + A[1][2] * v[2], A[2][0] * v[0] + A[2][1] * v[1] + A[2][2] * v[2]];
export const vec = (lon, lat) => [C(lat) * C(lon), C(lat) * S(lon), S(lat)];
// the two turnings of a moment and place: catalogue stars → (east, north, up), and ecliptic → (east, north, up)
export function frames(ms, lat, lon) {
  const d = daysJ2000(ms), T = d / 36525, th = norm(280.46061837 + 360.98564736629 * d + lon), e = 23.43929 - 0.013004 * T;
  const H = [[-S(th), C(th), 0], [-S(lat) * C(th), -S(lat) * S(th), C(lat)], [C(lat) * C(th), C(lat) * S(th), S(lat)]];
  const zeta = 2306.2181 * T / 3600, z = (2306.2181 * T + 1.09468 * T * T) / 3600, t = 2004.3109 * T / 3600;
  const P = [[C(z) * C(t) * C(zeta) - S(z) * S(zeta), -C(z) * C(t) * S(zeta) - S(z) * C(zeta), -C(z) * S(t)],
    [S(z) * C(t) * C(zeta) + C(z) * S(zeta), -S(z) * C(t) * S(zeta) + C(z) * C(zeta), -S(z) * S(t)],
    [S(t) * C(zeta), -S(t) * S(zeta), C(t)]];
  return { star: mul(H, P), ecl: mul(H, [[1, 0, 0], [0, C(e), -S(e)], [0, S(e), C(e)]]) };
}
// a graha as seen from the place: unit vector (east, north, up); the near Moon sinks a little for an observer on the ground
export function place(fr, g, id) {
  const v = apply(fr.ecl, vec(g[id].lon, g[id].lat));
  if (id !== "chandra") return v;
  v[2] -= 1 / 60.3; const l = Math.hypot(...v); return v.map((x) => x / l);
}
export const altaz = (v) => ({ alt: Math.asin(Math.max(-1, Math.min(1, v[2]))) / RAD, az: norm(Math.atan2(v[0], v[1]) / RAD) });
// the next time `fn(ms)` (an altitude in degrees) crosses the horizon after `from`: { ms, up } or null
export function nextCrossing(fn, from, hours = 25) {
  const step = 12 * 6e4; let a = from, fa = fn(a) + 0.57;
  for (let t = from + step; t <= from + hours * 36e5; t += step) {
    const fb = fn(t) + 0.57;
    if (fa * fb <= 0 && fa !== fb) { let lo = a, hi = t; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if ((fn(m) + 0.57) * fa > 0) lo = m; else hi = m; } return { ms: hi, up: fb > 0 }; }
    a = t; fa = fb;
  }
  return null;
}
