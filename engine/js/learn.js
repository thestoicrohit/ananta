// learn.js — the families of every universe, told one by one as a scroll. The map beside it flies to whoever is being
// told, and each family keeps the colour its names have on the map. At the end of a family come a few questions from it.
// Built on the Chronicle's scroll (same column, keys, film and narration). Key B · #/learn/<universe>/<family>/<being>
import { Chronicle } from "./chronicle.js";
import { shareLink } from "./lifeline.js";

const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const mixed = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const STORE = "ananta.learn";

export class Learn extends Chronicle {
  constructor(graph, engine, ui, opts) {
    super(graph, engine, ui, opts); Object.assign(this, { kin: opts.kin, nameOf: opts.nameOf, about: opts.about });
    this.list = opts.list.filter((d) => this.kin.families.has(d)); this.subject = { dom: this.list[0] };
    try { this.read = new Set(JSON.parse(localStorage.getItem(STORE) || "[]")); } catch { this.read = new Set(); }
  }
  get ready() { return true; }
  t(en, hi) { return this.engine.script === "deva" ? hi : en; }
  fam(f) { return this.t(f.en, f.hi); }
  known(f) { return f.ids.filter((id) => this.read.has(id)).length; }
  _key(s = this.subject) { return "learn/" + s.dom + (s.fam ? "/" + s.fam.key : ""); }
  _hashFor(id) { return this._key() + (id && this.subject.fam ? "/" + id : ""); }

  open(dom, key, id) {
    const n = id && this.graph.get(id); dom = this.list.includes(dom) ? dom : this.list[0];
    const sub = { dom, fam: key ? this.kin.families.get(dom).find((f) => f.key === key + "") : null }, was = this.isOpen();
    this._teardown(); this.subject = sub; this.active = -1; this._build();
    if (was) { this.root.classList.add("open", "instant"); requestAnimationFrame(() => this.root?.classList.remove("instant")); }
    if (this.engine.mode !== "cosmos") document.querySelector('[data-view="cosmos"]')?.click();
    this.ui.hide?.(); document.body.classList.add("chron-open"); void this.root.offsetWidth; this.root.classList.add("open");
    window.removeEventListener("keydown", this._onKey, true); window.addEventListener("keydown", this._onKey, true);
    const start = n ? Math.max(0, this.sections.findIndex((s) => s.id === n.id)) : 0;
    this.scroller.scrollTo({ top: start ? this.sections[start].node.offsetTop : 0, behavior: "instant" }); this._activate(start, true); this._onScroll();
    this.setHash?.(this._hashFor(start ? n.id : null));
  }
  openBeing(id) { const f = this.kin.of.get(id); if (f) this.open(f.dom, f.key, id); }
  close() { const was = this.isOpen(); clearTimeout(this._readT); super.close(); if (was) this.engine.endVisit(); }
  relang() { if (this.isOpen()) { const s = this.sections[this.active]; this.open(this.subject.dom, this.subject.fam?.key, s?.id); } }

  _build() {
    const { dom, fam } = this.subject, T = this.t.bind(this), uni = this.engine._uni(dom), color = fam?.color || this.engine.colorOfUniverse(dom);
    const root = h("div", "chron learn"); root.setAttribute("role", "dialog"); root.setAttribute("aria-label", T("Learn: ", "जानें: ") + (fam ? this.fam(fam) : uni)); root.style.setProperty("--era", color);
    const col = h("div", "chron-col"), scroller = h("div", "chron-scroll"), bar = h("div", "chron-bar"), rail = h("nav", "chron-rail"), fill = h("div", "chron-fill");
    const ctl = (cls, text, label, fn) => { const b = h("button", "chron-btn " + cls, text); b.setAttribute("aria-label", label); b.title = label; b.onclick = fn; return b; };
    const play = ctl("chron-play", "▶", T("Play it for me (Space)", "चलाएँ (Space)"), () => (this.playing ? this.stop() : this.play()));
    if (fam) bar.append(ctl("ln-all", "☰", T("All the families", "सभी परिवार"), () => this.open(dom)), play);
    bar.append(ctl("", "🔗", T("Share this page", "यह पृष्ठ साझा करें"), (e) => shareLink(this._hashFor(this.sections[this.active]?.id), e.currentTarget, "Ānanta")), ctl("chron-x", "✕", T("Close (Esc)", "बंद करें (Esc)"), () => this.close()));
    rail.setAttribute("aria-label", T("Where you are", "आप यहाँ हैं")); rail.append(fill); col.append(scroller, bar); if (fam) col.append(rail); root.append(col);
    this.sections = []; const add = (node, meta) => { node.classList.add("chron-sec"); node.dataset.i = this.sections.length; scroller.append(node); this.sections.push({ node, ...meta }); return this.sections.length - 1; };
    if (fam) this._family(fam, add); else this._contents(dom, add);
    document.body.append(root); Object.assign(this, { root, col, scroller, rail, fill, playBtn: play }); this._watch();
  }

  // ---- the families of one universe, and the way to the others ----
  _contents(dom, add) {
    const T = this.t.bind(this), list = this.kin.families.get(dom), all = list.reduce((a, f) => a + f.ids.length, 0), got = list.reduce((a, f) => a + this.known(f), 0), s = h("section", "ln-contents");
    s.append(h("div", "chron-kicker", T("Learn", "जानें")), h("h1", "chron-hero chron-hero-sm", this.engine._uni(dom)),
      h("p", "chron-lede", this.about[dom] ? T(...this.about[dom]) + T(".", "।") : ""), h("div", "chron-meta", got ? T(`${got} of ${all} read`, `${all} में से ${got} पढ़े`) : T(`${all} to read about, in ${list.length} families`, `${list.length} परिवारों में ${all}`)));
    const box = h("div", "ln-fams");
    for (const f of list) {
      const b = h("button", "ln-fam"), k = this.known(f); b.style.setProperty("--era", f.color); b.style.setProperty("--p", k / f.ids.length);
      b.append(h("b", null, this.fam(f)), h("em", null, k === f.ids.length ? "✓" : k ? `${k} / ${f.ids.length}` : f.ids.length), h("span", null, f.ids.slice(0, 3).map((id) => this.nameOf(id)).join(", ") + (f.ids.length > 3 ? "…" : "")));
      b.onclick = () => this.open(dom, f.key); b.onmouseenter = () => this._light(f.ids); box.append(b);
    }
    const others = h("div", "ln-unis"); others.append(h("div", "chron-kicker", T("Other universes", "अन्य ब्रह्मांड")));
    const chips = h("div", "chron-who"); for (const d of this.list) if (d !== dom) { const b = h("button", "chron-chip", this.engine._uni(d)); b.style.setProperty("--era", this.engine.colorOfUniverse(d)); b.onclick = () => this.open(d); chips.append(b); }
    others.append(chips); s.append(box, others); add(s, { kind: "contents", ids: list.flatMap((f) => f.ids) });
  }

  // ---- one family: its members in turn, then what you remember, then who comes next ----
  _family(f, add) {
    const T = this.t.bind(this), n = f.ids.length, intro = h("section", "chron-era"), who = h("div", "ln-names"), at = new Map();
    for (const id of f.ids) { const b = h("button", this.read.has(id) ? "read" : "", this.nameOf(id)); b.onclick = () => this.goTo(at.get(id)); who.append(b); }
    const go = h("button", "chron-cta", T("Start reading", "पढ़ना शुरू करें")); go.onclick = () => this.goTo(1);
    intro.append(h("div", "chron-kicker", this.engine._uni(f.dom)), h("h1", "chron-era-name ln-title", this.fam(f)), h("p", "chron-lede", T(`${n} to meet, one at a time. Scroll down, or choose a name.`, `${n} से एक-एक कर मिलें। नीचे स्क्रॉल करें या नाम चुनें।`)), who, go);
    add(intro, { kind: "intro", ids: f.ids });
    f.ids.forEach((id, i) => at.set(id, add(this._being(id, i, f), { kind: "being", id })));
    this._recall(f, add, at);
    const list = this.kin.families.get(f.dom), i = list.indexOf(f), nx = list[i + 1], nu = this.list[(this.list.indexOf(f.dom) + 1) % this.list.length], end = h("section", "chron-end"), acts = h("div", "chron-acts");
    const b1 = h("button", "chron-cta", nx ? this.fam(nx) + " →" : this.engine._uni(nu) + " →"), b2 = h("button", "chron-ghost", T("All the families", "सभी परिवार")); b1.onclick = () => (nx ? this.open(f.dom, nx.key) : this.open(nu)); b2.onclick = () => this.open(f.dom); acts.append(b1, b2);
    end.append(h("div", "chron-kicker", this.fam(f)), h("h2", "chron-hero chron-hero-sm", T("That is the whole family", "यह था पूरा परिवार")), h("p", "chron-lede", nx ? T("Next to them on the map:", "मानचित्र पर इनके पास:") : T("That was the last family of this universe. Another is waiting:", "इस ब्रह्मांड का यह अंतिम परिवार था। अब दूसरा:")), acts); add(end, { kind: "end", ids: f.ids });
  }
  _being(id, i, f) {
    const T = this.t.bind(this), n = this.graph.get(id), deva = this.engine.script === "deva", s = h("section", "chron-ev ln-being"), fig = h("figure", "chron-pic"); s.style.setProperty("--era", this.kin.color(id));
    if (n.media?.image) { const im = document.createElement("img"); im.alt = n.name; im.loading = "lazy"; im.decoding = "async"; im.src = "../" + n.media.image; fig.append(im); const cr = this.ui._artCredit?.(n.media); if (cr) { cr.classList.add("chron-credit"); fig.append(cr); } }
    else { fig.classList.add("chron-pic-emblem"); fig.append(this.ui._emblem(n)); }
    const age = n.yuga && this.graph.get(n.yuga) ? this.nameOf(n.yuga) : null, other = deva ? n.name : this.engine._deva(n);
    const title = h("h3", "chron-title ln-title", this.nameOf(id)); if (other && other !== this.nameOf(id)) title.append(h("span", "ln-other", other));
    s.append(fig, h("div", "chron-kicker", [T(`${i + 1} of ${f.ids.length}`, `${f.ids.length} में से ${i + 1}`), age].filter(Boolean).join(" · ")), title);
    if (n.epithets?.length && (!deva || this.graph.epi(n) !== n.epithets)) s.append(h("p", "ln-epi", this.graph.epi(n).slice(0, 3).join(" · ")));
    s.append(h("p", "chron-text", this.graph.about(n)));
    const seen = new Set([id]), near = this.graph.neighbors(id).filter((x) => !seen.has(x.node.id) && seen.add(x.node.id)).sort((a, b) => this.graph.neighbors(b.node.id).length - this.graph.neighbors(a.node.id).length).slice(0, 4), who = h("div", "chron-who");
    for (const x of near) { const b = h("button", "chron-chip ln-chip"), c = this.kin.color(x.node.id); if (c) b.style.setProperty("--era", c); if (!deva && x.label) b.append(h("i", null, x.label + " ")); b.append(h("b", null, this.nameOf(x.node.id))); b.onclick = () => this.openBeing(x.node.id); who.append(b); }
    const foot = h("div", "chron-foot"); if (n.sources?.length) { const c = this.ui._citeRow(n.sources.slice(0, 3), n.verify); c.classList.add("chron-cites"); foot.append(c); }
    const open = h("button", "chron-ghost chron-small", T("Open the full card", "पूरा कार्ड खोलें")); open.onclick = () => { this.close(); this.onOpenBeing?.(id); }; foot.append(open);
    s.append(who, foot); return s;
  }
  // up to three questions, chosen first from those whose description does not give the name away; in the rest it is left blank
  _recall(f, add, at) {
    if (f.ids.length < 4) return; const T = this.t.bind(this), clean = [], blanked = [], tally = new Map();
    const parts = (id) => { const n = this.graph.get(id); return new Set([n.name, this.nameOf(id), ...(n.aliases || [])].flatMap((x) => plain(x).split(/[\s(),'’-]+/)).filter((w) => w.length > 3)); };
    for (const id of f.ids) for (const w of parts(id)) tally.set(w, (tally.get(w) || 0) + 1); // a word many of them share ("Manu", "Purāṇa") gives nothing away
    for (const id of mixed([...f.ids])) {
      if (clean.length === 3) break; let clue = (this.graph.about(this.graph.get(id)) || "").split(/(?<=[.;।])\s/)[0], gaps = 0; if (clue.length > 200) clue = clue.slice(0, 197).replace(/\s\S*$/, "") + "…"; clue = clue.replace(/;$/, this.t(".", "।"));
      const stems = [...parts(id)].filter((w) => tally.get(w) < 3).map((w) => w.slice(0, Math.max(4, w.length - 2)));
      clue = clue.replace(/[^\s,.;:()—–"“”‘]+/g, (w) => (stems.some((x) => plain(w).includes(x)) ? (gaps++, "_____") : w));
      if (clue.length > 40 && gaps < 3) (gaps ? blanked : clean).push([id, clue]);
    }
    const picked = [...clean, ...blanked].slice(0, 3);
    picked.forEach(([id, clue], q) => {
      const s = h("section", "ln-ask"), box = h("div", "ln-opts"), say = h("p", "ln-say"); say.setAttribute("aria-live", "polite");
      const kind = this.graph.get(id).type, rest = mixed(f.ids.filter((x) => x !== id)).sort((a, b) => (this.graph.get(b).type === kind) - (this.graph.get(a).type === kind)).slice(0, 3);
      for (const o of mixed([id, ...rest])) {
        const b = h("button", "ln-opt", this.nameOf(o)); b.dataset.id = o; b.onclick = () => {
          if (s.dataset.done) return; s.dataset.done = 1; for (const x of box.children) x.classList.add(x.dataset.id === id ? "right" : x === b ? "wrong" : "dim");
          say.textContent = o === id ? T("Yes, that is right.", "हाँ, सही है।") : T(`It is ${this.nameOf(id)}.`, `यह ${this.nameOf(id)} है।`) + " "; if (o !== id) { const r = h("button", "chron-ghost chron-small", T("Read again", "फिर पढ़ें")); r.onclick = () => this.goTo(at.get(id)); say.append(r); }
        }; box.append(b);
      }
      s.append(h("div", "chron-kicker", T(`Do you remember? ${q + 1} of ${picked.length}`, `याद है? ${picked.length} में से ${q + 1}`)), h("h3", "ln-clue", clue), box, say); add(s, { kind: "ask", ids: f.ids });
    });
  }

  // ---- the map follows ----
  _light(ids) { this.engine.endVisit(); this.engine.setEventLight(ids, null, ""); }
  _sync(s) {
    const E = this.engine; if (!s || !this.isOpen()) return;
    if (s.kind === "being") { E.setEventLight(null); E.visit(s.id); } else { this._light(s.kind === "contents" ? [] : s.ids); E.frame(s.ids); }
  }
  _activate(i, now) {
    if (i === this.active || !this.sections[i]) return; super._activate(i, now); const s = this.sections[i]; clearTimeout(this._readT); if (this.isOpen()) this.setHash?.(this._hashFor(s.id)); // a last scroll after closing must not rewrite the address
    if (s.kind === "being") this._readT = setTimeout(() => { if (this.read.has(s.id)) return; this.read.add(s.id); try { localStorage.setItem(STORE, JSON.stringify([...this.read])); } catch {} this.sections[0].node.querySelectorAll(".ln-names button")[i - 1]?.classList.add("read"); this.onRead?.(s.id); }, 1500); // stayed long enough to read
  }
  _said(s) { return s?.kind === "being" ? `${this.nameOf(s.id)}. ${this.graph.about(this.graph.get(s.id))}` : null; }
  _pause(s) { return s?.kind === "being" ? Math.min(16000, 4500 + this._said(s).length * 42) : s?.kind === "ask" ? 9000 : 3500; }
  play() { if (this.subject.fam) super.play(); }
  _keydown(e) {
    super._keydown(e); if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || /^(INPUT|TEXTAREA)$/.test(e.target?.tagName || "")) return;
    if (this.isOpen() && e.key.length === 1) e.stopImmediatePropagation(); // the map's own letter keys rest meanwhile
  }
}
