// =====================================================================================
// Pañcāṅga — the five limbs of a day: vāra, tithi, nakṣatra, yoga, karaṇa, with the hour each
// one ends, the Sun and Moon's risings for a chosen place, and a dial of the day's twenty-four
// hours. A third face of the Sacred Year (#/year/today[/YYYY-MM-DD]). Everything is worked out
// in the browser; a place is remembered on the device only, and a location is never sent.
// Checked against published New Delhi values by tools/panchanga-test.mjs.
// =====================================================================================
import { devaName, toDevanagari, dateLoc } from "./translit.js";
import { skyAt, lunarMonth, moonSVG, NAKSHATRA_IDS } from "./sky.js";

const MIN = 6e4, HOUR = 36e5, DAY = 864e5, RAD = Math.PI / 180;
const norm = (a) => ((a % 360) + 360) % 360;
const TITHI = ["Pratipadā", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī", "Ṣaṣṭhī", "Saptamī", "Aṣṭamī", "Navamī", "Daśamī", "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī"];
export const YOGAS = ["Viṣkambha", "Prīti", "Āyuṣmān", "Saubhāgya", "Śobhana", "Atigaṇḍa", "Sukarmā", "Dhṛti", "Śūla", "Gaṇḍa", "Vṛddhi", "Dhruva", "Vyāghāta", "Harṣaṇa",
  "Vajra", "Siddhi", "Vyatīpāta", "Varīyān", "Parigha", "Śiva", "Siddha", "Sādhya", "Śubha", "Śukla", "Brahma", "Indra", "Vaidhṛti"];
const KARANA = ["Bava", "Bālava", "Kaulava", "Taitila", "Gara", "Vaṇija", "Viṣṭi"];
export const VARAS = [["Ravivāra", "surya"], ["Somavāra", "chandra"], ["Maṅgalavāra", "mangala"], ["Budhavāra", "budha"], ["Guruvāra", "brihaspati"], ["Śukravāra", "shukra"], ["Śanivāra", "shani"]];
const RASHIS = ["Meṣa", "Vṛṣabha", "Mithuna", "Karka", "Siṁha", "Kanyā", "Tulā", "Vṛścika", "Dhanus", "Makara", "Kumbha", "Mīna"];
const RAHU = [7, 1, 6, 4, 5, 3, 2]; // which eighth of the daylight, Sunday first

const tithiWord = (t) => `${t < 15 ? "Śukla" : "Kṛṣṇa"} ${t === 14 ? "Pūrṇimā" : t === 29 ? "Amāvasyā" : TITHI[t % 15]}`;
const karanaWord = (k) => (k === 0 ? "Kiṁstughna" : k < 57 ? KARANA[(k - 1) % 7] : ["Śakuni", "Catuṣpāda", "Nāga"][k - 57]);

export function verseOf(graph, dayNo, fests = []) {
  const all = Object.entries(graph.verses || {}).filter(([, v]) => v.devanagari && v.translation); if (!all.length) return null;
  const kept = new Set(fests.flatMap((e) => e.fest.nodes)), own = all.filter(([, v]) => kept.has(v.node)), from = own.length ? own : all;
  let step = 7; while (from.length % step === 0) step += 4; // walks the whole set before any verse returns
  return from[(((dayNo * step) % from.length) + from.length) % from.length];
}

// ---- positions ----
const eclip = (ms) => { const d = ms / DAY + 2440587.5 - 2451545.0; return { d, eps: (23.439 - 3.6e-7 * d) * RAD, gmst: norm(280.46062 + 360.98564737 * d) }; };
function altitude(ms, lonEcl, latEcl, lat, lon) {
  const { eps, gmst } = eclip(ms), l = lonEcl * RAD, b = latEcl * RAD;
  const dec = Math.asin(Math.sin(b) * Math.cos(eps) + Math.cos(b) * Math.sin(eps) * Math.sin(l));
  const ra = Math.atan2(Math.sin(l) * Math.cos(eps) - Math.tan(b) * Math.sin(eps), Math.cos(l));
  const H = (gmst + lon) * RAD - ra;
  return Math.asin(Math.sin(lat * RAD) * Math.sin(dec) + Math.cos(lat * RAD) * Math.cos(dec) * Math.cos(H)) / RAD;
}
function moonLat(ms) {
  const { d } = eclip(ms), s = (x) => Math.sin(x * RAD);
  const D = 297.8502 + 12.19074912 * d, M = 134.9634 + 13.06499295 * d, F = 93.2721 + 13.22935024 * d;
  return 5.1281 * s(F) + 0.2806 * s(M + F) + 0.2777 * s(M - F) + 0.1732 * s(2 * D - F) + 0.0554 * s(2 * D - M + F) + 0.0463 * s(2 * D - M - F) + 0.0326 * s(2 * D + F);
}
const sunAlt = (ms, p) => altitude(ms, skyAt(new Date(ms)).sun, 0, p.lat, p.lon) + 0.833;
const moonAlt = (ms, p) => altitude(ms, skyAt(new Date(ms)).moon, moonLat(ms), p.lat, p.lon) - 0.125;
// the first moment after `from` (within `span`) at which f crosses zero, rising (+1) or setting (-1)
function cross(f, from, span, dir, step = 20 * MIN) {
  let a = from, fa = f(a);
  for (let b = a + step; b <= from + span; b += step) {
    const fb = f(b);
    if (dir > 0 ? fa < 0 && fb >= 0 : fa >= 0 && fb < 0) {
      let lo = a, hi = b;
      for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if ((f(m) >= 0) === (dir > 0)) hi = m; else lo = m; }
      return hi;
    }
    a = b; fa = fb;
  }
  return null;
}
// every change of a running count between two moments: [{ n, until }], the last one open if it outlives `to`
function runs(angle, part, count, from, to) {
  const idx = (ms) => Math.floor(norm(angle(ms)) / part) % count;
  const out = []; let t = from, n = idx(t);
  for (let guard = 0; guard < 6; guard++) {
    let a = t, b = t;
    while (b < to + 30 * HOUR && idx(b) === n) { a = b; b += HOUR; }
    for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (idx(m) === n) a = m; else b = m; }
    out.push({ n, until: b });
    if (b >= to) break;
    t = b + 1000; n = idx(t);
  }
  return out;
}

// place: { lat, lon, offset } — offset: minutes ahead of UTC on that date, or a function of a Date
export function panchanga(y, m, d, place) {
  const off = (ms) => (typeof place.offset === "function" ? place.offset(new Date(ms)) : place.offset) * MIN;
  const mid0 = Date.UTC(y, m, d), midnight = mid0 - off(mid0);
  const rise = cross((t) => sunAlt(t, place), midnight, DAY, 1), set = rise && cross((t) => sunAlt(t, place), rise + HOUR, DAY, -1);
  const polar = !rise || !set;
  const start = polar ? midnight + 6 * HOUR : rise, dusk = polar ? midnight + 18 * HOUR : set;
  const next = polar ? start + DAY : cross((t) => sunAlt(t, place), start + 20 * HOUR, 8 * HOUR, 1) || start + DAY;
  const sk = (ms) => skyAt(new Date(ms)), sid = (k) => norm(k.moon - (k.sun - k.sunSid));
  const elong = (ms) => sk(ms).elong, moonSid = (ms) => sid(sk(ms)), yog = (ms) => { const k = sk(ms); return k.sunSid + sid(k); };
  const len = dusk - start, wd = new Date(Date.UTC(y, m, d)).getUTCDay(), mon = lunarMonth(new Date(start));
  const part = (i, of) => [start + (len * i) / of, start + (len * (i + 1)) / of];
  const saka = y - (m < 4 && mon.index >= 8 ? 79 : 78);
  return {
    y, m, d, weekday: wd, polar, sunrise: start, sunset: dusk, nextSunrise: next, midnight, month: mon,
    moonrise: cross((t) => moonAlt(t, place), start, 25 * HOUR, 1), moonset: cross((t) => moonAlt(t, place), start, 25 * HOUR, -1),
    tithi: runs(elong, 12, 30, start, next), nakshatra: runs(moonSid, 360 / 27, 27, start, next),
    yoga: runs(yog, 360 / 27, 27, start, next), karana: runs(elong, 6, 60, start, next),
    moonSign: Math.floor(moonSid(start) / 30), sunSign: Math.floor(sk(start).sunSid / 30),
    abhijit: wd === 3 ? null : part(7, 15), rahu: part(RAHU[wd], 8), brahma: [start - (2 * (DAY - len)) / 15, start - (DAY - len) / 15], // muhūrtas of the night
    saka, vikrama: saka + 135, midday: start + len / 2,
  };
}

// ---- the places to choose from: all on Indian Standard Time, so their hours are fixed ----
export const PLACES = [
  ["ujjain", "Ujjayinī", 23.18, 75.77], ["varanasi", "Kāśī", 25.31, 83.01], ["delhi", "Delhi", 28.61, 77.21], ["mathura", "Mathurā", 27.49, 77.67], ["ayodhya", "Ayodhyā", 26.8, 82.2],
  ["haridwar", "Haridvāra", 29.95, 78.16], ["dvaraka", "Dvārakā", 22.24, 68.97], ["mumbai", "Mumbaī", 19.08, 72.88], ["puri", "Purī", 19.81, 85.83], ["kolkata", "Kolkātā", 22.57, 88.36],
  ["tirupati", "Tirupati", 13.65, 79.42], ["bengaluru", "Beṅgaḷūru", 12.97, 77.59], ["chennai", "Cennai", 13.08, 80.27], ["madurai", "Madurai", 9.93, 78.12], ["rameshvaram", "Rāmeśvaram", 9.29, 79.31],
].map(([id, name, lat, lon]) => ({ id, name, lat, lon, offset: 330 }));
export const KEY = "ananta.panchPlace";
const localOffset = (dt) => -dt.getTimezoneOffset();
export function savedPlace() {
  try { const p = JSON.parse(localStorage.getItem(KEY) || "null"); if (p?.id === "me" && isFinite(p.lat) && isFinite(p.lon)) return { id: "me", name: "Where you are", lat: p.lat, lon: p.lon, offset: localOffset }; return PLACES.find((x) => x.id === p?.id) || PLACES[0]; } catch { return PLACES[0]; }
}
// today's date as the place sees it
function todayAt(place) {
  if (typeof place.offset === "function") { const n = new Date(); return [n.getFullYear(), n.getMonth(), n.getDate()]; }
  const n = new Date(Date.now() + place.offset * MIN); return [n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()];
}
export function panchangaToday() { const place = savedPlace(); return { place, p: panchanga(...todayAt(place), place), time: clock(place) }; }
function clock(place) {
  const zone = typeof place.offset === "function" ? {} : { timeZone: "Asia/Kolkata" };
  const t = new Intl.DateTimeFormat(dateLoc(), { hour: "numeric", minute: "2-digit", ...zone }), w = new Intl.DateTimeFormat(dateLoc(), { weekday: "short", ...zone });
  return (ms, ref) => (ms == null ? "—" : t.format(ms) + (ref != null && w.format(ms) !== w.format(ref) ? ", " + w.format(ms) : ""));
}

const NS = "http://www.w3.org/2000/svg";
function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function s(tag, attrs = {}) { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; }
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function installPanchanga(SacredYear) {
  const P = SacredYear.prototype;

  P.openToday = function (when) {
    if (!this.ready) return;
    if (!this.isOpen()) this.open();
    this._setMode("today");
    this.cur = null;
    this.place = this.place || savedPlace();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(when || "");
    const ok = m && +m[1] >= 1900 && +m[1] <= 2100 && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31;
    this._day(...(ok ? [+m[1], +m[2] - 1, +m[3]] : todayAt(this.place)));
    clearInterval(this._panTick);
    this._panTick = setInterval(() => { if (this.mode !== "today" || !this.isOpen()) { clearInterval(this._panTick); return; } this._dial(); }, MIN);
  };
  P._shiftDay = function (by) { const t = new Date(Date.UTC(this.pan.y, this.pan.m, this.pan.d + by)); this._day(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); };
  P._day = function (y, m, d) {
    const t = new Date(Date.UTC(y, m, d)); // 31 February → a real day
    this.pan = panchanga(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), this.place);
    const now = todayAt(this.place); this.pan.isToday = iso(...now) === iso(this.pan.y, this.pan.m, this.pan.d);
    this._dial(); this._limbs();
    this.setHash?.("year/today" + (this.pan.isToday ? "" : "/" + iso(this.pan.y, this.pan.m, this.pan.d)));
  };

  // a dial of twenty-four hours from midnight to midnight: noon at the top, midnight at the foot
  P._dial = function () {
    const p = this.pan, W = 600, C = W / 2, R = 214, time = clock(this.place);
    const deg = (ms) => ((ms - p.midnight) / DAY) * 360 + 180, rad = (ms) => (deg(ms) - 90) * RAD;
    const pt = (ms, r) => [C + r * Math.cos(rad(ms)), C + r * Math.sin(rad(ms))];
    const arc = (a, b, r, cls) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r); return s("path", { d: `M ${x1} ${y1} A ${r} ${r} 0 ${b - a > DAY / 2 ? 1 : 0} 1 ${x2} ${y2}`, class: cls, fill: "none" }); };
    const title = (el, t) => { el.appendChild(s("title")).textContent = t; return el; };
    const svg = s("svg", { viewBox: `-40 30 ${W + 80} ${W - 60}`, class: "yr-svg pn-svg", role: "img", "aria-label": `The day as a dial: sunrise ${time(p.sunrise)}, sunset ${time(p.sunset)}` });
    svg.appendChild(s("circle", { cx: C, cy: C, r: R, class: "pn-night", fill: "none" }));
    if (!p.polar) svg.appendChild(title(arc(p.sunrise, p.sunset, R, "pn-daylight"), `Daylight — ${time(p.sunrise)} to ${time(p.sunset)}`));
    if (p.abhijit) svg.appendChild(title(arc(...p.abhijit, R + 26, "pn-abhijit"), `Abhijit — ${time(p.abhijit[0])} to ${time(p.abhijit[1])}`));
    svg.appendChild(title(arc(...p.rahu, R + 26, "pn-rahu"), `Rāhu-kāla — ${time(p.rahu[0])} to ${time(p.rahu[1])}`));
    for (let i = 0; i < 24; i++) {
      const t = p.midnight + i * HOUR, big = i % 6 === 0, [x1, y1] = pt(t, R - 18), [x2, y2] = pt(t, R - (big ? 30 : 24));
      svg.appendChild(s("line", { x1, y1, x2, y2, class: "pn-tick" + (big ? " big" : "") }));
      if (big) { const [x, y] = pt(t, R - (i % 12 ? 58 : 46)); const e = s("text", { x, y, class: "pn-hour", "text-anchor": "middle", "dominant-baseline": "middle" }); e.textContent = ["midnight", "6 am", "noon", "6 pm"][i / 6]; svg.appendChild(e); }
    }
    const tag = (ms, label) => { // sunrise and sunset, named outside the ring
      const [x1, y1] = pt(ms, R - 14), [x2, y2] = pt(ms, R + 16), [x, y] = pt(ms, R + 24);
      svg.appendChild(s("line", { x1, y1, x2, y2, class: "pn-edge" }));
      const e = s("text", { x, y: y + (y > C ? 18 : -2), class: "pn-lab", "text-anchor": x < C ? "end" : "start" }); e.textContent = label; svg.appendChild(e);
    };
    if (!p.polar) { tag(p.sunrise, "☀ " + time(p.sunrise)); tag(p.sunset, time(p.sunset) + " ☾"); }
    const now = Date.now();
    if (p.isToday) {
      const up = !p.polar && now >= p.sunrise && now < p.sunset, [x, y] = pt(now, R);
      const g = s("g", { class: "pn-now" + (up ? " up" : "") });
      g.append(s("circle", { cx: x, cy: y, r: 20, class: "pn-halo" }), s("circle", { cx: x, cy: y, r: 10 })); svg.appendChild(title(g, "Now — " + time(now)));
    }
    const at = p.isToday ? Math.min(Math.max(now, p.sunrise), p.nextSunrise - 1) : p.sunrise;
    const tt = p.tithi.find((r) => r.until > at) || p.tithi[0], nk = p.nakshatra.find((r) => r.until > at) || p.nakshatra[0];
    const hub = s("g", { class: "yr-hub mn-hub" });
    hub.appendChild(s("circle", { cx: C, cy: C, r: 116, class: "yr-hubdisc" }));
    const moon = s("foreignObject", { x: C - 26, y: C - 92, width: 52, height: 52 });
    const box = h("div", "pn-moon"); box.innerHTML = moonSVG(skyAt(new Date(at)), 50); moon.appendChild(box); hub.appendChild(moon);
    [["mn-big", tithiWord(tt.n)], ["mn-sub", "until " + time(tt.until, p.sunrise)], ["mn-sub", "Moon in " + (this.graph.get(NAKSHATRA_IDS[nk.n])?.name || "")]].forEach(([cls, txt], i) => {
      const e = s("text", { x: C, y: C - 6 + i * 24 + (i ? 4 : 0), "text-anchor": "middle", class: cls }); e.textContent = txt; hub.appendChild(e);
    });
    svg.appendChild(hub);
    const key = h("div", "pn-key"); key.append(h("span", "k-day", "daylight"), h("span", "k-abh", "Abhijit"), h("span", "k-rah", "Rāhu-kāla"));
    this.wheelWrap.replaceChildren(svg, key);
  };

  P._limbs = function () {
    const p = this.pan, hero = this.hero, time = clock(this.place), g = this.graph; hero.replaceChildren();
    const date = new Date(Date.UTC(p.y, p.m, p.d, 12));
    const [vara, lord] = VARAS[p.weekday];
    // which day, and where
    const bar = h("div", "pn-bar");
    const step = (by, txt, label) => { const b = h("button", "pn-step", txt); b.setAttribute("aria-label", label); b.onclick = () => this._shiftDay(by); return b; };
    const pick = h("input", "pn-date"); pick.type = "date"; pick.min = "1900-01-01"; pick.max = "2100-12-31"; pick.value = iso(p.y, p.m, p.d); pick.setAttribute("aria-label", "Choose a day");
    pick.onchange = () => { if (pick.value) this.openToday(pick.value); };
    bar.append(step(-1, "←", "The day before"), pick, step(1, "→", "The day after"));
    if (!p.isToday) { const b = h("button", "pn-step pn-back", "Today"); b.onclick = () => this.openToday(); bar.appendChild(b); }
    const sel = h("select", "pn-place"); sel.setAttribute("aria-label", "Sunrise and moonrise for which place?");
    for (const x of PLACES) { const o = h("option", null, x.name); o.value = x.id; sel.appendChild(o); }
    const o = h("option", null, "📍 Where I am"); o.value = "me"; sel.appendChild(o); sel.value = this.place.id;
    sel.onchange = () => this._setPlace(sel.value);
    bar.appendChild(sel); hero.appendChild(bar);

    hero.appendChild(h("div", "yr-when", p.isToday ? "Today" : date.toLocaleDateString(dateLoc(), { weekday: "long", timeZone: "UTC" })));
    hero.appendChild(h("h3", "yr-name", date.toLocaleDateString(dateLoc(), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })));
    hero.appendChild(h("div", "yr-date", g.hindi ? `${p.month.adhika ? "अधिक " : ""}${toDevanagari(p.month.name)} ${toDevanagari(tithiWord(p.tithi[0].n))} · विक्रम ${p.vikrama} · शक ${p.saka}` : `${p.month.adhika ? "Adhika " : ""}${p.month.name} ${tithiWord(p.tithi[0].n)} · Vikrama ${p.vikrama} · Śaka ${p.saka}`));

    // festivals kept on this day
    const same = (e) => e.date.getFullYear() === p.y && e.date.getMonth() === p.m && e.date.getDate() === p.d;
    const fests = [...this.events(), ...this.obsEvents()].filter(same);
    if (fests.length) {
      const f = h("div", "yr-chips pn-fests");
      for (const e of fests) { const b = h("button", "yr-chip", "🪔 " + e.fest.name.split(" · ")[0]); b.style.setProperty("--c", this.colorOf(e.fest.nodes[0])); b.onclick = () => this.open(e.fest.id); f.appendChild(b); }
      hero.appendChild(f);
    }
    // a verse for the day: the same one for everyone, all day; a festival's own scripture takes precedence
    const pickV = verseOf(g, Math.floor(date.getTime() / DAY), fests);
    if (pickV) {
      const [cite, v] = pickV, q = h("figure", "pn-verse");
      q.appendChild(h("figcaption", null, p.isToday ? "Verse of the day" : "Verse for this day"));
      const dv = h("p", "pn-dev", v.devanagari); dv.lang = "sa"; q.appendChild(dv);
      q.appendChild(h("blockquote", null, (g.hindi && v.hindi) || v.translation));
      const b = h("button", "pn-link", v.ref + " ↗"); b.title = "Read it with its transliteration and note"; b.onclick = () => this.onVerse?.(cite); q.appendChild(b);
      hero.appendChild(q);
    }
    if (this.cards) { // the day as a picture, to send
      const b = h("button", "yr-share pn-card", "✉ Send today's card"); if (!p.isToday) b.textContent = "✉ Send this day's card";
      b.onclick = () => {
        const hi = g.hindi, nm = (n) => (n ? (hi ? devaName(n) : n.name) : ""), v = pickV?.[1];
        this.cards.openDay({ date: date.toLocaleDateString(dateLoc(), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), tithi: hi ? toDevanagari(tithiWord(p.tithi[0].n)) : tithiWord(p.tithi[0].n),
          month: hi ? `${toDevanagari(p.month.name)} · विक्रम ${p.vikrama}` : `${p.month.name} · Vikrama ${p.vikrama}`, nakshatra: nm(g.get(NAKSHATRA_IDS[p.nakshatra[0].n])), lord,
          sunrise: p.polar ? "" : time(p.sunrise), sunset: p.polar ? "" : time(p.sunset), place: this.place.id === "me" ? "" : hi ? this.hindiOf?.(this.place.name) || this.place.name : this.place.name, // where you are is never written on a card
          fests: fests.map((e) => ({ name: this._fx(e.fest, "name").split(" · ")[0], nodes: e.fest.nodes })), verse: v && { dev: v.devanagari, text: (hi && v.hindi) || v.translation, ref: hi ? this.hindiOf?.(v.ref) || v.ref : v.ref, node: v.node }, link: location.href.split("#")[0] + "#/year/today" });
      };
      hero.appendChild(b);
    }
    // the five limbs
    const dl = h("dl", "pn-limbs");
    const row = (name, hint, list, word) => {
      const dt = h("dt", null, name); dt.appendChild(h("small", null, hint));
      const dd = h("dd");
      list.forEach((r, i) => {
        const ln = h("div", i ? "then" : "");
        const w = word(r.n); ln.appendChild(typeof w === "string" ? h("b", null, w) : w);
        if (i < list.length - 1 || r.until < p.nextSunrise) ln.appendChild(h("span", null, "until " + time(r.until, p.sunrise)));
        else ln.appendChild(h("span", null, i ? "to the next sunrise" : "all day")); // outlives this day
        dd.appendChild(ln);
      });
      dl.append(dt, dd);
    };
    const link = (id, txt) => { const n = g.get(id), b = h("button", "pn-link", txt || n?.name || id); if (!n) return h("b", null, txt || id); b.title = `Open ${n.name} on the map`; b.onclick = () => { this.close(); this.onOpenBeing?.(id); }; return b; };
    const dt = h("dt", null, "Vāra"); dt.appendChild(h("small", null, "weekday")); const dd = h("dd"), ln = h("div");
    ln.append(h("b", null, vara), h("span", null, "the day of "), link(lord)); dd.appendChild(ln); dl.append(dt, dd);
    row("Tithi", "lunar day", p.tithi, tithiWord);
    row("Nakṣatra", "Moon's mansion", p.nakshatra, (n) => { const id = NAKSHATRA_IDS[n], b = h("button", "pn-link", g.get(id)?.name || id); b.title = "See it on the wheel of 27 mansions"; b.onclick = () => this.openMansions(id); return b; });
    row("Yoga", "Sun + Moon", p.yoga, (n) => YOGAS[n]);
    row("Karaṇa", "half a tithi", p.karana, karanaWord);
    hero.appendChild(dl);
    // hours
    const grid = h("div", "pn-hours");
    const cell = (ico, k, v, hint) => { const c = h("div", "pn-cell"); if (hint) c.title = hint; c.append(h("i", null, ico), h("span", null, k), h("b", null, v)); grid.appendChild(c); };
    const span = ([a, b]) => `${time(a)} – ${time(b)}`;
    cell("☀", "Sunrise", p.polar ? "—" : time(p.sunrise)); cell("🌇", "Sunset", p.polar ? "—" : time(p.sunset));
    cell("🌔", "Moonrise", time(p.moonrise, p.sunrise)); cell("🌘", "Moonset", time(p.moonset, p.sunrise));
    if (!p.polar) {
      cell("ॐ", "Brahma-muhūrta", span(p.brahma), "The last muhūrta but one of the night — the hour kept for prayer and study");
      cell("✦", "Abhijit", p.abhijit ? span(p.abhijit) : "not on Wednesdays", "The eighth of the day's fifteen muhūrtas, at noon");
      cell("☊", "Rāhu-kāla", span(p.rahu), "An eighth of the daylight many, above all in the south, avoid for new beginnings");
    }
    cell("♈", "Sun · Moon signs", `${RASHIS[p.sunSign]} · ${RASHIS[p.moonSign]}`);
    hero.appendChild(grid);
    const ist = typeof this.place.offset !== "function" && new Date().getTimezoneOffset() !== -330;
    hero.appendChild(h("p", "yr-note", `Worked out in your browser for ${this.place.id === "me" ? "where you are" : this.place.name}${ist ? ", in Indian time" : ""}. The Hindu day runs from sunrise to sunrise.${p.polar ? " The Sun does not rise and set here on this day, so the day is counted from 6 am." : ""} Other almanacs can differ by a few minutes.`));
    this.side.scrollTop = 0;
  };
  P._setPlace = function (id) {
    const apply = (pl, save) => { this.place = pl; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} this.pan.isToday ? this.openToday() : this._day(this.pan.y, this.pan.m, this.pan.d); };
    if (id !== "me") { apply(PLACES.find((x) => x.id === id) || PLACES[0], { id }); return; }
    const fail = () => { this._limbs(); this.say?.("Your location wasn't shared — choose a place from the list"); };
    if (!navigator.geolocation) { fail(); return; }
    navigator.geolocation.getCurrentPosition((r) => { // rounded to about 10 km: enough for a sunrise
      const lat = Math.round(r.coords.latitude * 10) / 10, lon = Math.round(r.coords.longitude * 10) / 10;
      apply({ id: "me", name: "Where you are", lat, lon, offset: localOffset }, { id: "me", lat, lon });
    }, fail, { maximumAge: 36e5, timeout: 12000 });
  };
}
