// Lifeline — the cosmos as a history book.
// A dock beneath the map: a scrollable ruler of cited events, era by era. With no one chosen it is the
// history of the whole cosmos; choose a being and it becomes that being's life, from first telling to
// last, each moment showing who else was there. Scroll / drag / ‹ › moves the playhead; the event under
// it lights its whole cast on the map.

import { setThumb } from "./thumb.js";
const GAP = 132;        // px between pins
const ERA_GAP = 70;     // extra px where one era gives way to the next
const ERA_COLOR = {
  creation: "#e8c07d", devasura: "#d46a5a", vedic: "#9fd3a8", solar: "#f0a14a",
  ramayana: "#6fb7e8", lunar: "#b9a8f0", mahabharata: "#e58fb6", kali: "#9aa7b4",
};

function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export class Lifeline {
  constructor(graph, engine, ui, { onOpen, voice } = {}) {
    this.graph = graph; this.engine = engine; this.ui = ui; this.onOpen = onOpen; this.voice = voice;
    this.lives = graph.lives;
    this.person = null;      // null = history of the cosmos
    this.list = [];
    this.cur = -1;
    this.playing = null;
    if (!this.lives || !this.lives.events.length) return;
    this._build();
    this.setPerson(null);
  }

  get ready() { return !!this.root; }

  _build() {
    const root = this.root = h("section", "lifeline");
    root.id = "lifeline";
    root.setAttribute("aria-label", "Timeline");

    // the always-visible strip
    const bar = h("div", "ll-bar");
    this.toggleBtn = h("button", "ll-toggle");
    this.toggleBtn.onclick = () => this.toggle();
    this.title = h("div", "ll-title");
    const ctr = h("div", "ll-ctrl");
    this.prevBtn = h("button", "ll-btn", "‹"); this.prevBtn.title = "Earlier ( [ )"; this.prevBtn.onclick = () => this.step(-1);
    this.playBtn = h("button", "ll-btn ll-play", "▶"); this.playBtn.title = "Play through"; this.playBtn.onclick = () => this.play();
    this.nextBtn = h("button", "ll-btn", "›"); this.nextBtn.title = "Later ( ] )"; this.nextBtn.onclick = () => this.step(1);
    this.allBtn = h("button", "ll-btn ll-all", "All history"); this.allBtn.title = "Back to the history of the whole cosmos";
    this.allBtn.onclick = () => { this.setPerson(null); };
    this.closeBtn = h("button", "ll-btn ll-close", "✕"); this.closeBtn.title = "Close the timeline (Esc)";
    this.closeBtn.setAttribute("aria-label", "Close the timeline");
    this.closeBtn.onclick = () => this.close();
    ctr.append(this.prevBtn, this.playBtn, this.nextBtn, this.allBtn, this.closeBtn);
    bar.append(this.toggleBtn, this.title, ctr);

    // the story card for the moment under the playhead
    this.card = h("div", "ll-card");
    this.card.setAttribute("aria-live", "polite");

    // the ruler
    const track = h("div", "ll-track");
    this.scroller = h("div", "ll-scroll");
    this.ruler = h("div", "ll-ruler");
    this.scroller.appendChild(this.ruler);
    const head = h("div", "ll-head");
    track.append(this.scroller, head);

    const body = h("div", "ll-body");
    body.append(this.card, track);
    root.append(bar, body);
    document.body.appendChild(root);

    // scroll → playhead
    let raf = 0;
    this.scroller.addEventListener("scroll", () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => this._fromScroll());
    }, { passive: true });
    // vertical wheel scrolls the ruler sideways
    this.scroller.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { this.scroller.scrollLeft += e.deltaY; e.preventDefault(); }
    }, { passive: false });
    // drag to scrub (mouse); touch scrolls natively
    let drag = null;
    this.scroller.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.target.closest(".ll-pin")) return;
      drag = { x: e.clientX, s: this.scroller.scrollLeft }; this.scroller.classList.add("drag");
    });
    window.addEventListener("pointermove", (e) => { if (drag) this.scroller.scrollLeft = drag.s - (e.clientX - drag.x); });
    window.addEventListener("pointerup", () => { if (drag) { drag = null; this.scroller.classList.remove("drag"); } });
    let rz = 0; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => this._relayout(), 150); });
    // the card opening/closing changes the dock's width on desktop
    new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => this._relayout(), 150); }).observe(this.scroller);

    // keys: [ ] step, T toggles
    // a click on the map (not a drag to pan) folds the timeline away
    for (const cid of ["stage", "stage3d"]) {
      const cv = document.getElementById(cid); if (!cv) continue;
      let down = null;
      cv.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
      cv.addEventListener("pointerup", (e) => {
        if (down && this.isOpen() && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) this.close();
        down = null;
      });
    }
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector(".coach, .share-modal.open")) return;
      if (e.key === "Escape" && this.isOpen()) { this.close(); return; }
      if (e.key === "t" || e.key === "T") { this.toggle(); }
      else if (this.isOpen() && e.key === "[") this.step(-1);
      else if (this.isOpen() && e.key === "]") this.step(1);
    });
  }

  isOpen() { return this.root?.classList.contains("open"); }
  open() {
    if (!this.root) return;
    this.root.classList.add("open"); document.body.classList.add("ll-open");
    this._relayout();
    this._light();
  }
  // the ruler's end padding depends on its visible width — lay it out again once it can be measured
  _relayout() {
    if (!this.isOpen() || !this.list.length) { this._sync(); return; }
    const keep = this.cur;
    this._render();
    this.cur = -1;
    this._centerOn(Math.max(0, keep), false);
    this._set(Math.max(0, keep));
  }
  close() { if (!this.root) return; this.root.classList.remove("open"); document.body.classList.remove("ll-open"); this._stop(); this.engine.setEventLight(null); this._sync(); }
  toggle() { this.isOpen() ? this.close() : this.open(); }

  // follow the being chosen on the map; keep "history" if it has no told moments
  follow(id) {
    if (!this.root) return;
    const n = id && this.graph.get(id);
    if (n && this.lives.of(id).length) this.setPerson(id);
    else this._sync();
  }

  // switch whose life is shown; keep the shared moment centred when hopping between lives
  setPerson(id, keepEventId) {
    this._stop();
    this.person = id && this.lives.of(id).length ? id : null;
    this.list = this.person ? this.lives.of(this.person) : this.lives.events;
    this._render();
    let ix = keepEventId ? this.list.findIndex((e) => e.id === keepEventId) : -1;
    if (ix < 0) ix = this.person ? 0 : this._defaultIx();
    this.cur = -1;
    this._centerOn(ix, false);
    this._set(ix);
  }

  relang() { if (this.root) this.setPerson(this.person, this.list[this.cur]?.id); }
  _defaultIx() { const i = this.list.findIndex((e) => e.era === "ramayana"); return i < 0 ? 0 : i; }

  _render() {
    const r = this.ruler; r.innerHTML = "";
    this.pins = [];
    const pad = () => Math.max(160, (this.scroller.clientWidth || 800) / 2);
    let x = 0, lastEra = null, band = null;
    const bands = [];
    this.list.forEach((ev, i) => {
      if (ev.era !== lastEra) {
        if (lastEra) x += ERA_GAP;
        const era = this.lives.eras.find((e) => e.id === ev.era);
        band = { era, x0: x, x1: x };
        bands.push(band);
        lastEra = ev.era;
      }
      band.x1 = x;
      this.pins.push({ ev, x });
      x += GAP;
    });
    const width = x - GAP;
    this._pad = pad();
    r.style.width = (width + this._pad * 2) + "px";

    // era bands with yuga captions
    for (const b of bands) {
      const el = h("div", "ll-era");
      el.style.left = (this._pad + b.x0 - 40) + "px";
      el.style.width = (b.x1 - b.x0 + 80) + "px";
      el.style.setProperty("--era", ERA_COLOR[b.era.id] || "#e8c07d");
      const yg = b.era.yuga && this.graph.get(b.era.yuga);
      el.appendChild(h("span", "ll-era-name", b.era.name));
      if (yg) el.appendChild(h("span", "ll-era-yuga", yg.name));
      el.title = b.era.blurb || "";
      r.appendChild(el);
    }
    // the axis line
    const axis = h("div", "ll-axis"); axis.style.left = this._pad + "px"; axis.style.width = width + "px"; r.appendChild(axis);

    // pins
    this.pins.forEach((p, i) => {
      const ev = p.ev;
      const pin = h("button", "ll-pin" + (i % 2 ? " lo" : "") + (ev.derived ? " derived" : "") + (ev.tag === "folk" ? " folk" : ""));
      pin.style.left = (this._pad + p.x) + "px";
      pin.style.setProperty("--era", ERA_COLOR[ev.era] || "#e8c07d");
      pin.appendChild(h("span", "ll-dot"));
      const lab = h("span", "ll-lab", ev.title);
      pin.appendChild(lab);
      // faces of whoever else was there
      const others = ev.who.filter((w) => w !== this.person).slice(0, this.person ? 3 : 0);
      if (others.length) {
        const faces = h("span", "ll-faces");
        for (const o of others) faces.appendChild(this._face(o, 18));
        const more = ev.who.length - (this.person ? 1 : 0) - others.length;
        if (more > 0) faces.appendChild(h("span", "ll-more", "+" + more));
        pin.appendChild(faces);
      }
      pin.setAttribute("aria-label", `${ev.title} — ${this._eraName(ev.era)}`);
      pin.onclick = () => { this._stop(); this._centerOn(i, true); this._set(i); };
      r.appendChild(pin);
      p.el = pin;
    });
    // "the telling ends" cap for a life
    if (this.person && this.pins.length) {
      const end = h("div", "ll-end", "✦ the telling ends");
      end.style.left = (this._pad + width + 56) + "px";
      r.appendChild(end);
      const start = h("div", "ll-end ll-start", "first told ✦");
      start.style.left = (this._pad - 120) + "px";
      r.appendChild(start);
    }
    this._sync();
  }

  _face(id, size) {
    const n = this.graph.get(id);
    const f = h("span", "ll-face");
    f.style.width = f.style.height = size + "px";
    f.title = n?.name || id;
    if (n?.media?.image) {
      const im = document.createElement("img"); im.alt = ""; im.loading = "lazy"; setThumb(im, n.media.image);
      f.appendChild(im);
    } else {
      f.textContent = (n?.name || "?").replace(/^[^A-Za-zĀ-ž]*/, "").charAt(0);
      f.style.background = this.engine.domainColor ? this.engine.domainColor(id) : "#e8c07d";
    }
    return f;
  }

  _eraName(id) { return this.lives.eras.find((e) => e.id === id)?.name || id; }

  _centerOn(i, smooth) {
    if (!this.pins || i < 0 || i >= this.pins.length) return;
    const target = this._pad + this.pins[i].x - this.scroller.clientWidth / 2;
    this._scrolling = true;
    this.scroller.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
    clearTimeout(this._sh); this._sh = setTimeout(() => { this._scrolling = false; }, smooth ? 600 : 50);
  }

  _fromScroll() {
    if (!this.pins?.length) return;
    const mid = this.scroller.scrollLeft + this.scroller.clientWidth / 2 - this._pad;
    let best = 0, bd = Infinity;
    this.pins.forEach((p, i) => { const d = Math.abs(p.x - mid); if (d < bd) { bd = d; best = i; } });
    if (best !== this.cur) this._set(best);
  }

  step(d) {
    const i = Math.max(0, Math.min(this.list.length - 1, this.cur + d));
    if (i === this.cur) return;
    this._centerOn(i, true); this._set(i);
  }

  // ▶ walks through the life: each moment is framed on the map and — when Narrate is on — read aloud,
  // moving on when the voice finishes (or after a pause when silent)
  play() {
    if (this.playing) { this._stop(); return; }
    if (!this.isOpen()) this.open();
    if (this.cur >= this.list.length - 1) { this._centerOn(0, true); this._set(0); }
    this.playBtn.textContent = "❚❚"; this.playBtn.title = "Pause";
    const token = this.playing = {};
    const beat = () => {
      if (this.playing !== token) return;
      this._frameCurrent();
      const ev = this.list[this.cur];
      const v = this.voice;
      const next = () => {
        if (this.playing !== token) return;
        if (this.cur >= this.list.length - 1) { this._stop(); return; }
        const before = this.list[this.cur];
        this.step(1);
        const after = this.list[this.cur];
        if (before && after) { // a comet hands the story from one moment's protagonist to the next
          const a0 = before.who.find((w) => w !== this.person) || before.who[0];
          const b0 = after.who.find((w) => w !== this.person) || after.who[0];
          this.engine.comet(a0, b0);
        }
        this._beat = setTimeout(beat, 900);
      };
      if (v && v.enabled && v.supported) v.speak(`${ev.title}. ${ev.summary || ""}`, { onEnd: () => { this._beat = setTimeout(next, 600); } });
      else this._beat = setTimeout(next, 4200);
    };
    beat();
  }
  _stop() {
    if (this.playing) { this.playing = null; clearTimeout(this._beat); if (this.voice?.enabled) this.voice.cancel(); }
    if (this.playBtn) { this.playBtn.textContent = "▶"; this.playBtn.title = "Play through" + (this.voice?.enabled ? " — narrated" : " (turn on Narrate to hear it read)"); }
  }

  _frameCurrent() { const ev = this.list[this.cur]; if (ev) this.engine.frame(ev.who); }

  _set(i) {
    if (i < 0 || i >= this.list.length) return;
    this.cur = i;
    this.pins?.forEach((p, k) => p.el.classList.toggle("on", k === i));
    this._card(this.list[i]);
    this._light();
    this._sync();
  }

  _light() {
    const ev = this.list[this.cur];
    if (!ev || !this.isOpen()) return;
    this.engine.setEventLight(ev.who, this.person && ev.who.includes(this.person) ? this.person : ev.who[0], ev.title);
  }

  _card(ev) {
    const c = this.card; c.innerHTML = "";
    c.style.setProperty("--era", ERA_COLOR[ev.era] || "#e8c07d");
    const meta = h("div", "ll-meta");
    const era = this.lives.eras.find((e) => e.id === ev.era);
    const yg = era?.yuga && this.graph.get(era.yuga);
    meta.appendChild(h("span", "ll-era-chip", era?.name || ev.era));
    if (yg) meta.appendChild(h("span", null, yg.name));
    const pl = ev.place && this.graph.get(ev.place);
    if (pl) { const b = h("button", "ll-link", "◉ " + pl.name); b.onclick = () => this._open(pl.id); meta.appendChild(b); }
    if (this.person) meta.appendChild(h("span", "ll-count", `${this.cur + 1} / ${this.list.length}`));
    if (ev.derived) meta.appendChild(h("span", "ll-derived", "from the story"));
    if (ev.tag === "folk") meta.appendChild(h("span", "ll-derived", "folk telling"));
    c.appendChild(meta);
    c.appendChild(h("h3", "ll-h", ev.title));
    if (ev.summary) c.appendChild(h("p", "ll-sum", ev.summary));

    // who was there — the interactions
    const cast = h("div", "ll-cast");
    const others = ev.who.filter((w) => w !== this.person);
    if (others.length) {
      cast.appendChild(h("span", "ll-k", this.person ? "With" : "Who"));
      for (const w of ev.who) {
        const n = this.graph.get(w); if (!n) continue;
        const me = w === this.person;
        const b = h("button", "ll-who" + (me ? " me" : ""));
        b.appendChild(this._face(w, 20));
        b.appendChild(h("span", null, n.name));
        const count = this.lives.of(w).length;
        b.title = me ? "This life" : `${n.name} — open, and follow their own life (${count} moments) from this meeting`;
        b.onclick = () => { if (!me) { this.setPerson(w, ev.id); this._open(w); } };
        cast.appendChild(b);
      }
    }
    c.appendChild(cast);

    const foot = h("div", "ll-foot");
    if (ev.sources?.length) {
      const cites = this.ui._citeRow ? this.ui._citeRow(ev.sources.slice(0, 4), ev.verify) : h("span", null, ev.sources.join(" · "));
      cites.classList.add("ll-cites");
      foot.appendChild(cites);
    }
    const acts = h("div", "ll-acts");
    const see = h("button", "ll-act", "◎ See them on the map");
    see.onclick = () => this._frameCurrent();
    acts.appendChild(see);
    if (ev.story) { const st = h("button", "ll-act", "✦ The full story"); st.onclick = () => this._open(ev.story); acts.appendChild(st); }
    const sh = h("button", "ll-act", "🔗 Share");
    sh.title = "Copy a link that opens the timeline at this moment";
    sh.onclick = () => shareLink(`#/m/${encodeURIComponent(ev.id)}${this.person ? "/" + encodeURIComponent(this.person) : ""}`, sh, `${ev.title} — Ānanta`);
    acts.appendChild(sh);
    foot.appendChild(acts);
    c.appendChild(foot);
  }

  _open(id) { if (this.onOpen) this.onOpen(id); }

  _sync() {
    if (!this.root) return;
    const open = this.isOpen();
    const p = this.person && this.graph.get(this.person);
    const sel = this.engine.selected && this.graph.get(this.engine.selected);
    const selCount = sel ? this.lives.of(sel.id).length : 0;
    this.toggleBtn.innerHTML = open ? `<span class="ll-ico">⏳</span><span>Timeline ▾</span>` : `<span class="ll-ico">⏳</span><span>Timeline ▴</span>`;
    this.toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    let t;
    if (p) {
      const meets = new Set(); this.list.forEach((e) => e.who.forEach((w) => w !== p.id && meets.add(w)));
      t = `<b>Life of ${p.name}</b><span>${this.list.length} moments · meets ${meets.size} being${meets.size === 1 ? "" : "s"}</span>`;
    } else if (!open && sel && selCount) {
      t = `<b>${sel.name}</b><span>${selCount} moments in the texts — open the timeline</span>`;
    } else {
      t = `<b>History of the cosmos</b><span>${this.lives.events.length} cited moments · ${this.lives.eras.length} ages</span>`;
    }
    this.title.innerHTML = t;
    this.title.onclick = () => { if (!open) { if (!p && sel && selCount) this.setPerson(sel.id); this.open(); } };
    this.allBtn.style.display = p ? "" : "none";
  }
}

// copy (or natively share) a deep link into the cosmos
export function shareLink(frag, btn, title) {
  const url = location.origin + location.pathname + frag;
  const done = () => { if (!btn) return; const o = btn.textContent; btn.textContent = "Link copied ✓"; setTimeout(() => (btn.textContent = o), 1600); };
  if (navigator.share && matchMedia("(max-width: 760px)").matches) { navigator.share({ title, url }).catch(() => {}); return; }
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(done, () => prompt("Copy this link:", url));
  else prompt("Copy this link:", url);
}
