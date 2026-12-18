// travel.js — getting about. One small bar says where you are and carries you on: to the universe before or after,
// to someone there you have not met, or out to the list of all eleven. Signposts at the edge of the sky name the
// universes that lie just out of view. Keys: [ and ] step from one to the next, U opens the list.
const ORDER = ["brahma", "vishnu", "shiva", "devi", "ramayana", "epic", "saints", "beings", "time", "library", "cosmos"];
export const ABOUT = {
  brahma: ["The Trimūrti, Indra and the devas who keep the world", "त्रिमूर्ति, इंद्र और संसार को चलाने वाले देव"],
  vishnu: ["Viṣṇu, his avatāras and those who love him", "विष्णु, उनके अवतार और भक्त"],
  shiva: ["Śiva, his household and his fierce forms", "शिव, उनका परिवार और उग्र रूप"],
  devi: ["The Goddess in her many forms", "देवी के अनेक रूप"],
  ramayana: ["Rāma's road from Ayodhyā to Laṅkā", "अयोध्या से लंका तक राम का मार्ग"],
  epic: ["The Pāṇḍavas, the Kauravas and the great war", "पांडव, कौरव और महायुद्ध"],
  saints: ["Seers, teachers and poets of every age", "हर युग के ऋषि, आचार्य और संत कवि"],
  beings: ["Asuras, nāgas and wondrous creatures", "असुर, नाग और अद्भुत प्राणी"],
  time: ["The four ages and the turning wheel of time", "चार युग और काल का घूमता चक्र"],
  library: ["The Vedas, Purāṇas and other texts", "वेद, पुराण और अन्य ग्रंथ"],
  cosmos: ["Every world, the planets and the Moon's mansions", "सभी लोक, ग्रह और नक्षत्र"],
};
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Travel {
  constructor(engine, graph, journey, { onMeet, onLearn, kin, colors, nameOf, picture, voice }) {
    Object.assign(this, { engine, graph, journey, onMeet, onLearn, kin, colors, nameOf, picture, voice }); this.key = ""; this.posts = new Map();
    this.list = ORDER.filter((d) => engine.islandCenter?.has(d)); this.folk = new Map(this.list.map((d) => [d, []]));
    for (const n of graph.nodes.values()) this.folk.get(engine._domain(n))?.push(n.id);
    this.walk = new Map(this.list.map((d) => [d, this._order(d)])); this.last = (journey.state.history || []).find((id) => graph.get(id));
    const bar = (this.bar = h("nav", "travel")); bar.setAttribute("aria-label", "Travel between the universes");
    const step = (d, ch) => { const b = h("button", "tv-step", ch); b.onclick = () => this.step(d); return b; };
    this.prev = step(-1, "‹"); this.next = step(1, "›"); this.name = h("button", "tv-name"); this.name.onclick = () => this.act(); this.meet = h("button", "tv-new"); this.meet.onclick = () => (this.last && this.state === "far" ? this.onMeet(this.last) : this.someone()); this.show = h("button", "tv-show"); this.show.onclick = () => this.around(this.dom); this.study = h("button", "tv-show tv-learn"); this.study.onclick = () => this.onLearn(this.dom);
    bar.append(this.prev, this.name, this.next, this.show, this.study, this.meet); this.talk = h("section", "tv-tour"); this.talk.setAttribute("aria-live", "polite"); this.edge = h("div", "tv-edge"); document.body.append(this.edge, bar, this.talk);
    setInterval(() => this.tick(), 160); this.draw = this.draw.bind(this);
    window.addEventListener("keydown", (e) => {
      if (this.sheet && e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); this.closeList(); return; }
      const tag = e.target?.tagName || ""; if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (this.sheet) { if (/^Arrow/.test(e.key)) { e.preventDefault(); const all = [...this.sheet.querySelectorAll(".tv-card")], i = all.indexOf(document.activeElement), cols = getComputedStyle(all[0].parentNode).gridTemplateColumns.split(" ").length; all[clamp(i + { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key], 0, all.length - 1)]?.focus(); } if (e.key !== "Tab" && e.key !== "Enter" && e.key !== " ") e.stopImmediatePropagation(); return; }
      if (this.tour) {
        const k = { ArrowRight: 1, "]": 1, ArrowLeft: -1, "[": -1 }[e.key], onBtn = e.target?.closest?.("button");
        if (k) this.stop(this.tour.i + k, true); else if (e.key === "Escape") this.endTour(); else if (e.key === " " && !onBtn) this.hold(); else return;
        e.preventDefault(); e.stopImmediatePropagation(); return;
      }
      if (!this.ready()) return; if ((e.key === "[" || e.key === "]") && e.target?.tagName !== "SELECT" && this.card && this.engine.isPanelOpen?.()) { this.turn(e.key === "]" ? 1 : -1); return; }
      if ((e.key === "g" || e.key === "G") && this.dom && this.state === "at") { this.around(this.dom); return; }
      if (e.key === "[") this.step(-1); else if (e.key === "]") this.step(1); else if (e.key === "u" || e.key === "U") this.openList();
    }, true);
  }
  t(en, hi) { return this.engine.script === "deva" ? hi : en; }
  // the bar belongs to the map alone, and keeps out of the way of every other view
  ready() { const b = document.body.classList, e = this.engine; return e.mode === "cosmos" && !e.lens && !e.paused && !b.contains("gal-open") && !b.contains("chron-open") && !b.contains("story-on") && !b.contains("zen") && !b.contains("intro-active") && !document.querySelector(".coach, .share-modal.open, .codex.open, #codex.open, .wn, .yr.open, .atlas.open"); }
  // every being of a universe in one walking order: each followed by those who circle it
  _order(d) {
    const M = this.engine.mandala, kids = new Map(), out = []; let top = [];
    for (const id of this.folk.get(d)) { const m = M.get(id); if (!m || m.parent == null) top.push(id); else (kids.get(m.parent) || kids.set(m.parent, []).get(m.parent)).push(id); }
    const seen = new Set(), go = (id) => { if (seen.has(id)) return; seen.add(id); out.push(id); for (const k of (kids.get(id) || []).sort((a, b) => (M.get(a).localAngle || 0) - (M.get(b).localAngle || 0))) go(k); }; top.forEach(go); this.folk.get(d).forEach(go); return out;
  }
  // the foot of every card: who comes before, and who after
  pager(id, panel) {
    this.card = id; this.last = null; this.endTour(); panel.querySelector(".tv-pager")?.remove(); const n = this.graph.get(id), w = n && this.walk.get(this.engine._domain(n)); if (!w || w.length < 2) return; const i = w.indexOf(id), foot = h("nav", "tv-pager"); foot.setAttribute("aria-label", this.t("Others in this universe", "इस ब्रह्मांड के अन्य"));
    for (const d of [-1, 1]) { const o = w[(i + d + w.length) % w.length], b = h("button"), nm = this.nameOf(o); b.append(h("i", null, d < 0 ? "‹" : "›"), h("span", null, nm)); b.setAttribute("aria-label", d < 0 ? this.t(`Before: ${nm}`, `पिछला: ${nm}`) : this.t(`Next: ${nm}`, `अगला: ${nm}`)); b.onclick = () => this.turn(d); foot.append(b); }
    const f = this.kin?.of.get(id); panel.querySelector(".tv-fam")?.remove();
    if (f) { const b = h("button", "tv-fam"); b.style.setProperty("--c", this.kin.color(id)); b.append(h("i"), h("b", null, this.t(f.en, f.hi)), h("span", null, this.t(`Read all ${f.ids.length} →`, `सभी ${f.ids.length} पढ़ें →`))); b.onclick = () => this.onLearn(f.dom, f.key, id); panel.append(b); }
    panel.append(foot);
  }
  turn(d) { const id = this.card, n = this.graph.get(id), w = n && this.walk.get(this.engine._domain(n)); if (!w) return; const o = w[(w.indexOf(id) + d + w.length) % w.length]; this.engine.cancelTour(); if (this.engine.root) this.engine.focus(o); else this.onMeet(o); }

  // ---- shown around: the sun of a universe, then its best-known beings, one sweep round the sky ----
  around(d) {
    if (!d) return; this.endTour(); const e = this.engine, w = this.walk.get(d), sun = w[0], c = e.islandCenter.get(d), deg = (id) => this.graph.neighbors(id).length + (this.graph.get(id).media?.image ? 12 : 0); if (e.root || e.mode !== "cosmos") e.travelTo(d);
    e.positions = e._mandalaPositions(e._clock); const ang = (id) => { const p = e.positions.get(id); return p ? Math.atan2(p.y - c.y, p.x - c.x) : 0; };
    const best = w.filter((id) => id !== sun && e.positions.has(id)).sort((a, b) => deg(b) - deg(a)).slice(0, 7).sort((a, b) => ang(a) - ang(b));
    e.cancelTour(); this.tour = { d, ids: [sun, ...best], i: 0, play: !e.reducedMotion }; this.tick(); this.stop(0);
  }
  stop(i, hand) {
    const t = this.tour; if (!t) return; clearTimeout(t.timer); this.voice?.cancel?.(); const T = this.t.bind(this), e = this.engine, k = this.talk, n = t.ids.length; i = clamp(i, 0, n); t.i = i; t.turn = (t.turn || 0) + 1; if (hand) t.hand = true;
    const btn = (cls, text, label, fn) => { const b = h("button", cls, text); if (label) b.setAttribute("aria-label", label); b.onclick = fn; return b; }, x = btn("tv-x", "✕", T("End the tour", "सैर समाप्त करें"), () => this.endTour()); k.replaceChildren(); k.style.setProperty("--c", this.colors[t.d]);
    if (i === n) {
      const next = this.list[(this.list.indexOf(t.d) + 1) % this.list.length], s = h("div", "tv-say"); s.append(h("h3", null, T(`That was the heart of ${e._uni(t.d)}`, `यह था ${e._uni(t.d)} का हृदय`)), h("p", null, T(`There are ${this.folk.get(t.d).length - n} more to meet here.`, `यहाँ ${this.folk.get(t.d).length - n} और हैं।`)));
      const a = h("div", "tv-acts"); a.append(btn("go", T(`Show me ${e._uni(next)}`, `${e._uni(next)} दिखाएँ`), null, () => this.around(next)), btn("", T("Look around myself", "मैं स्वयं देखूँगा"), null, () => this.endTour())); s.append(a); k.append(s, x); k.classList.add("on"); e.endVisit(); e._flyToGalaxy(t.d, true); return;
    }
    const id = t.ids[i], o = this.graph.get(id), pic = h("div", "tv-pic"); this.picture(o, pic); let line = (this.graph.about(o) || "").split(/(?<=[.;।])\s/)[0]; if (line.length > 190) line = line.slice(0, 187).replace(/\s\S*$/, "") + "…";
    const s = h("div", "tv-say"), a = h("div", "tv-acts"), dots = h("div", "tv-dots"); t.ids.forEach((_, j) => dots.append(h("i", j === i ? "on" : j < i ? "past" : ""))); { const t3 = h("h3", null, this.nameOf(id)), c3 = this.kin?.color(id); if (c3) t3.style.color = c3; s.append(t3, h("p", null, line)); }
    t.btn = btn("tv-play", "", "", () => this.hold()); a.append(btn("tv-n", "‹", T("Back one", "पिछला"), () => this.stop(i - 1, true)), t.btn, btn("tv-n", "›", T("Next", "अगला"), () => this.stop(i + 1, true)), btn("go", T("Open", "खोलें"), null, () => { this.endTour(); this.onMeet(id); }), dots); s.append(a); k.append(pic, s, x); k.classList.add("on");
    k.querySelector(".tv-n").disabled = !i; e.visit(id); this._said = `${this.nameOf(id)}. ${line}`; t.ms = clamp(4200 + line.length * 42, 6000, 12000); this._run();
  }
  _run() { // each stop lasts as long as it takes to read, or to hear
    const t = this.tour, turn = t.turn; t.btn.textContent = t.play ? "❚❚" : "▶"; t.btn.setAttribute("aria-label", t.play ? this.t("Pause", "रोकें") : this.t("Play", "चलाएँ")); this.talk.style.setProperty("--ms", t.ms + "ms"); this.talk.classList.remove("run"); void this.talk.offsetWidth; this.talk.classList.toggle("run", t.play); clearTimeout(t.timer); if (!t.play) return;
    Promise.all([new Promise((ok) => (t.timer = setTimeout(ok, t.ms))), this.voice?.speak(this._said)]).then(() => this.tour === t && t.turn === turn && t.play && this.stop(t.i + 1));
  }
  hold() { const t = this.tour; if (!t || t.i >= t.ids.length) return; t.play = !t.play; t.turn++; if (!t.play) this.voice?.cancel?.(); this._run(); }
  endTour() { const t = this.tour; if (!t) return; clearTimeout(t.timer); this.tour = null; this.voice?.cancel?.(); this.talk.classList.remove("on"); this.engine.endVisit(); }

  met(dom) { return this.folk.get(dom).filter((id) => this.journey.isDiscovered(id)).length; }

  tick() {
    if (this.tour) { const b = document.body.classList, e = this.engine; if (b.contains("gal-open") || b.contains("chron-open") || b.contains("story-on") || e.mode !== "cosmos" || e.root || e.selected || e.lens || document.querySelector(".yr.open, .atlas.open")) this.endTour(); else if (this.tour.play && (e._hand || e._wheel)) this.hold(); } // a hand on the sky pauses it
    const e = this.engine, on = this.ready() && !this.tour, root = e.root && this.graph.get(e.root), dom = root ? e._domain(root) : e.nearUniverse(); this.dom = dom;
    const state = root ? "in" : dom ? "at" : e.adrift() ? "lost" : "far", key = [on, state, dom, e.script, dom && this.journey.count(), this.last].join(); this.state = state;
    this.bar.style.setProperty("--mid", Math.round(e._freeSky().dx) + "px");
    if (key !== this.key) {
      this.key = key; const T = this.t.bind(this), b = this.bar; b.classList.toggle("on", on); b.dataset.at = state; this.name.replaceChildren(); this.name.style.setProperty("--c", this.colors[dom] || "#e8c07d");
      const put = (main, sub) => { this.name.append(h("i"), h("b", null, main)); if (sub) this.name.append(h("span", null, sub)); };
      if (state === "lost") put(T("Back to the universes", "ब्रह्मांडों पर लौटें")); else if (state === "far") put(T("All eleven universes", "सभी ग्यारह ब्रह्मांड"));
      else if (state === "in") put(T(`Back to ${e._uni(dom)}`, `${e._uni(dom)} पर लौटें`)); else put(e._uni(dom), T(`${this.met(dom)} of ${this.folk.get(dom).length} met`, `${this.folk.get(dom).length} में से ${this.met(dom)} से मिले`));
      this.name.setAttribute("aria-label", this.name.textContent + (state === "at" ? T(". Open the list of universes", "। सूची खोलें") : "")); this.name.dataset.tip = state === "at" || state === "far" ? T("All the universes (U)", "सभी ब्रह्मांड (U)") : "";
      this.prev.setAttribute("aria-label", T("The universe before", "पिछला ब्रह्मांड")); this.next.setAttribute("aria-label", T("The next universe", "अगला ब्रह्मांड")); this.prev.dataset.tip = "["; this.next.dataset.tip = "]";
      const go = state === "far" && this.last && this.nameOf(this.last); this.meet.textContent = go ? T(`↩ Back to ${go}`, `↩ ${go} पर लौटें`) : T("✧ Meet someone new", "✧ किसी नए से मिलें"); this.show.textContent = T("▶ Show me around", "▶ मुझे घुमाएँ"); this.show.hidden = this.study.hidden = state !== "at"; this.study.textContent = T("❁ Learn", "❁ जानें"); this.study.setAttribute("aria-label", T("Learn who is who here, family by family", "यहाँ कौन कौन है, परिवार के अनुसार जानें")); this.meet.hidden = state === "lost" || (dom && this.met(dom) === this.folk.get(dom).length);
    }
    const posts = on && !this.tour && !e.root && !(e.isPanelOpen && e.isPanelOpen()) && state !== "lost" && e.cam.scale > (e._homeScale || 0.05) * 1.7;
    if (posts !== this.posting) { this.posting = posts; this.edge.classList.toggle("on", posts); if (posts) requestAnimationFrame(this.draw); }
  }
  act() { const e = this.engine; if (this.state === "lost") e.home(); else if (this.state === "in") e.travelTo(this.dom); else this.openList(); }
  step(d) { const n = this.list.length, i = this.list.indexOf(this.to && performance.now() - this.toAt < 3000 ? this.to : this.dom); this.go(this.list[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n]); } // quick presses add up
  go(dom) { this.to = dom; this.toAt = performance.now(); this.engine.cancelTour(); this.engine.travelTo(dom); }
  // the best known of those you have not met yet, with a little chance in it
  someone() {
    const e = this.engine, ids = (this.dom ? this.folk.get(this.dom) : [...this.folk.values()].flat()).filter((id) => !this.journey.isDiscovered(id) && id !== e.root); if (!ids.length) return;
    const rank = (id) => this.graph.neighbors(id).length; ids.sort((a, b) => rank(b) - rank(a)); this.onMeet(ids[Math.floor(Math.random() * Math.min(8, ids.length))]);
  }

  // ---- signposts ----
  draw() {
    if (!this.posting) return; requestAnimationFrame(this.draw);
    const e = this.engine, s = e.cam.scale, W = e.canvas.clientWidth, H = e.canvas.clientHeight, ph = W <= 760, i = (this.ins = this.insAt && performance.now() - this.insAt < 400 ? this.ins : ((this.insAt = performance.now()), e.insetsFn()));
    const l = ph ? 10 : 196, r = W - (ph ? 10 : (i.right || 0) + 14), t = (i.top || 0) + (ph ? 54 : 14), b = H - (i.bottom || 0) - (ph ? 12 : 16), cx = (l + r) / 2, cy = (t + b) / 2, want = [], now = performance.now();
    for (const d of this.list) { const c = e.islandCenter.get(d), x = (c.x - e.cam.x) * s + W / 2, y = (c.y - e.cam.y) * s + H / 2, R = (e.islandMaxR.get(d) || 200) * s * 0.9; if (d === this.dom || (x + R > l && x - R < r && y + R > t && y - R < b)) continue; want.push([Math.hypot(x - cx, y - cy), d, x - cx, y - cy]); }
    want.sort((a, b2) => a[0] - b2[0]); const keep = new Set(), taken = [];
    for (const [, d, dx, dy] of want) {
      if (keep.size >= (ph ? 3 : 5)) break; let p = this.posts.get(d); if (!p) this.posts.set(d, (p = this._post(d))); if (p.script !== e.script) { p.script = e.script; p.label.textContent = e._uni(d); p.w = 0; } p.w ||= p.el.offsetWidth; p.h ||= p.el.offsetHeight;
      const hw = (r - l - p.w) / 2, hh = (b - t - p.h) / 2, k = Math.min(hw / Math.abs(dx || 1e-6), hh / Math.abs(dy || 1e-6)), x = cx + dx * k - p.w / 2, y = cy + dy * k - p.h / 2, B = [x, y, x + p.w, y + p.h];
      if (!ph && B[3] > b - 66 && Math.abs(x + p.w / 2 - cx) < 250) B[1] -= 66, B[3] -= 66; // above the bar
      for (const q of e._titleBoxes || []) if (B[0] < q.r + 4 && B[2] > q.l - 4 && B[1] < q.b + 4 && B[3] > q.t - 4) { const up = q.t - 6 - p.h; B[1] = up < t - (ph ? 40 : 0) ? q.b + 6 : up; B[3] = B[1] + p.h; } // never on a universe's own name
      if (taken.some((q) => B[0] < q[2] + 6 && B[2] > q[0] - 6 && B[1] < q[3] + 4 && B[3] > q[1] - 4)) continue;
      taken.push(B); keep.add(d); p.el.style.transform = `translate(${B[0].toFixed(1)}px, ${B[1].toFixed(1)}px)`; p.arrow.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(2)}rad)`; p.seen = now;
    }
    for (const [d, p] of this.posts) { const on = keep.has(d); if (p.on !== on) { p.on = on; p.el.classList.toggle("on", on); } }
  }
  _post(d) { const el = h("button", "tv-post"), arrow = h("i", null, "➤"), label = h("span", null, this.engine._uni(d)); el.style.setProperty("--c", this.colors[d]); el.append(arrow, label); el.onclick = () => this.go(d); this.edge.append(el); return { el, arrow, label, script: this.engine.script }; }

  // ---- the list ----
  openList() {
    if (this.sheet) return; const T = this.t.bind(this), e = this.engine, root = (this.sheet = h("div", "tv-sheet")); this.back = document.activeElement; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", T("All the universes", "सभी ब्रह्मांड"));
    const box = h("div", "tv-box"), top = h("div", "tv-top"), x = h("button", "gal-x", "✕"), grid = h("div", "tv-grid"); x.setAttribute("aria-label", T("Close", "बंद करें")); x.onclick = () => this.closeList(); top.append(h("h2", null, T("Where to?", "कहाँ चलें?")), x);
    for (const d of this.list) {
      const n = this.folk.get(d).length, m = this.met(d), b = h("button", "tv-card" + (d === this.dom ? " here" : "")); b.style.setProperty("--c", this.colors[d]); b.style.setProperty("--p", m / n); b.append(h("i"), h("b", null, e._uni(d)), h("span", null, T(...ABOUT[d])), h("em", null, d === this.dom ? T(`You are here · ${m} of ${n} met`, `आप यहाँ हैं · ${n} में से ${m}`) : T(`${m} of ${n} met`, `${n} में से ${m} से मिले`)));
      b.onclick = () => { this.closeList(); this.go(d); }; grid.append(b);
    }
    const home = h("button", "tv-card tv-all"); home.style.setProperty("--c", "#e8c07d"); home.append(h("i"), h("b", null, T("See them all together", "सब एक साथ देखें")), h("span", null, T("Step back to the whole sky", "पूरे आकाश पर लौटें"))); home.onclick = () => { this.closeList(); e.home(); }; grid.append(home);
    box.append(top, grid); root.append(box); root.onclick = (ev) => ev.target === root && this.closeList(); document.body.append(root); requestAnimationFrame(() => root.classList.add("on")); (grid.querySelector(".here") || grid.firstChild).focus({ preventScroll: true });
    root.addEventListener("keydown", (ev) => { if (ev.key !== "Tab") return; const all = [...root.querySelectorAll("button")], a = all[0], z = all.at(-1); if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } });
  }
  closeList() { const s = this.sheet; if (!s) return; this.sheet = null; s.classList.remove("on"); setTimeout(() => s.remove(), 260); this.back?.focus?.({ preventScroll: true }); }
}
