// story.js — Cinematic Story Mode. Press play on a myth and the camera glides from node to
// node across the living cosmos while each being's own (cited) description is shown — and read
// aloud if narration is on. Tours come from data/tours.json; any node can also be told as its
// own auto-tour (the node + its most important threads). Turns the atlas into a pilgrimage.

import { toDevanagari } from "./translit.js";

export class Story {
  constructor(graph, engine, ui, voice, handlers = {}) {
    this.graph = graph;
    this.engine = engine;
    this.ui = ui;
    this.voice = voice;
    this.handlers = handlers; // { onOpen(), onClose() }
    this.playing = false;
    this.i = 0;
    this.stations = [];
    this._timer = null;
  }

  // ---------- entry button + chooser ----------
  mountButton(container) {
    const b = document.createElement("button");
    b.className = "story-btn";
    b.title = "Story Mode — watch a myth unfold across the cosmos";
    b.innerHTML = `<span class="sb-ico">✧</span><span class="sb-label">Stories</span>`;
    b.onclick = () => this.openChooser();
    container.appendChild(b);
  }

  openChooser() {
    let m = document.getElementById("story-chooser");
    if (!m) {
      m = document.createElement("div");
      m.id = "story-chooser"; m.className = "story-chooser";
      m.addEventListener("click", (e) => { if (e.target === m) m.classList.remove("open"); });
      document.body.appendChild(m);
    }
    m.innerHTML = "";
    const card = cel("div", "story-ch-card");
    const top = cel("div", "story-ch-top");
    top.appendChild(cel("div", "story-ch-title", "Story Mode"));
    const x = cel("button", "story-ch-x", "✕");
    x.onclick = () => m.classList.remove("open");
    top.appendChild(x);
    card.appendChild(top);
    card.appendChild(cel("div", "story-ch-lead", "Sit back — the camera will carry you through the tale, narrating each being as you arrive. Turn on 🔊 narration to hear it aloud."));

    const list = cel("div", "story-ch-list");
    for (const tour of (this.graph.tours || [])) {
      const it = cel("button", "story-ch-item");
      it.appendChild(cel("span", "story-ch-ico", tour.icon || "✧"));
      const tx = cel("span", "story-ch-tx");
      tx.appendChild(cel("span", "story-ch-name", tour.title));
      tx.appendChild(cel("span", "story-ch-sub", (tour.subtitle || "") + "  ·  " + tour.nodes.length + " scenes"));
      it.appendChild(tx);
      it.onclick = () => { m.classList.remove("open"); this.playTour(tour); };
      list.appendChild(it);
    }
    card.appendChild(list);
    m.appendChild(card);
    m.classList.add("open");
  }

  // ---------- tour sources ----------
  playTour(tour) {
    const stations = tour.nodes.map((id) => this.graph.get(id)).filter(Boolean);
    this._start({ title: tour.title, subtitle: tour.subtitle, icon: tour.icon }, stations);
  }
  // auto-tour for any node: the node, then its strongest threads
  tellNode(id) {
    const n = this.graph.get(id); if (!n) return;
    const nbrs = this.graph.neighbors(id).map((nb) => nb.node).filter(Boolean);
    const seen = new Set([id]); const extra = [];
    for (const nb of nbrs) { if (!seen.has(nb.id)) { seen.add(nb.id); extra.push(nb); } if (extra.length >= 6) break; }
    this._start({ title: "The story of " + n.name, subtitle: "and the threads around it", icon: "✧" }, [n, ...extra]);
  }

  // ---------- player ----------
  _start(meta, stations) {
    if (!stations.length) return;
    this.cancel();
    this.meta = meta; this.stations = stations; this.i = 0; this.playing = true;
    if (this.handlers.onOpen) this.handlers.onOpen();
    this._buildPlayer();
    this._goto(0);
  }

  _buildPlayer() {
    // Esc ends the story, ← → step through it, space pauses — while the player is open and nothing is being typed
    if (!this._keys) {
      this._keys = (e) => {
        const p = document.getElementById("story-player");
        if (!p?.classList.contains("open") || e.target?.closest?.("input, textarea, [contenteditable]")) return;
        if (document.querySelector(".yr.open, .pal.open, .wn, .coach")) return;
        if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); this.cancel(); }
        else if (e.key === "ArrowRight") { e.preventDefault(); e.stopImmediatePropagation(); this._step(1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); e.stopImmediatePropagation(); this._step(-1); }
        else if (e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); this._togglePlay(); }
      };
      window.addEventListener("keydown", this._keys, true);
    }
    let p = document.getElementById("story-player");
    if (!p) { p = document.createElement("div"); p.id = "story-player"; p.className = "story-player"; document.body.appendChild(p); }
    p.innerHTML = `
      <div class="sp-thumb" id="sp-thumb"></div>
      <div class="sp-body">
        <div class="sp-kicker"><span id="sp-tourico">✧</span> <span id="sp-tourtitle"></span> · <span id="sp-count"></span></div>
        <div class="sp-name" id="sp-name"></div>
        <div class="sp-deva" id="sp-deva"></div>
        <div class="sp-text" id="sp-text"></div>
      </div>
      <div class="sp-controls">
        <button class="sp-btn" id="sp-prev" title="Previous">⏮</button>
        <button class="sp-btn sp-play" id="sp-play" title="Play / pause">⏸</button>
        <button class="sp-btn" id="sp-next" title="Next">⏭</button>
        <button class="sp-btn sp-close" id="sp-close" title="Exit Story Mode">✕</button>
      </div>
      <div class="sp-progress" id="sp-progress"></div>`;
    p.classList.add("open");
    p.querySelector("#sp-prev").onclick = () => this._step(-1);
    p.querySelector("#sp-next").onclick = () => this._step(1);
    p.querySelector("#sp-close").onclick = () => this.cancel();
    p.querySelector("#sp-play").onclick = () => this._togglePlay();
    const prog = p.querySelector("#sp-progress");
    this.stations.forEach((_, k) => {
      const d = cel("button", "sp-dot");
      d.onclick = () => this._goto(k);
      prog.appendChild(d);
    });
    p.querySelector("#sp-tourico").textContent = this.meta.icon || "✧";
    p.querySelector("#sp-tourtitle").textContent = this.meta.title || "";
  }

  _goto(k) {
    if (k < 0 || k >= this.stations.length) return;
    clearTimeout(this._timer); this.voice && this.voice.cancel();
    const prev = this.stations[this.i];
    this.i = k;
    const n = this.stations[k];
    this.engine.spotlight(n.id);
    if (prev && prev.id !== n.id && this.engine.comet) this.engine.comet(prev.id, n.id); // a comet carries the story on

    const p = document.getElementById("story-player"); if (!p) return;
    p.querySelector("#sp-count").textContent = (k + 1) + " / " + this.stations.length;
    p.querySelector("#sp-name").textContent = n.name;
    p.querySelector("#sp-deva").textContent = toDevanagari(n.name);
    const text = n.description || (n.epithets && n.epithets.join(" · ")) || "";
    const tEl = p.querySelector("#sp-text");
    tEl.textContent = text; tEl.classList.remove("in"); void tEl.offsetWidth; tEl.classList.add("in");
    // thumb: real art if present, else the generated emblem
    const thumb = p.querySelector("#sp-thumb");
    thumb.innerHTML = "";
    if (n.media && n.media.image) {
      const img = document.createElement("img");
      img.src = "../" + n.media.image; img.alt = n.name;
      img.onerror = () => { thumb.innerHTML = ""; thumb.appendChild(this.ui._emblem(n)); };
      thumb.appendChild(img);
    } else { thumb.appendChild(this.ui._emblem(n)); }
    // progress dots
    p.querySelectorAll(".sp-dot").forEach((d, idx) => d.classList.toggle("on", idx === k));

    if (this.playing) this._scheduleNext(text);
  }

  _scheduleNext(text) {
    const dwell = Math.max(5200, Math.min(13000, 2600 + (text || "").length * 42));
    const after = () => { if (this.playing) { if (this.i < this.stations.length - 1) this._step(1); else this._finish(); } };
    if (this.voice && this.voice.enabled) {
      this.voice.speak(text, { onEnd: () => { this._timer = setTimeout(after, 1100); } });
    } else {
      this._timer = setTimeout(after, dwell);
    }
  }

  _step(d) { const k = this.i + d; if (k >= 0 && k < this.stations.length) this._goto(k); else if (d > 0) this._finish(); }

  _togglePlay() {
    this.playing = !this.playing;
    const btn = document.querySelector("#sp-play");
    if (btn) btn.textContent = this.playing ? "⏸" : "▶";
    if (this.playing) this._goto(this.i);
    else { clearTimeout(this._timer); this.voice && this.voice.cancel(); }
  }

  _finish() {
    this.playing = false;
    const btn = document.querySelector("#sp-play");
    if (btn) btn.textContent = "↻";
    if (btn) btn.title = "Replay";
    if (btn) btn.onclick = () => { this.playing = true; btn.textContent = "⏸"; this._goto(0); };
  }

  cancel() {
    this.playing = false;
    clearTimeout(this._timer); this._timer = null;
    this.voice && this.voice.cancel();
    const p = document.getElementById("story-player"); if (p) p.classList.remove("open");
    if (this.handlers.onClose) this.handlers.onClose();
  }
}

function cel(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
