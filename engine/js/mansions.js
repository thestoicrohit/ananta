// =====================================================================================
// The 27 Mansions — Nakṣatra-maṇḍala. The Moon's road through the stars as a live wheel:
// each mansion with its ruling deity (presided_by), the beings born under it (born_under),
// and where the Moon and the Sun stand right now. A second face of the Sacred Year
// (#/year/mansions[/<id>]); every fact on it comes from the cited graph.
// =====================================================================================
import { skyAt, NAKSHATRA_IDS } from "./sky.js";

const SVGNS = "http://www.w3.org/2000/svg";
const SEG = 360 / 27;
const norm = (a) => ((a % 360) + 360) % 360;
function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function s(tag, attrs = {}) { const e = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; }
const fmtWhen = (d) => d.toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

// the Moon's sidereal longitude now
export function moonSid(date = new Date()) {
  const k = skyAt(date);
  return norm(k.moon - (k.sun - k.sunSid));
}
// when the Moon next enters (or, if it is there now, leaves) a mansion — a 1-hour scan, then halving
function nextCrossing(from, test) {
  let a = from.getTime(), b = a;
  for (let i = 0; i < 24 * 30; i++) { b = a + 36e5; if (test(new Date(b))) break; a = b; }
  if (!test(new Date(b))) return null;
  for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (test(new Date(m))) b = m; else a = m; }
  return new Date(b);
}

export function installMansions(SacredYear) {
  const P = SacredYear.prototype;

  P.openMansions = function (id) {
    if (!this.isOpen()) this.open();
    this.mode = "mansions";
    this.root.classList.add("mansions");
    this._segBtns?.forEach((b) => b.classList.toggle("on", b.dataset.mode === "mansions"));
    this._drawMansions();
    const now = NAKSHATRA_IDS[Math.floor(moonSid() / SEG)];
    this._selMansion(NAKSHATRA_IDS.includes(id) ? id : now);
  };

  P._lordsOf = function (id) {
    return this.graph.neighbors(id).filter((x) => x.edge.relation === "presided_by" && x.dir === "out").map((x) => x.node);
  };
  P._bornOf = function (id) {
    return this.graph.neighbors(id).filter((x) => x.edge.relation === "born_under" && x.dir === "in").map((x) => x.node);
  };

  P._drawMansions = function () {
    const W = 600, C = W / 2, R1 = 258, R0 = 168, RB = 150;
    const ang = (deg) => (-90 + deg) * Math.PI / 180;
    const pt = (deg, r) => [C + r * Math.cos(ang(deg)), C + r * Math.sin(ang(deg))];
    const svg = s("svg", { viewBox: `0 0 ${W} ${W}`, class: "yr-svg mn-svg", role: "img", "aria-label": "The twenty-seven nakṣatras as a wheel, with the Moon and Sun where they stand now" });
    const now = new Date(), k = skyAt(now);
    const mSid = moonSid(now), sSid = k.sunSid;
    const moonAt = Math.floor(mSid / SEG);
    this._mnSegs = new Map();
    NAKSHATRA_IDS.forEach((id, i) => {
      const a0 = i * SEG, a1 = a0 + SEG;
      const [x0, y0] = pt(a0, R1), [x1, y1] = pt(a1, R1), [x2, y2] = pt(a1, R0), [x3, y3] = pt(a0, R0);
      const g = s("g", { class: "mn-seg" + (i === moonAt ? " moon" : "") + (i % 2 ? " alt" : ""), tabindex: "0", role: "button" });
      const n = this.graph.get(id);
      g.setAttribute("aria-label", `${n?.name || id}${i === moonAt ? " — the Moon is here now" : ""}`);
      g.appendChild(s("path", { d: `M ${x0} ${y0} A ${R1} ${R1} 0 0 1 ${x1} ${y1} L ${x2} ${y2} A ${R0} ${R0} 0 0 0 ${x3} ${y3} Z`, class: "mn-arc" }));
      // the name, read along the radius (flipped on the left half so it is never upside down)
      const mid = a0 + SEG / 2, left = mid > 180;
      const [tx, ty] = pt(mid, (R0 + R1) / 2);
      const rot = mid - 90 + (left ? 180 : 0);
      const t = s("text", { x: tx, y: ty, class: "mn-name", transform: `rotate(${rot} ${tx} ${ty})`, "text-anchor": "middle", "dominant-baseline": "middle" });
      t.textContent = n?.name || id;
      g.appendChild(t);
      // the beings born under it, as small stars just inside the ring
      this._bornOf(id).forEach((b, j) => {
        const [bx, by] = pt(mid + (j - (this._bornOf(id).length - 1) / 2) * 3.2, RB);
        const st = s("circle", { cx: bx, cy: by, r: 4, class: "mn-born" });
        st.style.fill = this.colorOf(b.id);
        st.appendChild(s("title")).textContent = `${b.name} was born under ${n?.name}`;
        g.appendChild(st);
      });
      g.addEventListener("click", () => this._selMansion(id));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this._selMansion(id); } });
      svg.appendChild(g);
      this._mnSegs.set(id, g);
    });
    // the zodiac's twelve signs, faintly, outside — 2¼ mansions to a sign
    for (let r = 0; r < 12; r++) {
      const [a, b] = pt(r * 30, R1 + 4), [c, d] = pt(r * 30, R1 + 16);
      svg.appendChild(s("line", { x1: a, y1: b, x2: c, y2: d, class: "mn-tick" }));
    }
    // Sun and Moon where they stand
    const mark = (deg, cls, label, r) => {
      const [x, y] = pt(deg, r);
      const g = s("g", { class: "mn-body " + cls });
      g.append(s("circle", { cx: x, cy: y, r: cls === "sun" ? 11 : 10 }));
      const [lx, ly] = pt(deg, r + 22);
      const tx = s("text", { x: lx, y: ly, "text-anchor": "middle", "dominant-baseline": "middle" }); tx.textContent = label;
      g.appendChild(tx);
      svg.appendChild(g);
    };
    mark(sSid, "sun", "Sun", R1 + 30);
    mark(mSid, "moon", "Moon", R1 + 30);
    // the hub: tonight's mansion and how long the Moon stays
    const hub = s("g", { class: "yr-hub mn-hub" });
    hub.appendChild(s("circle", { cx: C, cy: C, r: 116, class: "yr-hubdisc" }));
    const here = this.graph.get(NAKSHATRA_IDS[moonAt]);
    const leave = nextCrossing(now, (d) => Math.floor(moonSid(d) / SEG) !== moonAt);
    const lines = [["mn-k", "The Moon is in"], ["mn-big", here?.name || NAKSHATRA_IDS[moonAt]],
      ["mn-sub", this._lordsOf(NAKSHATRA_IDS[moonAt]).length ? "ruled by " + this._lordsOf(NAKSHATRA_IDS[moonAt]).map((x) => x.name.replace(/^The /, "the ")).join(" & ") : ""],
      ["mn-sub", leave ? "until " + fmtWhen(leave) : ""]];
    lines.forEach(([cls, txt], i) => {
      const t = s("text", { x: C, y: C - 30 + i * 24 + (i > 1 ? 4 : 0), "text-anchor": "middle", class: cls }); t.textContent = txt; hub.appendChild(t);
    });
    hub.addEventListener("click", () => this._selMansion(NAKSHATRA_IDS[moonAt]));
    svg.appendChild(hub);
    this.wheelWrap.innerHTML = ""; this.wheelWrap.appendChild(svg);
  };

  P._selMansion = function (id) {
    this.curMansion = id;
    this.cur = null;
    for (const [k, g] of this._mnSegs || []) g.classList.toggle("on", k === id);
    const n = this.graph.get(id); if (!n) return;
    const i = NAKSHATRA_IDS.indexOf(id);
    const hero = this.hero; hero.innerHTML = "";
    if (n.media?.image) {
      const fig = h("div", "yr-pic");
      const img = h("img"); img.alt = n.name; img.loading = "lazy"; img.src = "../" + n.media.image;
      fig.appendChild(img); hero.appendChild(fig);
    }
    hero.appendChild(h("div", "yr-when", `Nakṣatra ${i + 1} of 27`));
    hero.appendChild(h("h3", "yr-name", n.name));
    const lords = this._lordsOf(id), born = this._bornOf(id);
    if (lords.length) hero.appendChild(h("div", "yr-date", "Ruled by " + lords.map((x) => x.name.replace(/^The /, "the ")).join(" & ")));
    if (n.description) hero.appendChild(h("p", "yr-why", n.description));
    const facts = h("ul", "yr-born-facts");
    const now = new Date(), inNow = Math.floor(moonSid(now) / SEG) === i;
    if (inNow) {
      const out = nextCrossing(now, (d) => Math.floor(moonSid(d) / SEG) !== i);
      facts.appendChild(h("li", "yr-born-twin", `The Moon is here now${out ? ` — until ${fmtWhen(out)}` : ""}.`));
    } else {
      const inn = nextCrossing(now, (d) => Math.floor(moonSid(d) / SEG) === i);
      if (inn) facts.appendChild(h("li", null, `The Moon next enters it ${fmtWhen(inn)}.`));
    }
    const sunHere = Math.floor(skyAt(now).sunSid / SEG) === i;
    if (sunHere) facts.appendChild(h("li", null, "The Sun is in this mansion now."));
    if (born.length) facts.appendChild(h("li", "yr-born-twin", `Born under it: ${born.map((b) => b.name).join(", ")}.`));
    facts.appendChild(h("li", null, `Spans ${(i * SEG).toFixed(2).replace(/\.00$/, "")}°–${((i + 1) * SEG).toFixed(2).replace(/\.00$/, "")}° of the sidereal zodiac.`));
    hero.appendChild(facts);
    const chips = h("div", "yr-chips");
    for (const b of [...new Set([n, ...lords, ...born])]) {
      const c = h("button", "yr-chip", b.name);
      c.style.setProperty("--c", this.colorOf(b.id));
      c.title = `Open ${b.name} on the map`;
      c.onclick = () => { this.close(); this.onOpenBeing?.(b.id); };
      chips.appendChild(c);
    }
    hero.appendChild(chips);
    const acts = h("div", "yr-acts");
    const prev = h("button", "yr-share", "← " + (this.graph.get(NAKSHATRA_IDS[(i + 26) % 27])?.name || ""));
    prev.onclick = () => this._selMansion(NAKSHATRA_IDS[(i + 26) % 27]);
    const next = h("button", "yr-share", (this.graph.get(NAKSHATRA_IDS[(i + 1) % 27])?.name || "") + " →");
    next.onclick = () => this._selMansion(NAKSHATRA_IDS[(i + 1) % 27]);
    acts.append(prev, next); hero.appendChild(acts);
    this.side.scrollTop = 0;
    this.setHash?.("year/mansions/" + id);
  };
}
