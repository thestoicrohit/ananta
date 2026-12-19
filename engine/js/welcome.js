// welcome.js — first-run experience & "reactions": the guided walkthrough, the labelled
// tool bar, the viewer's saved constellation, and share-a-being cards. Zero deps.

import { TYPE_COLOR, typeLabel, decodeEnt } from "./ui.js";
import { toDevanagari, devaName } from "./translit.js";

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};

function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export function nodeLink(id) {
  return location.origin + location.pathname + "#/n/" + encodeURIComponent(id);
}

// ======================================================================================
// Saved — the viewer's own constellation of favourite beings (localStorage)
// ======================================================================================
export class Saved {
  constructor(graph) {
    this.graph = graph;
    this.ids = (LS.get("ananta.saved", []) || []).filter((id) => graph.get(id));
    this.listeners = [];
  }
  has(id) { return this.ids.includes(id); }
  count() { return this.ids.length; }
  toggle(id) {
    if (this.has(id)) this.ids = this.ids.filter((x) => x !== id);
    else this.ids.unshift(id);
    LS.set("ananta.saved", this.ids);
    this.listeners.forEach((fn) => fn(id, this.has(id)));
    return this.has(id);
  }
  addMany(ids) {
    for (const id of ids) if (this.graph.get(id) && !this.has(id)) this.ids.push(id);
    LS.set("ananta.saved", this.ids);
    this.listeners.forEach((fn) => fn(null, true));
  }
  onChange(fn) { this.listeners.push(fn); }
}

// ======================================================================================
// Tool bar — every tool gets a clear label + tooltip, grouped so nothing is cryptic
// ======================================================================================
// spec: [selector, label, tooltip, icon?]
const TOOL_SPEC = [
  [".story-btn", "Stories", "Guided journeys — short paths through the cosmos, a few minutes each"],
  [".trace-btn", "Trace", "Trace a thread — find how any two beings are connected"],
  [".quiz-btn", "Quiz", "Darśana quiz — can you name the beings?", "◈"],
  [".journey-btn", "Beheld", "Your journey — every being you have opened so far"],
  [".voice-btn", "Narrate", "Narration — read cards and stories aloud"],
  [".sound-btn", "Ambience", "Sacred ambience — a soft drone in the background"],
];

export function organizeToolbar(utility, { saved, onSaved, onGuide, onSurprise }) {
  for (const [sel, label, tip, icon] of TOOL_SPEC) {
    const b = utility.querySelector(sel); if (!b) continue;
    b.classList.add("tool");
    b.setAttribute("aria-label", tip);
    b.dataset.tip = tip;
    b.removeAttribute("title"); // the styled tooltip replaces the slow native one
    if (icon) { const ic = b.querySelector(".qb-ico"); if (ic) ic.textContent = icon; }
    const own = b.querySelector(".sb-label, .tb-label");
    if (own) { own.classList.add("tool-label"); own.textContent = label; }
    else if (!b.querySelector(".tool-label")) b.appendChild(h("span", "tool-label", label));
  }
  // a saved-constellation button and a guide button join the bar
  const sv = h("button", "tool tool-saved");
  sv.innerHTML = `<span class="tool-ico">★</span><span class="tool-count">${saved.count()}</span><span class="tool-label">Saved</span>`;
  sv.dataset.tip = "My constellation — beings you have saved (☆ on any card)";
  sv.setAttribute("aria-label", "My constellation — saved beings");
  sv.onclick = onSaved;
  saved.onChange(() => { sv.querySelector(".tool-count").textContent = saved.count(); sv.classList.add("pulse"); setTimeout(() => sv.classList.remove("pulse"), 700); });
  const gd = h("button", "tool tool-guide");
  gd.innerHTML = `<span class="tool-ico">?</span><span class="tool-label">Guide</span>`;
  gd.dataset.tip = "Guide — a 30-second tour of how to explore";
  gd.setAttribute("aria-label", "Show the guided tour");
  gd.onclick = onGuide;

  const group = (cls, name, items) => {
    const g = h("div", "tool-group " + cls);
    g.setAttribute("role", "group"); g.setAttribute("aria-label", name);
    for (const it of items) if (it) g.appendChild(it);
    return g;
  };
  const q = (s) => utility.querySelector(s);
  const sp = h("button", "tool tool-surprise");
  sp.innerHTML = `<span class="tool-ico">⚄</span><span class="tool-label">Surprise</span>`;
  sp.dataset.tip = "Surprise me — fly to a random being you haven't met (R)";
  sp.setAttribute("aria-label", "Surprise me — a random being");
  sp.onclick = onSurprise;
  const play = group("tg-play", "Explore", [sp, q(".story-btn"), q(".trace-btn"), q(".quiz-btn")]);
  const mine = group("tg-mine", "Your journey", [q(".journey-btn"), sv]);
  const sound = group("tg-sound", "Sound", [q(".voice-btn"), q(".sound-btn")]);
  utility.innerHTML = "";
  const rail = h("div", "tool-rail"); // wide screens: stands down the right side; phones: dissolves into the bottom bar
  rail.append(play, mine);
  utility.append(rail, sound, gd);
  utility.setAttribute("role", "toolbar");
  utility.setAttribute("aria-label", "Tools");
}

// ======================================================================================
// Onboarding — a short, skippable first-run walkthrough with a spotlight
// ======================================================================================
export class Onboarding {
  constructor(engine) {
    this.engine = engine;
    this.i = 0;
    this._onKey = (e) => {
      if (!this.root) return;
      if (e.key === "Escape") { e.stopImmediatePropagation(); this.finish(); }
      else if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); this.next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); e.stopImmediatePropagation(); this.go(this.i - 1); }
    };
  }
  get done() { return LS.get("ananta.onboarded", false); }

  steps() {
    const touch = this.engine.coarse;
    const small = window.innerWidth <= 760;
    const s = [
      { title: "Welcome to Ānanta",
        body: `A living map of Hindu cosmology — ${this.engine.graph?.nodes?.size || 780} deities, avatāras, sages, texts, tales and sacred places, every one cited. Each glowing galaxy is a tradition; its sun is a great deity, and what orbits it is kin, avatāra or story.` },
      { title: "Move through the cosmos",
        body: touch ? "Drag with one finger to travel · pinch to zoom. Names appear as you zoom in." :
          "Drag to travel · scroll to zoom (or use the arrow keys and + / −). Names appear as you zoom in." },
      { title: "Tap anything to open it",
        body: (touch ? "Tap" : "Click") + " any glowing body — or its name — to open its card: picture, story, sources and every connection. " + (touch ? "Use ‹ Back" : "Esc") + " to step back out." },
    ];
    if (!small) s.push({ target: () => this._minimapRect(), title: "Your map",
      body: "The small map shows every universe and where you are. Click a galaxy on it to fly there." });
    s.push({ target: () => document.getElementById("search"), title: "Find any being",
      body: "Search by name — Narasiṁha, Bhāgavata, Kurukṣetra…" + (touch ? "" : " Press / from anywhere.") });
    s.push({ target: () => document.querySelector(small ? ".tool-more" : ".tg-learn"), title: "Not sure where to begin?",
      body: "Stories holds guided journeys — “Who is who?” meets the seven great names in about two minutes. Trace shows how any two beings are connected; Quiz tests what you remember." });
    s.push({ target: () => document.querySelector(small ? ".tool-more" : ".tool-saved"), title: "Save & share",
      body: "On any card, ☆ Save adds it to your own constellation; ↗ Share sends a link or a picture card. Reopen this guide any time from “? Guide”." });
    return s;
  }

  _minimapRect() {
    const mm = this.engine._minimap; if (!mm) return null;
    const r = this.engine.canvas.getBoundingClientRect();
    return { left: r.left + mm.x, top: r.top + mm.y, width: mm.w, height: mm.h };
  }

  start(onDone, force = false) {
    if (this.root) return;
    if (!force && this.done) { onDone && onDone(); return; }
    this.onDone = onDone;
    this._steps = this.steps();
    const root = this.root = h("div", "coach");
    root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Guided tour");
    this.$spot = h("div", "coach-spot");
    this.$card = h("div", "coach-card");
    root.append(this.$spot, this.$card);
    root.addEventListener("click", (e) => { if (e.target === root) this.next(); });
    document.body.appendChild(root);
    document.addEventListener("keydown", this._onKey, true);
    this._onResize = () => this.go(this.i);
    window.addEventListener("resize", this._onResize);
    this.go(0);
  }

  next() { if (this.i >= this._steps.length - 1) this.finish(); else this.go(this.i + 1); }

  go(i) {
    const steps = this._steps; if (!steps) return;
    this.i = Math.max(0, Math.min(i, steps.length - 1));
    const st = steps[this.i];
    const c = this.$card; c.innerHTML = "";
    c.appendChild(h("div", "coach-step", `${this.i + 1} of ${steps.length}`));
    const t = h("h2", "coach-title", st.title); t.id = "coach-title";
    c.appendChild(t);
    c.appendChild(h("p", "coach-body", st.body));
    const dots = h("div", "coach-dots");
    steps.forEach((_, k) => { const d = h("span", "coach-dot" + (k === this.i ? " on" : "")); dots.appendChild(d); });
    const row = h("div", "coach-row");
    const skip = h("button", "coach-skip", this.i === steps.length - 1 ? "Close" : "Skip tour");
    skip.onclick = () => this.finish();
    const nav = h("div", "coach-nav");
    if (this.i > 0) { const b = h("button", "coach-btn ghost", "Back"); b.onclick = () => this.go(this.i - 1); nav.appendChild(b); }
    const nx = h("button", "coach-btn", this.i === steps.length - 1 ? "Begin exploring" : "Next");
    nx.onclick = () => this.next();
    nav.appendChild(nx);
    row.append(skip, dots, nav);
    c.appendChild(row);
    this.root.setAttribute("aria-labelledby", "coach-title");

    // spotlight the target (if any), else centre the card over a soft veil
    let rect = null;
    if (st.target) {
      const tg = st.target();
      if (tg) {
        const r = tg.getBoundingClientRect ? tg.getBoundingClientRect() : tg;
        if (r && r.width > 0) rect = r;
      }
    }
    const sp = this.$spot;
    if (rect) {
      const pad = 8;
      Object.assign(sp.style, { display: "block", left: rect.left - pad + "px", top: rect.top - pad + "px",
        width: rect.width + pad * 2 + "px", height: rect.height + pad * 2 + "px" });
      this.root.classList.remove("center");
      // place the card under (or above) the target, clamped into the viewport
      const cw = Math.min(360, window.innerWidth - 24);
      c.style.width = cw + "px";
      let left = rect.left + rect.width / 2 - cw / 2;
      left = Math.max(12, Math.min(left, window.innerWidth - cw - 12));
      const below = rect.top + rect.height + 18;
      c.style.left = left + "px";
      c.style.top = "0px"; c.style.transform = "none";
      const ch = c.offsetHeight;
      const top = below + ch < window.innerHeight - 12 ? below : Math.max(12, rect.top - ch - 18);
      c.style.top = top + "px";
      const rightOf = rect.left + rect.width + 22, leftOf = rect.left - cw - 22;
      if (rect.height > 120 && (rightOf + cw + 8 < window.innerWidth || leftOf > 8)) { // beside a tall target, such as the tool rail
        c.style.left = (rightOf + cw + 8 < window.innerWidth ? rightOf : leftOf) + "px"; c.style.top = Math.max(12, Math.min(rect.top, window.innerHeight - ch - 12)) + "px";
      }
    } else {
      sp.style.display = "none";
      this.root.classList.add("center");
      c.style.width = ""; c.style.left = ""; c.style.top = ""; c.style.transform = "";
    }
    nx.focus({ preventScroll: true });
  }

  finish() {
    LS.set("ananta.onboarded", true);
    try { localStorage.setItem("ananta.guideDismissed", "1"); } catch (e) {}
    document.removeEventListener("keydown", this._onKey, true);
    window.removeEventListener("resize", this._onResize);
    if (this.root) this.root.remove();
    this.root = null;
    const cb = this.onDone; this.onDone = null;
    if (cb) cb();
  }
}

// ======================================================================================
// Share — a picture card + deep-link for any single being
// ======================================================================================
export function loadImg(src) {
  return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
}
function wrap(g, text, maxW, maxLines) {
  const words = (text || "").split(/\s+/); const lines = []; let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; if (lines.length === maxLines) break; }
    else line = t;
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    let last = lines[maxLines - 1];
    while (g.measureText(last + "…").width > maxW && last.length) last = last.slice(0, -1);
    lines[maxLines - 1] = last.replace(/[\s,;:.]+$/, "") + "…";
  }
  return lines;
}
export function rr(g, x, y, w, hh, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r);
  g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export class Sharer {
  constructor(graph, ui) { this.graph = graph; this.ui = ui; }

  async cardFor(id) {
    const n = this.graph.get(id); if (!n) return null;
    const hi = this.graph.hindi, name = hi ? devaName(n) : n.name, epis = hi ? this.graph.epi(n) : n.epithets || [];
    const W = 1200, H = 630;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const accent = (this.ui.accentFn && this.ui.accentFn(id)) || "#e8c07d";
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0b121a"); bg.addColorStop(1, "#141d2b");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(270, 315, 20, 270, 315, 520);
    glow.addColorStop(0, accent + "40"); glow.addColorStop(1, accent + "00");
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    // a sprinkle of stars
    for (let i = 0; i < 120; i++) {
      const x = (i * 7919) % W, y = (i * 104729) % H;
      g.globalAlpha = 0.15 + (i % 7) / 30; g.fillStyle = "#dfe8ff";
      g.beginPath(); g.arc(x, y, (i % 3) * 0.5 + 0.4, 0, 7); g.fill();
    }
    g.globalAlpha = 1;

    // the picture: cited artwork where we have it, else the being's sacred-geometry emblem
    let img = null, credit = "";
    if (n.media?.image && !n.media.related) {
      img = await loadImg("../" + n.media.image);
      if (img) credit = [decodeEnt(n.media.artist), n.media.license].filter(Boolean).join(" · ");
    }
    if (!img) {
      const fig = this.ui._emblem(n);
      const svg = fig.querySelector("svg");
      if (svg) {
        if (!svg.getAttribute("xmlns")) svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        svg.setAttribute("width", "480"); svg.setAttribute("height", "480");
        img = await loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.outerHTML));
      }
    }
    const px = 60, py = 60, pw = 420, ph = 510;
    g.save(); rr(g, px, py, pw, ph, 22); g.fillStyle = "#0a0f15"; g.fill(); g.clip();
    if (img) {
      const s = Math.max(pw / img.width, ph / img.height);
      const iw = img.width * s, ih = img.height * s;
      g.drawImage(img, px + (pw - iw) / 2, py + (ph - ih) / 2, iw, ih);
    }
    g.restore();
    g.save(); rr(g, px, py, pw, ph, 22); g.strokeStyle = accent + "aa"; g.lineWidth = 2; g.stroke(); g.restore();
    if (credit) {
      g.fillStyle = "rgba(200,210,220,0.65)"; g.font = "13px system-ui, sans-serif"; g.textAlign = "left";
      g.fillText(wrap(g, credit, pw, 1)[0] || "", px, py + ph + 24);
    }

    // the words
    const tx = 530, tw = W - tx - 60;
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillStyle = "#78d2d7"; g.font = "600 17px system-ui, sans-serif";
    g.fillText(typeLabel(n.type).toUpperCase().split("").join(" "), tx, 108);
    g.fillStyle = "#f1d9a0"; g.font = "600 58px Georgia, serif";
    const nameLines = wrap(g, name, tw, 2);
    let y = 172;
    for (const l of nameLines) { g.fillText(l, tx, y); y += 62; }
    const deva = devaName(n), under = hi && deva === name && !document.body.classList.contains("script-hing") ? n.name : deva;
    if (under && under !== n.name || hi) {
      g.fillStyle = accent; g.font = "30px 'Nirmala UI', 'Noto Sans Devanagari', Mangal, serif";
      g.keepScript = true; g.fillText(under, tx, y - 10); g.keepScript = false; y += 34;
    }
    if (epis.length) {
      g.fillStyle = "#c9d3d6"; g.font = "italic 22px Georgia, serif";
      for (const l of wrap(g, epis.slice(0, 3).join(" · "), tw, 2)) { g.fillText(l, tx, y); y += 30; }
    }
    y += 12;
    g.fillStyle = "#dfe6e8"; g.font = "20px Georgia, serif";
    const room = Math.max(2, Math.floor((520 - y) / 29));
    for (const l of wrap(g, this.graph.about(n), tw, Math.min(room, 7))) { g.fillText(l, tx, y); y += 29; }
    // brand footer
    g.fillStyle = "rgba(232,192,125,0.25)"; g.fillRect(tx, 548, tw, 1);
    g.fillStyle = "#e8c07d"; g.font = "600 24px Georgia, serif"; g.fillText("Ānanta", tx, 584);
    g.fillStyle = "#9fb2b6"; g.font = "14px Georgia, serif";
    g.fillText("S A N Ā T A N A   C O S M O S", tx + 102, 583);
    g.textAlign = "right"; g.font = "14px system-ui, sans-serif"; g.fillStyle = "#8aa0a6";
    g.fillText("explore the map of Hindu cosmology", W - 60, 583);
    return new Promise((res) => cv.toBlob((b) => res({ blob: b, url: cv.toDataURL("image/png") }), "image/png"));
  }

  async open(id) {
    const n = this.graph.get(id); if (!n) return;
    const link = nodeLink(id);
    const m = shareModal(`Share ${n.name}`);
    const body = m.querySelector(".share-body");
    body.appendChild(h("div", "share-loading", "Painting the card…"));
    const card = await this.cardFor(id);
    body.innerHTML = "";
    if (card) {
      const im = h("img", "share-preview"); im.src = card.url; im.alt = `Share card for ${n.name}`;
      body.appendChild(im);
    }
    const linkRow = h("div", "share-link");
    const inp = h("input", "share-url"); inp.value = link; inp.readOnly = true; inp.setAttribute("aria-label", "Link to this being");
    inp.onfocus = () => inp.select();
    linkRow.appendChild(inp);
    body.appendChild(linkRow);
    const acts = h("div", "share-acts");
    const file = card?.blob ? new File([card.blob], `ananta-${id}.png`, { type: "image/png" }) : null;
    if (navigator.share) {
      const sh = h("button", "share-btn primary", "Share…");
      sh.onclick = () => {
        const data = { title: `${n.name} — Ānanta`, text: `${n.name} in the Sanātana Cosmos`, url: link };
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
        navigator.share(data).catch(() => {});
      };
      acts.appendChild(sh);
    }
    const cp = h("button", "share-btn" + (navigator.share ? "" : " primary"), "Copy link");
    cp.onclick = () => copyText(link, cp, inp);
    acts.appendChild(cp);
    if (card?.blob) {
      const dl = h("button", "share-btn", "Save image");
      dl.onclick = () => download(card.blob, `ananta-${id}.png`);
      acts.appendChild(dl);
    }
    body.appendChild(acts);
    (acts.querySelector(".primary") || cp).focus();
  }
}

export function copyText(text, btn, inp) {
  const ok = () => { const o = btn.textContent; btn.textContent = "Copied ✓"; setTimeout(() => (btn.textContent = o), 1600); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(ok, () => { inp?.select(); document.execCommand?.("copy"); ok(); });
  else { inp?.select(); document.execCommand?.("copy"); ok(); }
}
export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// one reusable, accessible modal shell
export function shareModal(title) {
  let m = document.getElementById("share-modal");
  if (!m) {
    m = h("div", "share-modal");
    m.id = "share-modal";
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.addEventListener("click", (e) => { if (e.target === m) closeShare(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && m.classList.contains("open")) { e.stopImmediatePropagation(); closeShare(); } }, true);
    document.body.appendChild(m);
  }
  m.innerHTML = "";
  const card = h("div", "share-card");
  const head = h("div", "share-head");
  const t = h("h2", "share-title", title); t.id = "share-title";
  const x = h("button", "share-x", "✕"); x.setAttribute("aria-label", "Close"); x.onclick = closeShare;
  head.append(t, x);
  card.append(head, h("div", "share-body"));
  m.appendChild(card);
  m.setAttribute("aria-labelledby", "share-title");
  m._prevFocus = document.activeElement;
  m.classList.add("open");
  return m;
}
export function closeShareModal() { closeShare(); }
function closeShare() {
  const m = document.getElementById("share-modal"); if (!m?.classList.contains("open")) return;
  m.classList.remove("open");
  if (m._prevFocus?.focus) m._prevFocus.focus();
}

// ======================================================================================
// My constellation — the saved list, its share-link and star-chart image
// ======================================================================================
export class SavedView {
  constructor(graph, saved, ui, { onNavigate }) {
    this.graph = graph; this.saved = saved; this.ui = ui; this.onNavigate = onNavigate;
  }
  link(ids) { return location.origin + location.pathname + "#/c/" + ids.map(encodeURIComponent).join(","); }

  open(sharedIds) {
    const shared = sharedIds && sharedIds.length ? sharedIds.filter((id) => this.graph.get(id)) : null;
    const ids = shared || this.saved.ids;
    const m = shareModal(shared ? "A shared constellation" : "My constellation");
    const body = m.querySelector(".share-body");
    if (!ids.length) {
      body.appendChild(h("p", "saved-empty", "Nothing saved yet. Open any being and tap ☆ Save — it joins your own constellation here, marked with a gold ring in the cosmos."));
      return;
    }
    body.appendChild(h("p", "saved-sub", shared
      ? `${ids.length} beings someone shared with you.`
      : `${ids.length} being${ids.length === 1 ? "" : "s"} you have saved. Tap one to fly to it.`));
    const list = h("ul", "saved-list");
    for (const id of ids) {
      const n = this.graph.get(id);
      const li = h("li", "saved-item");
      const go = h("button", "saved-go");
      const dot = h("span", "saved-dot"); dot.style.background = TYPE_COLOR[n.type] || "#e8c07d";
      go.append(dot, h("span", "saved-name", n.name), h("span", "saved-type", typeLabel(n.type)));
      go.onclick = () => { closeShare(); this.onNavigate(id); };
      li.appendChild(go);
      if (!shared) {
        const rm = h("button", "saved-rm", "✕"); rm.setAttribute("aria-label", `Remove ${n.name}`);
        rm.onclick = () => { this.saved.toggle(id); this.open(); };
        li.appendChild(rm);
      }
      list.appendChild(li);
    }
    body.appendChild(list);
    const acts = h("div", "share-acts");
    if (shared) {
      const keep = h("button", "share-btn primary", "Save all to my constellation");
      keep.onclick = () => { this.saved.addMany(ids); keep.textContent = "Saved ✓"; };
      acts.appendChild(keep);
    } else {
      const inp = h("input", "share-url"); inp.value = this.link(ids); inp.readOnly = true;
      inp.setAttribute("aria-label", "Link to your constellation"); inp.onfocus = () => inp.select();
      const row = h("div", "share-link"); row.appendChild(inp); body.appendChild(row);
      const cp = h("button", "share-btn primary", "Copy link"); cp.onclick = () => copyText(inp.value, cp, inp);
      const img = h("button", "share-btn", "Save as image");
      img.onclick = () => this.chart(ids).then((b) => b && download(b, "ananta-my-constellation.png"));
      acts.append(cp, img);
      if (navigator.share) {
        const sh = h("button", "share-btn", "Share…");
        sh.onclick = async () => {
          const b = await this.chart(ids);
          const data = { title: "My Ānanta constellation", url: inp.value };
          const f = b ? new File([b], "ananta-my-constellation.png", { type: "image/png" }) : null;
          if (f && navigator.canShare && navigator.canShare({ files: [f] })) data.files = [f];
          navigator.share(data).catch(() => {});
        };
        acts.appendChild(sh);
      }
    }
    body.appendChild(acts);
  }

  // a named star chart: each saved being a labelled star; real relations drawn as threads
  chart(ids) {
    const W = 1200, H = 630;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const bg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 720);
    bg.addColorStop(0, "#15203a"); bg.addColorStop(1, "#070b16");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const pts = new Map();
    const k = ids.slice(0, 40), N = k.length;
    k.forEach((id, i) => {
      const a = (i / N) * Math.PI * 2 - Math.PI / 2 + (i % 2 ? 0.12 : 0);
      const rad = N <= 6 ? 200 : 170 + (i % 3) * 45;
      pts.set(id, { x: W / 2 + Math.cos(a) * rad * 1.75, y: H / 2 + 20 + Math.sin(a) * rad });
    });
    g.strokeStyle = "rgba(120,210,215,0.35)"; g.lineWidth = 1.4;
    for (const id of k) for (const nb of this.graph.neighbors(id)) {
      const o = nb.edge.from === id ? nb.edge.to : nb.edge.from;
      if (o > id && pts.has(o)) { const a = pts.get(id), b = pts.get(o); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    }
    g.textAlign = "center";
    for (const id of k) {
      const n = this.graph.get(id), p = pts.get(id), col = TYPE_COLOR[n.type] || "#e8c07d";
      g.shadowColor = col; g.shadowBlur = 14; g.fillStyle = col;
      g.beginPath(); g.arc(p.x, p.y, 6, 0, 7); g.fill(); g.shadowBlur = 0;
      g.fillStyle = "#eef2f3"; g.font = "16px Georgia, serif"; g.fillText(n.name, p.x, p.y + 24);
    }
    g.fillStyle = "#f3ead2"; g.font = "600 40px Georgia, serif"; g.fillText("Ānanta", W / 2, 64);
    g.fillStyle = "#c9a24b"; g.font = "15px Georgia, serif"; g.fillText("M Y   C O N S T E L L A T I O N", W / 2, 90);
    return new Promise((res) => cv.toBlob(res, "image/png"));
  }
}

// ======================================================================================
// Calm UI — tuck things away, keep them one tap from reach
// ======================================================================================
export function setupCalm({ engine, journey, graph, onSurprise, onGuide, onSave }) {
  const body = document.body;

  // 1) the key (legend) folds to a pill; remembered
  const legend = document.getElementById("legend");
  if (legend && !legend.querySelector(".legend-toggle")) {
    const head = legend.querySelector(".legend-head");
    const tog = h("button", "legend-toggle");
    tog.setAttribute("aria-expanded", "true");
    const sync = () => {
      const c = legend.classList.contains("collapsed");
      tog.textContent = c ? "◉ Key ▸" : "Key ▾";
      tog.setAttribute("aria-expanded", c ? "false" : "true");
      tog.title = c ? "Show what the shapes mean" : "Fold the key away";
    };
    tog.onclick = () => { legend.classList.toggle("collapsed"); LS.set("ananta.legendCollapsed", legend.classList.contains("collapsed")); sync(); };
    if (head) head.replaceWith(tog); else legend.prepend(tog);
    if (LS.get("ananta.legendCollapsed", false)) legend.classList.add("collapsed");
    sync();
  }

  // 2) the Ask box rests as a small pill until you reach for it
  const ask = document.getElementById("ask"), input = document.getElementById("ask-input"), ans = document.getElementById("ask-answer");
  if (ask && input) {
    const full = input.placeholder;
    const rest = () => { if (!input.value.trim() && !(ans && ans.classList.contains("open")) && document.activeElement !== input) { ask.classList.add("mini"); input.placeholder = "Ask the cosmos…"; } };
    ask.addEventListener("click", () => { if (ask.classList.contains("mini")) { ask.classList.remove("mini"); input.placeholder = full; input.focus(); } });
    input.addEventListener("focus", () => { ask.classList.remove("mini"); input.placeholder = full; });
    input.addEventListener("blur", () => setTimeout(rest, 200));
    if (ans) new MutationObserver(() => rest()).observe(ans, { attributes: true, attributeFilter: ["class"] });
    rest();
  }

  // 3) idle calm: after a quiet spell the chrome dims so the cosmos can breathe; any touch restores it
  let timer = null;
  const busy = () => document.querySelector("#panel.open, #ask-answer.open, .coach, .share-modal.open, .story-chooser.open, .trace-modal.open, .quiz-modal.open") || body.classList.contains("intro-active") || body.classList.contains("story-on");
  const wake = () => {
    body.classList.remove("calm");
    clearTimeout(timer);
    timer = setTimeout(() => { if (!busy() && document.activeElement?.tagName !== "INPUT") body.classList.add("calm"); else wake(); }, 9000);
  };
  ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"].forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
  wake();

  // 3b) while the map is being dragged or zoomed the side furniture steps back; reaching for an edge brings it home
  window.addEventListener("pointermove", (e) => {
    const edge = !e.buttons && (e.clientX < 200 || e.clientX > innerWidth - 170 || e.clientY > innerHeight - 110 || e.clientY < 120);
    body.classList.toggle("reaching", edge);
  }, { passive: true });
  engine.hudShown = () => !(body.classList.contains("calm") || (body.classList.contains("roaming") && !body.classList.contains("reaching")));

  // 4) zen: hide every control (Z), and the shortcut sheet (?)
  window.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector(".coach, .share-modal.open")) return;
    const k = e.key.toLowerCase();
    if (k === "z") { body.classList.toggle("zen"); toast(body.classList.contains("zen") ? "Zen — press Z to bring the controls back" : "Controls back"); }
    else if (e.key === "?") { e.preventDefault(); showShortcuts(); }
    else if (k === "r") onSurprise();
    else if (k === "g") onGuide();
    else if (k === "s" && engine.selected) onSave(engine.selected);
  });
}

function toast(text) {
  let t = document.getElementById("mini-toast");
  if (!t) { t = h("div", "mini-toast"); t.id = "mini-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = text; t.classList.add("on");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2200);
}
export { toast };

export function showShortcuts() {
  const m = shareModal("Shortcuts");
  const body = m.querySelector(".share-body");
  const rows = [
    ["Ctrl K", "Go anywhere — any view, being or festival"], ["/", "Search"], ["Esc", "Step back / close"], ["← ↑ → ↓", "Travel"], ["+  −", "Zoom"],
    ["R", "Surprise me — a random being"], ["S", "Save the open being"], ["Z", "Zen — hide all controls"],
    ["T", "Timeline — history / a being's life"], ["H", "The Chronicle — the cosmos as one scroll"], ["B", "Learn who is who, family by family"], ["I", "The great stories, scene by scene"], ["W", "The Fourteen Worlds — climb them, one by one"], ["K", "The Book of Stars — constellations, comets, meteors"], ["[ ]", "Before and after: the universe, or the being whose card is open"], ["G", "Show me around this universe"], ["U", "All the universes"], ["M", "The Sacred Atlas — the cosmos on the land"], ["P", "The Pilgrim's Path — puṇya, quests, the daily riddle"], ["A", "The Gallery — every cited artwork, whole"], ["L", "The Living Sky — the real stars and planets above you now"], ["Y", "The Sacred Year — festivals on their true days; its ☾ tab, the 27 mansions"], ["Space  ← →", "In a story: pause, step back, step on (Esc ends it)"], ["[  ]", "Earlier / later moment"], ["C", "Compare two beings"], ["D", "देवनागरी ⇄ Roman"],
    ["G", "Guided tour"], ["?", "This sheet"],
  ];
  const list = h("div", "keys");
  for (const [k, v] of rows) { const r = h("div", "key-row"); r.append(h("kbd", null, k), h("span", null, v)); list.appendChild(r); }
  body.appendChild(list);
  body.appendChild(h("p", "saved-sub", "On touch: drag to travel · pinch to zoom · tap to open · press and hold to peek."));
}

// a random being, favouring ones you haven't met and ones with a picture
export function pickSurprise(graph, isDiscovered) {
  const all = graph.all().filter((n) => n.type !== "yuga");
  const fresh = all.filter((n) => !isDiscovered(n.id));
  const pool = (fresh.length ? fresh : all);
  const pics = pool.filter((n) => n.media?.image && !n.media.related);
  const from = pics.length && Math.random() < 0.75 ? pics : pool;
  return from[Math.floor(Math.random() * from.length)];
}
