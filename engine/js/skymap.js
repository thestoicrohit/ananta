// skymap.js — the whole sky on one square, and the paths of comets.
// Peirce's quincuncial map (1879): it keeps every shape true, and its squares join edge to edge for ever, each turned half
// round from its neighbour. That is why the stars behind the universes never end. Only four points of the sky are badly
// stretched; the sphere is turned first so that they fall where there is little to see.

const RAD = Math.PI / 180;
export const K = 1.3110287771461; // half the side of the square
// the turn that puts the four stretched points in quiet places (found by tools/heavens-src/turn.mjs)
let TURN;
export const setTurn = (a, b, c) => {
  const [ca, sa, cb, sb, cc, sc] = [a, b, c].flatMap((x) => [Math.cos(x * RAD), Math.sin(x * RAD)]);
  TURN = [cc * ca - sc * cb * sa, cc * sa + sc * cb * ca, sc * sb, -sc * ca - cc * cb * sa, -sc * sa + cc * cb * ca, cc * sb, sb * sa, -sb * ca, cb];
};

setTurn(144, 116, 40);

const csqrt = (a, b) => { const m = Math.hypot(a, b), r = Math.sqrt((m + Math.abs(a)) / 2); if (!r) return [0, 0]; return a >= 0 ? [r, b / (2 * r)] : [Math.abs(b) / (2 * r), b < 0 ? -r : r]; };
const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
// Carlson's symmetric integral, for complex numbers: the square's side comes from z·RF(1 − z², 1 + z², 1)
function rf(x, y, z) {
  for (let i = 0; i < 9; i++) {
    const a = csqrt(...x), b = csqrt(...y), c = csqrt(...z), ab = mul(a, b), bc = mul(b, c), ca = mul(c, a), l = [ab[0] + bc[0] + ca[0], ab[1] + bc[1] + ca[1]];
    x = [(x[0] + l[0]) / 4, (x[1] + l[1]) / 4]; y = [(y[0] + l[0]) / 4, (y[1] + l[1]) / 4]; z = [(z[0] + l[0]) / 4, (z[1] + l[1]) / 4];
  }
  const m = [(x[0] + y[0] + z[0]) / 3, (x[1] + y[1] + z[1]) / 3], s = csqrt(...m), d = s[0] * s[0] + s[1] * s[1]; return [s[0] / d, -s[1] / d];
}
/** Right ascension and declination (degrees, J2000) to a place on the square, from −K to K each way. */
export function toMap(ra, dec) {
  const cd = Math.cos(dec * RAD), v = [cd * Math.cos(ra * RAD), cd * Math.sin(ra * RAD), Math.sin(dec * RAD)], T = TURN;
  const X = T[0] * v[0] + T[1] * v[1] + T[2] * v[2], Y = T[3] * v[0] + T[4] * v[1] + T[5] * v[2], Z = T[6] * v[0] + T[7] * v[1] + T[8] * v[2];
  const d = 1 + Math.abs(Z), z = [-X / d, -Y / d], q = mul(z, z); // seen from inside the sphere, as we see the sky
  let [x, y] = mul(z, rf([1 - q[0], -q[1]], [1 + q[0], q[1]], [1, 0]));
  if (Z < 0) { const sx = x < 0 ? -1 : 1, sy = y < 0 ? -1 : 1; [x, y] = [sx * (K - Math.abs(y)), sy * (K - Math.abs(x))]; }
  return [x, y];
}
/** The copy of a point in square (i, j): squares with i + j odd are turned half round. */
export const copy = (x, y, i, j) => ((i + j) & 1 ? [2 * K * i - x, 2 * K * j - y] : [2 * K * i + x, 2 * K * j + y]);
/** The copy of (x, y) nearest to a place on the endless map. */
export function nearest(x, y, tx, ty) {
  const ci = Math.round(tx / (2 * K)), cj = Math.round(ty / (2 * K)); let best = null, bd = Infinity;
  for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const p = copy(x, y, i, j), d = (p[0] - tx) ** 2 + (p[1] - ty) ** 2; if (d < bd) { bd = d; best = p; } }
  return best;
}

// ---------- comets ----------
const GAUSS = 0.01720209895;
const stumpff = (z) => z > 1e-4 ? [(1 - Math.cos(Math.sqrt(z))) / z, (Math.sqrt(z) - Math.sin(Math.sqrt(z))) / Math.sqrt(z) ** 3] : z < -1e-4 ? [(Math.cosh(Math.sqrt(-z)) - 1) / -z, (Math.sinh(Math.sqrt(-z)) - Math.sqrt(-z)) / Math.sqrt(-z) ** 3] : [1 / 2 - z / 24, 1 / 6 - z / 120];
export const period = (e, q) => (e < 1 ? 2 * Math.PI * Math.pow(q / (1 - e), 1.5) / GAUSS : Infinity); // days
/** Where a body stands, in au from the Sun (ecliptic of J2000): ellipse, parabola or hyperbola alike. */
export function orbitAt([, , e, q, inc, node, peri, tp], mjd) {
  let dt = mjd - tp; const P = period(e, q); if (P < 40000) dt -= P * Math.round(dt / P);
  const al = (1 - e) / q, M = GAUSS * Math.abs(dt), f = (x) => { const [, c3] = stumpff(al * x * x); return q * x + e * x * x * x * c3 - M; };
  let lo = 0, hi = 1; while (f(hi) < 0) hi *= 2; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; f(m) < 0 ? (lo = m) : (hi = m); }
  const x = (lo + hi) / 2, [c2, c3] = stumpff(al * x * x); return turned(q - x * x * c2, Math.sign(dt) * Math.sqrt(q * (1 + e)) * (x - al * x * x * x * c3), inc, node, peri);
}
export function turned(X, Y, inc, node, peri) {
  const [cw, sw, cn, sn, ci, si] = [peri, node, inc].flatMap((a) => [Math.cos(a * RAD), Math.sin(a * RAD)]);
  return [(cw * cn - sw * sn * ci) * X + (-sw * cn - cw * sn * ci) * Y, (cw * sn + sw * cn * ci) * X + (-sw * sn + cw * cn * ci) * Y, sw * si * X + cw * si * Y];
}
const OB = 23.4392911 * RAD;
/** From the Earth, an ecliptic direction as right ascension, declination (degrees) and distance. */
export function radec(x, y, z) {
  const Y = y * Math.cos(OB) - z * Math.sin(OB), Z = y * Math.sin(OB) + z * Math.cos(OB), d = Math.hypot(x, Y, Z);
  return [((Math.atan2(Y, x) / RAD) + 360) % 360, Math.asin(Z / d) / RAD, d];
}
