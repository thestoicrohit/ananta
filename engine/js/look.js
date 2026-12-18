// look.js — how the cosmos is painted: star and galaxy sprites (drawn once, stamped every frame),
// the curve every thread follows, the deep starfield, and the camera's flight path.

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const rgb = (hex) => { const h = hex.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const WHITE = [255, 250, 236];
// a small repeatable random stream, so each galaxy looks the same on every visit
const stream = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const canvas = (s) => { const c = document.createElement("canvas"); c.width = c.height = s; return c; };

// ---------- stars ----------
export const STAR_REACH = 5.2; // a star's sprite spans this many body-radii from its centre
const stars = new Map();
/** The light around a body: a white-hot heart, its own colour, then its universe's hue. Great ones have rays. */
export function starSprite(col, hue, great) {
  const key = col + hue + (great ? 1 : 0);
  if (stars.has(key)) return stars.get(key);
  const S = great ? 256 : 160, c = canvas(S), x = c.getContext("2d"), m = S / 2;
  const a = rgb(col), b = rgb(hue), body = 1 / STAR_REACH;
  const g = x.createRadialGradient(m, m, 0, m, m, m);
  g.addColorStop(0, rgba(a, 0.9)); g.addColorStop(body, rgba(a, 0.62)); g.addColorStop(body * 1.5, rgba(a, 0.3));
  g.addColorStop(body * 2.4, rgba(mix(a, b, 0.5), 0.12)); g.addColorStop(0.72, rgba(b, 0.035)); g.addColorStop(1, rgba(b, 0));
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  if (great) { // four long fine rays and four short ones
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < 8; i++) {
      const long = i % 2 === 0, L = m * (long ? 0.98 : 0.5), w = m * (long ? 0.02 : 0.014);
      x.save(); x.translate(m, m); x.rotate((i * Math.PI) / 4);
      const r = x.createLinearGradient(0, 0, L, 0);
      r.addColorStop(0, rgba(WHITE, 0.6)); r.addColorStop(0.35, rgba(a, long ? 0.3 : 0.2)); r.addColorStop(1, rgba(a, 0));
      x.fillStyle = r; x.beginPath(); x.moveTo(0, -w); x.lineTo(L, 0); x.lineTo(0, w); x.closePath(); x.fill(); x.restore();
    }
  }
  stars.set(key, c); return c;
}
const orbs = new Map();
/** The body itself, lit from within. */
export function orbSprite(col) {
  if (orbs.has(col)) return orbs.get(col);
  const S = 96, c = canvas(S), x = c.getContext("2d"), m = S / 2, a = rgb(col);
  const g = x.createRadialGradient(m * 0.9, m * 0.86, 0, m, m, m);
  g.addColorStop(0, rgba(WHITE, 1)); g.addColorStop(0.32, rgba(mix(a, WHITE, 0.62), 1)); g.addColorStop(0.78, rgba(a, 1)); g.addColorStop(0.94, rgba(mix(a, [0, 0, 0], 0.18), 1)); g.addColorStop(1, rgba(a, 0));
  x.fillStyle = g; x.beginPath(); x.arc(m, m, m, 0, TAU); x.fill();
  orbs.set(col, c); return c;
}

// ---------- galaxies ----------
const galaxies = new Map();
/** A spiral of glowing cloud and a separate dust of fine stars, in one universe's colour. */
export function galaxySprite(dom, hue, seed) {
  if (galaxies.has(dom)) return galaxies.get(dom);
  const R = stream(Math.floor(seed * 1e9)), a = rgb(hue);
  const warm = mix(a, [255, 196, 140], 0.45), cool = mix(a, [96, 120, 255], 0.35);
  const S = 384, cloud = canvas(S), x = cloud.getContext("2d"), m = S / 2;
  const arms = 2 + Math.floor(R() * 2), wind = 2.6 + R() * 1.4, tilt = R() * TAU;
  const at = (u, spread) => { // a point u (0..1) of the way out along one of the arms
    const ang = tilt + Math.floor(R() * arms) * (TAU / arms) + u * wind + (R() - 0.5) * spread, d = u * m * 0.8;
    return [m + Math.cos(ang) * d, m + Math.sin(ang) * d];
  };
  x.globalCompositeOperation = "lighter";
  const blob = (px, py, r, c, al) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, rgba(c, al)); g.addColorStop(0.5, rgba(c, al * 0.35)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); };
  blob(m, m, m, a, 0.2); blob(m, m, m * 0.4, warm, 0.3); blob(m, m, m * 0.12, WHITE, 0.35);
  for (let i = 0; i < 120; i++) { const u = 0.08 + R() * 0.9, [px, py] = at(u, 0.75); blob(px, py, Math.min(m * (0.07 + R() * 0.13), m - Math.hypot(px - m, py - m)), R() < 0.3 ? cool : R() < 0.35 ? warm : a, 0.105 * (1.15 - u)); }
  const soft = canvas(S), z = soft.getContext("2d"); z.filter = "blur(5px)"; z.drawImage(cloud, 0, 0); // smooth, so it can be stretched wide
  const D = 640, dust = canvas(D), y = dust.getContext("2d"), k = D / S;
  for (let i = 0; i < 620; i++) {
    const u = Math.pow(R(), 0.8), [px, py] = at(u, 0.9), s = 0.8 + R() * R() * 1.9;
    y.fillStyle = rgba(R() < 0.5 ? WHITE : mix(a, WHITE, 0.4), (0.3 + R() * 0.7) * (1.1 - u)); y.beginPath(); y.arc(px * k, py * k, s, 0, TAU); y.fill();
  }
  const out = { cloud: soft, dust }; galaxies.set(dom, out); return out;
}

// ---------- threads ----------
export const BEND = 0.16;
/** Every thread bows the same way round, so a web of them turns like a galaxy instead of bursting like spokes. */
export const bow = (a, b, bend = BEND) => ({ x: (a.x + b.x) / 2 - (b.y - a.y) * bend, y: (a.y + b.y) / 2 + (b.x - a.x) * bend });
export const along = (a, c, b, u) => { const v = 1 - u; return { x: v * v * a.x + 2 * v * u * c.x + u * u * b.x, y: v * v * a.y + 2 * v * u * c.y + u * u * b.y }; };
export function thread(ctx, a, b, bend = BEND) { const c = bow(a, b, bend); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c.x, c.y, b.x, b.y); ctx.stroke(); return c; }
/** A thread that leaves its star softly, is brightest along the way, and takes the other star's colour. */
export function threadOfLight(ctx, a, b, from, to, alpha, width, bend = BEND) {
  const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y), f = rgb(from), t = rgb(to);
  g.addColorStop(0, rgba(f, alpha * 0.1)); g.addColorStop(0.22, rgba(f, alpha * 0.6)); g.addColorStop(0.7, rgba(mix(f, t, 0.7), alpha)); g.addColorStop(1, rgba(t, alpha * 0.55));
  ctx.strokeStyle = g; ctx.lineWidth = width; return thread(ctx, a, b, bend);
}

// ---------- the deep sky ----------
/** Stars at several depths: they slide past at their own pace as you pan, and stream by as you zoom. */
export class DeepSky {
  constructor() {
    const R = stream(108); this.off = { x: 0, y: 0 }; this.prev = null; this.v = { x: 0, y: 0, z: 0 };
    this.layers = Array.from({ length: 4 }, () => Array.from({ length: 120 }, () => ({ x: R(), y: R(), s: 0.6 + R() * R() * 1.3, w: R() < 0.16, p: R() * TAU })));
  }
  draw(ctx, W, H, cam, t, lite) {
    const p = this.prev, v = this.v;
    if (p) {
      const z = Math.log(cam.scale / p.s);
      v.x = clamp((cam.x - p.x) * cam.scale, -80, 80); v.y = clamp((cam.y - p.y) * cam.scale, -80, 80); v.z = clamp(z, -0.12, 0.12);
      this.off.x += v.x * 0.1; this.off.y += v.y * 0.1;
    }
    this.prev = { x: cam.x, y: cam.y, s: cam.scale };
    const T = Math.max(W, H) * 1.02, zoom = Math.log2(cam.scale) * 0.28, n = lite || W < 761 ? 55 : 120;
    ctx.save();
    for (let l = 0; l < 4; l++) {
      const ph = (((l / 4 + zoom) % 1) + 1) % 1, f = Math.pow(2.6, ph), near = Math.sin(Math.PI * ph); // each layer comes forward, passes, and begins again far off
      if (near < 0.04) continue;
      const stretch = v.z * 2.4, long = Math.abs(v.z) > 0.012 && !lite;
      for (let i = 0; i < n; i++) {
        const st = this.layers[l][i];
        const bx = (((st.x * T - this.off.x * (0.5 + ph) + t * 0.0016 * (l + 1)) % T) + T) % T - T / 2, by = (((st.y * T - this.off.y * (0.5 + ph)) % T) + T) % T - T / 2;
        const x = bx * f, y = by * f; if (x < -W / 2 || x > W / 2 || y < -H / 2 || y > H / 2) continue;
        ctx.globalAlpha = near * (0.45 + 0.45 * ph) * (0.6 + 0.4 * Math.sin(t / 1300 + st.p));
        const s = st.s * (1 + ph * 0.9);
        if (long) { ctx.strokeStyle = st.w ? "#f0cf98" : "#cfe0ea"; ctx.lineWidth = s; ctx.beginPath(); ctx.moveTo(W / 2 + x, H / 2 + y); ctx.lineTo(W / 2 + x * (1 - stretch), H / 2 + y * (1 - stretch)); ctx.stroke(); }
        else { ctx.fillStyle = st.w ? "#f0cf98" : "#cfe0ea"; ctx.fillRect(W / 2 + x - s / 2, H / 2 + y - s / 2, s, s); }
      }
    }
    ctx.restore();
  }
}

// ---------- the camera's flight ----------
/** The smoothest path between two views (van Wijk & Nuij): draw back, sail across, come in. */
export function flightPath(from, to, view) {
  const w0 = view / from.scale, w1 = view / to.scale, dx = to.x - from.x, dy = to.y - from.y, d2 = dx * dx + dy * dy, r = 1.25, r2 = r * r;
  const cosh = Math.cosh, sinh = Math.sinh, tanh = Math.tanh;
  if (d2 < (w0 * 0.002) ** 2) {
    const S = Math.abs(Math.log(w1 / w0)) / r || 0.001, k = w1 < w0 ? -1 : 1;
    return { S, at: (u) => ({ x: from.x + dx * u, y: from.y + dy * u, scale: view / (w0 * Math.exp(k * r * u * S)) }) };
  }
  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d2) / (2 * w0 * r2 * d1), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d2) / (2 * w1 * r2 * d1);
  const r0 = -Math.asinh(b0), r1 = -Math.asinh(b1), S = (r1 - r0) / r;
  return { S: Math.abs(S), at: (u) => { const s = u * S, c = cosh(r0), q = (w0 / (r2 * d1)) * (c * tanh(r * s + r0) - sinh(r0)); return { x: from.x + q * dx, y: from.y + q * dy, scale: view / ((w0 * c) / cosh(r * s + r0)) }; } };
}
/** Gentle start, long soft landing. `moving` joins a flight already under way without stopping first. */
const A = 0.36, V = 0.3240, P = 1.7041; // the two halves meet at k = A with the same speed
export const easeFlight = (k, moving) => moving ? 1 - Math.pow(1 - k, 3) : k < A ? (V * k * k) / (A * A) : 1 - (1 - V) * Math.pow((1 - k) / (1 - A), P);
