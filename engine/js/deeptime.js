// deeptime.js — the deep-time engine. A scrubbable ribbon of cosmic time: the four
// yugas drawn to scale (the 4:3:2:1 Mahāyuga), a draggable + playable playhead, a live
// readout of the age (its duration, dharma on N legs, the avatāras that descend then),
// and the avatāras placed at their epoch. Scrubbing drives the cosmos view via onEpoch;
// clicking a descent flies to it via onPick.

import { devaName } from "./translit.js";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fmt = (n) => n.toLocaleString("en-US");

export class DeepTime {
  constructor(graph, handlers = {}) {
    this.graph = graph;
    this.handlers = handlers; // { onEpoch(id), onPick(id), onClose() }
    this.root = document.getElementById("deeptime");

    this.yugas = graph.all().filter((n) => n.type === "yuga" && n.meta?.order)
      .sort((a, b) => (a.meta?.order || 0) - (b.meta?.order || 0));
    let acc = 0;
    this.segs = this.yugas.map((y) => {
      const dur = y.meta?.durationYears || 1;
      const seg = { y, start: acc, dur, legs: 5 - (y.meta?.order || 1),
        avatars: graph.all().filter((n) => n.type === "avatar" && n.yuga === y.id),
        figures: graph.all().filter((n) => n.type === "figure" && n.yuga === y.id) };
      acc += dur; return seg;
    });
    this.total = acc || 1;
    this.t = 0;
    this.playing = false;
    this._epochId = null;
    this._build();
  }

  open() {
    this.root.classList.add("open");
    document.body.classList.add("deeptime-on");
    this.setTime(0, true);
  }
  close() {
    this.playing = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    this.root.classList.remove("open");
    document.body.classList.remove("deeptime-on");
    if (this.handlers.onClose) this.handlers.onClose();
  }

  // the panel in the reader's language; called again when the language changes
  relabel() { this._build(); const t = this.t; this._epochId = null; this._quiet = true; this.setTime(t, true); this._quiet = false; }
  _n(n) { return this.graph.hindi ? devaName(n) : n.name; }

  _segAt(t) {
    for (const s of this.segs) if (t < s.start + s.dur) return s;
    return this.segs[this.segs.length - 1];
  }

  setTime(t, force) {
    this.t = clamp(t, 0, this.total);
    const seg = this._segAt(this.t);
    if (force || seg.y.id !== this._epochId) {
      this._epochId = seg.y.id;
      this._renderReadout(seg);
      if (!this._quiet && this.handlers.onEpoch) this.handlers.onEpoch(seg.y.id);
      [...this.track.querySelectorAll(".dt-seg")].forEach((el) =>
        el.classList.toggle("on", el.dataset.id === seg.y.id));
    }
    this._placeHead();
  }

  jumpToSeg(seg) { this.setTime(seg.start + seg.dur * 0.5); }

  _placeHead() {
    const frac = this.t / this.total;
    this.head.style.left = (frac * 100) + "%";
    for (const m of this._markers) {
      const near = Math.abs(m.frac - frac) < 0.015;
      m.el.classList.toggle("lit", near);
    }
  }

  play() {
    if (this.playing) { this.pause(); return; }
    this.playing = true;
    this.playBtn.textContent = "❚❚";
    if (this.t >= this.total - 1) this.t = 0;
    let last = performance.now();
    const tick = (now) => {
      if (!this.playing) return;
      const dt = (now - last) / 1000; last = now;
      // cross the whole of cosmic time in ~26 seconds
      this.setTime(this.t + (this.total / 26) * dt);
      if (this.t >= this.total - 1) { this.pause(); return; }
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }
  pause() { this.playing = false; this.playBtn.textContent = "►"; if (this._raf) cancelAnimationFrame(this._raf); }

  _build() {
    const r = this.root;
    r.innerHTML = "";

    // readout (above the track)
    this.readout = el("div", "dt-readout");
    r.appendChild(this.readout);

    // controls row
    const ctrl = el("div", "dt-ctrl");
    this.playBtn = el("button", "dt-play", "►");
    this.playBtn.onclick = () => this.play();
    ctrl.appendChild(this.playBtn);
    ctrl.appendChild(el("div", "dt-title", this.graph.hindi ? "एक महायुग: 43,20,000 वर्ष" : "Deep Time — one Mahāyuga (4,320,000 years)"));
    const x = el("button", "dt-close", "✕");
    x.onclick = () => this.close();
    ctrl.appendChild(x);
    r.appendChild(ctrl);

    // the track
    this.track = el("div", "dt-track");
    this._markers = [];
    for (const seg of this.segs) {
      const s = el("div", "dt-seg");
      s.dataset.id = seg.y.id;
      s.style.flex = String(seg.dur);
      s.style.setProperty("--legs", String(seg.legs));
      s.appendChild(el("div", "dt-seg-name", this._n(seg.y).split(" ")[0]));
      s.appendChild(el("div", "dt-seg-legs", "◆".repeat(seg.legs) + "◇".repeat(4 - seg.legs)));
      s.onclick = (e) => { e.stopPropagation(); this.jumpToSeg(seg); };
      this.track.appendChild(s);

      // avatar markers along this segment
      seg.avatars.forEach((av, i) => {
        const frac = (seg.start + ((i + 1) / (seg.avatars.length + 1)) * seg.dur) / this.total;
        const m = el("button", "dt-marker");
        m.style.left = (frac * 100) + "%";
        m.title = this._n(av);
        m.appendChild(el("span", "dt-marker-dot"));
        m.appendChild(el("span", "dt-marker-label", this._n(av)));
        m.onclick = (e) => { e.stopPropagation(); this.setTime(frac * this.total); if (this.handlers.onPick) this.handlers.onPick(av.id); };
        this.track.appendChild(m);
        this._markers.push({ el: m, frac });
      });
    }

    // playhead
    this.head = el("div", "dt-head");
    this.track.appendChild(this.head);
    r.appendChild(this.track);

    // drag the playhead anywhere on the track
    const setFromX = (clientX) => {
      const rect = this.track.getBoundingClientRect();
      const frac = clamp((clientX - rect.left) / rect.width, 0, 1);
      this.pause();
      this.setTime(frac * this.total);
    };
    let dragging = false;
    this.track.addEventListener("pointerdown", (e) => { dragging = true; setFromX(e.clientX); });
    this._off?.abort(); this._off = new AbortController(); const once = { signal: this._off.signal }; // a redraw replaces the old listeners
    window.addEventListener("pointermove", (e) => { if (dragging) setFromX(e.clientX); }, once);
    window.addEventListener("pointerup", () => { dragging = false; }, once);
  }

  _renderReadout(seg) {
    const y = seg.y;
    this.readout.innerHTML = "";
    const head = el("div", "dt-r-head");
    head.appendChild(el("span", "dt-r-name", this._n(y)));
    head.appendChild(el("span", "dt-r-legs", this.graph.hindi ? `धर्म ${seg.legs} ${seg.legs === 1 ? "चरण" : "चरणों"} पर` : `dharma on ${seg.legs} ${seg.legs === 1 ? "leg" : "legs"}`));
    this.readout.appendChild(head);

    this.readout.appendChild(el("div", "dt-r-dur", this.graph.hindi ? `${seg.dur.toLocaleString("hi-IN-u-nu-latn")} मानव वर्ष` : `${fmt(seg.dur)} human years`));
    if (y.description) this.readout.appendChild(el("div", "dt-r-desc", this.graph.about(y)));

    if (seg.avatars.length) {
      const row = el("div", "dt-r-row");
      row.appendChild(el("span", "dt-r-label", this.graph.hindi ? "अवतार" : "Descends as"));
      for (const av of seg.avatars) {
        const c = el("button", "dt-chip dt-chip-av", this._n(av));
        c.onclick = () => this.handlers.onPick && this.handlers.onPick(av.id);
        row.appendChild(c);
      }
      this.readout.appendChild(row);
    }
    if (seg.figures.length) {
      const row = el("div", "dt-r-row");
      row.appendChild(el("span", "dt-r-label", this.graph.hindi ? "ऋषि और गुरु" : "Sages & teachers"));
      for (const f of seg.figures.slice(0, 8)) {
        const c = el("button", "dt-chip", this._n(f));
        c.onclick = () => this.handlers.onPick && this.handlers.onPick(f.id);
        row.appendChild(c);
      }
      this.readout.appendChild(row);
    }
  }
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
