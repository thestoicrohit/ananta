// =====================================================================================
// The Gallery — Citraśālā. Every cited artwork in the cosmos on one wall: paintings, sculpture,
// manuscripts, temples, stars. Filter by kind, search by name; tap a picture to see it whole,
// with its credit and the story of who it shows, then step through with ← →, or open the being.
// Only real, credited art appears here (data/media.json); procedural emblems are not shown.
// =====================================================================================

import { thumbSrc, thumbFallback } from "./thumb.js";
const KINDS = [
  ["all", "All"], ["deity", "Deities"], ["avatar", "Avatāras"], ["character", "Epic beings"], ["figure", "Sages & saints"],
  ["scene", "Epic scenes"], ["story", "Stories"], ["text", "Texts"], ["place", "Places & stars"], ["other", "Worlds & ages"],
];
const kindOf = (t) => (["deity", "avatar", "character", "figure", "story", "scene", "text", "place"].includes(t) ? t : "other");
const fold = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

export class Gallery {
  constructor(graph, ui, { onOpenBeing, setHash, onClose } = {}) {
    this.graph = graph; this.ui = ui; this.onOpenBeing = onOpenBeing; this.setHash = setHash; this.onClose = onClose;
    this.items = graph.all().filter((n) => n.media?.image && !n.media.related && (n.media.artist || n.media.license || n.media.source))
      .sort((a, b) => (graph.neighbors(b.id).length - graph.neighbors(a.id).length) || a.name.localeCompare(b.name));
    this.kind = "all"; this.q = ""; this.cur = -1;
    this._onKey = (e) => this._key(e);
  }
  get ready() { return this.items.length > 0; }
  // the paintings of the great stories join the wall once their book is loaded; the names follow the language
  _addScenes(list) {
    this.items.push(...list.map((s) => ({ id: `scene-${s.epic}-${s.id}`, type: "scene", scene: s, get name() { return s.told().title; }, media: s.img })));
    if (!this.root) return; this._chips(); this._fill();
  }
  relang() { if (!this.root || !this.items.some((n) => n.scene)) return; const at = this.isOpen() ? this.cur : -1; this._fill(); this._hi = this.graph.hindi; if (at >= 0) this._openLb(at); }
  isOpen() { return !!this.root?.classList.contains("open"); }

  _build() {
    const root = this.root = h("div", "gal");
    root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "The Gallery");
    const head = h("header", "gal-head");
    const title = h("div", "gal-titles");
    title.append(h("div", "gal-kicker", "Ānanta · Citraśālā"), h("h2", "gal-title", "The Gallery"));
    this.countEl = h("div", "gal-count");
    title.appendChild(this.countEl);
    const search = this.searchEl = h("input", "gal-search");
    search.type = "search"; search.placeholder = "Find a picture — Kṛṣṇa, Kailāsa, Gītā…"; search.setAttribute("aria-label", "Search the gallery");
    search.addEventListener("input", () => { this.q = fold(search.value.trim()); this._fill(); });
    const x = h("button", "gal-x", "✕"); x.setAttribute("aria-label", "Close the gallery (Esc)"); x.onclick = () => this.close();
    head.append(title, search, x);
    this.chipsEl = h("div", "gal-chips"); this._chips(); const chips = this.chipsEl;
    this.wall = h("div", "gal-wall");
    this.grid = h("div", "gal-grid");
    this.wall.appendChild(this.grid);
    root.append(head, chips, this.wall);

    // the lightbox: one picture, whole
    const lb = this.lb = h("div", "gal-lb");
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("gal-lb-stage")) this._closeLb(); });
    this.lbStage = h("div", "gal-lb-stage");
    this.lbImg = h("img", "gal-lb-img"); this.lbImg.alt = "";
    this.lbStage.appendChild(this.lbImg);
    const prev = h("button", "gal-nav gal-prev", "‹"); prev.setAttribute("aria-label", "Previous picture"); prev.onclick = (e) => { e.stopPropagation(); this._step(-1); };
    const next = h("button", "gal-nav gal-next", "›"); next.setAttribute("aria-label", "Next picture"); next.onclick = (e) => { e.stopPropagation(); this._step(1); };
    this.lbInfo = h("div", "gal-lb-info");
    const lx = h("button", "gal-x gal-lb-x", "✕"); lx.setAttribute("aria-label", "Back to the wall"); lx.onclick = () => this._closeLb();
    lb.append(this.lbStage, prev, next, this.lbInfo, lx);
    root.appendChild(lb);
    // swipe in the lightbox
    let sx = null;
    lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) this._step(dx < 0 ? 1 : -1); sx = null; });

    document.body.appendChild(root);
    this._fill();
  }

  _chips() {
    const chips = this.chipsEl; chips.replaceChildren();
    for (const [k, label] of KINDS) {
      const n = k === "all" ? this.items.length : this.items.filter((it) => kindOf(it.type) === k).length;
      if (!n) continue;
      const b = h("button", "gal-chip" + (k === this.kind ? " on" : ""));
      b.innerHTML = `${label} <em>${n}</em>`;
      b.onclick = () => { this.kind = k; for (const c of chips.children) c.classList.toggle("on", c === b); this._fill(); this.wall.scrollTop = 0; };
      chips.appendChild(b);
    }
  }
  _list() {
    return this.items.filter((n) => (this.kind === "all" || kindOf(n.type) === this.kind)
      && (!this.q || fold(n.name).includes(this.q) || (n.aliases || []).some((a) => fold(a).includes(this.q)) || fold(n.media.file || n.media.artist).includes(this.q)));
  }
  _fill() {
    const list = this.list = this._list();
    this.grid.replaceChildren();
    this.countEl.textContent = `${list.length} of ${this.items.length} cited artworks`;
    if (!list.length) { this.grid.appendChild(h("p", "gal-empty", "No picture by that name — try another spelling.")); return; }
    const io = this._io || (this._io = new IntersectionObserver((ents) => {
      for (const en of ents) if (en.isIntersecting) { const im = en.target; im.src = im.dataset.src; im.classList.add("in"); this._io.unobserve(im); }
    }, { root: this.wall, rootMargin: "400px 0px" }));
    list.forEach((n, i) => {
      const b = h("button", "gal-tile");
      b.setAttribute("aria-label", n.name);
      const im = h("img"); im.alt = ""; im.decoding = "async"; im.dataset.src = thumbSrc(n.media.image); thumbFallback(im, n.media.image);
      im.onload = () => b.classList.add("loaded");
      b.append(im, h("span", "gal-name", n.name));
      b.onclick = () => this._openLb(i);
      this.grid.appendChild(b);
      io.observe(im);
    });
  }

  _openLb(i) {
    this.cur = i;
    const n = this.list[i]; if (!n) return;
    this.lbImg.classList.remove("in");
    this.lbImg.onload = () => this.lbImg.classList.add("in");
    this.lbImg.src = "../" + n.media.image; this.lbImg.alt = n.name;
    this.lbStage.style.setProperty("--pic", `url("${new URL("../" + n.media.image, location.href).href}")`); // absolute: a relative url() in a custom property resolves against the stylesheet
    const info = this.lbInfo; info.replaceChildren();
    const kindLabel = { deity: "Deity", avatar: "Avatāra", character: "Being of the epics", figure: "Sage or saint", story: "Story", scene: "Scene of a great story", text: "Text", place: "Place", loka: "World", yuga: "Age" }[n.type] || n.type;
    info.append(h("div", "gal-lb-kicker", `${kindLabel} · ${i + 1} of ${this.list.length}`), h("h3", "gal-lb-name", n.name));
    if (n.epithets?.length) info.appendChild(h("div", "gal-lb-epi", this.graph.epi(n).slice(0, 2).join(" · ")));
    info.appendChild(h("p", "gal-lb-desc", n.scene ? n.scene.told().text : this.graph.about(n)));
    const art = h("div", "gal-lb-art", n.media.file ? n.media.file.replace(/\.(jpe?g|png|tiff?|gif|svg)$/i, "") : "");
    info.appendChild(art);
    const cr = this.ui._artCredit?.(n.media); if (cr) { cr.classList.add("gal-lb-credit"); info.appendChild(cr); }
    const acts = h("div", "gal-lb-acts");
    const open = h("button", "gal-cta", `Open ${n.name}`); open.onclick = () => { this.close(); if (n.scene) n.scene.open(); else this.onOpenBeing?.(n.id); }; if (n.scene) open.textContent = "Open this scene";
    acts.appendChild(open);
    info.appendChild(acts);
    this.lb.classList.add("open");
    this.setHash?.("gallery/" + n.id);
    // keep the tile in view behind the lightbox
    this.grid.children[i]?.scrollIntoView({ block: "nearest" });
  }
  _closeLb() { this.lb.classList.remove("open"); this.cur = -1; this.setHash?.("gallery"); }
  _step(d) { if (this.cur < 0 || !this.list.length) return; this._openLb((this.cur + d + this.list.length) % this.list.length); }

  open(id) {
    if (!this.ready) return;
    if (this.scenesFn) { const get = this.scenesFn; this.scenesFn = null; get().then((l) => { this._addScenes(l); if (id && /^scene-/.test(id) && this.isOpen()) this.open(id); }).catch(() => {}); }
    if (!this.root) this._build(); else if (this._hi !== this.graph.hindi && this.items.some((n) => n.scene)) this._fill(); this._hi = this.graph.hindi;
    this.ui.hide?.();
    document.body.classList.add("gal-open");
    this.root.classList.add("open");
    window.addEventListener("keydown", this._onKey, true);
    if (id) {
      if (!this.list.some((n) => n.id === id)) { this.kind = "all"; this.q = ""; this.searchEl.value = ""; for (const c of this.chipsEl.children) c.classList.toggle("on", c === this.chipsEl.firstChild); this._fill(); }
      const i = this.list.findIndex((n) => n.id === id);
      if (i >= 0) { this._openLb(i); return; }
    }
    if (this.cur < 0) this.setHash?.("gallery");
  }
  close() {
    if (!this.isOpen()) return;
    this.root.classList.remove("open"); this.lb.classList.remove("open"); this.cur = -1;
    document.body.classList.remove("gal-open");
    window.removeEventListener("keydown", this._onKey, true);
    this.onClose?.();
  }
  _key(e) {
    if (!this.isOpen()) return;
    const inSearch = e.target === this.searchEl;
    const take = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.key === "Escape") { take(); if (this.cur >= 0) this._closeLb(); else if (inSearch && this.searchEl.value) { this.searchEl.value = ""; this.q = ""; this._fill(); } else this.close(); return; }
    if (inSearch) { e.stopImmediatePropagation(); return; }   // typing in the gallery's own search must not trigger site shortcuts
    if (this.cur >= 0 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { take(); this._step(e.key === "ArrowRight" ? 1 : -1); return; }
    if (e.key === "/") { take(); this.searchEl.focus(); return; }
    e.stopImmediatePropagation(); // the wall is modal: the map's keys rest while it is open
  }
}
