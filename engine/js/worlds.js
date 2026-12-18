// =====================================================================================
// The Fourteen Worlds — Loka-darśana. The egg of Brahmā in depth, with the whole sky to itself: Viṣṇu on
// Śeṣa at the foot, the seven lower worlds, the earth with its ring-islands about Meru, the grahas wheeling
// on their tether from Dhruva, and the high worlds above. Drag to turn it, scroll or use the ladder to travel.
// Order and distances: Viṣṇu Purāṇa 2.4–2.7, Bhāgavata 5.20–5.26. Heights are drawn even, not to scale
// (true ones would hide everything): the card gives the measure the text gives.
// =====================================================================================
import { setThumb } from "./thumb.js";

const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => k * k * k * (k * (k * 6 - 15) + 10);
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const ink = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const rand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Every stop on the ladder, from the top. y: height in the drawing · r: its width · cam: [pitch, distance] when you stand before it.
// say: [English, Hindi] one line · far: what the text gives as its distance · cite · who: those who dwell there
const STOPS = [
  { id: "satyaloka", y: 13.4, r: 2.1, c: "#ffe9b4", cam: [0.34, 8.6], kind: "lotus", band: "up",
    far: ["Six times as far again as Tapas lies above Jana. Those who reach it do not die again.", "तपलोक की दूरी से छह गुना ऊपर। यहाँ पहुँचने वाले फिर नहीं मरते।"], cite: "Viṣṇu Purāṇa 2.7.15", who: ["brahma", "saraswati"] },
  { id: "tapa-loka", y: 11.5, r: 1.9, c: "#ffd9a0", cam: [0.32, 8], kind: "flames", band: "up",
    far: ["80 million yojanas above Jana-loka. Its Vairāja gods cannot be burned.", "जनलोक से 8 करोड़ योजन ऊपर। यहाँ के वैराज देव अग्नि से नहीं जलते।"], cite: "Viṣṇu Purāṇa 2.7.14", who: [] },
  { id: "jana-loka", y: 9.8, r: 1.9, c: "#f6e2c0", cam: [0.32, 8], kind: "lamps", band: "up",
    far: ["20 million yojanas above Mahar-loka. Sanandana and Brahmā's other pure-minded sons live here.", "महर्लोक से 2 करोड़ योजन ऊपर। यहाँ सनंदन आदि ब्रह्मा के निर्मल पुत्र रहते हैं।"], cite: "Viṣṇu Purāṇa 2.7.13", who: ["kumaras"] },
  { id: "mahar-loka", y: 8.2, r: 2, c: "#cfe6c6", cam: [0.32, 8.2], kind: "lamps", band: "up",
    far: ["10 million yojanas above Dhruva. When the three worlds burn it is left empty, but it is not destroyed.", "ध्रुव से 1 करोड़ योजन ऊपर। तीनों लोकों के जलने पर यह सूना होता है, नष्ट नहीं।"], cite: "Viṣṇu Purāṇa 2.7.12, 2.7.20", who: ["bhrigu"] },
  { id: "svarga", y: 3.9, r: 1.15, c: "#ffd66e", cam: [0.5, 14], kind: "city", band: "up",
    far: ["All that lies between the Sun and Dhruva, 1,400,000 yojanas, is Svarga. The grahas turn within it, tethered to the pole star.", "सूर्य और ध्रुव के बीच के 14 लाख योजन स्वर्ग हैं। ध्रुव से बँधे ग्रह इसी में घूमते हैं।"], cite: "Viṣṇu Purāṇa 2.7.18", who: ["indra", "jayanta", "airavata"] },
  { id: "bhuvar-loka", y: 1.05, r: 3.1, c: "#a9d4ea", cam: [0.2, 10.5], kind: "air", band: "up",
    far: ["From the earth up to the Sun, 100,000 yojanas: the road of the siddhas and the silent sages.", "पृथ्वी से सूर्य तक, 1 लाख योजन। सिद्धों और मुनियों का मार्ग।"], cite: "Viṣṇu Purāṇa 2.7.17", who: ["siddhas", "gandharvas"] },
  { id: "bhu-loka", y: 0, r: 3.5, c: "#93d6a0", cam: [0.82, 9.6], kind: "earth", band: "here",
    far: ["Seven islands, each ringed by its own sea, and each twice as wide as the one within. We live on the innermost, Jambūdvīpa, round golden Meru.", "सात द्वीप, हर एक अपने समुद्र से घिरा और पिछले से दुगुना चौड़ा। हम सबसे भीतर के जंबूद्वीप में, स्वर्णमय मेरु के चारों ओर रहते हैं।"], cite: "Viṣṇu Purāṇa 2.4.87", who: ["meru", "jambudvipa", "plaksha-dvipa", "shalmali-dvipa", "kusha-dvipa", "krauncha-dvipa", "shaka-dvipa", "pushkara-dvipa", "lokaloka"] },
  // the seven lower worlds: each 10,000 yojanas deep; their grounds are white, black, red, yellow, gravel, rock and gold (ViP 2.5.2–3)
  { id: "atala", y: -1.7, r: 2.3, c: "#eef0f4", cam: [0.36, 7.8], kind: "gems", band: "down", ground: ["white", "श्वेत"], who: [] },
  { id: "vitala", y: -2.9, r: 2.25, c: "#7f86a8", cam: [0.36, 7.8], kind: "gems", band: "down", ground: ["black", "कृष्ण"], who: ["shiva"] },
  { id: "sutala", y: -4.1, r: 2.2, c: "#e58a72", cam: [0.36, 7.8], kind: "gems", band: "down", ground: ["red", "अरुण"], who: ["mahabali", "vamana"] },
  { id: "talatala", y: -5.3, r: 2.15, c: "#e8ce74", cam: [0.36, 7.8], kind: "gems", band: "down", ground: ["yellow", "पीत"], who: ["mayasura"] },
  { id: "mahatala", y: -6.5, r: 2.1, c: "#b7a58e", cam: [0.36, 7.8], kind: "gems", band: "down", ground: ["gravel", "कंकरीली"], who: ["nagas"] },
  { id: "rasatala", y: -7.7, r: 2.05, c: "#8f9fb4", cam: [0.36, 7.8], kind: "gems", band: "down", ground: ["rock", "पथरीली"], who: ["nivatakavachas"] },
  { id: "patala", y: -8.9, r: 2, c: "#f2c45a", cam: [0.36, 7.8], kind: "gems", band: "down", ground: ["gold", "स्वर्णमयी"], who: ["vasuki"] },
  { id: "naraka", y: -10.3, r: 1.7, c: "#e0553a", cam: [0.3, 7.6], kind: "embers", band: "below",
    far: ["Beneath the earth and its waters lie the hells, many in number. Each deed is answered there, and then the soul goes on.", "पृथ्वी और जल के नीचे अनेक नरक हैं। वहाँ हर कर्म का फल मिलता है, फिर जीव आगे बढ़ता है।"], cite: "Viṣṇu Purāṇa 2.6.1", who: ["yama", "vaitarani", "chitragupta"] },
  { id: "ananta-shesha", y: -12.2, r: 2.2, c: "#cfd8ff", cam: [0.3, 8.6], kind: "serpent", band: "below",
    far: ["Below the lower worlds. He wears the whole earth on his thousand hoods like a garland, and when he yawns it trembles.", "पातालों के नीचे। वे पूरी पृथ्वी को सहस्र फणों पर माला की तरह धारण करते हैं, और उनके जम्हाई लेने पर वह काँपती है।"], cite: "Viṣṇu Purāṇa 2.5.22–23", who: ["balarama", "lakshmana"] },
  { id: "maha-vishnu", y: -14.1, r: 2.6, c: "#7fc4ff", cam: [0.4, 9], kind: "source", band: "below",
    far: ["The source. From him the lotus rises that holds every world above, and countless other eggs like this one.", "मूल स्रोत। उन्हीं से वह कमल उठता है जो ऊपर के सब लोकों को धारण करता है, और ऐसे असंख्य ब्रह्मांड भी।"], cite: "Viṣṇu Purāṇa 2.7.27; Bhāgavata 2.5", who: ["lakshmi", "causal-ocean", "multiverse"] },
];
const DEEP = ["10,000 yojanas deep, with {g} ground. Nārada, home from a visit, told the gods that the lower worlds are lovelier than heaven. The sun shines there without burning, and the jewels on the serpents' hoods drive off the dark.",
  "10,000 योजन गहरा, {g} भूमि वाला। वहाँ से लौटे नारद ने देवताओं से कहा कि पाताल स्वर्ग से भी सुंदर हैं। वहाँ सूर्य प्रकाश देता है पर तपाता नहीं, और नागों के फणों की मणियाँ अंधकार हर लेती हैं।"];
for (const s of STOPS) if (s.ground) { s.far = [DEEP[0].replace("{g}", s.ground[0]), DEEP[1].replace("{g}", s.ground[1])]; s.cite = "Viṣṇu Purāṇa 2.5.2–8; Bhāgavata 5.24.12"; }

// the wheels of heaven in the order the text gives, with the height of each above the one before, in yojanas (ViP 2.7.5–10)
const WHEELS = [
  { id: "surya", y: 1.75, r: 3.0, c: "#ffcf6a", size: 8.5, sp: 1 }, { id: "chandra", y: 2.25, r: 2.8, c: "#f2ecdc", size: 7, sp: 1.6 },
  { id: "stars", y: 2.75, r: 3.5, c: "#b9c6ff", size: 2, sp: 0.35 },
  { id: "budha", y: 3.25, r: 2.5, c: "#a9e2ae", size: 4.4, sp: 1.35 }, { id: "shukra", y: 3.75, r: 2.28, c: "#fffbe6", size: 5.6, sp: 1.15 },
  { id: "mangala", y: 4.25, r: 2.04, c: "#ff8d62", size: 4.8, sp: 0.85 }, { id: "brihaspati", y: 4.75, r: 1.78, c: "#ffdf9c", size: 6, sp: 0.6 },
  { id: "shani", y: 5.25, r: 1.5, c: "#c9c0e6", size: 5, sp: 0.42 }, { id: "sages", y: 5.75, r: 1.0, c: "#ffe6ad", size: 2.6, sp: 0.28 },
  { id: "dhruva", y: 6.4, r: 0, c: "#ffffff", size: 5, sp: 0 },
];
const ABOVE = { // what the text says of each
  surya: ["100,000 yojanas above the earth", "पृथ्वी से 1 लाख योजन ऊपर"], chandra: ["100,000 above the Sun", "सूर्य से 1 लाख योजन ऊपर"],
  budha: ["200,000 above the stars", "नक्षत्रों से 2 लाख योजन ऊपर"], shukra: ["200,000 above Budha", "बुध से 2 लाख योजन ऊपर"], mangala: ["200,000 above Śukra", "शुक्र से 2 लाख योजन ऊपर"],
  brihaspati: ["200,000 above Maṅgala", "मंगल से 2 लाख योजन ऊपर"], shani: ["200,000 above Bṛhaspati", "बृहस्पति से 2 लाख योजन ऊपर"],
  vasishtha: ["The Seven Sages, 100,000 above Śani", "सप्तर्षि, शनि से 1 लाख योजन ऊपर"], dhruva: ["100,000 above the Seven Sages, the post to which all the wheels are tied", "सप्तर्षियों से 1 लाख योजन ऊपर, वह स्तंभ जिससे सब चक्र बँधे हैं"],
};
const NAKS = "ashvini bharani krittika rohini mrigashira ardra punarvasu pushya ashlesha magha purva-phalguni uttara-phalguni hasta chitra svati vishakha anuradha jyeshtha mula purva-ashadha uttara-ashadha shravana dhanishtha shatabhisha purva-bhadrapada uttara-bhadrapada revati".split(" ");
// the earth from the middle out: island, then the sea around it (ViP 2.4)
const ISLES = [["jambudvipa", "#8fd08a", "#4e7fa8"], ["plaksha-dvipa", "#a3c982", "#8a9a5e"], ["shalmali-dvipa", "#c2c47c", "#8c5f86"], ["kusha-dvipa", "#8fc49a", "#c79a4c"],
  ["krauncha-dvipa", "#b9b58a", "#d8d2c4"], ["shaka-dvipa", "#7fbf9c", "#e6ecf2"], ["pushkara-dvipa", "#c9a9b6", "#5f9fcb"]];
const HOME = { yaw: 0.6, pitch: 0.24, dist: 44, y: 0 };
const IDS = new Set([...STOPS.map((s) => s.id), ...WHEELS.map((w) => w.id), ...ISLES.map((i) => i[0]), "vasishtha", "meru", "lokaloka", ...NAKS]);

export class WorldsView {
  constructor(graph, handlers = {}) {
    Object.assign(this, { graph, ...handlers });
    this._frame = this._frame.bind(this); this._key = this._key.bind(this);
    this.at = -1; this.cam = { ...HOME };
  }
  isOpen() { return !!this.root?.classList.contains("open"); }
  has(id) { return IDS.has(id); }
  t(en, hi) { return this.isHindi?.() ? hi : en; }
  name(id) { const n = this.graph.get(id); return !n ? id : this.isHindi?.() && this.labelOf ? this.labelOf(n) : n.name; }

  // ---- seeing in depth ----
  _aim() {
    const c = this.cam; this.cy = Math.cos(c.yaw); this.sy = Math.sin(c.yaw); this.cp = Math.cos(c.pitch); this.sp = Math.sin(c.pitch);
    this.F = Math.min(this.H * 1.25, this.W * 1.5);
  }
  _p(x, y, z) {
    const X = x * this.cy - z * this.sy, Z = x * this.sy + z * this.cy, Y = y - this.cam.y, d = this.cam.dist - Z * this.cp - Y * this.sp;
    if (d < 0.4) return null;
    const k = this.F / d; return [this.ox + X * k, this.oy - (Y * this.cp - Z * this.sp) * k, k, Z];
  }
  _ring(r, y, from = 0, to = TAU, n = 72) { // a level circle, traced as it is seen
    const c = this.cx; let pen = false; c.beginPath();
    for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n, p = this._p(Math.cos(a) * r, y, Math.sin(a) * r); if (!p) { pen = false; continue; } pen ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); pen = true; }
  }
  _glow(x, y, r, col, a) { // a soft light, from a sprite made once for each colour
    if (r < 0.5 || a < 0.01) return;
    let s = this.glows.get(col);
    if (!s) {
      s = document.createElement("canvas"); s.width = s.height = 96; const g = s.getContext("2d"), q = rgb(col), f = g.createRadialGradient(48, 48, 0, 48, 48, 48);
      f.addColorStop(0, "rgba(255,255,255,1)"); f.addColorStop(0.12, ink(q.map((v) => (v + 255) / 2), 0.95)); f.addColorStop(0.32, ink(q, 0.42)); f.addColorStop(1, ink(q, 0));
      g.fillStyle = f; g.fillRect(0, 0, 96, 96); this.glows.set(col, s);
    }
    const c = this.cx; c.globalAlpha = a; c.drawImage(s, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
  }

  _frame(now) {
    if (!this.isOpen()) return;
    this.raf = requestAnimationFrame(this._frame);
    const gone = now - (this.last || now), dt = Math.min(60, gone); this.last = now; if (document.hidden) return;
    if (gone > 0 && gone < 400) { this.pace = lerp(this.pace || 16, gone, 0.04); if (this.pace > 34 && this.q > 0.8) { this.q = 0.75; this.pace = 16; this._size(); } } // a slow device draws fewer pixels and keeps its smoothness
    if (!this.calm) this.clock += dt;
    const c = this.cam, g = this.goal;
    if (this.sc != null) this._glide(now, dt);
    else if (this.fly) {
      const f = this.fly, k = smooth(clamp((now - f.t0) / f.dur, 0, 1)), hop = Math.sin(Math.PI * k) * f.hop;
      for (const q of ["yaw", "pitch", "y"]) c[q] = lerp(f.from[q], g[q], k); c.dist = lerp(f.from.dist, g.dist, k) + hop;
      if (k >= 1) this.fly = null;
    } else {
      if (this.vel && !this.drag) { c.yaw += this.vel * dt; this.vel *= Math.pow(0.995, dt); if (Math.abs(this.vel) < 1e-5) this.vel = 0; }
      else if (!this.drag && !this.calm) c.yaw += dt * 0.000035; // the worlds turn very slowly by themselves
      const e = 1 - Math.pow(0.992, dt); c.dist = lerp(c.dist, this.zoomTo ?? c.dist, e);
    }
    { const e = 1 - Math.pow(0.994, dt); this.ox = lerp(this.ox, this.oxTo, e); this.oy = lerp(this.oy, this.oyTo, e); }
    if (this.tour && !this.fly && now > this.tour) this._climb(now);
    this._paint();
  }

  _paint() {
    const { W, H, dpr } = this, c = this.cx, T = this.clock / 1000; this._aim(); this.hits = []; this.tags = [];
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "source-over";
    // the sky takes the colour of where you stand
    const now = this.at >= 0 ? STOPS[this.at] : null, want = rgb(now ? now.c : "#8f86d8");
    this.hue = this.hue ? this.hue.map((v, i) => lerp(v, want[i], this.calm ? 1 : 0.04)) : want;
    const depth = clamp((this.cam.y + 14) / 28, 0, 1), bg = c.createLinearGradient(0, 0, 0, H), tone = (k, b) => `rgb(${this.hue.map((v, i) => Math.round(v * k + b[i])).join(",")})`;
    bg.addColorStop(0, tone(0.05 + depth * 0.05, [5, 7, 16])); bg.addColorStop(0.6, tone(0.045, [4, 6, 13])); bg.addColorStop(1, tone(0.03, [3, 3, 8]));
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    for (const s of this.dust) { // far stars, slipping by as you turn and climb
      const x = (((s[0] - this.cam.yaw * 0.16) % 1) + 1) % 1 * W, y = (((s[1] + this.cam.y * 0.006) % 1) + 1) % 1 * H, a = s[2] * (0.75 + 0.25 * Math.sin(T * s[3] + s[0] * 40));
      c.fillStyle = `rgba(226,232,255,${a})`; c.fillRect(x, y, s[4], s[4]);
    }
    c.globalCompositeOperation = "lighter";
    const far = clamp((this.cam.dist - 14) / 20, 0, 1); // 1 when the whole egg is in view
    this._egg(far, T);
    // the lotus stalk that joins them
    const foot = this._p(0, -13.6, 0), top = this._p(0, 13.4, 0);
    if (foot && top) {
      const g = c.createLinearGradient(foot[0], foot[1], top[0], top[1]); g.addColorStop(0, "rgba(120,190,255,0.75)"); g.addColorStop(0.5, "rgba(150,220,170,0.45)"); g.addColorStop(1, "rgba(255,232,180,0.8)");
      c.strokeStyle = g; c.lineWidth = Math.max(1.4, foot[2] * 0.035); c.beginPath(); c.moveTo(foot[0], foot[1]); c.lineTo(top[0], top[1]); c.stroke();
      for (let i = 0; i < 7; i++) { const p = this._p(0, -13.6 + ((i / 7 + T * 0.012) % 1) * 27, 0); if (p) this._glow(p[0], p[1], Math.max(3, p[2] * 0.1), "#ffe9b4", 0.5); } // life rising through it
    }
    const draw = [...STOPS.map((s, i) => ({ y: s.y, f: () => this._world(s, i, T, far) })), ...WHEELS.map((w) => ({ y: w.y, f: () => this._wheel(w, T, far) }))].sort((a, b) => a.y - b.y);
    for (const d of draw) d.f();
    c.globalCompositeOperation = "source-over";
    this._names(far);
  }

  // the shell of Brahmā's egg and the seven coverings round it, each ten times the last in the text (ViP 2.7.22–25)
  _egg(far, T) {
    const o = this._p(0, -0.3, 0), c = this.cx; if (!o || far <= 0.02) return;
    const rx = o[2] * 8.4, ry = o[2] * 16.2, g = c.createRadialGradient(0, 0, 0.72, 0, 0, 1);
    g.addColorStop(0, "rgba(150,160,240,0)"); g.addColorStop(1, `rgba(170,178,255,${0.11 * far})`);
    c.save(); c.translate(o[0], o[1]); c.scale(rx, ry); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
    for (let i = 0; i < 7; i++) {
      c.strokeStyle = `rgba(217,196,143,${(i ? 0.13 - i * 0.013 : 0.5) * far})`; c.lineWidth = i ? 1 : 1.4;
      c.beginPath(); c.ellipse(o[0], o[1], rx + i * 5, ry + i * 5, 0, 0, TAU); c.stroke();
    }
    const a = T * 0.1, hx = o[0] + Math.cos(a) * rx, hy = o[1] + Math.sin(a) * ry; this._glow(hx, hy, 26, "#ffe9b4", 0.35 * far); // a light running along the shell
  }

  _disc(s, col, a, k = 1) { // the floor of a world: glass, brightest at its rim
    const c = this.cx, o = this._p(0, s.y, 0); if (!o) return null;
    const r = s.r * o[2];
    this._ring(s.r, s.y);
    if (a > 0.45) { const g = c.createRadialGradient(o[0], o[1], 0, o[0], o[1], r); g.addColorStop(0, ink(col, 0.3 * a * k)); g.addColorStop(0.6, ink(col, 0.1 * a * k)); g.addColorStop(1, ink(col, 0.22 * a * k)); c.fillStyle = g; } else c.fillStyle = ink(col, 0.14 * a);
    c.fill();
    if (a > 0.3) { c.strokeStyle = ink(col, 0.12 * a); c.lineWidth = Math.max(4, o[2] * 0.09); c.stroke(); } c.strokeStyle = ink(col, 0.85 * a); c.lineWidth = 1.3; c.stroke();
    return o;
  }
  _world(s, i, T, far) {
    const c = this.cx, col = rgb(s.c), here = this.at === i, o = this._p(0, s.y, 0); if (!o || o[1] < -H_(this) || o[1] > this.H + H_(this)) return;
    // what is not being looked at steps back, so the one before you is clear
    const near = this.at < 0 ? 1 : clamp(1.15 - Math.abs(s.y - this.cam.y) / 5.2, 0.16, 1), a = here ? 1 : near, k = o[2], fine = clamp((k - 34) / 60, 0, 1) * a;
    this.hits.push([o[0], o[1], s.r * k * 0.8, Math.max(13, s.r * k * this.sp * 0.8), i]);
    if (here) this._glow(o[0], o[1], s.r * k * 1.5, s.c, 0.2);
    if (s.kind === "earth") this._earth(s, a, fine, T);
    else if (s.kind === "air") { // not a floor but the air itself: three drifting rings and motes
      for (let q = 0; q < 3; q++) { this._ring(s.r * (0.72 + q * 0.14), s.y - 0.25 + q * 0.25); c.strokeStyle = ink(col, 0.28 * a); c.lineWidth = 1; c.stroke(); }
      this._motes(s, 60, T, a, (n) => [rand(n) * s.r, (rand(n + 50) - 0.5) * 1.1, 0.16], s.c);
    } else if (s.kind === "serpent") this._serpent(s, a, T);
    else if (s.kind === "source") {
      for (let q = 1; q <= 6; q++) { this._ring(s.r * 0.35 * q + ((T * 0.1) % 1) * s.r * 0.35, s.y - 0.5); c.strokeStyle = ink(col, (0.34 - q * 0.045) * a); c.lineWidth = 1.1; c.stroke(); } // ripples on the causal waters
      const b = 1 + 0.06 * Math.sin(T * 0.8); this._glow(o[0], o[1], k * 1.9 * b, s.c, 0.75 * a); this._glow(o[0], o[1], k * 0.7 * b, "#ffffff", 0.8 * a);
      this._petals(0, s.y - 0.2, 1.15, 10, T * 0.02, "#f5b7d2", 0.5 * a);
    } else {
      this._disc(s, col, a, here ? 1.5 : 1);
      if (s.kind === "lotus") { this._petals(0, s.y, 1.55, 16, T * 0.015, "#ffc9d8", 0.55 * a); this._petals(0, s.y + 0.1, 0.95, 10, -T * 0.02, "#ffe6ee", 0.7 * a); const p = this._p(0, s.y + 0.35, 0); if (p) this._glow(p[0], p[1], k * 0.55, s.c, 0.65 * a); }
      else if (fine > 0.02 || far > 0) this._dwellings(s, i, T, a, fine);
    }
    this.tags.push({ kind: "world", i, id: s.id, x: o[0] + s.r * k, y: o[1], a: here ? 1 : near, here });
  }
  _petals(x, y, r, n, turn, col, a) {
    const c = this.cx, q = rgb(col);
    for (let i = 0; i < n; i++) {
      const m = turn + i / n * TAU, w = TAU / n * 0.62, at = (ang, rr, up) => this._p(x + Math.cos(ang) * rr, y + up, Math.sin(ang) * rr);
      const p0 = at(m, r * 0.16, 0), p1 = at(m - w, r * 0.62, r * 0.1), p2 = at(m, r, r * 0.3), p3 = at(m + w, r * 0.62, r * 0.1); if (!p0 || !p1 || !p2 || !p3) continue;
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); c.quadraticCurveTo(p3[0], p3[1], p0[0], p0[1]);
      c.fillStyle = ink(q, 0.2 * a); c.fill(); c.strokeStyle = ink(q, 0.7 * a); c.lineWidth = 0.9; c.stroke();
    }
  }
  // the homes of those who live there: towers of light, hermits' lamps, flames of penance, jewels of the deep
  _dwellings(s, i, T, a, fine) {
    const c = this.cx, n = s.kind === "city" ? 46 : s.kind === "gems" ? 40 : s.kind === "embers" ? 44 : 30, list = [];
    for (let j = 0; j < n; j += a < 0.5 ? 3 : 1) { // far from where you stand, a few lights are enough
      const sd = i * 97 + j, ang = rand(sd) * TAU, r = s.r * Math.sqrt(0.06 + 0.84 * rand(sd + 0.5)), x = Math.cos(ang) * r, z = Math.sin(ang) * r;
      let up = s.kind === "city" ? 0.16 + (1 - r / s.r) * 0.8 * (0.5 + rand(sd + 9)) : s.kind === "gems" ? 0.1 + 0.3 * rand(sd + 9) : s.kind === "flames" ? 0.28 + 0.12 * Math.sin(T * 3 + j) : s.kind === "embers" ? (rand(sd + 9) + T * 0.13) % 1 * 1.1 : 0.14;
      const b = this._p(x, s.y, z), p = this._p(x, s.y + up, z); if (b && p) list.push([p[3], b, p, sd, up]);
    }
    list.sort((p, q) => p[0] - q[0]);
    if (fine > 0.12 && s.kind !== "lamps" && s.kind !== "embers") { // towers, flames and pillars, tapering upward: one shape for the whole world
      c.beginPath();
      for (const [, b, p] of list) { const w = Math.max(0.6, b[2] * (s.kind === "city" ? 0.045 : 0.028)); c.moveTo(b[0] - w, b[1]); c.lineTo(p[0], p[1]); c.lineTo(b[0] + w, b[1]); }
      c.fillStyle = ink(rgb(s.c), 0.4 * fine); c.fill();
    }
    for (const [, b, p, sd, up] of list) {
      const tw = 0.7 + 0.3 * Math.sin(T * (1 + rand(sd)) + sd);
      if (s.kind === "embers") { this._glow(p[0], p[1], Math.max(1.5, p[2] * 0.05), "#ff7a45", (1 - up) * 0.9 * a); continue; }
      this._glow(p[0], p[1], Math.max(1.6, p[2] * (s.kind === "lamps" ? 0.09 : 0.06)), s.kind === "gems" ? ["#ff9fb4", "#9fe6ff", "#b9ffb0", "#ffe08a", "#d9b4ff"][sd % 5] : s.c, 0.85 * tw * a);
    }
  }
  _motes(s, n, T, a, where, col) {
    for (let j = 0; j < n; j++) { const [r, up, size] = where(j), ang = rand(j + 0.3) * TAU + T * (0.02 + 0.03 * rand(j + 7)), p = this._p(Math.cos(ang) * r, s.y + up, Math.sin(ang) * r); if (p) this._glow(p[0], p[1], Math.max(1.2, p[2] * size * 0.35), col, 0.55 * a); }
  }
  // Bhū-maṇḍala: seven islands and seven seas, the golden land, the Lokāloka range, and Meru in the middle
  _earth(s, a, fine, T) {
    const c = this.cx, step = s.r / 16.4; c.globalCompositeOperation = "source-over";
    const fill = (r, hex, al) => { this._ring(r, s.y); c.fillStyle = ink(rgb(hex), al); c.fill(); };
    fill(s.r, "#0b1016", 0.9 * a); fill(s.r, "#5d5344", 0.85 * a); fill(step * 15.4, "#b99a52", 0.8 * a); // Lokāloka, and the golden ground where nothing lives
    for (let i = ISLES.length - 1; i >= 0; i--) {
      const [id, land, sea] = ISLES[i]; fill(step * (i * 2 + 2.3), sea, 0.9 * a); fill(step * (i * 2 + 1.35), land, 0.96 * a);
      this._ring(step * (i * 2 + 1.35), s.y); c.strokeStyle = `rgba(255,255,255,${0.35 * a})`; c.lineWidth = 0.7; c.stroke();
      if (fine > 0.3) { const ang = -this.cam.yaw + Math.PI / 2 + (i % 2 ? 0.62 : -0.62) * (i ? 1 : 0), r = step * (i * 2 + 0.9), p = this._p(Math.cos(ang) * r, s.y, Math.sin(ang) * r); if (p) this.tags.push({ kind: "isle", id, x: p[0], y: p[1], a: fine, mid: true }); }
    }
    c.globalCompositeOperation = "lighter";
    this._ring(s.r, s.y); c.strokeStyle = `rgba(150,220,170,${0.7 * a})`; c.lineWidth = 1.3; c.stroke();
    // the peaks of Lokāloka, the mountains at the edge of light
    for (let i = 0; i < 64; i++) { const g0 = i / 64 * TAU, b = this._p(Math.cos(g0) * s.r, s.y, Math.sin(g0) * s.r), p = this._p(Math.cos(g0) * s.r, s.y + 0.1 + 0.1 * rand(i), Math.sin(g0) * s.r); if (b && p) { c.strokeStyle = ink([216, 196, 150], 0.5 * a); c.lineWidth = 1; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(p[0], p[1]); c.stroke(); } }
    // Meru is narrow at the foot and broad at the top, like the seed-cup of a lotus (ViP 2.2)
    const n = 10, lo = step * 0.36, hi = step * 0.78, hh = 0.95, sides = [];
    for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, q = [this._p(Math.cos(a0) * lo, s.y, Math.sin(a0) * lo), this._p(Math.cos(a0) * hi, s.y + hh, Math.sin(a0) * hi), this._p(Math.cos(a1) * hi, s.y + hh, Math.sin(a1) * hi), this._p(Math.cos(a1) * lo, s.y, Math.sin(a1) * lo)]; if (q.every(Boolean)) sides.push([q[0][3] + q[2][3], q, i]); }
    c.globalCompositeOperation = "source-over"; sides.sort((x, y) => x[0] - y[0]);
    for (const [, q, i] of sides) { const l = 0.55 + 0.45 * Math.sin(i / n * TAU + this.cam.yaw); c.fillStyle = `rgba(${Math.round(150 + 90 * l)},${Math.round(104 + 84 * l)},${Math.round(40 + 50 * l)},${a})`; c.beginPath(); q.forEach((p, j) => (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.fill(); }
    c.globalCompositeOperation = "lighter"; const m = this._p(0, s.y + hh, 0);
    if (m) { this._glow(m[0], m[1], m[2] * 0.5, "#ffd66e", 0.6 * a); this.tags.push({ kind: "isle", id: "meru", x: m[0], y: m[1] - m[2] * 0.2, a: fine, mid: true, up: true }); }
  }
  _serpent(s, a, T) {
    const c = this.cx, col = rgb(s.c), n = 150, turns = 3.2;
    for (const [w, al] of [[0.34, 0.1], [0.2, 0.2], [0.06, 0.7]]) { // the coils
      c.strokeStyle = ink(col, al * a); c.lineCap = "round"; let k = 60; c.beginPath();
      for (let i = 0; i <= n; i++) { const u = i / n, ang = u * turns * TAU + T * 0.03, r = s.r * (0.95 - u * 0.28) + 0.04 * Math.sin(u * 60 + T), p = this._p(Math.cos(ang) * r, s.y - 0.55 + u * 0.75, Math.sin(ang) * r); if (!p) continue; k = p[2]; i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
      c.lineWidth = Math.max(1, w * k); c.stroke();
    }
    const base = this._p(0, s.y + 0.1, 0); if (!base) return; // the hoods, always turned toward you, a jewel on each
    for (let row = 1; row >= 0; row--) for (let i = 0; i < (row ? 11 : 7); i++) {
      const m = row ? 11 : 7, ang = -Math.PI / 2 + (i - (m - 1) / 2) * (row ? 0.235 : 0.3), len = base[2] * (row ? 1.75 : 1.4) * (1 + 0.025 * Math.sin(T * 1.1 + i)), x = base[0] + Math.cos(ang) * len * 0.95, y = base[1] + Math.sin(ang) * len, w = base[2] * 0.17;
      c.strokeStyle = ink(col, 0.35 * a); c.lineWidth = Math.max(1, base[2] * 0.07); c.beginPath(); c.moveTo(base[0] + Math.cos(ang) * len * 0.25, base[1] + Math.sin(ang) * len * 0.2); c.quadraticCurveTo(lerp(base[0], x, 0.7), lerp(base[1], y, 0.45), x, y); c.stroke();
      c.save(); c.translate(x, y); c.rotate(ang + Math.PI / 2); c.beginPath(); c.moveTo(0, -w * 1.25); c.bezierCurveTo(w * 1.5, -w, w * 1.1, w, 0, w * 1.3); c.bezierCurveTo(-w * 1.1, w, -w * 1.5, -w, 0, -w * 1.25); c.fillStyle = ink(col, 0.26 * a); c.fill(); c.strokeStyle = ink(col, 0.8 * a); c.lineWidth = 1; c.stroke(); c.restore();
      this._glow(x, y - w * 0.2, w * 1.1, row ? "#9fe6ff" : "#ffb4c0", 0.8 * a);
    }
  }
  _wheel(w, T, far) {
    const c = this.cx, o = this._p(0, w.y, 0); if (!o) return;
    const earth = STOPS[this.at]?.kind === "earth"; // looking down on the islands, the wheels overhead would only be in the way
    const focus = earth ? 0.07 : this.at < 0 ? 0.75 : clamp(1.25 - Math.abs(3.9 - this.cam.y) / 3.2, 0, 1); if (focus < 0.03) return;
    const sky = STOPS[this.at]?.id === "svarga", col = rgb(w.c), hot = this.sel === w.id || (w.id === "sages" && this.sel === "vasishtha"), mark = (id, p, size, al) => { this._glow(p[0], p[1], size * 2.6 * clamp(p[2] / 60, 0.55, 1.7), w.c, al); if (!earth) this.hits.push([p[0], p[1], 15, 15, id]); };
    if (w.r) { this._ring(w.r, w.y, 0, TAU, 90); c.strokeStyle = ink(col, (hot ? 0.8 : w.id === "stars" ? 0.2 : 0.3) * focus); c.lineWidth = hot ? 1.8 : 1; c.stroke(); }
    const pole = this._p(0, WHEELS[9].y, 0), tie = (p) => { if (!pole || !sky) return; c.strokeStyle = `rgba(226,232,255,${0.13 * focus})`; c.lineWidth = 0.8; c.beginPath(); c.moveTo(pole[0], pole[1]); c.lineTo(p[0], p[1]); c.stroke(); }; // the cords of wind (ViP 2.12)
    if (w.id === "stars") NAKS.forEach((id, i) => { const a = i / 27 * TAU + T * 0.02 * w.sp, p = this._p(Math.cos(a) * w.r, w.y, Math.sin(a) * w.r); if (p) { mark(id, p, this.sel === id ? 5 : 2.6, 0.9 * focus); if (sky && p[3] > 0) this.tags.push({ kind: "star", id, x: p[0], y: p[1], a: focus, minor: true }); } });
    else if (w.id === "sages") for (let i = 0; i < 7; i++) { const a = i / 7 * 2.6 + T * 0.03, p = this._p(Math.cos(a) * w.r, w.y + (i > 3 ? 0.06 : 0), Math.sin(a) * w.r); if (p) { mark("vasishtha", p, 2.6, focus); if (i === 3 && sky) this.tags.push({ kind: "graha", id: "vasishtha", text: this.t("The Seven Sages", "सप्तर्षि"), x: p[0], y: p[1], a: focus }); } }
    else {
      const a = T * 0.05 * w.sp + rand(w.y * 7) * TAU, p = this._p(Math.cos(a) * w.r, w.y, Math.sin(a) * w.r); if (!p) return;
      tie(p); mark(w.id, p, w.size * (hot ? 1.35 : 1), focus); if (w.id === "surya") this._glow(p[0], p[1], 46 * clamp(p[2] / 60, 0.5, 1.6), w.c, 0.35 * focus);
      if (sky || hot) this.tags.push({ kind: "graha", id: w.id, x: p[0], y: p[1], a: focus });
    }
  }

  // the names: worlds on their right, the rest beneath; none over another
  _names(far) {
    const c = this.cx, boxes = [], small = this.W < 700; c.textBaseline = "middle"; c.lineJoin = "round";
    const order = this.tags.sort((p, q) => (q.here ? 9 : 0) - (p.here ? 9 : 0) || (p.minor ? 1 : 0) - (q.minor ? 1 : 0) || q.a - p.a);
    for (const t of order) {
      const world = t.kind === "world"; if (world && this.at >= 0 && (t.a < 0.3 || (this.at === 6 && t.i > 6))) continue; if (t.kind === "isle" && this.at !== 6) continue; if (!t.here && t.y > this.H - 66) continue; if (t.a < 0.15) continue;
      const fs = t.here ? 19 : world ? (small ? 12.5 : 14) : t.minor ? 11 : 13; c.font = `${world || !t.minor ? 600 : 400} ${fs}px Georgia, "Noto Serif Devanagari", serif`;
      const text = t.text || this.name(t.id), w = c.measureText(text).width;
      let x = world ? t.x + 12 : t.x - w / 2, y = world ? t.y : t.mid ? t.y - (t.up ? 8 : 0) : t.y + 17; const edge = this.free.r - 8;
      if (world && x + w > edge) x = edge - w; if (x < 4) x = 4;
      const b = [x - 4, y - fs * 0.62, x + w + 4, y + fs * 0.62]; if (boxes.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue; boxes.push(b);
      c.globalAlpha = clamp(t.a, 0, 1); c.lineWidth = 3.5; c.strokeStyle = "rgba(4,6,14,0.85)"; c.strokeText(text, x, y);
      c.fillStyle = t.here ? "#fff3cf" : t.id === "bhu-loka" && world ? "#ffd98a" : world ? "#f0e8d4" : "#e4ebf2"; c.fillText(text, x, y); c.globalAlpha = 1;
      this.hits.push([(b[0] + b[2]) / 2, y, (b[2] - b[0]) / 2 + 2, 14, world ? t.i : t.id]);
    }
  }

  // ---- travelling ----
  _to(g, ms = 1700) {
    const c = this.cam; this.sc = null; this.goal = { ...c, ...g }; this.zoomTo = this.goal.dist; this.vel = 0;
    if (this.calm) { Object.assign(c, this.goal); this.fly = null; return; }
    this.fly = { t0: performance.now(), dur: ms, from: { ...c }, hop: Math.min(5, Math.abs(g.y - c.y) * 0.35) };
  }
  go(i, { keep } = {}) {
    if (i < 0) { this.home(); return; }
    if (!keep) this.stopTour();
    i = clamp(i, 0, STOPS.length - 1); const s = STOPS[i]; this.at = i; this.sel = null;
    this._to({ ...this._before(i), yaw: this.cam.yaw + 0.5 }, keep ? 2400 : 1700);
    this.hinted(); this._card(s.id, s); this._ladder(); this.setHash?.("worlds/" + s.id);
  }
  _before(i) { if (i < 0) { const w = this._wide(); return { y: w.y, pitch: w.pitch, dist: w.dist }; } const s = STOPS[i]; return { y: s.y + (s.kind === "city" ? 0.2 : s.kind === "serpent" ? 0.5 : 0.15), pitch: s.cam[0], dist: s.cam[1] * (this.W < 700 ? 1.28 : 1) }; }
  // scrolling: one unbroken journey, from the whole egg (−1) down through every world to Mahā-Viṣṇu
  scroll(d) {
    const now = performance.now(), c = this.cam;
    if (this.sc == null) { this.stopTour(); this.sel = null; this.fly = null; this.vel = 0; this.sc = this.scTo = this.at; const g = this._before(this.at); this.off = { y: c.y - g.y, pitch: c.pitch - g.pitch, dist: c.dist - g.dist }; this.hinted(); }
    this.scTo = clamp(clamp(this.scTo + d, this.sc - 2.2, this.sc + 2.2), -1, STOPS.length - 1); this.scAt = now;
  }
  _glide(now, dt) {
    if (now - this.scAt > 190 && !this.held) this.scTo = Math.round(this.scTo); // let go, and it settles on the nearest world
    const was = this.sc, c = this.cam; this.sc = this.calm ? this.scTo : lerp(this.sc, this.scTo, 1 - Math.exp(-dt / 190)); if (Math.abs(this.sc - this.scTo) < 0.003) this.sc = this.scTo;
    const i = Math.min(Math.floor(this.sc), STOPS.length - 2), f = smooth(this.sc - i), a = this._before(i), b = this._before(i + 1), e = Math.exp(-dt / 260); for (const q of ["y", "pitch", "dist"]) { this.off[q] *= e; c[q] = lerp(a[q], b[q], f) + this.off[q]; }
    c.yaw += (this.sc - was) * 0.3; const at = Math.round(this.sc);
    if (at !== this.at) { this.at = at; this._ladder(); if (at < 0) this._shut(); else this._card(STOPS[at].id, STOPS[at]); }
    if (this.sc === this.scTo && now - this.scAt > 260 && Math.abs(this.off.dist) < 0.02) { this.sc = null; this.goal = { ...c }; this.zoomTo = c.dist; this.setHash?.(this.at < 0 ? "worlds" : "worlds/" + STOPS[this.at].id); }
  }
  hinted() { this.hint?.classList.remove("on"); }
  home() { this.stopTour(); this.at = -1; this.sel = null; this._shut(); this._to({ ...this._wide(), yaw: this.cam.yaw + 0.4 }, 1800); this._ladder(); this.setHash?.("worlds"); }
  _wide() { const F = Math.min(this.H * 1.25, this.W * 1.5); return { ...HOME, dist: Math.max(34 * F / Math.max(200, this.H - (this.W < 700 ? 180 : 150)), 17 * F / (this.W * 0.9)), y: this.W < 700 ? -1 : 0 }; }
  pick(id) { // a graha, a star, an island or a world
    if (typeof id === "number") { this.go(id); return; }
    const i = STOPS.findIndex((s) => s.id === id); if (i >= 0) { this.go(i); return; }
    const place = NAKS.includes(id) || WHEELS.some((w) => w.id === id) || id === "vasishtha" ? "svarga" : "bhu-loka", k = STOPS.findIndex((s) => s.id === place);
    if (this.at !== k) this.go(k); this.stopTour(); this.sel = id; this._card(id, null); this.setHash?.("worlds/" + id);
  }
  // rise through all the worlds, from the source to Satya
  startTour() { this.stopTour(); this.tourBtn.classList.add("on"); this.tourBtn.textContent = this.t("❚❚ Pause", "❚❚ रोकें"); this.go(STOPS.length - 1, { keep: true }); this.tour = performance.now() + 7500; }
  stopTour() { this.tour = 0; if (this.tourBtn) { this.tourBtn.classList.remove("on"); this.tourBtn.textContent = this.t("✧ Rise through the worlds", "✧ सब लोकों की यात्रा"); } }
  _climb(now) { if (this.at <= 0) { this.home(); return; } this.go(this.at - 1, { keep: true }); this.tour = now + 7500; }

  // ---- the card ----
  _shut() { this.card.classList.remove("on"); this.root.classList.remove("carded"); this._room(); }
  _card(id, s) {
    const n = this.graph.get(id), T = this.t.bind(this), card = this.card; card.replaceChildren(); card.scrollTop = 0;
    const i = s ? STOPS.indexOf(s) : -1, nth = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh"], nh = ["पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा", "सातवाँ"];
    const eyebrow = !s ? (STOPS[this.at]?.id === "svarga" ? T("In the wheels of heaven", "स्वर्ग के चक्रों में") : T("On the earth-circle", "भूमंडल पर"))
      : i <= 6 ? T(`The ${nth[6 - i]} of the seven upper worlds${i === 6 ? " · we are here" : ""}`, `सात ऊर्ध्व लोकों में ${nh[6 - i]}${i === 6 ? " · हम यहाँ हैं" : ""}`)
      : i <= 13 ? T(`The ${nth[i - 7]} of the seven lower worlds`, `सात अधोलोकों में ${nh[i - 7]}`) : T("Beneath the fourteen", "चौदह लोकों के नीचे");
    const x = h("button", "lsk-cx", "✕"); x.setAttribute("aria-label", T("Close this card", "बंद करें")); x.onclick = () => (this.sel && this.at >= 0 ? this.go(this.at) : this.home());
    const top = h("div", "lsk-ctop"), img = h("img"); img.alt = ""; if (n?.media?.image) setThumb(img, n.media.image); else img.remove(); const tt = h("div"); tt.append(h("p", "lsk-west", eyebrow), h("h3", null, this.name(id))); top.append(...(n?.media?.image ? [img] : []), tt); card.append(x, top);
    const far = s ? s.far : ABOVE[id]; if (far) card.appendChild(h("p", "lsk-where", T(...far)));
    const text = n && (this.graph.about?.(n) || n.description); if (text) card.appendChild(h("p", "lsk-note", text));
    const cite = s ? s.cite : ABOVE[id] ? "Viṣṇu Purāṇa 2.7.5–10" : null; if (cite) card.appendChild(h("p", "lsk-cite", cite));
    const who = (s?.who || []).filter((w) => this.graph.get(w));
    if (who.length) {
      card.appendChild(h("p", "lwd-eye", s.kind === "earth" ? T("Meru and the islands", "मेरु और द्वीप") : T("Here you meet", "यहाँ मिलते हैं"))); const row = h("div", "lwd-who");
      for (const w of who) { const b = h("button", "lwd-p"), im = h("img"), pic = this.graph.get(w).media?.image; im.alt = ""; if (pic) { setThumb(im, pic); b.append(im); } else b.classList.add("bare"); b.append(h("span", null, this.name(w))); b.onclick = () => (s.kind === "earth" ? this.pick(w) : this.leave(w)); row.appendChild(b); }
      card.appendChild(row);
    }
    const acts = h("div", "lsk-acts"), open = h("button", "gal-cta", T("Open its full story", "पूरी कथा खोलें")); open.onclick = () => this.leave(id); acts.appendChild(open);
    if (s) for (const [d, label] of [[-1, T("↑ Higher", "↑ ऊपर")], [1, T("↓ Deeper", "↓ नीचे")]]) if (STOPS[i + d]) acts.appendChild(this._btn(label, () => this.go(i + d)));
    if (!s && this.inSky?.(id)) acts.appendChild(this._btn(T("✧ In tonight's sky", "✧ आज के आकाश में"), () => this.toSky(id)));
    card.appendChild(acts); card.classList.add("on"); this.root.classList.add("carded"); this._room();
  }
  leave(id) { this.close(); this.onOpenBeing?.(id); }
  _btn(text, fn) { const b = h("button", "lsk-btn", text); b.onclick = fn; return b; }

  _build() {
    const root = this.root = h("div", "lsk lwd"); root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "The Fourteen Worlds");
    this.cv = h("canvas", "lsk-cv"); this.cv.setAttribute("role", "img"); this.cv.setAttribute("aria-label", "The fourteen worlds, one above another. Drag to turn them, or use the ladder of names to travel."); this.cx = this.cv.getContext("2d", { alpha: false });
    const head = h("header", "lsk-head"), tt = h("div", "lsk-tt"); this.titleEl = h("h2", "gal-title"); this.sub = h("p", "lsk-clock"); tt.append(this.titleEl, this.sub);
    const x = h("button", "gal-x", "✕"); x.setAttribute("aria-label", "Close the worlds (Esc)"); x.onclick = () => this.close(); head.append(tt, x);
    this.rail = h("nav", "lwd-rail"); this.card = h("section", "lsk-card"); this.card.setAttribute("aria-live", "polite"); this.foot = h("footer", "lwd-foot");
    this.hint = h("p", "lwd-hint"); root.append(this.cv, head, this.rail, this.card, this.hint, this.foot); document.body.appendChild(root);
    this.glows = new Map(); this.dust = Array.from({ length: 240 }, (_, i) => [rand(i), rand(i + 500), 0.12 + 0.5 * rand(i + 900) ** 3, 0.4 + rand(i + 70), rand(i + 33) > 0.9 ? 1.8 : 1]);
    this._hands(); new ResizeObserver(() => { if (this.isOpen()) { this._size(); if (this.at < 0 && !this.fly) Object.assign(this.cam, this._wide(), { yaw: this.cam.yaw }); } }).observe(root);
  }
  _words() { // everything written, in the language now chosen
    const T = this.t.bind(this); this.titleEl.textContent = T("The Fourteen Worlds", "चौदह लोक");
    this.sub.textContent = T("The egg of Brahmā, as the Purāṇas describe it", "पुराणों में वर्णित ब्रह्मांड"); this.rail.setAttribute("aria-label", T("The ladder of worlds", "लोकों की सीढ़ी"));
    this.hint.textContent = matchMedia("(pointer: coarse)").matches ? T("Swipe up to pass through the worlds ↓", "लोकों से होकर जाने के लिए ऊपर स्वाइप करें ↓") : T("Scroll to pass through the worlds ↓", "लोकों से होकर जाने के लिए स्क्रॉल करें ↓");
    this.rail.replaceChildren(); this.rungs = STOPS.map((s, i) => {
      if (i === 7 || i === 14) this.rail.appendChild(h("i", "lwd-gap"));
      const b = h("button", "lwd-rung"); b.style.setProperty("--c", s.c); b.append(h("i"), h("span", null, this.name(s.id))); b.setAttribute("aria-label", this.name(s.id)); b.onclick = () => this.go(i); this.rail.appendChild(b); return b;
    });
    this.tourBtn = h("button", "lsk-btn gold"); this.tourBtn.onclick = () => (this.tour ? this.stopTour() : this.startTour()); this.stopTour();
    this.allBtn = this._btn(T("Whole egg", "पूरा ब्रह्मांड"), () => this.home());
    this.foot.replaceChildren(this.tourBtn, this.allBtn, this._btn(T("The planets", "ग्रह"), () => this.go(4)), this._btn(T("The earth", "पृथ्वी"), () => this.go(6)));
  }
  _ladder() { this.rungs?.forEach((b, i) => { const on = i === this.at; b.classList.toggle("on", on); if (on) { b.setAttribute("aria-current", "true"); } else b.removeAttribute("aria-current"); }); this.allBtn?.classList.toggle("on", this.at < 0); }
  _size() { const W = this.W = this.root.clientWidth, H = this.H = this.root.clientHeight, d = this.dpr = Math.min(devicePixelRatio || 1, 2) * (this.q ||= 1); this.cv.width = W * d; this.cv.height = H * d; this._room(true); }
  _room(now) { // the part of the screen no card covers; the worlds glide to its middle
    const on = this.card.classList.contains("on"), phone = this.W < 700; this.free = { r: this.W - (on && !phone ? 372 : phone ? 34 : 10) };
    this.oxTo = phone ? this.W / 2 - 8 : (this.free.r + 150) / 2; this.oyTo = phone && on ? this.H * 0.31 : this.H * 0.51; if (now || this.calm) { this.ox = this.oxTo; this.oy = this.oyTo; }
  }

  _hands() {
    const cv = this.cv, pts = new Map(); let moved = 0, gap = 0, last = 0, swipe = 0;
    const apart = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    const step = (d) => { const i = this.at + d; if (i < -1 || i >= STOPS.length || i === this.at) return; this.hinted(); i < 0 ? this.home() : this.go(i); };
    cv.addEventListener("pointerdown", (e) => { try { cv.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { moved = 0; swipe = 0; } else gap = apart(); this.drag = true; this.vel = 0; last = e.timeStamp; });
    cv.addEventListener("pointermove", (e) => {
      const p = pts.get(e.pointerId); if (!p) { cv.style.cursor = this._hit(e) != null ? "pointer" : "grab"; return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (moved < 6) return;
      if (this.tour) this.stopTour();
      if (e.pointerType === "touch" && pts.size === 1) { // one finger up or down passes through the worlds, sideways turns them
        swipe ||= Math.abs(dy) > Math.abs(dx) * 1.15 ? 1 : 2; if (swipe === 1) { this.held = true; this.scroll(-dy / 190); return; }
      }
      if (this.fly || this.sc != null) { this.fly = this.sc = null; this.zoomTo = this.cam.dist; }
      if (pts.size === 2) { const g = apart(); if (gap && g) this.zoomTo = this.cam.dist = clamp(this.cam.dist * gap / g, 4.5, 70); gap = g; return; }
      const dt = Math.max(8, e.timeStamp - last); last = e.timeStamp; this.cam.yaw += -dx * 0.0055; this.vel = -dx * 0.0055 / dt; this.cam.pitch = clamp(this.cam.pitch + dy * 0.004, 0.05, 1.35);
    });
    const up = (e) => { if (!pts.delete(e.pointerId)) return; gap = 0; if (pts.size) return; this.drag = this.held = false; if (e.timeStamp - last > 80 || this.calm) this.vel = 0; if (moved < 8 && e.type === "pointerup") { const id = this._hit(e); if (id != null) this.pick(id); } };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    // the wheel passes through the worlds; with Ctrl, or a pinch on a trackpad, it draws closer
    cv.addEventListener("wheel", (e) => {
      e.preventDefault(); if (e.ctrlKey) { this.fly = this.sc = null; this.zoomTo = clamp((this.zoomTo ?? this.cam.dist) * Math.exp(e.deltaY * 0.006), 4.5, 70); return; }
      this.scroll((e.deltaY * (e.deltaMode === 1 ? 16 : 1)) / 300);
    }, { passive: false });
    this._step = step;
  }
  _hit(e) {
    const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bs = 1e9;
    for (const [a, b, rx, ry, id] of this.hits || []) { if (((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 <= 1 && rx * ry < bs) { bs = rx * ry; best = id; } } // the smallest thing under the finger
    return best;
  }

  open(id) {
    if (!this.isOpen()) {
      this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches; if (!this.root) this._build(); this._words();
      this.prevFocus = document.activeElement; document.body.classList.add("gal-open", "worlds-open"); this.root.classList.add("open"); this._shut(); this._size(); this.clock ||= 40000;
      this.at = -1; this.sel = null; const w = this._wide(); this.cam = { ...w, dist: this.calm ? w.dist : w.dist * 1.5, yaw: 0.1 }; this._to(w, 2200); this._ladder();
      window.addEventListener("keydown", this._key, true); this.last = 0; cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this._frame); this.tourBtn.focus({ preventScroll: true });
      this.hint.classList.toggle("on", !id); if (!id) this.setHash?.("worlds");
    }
    if (id && IDS.has(id)) this.pick(id);
  }
  close() {
    if (!this.isOpen()) return; this.stopTour(); cancelAnimationFrame(this.raf); this.root.classList.remove("open"); document.body.classList.remove("gal-open", "worlds-open");
    window.removeEventListener("keydown", this._key, true); this.prevFocus?.focus?.({ preventScroll: true }); this.onClose?.();
  }
  _key(e) {
    if (!this.isOpen()) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); this.at >= 0 ? this.home() : this.close(); return; }
    if (e.ctrlKey || e.metaKey) return; const k = e.key;
    if (k === "ArrowUp" || k === "ArrowDown") { e.preventDefault(); this._step(k === "ArrowUp" ? -1 : 1); }
    else if (k === "ArrowLeft" || k === "ArrowRight") { e.preventDefault(); this.vel = k === "ArrowLeft" ? 0.0012 : -0.0012; }
    else if (/^[+=-]$/.test(k)) this.zoomTo = clamp((this.zoomTo ?? this.cam.dist) * (k === "-" ? 1.2 : 1 / 1.2), 4.5, 70);
    e.stopImmediatePropagation(); // the map's keys rest while the worlds are open
  }
}
const H_ = (v) => v.H * 0.6; // how far past the screen's edge a world may still show
