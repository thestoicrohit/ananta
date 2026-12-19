// =====================================================================================
// The Sacred Year — Utsava-cakra. The coming twelve months as a wheel: the lunar months as
// they will really fall (computed in the browser, amānta, with adhika months), every new and
// full moon, and the great festivals placed on their true days — each one a door into the
// beings it remembers. "Next" is always at hand; today's tithi sits at the hub.
// Festival rules live in data/festivals.json; the sky in sky.js.
// =====================================================================================
import { skyAt, lunarMonth, sacredYear, moonSVG, newMoonBefore, NAKSHATRA_IDS } from "./sky.js";
import { toast } from "./welcome.js";
import { devaName, toDevanagari, dateLoc } from "./translit.js";
import { installMansions, moonSid } from "./mansions.js";
import { installPanchanga, panchangaToday } from "./panchanga.js";

const DAY = 864e5;
const fold = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const TITHI = ["Pratipadā", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī", "Ṣaṣṭhī", "Saptamī", "Aṣṭamī",
  "Navamī", "Daśamī", "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī"];
export const tithiName = (t) => t === 15 ? "Śukla Pūrṇimā" : t === 30 ? "Kṛṣṇa Amāvasyā" : `${t <= 15 ? "Śukla" : "Kṛṣṇa"} ${TITHI[(t - 1) % 15]}`;
const MONTH_HI = ["चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ़", "श्रावण", "भाद्रपद", "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"];
const TITHI_HI = ["प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी"];
const monthName = (m) => (hindi() ? (m.adhika ? "अधिक " : "") + MONTH_HI[m.index] : (m.adhika ? "Adhika " : "") + m.name);
const beingName = (n) => (hindi() ? devaName(n) : n.name);
const tithiHi = (t) => (t === 15 ? "पूर्णिमा" : t === 30 ? "अमावस्या" : `${t <= 15 ? "शुक्ल" : "कृष्ण"} ${TITHI_HI[(t - 1) % 15]}`);
const hindi = () => typeof document !== "undefined" && document.documentElement.lang.startsWith("hi"), loc = dateLoc;
const fmtDay = (d) => d.toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" });
const fmtLong = (d) => d.toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
export const daysUntil = (d, now = new Date()) => Math.round((startOfDay(d) - startOfDay(now)) / DAY);
export const whenWords = (n) => hindi() ? (n === 0 ? "आज" : n === 1 ? "कल" : n < 0 ? `${-n} दिन पहले` : `${n} दिन में`) : n === 0 ? "today" : n === 1 ? "tomorrow" : n < 0 ? `${-n} days ago` : `in ${n} days`;

function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
const SVGNS = "http://www.w3.org/2000/svg";
function s(tag, attrs = {}) { const e = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; }

// the twenty-four Ekādaśīs by name (amānta months: Caitra = 0; the dark-fortnight one keeps the month it falls in)
const EKADASHI = ["Kāmadā", "Varūthinī", "Mohinī", "Aparā", "Nirjalā", "Yoginī", "Devaśayanī", "Kāmikā", "Śrāvaṇa Putradā", "Ajā",
  "Parivartinī", "Indirā", "Pāpāṅkuśā", "Ramā", "Prabodhinī", "Utpannā", "Mokṣadā", "Saphalā", "Pauṣa Putradā", "Ṣaṭtilā",
  "Jayā", "Vijayā", "Āmalakī", "Pāpamocanī"];
const OBS_KINDS = [["ekadashi", "🌿 Ekādaśīs"], ["purnima", "🌕 Full moons"], ["amavasya", "🌑 New moons"]];
export const RASHI = ["Meṣa", "Vṛṣabha", "Mithuna", "Karka", "Siṁha", "Kanyā", "Tulā", "Vṛścika", "Dhanu", "Makara", "Kumbha", "Mīna"];
const RASHI_HI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
const WEST = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const SIGN_LORD = ["mangala", "shukra", "budha", "chandra", "surya", "budha", "shukra", "mangala", "brihaspati", "shani", "shani", "brihaspati"]; // the graha that rules each sign
const DAY_LORD = ["surya", "chandra", "mangala", "budha", "brihaspati", "shukra", "shani"];
const OBS_ICON = { ekadashi: "🌿", purnima: "🌕", amavasya: "🌑" };
export function observances(festivals, MONTHS) {
  const taken = new Set(festivals.filter((f) => f.solar == null).map((f) => `${f.month}-${f.tithi}`));
  const out = [["Padminī", 11], ["Paramā", 26]].map(([n, t]) => ({ id: `ekadashi-adhika-${t}`, kind: "ekadashi", name: `${n} Ekādaśī`,
    aka: n === "Padminī" ? ["Padmini Ekadashi"] : ["Parama Ekadashi"], month: null, tithi: t, adhika: "only", nodes: ["vishnu"],
    why: `The ${t === 11 ? "bright" : "dark"} Ekādaśī of an adhika month — it comes only in the years that carry an extra month.` }));
  for (let m = 0; m < 12; m++) {
    for (const [t, k] of [[11, 0], [26, 1]]) {
      if (taken.has(`${m}-${t}`)) continue;
      const plain = EKADASHI[m * 2 + k].normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      out.push({ id: `ekadashi-${m}-${t}`, kind: "ekadashi", name: `${EKADASHI[m * 2 + k]} Ekādaśī`, aka: [`${plain} Ekadashi`, `${plain} Ekadasi`], month: m, tithi: t, nodes: ["vishnu"],
        why: `The eleventh day of the ${k ? "dark" : "bright"} fortnight of ${MONTHS[m]} — a fast kept for Viṣṇu from sunrise until the next morning's pāraṇa.`,
        note: "Vaiṣṇava calendars keep it a day later when the tenth tithi still touches dawn." });
    }
    if (!taken.has(`${m}-15`)) out.push({ id: `purnima-${m}`, kind: "purnima", name: `${MONTHS[m]} Pūrṇimā`, month: m, tithi: 15, nodes: ["chandra"],
      why: `The full moon of ${MONTHS[m]} — Satyanārāyaṇa pūjā and a fast in many homes.` });
    if (!taken.has(`${m}-30`)) out.push({ id: `amavasya-${m}`, kind: "amavasya", name: `${MONTHS[m]} Amāvasyā`, month: m, tithi: 30, nodes: ["pitrs"],
      why: `The new moon that closes ${MONTHS[m]} — a day for the ancestors, with water and sesame offered to the Pitṛs.` });
  }
  return out;
}

export class SacredYear {
  constructor(graph, { onOpenBeing, onStory, onPlace, setHash, onClose, colorOf, cards } = {}) {
    this.cards = cards;
    this.graph = graph; this.onOpenBeing = onOpenBeing; this.onStory = onStory; this.onPlace = onPlace; this.setHash = setHash; this.onClose = onClose;
    this.colorOf = colorOf || (() => "#e8c07d");
    this.festivals = (graph.festivals?.festivals || []).filter((f) => f.nodes?.some((id) => graph.get(id)));
    this._events = null; this._stamp = 0;
    this.observances = observances(this.festivals, (graph.festivals?.months || []).length === 12 ? graph.festivals.months : ["Caitra", "Vaiśākha", "Jyeṣṭha", "Āṣāḍha", "Śrāvaṇa", "Bhādrapada", "Āśvina", "Kārttika", "Mārgaśīrṣa", "Pauṣa", "Māgha", "Phālguna"])
      .filter((o) => graph.get(o.nodes[0]));
    this._obsEvents = null; this._obsStamp = 0;
    try { this.obs = new Set(JSON.parse(localStorage.getItem("ananta.yrObs") || "[]")); } catch { this.obs = new Set(); }
    this._onKey = (e) => this._key(e);
  }
  get ready() { return this.festivals.length > 0; }
  isOpen() { return !!this.root?.classList.contains("open"); }

  // the next 380 days of festivals (cached for the day)
  events() {
    const today = startOfDay(new Date()).getTime();
    if (!this._events || this._stamp !== today) {
      this._events = sacredYear(this.festivals, new Date(today - 1 * DAY), 381).filter((e) => daysUntil(e.date) >= 0);
      this._stamp = today;
    }
    return this._events;
  }
  next() { return this.events()[0] || null; }
  // the recurring observances (Ekādaśīs, full and new moons), only when asked for
  obsEvents() {
    const today = startOfDay(new Date()).getTime();
    if (!this._obsEvents || this._obsStamp !== today) {
      this._obsEvents = sacredYear(this.observances, new Date(today - 1 * DAY), 381).filter((e) => daysUntil(e.date) >= 0);
      this._obsStamp = today;
    }
    return this._obsEvents;
  }
  shown() {
    if (!this.obs.size) return this.events();
    return [...this.events(), ...this.obsEvents().filter((e) => this.obs.has(e.fest.kind))].sort((a, b) => a.date - b.date);
  }
  // the next date of each festival that remembers this being
  // the festivals kept above all at a place (festivals.json "places")
  forPlace(id) {
    const seen = new Set();
    return this.events().filter((e) => (e.fest.places || []).includes(id) && !seen.has(e.fest.id) && seen.add(e.fest.id));
  }
  forBeing(id) {
    const seen = new Set();
    return this.events().filter((e) => e.fest.nodes.includes(id) && !seen.has(e.fest.id) && seen.add(e.fest.id));
  }
  find(q) {
    const f = fold(q);
    if (f.length < 3) return null;
    return this.events().find((e) => [...fold(e.fest.name).split(/\s*·\s*/), ...(e.fest.aka || []).map(fold)].some((part) => part && (f.includes(part) || part.includes(f)))) || null;
  }

  _build() {
    const root = this.root = h("div", "yr");
    root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "The Sacred Year");
    const head = h("header", "yr-head");
    const titles = h("div", "yr-titles");
    titles.append((this.kickEl = h("div", "yr-kicker")), (this.titleEl = h("h2", "yr-title")));
    this.subEl = h("div", "yr-sub"); titles.appendChild(this.subEl);
    // two faces of the sky: the festivals of the year, and the Moon's twenty-seven mansions
    const seg = h("div", "yr-seg"); seg.setAttribute("role", "tablist");
    this._segBtns = [["birth", "Birth star"], ["today", "Today"], ["year", "Festivals"], ["mansions", "27 Mansions"]].map(([m, label]) => {
      const b = h("button", "yr-seg-b" + (m === "year" ? " on" : ""), label); b.dataset.mode = m; b.setAttribute("role", "tab");
      b.onclick = () => (m === "birth" ? this.openBirth() : m === "year" ? this.open() : m === "today" ? this.openToday() : this.openMansions());
      seg.appendChild(b); return b;
    });
    titles.appendChild(seg);
    const x = h("button", "yr-x", "✕"); x.setAttribute("aria-label", "Close the Sacred Year (Esc)"); x.onclick = () => this.close();
    const cal = h("button", "yr-cal", "📅 Add to my calendar");
    cal.title = "Download the coming year's festivals as a calendar file (.ics) — opens in Google, Apple or Outlook calendars";
    cal.onclick = () => this.downloadICS();
    head.append(titles, cal, x);
    const body = h("div", "yr-body");
    this.wheelWrap = h("div", "yr-wheel");
    this.side = h("div", "yr-side");
    this.hero = h("section", "yr-hero");
    this.list = h("div", "yr-list");
    const foot = h("p", "yr-foot", "Dates are computed in your browser from the Sun and Moon (Lahiri ayanāṃśa): amānta lunar months, each festival on the day whose sunrise — or noon, dusk or midnight, as its custom asks — sees its tithi. Regional calendars can differ by a day, and some keep a festival in another month; the notes say where. The stories behind each festival are cited on the beings it opens.");
    const obsBar = h("div", "yr-obs");
    obsBar.appendChild(h("span", "yr-obs-k", "Also show"));
    this._obsBtns = OBS_KINDS.map(([k, label]) => {
      const b = h("button", "yr-obs-b" + (this.obs.has(k) ? " on" : ""), label);
      b.setAttribute("aria-pressed", this.obs.has(k) ? "true" : "false");
      b.onclick = () => {
        if (this.obs.has(k)) this.obs.delete(k); else this.obs.add(k);
        b.classList.toggle("on", this.obs.has(k)); b.setAttribute("aria-pressed", this.obs.has(k) ? "true" : "false");
        try { localStorage.setItem("ananta.yrObs", JSON.stringify([...this.obs])); } catch {}
        this._drawList(this.shown());
        if (this.cur) this.rows?.get(this.cur.fest.id)?.classList.add("on");
      };
      obsBar.appendChild(b); return b;
    });
    this.side.append(this.hero, obsBar, this.list, foot);
    body.append(this.wheelWrap, this.side);
    this.tip = h("div", "yr-tip");
    root.append(head, body, this.tip);
    document.body.appendChild(root);
  }

  open(festId) {
    if (!this.ready) return;
    if (!this.root) this._build();
    const evs = this.shown();
    this._setMode("year");
    this._render(evs);
    const pick = (festId && (evs.find((e) => e.fest.id === festId) || this.obsEvents().find((e) => e.fest.id === festId))) || this.events()[0];
    this._select(pick, false);
    if (!this.isOpen()) {
      this.root.classList.add("open"); document.body.classList.add("yr-open");
      window.addEventListener("keydown", this._onKey, true);
    }
    this.setHash?.("year" + (festId ? "/" + festId : ""));
  }
  _setMode(mode) { // which face is showing: the year, one day, or the mansions
    this.mode = mode;
    this.root.classList.toggle("mansions", mode === "mansions"); this.root.classList.toggle("today", mode === "today"); this.root.classList.toggle("birth", mode === "birth");
    this.kickEl.textContent = mode === "birth" ? "Janma-nakṣatra" : "Utsava-cakra"; this.titleEl.textContent = mode === "birth" ? "Your birth star" : "The Sacred Year";
    this._segBtns?.forEach((b) => { const on = b.dataset.mode === mode; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
  }
  close() {
    if (!this.isOpen()) return;
    this.root.classList.remove("open"); document.body.classList.remove("yr-open");
    window.removeEventListener("keydown", this._onKey, true);
    this.onClose?.();
  }
  _key(e) {
    if (document.getElementById("share-modal")?.classList.contains("open")) return; // a card is open on top: its own keys come first
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); this.close(); return; }
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowUp") {
      if (e.target?.closest?.(".yr-born, .yr-fam-add, .pn-date, .pn-place")) return; // typing a date, choosing a place
      if (this.mode === "today") {
        e.preventDefault(); e.stopImmediatePropagation();
        this._shiftDay(e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1); return;
      }
      if (this.mode === "mansions" && this.curMansion) {
        e.preventDefault(); e.stopImmediatePropagation();
        const ids = [...this._mnSegs.keys()], i = ids.indexOf(this.curMansion);
        this._selMansion(ids[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : 26)) % 27]);
        return;
      }
      if (!this.cur) return; // no festival in hand
      e.preventDefault(); e.stopImmediatePropagation();
      const evs = this.shown(); const i = evs.indexOf(this.cur);
      const j = Math.max(0, Math.min(evs.length - 1, i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1)));
      this._select(evs[j], true);
    }
  }

  _render(evs) {
    const now = new Date(), sky = skyAt(now), mon = lunarMonth(now);
    const nk = this.graph.get(sky.nakshatra);
    this.subEl.textContent = hindi() ? `आज · ${monthName(mon)} ${tithiHi(sky.tithiIndex)} · चंद्र ${nk ? devaName(nk) : ""} में` : `Today · ${monthName(mon)} ${sky.paksha} ${sky.tithi} · Moon in ${nk ? nk.name : sky.nakshatra}`;
    this._drawWheel(this.events(), now, sky, mon);
    this._drawList(evs);
  }

  // ---- the year as a calendar file: all-day events, one per festival day ----
  downloadICS() {
    const evs = this.shown(), base = location.href.split("#")[0];
    this._ics(evs.map((e) => {
      const lunar = e.month ? `${e.month.name} ${tithiName(e.fest.tithi)}` : `${RASHI[e.fest.solar]} Saṅkrānti — the Sun enters ${RASHI[e.fest.solar]}`;
      return { id: e.fest.id, date: e.date, title: `${OBS_ICON[e.fest.kind] || "🪔"} ${e.fest.name}`, desc: `${lunar}.\n${e.fest.why}${e.fest.note ? "\n" + e.fest.note : ""}\nComputed by Ānanta; regional calendars can differ by a day.\n${base}#/year/${e.fest.id}` };
    }), "ananta-sacred-year", "The Sacred Year", "Hindu festivals on their true lunar days, computed from the Sun and Moon");
    toast(`${evs.length} festival days saved — open the file to add them to your calendar`);
  }
  // all-day events, as any calendar can read them
  _ics(rows, file, name, about) {
    const esc = (t) => String(t).replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
    const ymd = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    const enc = new TextEncoder();
    const fold75 = (line) => { // RFC 5545: at most 75 octets a line, never splitting a character
      const out = []; let cur = "", n = 0;
      for (const ch of line) {
        const b = enc.encode(ch).length;
        if (n + b > 75) { out.push(cur); cur = " "; n = 1; }
        cur += ch; n += b;
      }
      out.push(cur); return out.join("\r\n");
    };
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ananta Sanatana Cosmos//Sacred Year//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Ānanta · " + esc(name), "X-WR-CALDESC:" + esc(about)];
    for (const r of rows) {
      const d = new Date(r.date), n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      lines.push("BEGIN:VEVENT", `UID:${r.id}-${ymd(d)}@ananta-cosmos`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(d)}`, `DTEND;VALUE=DATE:${ymd(n)}`,
        `SUMMARY:${esc(r.title)}`, `DESCRIPTION:${esc(r.desc)}`, "TRANSP:TRANSPARENT", "END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.map(fold75).join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file + ".ics";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  // ---- the wheel: a year from today, clockwise from the top ----
  _drawWheel(evs, now, sky, mon) {
    const W = 600, C = W / 2, R = 214;
    const span = 365 * DAY, t0 = startOfDay(now).getTime();
    const ang = (t) => -Math.PI / 2 + ((t - t0) / span) * Math.PI * 2;
    const pt = (t, r) => [C + r * Math.cos(ang(t)), C + r * Math.sin(ang(t))];
    const svg = s("svg", { viewBox: `0 0 ${W} ${W}`, class: "yr-svg", role: "img", "aria-label": "The coming year as a wheel of lunar months and festivals" });
    const defs = s("defs");
    const grad = s("radialGradient", { id: "yrGlow" });
    grad.append(s("stop", { offset: "0%", "stop-color": "rgba(232,192,125,0.16)" }), s("stop", { offset: "100%", "stop-color": "rgba(232,192,125,0)" }));
    defs.appendChild(grad); svg.appendChild(defs);
    svg.appendChild(s("circle", { cx: C, cy: C, r: R + 70, fill: "url(#yrGlow)" }));
    // lunar months as arcs
    let m = mon; const months = [];
    for (let k = 0; k < 14 && m.start < t0 + span; k++) { months.push(m); m = lunarMonth(new Date(m.end + DAY)); }
    months.forEach((mo, i) => {
      const a = Math.max(mo.start, t0), b = Math.min(mo.end, t0 + span);
      if (b <= a) return;
      const [x1, y1] = pt(a, R), [x2, y2] = pt(b, R);
      const large = (b - a) / span > 0.5 ? 1 : 0;
      const arc = s("path", { d: `M ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2}`, class: "yr-arc" + (i % 2 ? " alt" : "") + (mo.adhika ? " adhika" : ""), fill: "none" });
      const hit = s("path", { d: arc.getAttribute("d"), class: "yr-arc-hit", fill: "none" });
      hit.addEventListener("click", () => this._toMonth(mo.start));
      hit.appendChild(s("title")).textContent = hindi() ? `${monthName(mo)} के उत्सव देखें` : `${monthName(mo)} — show its festivals`;
      svg.append(arc, hit);
      const [tx1, ty1] = pt(a, R - 10), [tx2, ty2] = pt(a, R + 10);
      svg.appendChild(s("line", { x1: tx1, y1: ty1, x2: tx2, y2: ty2, class: "yr-tick" }));
      // label each month once: a sliver of the current month at either end of the year stays unnamed
      const isTail = i === months.length - 1 && mo.index === months[0].index;
      const isHeadSliver = i === 0 && (b - a) < 14 * DAY && months.some((o, j) => j > 0 && o.index === mo.index);
      if ((b - a) > 9 * DAY && !isTail && !isHeadSliver) {
        const mid = (a + b) / 2; const [lx, ly] = pt(mid, R - 30);
        const deg = (ang(mid) * 180) / Math.PI + 90;
        const flip = deg > 90 && deg < 270;
        const t = s("text", { x: lx, y: ly, class: "yr-mon", transform: `rotate(${flip ? deg + 180 : deg} ${lx} ${ly})` });
        t.textContent = monthName(mo);
        svg.appendChild(t);
      }
    });
    // new and full moons on an inner ring
    let nm = newMoonBefore(t0 + 2 * DAY);
    for (let k = 0; k < 15; k++) {
      const next = newMoonBefore(nm + 32 * DAY);
      if (nm >= t0 && nm < t0 + span) { const [x, y] = pt(nm, R - 52); svg.appendChild(s("circle", { cx: x, cy: y, r: 3.2, class: "yr-new" })); }
      const full = nm + (next - nm) / 2;
      if (full >= t0 && full < t0 + span) { const [x, y] = pt(full, R - 52); svg.appendChild(s("circle", { cx: x, cy: y, r: 3.6, class: "yr-full" })); }
      nm = next;
    }
    // festivals on the outer ring; close neighbours step outward so none hide each other
    this.dots = new Map();
    let lastT = -Infinity, lane = 0;
    for (const e of evs) {
      const t = startOfDay(e.date).getTime() + 12 * 36e5;
      if (t >= t0 + span) break;
      lane = t - lastT < 4.5 * DAY ? (lane + 1) % 4 : 0; lastT = t;
      const r = R + 22 + lane * 15;
      const [x, y] = pt(t, r); const [bx, by] = pt(t, R + 4);
      svg.appendChild(s("line", { x1: bx, y1: by, x2: x, y2: y, class: "yr-stem" }));
      const col = this.colorOf(e.fest.nodes[0]);
      const g = s("g", { class: "yr-dot", tabindex: "0", role: "button", "aria-label": `${e.fest.name}, ${fmtDay(e.date)}` });
      g.append(s("circle", { cx: x, cy: y, r: 11, class: "yr-hit" }), s("circle", { cx: x, cy: y, r: 5.5, fill: col, class: "yr-core" }));
      g.addEventListener("mouseenter", () => this._tip(e, g));
      g.addEventListener("mouseleave", () => this._tip(null));
      g.addEventListener("focus", () => this._tip(e, g));
      g.addEventListener("blur", () => this._tip(null));
      g.addEventListener("click", () => this._select(e, true));
      g.addEventListener("keydown", (k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); this._select(e, true); } });
      svg.appendChild(g);
      if (!this.dots.has(e.fest.id)) this.dots.set(e.fest.id, g);
    }
    // today: a needle at the top, and the moon at the hub
    const [nx, ny] = pt(t0, R + 86);
    svg.appendChild(s("line", { x1: C, y1: C - R + 64, x2: nx, y2: ny, class: "yr-needle" }));
    const tt = s("text", { x: C, y: C - R - 92, class: "yr-today" }); tt.textContent = hindi() ? "आज" : "TODAY"; svg.appendChild(tt);
    const hub = s("g", { class: "yr-hub" });
    const fo = s("foreignObject", { x: C - 120, y: C - 92, width: 240, height: 184 });
    const div = document.createElement("div"); div.className = "yr-hub-in";
    div.innerHTML = moonSVG(sky, 64);
    div.append(h("b", "yr-hub-m", monthName(mon)), h("span", "yr-hub-t", hindi() ? tithiHi(sky.tithiIndex) : `${sky.paksha} ${sky.tithi}`));
    const n = this.next();
    if (n) { const nb = h("button", "yr-hub-next", `${this._fx(n.fest, "name").split(" · ")[0]} · ${whenWords(daysUntil(n.date))}`); nb.onclick = () => this._select(n, true); div.appendChild(nb); }
    fo.appendChild(div); hub.appendChild(fo); svg.appendChild(hub);
    this.wheelWrap.innerHTML = ""; this.wheelWrap.appendChild(svg);
  }

  _tip(e, g) {
    if (!e) { this.tip.classList.remove("on"); return; }
    const r = g.getBoundingClientRect();
    this.tip.innerHTML = "";
    this.tip.append(h("b", null, this._fx(e.fest, "name")), h("span", null, `${fmtDay(e.date)} · ${whenWords(daysUntil(e.date))}`));
    this.tip.style.left = `${r.left + r.width / 2}px`; this.tip.style.top = `${r.top - 8}px`;
    this.tip.classList.add("on");
  }

  // ---- the list, month by month ----
  _drawList(evs) {
    this.list.innerHTML = "";
    this.rows = new Map();
    let curMonth = null;
    for (const e of evs) {
      const gm = e.month || lunarMonth(e.date); // solar festivals are listed under the lunar month they fall in
      if (gm.start !== curMonth) { curMonth = gm.start; const mh = h("div", "yr-mhead", monthName(gm)); mh.dataset.start = gm.start; this.list.appendChild(mh); }
      const row = h("button", "yr-row" + (e.fest.kind ? " obs" : ""));
      const d = daysUntil(e.date);
      const date = h("span", "yr-row-d"); date.append(h("b", null, String(e.date.getDate())), h("i", null, e.date.toLocaleDateString(loc(), { month: "short" })));
      const mid = h("span", "yr-row-m"); mid.append(h("b", null, this._fx(e.fest, "name")), h("i", null, `${e.date.toLocaleDateString(loc(), { weekday: "long" })} · ${whenWords(d)}`));
      const dot = h("span", "yr-row-dot"); dot.style.background = this.colorOf(e.fest.nodes[0]);
      if (e.fest.kind) { dot.textContent = OBS_ICON[e.fest.kind]; dot.classList.add("ico"); }
      row.append(dot, date, mid);
      if (d === 0) row.classList.add("today");
      row.onclick = () => this._select(e, false);
      this.list.appendChild(row);
      if (!this.rows.has(e.fest.id)) this.rows.set(e.fest.id, row);
    }
  }

  _toMonth(start) {
    const heads = [...this.list.querySelectorAll(".yr-mhead")];
    const mh = heads.find((x) => Math.abs(+x.dataset.start - start) < 36e5) || heads.find((x) => +x.dataset.start > start);
    if (!mh) return;
    mh.scrollIntoView({ block: "start", behavior: "smooth" });
    mh.classList.remove("flash"); void mh.offsetWidth; mh.classList.add("flash");
  }

  // a festival's words in the reader's language; the plain fasts and moons are named by rule
  _fx(f, k) {
    const said = this.graph.fest(f, k); if (!hindi() || said !== f[k] || !f.kind) return said;
    if (k === "name") return toDevanagari(f.name);
    if (k === "why") return { ekadashi: "विष्णु के लिए एकादशी का व्रत, जो सूर्योदय से अगली सुबह के पारण तक रखा जाता है।", purnima: "पूर्णिमा: अनेक घरों में व्रत और सत्यनारायण पूजा का दिन।", amavasya: "अमावस्या: पितरों के लिए जल और तिल अर्पित करने का दिन।" }[f.kind] || said;
    return said;
  }

  // ---- family birthdays: kept on this device, each on the day the lunar calendar brings it round ----
  family() { try { const l = JSON.parse(localStorage.getItem("ananta.family") || "[]"); return Array.isArray(l) ? l.filter((p) => p && p.n && /^\d{4}-\d\d-\d\d$/.test(p.d)) : []; } catch { return []; } }
  _keepFamily(l) { try { localStorage.setItem("ananta.family", JSON.stringify(l)); return true; } catch { toast(hindi() ? "यह ब्राउज़र सहेजने नहीं दे रहा" : "This browser would not let it be saved"); return false; } }
  // the coming lunar birthdays of one person, within so many days
  _lunarBirthdays(p, days = 400) {
    const [y, m, d] = p.d.split("-").map(Number), [hh, mm] = (p.t || "12:00").split(":").map(Number), born = new Date(y, m - 1, d, hh, mm || 0), sky = skyAt(born), mon = lunarMonth(born), today = startOfDay(new Date());
    const key = [p.d, p.t, days, +today].join(), memo = (this._bdMemo ||= new Map());
    if (!memo.has(key)) memo.set(key, { sky, mon, dates: sacredYear([{ id: "janma-tithi", name: "", month: mon.index, tithi: sky.tithiIndex, nodes: [] }], today, days).map((e) => e.date).filter((x) => daysUntil(x) >= 0) });
    return memo.get(key);
  }
  familySoon(within = 1) { return this.family().map((p) => ({ p, date: this._lunarBirthdays(p).dates[0] })).filter((x) => x.date && daysUntil(x.date) <= within); }
  _drawFamily() {
    const box = this.famEl; if (!box) return; const T = (en, hi) => (hindi() ? hi : en), list = this.family(); box.replaceChildren(); box.hidden = !list.length; if (!list.length) return;
    box.append(h("h3", "yr-fam-h", T("Family birthdays", "परिवार के जन्मदिन")), h("p", "yr-born-note", T("By the lunar calendar, so the date moves each year. Kept only on this device.", "चंद्र पंचांग के अनुसार, इसलिए तारीख हर वर्ष बदलती है। केवल इसी उपकरण पर सहेजे गए।")));
    const rows = list.map((p) => ({ p, ...this._lunarBirthdays(p) })).sort((a, b) => (a.dates[0] || Infinity) - (b.dates[0] || Infinity));
    for (const { p, sky, mon, dates } of rows) {
      const nak = this.graph.get(sky.nakshatra), row = h("div", "yr-fam-row"), b = h("button", "yr-fam-who"), x = h("button", "yr-fam-x", "✕"), dd = dates[0] ? daysUntil(dates[0]) : null;
      b.append(h("b", null, p.n), h("span", null, `${nak ? (hindi() ? devaName(nak) : nak.name) : ""} · ${hindi() ? `${MONTH_HI[mon.index]} ${tithiHi(sky.tithiIndex)}` : `${mon.name} ${tithiName(sky.tithiIndex)}`}`), h("em", dd != null && dd <= 7 ? "soon" : "", dates[0] ? `${fmtDay(dates[0])} · ${whenWords(dd)}` : ""));
      b.setAttribute("aria-label", T(`Show ${p.n}'s birth sky`, `${p.n} का जन्म-आकाश देखें`)); b.onclick = () => { this._showPerson?.(p); this.side.scrollTo({ top: 0, behavior: "smooth" }); };
      x.setAttribute("aria-label", T(`Remove ${p.n}`, `${p.n} को हटाएँ`));
      x.onclick = () => { const was = this.family(); this._keepFamily(was.filter((q) => !(q.n === p.n && q.d === p.d))); this._drawFamily(); this._undo(T(`${p.n} removed`, `${p.n} हटाया गया`), () => { this._keepFamily(was); this._drawFamily(); }); };
      const c = h("button", "yr-fam-x", "✉"); c.setAttribute("aria-label", T(`A birthday card for ${p.n}`, `${p.n} के लिए जन्मदिन का कार्ड`)); c.title = c.getAttribute("aria-label");
      c.onclick = () => this.cards?.openBirthday({ name: p.n, date: dates[0] ? fmtLong(dates[0]) : "", star: nak, lunar: hindi() ? `${MONTH_HI[mon.index]} ${tithiHi(sky.tithiIndex)}` : `${mon.name} ${tithiName(sky.tithiIndex)}`, link: location.href.split("#")[0] });
      row.append(b, ...(this.cards ? [c] : []), x); box.append(row);
    }
    const cal = h("button", "yr-cal yr-fam-cal", T("Add them to my calendar", "मेरे कैलेंडर में जोड़ें"));
    cal.onclick = () => {
      const out = this.family().flatMap((p, i) => { const { sky, mon, dates } = this._lunarBirthdays(p, 1120); return dates.map((date) => ({ id: `family-${i}-${p.d}`, date, title: `🎂 ${p.n}: ${T("lunar birthday", "तिथि-जन्मदिन")}`, desc: `${hindi() ? `${MONTH_HI[mon.index]} ${tithiHi(sky.tithiIndex)}` : `${mon.name} ${tithiName(sky.tithiIndex)}`}. ${T("Computed by Ānanta; regional calendars can differ by a day.", "गणना: Ānanta; क्षेत्रीय पंचांगों में एक दिन का अंतर हो सकता है।")}` })); });
      this._ics(out, "ananta-family-birthdays", T("Family birthdays", "परिवार के जन्मदिन"), T("Lunar birthdays for the next three years", "अगले तीन वर्षों के तिथि-जन्मदिन")); toast(T("Three years of birthdays saved. Open the file to add them to your calendar.", "तीन वर्षों के जन्मदिन सहेजे गए। कैलेंडर में जोड़ने के लिए फ़ाइल खोलें।"));
    };
    box.append(cal);
  }
  _undo(text, back) { const bar = h("div", "yr-undo", text), b = h("button", null, hindi() ? "वापस लाएँ" : "Undo"); this.root.querySelector(".yr-undo")?.remove(); b.onclick = () => { back(); bar.remove(); }; bar.append(b); bar.setAttribute("role", "status"); this.root.append(bar); setTimeout(() => bar.remove(), 7000); }

  // ---- your birth star: the sky of a birthday, worked out here and never sent anywhere ----
  openBirth() {
    if (!this.isOpen()) this.open();
    this._setMode("birth"); this.cur = null; this._natal(new Date());
    for (const [, g] of this.dots || []) g.classList.remove("on");
    for (const [, r] of this.rows || []) r.classList.remove("on");
    const hero = this.hero; hero.innerHTML = "";
    hero.appendChild(h("p", "yr-why", "The Moon's mansion, the tithi and the lunar month of the day you were born — the star a family remembers, and the lunar birthday it keeps."));
    const form = h("form", "yr-born");
    const dl = h("label", null, "Date of birth"); const di = h("input"); di.type = "date"; di.required = true;
    di.max = new Date().toISOString().slice(0, 10); di.min = "1900-01-01"; dl.appendChild(di);
    const tl = h("label", null, "Time (optional)"); const ti = h("input"); ti.type = "time"; tl.appendChild(ti);
    const keep = h("label", "yr-born-keep"); const kc = h("input"); kc.type = "checkbox";
    keep.append(kc, document.createTextNode(" Remember on this device"));
    const go = h("button", "yr-play", "Read my sky"); go.type = "submit";
    form.append(dl, tl, keep, go);
    hero.appendChild(form);
    hero.appendChild(h("p", "yr-born-note", "Worked out in your browser — nothing is sent anywhere. Without a time the Moon is read at noon; it changes mansion about once a day."));
    const out = h("div", "yr-born-out"); hero.appendChild(out); this.famEl = h("section", "yr-fam"); hero.appendChild(this.famEl); this._drawFamily();
    this._showPerson = (p) => { di.value = p.d; ti.value = p.t || ""; this._readBirth(p.d, p.t, out, p.n); };
    let saved = null; try { saved = JSON.parse(localStorage.getItem("ananta.birth") || "null"); } catch {}
    if (saved?.d) { di.value = saved.d; ti.value = saved.t || ""; kc.checked = true; }
    form.onsubmit = (ev) => {
      ev.preventDefault();
      if (!di.value) return;
      try {
        if (kc.checked) localStorage.setItem("ananta.birth", JSON.stringify({ d: di.value, t: ti.value || "" }));
        else localStorage.removeItem("ananta.birth");
      } catch {}
      this._readBirth(di.value, ti.value, out);
    };
    if (saved?.d) this._readBirth(saved.d, saved.t, out);
    else setTimeout(() => di.focus(), 60);
    this.setHash?.("year/me");
  }
  // your signs: the Moon's and the Sun's by the Indian zodiac, the Sun's by the Western one, and the day's own graha
  // the birth sky: twelve signs round the edge, the twenty-seven mansions within, and the Sun and Moon where they stood
  _natal(when, mine) {
    const hi = document.documentElement.lang.startsWith("hi"), sky = skyAt(when), nak = this.graph.get(sky.nakshatra), C = 300, svg = s("svg", { viewBox: "0 0 600 600", class: "yr-svg nt", role: "img" });
    const at = (deg, r) => { const a = ((180 - deg) * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }, ring = (r, cls) => svg.append(s("circle", { cx: C, cy: C, r, class: cls }));
    const put = (deg, r, cls, text) => { const [x, y] = at(deg, r), t = s("text", { x, y, class: cls, "text-anchor": "middle", "dominant-baseline": "central" }); t.textContent = text; svg.append(t); return t; };
    const wedge = (a, b, r0, r1) => { const [p, q, u, v] = [at(a, r1), at(b, r1), at(b, r0), at(a, r0)].map((c) => c.map((n) => n.toFixed(1)).join(" ")); return `M${p}A${r1} ${r1} 0 0 0 ${q}L${u}A${r0} ${r0} 0 0 1 ${v}Z`; };
    const moon = moonSid(when), sun = ((sky.sunSid % 360) + 360) % 360, mi = Math.floor(moon / 30), si = Math.floor(sun / 30), ni = NAKSHATRA_IDS.indexOf(sky.nakshatra), step = 360 / 27;
    for (let i = 0; i < 12; i++) {
      svg.append(s("path", { d: wedge(i * 30 + 0.5, i * 30 + 29.5, 222, 286), class: "nt-sign" + (i === mi ? " moon" : i === si ? " sun" : "") }));
      put(i * 30 + 15, 254, "nt-name" + (i === mi || i === si ? " on" : ""), hi ? RASHI_HI[i] : RASHI[i]);
    }
    for (let i = 0; i < 27; i++) {
      const p = s("path", { d: wedge(i * step + 0.5, (i + 1) * step - 0.5, 188, 212), class: "nt-nak" + (i === ni ? " on" : "") }), o = this.graph.get(NAKSHATRA_IDS[i]), t = s("title"); t.textContent = o ? (hi ? devaName(o) : o.name) : ""; p.append(t); svg.append(p);
    }
    ring(150, "nt-orbit");
    const body = (deg, cls, label) => { const [x, y] = at(deg, 150), [a, b] = at(deg, 186); svg.append(s("line", { x1: x, y1: y, x2: a, y2: b, class: "nt-ray " + cls })); const g = s("g", { transform: `translate(${x} ${y})`, class: "nt-body " + cls }); g.append(s("circle", { r: 24, class: "halo" }), s("circle", { r: 12 })); svg.append(g); return [x, y, label]; };
    const close = Math.abs(((moon - sun + 540) % 360) - 180) < 16; // near a new moon the two stand together
    for (const [deg, cls, label, r] of [[sun, "sun", hi ? "सूर्य" : "Sun", close ? 92 : 112], [moon, "moon", hi ? "चंद्र" : "Moon", 116]]) { body(deg, cls); put(close && cls === "moon" ? deg + 16 : deg, r, "nt-lab", label); }
    const mid = (y, cls, text) => { const t = s("text", { x: C, y, class: cls, "text-anchor": "middle" }); t.textContent = text; svg.append(t); return t; }, nm = nak ? (hi ? devaName(nak) : nak.name) : "";
    mid(C - 32, "nt-k", mine ? (hi ? "आपका जन्म-नक्षत्र" : "Born under") : (hi ? "अभी चंद्रमा" : "The Moon now")); const big = mid(C + 12, "nt-star", nm); if (nm.length > 11) big.setAttribute("style", `font-size:${Math.max(17, 340 / nm.length)}px`);
    mid(C + 46, "nt-k", hi ? `चंद्र राशि ${RASHI_HI[mi]}` : `Moon in ${RASHI[mi]}`);
    svg.setAttribute("aria-label", `${mine ? "The sky of your birth" : "The sky now"}: Moon in ${nak?.name}, ${RASHI[mi]}; Sun in ${RASHI[si]}`);
    this.wheelWrap.replaceChildren(svg);
    this.subEl.textContent = mine ? (hi ? "आपके जन्म के समय का आकाश" : "The sky at the hour of your birth") : (hi ? "अभी का आकाश · अपनी जन्म तिथि भरें" : "The sky right now · enter your date of birth to see your own");
  }
  _signs(born, timed, sky) {
    const hi = document.documentElement.lang.startsWith("hi"), T = (en, h2) => (hi ? h2 : en), box = h("div", "yr-signs"), name = (i) => (hi ? RASHI_HI[i] : RASHI[i]), sign = (x) => Math.floor((((x % 360) + 360) % 360) / 30);
    const day = [0, 24 * 36e5 - 6e4].map((ms) => new Date(startOfDay(born).getTime() + ms)), both = (fn) => (timed ? [fn(born)] : [...new Set(day.map(fn))]); // without a time, a sign that changed that day is given as either
    const cell = (label, ids, text, sub, lords) => {
      const c = h("div", "yr-sign"); c.append(h("span", "yr-sign-k", label), h("b", null, ids.map(text).join(T(" or ", " या ")))); if (sub) c.append(h("em", null, sub));
      for (const id of new Set(lords)) { const n = this.graph.get(id); if (!n) continue; const b = h("button", null, T("ruled by ", "स्वामी: ") + (hi ? devaName(n) : n.name)); b.onclick = () => { this.close(); this.onOpenBeing?.(id); }; c.append(b); }
      box.append(c);
    };
    const moon = both((d) => sign(moonSid(d))), sun = both((d) => sign(skyAt(d).sunSid)), west = both((d) => sign(skyAt(d).sun)), wd = born.getDay();
    cell(T("Moon sign · your rāśi", "चंद्र राशि"), moon, name, hi ? "" : moon.map((i) => WEST[i]).join(" or "), moon.map((i) => SIGN_LORD[i]));
    cell(T("Sun sign · Indian", "सूर्य राशि"), sun, name, hi ? "" : sun.map((i) => WEST[i]).join(" or "), sun.map((i) => SIGN_LORD[i]));
    cell(T("Zodiac sign · Western", "पश्चिमी राशि"), west, (i) => (hi ? RASHI_HI[i] : WEST[i]), "", []);
    cell(T("Day of the week", "जन्म का वार"), [0], () => born.toLocaleDateString(hi ? "hi" : undefined, { weekday: "long" }), "", [DAY_LORD[wd]]);
    const wrap = h("div"); wrap.append(box, h("p", "yr-born-note", (timed ? "" : T("Add your birth time for a surer Moon sign. ", "चंद्र राशि ठीक जानने के लिए जन्म का समय भी भरें। ")) + T("The Indian and Western zodiacs start from different points, so the two Sun signs often differ. Times are read in this device's time zone.", "भारतीय और पश्चिमी राशिचक्र अलग-अलग बिंदु से शुरू होते हैं, इसलिए दोनों सूर्य राशियाँ अक्सर अलग होती हैं। समय इस उपकरण के समय क्षेत्र में पढ़ा जाता है।"))); return wrap;
  }
  _readBirth(dStr, tStr, out, who) {
    out.innerHTML = "";
    const [y, mo, da] = dStr.split("-").map(Number);
    const [hh, mm] = (tStr || "12:00").split(":").map(Number);
    const born = new Date(y, mo - 1, da, hh, mm || 0);
    if (isNaN(born)) return;
    this._natal(born, true);
    const hi = document.documentElement.lang.startsWith("hi"), T = (en, h2) => (hi ? h2 : en), nm = (n) => (hi ? devaName(n) : n.name), long = (d) => (hi ? d.toLocaleDateString("hi", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : fmtLong(d));
    const when = (n) => (hi ? (n === 0 ? "आज" : n === 1 ? "कल" : `${n} दिन में`) : whenWords(n));
    const sky = skyAt(born), mon = lunarMonth(born);
    const nak = this.graph.get(sky.nakshatra);
    const nb = nak ? this.graph.neighbors(nak.id) : [];
    const lords = nb.filter((x) => x.edge.relation === "presided_by" && x.dir === "out").map((x) => x.node);
    // kin particular to this star (not the Moon and Dakṣa, who belong to all twenty-seven)
    const nakSet = new Set(NAKSHATRA_IDS);
    const common = (n) => this.graph.neighbors(n.id).filter((x) => nakSet.has(x.node.id)).length > 3;
    const kin = [...new Set(nb.filter((x) => x.edge.relation !== "presided_by" && x.edge.relation !== "born_under").map((x) => x.node))].filter((n) => !lords.includes(n) && !nakSet.has(n.id) && !common(n)).slice(0, 4);
    const star = h("div", "yr-born-star");
    star.append(h("span", "yr-born-k", T("Born under", "जन्म-नक्षत्र")), h("b", null, nak ? nm(nak) : sky.nakshatra));
    if (lords.length) star.appendChild(h("span", "yr-born-lord", T("ruled by ", "स्वामी: ") + lords.map((n) => nm(n).replace(/^The /, "the ")).join(T(" & ", " व "))));
    out.appendChild(star);
    if (nak?.description) out.appendChild(h("p", "yr-why", this.graph.about(nak)));
    const tname = hi ? tithiHi(sky.tithiIndex) : tithiName(sky.tithiIndex), month = hi ? MONTH_HI[mon.index] : mon.name;
    out.appendChild(h("div", "yr-date", `${long(born)} · ${mon.adhika ? T("Adhika ", "अधिक ") : ""}${month} ${tname}`));
    out.appendChild(this._signs(born, !!tStr, sky));
    const facts = h("ul", "yr-born-facts");
    // the lunar birthday: the same tithi in the same lunar month, as the calendar keeps it
    const mine = { id: "janma-tithi", name: "Your lunar birthday", month: mon.index, tithi: sky.tithiIndex, nodes: [] };
    const nextBd = sacredYear([mine], startOfDay(new Date()), 400).find((e) => daysUntil(e.date) >= 0);
    if (nextBd) facts.appendChild(h("li", null, T(`Your lunar birthday — ${month} ${tname} — falls on ${long(nextBd.date)}, ${when(daysUntil(nextBd.date))}.`, `आपका तिथि-जन्मदिन — ${month} ${tname} — ${long(nextBd.date)} को है (${when(daysUntil(nextBd.date))})।`)));
    // the Moon comes back to your mansion every ~27⅓ days
    const t0 = startOfDay(new Date());
    for (let i = 0; i < 30; i++) {
      const d = new Date(t0.getTime() + i * DAY + 6 * 36e5);
      if (skyAt(d).nakshatra === sky.nakshatra) {
        facts.appendChild(h("li", null, T(`The Moon is back in ${nak ? nak.name : "your star"} ${when(i)} (${fmtDay(d)}) — your monthly janma-nakṣatra day.`, `चंद्रमा ${nak ? nm(nak) : "आपके नक्षत्र"} में फिर ${when(i)} आएगा (${d.toLocaleDateString("hi", { day: "numeric", month: "long" })}) — आपका मासिक जन्म-नक्षत्र दिवस।`)));
        break;
      }
    }
    const fellows = nb.filter((x) => x.edge.relation === "born_under" && x.dir === "in").map((x) => x.node);
    if (fellows.length) facts.appendChild(h("li", "yr-born-twin", T(`Also born under ${nak.name}: ${fellows.map(nm).join(", ")}.`, `इसी नक्षत्र में जन्मे: ${fellows.map(nm).join(", ")}।`)));
    const twin = mon.adhika ? [] : this.festivals.filter((f) => f.month === mon.index && f.tithi === sky.tithiIndex);
    if (twin.length) facts.appendChild(h("li", "yr-born-twin", T(`You share your lunar birthday with ${twin.map((f) => f.name.split(" · ")[0]).join(" and ")}.`, `आपका तिथि-जन्मदिन इस पर्व के दिन पड़ता है: ${twin.map((f) => f.name.split(" · ")[0]).join(", ")}।`)));
    if (sky.observance) facts.appendChild(h("li", null, T(`The day itself was ${sky.observance.split(" — ")[0]}.`, `वह दिन स्वयं ${{ "Pūrṇimā": "पूर्णिमा", "Amāvasyā": "अमावस्या", "Ekādaśī": "एकादशी" }[sky.observance.split(" — ")[0]] || sky.observance.split(" — ")[0]} था।`)));
    if (mon.adhika) facts.appendChild(h("li", null, T(`You were born in an adhika (extra) month, which returns only every few years; most families keep the birthday in the regular ${mon.name}.`, `आपका जन्म अधिक मास में हुआ, जो कुछ वर्षों में एक बार आता है; अधिकतर परिवार सामान्य ${month} में जन्मदिन मनाते हैं।`)));
    out.appendChild(facts);
    const chips = h("div", "yr-chips");
    for (const n of [...new Set([nak, ...lords, ...fellows, ...kin])].filter(Boolean)) {
      const c = h("button", "yr-chip", nm(n));
      c.style.setProperty("--c", this.colorOf(n.id));
      c.title = `Open ${n.name} on the map`;
      c.onclick = () => { this.close(); this.onOpenBeing?.(n.id); };
      chips.appendChild(c);
    }
    out.appendChild(chips);
    const twinEv = twin.length ? this.events().find((e) => e.fest.id === twin[0].id) : null;
    if (twinEv) {
      const b = h("button", "yr-share", `🪔 Open ${twin[0].name.split(" · ")[0]}`);
      b.onclick = () => this._select(twinEv, true);
      out.appendChild(b);
    }
    if (who) this.subEl.textContent = T(`The sky when ${who} was born`, `${who} के जन्म के समय का आकाश`);
    else {
      const add = h("form", "yr-fam-add"), nameIn = h("input"), ok = h("button", "yr-cal", T("Save to family birthdays", "परिवार के जन्मदिन में सहेजें"));
      nameIn.type = "text"; nameIn.maxLength = 40; nameIn.required = true; nameIn.placeholder = T("Whose birthday is this?", "यह किसका जन्मदिन है?"); nameIn.setAttribute("aria-label", nameIn.placeholder); nameIn.autocomplete = "off"; ok.type = "submit";
      add.onsubmit = (ev) => { ev.preventDefault(); const n = nameIn.value.trim(); if (!n) return; const rest = this.family().filter((p) => !(p.n === n && p.d === dStr)); if (!this._keepFamily([...rest, { n, d: dStr, t: tStr || "" }])) return; nameIn.value = ""; this._drawFamily(); toast(T(`${n} saved. Add another by changing the date above.`, `${n} सहेजा गया। ऊपर तारीख बदलकर और जोड़ें।`)); this.famEl.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
      add.append(nameIn, ok); out.appendChild(add);
    }
    out.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
  }


  // ---- the chosen festival ----
  _select(e, scroll) {
    if (!e) return;
    this.cur = e;
    for (const [id, g] of this.dots || []) g.classList.toggle("on", id === e.fest.id);
    for (const [id, r] of this.rows || []) r.classList.toggle("on", id === e.fest.id);
    const hero = this.hero; hero.innerHTML = "";
    const d = daysUntil(e.date);
    const beings = e.fest.nodes.map((id) => this.graph.get(id)).filter(Boolean);
    const pic = beings.find((n) => n.media?.image && !n.media.related) || beings.find((n) => n.media?.image);
    if (pic) {
      const fig = h("div", "yr-pic");
      const img = h("img"); img.alt = pic.name; img.loading = "lazy"; img.src = "../" + pic.media.image;
      fig.appendChild(img); hero.appendChild(fig);
    }
    hero.appendChild(h("div", "yr-when" + (d === 0 ? " now" : ""), d === 0 ? (hindi() ? "आज" : "Today") : `${whenWords(d)[0].toUpperCase()}${whenWords(d).slice(1)}`));
    hero.appendChild(h("h3", "yr-name", this._fx(e.fest, "name")));
    const lunar = e.month ? (hindi() ? `${MONTH_HI[e.month.index]} ${tithiHi(e.fest.tithi)}` : `${e.month.name} ${tithiName(e.fest.tithi)}`) : (hindi() ? `सूर्य का ${RASHI_HI[e.fest.solar]} राशि में प्रवेश` : `The Sun enters ${RASHI[e.fest.solar]}`);
    hero.appendChild(h("div", "yr-date", `${fmtLong(e.date)} · ${lunar}`));
    hero.appendChild(h("p", "yr-why", this._fx(e.fest, "why")));
    if (e.fest.note) hero.appendChild(h("p", "yr-note", this._fx(e.fest, "note")));
    const chips = h("div", "yr-chips");
    for (const n of beings) {
      const c = h("button", "yr-chip", beingName(n));
      c.style.setProperty("--c", this.colorOf(n.id));
      c.title = `Open ${n.name} on the map`;
      c.onclick = () => { this.close(); this.onOpenBeing?.(n.id); };
      chips.appendChild(c);
    }
    hero.appendChild(chips);
    const where = (e.fest.places || []).map((id) => this.graph.get(id)).filter(Boolean);
    if (where.length && this.onPlace) {
      const wr = h("div", "yr-where");
      wr.appendChild(h("span", "yr-where-k", hindi() ? "विशेष रूप से यहाँ" : "Kept above all at"));
      for (const pl of where) {
        const b = h("button", "yr-where-b", "📍 " + beingName(pl));
        b.title = `See ${pl.name} in the Sacred Atlas`;
        b.onclick = () => { this.close(); this.onPlace(pl.id); };
        wr.appendChild(b);
      }
      hero.appendChild(wr);
    }
    const acts = h("div", "yr-acts");
    const tale = beings.find((n) => n.type === "story");
    if (tale && this.onStory) {
      const play = h("button", "yr-play", "✧ Play the story");
      play.title = `Watch “${tale.name}” unfold across the cosmos`;
      play.onclick = () => { this.close(); this.onStory(tale.id); };
      acts.appendChild(play);
    }
    for (const key of e.fest.scenes || []) { // the scene of a great story this day remembers
      const name = this.sceneName?.(key); if (!name) continue; const b = h("button", "yr-share", (hindi() ? "➳ कथा पढ़ें: " : "➳ Read the story: ") + name); b.onclick = () => { this.close(); this.onScene(...key.split("/")); }; acts.appendChild(b);
    }
    const share = h("button", "yr-share", "🪔 Send a card");
    share.onclick = () => this.cards?.openFestival({ id: e.fest.id, kind: e.fest.kind, name: this._fx(e.fest, "name").split(" · ")[0], why: this._fx(e.fest, "why"), date: fmtLong(e.date), lunar, nodes: e.fest.nodes, link: location.href.split("#")[0] + "#/year/" + e.fest.id });
    acts.appendChild(share); hero.appendChild(acts);
    if (scroll) this.rows?.get(e.fest.id)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    this.setHash?.("year/" + e.fest.id);
  }
}
installMansions(SacredYear);
installPanchanga(SacredYear);
SacredYear.prototype.say = toast;
SacredYear.prototype.today = panchangaToday;
