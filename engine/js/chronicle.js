// =====================================================================================
// The Chronicle — the whole cosmos as one scroll.
// A full-height glass column of chapters: an opening, then each of the eight ages and its
// defining moments, then a closing. As each chapter scrolls into view the living map
// beside it flies to, frames and lights the beings in it. Every word comes from the cited
// timeline (lives.json); nothing here is written that is not cited there.
// Scroll / swipe / arrow keys to move · ▶ to play it as a film (narrated if Narrate is on).
// =====================================================================================
import { shareLink } from "./lifeline.js";

const ERA_COLOR = {
  creation: "#e8c07d", devasura: "#d46a5a", vedic: "#9fd3a8", solar: "#f0a14a",
  ramayana: "#6fb7e8", lunar: "#b9a8f0", mahabharata: "#e58fb6", kali: "#9aa7b4",
};
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];


function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export class Chronicle {
  constructor(graph, engine, ui, { voice, onOpenBeing, onMoment, onClose, setHash } = {}) {
    this.graph = graph; this.engine = engine; this.ui = ui;
    this.voice = voice; this.onOpenBeing = onOpenBeing; this.onMoment = onMoment; this.onClose = onClose; this.setHash = setHash;
    this.root = null; this.active = -1; this.playing = false; this._tok = 0;
    this._onKey = (e) => this._key(e);
  }
  get ready() { return !!this.graph.lives?.events?.length; }
  isOpen() { return !!this.root?.classList.contains("open"); }

  // ---------- which moments make the film ----------
  _plan() {
    const L = this.graph.lives;
    const deg = (id) => Math.min(this.graph.neighbors(id).length, 40);
    const chapters = [];
    for (const era of L.eras) {
      const evs = L.events.filter((e) => e.era === era.id && !e.derived);
      if (!evs.length) continue;
      const k = Math.max(4, Math.min(7, Math.round(evs.length / 9)));
      const score = (e) => {
        let s = e.who.reduce((a, id) => a + deg(id), 0) / Math.sqrt(e.who.length) + e.who.length * 2;
        if (this.graph.get(e.who[0])?.media?.image) s += 14;
        if (e.verify) s -= 12;                       // flagged moments do not headline the film
        if ((e.summary || "").length > 60) s += 4;
        return s;
      };
      const picked = [...evs].sort((a, b) => score(b) - score(a)).slice(0, k).sort((a, b) => a.t - b.t);
      chapters.push({ era, picked, total: evs.length });
    }
    return chapters;
  }

  // ---------- build ----------
  _build() {
    const root = h("div", "chron");
    root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "The Chronicle of the Cosmos");
    const col = h("div", "chron-col");
    const scroller = h("div", "chron-scroll");
    col.appendChild(scroller);

    // floating controls
    const bar = h("div", "chron-bar");
    const play = h("button", "chron-btn chron-play", "▶");
    play.setAttribute("aria-label", "Play the Chronicle"); play.title = "Play — let it unfold (Space)";
    play.onclick = () => (this.playing ? this.stop() : this.play());
    const share = h("button", "chron-btn", "🔗");
    share.setAttribute("aria-label", "Share this chapter"); share.title = "Share this chapter";
    share.onclick = () => {
      const s = this.sections[this.active];
      shareLink(s?.ev ? "chronicle/" + s.ev.id : "chronicle", share, "The Chronicle — Ānanta");
    };
    const close = h("button", "chron-btn chron-x", "✕");
    close.setAttribute("aria-label", "Close the Chronicle (Esc)"); close.title = "Close (Esc)";
    close.onclick = () => this.close();
    bar.append(play, share, close);
    col.appendChild(bar);

    // progress rail
    const rail = h("nav", "chron-rail");
    rail.setAttribute("aria-label", "Ages");
    const fill = h("div", "chron-fill");
    rail.appendChild(fill);
    col.appendChild(rail);

    this.sections = [];
    const add = (node, meta) => { node.classList.add("chron-sec"); node.dataset.i = this.sections.length; scroller.appendChild(node); this.sections.push({ node, ...meta }); };

    const chapters = this._plan();
    const nMoments = this.graph.lives.events.filter((e) => !e.derived).length;

    // opening
    const intro = h("section", "chron-intro");
    intro.append(
      h("div", "chron-kicker", "Ānanta · The Chronicle"),
      h("h1", "chron-hero", "From the lotus to the dark age"),
      h("p", "chron-lede", `The story of the cosmos as the traditions tell it — ${chapters.length} ages, ${chapters.reduce((a, c) => a + c.picked.length, 0)} defining moments, drawn from ${nMoments} cited ones. The map beside you follows along.`),
    );
    const cue = h("div", "chron-cue");
    cue.innerHTML = `<span>Scroll</span><i></i>`;
    const go = h("button", "chron-cta", "▶  Play it as a film");
    go.onclick = () => this.play();
    intro.append(go, cue);
    add(intro, { kind: "intro" });

    chapters.forEach((ch, ci) => {
      const color = ERA_COLOR[ch.era.id] || "#e8c07d";
      // age title card
      const es = h("section", "chron-era");
      es.style.setProperty("--era", color);
      const yuga = ch.era.yuga ? this.graph.get(ch.era.yuga)?.name : null;
      es.append(
        h("div", "chron-num", ROMAN[ci] || String(ci + 1)),
        h("div", "chron-kicker", yuga ? `Age ${ci + 1} · ${yuga}` : `Age ${ci + 1}`),
        h("h2", "chron-era-name", ch.era.name),
        h("p", "chron-lede", ch.era.blurb || ""),
        h("div", "chron-meta", `${ch.picked.length} of ${ch.total} moments`),
      );
      const ids = [...new Set(ch.picked.flatMap((e) => e.who))].slice(0, 30);
      add(es, { kind: "era", era: ch.era, ids });

      // rail dot
      const dot = h("button", "chron-dot");
      dot.style.setProperty("--era", color);
      dot.style.top = `${(ci / Math.max(chapters.length - 1, 1)) * 100}%`;
      dot.title = ch.era.name; dot.setAttribute("aria-label", ch.era.name);
      const target = this.sections.length - 1;
      dot.onclick = () => this.goTo(target);
      rail.appendChild(dot);

      for (const ev of ch.picked) add(this._moment(ev, ch.era, color), { kind: "ev", ev, era: ch.era });
    });

    // closing
    const end = h("section", "chron-end");
    end.append(
      h("div", "chron-kicker", "And the wheel turns"),
      h("h2", "chron-hero chron-hero-sm", "Kali is not the end"),
      h("p", "chron-lede", "In the traditions' telling the ages turn again — Kṛta follows Kali, and the lotus rises once more from Viṣṇu's navel. Every being you met here has its own card, its own life, its own threads."),
    );
    const acts = h("div", "chron-acts");
    const b1 = h("button", "chron-cta", "✦ Explore the cosmos"); b1.onclick = () => this.close();
    const b2 = h("button", "chron-ghost", "↺ Begin again"); b2.onclick = () => this.goTo(0);
    acts.append(b1, b2);
    end.appendChild(acts);
    add(end, { kind: "end" });

    root.appendChild(col);
    document.body.appendChild(root);
    Object.assign(this, { root, col, scroller, rail, fill, playBtn: play });

    // ---------- observers ----------
    this._reveal = new IntersectionObserver((ents) => {
      for (const en of ents) if (en.isIntersecting) en.target.classList.add("in");
    }, { root: scroller, threshold: 0.18 });
    this._center = new IntersectionObserver((ents) => {
      for (const en of ents) if (en.isIntersecting) this._activate(+en.target.dataset.i);
    }, { root: scroller, rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    for (const s of this.sections) { this._reveal.observe(s.node); this._center.observe(s.node); }

    let raf = 0;
    scroller.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; this._onScroll(); }); }, { passive: true });
    // a human hand on the scroll stops the film
    for (const ev of ["wheel", "touchstart", "pointerdown"]) scroller.addEventListener(ev, () => { if (this.playing && !this._auto) this.stop(); }, { passive: true });
  }

  _moment(ev, era, color) {
    const sec = h("section", "chron-ev");
    sec.style.setProperty("--era", color);
    const lead = this.graph.get(ev.who[0]);
    const fig = h("figure", "chron-pic");
    if (lead?.media?.image) {
      const im = document.createElement("img");
      im.src = "../" + lead.media.image; im.alt = lead.name; im.loading = "lazy"; im.decoding = "async";
      fig.appendChild(im);
      const cr = this.ui._artCredit?.(lead.media);
      if (cr) { cr.classList.add("chron-credit"); fig.appendChild(cr); }
    } else if (lead && this.ui._emblem) {
      fig.classList.add("chron-pic-emblem");
      fig.appendChild(this.ui._emblem(lead));
    }
    const where = ev.place ? this.graph.get(ev.place)?.name : null;
    sec.append(
      fig,
      h("div", "chron-kicker", [era.name, where].filter(Boolean).join(" · ")),
      h("h3", "chron-title", ev.title),
      h("p", "chron-text", ev.summary || ""),
    );
    const who = h("div", "chron-who");
    for (const id of ev.who.slice(0, 6)) {
      const n = this.graph.get(id); if (!n) continue;
      const b = h("button", "chron-chip", n.name);
      b.title = `Open ${n.name}`;
      b.onclick = () => { if (innerWidth <= 760) this.close(); this.onOpenBeing?.(id); };
      who.appendChild(b);
    }
    sec.appendChild(who);
    const foot = h("div", "chron-foot");
    if (ev.sources?.length) {
      const cites = this.ui._citeRow ? this.ui._citeRow(ev.sources.slice(0, 3), ev.verify) : h("span", null, ev.sources.join(" · "));
      cites.classList.add("chron-cites");
      foot.appendChild(cites);
    }
    if (ev.place && this.atlas?.hasPlace(ev.place)) {
      const at = h("button", "chron-ghost chron-small", "📍 On the atlas");
      at.onclick = () => { this.close(); this.atlas.open({ place: ev.place }); };
      foot.appendChild(at);
    }
    const more = h("button", "chron-ghost chron-small", "⏳ In the timeline");
    more.onclick = () => { this.close(); this.onMoment?.(ev); };
    foot.appendChild(more);
    sec.appendChild(foot);
    return sec;
  }

  // ---------- life ----------
  open(startEventId) {
    if (!this.ready) return;
    if (this.isOpen() && !startEventId) return;
    if (!this.root) this._build();
    if (this.engine.mode !== "cosmos") document.querySelector('[data-view="cosmos"]')?.click();
    this.ui.hide?.();
    document.body.classList.add("chron-open");
    this.root.classList.add("open");
    window.addEventListener("keydown", this._onKey, true);
    this.active = -1;
    const start = startEventId ? this.sections.findIndex((s) => s.ev?.id === startEventId) : 0;
    const sc0 = this.scroller.scrollTop;
    requestAnimationFrame(() => {
      if (!startEventId && this.scroller.scrollTop !== sc0) return; // the reader already moved
      this.scroller.scrollTo({ top: Math.max(start, 0) ? this.sections[start].node.offsetTop : 0, behavior: "instant" });
      this._activate(Math.max(start, 0), true);
      this._onScroll();
    });
    this.setHash?.(startEventId ? "chronicle/" + startEventId : "chronicle");
  }

  close() {
    if (!this.isOpen()) return;
    this.stop();
    this.root.classList.remove("open");
    document.body.classList.remove("chron-open");
    window.removeEventListener("keydown", this._onKey, true);
    this.engine.setEventLight(null);
    clearTimeout(this._frameT);
    this.onClose?.();
  }

  goTo(i, smooth = true) {
    i = Math.max(0, Math.min(this.sections.length - 1, i));
    this.scroller.scrollTo({ top: this.sections[i].node.offsetTop, behavior: smooth ? "smooth" : "instant" });
  }
  next() { this.goTo((this.active < 0 ? 0 : this.active) + 1); }
  prev() { this.goTo((this.active < 0 ? 0 : this.active) - 1); }

  _activate(i, now = false) {
    if (i === this.active || !this.sections[i]) return;
    this.active = i;
    const s = this.sections[i];
    for (const x of this.sections) x.node.classList.toggle("current", x === s);
    for (const d of this.rail.querySelectorAll(".chron-dot")) d.classList.remove("on");
    const eraIx = this.sections.slice(0, i + 1).filter((x) => x.kind === "era").length - 1;
    if (eraIx >= 0) this.rail.querySelectorAll(".chron-dot")[eraIx]?.classList.add("on");
    // the map follows — but only once the scroll settles, so a fast fling doesn't thrash the camera
    clearTimeout(this._frameT);
    this._frameT = setTimeout(() => this._sync(s), now ? 0 : 260);
  }

  _sync(s) {
    const E = this.engine;
    if (s.kind === "ev") {
      const ids = s.ev.who.filter((id) => this.graph.get(id));
      E.setEventLight(ids, ids[0], s.ev.title);
      E.frame(ids);
      // beings scattered across far galaxies would shrink the map to dust — frame the lead's own cluster instead
      if (ids.length > 1 && E.camTarget.scale < 0.12) {
        const P = E.positions, c = P.get(ids[0]);
        const near = c ? ids.filter((id) => { const p = P.get(id); return p && Math.hypot(p.x - c.x, p.y - c.y) < 1800; }) : [];
        E.frame(near.length ? near : [ids[0]]);
      }
    } else if (s.kind === "era") {
      E.setEventLight(s.ids, null, s.era.name);
      E.frame(s.ids);
    } else {
      E.setEventLight(null);
      E.home();
    }
  }

  _onScroll() {
    const sc = this.scroller;
    const max = sc.scrollHeight - sc.clientHeight;
    this.fill.style.transform = `scaleY(${max > 0 ? sc.scrollTop / max : 0})`;
    // gentle parallax on the pictures near the middle of the column
    const mid = sc.clientHeight / 2;
    const top = sc.getBoundingClientRect().top;
    for (const s of this.sections) {
      if (s.kind !== "ev") continue;
      const r = s.node.getBoundingClientRect();
      const d = r.top - top + r.height / 2 - mid;
      if (Math.abs(d) > sc.clientHeight * 1.2) continue;
      const img = s.node.querySelector(".chron-pic img");
      if (img) img.style.transform = `translateY(${(d * -0.05).toFixed(1)}px) scale(1.08)`;
    }
  }

  // ---------- the film ----------
  play() {
    if (!this.isOpen()) this.open();
    this.playing = true;
    this.root.classList.add("playing");
    this.playBtn.textContent = "❚❚"; this.playBtn.setAttribute("aria-label", "Pause");
    const tok = ++this._tok;
    const step = async () => {
      if (tok !== this._tok || !this.playing) return;
      const s = this.sections[this.active];
      const text = s?.kind === "ev" ? `${s.ev.title}. ${s.ev.summary || ""}` : s?.kind === "era" ? `${s.era.name}. ${s.era.blurb || ""}` : null;
      if (text && this.voice?.enabled) await this.voice.speak(text);
      else await new Promise((r) => setTimeout(r, s?.kind === "intro" ? 1800 : s?.kind === "era" ? 4200 : 7000));
      if (tok !== this._tok || !this.playing) return;
      if (this.active >= this.sections.length - 1) { this.stop(); return; }
      this._auto = true; this.next(); setTimeout(() => { this._auto = false; }, 900);
      setTimeout(step, 1100);
    };
    if (this.active <= 0) { this._auto = true; this.next(); setTimeout(() => { this._auto = false; }, 900); setTimeout(step, 1200); }
    else step();
  }
  stop() {
    this.playing = false; this._tok++;
    this.voice?.cancel?.();
    if (!this.root) return;
    this.root.classList.remove("playing");
    this.playBtn.textContent = "▶"; this.playBtn.setAttribute("aria-label", "Play the Chronicle");
  }

  _key(e) {
    if (!this.isOpen()) return;
    const tag = e.target?.tagName || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    const k = e.key;
    const take = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (k === "Escape") { take(); this.close(); }
    else if (k === "ArrowDown" || k === "PageDown" || k === "ArrowRight" || k === "j") { take(); this.stop(); this.next(); }
    else if (k === "ArrowUp" || k === "PageUp" || k === "ArrowLeft" || k === "k") { take(); this.stop(); this.prev(); }
    else if (k === " ") { take(); this.playing ? this.stop() : this.play(); }
    else if (k === "Home") { take(); this.goTo(0); }
    else if (k === "End") { take(); this.goTo(this.sections.length - 1); }
  }
}


