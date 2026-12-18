// story.js — Cinematic Story Mode. Press play on a myth and the camera glides from node to
// node across the living cosmos while each being's own (cited) description is shown — and read
// aloud if narration is on. Tours come from data/tours.json; any node can also be told as its
// own auto-tour (the node + its most important threads). Turns the atlas into a pilgrimage.

import { devaName } from "./translit.js";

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
      m.id = "story-chooser"; m.className = "story-chooser"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Guided journeys");
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && m.classList.contains("open")) { e.stopImmediatePropagation(); m.classList.remove("open"); } }, true);
      m.addEventListener("click", (e) => { if (e.target === m) m.classList.remove("open"); });
      document.body.appendChild(m);
    }
    m.innerHTML = "";
    const card = cel("div", "story-ch-card");
    const top = cel("div", "story-ch-top");
    top.appendChild(cel("div", "story-ch-title", "Guided journeys"));
    const x = cel("button", "story-ch-x", "✕");
    x.onclick = () => m.classList.remove("open");
    top.appendChild(x);
    card.appendChild(top);
    card.appendChild(cel("div", "story-ch-lead", "Pick a path and sit back: the map carries you from one being to the next, a few minutes each. Turn on 🔊 Narrate to hear it."));

    const list = cel("div", "story-ch-list");
    const tours = this.graph.tours || [], prog = this._progress();
    const item = (tour) => {
      const at = prog[tour.id] || {}, it = cel("button", "story-ch-item" + (at.done ? " done" : ""));
      it.appendChild(cel("span", "story-ch-ico", tour.icon || "✧"));
      const tx = cel("span", "story-ch-tx");
      tx.appendChild(cel("span", "story-ch-name", this.graph.tour(tour, "title")));
      tx.appendChild(cel("span", "story-ch-sub", this.graph.tour(tour, "subtitle")));
      const left = !at.done && at.at > 0 && at.at < tour.nodes.length;
      tx.appendChild(cel("span", "story-ch-meta", `${tour.nodes.length} stops · about ${this._minutes(tour)} min${at.done ? " · ✓ walked" : left ? ` · resume at stop ${at.at + 1}` : ""}`));
      it.appendChild(tx);
      it.onclick = () => { m.classList.remove("open"); this.playTour(tour, left ? at.at : 0); };
      return it;
    };
    const groups = (this.graph.tourGroups || []).map(([k, name]) => [name, tours.filter((t) => t.group === k)]);
    const rest = tours.filter((t) => !(this.graph.tourGroups || []).some(([k]) => k === t.group));
    if (rest.length) groups.push(["More", rest]);
    for (const [name, ts] of groups) if (ts.length) { list.appendChild(cel("h3", "story-ch-group", this.graph.tourGroup(name))); ts.forEach((t) => list.appendChild(item(t))); }
    card.appendChild(list);
    m.appendChild(card);
    m.classList.add("open");
  }

  // ---------- tour sources ----------
  playTour(tour, at = 0) {
    const stations = tour.nodes.map((id) => this.graph.get(id)).filter(Boolean);
    this._start({ id: tour.id, title: this.graph.tour(tour, "title"), subtitle: this.graph.tour(tour, "subtitle"), icon: tour.icon, lines: tour.lines || {} }, stations, at);
  }
  playId(id) { const t = (this.graph.tours || []).find((x) => x.id === id); if (t) this.playTour(t); else this.openChooser(); }
  // how far each journey has been walked — on this device only
  _progress() { try { return JSON.parse(localStorage.getItem("ananta.journeys") || "{}") || {}; } catch { return {}; } }
  _mark(at, done) {
    if (!this.meta?.id) return;
    const p = this._progress(), was = p[this.meta.id] || {}; p[this.meta.id] = { at, done: was.done || done || false };
    try { localStorage.setItem("ananta.journeys", JSON.stringify(p)); } catch {}
  }
  _dwell(text) { return Math.max(5200, Math.min(16000, 2600 + (text || "").length * 42)); }
  _minutes(tour) { return Math.max(1, Math.round(tour.nodes.reduce((a, id) => a + this._dwell((tour.lines?.[id] || "") + (this.graph.get(id)?.description || "")), 0) / 6e4)); }
  // auto-tour for any node: the node, then its strongest threads
  tellNode(id) {
    const n = this.graph.get(id); if (!n) return;
    const nbrs = this.graph.neighbors(id).map((nb) => nb.node).filter(Boolean);
    const seen = new Set([id]); const extra = [];
    for (const nb of nbrs) { if (!seen.has(nb.id)) { seen.add(nb.id); extra.push(nb); } if (extra.length >= 6) break; }
    this._start({ title: "The story of " + n.name, subtitle: "and the threads around it", icon: "✧" }, [n, ...extra]);
  }

  // ---------- player ----------
  _start(meta, stations, at = 0) {
    if (!stations.length) return;
    this.cancel();
    this.meta = meta; this.stations = stations; this.i = 0; this.playing = true;
    if (this.handlers.onOpen) this.handlers.onOpen();
    this._buildPlayer();
    this._goto(Math.min(at, stations.length - 1));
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
        <div class="sp-line" id="sp-line"></div>
        <div class="sp-text" id="sp-text"></div>
        <div class="sp-end" id="sp-end"></div>
      </div>
      <div class="sp-controls">
        <button class="sp-btn" id="sp-prev" title="Previous">⏮</button>
        <button class="sp-btn sp-play" id="sp-play" title="Play / pause">⏸</button>
        <button class="sp-btn" id="sp-next" title="Next">⏭</button>
        <button class="sp-btn" id="sp-share" title="Copy a link to this journey" aria-label="Copy a link to this journey">↗</button>
        <button class="sp-btn sp-close" id="sp-close" title="Exit Story Mode">✕</button>
      </div>
      <div class="sp-progress" id="sp-progress"></div>`;
    p.classList.add("open");
    p.querySelector("#sp-prev").onclick = () => this._step(-1);
    p.querySelector("#sp-next").onclick = () => this._step(1);
    p.querySelector("#sp-close").onclick = () => this.cancel();
    for (const [id, label] of [["#sp-prev", "Previous stop"], ["#sp-play", "Play or pause"], ["#sp-next", "Next stop"], ["#sp-close", "End the journey"]]) p.querySelector(id).setAttribute("aria-label", label);
    const share = p.querySelector("#sp-share"); share.hidden = !this.meta.id;
    share.onclick = async () => {
      const url = location.href.split("#")[0] + "#/journey/" + this.meta.id;
      try { await navigator.clipboard.writeText(url); this.handlers.say?.("Link copied — it opens this journey from the start"); } catch { this.handlers.say?.(url); }
    };
    p.querySelector("#sp-play").onclick = () => this._togglePlay();
    const prog = p.querySelector("#sp-progress");
    this.stations.forEach((_, k) => {
      const d = cel("button", "sp-dot"); d.setAttribute("aria-label", `${k + 1} / ${this.stations.length}`);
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
    p.querySelector("#sp-deva").textContent = devaName(n);
    const about = this.graph.about(n) || (n.epithets && n.epithets.join(" · ")) || "";
    const line = this.graph.tourLine(this.meta, n.id), text = (line ? line + " " : "") + about; // read aloud together, shown apart
    this._mark(k, false);
    p.classList.remove("ended"); p.querySelector("#sp-end").replaceChildren();
    p.querySelector("#sp-line").textContent = line;
    const playB = p.querySelector("#sp-play"); playB.textContent = this.playing ? "⏸" : "▶"; playB.onclick = () => this._togglePlay();
    const tEl = p.querySelector("#sp-text");
    tEl.textContent = about; tEl.classList.remove("in"); void tEl.offsetWidth; tEl.classList.add("in");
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
    const dwell = this._dwell(text);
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
    const p = document.getElementById("story-player"); if (!p || !this.meta.id) return;
    // the end of a guided journey: who was met, and where to go next
    this._mark(0, true);
    const prog = this._progress(), all = this.graph.tours || [], i = all.findIndex((t) => t.id === this.meta.id);
    const next = [...all.slice(i + 1), ...all.slice(0, i)].find((t) => !prog[t.id]?.done);
    const walked = all.filter((t) => prog[t.id]?.done).length;
    p.classList.add("ended");
    p.querySelector("#sp-name").textContent = "Journey complete"; p.querySelector("#sp-deva").textContent = "";
    p.querySelector("#sp-line").textContent = `You met ${this.stations.map((n) => n.name).join(", ")}.`;
    p.querySelector("#sp-text").textContent = walked === all.length ? "You have walked every journey." : `${walked} of ${all.length} journeys walked.`;
    const end = p.querySelector("#sp-end");
    const go = (txt, cls, fn) => { const b = cel("button", "sp-go " + cls, txt); b.onclick = fn; end.appendChild(b); };
    if (next) go(`${next.icon} ${this.graph.hindi ? "आगे" : "Next"}: ${this.graph.tour(next, "title")}`, "main", () => this.playTour(next));
    go("All journeys", "", () => { this.cancel(); this.openChooser(); });
    const here = this.stations[this.stations.length - 1];
    go(`Stay with ${here.name}`, "", () => { this.cancel(); this.engine.locate(here.id); });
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
