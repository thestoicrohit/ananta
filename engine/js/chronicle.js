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
// each age's picture: a cited artwork of the being or story that defines it (images from data/media.json)
const ERA_ART = {
  creation: ["brahma", "maha-vishnu"], devasura: ["samudra-manthan", "narasimha"], vedic: ["rig-veda", "vasishtha"],
  solar: ["bhagiratha", "harishchandra"], ramayana: ["ramayana", "rama"], lunar: ["shakuntala", "yayati"],
  mahabharata: ["bhagavad-gita", "kurukshetra"], kali: ["kalki", "buddha"],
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
    this.subject = { kind: "cosmos" }; this._builtKey = null;
    this._onKey = (e) => this._keydown(e);
  }
  get ready() { return !!this.graph.lives?.events?.length; }
  isOpen() { return !!this.root?.classList.contains("open"); }

  // ---------- which moments make the film ----------
  _key(sub = this.subject) { return sub.kind === "person" ? "life/" + sub.id : sub.kind === "era" ? "age/" + sub.id : "chronicle"; }
  _plan() {
    const L = this.graph.lives, sub = this.subject;
    if (sub.kind === "person") {
      const evs = L.of(sub.id);
      return L.eras.map((era) => { const picked = evs.filter((e) => e.era === era.id); return { era, picked, total: picked.length }; }).filter((c) => c.picked.length);
    }
    if (sub.kind === "era") {
      const era = L.eras.find((e) => e.id === sub.id);
      const picked = L.events.filter((e) => e.era === sub.id && !e.derived);
      return era && picked.length ? [{ era, picked, total: picked.length }] : [];
    }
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
      shareLink(this._hashFor(s?.ev?.id), share, "The Chronicle — Ānanta");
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
    const sub = this.subject;
    const intro = h("section", "chron-intro");
    const nPicked = chapters.reduce((a, c) => a + c.picked.length, 0);
    if (sub.kind === "person") {
      const n = this.graph.get(sub.id);
      const fig = h("figure", "chron-portrait");
      if (n.media?.image) { const im = document.createElement("img"); im.src = "../" + n.media.image; im.alt = n.name; fig.appendChild(im); }
      else if (this.ui._emblem) { fig.classList.add("chron-pic-emblem"); fig.appendChild(this.ui._emblem(n)); }
      intro.append(fig,
        h("div", "chron-kicker", "Ānanta · A life"),
        h("h1", "chron-hero", n.name),
        h("p", "chron-lede", `${nPicked} moment${nPicked === 1 ? "" : "s"} across ${chapters.length} age${chapters.length === 1 ? "" : "s"}, as the cited texts tell them. The map beside you follows along.`));
    } else if (sub.kind === "era") {
      const era = chapters[0]?.era;
      intro.style.setProperty("--era", ERA_COLOR[era?.id] || "#e8c07d");
      intro.append(
        h("div", "chron-kicker", "Ānanta · The Chronicle · one age"),
        h("h1", "chron-hero", era?.name || ""),
        h("p", "chron-lede", `Every one of its ${nPicked} cited moments, in the order the traditions tell them. ${era?.blurb || ""}`));
    } else {
      intro.append(
        h("div", "chron-kicker", "Ānanta · The Chronicle"),
        h("h1", "chron-hero", "From the lotus to the dark age"),
        h("p", "chron-lede", `The story of the cosmos as the traditions tell it — ${chapters.length} ages, ${nPicked} defining moments, drawn from ${nMoments} cited ones. The map beside you follows along.`),
      );
    }
    const cue = h("div", "chron-cue");
    cue.innerHTML = `<span>Scroll</span><i></i>`;
    const go = h("button", "chron-cta", sub.kind === "person" ? "▶  Play this life" : "▶  Play it as a film");
    go.onclick = () => this.play();
    intro.append(go, cue);
    add(intro, { kind: "intro" });

    chapters.forEach((ch, ci) => {
      const color = ERA_COLOR[ch.era.id] || "#e8c07d";
      // age title card
      const es = h("section", "chron-era");
      es.style.setProperty("--era", color);
      const yuga = ch.era.yuga ? this.graph.get(ch.era.yuga)?.name : null;
      const ai = this.graph.lives.eras.indexOf(ch.era);
      const artNode = (ERA_ART[ch.era.id] || []).map((id) => this.graph.get(id)).find((n) => n?.media?.image && !n.media.related)
        || ch.picked.map((e) => this.graph.get(e.who[0])).find((n) => n?.media?.image);
      if (artNode) {
        const fig = h("figure", "chron-pic chron-era-pic");
        const im = document.createElement("img");
        im.src = "../" + artNode.media.image; im.alt = artNode.name; im.loading = "lazy"; im.decoding = "async";
        fig.appendChild(im);
        const cr = this.ui._artCredit?.(artNode.media);
        if (cr) { cr.classList.add("chron-credit"); fig.appendChild(cr); }
        fig.appendChild(h("figcaption", "chron-era-cap", artNode.name));
        es.appendChild(fig);
      }
      es.append(
        h("div", "chron-num", ROMAN[ai] || String(ai + 1)),
        h("div", "chron-kicker", yuga ? `Age ${ai + 1} · ${yuga}` : `Age ${ai + 1}`),
        h("h2", "chron-era-name", ch.era.name),
        h("p", "chron-lede", ch.era.blurb || ""),
        h("div", "chron-meta", sub.kind === "cosmos" ? `${ch.picked.length} of ${ch.total} moments` : sub.kind === "person" ? `${ch.picked.length} moment${ch.picked.length === 1 ? "" : "s"} of ${this.graph.get(sub.id).name}'s life` : `${ch.total} moments`),
      );
      if (sub.kind === "cosmos" && ch.total > ch.picked.length) {
        const all = h("button", "chron-ghost chron-small chron-all", `See all ${ch.total} moments of this age →`);
        all.onclick = () => this.open(null, { kind: "era", id: ch.era.id });
        es.appendChild(all);
      }
      const ids = [...new Set(ch.picked.flatMap((e) => e.who))].slice(0, 30);
      add(es, { kind: "era", era: ch.era, ids });

      // rail dot
      const dot = h("button", "chron-dot");
      dot.style.setProperty("--era", color);
      dot.style.top = chapters.length === 1 ? "50%" : `${(ci / Math.max(chapters.length - 1, 1)) * 100}%`;
      dot.title = ch.era.name; dot.setAttribute("aria-label", ch.era.name);
      const target = this.sections.length - 1;
      dot.onclick = () => this.goTo(target);
      rail.appendChild(dot);

      for (const ev of ch.picked) add(this._moment(ev, ch.era, color), { kind: "ev", ev, era: ch.era });
    });

    // closing
    const end = h("section", "chron-end");
    const acts = h("div", "chron-acts");
    if (sub.kind === "cosmos") {
      end.append(
        h("div", "chron-kicker", "And the wheel turns"),
        h("h2", "chron-hero chron-hero-sm", "Kali is not the end"),
        h("p", "chron-lede", "In the traditions' telling the ages turn again — Kṛta follows Kali, and the lotus rises once more from Viṣṇu's navel. Every being you met here has its own card, its own life, its own threads."),
      );
      const b1 = h("button", "chron-cta", "✦ Explore the cosmos"); b1.onclick = () => this.close();
      acts.appendChild(b1);
    } else if (sub.kind === "person") {
      const n = this.graph.get(sub.id);
      end.append(h("div", "chron-kicker", "The life, as told"), h("h2", "chron-hero chron-hero-sm", n.name),
        h("p", "chron-lede", "Every name you met along the way has a life of its own — tap any of them above, or step back into the story of the whole cosmos."));
      const b1 = h("button", "chron-cta", `Open ${n.name}'s card`); b1.onclick = () => { this.close(); this.onOpenBeing?.(sub.id); };
      const b3 = h("button", "chron-ghost", "✦ The whole Chronicle"); b3.onclick = () => this.open(null, { kind: "cosmos" });
      acts.append(b1, b3);
      if (this.atlas?.hasJourney?.(sub.id)) { const b4 = h("button", "chron-ghost", "🗺 Follow the journey"); b4.onclick = () => { this.close(); this.atlas.open({ journey: sub.id }); }; acts.appendChild(b4); }
    } else {
      const eras = this.graph.lives.eras, i = eras.findIndex((e) => e.id === sub.id), nx = eras[i + 1];
      end.append(h("div", "chron-kicker", "The age ends"), h("h2", "chron-hero chron-hero-sm", nx ? `Then comes ${nx.name}` : "And the wheel turns"));
      if (nx) { const b1 = h("button", "chron-cta", `${nx.name} →`); b1.onclick = () => this.open(null, { kind: "era", id: nx.id }); acts.appendChild(b1); }
      const b3 = h("button", "chron-ghost", "✦ The whole Chronicle"); b3.onclick = () => this.open(null, { kind: "cosmos" });
      acts.appendChild(b3);
    }
    const b2 = h("button", "chron-ghost", "↺ Begin again"); b2.onclick = () => this.goTo(0);
    acts.appendChild(b2);
    end.appendChild(acts);
    add(end, { kind: "end" });

    root.appendChild(col);
    document.body.appendChild(root);
    Object.assign(this, { root, col, scroller, rail, fill, playBtn: play });

    this._watch();
  }
  // what is in view, how far the reader has come, and a hand that stops the film
  _watch() {
    const scroller = this.scroller;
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
    const L = this.graph.lives, me = this.subject.kind === "person" ? this.subject.id : null;
    const lifeOf = ev.who.find((w) => w !== me && this.graph.get(w) && L.of(w).length > 1);
    if (lifeOf) {
      const more = h("button", "chron-ghost chron-small", `⏳ ${this.graph.get(lifeOf).name}'s life`);
      more.title = `Follow ${this.graph.get(lifeOf).name}'s whole life from this moment`;
      more.onclick = () => this.open(ev.id, { kind: "person", id: lifeOf });
      foot.appendChild(more);
    }
    sec.appendChild(foot);
    return sec;
  }

  // ---------- life ----------
  _hashFor(evId, sub = this.subject) {
    const base = this._key(sub);
    return evId ? base + "/" + evId : base;
  }
  _teardown() {
    this.stop();
    this._reveal?.disconnect(); this._center?.disconnect();
    clearTimeout(this._frameT);
    this.root?.remove(); this.root = null; this._builtKey = null;
  }
  // open(eventId?, subject?) — subject: {kind:"cosmos"} | {kind:"person", id} | {kind:"era", id}
  open(startEventId, subject) {
    if (!this.ready) return;
    if (subject) {
      if (subject.kind === "person" && !this.graph.lives.of(subject.id)?.length) subject = { kind: "cosmos" };
      if (subject.kind === "era" && !this.graph.lives.eras.some((e) => e.id === subject.id)) subject = { kind: "cosmos" };
    }
    const sub = subject || (this.isOpen() ? this.subject : { kind: "cosmos" });
    const key = this._key(sub);
    if (this.isOpen() && !startEventId && key === this._builtKey) return;
    if (this.root && key !== this._builtKey) { const wasOpen = this.isOpen(); this._teardown(); if (wasOpen) this._reopen = true; }
    this.subject = sub;
    if (!this.root) { this._build(); this._builtKey = key; if (this._reopen) { this.root.classList.add("open", "instant"); requestAnimationFrame(() => this.root?.classList.remove("instant")); this._reopen = false; } }
    if (this.engine.mode !== "cosmos") document.querySelector('[data-view="cosmos"]')?.click();
    this.ui.hide?.();
    document.body.classList.add("chron-open");
    this.root.classList.add("open");
    window.addEventListener("keydown", this._onKey, true);
    this.active = -1;
    let start = startEventId ? this.sections.findIndex((s) => s.ev?.id === startEventId) : 0;
    if (start < 0) start = 0;
    const sc0 = this.scroller.scrollTop;
    requestAnimationFrame(() => {
      if (!startEventId && this.scroller.scrollTop !== sc0) return; // the reader already moved
      this.scroller.scrollTo({ top: Math.max(start, 0) ? this.sections[start].node.offsetTop : 0, behavior: "instant" });
      this._activate(Math.max(start, 0), true);
      this._onScroll();
    });
    this.setHash?.(this._hashFor(startEventId));
    this.onSubject?.(this.subject);
  }

  relang() { // told again in the new language, at the same moment
    if (!this.root) return; const at = this.sections[this.active]?.ev?.id, open = this.isOpen();
    if (!open) return this._teardown(); this._builtKey = null; this.open(at, this.subject);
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

  }

  // ---------- the film ----------
  _said(s) { return s?.kind === "ev" ? `${s.ev.title}. ${s.ev.summary || ""}` : s?.kind === "era" ? `${s.era.name}. ${s.era.blurb || ""}` : null; }
  _pause(s) { return s?.kind === "intro" ? 1800 : s?.kind === "era" ? 4200 : 7000; }
  play() {
    if (!this.isOpen()) this.open();
    this.playing = true;
    this.root.classList.add("playing");
    this.playBtn.textContent = "❚❚"; this.playBtn.setAttribute("aria-label", "Pause");
    const tok = ++this._tok;
    const step = async () => {
      if (tok !== this._tok || !this.playing) return;
      const s = this.sections[this.active];
      const text = this._said(s);
      if (text && this.voice?.enabled) await this.voice.speak(text);
      else await new Promise((r) => setTimeout(r, this._pause(s)));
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

  _keydown(e) {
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


