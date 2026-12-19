// app.js — wires the graph, the canvas view engine, and the DOM overlay.
import { dressToolbar } from "./icons.js";
import { setThumb } from "./thumb.js";
import { loadGraph } from "./data.js";
import { ViewEngine, DOMAIN_COLOR } from "./cosmos.js";
import { UI, TYPE_COLOR, typeLabel } from "./ui.js";
import { initIntro } from "./intro.js";
import { AskEngine } from "./ask.js";
import { DeepTime } from "./deeptime.js";
import { Journey } from "./journey.js";
import { Ambient } from "./ambient.js";
import { Voice } from "./voice.js";
import { Story } from "./story.js";
import { Pathfinder } from "./pathfinder.js";
import { Quiz } from "./quiz.js";
import { Preview } from "./preview.js";
import { Lifeline, shareLink } from "./lifeline.js";
import { Compare } from "./compare.js";
import { Chronicle } from "./chronicle.js";
import { Atlas } from "./atlas.js";
import { Pilgrim } from "./pilgrim.js";
import { startPicFit } from "./picfit.js";
import { startFocusManners } from "./focus.js";
import { Gallery } from "./gallery.js";
import { SacredYear, daysUntil, whenWords } from "./year.js";
import { SkyView } from "./skyview.js";
import { WorldsView } from "./worlds.js";
import { HeavensView } from "./heavens.js";
import { ABOUT, Travel } from "./travel.js";
import { Kin } from "./kin.js";
import { Learn } from "./learn.js";
import { Epic } from "./epic.js";
import { initPalette } from "./palette.js";
import { skyAt, moonSVG } from "./sky.js";
import { Script, LANGS, aloud } from "./script.js";
import { devaName, dateLoc } from "./translit.js";
import { Cards } from "./cards.js";
import { Saved, SavedView, Sharer, Onboarding, organizeToolbar, setupCalm, pickSurprise, toast, closeShareModal } from "./welcome.js";

// top-bar thematic lenses — click to isolate & frame a major theme across the cosmos
const LENSES = [
  { key: "yuga",  label: "Yugas" },
  { key: "loka",  label: "Lokas" },
  { key: "place", label: "Sacred Places" },
  { key: "graha", label: "Nine Grahas" },
];

boot();

async function boot() {
  const status = document.getElementById("status");
  let graph;
  try {
    graph = await loadGraph();
  } catch (e) {
    status.textContent = "Failed to load data: " + e.message + "  (run the dev server: node tools/serve.mjs)";
    status.classList.add("error");
    return;
  }
  status.remove();

  const canvas = document.getElementById("stage");
  const lensButtons = new Map(); // theme-lens buttons, kept in sync with the engine's active lens
  const syncLensButtons = (active) => { for (const [k, btn] of lensButtons) btn.classList.toggle("on", k === active); };
  const ui = new UI(graph, { onNavigate: (id) => navigate(id), onHome: () => goHome(), onLocate: (id) => engine.locate(id), onUniverse: (dom) => engine.travelTo(dom) });
  let lifeline = null;
  let atlas = null; // the Sacred Atlas
  let gallery = null; // the Gallery — every cited artwork on one wall
  let skyview = null; // the Living Sky — the real sky, now
  let heavens = null; // the Book of Stars
  let worlds = null;  // the Fourteen Worlds, in depth
  let year = null;    // the Sacred Year — festivals on their true days
  let pilgrim = null; // the Pilgrim's Path — puṇya, ranks, quests, the daily riddle
  startFocusManners();
  startPicFit(); // every framed picture shown whole
  let epic = null; // the great stories, told whole
  let learn = null; // the families of each universe, as a scroll
  let chronicle = null; // the scroll-told Chronicle of the cosmos
  let askRun = null; // set once the Ask box is built — lets #/ask/<question> links run a question // the timeline dock (history of the cosmos / a being's life)
  let preview = null; // glance card (hover / long-press) — created once the engine exists
  const engine = new ViewEngine(canvas, graph, {
    onSelect: (id) => { ui.show(id); setHash("n/" + id); if (lifeline) lifeline.follow(id); },
    onHover: (id) => preview && preview.onHover(id),
    onRoam: (on) => document.body.classList.toggle("roaming", on),
    onExit: () => ui.close(),
    onDismiss: () => { ui.hide(); setHash(""); },
    onGalaxy: (dom) => setHash("u/" + dom),
    onLens: (active) => syncLensButtons(active), // keep the top-bar buttons lit with the active lens
  });
  engine.isPanelOpen = () => ui.isOpen();
  preview = new Preview(graph, engine, ui);
  lifeline = new Lifeline(graph, engine, ui, { onOpen: (id) => engine.locate(id) });
  const compare = new Compare(graph, engine, ui, {
    onOpen: (id) => engine.locate(id),
    onMoment: (id, evId) => openLife(id, evId),
    closeModal: closeShareModal,
  });
  ui.handlers.onCompare = (id) => compare.open(id);
  window.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector(".coach, .share-modal.open")) return;
    if (e.key === "c" || e.key === "C") compare.open(engine.selected);
  });
  engine.insetsFn = () => {
    const tb = document.querySelector(".topbar")?.getBoundingClientRect();
    const ll = document.querySelector(innerWidth <= 760 ? ".utility" : "#lifeline")?.getBoundingClientRect(); // on a phone the tools are the floor
    const pn = document.getElementById("panel");
    const phone = innerWidth <= 760;
    const ch = document.body.classList.contains("chron-open") ? document.querySelector(".chron-col")?.getBoundingClientRect() : null;
    if (ch) return phone ? { top: 10, bottom: innerHeight - ch.top + 10, left: 0, right: 0 } : { top: 20, bottom: 20, left: ch.right + 10, right: 20 };
    return { top: tb ? tb.bottom : 0, bottom: Math.max(ll ? innerHeight - ll.top : 0, (() => { const b = document.querySelector(".travel.on, .tv-tour.on")?.getBoundingClientRect(); return b ? innerHeight - b.top : 0; })(), (() => { const b = document.querySelector(".deeptime.open")?.getBoundingClientRect(); return b ? innerHeight - b.top : 0; })()), left: phone ? 0 : 120,
      right: phone ? 0 : (pn && pn.classList.contains("open") ? pn.offsetWidth + 10 : 0) + (parseFloat(document.documentElement.style.getPropertyValue("--rail")) || 0) };
  };
  if (lifeline.ready) {
    ui.lifeCount = (id) => graph.lives.of(id).length;
    ui.lifeFn = (id) => graph.lives.of(id);
    ui.eraNameFn = (eid) => graph.lives.eras.find((e) => e.id === eid)?.name || "";
    ui.handlers.onMoment = (ev, person) => {
      const who = person && ev.who.includes(person) ? person : (ev.who.find((w) => graph.lives.of(w).length > 1) || ev.who[0]);
      openLife(who, ev.id);
    };
    ui.handlers.onLifeline = (id) => openLife(id);
    // the dock beneath the map stays as a slim launcher; opening it now opens the Chronicle view
    lifeline.open = () => openLife(lifeline.person);
    lifeline.play = () => { openLife(lifeline.person); chronicle?.play(); };
  }
  ui.handlers.onDismiss = () => { engine.selected = null; engine.hover = null; ui.hide(); setHash(""); if (engine.mode === "network" && engine._netOf) setTimeout(() => { if (engine.mode === "network" && !engine.selected) { engine.positions = engine._layoutNetwork(engine._netOf); engine._fitCamera(); } }, 60); };
  // every timeline — a being's life, a moment, the whole history — opens in the Chronicle's chapter view
  function openLife(person, evId) {
    if (!chronicle?.ready) return;
    if (person) pilgrim?.track("timeline", person);
    engine.cancelTour?.();
    ui.close();
    chronicle.open(evId || null, person && graph.lives.of(person).length ? { kind: "person", id: person } : { kind: "cosmos" });
  }
  // glass costs GPU: if this machine can't hold ~30fps with it (twice running, tab visible), keep the look but drop the blur
  (() => {
    let low = 0;
    const sample = () => {
      let n = 0; const t0 = performance.now();
      const tick = () => {
        n++;
        if (performance.now() - t0 < 2500) return requestAnimationFrame(tick);
        if (document.hidden || n < 5) return setTimeout(sample, 4000); // paused, not slow
        if (n / 2.5 < 30) { if (++low >= 2) { document.body.classList.add("lite-glass"); engine.lite = true; } else setTimeout(sample, 1500); }
      };
      requestAnimationFrame(tick);
    };
    setTimeout(sample, 5000);
  })();
  window.__ananta = engine; // debug handle (console inspection only)

  function navigate(id) { engine.focus(id); }
  function goHome() { engine.home(); ui.close(); setHash(""); }

  // ---------- shareable deep-links ----------
  // #/n/<id> opens a node (flown-to, in context) · #/u/<dom> flies to a universe · empty = home.
  // the address we last wrote or acted on: a change event that reports it is only an echo of our own.
  // (A one-shot flag was not enough — two quick writes left one event over, and the views chased each other.)
  let ownHash = location.hash, applying = false;
  function parseHash(h) {
    h = (h || "").replace(/^#\/?/, "").trim();
    if (!h) return null;
    const slash = h.indexOf("/");
    const kind = slash >= 0 ? h.slice(0, slash) : "n";
    // each id segment that names a merged duplicate is redirected to the node it became
    const val = (slash >= 0 ? h.slice(slash + 1) : h).split("/").map(decodeURIComponent).map((seg) => graph.get(seg)?.id || seg).join("/");
    return val ? { kind, val } : null;
  }
  function setHash(frag) {
    const target = "#/" + (frag || "");
    if (location.hash === target) return;
    ownHash = target;
    // moving about inside one full view, or obeying an address just given, adds nothing to the Back button:
    // Back leaves the view in one press
    const view = (x) => { const k = /^#\/([a-z]+)/.exec(x)?.[1]; return /^(chronicle|life|age)$/.test(k) ? "chronicle" : /^(year|atlas|gallery|sky|worlds|stars|learn|epic)$/.test(k) ? k : null; };
    if (applying || (view(target) && view(target) === view(location.hash))) history.replaceState(history.state, "", target);
    else location.hash = target;
  }
  // closing a full view returns to the card that lay beneath it, if one did
  const cardHash = () => (engine.selected && ui.$panel?.classList.contains("open") ? "n/" + engine.selected : "");
  function applyHashString(h) { applying = true; try { followHash(h); } finally { applying = false; } }
  function followHash(h) {
    closeShareModal(); // Back, or another address, puts a share sheet away
    const p = parseHash(h);
    const chronHash = p && (p.kind === "chronicle" || p.kind === "life" || p.kind === "age" || (p.kind === "n" && p.val === "chronicle"));
    if (chronicle?.isOpen() && !chronHash) chronicle.close();
    const learnHash = p && (p.kind === "learn" || (p.kind === "n" && p.val === "learn"));
    if (learn?.isOpen() && !learnHash) learn.close();
    if (learnHash && learn) { ui.close(); learn.open(...(p.kind === "learn" ? p.val.split("/") : [])); return; }
    const epicHash = p && (p.kind === "epic" || (p.kind === "n" && p.val === "epic"));
    if (epic?.isOpen() && !epicHash) epic.close();
    if (epicHash && epic) { ui.close(); epic.open(...(p.kind === "epic" ? p.val.split("/") : [])); return; }
    const galHash = p && (p.kind === "gallery" || (p.kind === "n" && p.val === "gallery"));
    if (gallery?.isOpen() && !galHash) gallery.close();
    if (galHash && gallery?.ready) { ui.close(); gallery.open(p.kind === "gallery" ? p.val : null); return; }
    const skyHash = p && (p.kind === "sky" || (p.kind === "n" && p.val === "sky"));
    if (skyview?.isOpen() && !skyHash) skyview.close();
    if (skyHash && skyview) { ui.close(); skyview.open(p.kind === "sky" ? p.val : null); return; }
    const worldsHash = p && (p.kind === "worlds" || (p.kind === "n" && p.val === "worlds"));
    if (worlds?.isOpen() && !worldsHash) worlds.close();
    if (worldsHash && worlds) { ui.close(); worlds.open(p.kind === "worlds" ? p.val : null); return; }
    const starHash = p && (p.kind === "stars" || (p.kind === "n" && p.val === "stars"));
    if (heavens?.isOpen() && !starHash) heavens.close();
    if (starHash && heavens) { ui.close(); heavens.open(p.kind === "stars" ? p.val : null); return; }
    const yearHash = p && (p.kind === "year" || (p.kind === "n" && p.val === "year"));
    if (year?.isOpen() && !yearHash) year.close();
    if (yearHash && year?.ready) { ui.close(); if (p.kind === "year" && p.val === "me") year.openBirth(); else if (p.kind === "year" && p.val.startsWith("mansions")) year.openMansions(p.val.split("/")[1]); else if (p.kind === "year" && /^today(\/|$)/.test(p.val)) year.openToday(p.val.split("/")[1]); else year.open(p.kind === "year" ? p.val : null); return; }
    const atlasHash = p && (p.kind === "atlas" || (p.kind === "n" && p.val === "atlas"));
    if (atlas?.isOpen() && !atlasHash) atlas.close();
    if (atlasHash && atlas?.ready) {
      ui.close();
      const v = p.kind === "atlas" ? p.val : "";
      if (v.startsWith("j/")) atlas.open({ journey: v.slice(2) });
      else if (v.startsWith("c/")) atlas.open({ circuit: v.slice(2) });
      else atlas.open(v ? { place: v } : null);
      return;
    }
    if (chronHash && chronicle?.ready) {
      ui.close();
      if (p.kind === "life" || p.kind === "age") { const [id, ev] = p.val.split("/"); chronicle.open(ev || null, { kind: p.kind === "life" ? "person" : "era", id }); }
      else chronicle.open(p.kind === "chronicle" ? p.val : null, { kind: "cosmos" });
      return;
    }
    if (!p) { engine.home(); ui.close(); return; }
    if (p.kind === "c") { engine.home(); ui.close(); savedView.open(p.val.split(",")); return; }
    if (p.kind === "m" && lifeline?.ready) { // a shared timeline moment: #/m/<event>[/<person>]
      const [evId, person] = p.val.split("/");
      const ev = graph.lives.events.find((e) => e.id === evId);
      if (ev) { ui.close(); ui.handlers.onMoment(ev, person); return; }
    }
    if (p.kind === "ask" && askRun) { engine.home(); ui.close(); askRun(p.val); return; } // a shared question
    if (p.kind === "journey") { ui.close(); story.playId(p.val); return; } // a shared guided journey
    if (p.kind === "u" && engine.islandCenter && engine.islandCenter.has(p.val)) engine.travelTo(p.val);
    else if (graph.get(p.val)) engine.locate(p.val);   // node: fly to it in context, open panel
    else { engine.home(); ui.close(); }
  }
  window.addEventListener("hashchange", () => {
    if (location.hash === ownHash) return; // our own update — don't re-navigate
    ownHash = location.hash;
    applyHashString(location.hash);
  });

  // the living journey — the cosmos remembers you and lights up as you explore
  const journey = new Journey(graph, {
    onNavigate: (id) => navigate(id),
    onDiscover: (id) => { engine.bloom(id); pilgrim?.track("discover", id); },
  });
  engine.discoveredFn = (id) => journey.isDiscovered(id);
  ui.accentFn = (id) => engine.domainColor(id); // tint the panel by the node's universe
  ui.universeFn = (id) => engine.universeOf(id); // the trail's "Cosmos › <Universe> › …" step
  ui.handlers.onReveal = (id) => { journey.markNode(id); journey.recordVisit(id); pilgrim?.track("open", id); };
  ui.handlers.onVerse = (cite) => { journey.markVerse(cite); pilgrim?.track("verse", cite); };
  ui.discoveredFn = (id) => journey.isDiscovered(id);
  ui.handlers.onUniverse = (dom) => { ui.hide(); engine.travelTo(dom); };

  const ambient = new Ambient();
  const voice = new Voice();
  if (lifeline) lifeline.voice = voice; // ▶ on the timeline reads each moment aloud when Narrate is on
  const story = new Story(graph, engine, ui, voice, {
    onOpen: () => { ui.close(); engine.home(); document.body.classList.add("story-on"); },
    onClose: () => document.body.classList.remove("story-on"),
    say: (t) => toast(t),
  });
  const pathfinder = new Pathfinder(graph, {
    onNavigate: (id) => navigate(id),
    onTour: (path) => engine.tour(path),
    onLocate: (id) => engine.locate(id),
  });
  const quiz = new Quiz(graph, journey, voice, { onNavigate: (id) => navigate(id) });

  const utility = document.getElementById("utility");
  story.mountButton(utility);
  pathfinder.mountButton(utility);
  journey.mountButton(utility);
  quiz.mountButton(utility);
  voice.mountButton(utility);
  ambient.mountButton(utility);

  // ---------- reactions: save beings to your own constellation, share any one ----------
  const saved = new Saved(graph);
  const savedView = new SavedView(graph, saved, ui, { onNavigate: (id) => navigate(id) });
  const sharer = new Sharer(graph, ui);
  ui.savedFn = (id) => saved.has(id);
  ui.handlers.onSave = (id) => saved.toggle(id);
  ui.handlers.onShare = (id) => sharer.open(id);
  engine.savedFn = (id) => saved.has(id);
  const onboarding = new Onboarding(engine);
  const surprise = () => {
    const n = pickSurprise(graph, (id) => journey.isDiscovered(id));
    if (!n) return;
    toast(`⚄ ${n.name}`);
    engine.locate(n.id);
  };
  organizeToolbar(utility, { saved, onSaved: () => savedView.open(), onGuide: () => onboarding.start(null, true), onSurprise: surprise });

  // ---------- The Pilgrim's Path ----------
  pilgrim = new Pilgrim(graph, journey, { onNavigate: (id) => engine.locate(id), soundOn: () => ambient.on });
  pilgrim.mount(utility);
  ui.starFn = (id) => pilgrim.starOf(id);
  quiz.onCorrect = () => pilgrim.track("quiz");

  // ---------- The Chronicle: the whole cosmos told as one scroll ----------
  chronicle = new Chronicle(graph, engine, ui, {
    voice,
    onOpenBeing: (id) => engine.locate(id),
    onMoment: (ev) => ui.handlers.onMoment?.(ev),
    onClose: () => { if (/^#\/(chronicle|life|age)/.test(location.hash)) setHash(cardHash()); },
    setHash: (f) => setHash(f),
  });
  atlas = new Atlas(graph, ui, {
    voice,
    onOpenBeing: (id) => engine.locate(id),
    onClose: () => { if (/^#\/atlas/.test(location.hash)) setHash(cardHash()); },
    visitedFn: (id) => journey.isDiscovered(id),
    onVisit: (id) => { ui.handlers.onReveal?.(id); pilgrim?.track("place", id); },
    onCircuit: (c) => pilgrim?.circuitDone(c),
    setHash: (f) => setHash(f),
  });
  // a full-screen story (atlas / chronicle) stops any map tour still playing underneath
  for (const o of [atlas, chronicle]) { const op = o.open.bind(o); o.open = (...a) => { engine.cancelTour(); return op(...a); }; }
  { const sj = atlas.startJourney.bind(atlas); atlas.startJourney = (id) => { const r = sj(id); if (atlas.mode === "journey") pilgrim.track("atlas", id); return r; }; }
  { const sy = chronicle._sync.bind(chronicle); chronicle._sync = (sec) => { sy(sec); pilgrim.track("chronicle", { key: sec.ev?.id || sec.era?.id || sec.kind, era: sec.ev?.era || sec.era?.id || null }); }; }
  if (atlas.ready) {
    ui.atlasFn = atlas;
    chronicle.atlas = atlas;
    ui.handlers.onAtlas = (arg) => { if (matchMedia("(max-width: 760px)").matches) ui.handlers.onDismiss(); atlas.open(arg); };
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "m" || e.key === "M") && !atlas.isOpen() && !chronicle?.isOpen() && !document.querySelector(".coach, .share-modal.open, .codex.open")) atlas.open();
    });
  } else document.querySelector('[data-view="atlas"]')?.remove();
  // ---------- The Gallery ----------
  gallery = new Gallery(graph, ui, {
    onOpenBeing: (id) => engine.locate(id),
    setHash: (f) => setHash(f),
    onClose: () => { if (/^#\/gallery/.test(location.hash)) setHash(cardHash()); },
  });
  { const gop = gallery.open.bind(gallery); gallery.open = (...a) => { engine.cancelTour(); chronicle?.close(); atlas?.close(); return gop(...a); }; }
  if (gallery.ready) {
    const gb = document.createElement("button");
    gb.className = "tool tool-gallery";
    gb.innerHTML = `<span class="tool-ico">🖼</span><span class="tool-label">Gallery</span>`;
    gb.dataset.tip = `The Gallery — all ${gallery.items.length} cited artworks on one wall (A)`;
    gb.setAttribute("aria-label", "Open the Gallery of cited artworks");
    gb.onclick = () => gallery.open();
    utility.querySelector(".tg-play")?.appendChild(gb);
    ui.galleryFn = gallery;
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "a" || e.key === "A") && !gallery.isOpen() && !chronicle?.isOpen() && !atlas?.isOpen() && !document.querySelector(".coach, .share-modal.open, .codex.open")) gallery.open();
    });
  }
  // ---------- The Living Sky ----------
  skyview = new SkyView(graph, {
    onOpenBeing: (id) => engine.locate(id),
    setHash: (f) => setHash(f),
    onClose: () => { if (/^#\/sky/.test(location.hash)) setHash(cardHash()); },
    labelOf: devaName, isHindi: () => engine.script === "deva",
    say: (t) => toast(t), speak: (t) => voice.speak(t),
  });
  { const so = skyview.open.bind(skyview); skyview.open = (...a) => { engine.cancelTour(); chronicle?.close(); atlas?.close(); gallery?.close(); year?.close(); return so(...a); }; }
  {
    const b = document.createElement("button");
    b.className = "tool tool-sky";
    b.innerHTML = `<span class="tool-ico">☾</span><span class="tool-label">Sky</span>`;
    b.dataset.tip = "The Living Sky — the real stars and planets above you now, each with its story (L)";
    b.setAttribute("aria-label", "Open the Living Sky — the real stars and planets above you now");
    b.onclick = () => skyview.open();
    utility.querySelector(".tg-play")?.prepend(b);
    ui.skyFn = skyview;
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "l" || e.key === "L") && !skyview.isOpen() && !year?.isOpen() && !gallery?.isOpen() && !chronicle?.isOpen() && !atlas?.isOpen() && !document.querySelector(".coach, .share-modal.open, .codex.open")) skyview.open();
    });
  }
  // ---------- The Fourteen Worlds ----------
  worlds = new WorldsView(graph, {
    onOpenBeing: (id) => engine.locate(id),
    setHash: (f) => setHash(f),
    onClose: () => { if (/^#\/worlds/.test(location.hash)) setHash(cardHash()); },
    labelOf: devaName, isHindi: () => engine.script === "deva",
    inSky: (id) => skyview.has(id), toSky: (id) => { worlds.close(); skyview.open(id); },
  });
  ui.worldsFn = worlds;
  {
    const wo = worlds.open.bind(worlds); worlds.open = (...a) => { engine.cancelTour(); chronicle?.close(); atlas?.close(); gallery?.close(); year?.close(); skyview.close(); return wo(...a); };
    const so = skyview.open.bind(skyview); skyview.open = (...a) => { worlds.close(); return so(...a); };
    // beside the tower on the map: the way in
    const door = document.createElement("button"); door.className = "worlds-door"; door.textContent = "❁ Scroll through all the worlds ↓"; door.onclick = () => worlds.open(); document.body.appendChild(door);
    engine.handlers.onWorlds = () => worlds.open();
    let shown = false; // it floats just above the name of the universe, and moves with it
    const follow = () => { if (!shown) return; const p = engine.worldsDoor(), top = (engine.insetsFn?.().top || 60) + 4; const half = door.offsetWidth / 2 + 8, w = innerWidth; door.classList.toggle("on", p.x > 0 && p.x < w && p.y < innerHeight - 150); door.style.transform = `translate(${Math.round(Math.min(Math.max(p.x, half), w - half))}px, ${Math.round(Math.max(p.y - 40, top))}px) translateX(-50%)`; requestAnimationFrame(follow); };
    const show = () => { const on = engine.mode === "cosmos" && !engine.root && !engine.lens && !document.hidden && engine.nearUniverse?.() === "cosmos"; if (on !== shown) { shown = on; door.classList.toggle("on", on); follow(); } }; setInterval(show, 200);
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "w" || e.key === "W") && !document.body.classList.contains("gal-open") && !year?.isOpen() && !chronicle?.isOpen() && !atlas?.isOpen() && !document.querySelector(".coach, .share-modal.open, .codex.open")) worlds.open();
    });
  }
  // ---------- The Book of Stars: the sky behind the map ----------
  engine.firm.isHindi = () => engine.script === "deva";
  heavens = new HeavensView(engine.firm, {
    onOpenBeing: (id) => engine.locate(id), setHash: (f) => setHash(f), toSky: (id) => skyview.open(id),
    nameOf: (id) => { const n = graph.get(id); return !n ? id : engine.script === "deva" ? devaName(n) : n.name; },
    onClose: () => { if (/^#\/stars/.test(location.hash)) setHash(cardHash()); },
  });
  {
    const ho = heavens.open.bind(heavens); heavens.open = (...a) => { engine.cancelTour(); chronicle?.close(); atlas?.close(); gallery?.close(); year?.close(); skyview.close(); worlds.close(); engine.paused ||= engine._byStars = true; return ho(...a); };
    const hc = heavens.close.bind(heavens); heavens.close = () => { if (engine._byStars) { engine.paused = engine._byStars = false; } return hc(); };
    for (const v of [skyview, worlds]) { const o = v.open.bind(v); v.open = (...a) => { heavens.close(); return o(...a); }; }
    engine.handlers.onStar = (id) => { const v = engine.sky.v; heavens.open(id, { ...v }); };
    (window.requestIdleCallback || ((f) => setTimeout(f, 900)))(() => engine.firm.load().catch(() => {}), { timeout: 2500 }); // until then the map keeps its painted stars
    const b = document.createElement("button"); b.className = "tool tool-stars"; b.innerHTML = `<span class="tool-ico">✶</span><span class="tool-label">Stars</span>`;
    b.dataset.tip = "The Book of Stars — all 88 constellations, comets, meteor showers and nebulae (K)"; b.setAttribute("aria-label", "Open the Book of Stars — all 88 constellations, comets and meteor showers"); b.onclick = () => heavens.open(null, engine.sky.v && { ...engine.sky.v });
    utility.querySelector(".tool-sky")?.after(b);
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || ""; if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "k" || e.key === "K") && !document.body.classList.contains("gal-open") && !year?.isOpen() && !chronicle?.isOpen() && !atlas?.isOpen() && !document.querySelector(".coach, .share-modal.open, .codex.open")) b.onclick();
    });
  }
  // ---------- Learn: who is who, family by family; the same families colour the names on the map ----------
  const kin = (engine.kin = new Kin(graph.all(), (n) => engine._domain(n)));
  learn = new Learn(graph, engine, ui, { kin, voice, about: ABOUT, list: [...engine.islandCenter.keys()].sort((a, b) => Object.keys(ABOUT).indexOf(a) - Object.keys(ABOUT).indexOf(b)),
    nameOf: (id) => { const n = graph.get(id); return !n ? id : engine.script === "deva" ? devaName(n) : n.name; },
    onOpenBeing: (id) => engine.locate(id), setHash: (f) => setHash(f),
    onClose: () => { if (/^#\/learn/.test(location.hash)) setHash(cardHash()); },
  });
  window.__learn = learn;
  {
    const lo = learn.open.bind(learn); learn.open = (...a) => { engine.cancelTour(); for (const v of [chronicle, atlas, gallery, year, skyview, worlds, heavens]) if (v?.isOpen?.()) v.close(); return lo(...a); };
    for (const v of [chronicle, atlas, gallery, skyview, worlds, heavens]) { const o = v.open.bind(v); v.open = (...a) => { learn.close(); return o(...a); }; }
    const b = document.createElement("button"); b.className = "tool tool-learn"; b.innerHTML = `<span class="tool-ico">❁</span><span class="tool-label">Learn</span>`;
    b.dataset.tip = "Learn who is who — every universe, family by family, as one scroll (B)"; b.setAttribute("aria-label", "Learn who is who, family by family"); b.onclick = () => learn.open(engine.nearUniverse() || "saints");
    utility.querySelector(".tg-play")?.prepend(b);
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || ""; if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "b" || e.key === "B") && !document.querySelector("body.gal-open, body.chron-open, .coach, .share-modal.open, .codex.open, .yr.open, .atlas.open")) b.onclick();
    });
  }
  // ---------- The great stories (the two epics, the life of Kṛṣṇa, the Goddess), scene by scene, over the land and the field of Kurukṣetra ----------
  epic = new Epic(graph, engine, ui, { kin, voice, nameOf: (id) => { const n = graph.get(id); return !n ? id : engine.script === "deva" ? devaName(n) : n.name; },
    onOpenBeing: (id) => engine.locate(id), setHash: (f) => setHash(f), onClose: () => { if (/^#\/epic/.test(location.hash)) setHash(cardHash()); } });
  epic.atlas = atlas; window.__epic = epic;
  {
    const views = [chronicle, atlas, gallery, skyview, worlds, heavens, learn], eo = epic.open.bind(epic); epic.open = (...a) => { engine.cancelTour(); for (const v of [...views, year]) if (v?.isOpen?.()) v.close(); return eo(...a); };
    for (const v of views) if (v) { const o = v.open.bind(v); v.open = (...a) => { epic.close(); return o(...a); }; }
    const b = document.createElement("button"); b.className = "tool tool-epic"; b.innerHTML = `<span class="tool-ico">➳</span><span class="tool-label">Epics</span>`;
    b.dataset.tip = "The Rāmāyaṇa, the Mahābhārata, the life of Kṛṣṇa and the Goddess, scene by scene (I)"; b.setAttribute("aria-label", "The great stories, scene by scene"); b.onclick = () => epic.open(); utility.querySelector(".tg-play")?.prepend(b);
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || ""; if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "i" || e.key === "I") && !document.querySelector("body.gal-open, body.chron-open, .coach, .share-modal.open, .codex.open, .yr.open, .atlas.open")) b.onclick();
    });
    ui.epicFn = epic; if (gallery) gallery.scenesFn = () => epic.load().then(() => epic.pictures()); setTimeout(() => (window.requestIdleCallback || ((f) => f()))(() => epic.load().catch(() => {})), 6000); // so that cards and search know who is in which scene
  }
  const travel = new Travel(engine, graph, journey, { onLearn: (...a) => learn.open(...a), kin, onMeet: (id) => { engine.cancelTour(); engine.locate(id); }, colors: DOMAIN_COLOR, voice,
    nameOf: (id) => { const n = graph.get(id); return !n ? id : engine.script === "deva" ? devaName(n) : n.name; },
    picture: (n, box) => { const own = () => { box.innerHTML = ui._emblem(n).innerHTML; }; if (!n.media?.image) return own(); const im = document.createElement("img"); im.alt = ""; im.onerror = own; setThumb(im, n.media.image); box.appendChild(im); } });
  { const show = ui.show.bind(ui); ui.show = (id) => { show(id); travel.pager(id, ui.$panel); }; }
  window.__travel = travel;
  SacredYear.prototype.hindiOf = aloud;
  // ---------- The Sacred Year ----------
  year = new SacredYear(graph, {
    cards: new Cards(graph),
    onOpenBeing: (id) => engine.locate(id),
    onStory: (id) => ui.handlers.onStory?.(id),
    onPlace: (id) => atlas?.ready && atlas.open({ place: id }),
    setHash: (f) => setHash(f),
    onClose: () => { if (/^#\/year/.test(location.hash)) setHash(cardHash()); },
    colorOf: (id) => engine.domainColor(id),
  });
  { const yop = year.open.bind(year); year.open = (...a) => { engine.cancelTour(); learn?.close(); epic?.close(); chronicle?.close(); atlas?.close(); gallery?.close(); return yop(...a); }; }
  year.onScene = (key, id) => epic.open(key, id); year.sceneName = (key) => { const name = epic.sceneName(key), id = year.cur?.fest?.id; if (!name) epic.load().then(() => { if (year.isOpen?.() && id && year.cur?.fest?.id === id) year.open(id); }).catch(() => {}); return name; };
  year.onVerse = (cite) => ui.showVerse(cite);
  if (atlas) atlas.yearFn = year;
  if (year.ready) {
    const yb = document.createElement("button");
    yb.className = "tool tool-year";
    yb.innerHTML = `<span class="tool-ico">🪔</span><span class="tool-label">Festivals</span>`;
    yb.dataset.tip = "The Sacred Year — the festivals of the coming year on their true days (Y)";
    yb.setAttribute("aria-label", "Open the Sacred Year — festivals on their true days");
    yb.onclick = () => year.open();
    utility.querySelector(".tg-play")?.appendChild(yb);
    const tb = document.createElement("button"); // the day itself, one tap away
    tb.className = "tool tool-today";
    tb.innerHTML = `<span class="tool-ico">☀</span><span class="tool-label">Today</span>`;
    tb.dataset.tip = "Today's Pañcāṅga — sunrise, tithi, nakṣatra, the hours and a verse";
    tb.setAttribute("aria-label", "Today's Pañcāṅga and verse");
    tb.onclick = () => year.openToday();
    yb.before(tb);
    const bb = document.createElement("button"); // your own birthday: star, signs and lunar birthday
    bb.className = "tool tool-birth"; bb.innerHTML = `<span class="tool-ico">✦</span><span class="tool-label">Birth star</span>`;
    bb.dataset.tip = "Your birth star and zodiac signs, from your date of birth"; bb.setAttribute("aria-label", "Your birth star and zodiac signs, from your date of birth");
    bb.onclick = () => year.openBirth(); utility.querySelector(".tg-play")?.prepend(bb);
    ui.yearFn = year;
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "y" || e.key === "Y") && !year.isOpen() && !gallery?.isOpen() && !chronicle?.isOpen() && !atlas?.isOpen() && !document.querySelector(".coach, .share-modal.open, .codex.open")) year.open();
    });
  }
  if (chronicle.ready) {
    const cb = document.createElement("button");
    cb.className = "tool tool-chronicle";
    cb.innerHTML = `<span class="tool-ico">✦</span><span class="tool-label">Chronicle</span>`;
    cb.dataset.tip = "The Chronicle — the whole cosmos told as one scroll, the map following along (H)";
    cb.setAttribute("aria-label", "Open the Chronicle — the story of the cosmos as one scroll");
    cb.onclick = () => chronicle.open();
    utility.querySelector(".tg-play")?.prepend(cb);
    window.addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "h" || e.key === "H") && !chronicle.isOpen() && !document.querySelector(".coach, .share-modal.open, .codex.open")) chronicle.open();
    });
    const ic = document.getElementById("enter-chron");
    if (ic) ic.addEventListener("click", (e) => { e.stopPropagation(); window.__wantChron = true; document.getElementById("enter")?.click(); setTimeout(() => { chronicle.open(); window.__wantChron = false; }, 900); });
  } else document.getElementById("enter-chron")?.remove();


  // let the info panel read itself aloud and launch a story of the open node
  ui.handlers.onSpeak = (text) => voice.speak(text, { force: true });
  ui.handlers.onStory = (id) => story.tellNode(id);
  ui.voiceFn = () => voice;
  quiz._uiEmblem = (n) => ui._emblem(n); // reuse the rich emblem art (no initial → no spoiler)

  // keep the chrome stacked cleanly whatever the header wraps to: crumb trail under the
  // header, the minimap under the trail, the legend under the minimap
  const topbarEl = document.querySelector(".topbar"), crumbEl = document.querySelector(".crumbbar");
  const railEl = utility.querySelector(".tool-rail");
  function layoutChrome() {
    const rs = document.documentElement.style;
    // the named tools stand in a rail down the right side; the card and the timeline make room for it
    const rail = window.innerWidth > 760 ? Math.round(railEl.getBoundingClientRect().width) + 10 : 0;
    rs.setProperty("--rail", rail + "px");
    rs.setProperty("--topbar-h", Math.round(topbarEl.getBoundingClientRect().bottom) + "px");
    const cb = crumbEl.getBoundingClientRect();
    const mmTop = Math.round(cb.bottom + 10);
    engine.minimapTop = mmTop;
    rs.setProperty("--legend-top", (window.innerWidth > 760 ? mmTop + 150 + 38 : 120) + "px");
  }
  if (window.ResizeObserver) { const ro = new ResizeObserver(layoutChrome); ro.observe(topbarEl); ro.observe(utility); ro.observe(railEl); }
  window.addEventListener("resize", layoutChrome);
  layoutChrome();

  const brand = document.querySelector(".brand");
  if (brand) { brand.style.cursor = "pointer"; brand.title = "Back to the cosmos"; brand.onclick = goHome; }

  // keyboard: "/" jumps to search · Esc / Backspace steps back up the trail (then out to the cosmos)
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const typing = tag === "INPUT" || tag === "TEXTAREA";
    if (e.key === "/" && !typing) { e.preventDefault(); ui.$search.focus(); return; }
    if (document.querySelector(".coach, .share-modal.open")) return; // a dialog owns the keys
    // keyboard travel across the canvas: arrows pan, + / − zoom
    const onCanvas = !typing && (e.target === document.body || e.target === canvas);
    if (onCanvas && !e.ctrlKey && !e.metaKey) {
      const pan = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (pan) { e.preventDefault(); engine.reducedMotion ? engine.nudge(pan[0], pan[1]) : engine.hold(e.key, [pan[0], pan[1], 0]); return; }
      if (e.key === "+" || e.key === "=") { e.preventDefault(); engine.reducedMotion ? engine.nudge(0, 0, 1.35) : engine.hold("zoom", [0, 0, 1]); return; }
      if (e.key === "-" || e.key === "_") { e.preventDefault(); engine.reducedMotion ? engine.nudge(0, 0, 1 / 1.35) : engine.hold("zoom", [0, 0, -1]); return; }
    }
    if (e.key === "Escape" && lifeline?.isOpen()) return; // Esc first folds the timeline away (lifeline.js handles it)
    if ((e.key === "Escape" || e.key === "Backspace") && !typing) {
      if (e.key === "Backspace") e.preventDefault();
      const t = ui.trail;
      if (t && t.length > 1) navigate(t[t.length - 2]);
      else if (engine.mode === "cosmos" && engine.root) engine.travelTo(engine._domain(graph.get(engine.root) || {})); // one step back at a time: being, universe, whole sky
      else goHome();
    }
  });
  window.addEventListener("keyup", (e) => engine.letGo(/^[-+=_]$/.test(e.key) ? "zoom" : e.key));
  for (const ev of ["blur", "mousedown", "focusin"]) window.addEventListener(ev, () => engine.letGo());

  // Go anywhere — Ctrl/⌘ + K reaches every view, tool, being and festival
  const palette = initPalette({ graph, navigate, year, find: (score) => epic.find(score), recent: () => (journey.state.history || []).filter((id) => id !== engine.selected), extras: [
    { ico: "✧", label: "Guided journeys", sub: "Short paths through the map, a few minutes each", run: () => story.openChooser() },
    ...(graph.tours || []).map((t) => ({ ico: t.icon, label: t.title, sub: "Guided journey · " + t.subtitle, run: () => story.playTour(t) })),
    ...(year?.ready ? [{ ico: "☀", label: "Today's Pañcāṅga", sub: "Sunrise, tithi, nakṣatra, yoga, karaṇa and the hours of any day — for your place", run: () => year.openToday() }] : []),
    ...(year?.ready ? [{ ico: "☾", label: "The 27 Mansions", sub: "The Moon's road through the nakṣatras — their deities, who was born under each, and where the Moon is now", run: () => year.openMansions() }] : []),
    ...(year?.ready ? [{ ico: "✦", label: "Your birth star and zodiac signs", sub: "From your date of birth: The nakṣatra, tithi and lunar month you were born under — and your next lunar birthday", run: () => year.openBirth() }] : []),
    ...(atlas?.ready ? [{ ico: "📍", label: "Sacred places near me", sub: "The Atlas finds the holy places closest to you — your location stays on this device", run: () => { atlas.open(); setTimeout(() => document.querySelector(".at-near-btn")?.click(), 700); } }] : []),
    { ico: "⌂", label: "Home — the whole cosmos", sub: "Back out to every galaxy (Esc)", run: () => goHome() },
    { ico: "❁", label: "Learn who is who", sub: "Every universe, family by family, as one scroll (B)", key: "B", run: () => learn.open(engine.nearUniverse() || "saints") },
    { ico: "➤", label: "All the universes", sub: "Choose any of the eleven and fly there (U)", key: "U", run: () => travel.openList() },
    { ico: "⌕", label: "Search", sub: "Find a being by name (/)", key: "/", run: () => ui.$search.focus() },
    { ico: "⌨", label: "Keyboard shortcuts", sub: "Every key at a glance (?)", key: "?", run: () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "?" })) },
    { ico: "अ", label: "Language: English, Hindi, Hinglish", sub: "Change the language of the whole site (D)", key: "D", run: () => document.querySelector(".tool-script")?.click() },
    { ico: "◐", label: "Zen", sub: "Hide every control — just the sky (Z)", key: "Z", run: () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "z" })) },
  ] });
  window.__palette = palette;
  { // a quiet "Ctrl K" hint inside the search box (desktop): click it, or press it, to go anywhere
    const sb = document.querySelector(".searchbox");
    if (sb && !window.matchMedia("(pointer: coarse)").matches) {
      const k = document.createElement("button"); k.className = "search-k"; k.type = "button";
      k.innerHTML = `<kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"}</kbd><kbd>K</kbd>`;
      k.title = "Go anywhere — any view, being or festival"; k.setAttribute("aria-label", "Go anywhere (Ctrl K)");
      k.onclick = () => palette.open();
      sb.appendChild(k);
      ui.$search.addEventListener("input", () => k.classList.toggle("hide", !!ui.$search.value));
    }
  }
  { // phones: the toolbar keeps the essentials; everything else is one tap away under "More"
    const mb = document.createElement("button");
    mb.className = "tool tool-more";
    mb.innerHTML = `<span class="tool-ico">⋯</span><span class="tool-label">More</span>`;
    mb.dataset.tip = "Everything — every view, tool and festival (Ctrl K)";
    mb.setAttribute("aria-label", "More — every view and tool");
    mb.onclick = () => palette.open({ focus: !window.matchMedia("(max-width: 760px)").matches });
    utility.appendChild(mb);
  }
  // every tool with its own drawing, in three families: yours, to learn from, to explore
  dressToolbar(utility, { onAsk: () => { const k = document.getElementById("ask"), inp = k?.querySelector("input"); k?.classList.remove("mini"); inp?.focus(); } });

  // deep-time ribbon (opens with the Timeline view)
  const deeptime = new DeepTime(graph, {
    onEpoch: (id) => engine.setEpoch(id),
    onPick: (id) => navigate(id),
    onClose: () => { engine.epoch = null; },
  });

  // the 3D universe (lazy-loaded; a Three.js fetch failure must not break the 2D app)
  const stage2d = document.getElementById("stage");
  let c3d = null, in3d = false;
  async function enter3D(btn) {
    deeptime.close();
    in3d = true;
    engine.paused = true;
    stage2d.style.display = "none";
    try {
      if (!c3d) {
        const mod = await import("./cosmos3d.js");
        c3d = new mod.Cosmos3D(graph, engine.mandala, {
          onSelect: (id) => { ui.show(id); },
          domainColor: (id) => engine.domainColor(id),
        });
      }
      c3d.start();
    } catch (e) {
      in3d = false; engine.paused = false; stage2d.style.display = "";
      if (c3d) c3d.stop();
      btn.classList.remove("on");
      document.querySelector('[data-view="cosmos"]').classList.add("on");
      engine.setMode("cosmos");
      const t = document.createElement("div");
      t.className = "toast";
      t.textContent = "The 3D universe needs Three.js from the network, which couldn't be reached. The 2D cosmos is unaffected.";
      document.body.appendChild(t);
      setTimeout(() => t.remove(), 6000);
      console.warn("3D load failed:", e);
    }
  }
  function leave3D() {
    if (c3d) c3d.stop();
    if (in3d) { in3d = false; engine.paused = false; stage2d.style.display = ""; }
  }

  // view toggles
  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.onclick = () => {
      if (btn.dataset.view === "atlas") { atlas?.open(); return; }
      document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("on", b === btn));
      const v = btn.dataset.view;
      if (v === "3d") { enter3D(btn); return; }
      leave3D();
      engine.setMode(v);
      if (v === "network" && !engine.selected) navigate((journey.state.history || []).find((id) => graph.get(id)) || "vishnu"); // it is always somebody's network
      if (v === "timeline") { if (engine.selected) ui.handlers.onDismiss(); deeptime.open(); }
      else deeptime.close();
    };
  });

  // thematic lenses — isolate & frame a major theme (Yugas, Lokas, Sacred Places, Nine Grahas)
  const filterBar = document.getElementById("filters");
  LENSES.forEach(({ key, label }) => {
    const b = document.createElement("button");
    b.className = "filter"; b.textContent = label;
    b.onclick = () => { if (key === "loka") { ui.close(); worlds.open(); return; } engine.setLens(key); ui.close(); }; // onLens syncs the button highlight
    lensButtons.set(key, b);
    filterBar.appendChild(b);
  });

  // back button
  document.getElementById("back").onclick = () => {
    if (ui.trail.length > 1) { ui.trail.pop(); navigate(ui.trail[ui.trail.length - 1]); }
    else goHome();
  };

  // legend
  buildLegend();
  // the living sky: today's tithi and the Moon's nakṣatra, at the head of the side bar
  const mountSky = () => {
    const lg = document.getElementById("legend"); if (!lg) return;
    let box = lg.querySelector(".sky"); if (!box) { box = document.createElement("div"); box.className = "sky"; lg.insertBefore(box, lg.children[1] || null); }
    const s = skyAt(new Date());
    const nk = graph.get(s.nakshatra);
    box.innerHTML = "";
    const top = document.createElement("div"); top.className = "sky-top";
    top.innerHTML = moonSVG(s, 26);
    const txt = document.createElement("div"); txt.className = "sky-txt";
    const t1 = document.createElement("button"); t1.className = "sky-tithi"; t1.textContent = `${s.paksha} ${s.tithi}`; t1.title = "Today's Pañcāṅga — sunrise, tithi, nakṣatra and the hours"; t1.onclick = () => year?.ready && year.openToday();
    const t2 = document.createElement("button"); t2.className = "sky-nk";
    t2.textContent = `Moon in ${nk ? nk.name : s.nakshatra}`;
    t2.title = "Tonight's lunar mansion — open it on the map";
    t2.onclick = () => engine.locate(s.nakshatra);
    txt.append(t1, t2); top.appendChild(txt); box.appendChild(top);
    // the mansion's presiding deity (Taittirīya Brāhmaṇa 3.1) — tonight's god, one tap away
    const lords = graph.neighbors(s.nakshatra).filter((x) => x.edge.relation === "presided_by" && x.dir === "out").map((x) => x.node);
    if (lords.length) {
      const ld = document.createElement("div"); ld.className = "sky-lord";
      ld.append(document.createTextNode("ruled by "));
      lords.forEach((n, i) => {
        if (i) ld.append(document.createTextNode(" & "));
        const b = document.createElement("button"); b.textContent = n.name.replace(/^The /, "the "); b.title = `${n.name} presides over ${nk ? nk.name : "tonight's mansion"} — open on the map`;
        b.onclick = () => engine.locate(n.id); ld.appendChild(b);
      });
      box.appendChild(ld);
    }
    if (s.observance) { const o = document.createElement("div"); o.className = "sky-obs"; o.textContent = s.observance; box.appendChild(o); }
    // beings whose festival falls within three days glow softly on the map
    const near = new Set();
    if (year?.ready) for (const e of year.events()) { if (daysUntil(e.date) > 3) break; e.fest.nodes.forEach((id) => near.add(id)); }
    engine.festFn = near.size ? (id) => near.has(id) : null;
    // the next great festival, one tap from the Sacred Year
    const nf = year?.ready ? year.next() : null;
    if (nf) {
      const dd = daysUntil(nf.date);
      const fb = document.createElement("button"); fb.className = "sky-fest" + (dd === 0 ? " now" : "");
      fb.innerHTML = `<span>🪔 ${dd === 0 ? (graph.hindi ? "आज" : "Today") : (graph.hindi ? "आगामी" : "Next")}: ${graph.fest(nf.fest, "name").split(" · ")[0]}</span><i>${dd === 0 ? "" : whenWords(dd)}</i>`;
      fb.title = graph.hindi ? `${graph.fest(nf.fest, "name")}: ${nf.date.toLocaleDateString(dateLoc(), { weekday: "long", day: "numeric", month: "long" })}। पवित्र वर्ष खोलें (Y)` : `${nf.fest.name} — ${nf.date.toLocaleDateString(dateLoc(), { weekday: "long", day: "numeric", month: "long" })}. Open the Sacred Year (Y)`;
      fb.onclick = () => year.open(nf.fest.id);
      box.appendChild(fb);
    }
    box.title = `Tithi ${s.tithiIndex} of 30 · computed in your browser (Lahiri ayanāṃśa) — near a boundary it may be off by a few minutes`;
    // phones: the side bar is hidden, so the moon rides in the timeline bar
    const bar = document.querySelector(".ll-bar");
    if (bar) {
      let mb = bar.querySelector(".ll-moon");
      if (!mb) { mb = document.createElement("button"); mb.className = "ll-moon"; bar.insertBefore(mb, bar.querySelector(".ll-ctrl")); }
      mb.innerHTML = moonSVG(s, 22);
      const label = `${s.paksha} ${s.tithi} · Moon in ${nk ? nk.name : s.nakshatra}${lords.length ? ", ruled by " + lords.map((n) => n.name.replace(/^The /, "the ")).join(" & ") : ""}${s.observance ? " · " + s.observance : ""}`;
      mb.title = label; mb.setAttribute("aria-label", label);
      mb.onclick = () => { if (year?.ready) year.openToday(); else { toast("☾ " + label); engine.locate(s.nakshatra); } };
    }
  };
  mountSky(); setInterval(mountSky, 10 * 60 * 1000);
  // Roman ⇄ Devanāgarī: map labels transliterate, the interface's fixed words switch to Hindi
  engine.devaFn = devaName;
  const scriptBtn = document.createElement("button");
  scriptBtn.className = "tool tool-script";
  const script = new Script(engine, { onChange: (m) => {
    const l = LANGS.find((x) => x[0] === m);
    scriptBtn.innerHTML = `<span class="tool-ico">${l[2]}</span><span class="tool-label">${l[1]}</span>`;
    scriptBtn.dataset.tip = "English, हिंदी or Hinglish (D)"; scriptBtn.setAttribute("aria-label", `Language: ${l[1]}. Change it`);
  } });
  scriptBtn.classList.add("lang-menu"); scriptBtn.setAttribute("aria-haspopup", "menu"); scriptBtn.setAttribute("aria-expanded", "false");
  let langMenu = null;
  const closeLang = (back) => { if (!langMenu) return; langMenu.remove(); langMenu = null; scriptBtn.setAttribute("aria-expanded", "false"); document.removeEventListener("pointerdown", outside, true); if (back) scriptBtn.focus(); };
  const outside = (e) => { if (!langMenu?.contains(e.target) && !scriptBtn.contains(e.target)) closeLang(); };
  const openLang = () => {
    if (langMenu) return closeLang(); langMenu = ael("div", "lang-pop lang-menu"); langMenu.setAttribute("role", "menu"); langMenu.setAttribute("aria-label", "Language");
    const say = { latin: "The original", deva: "देवनागरी में", hing: "Hindi, English letters mein" };
    for (const [id, name, ico] of LANGS) {
      const b = ael("button", id === script.mode ? "on" : ""); b.setAttribute("role", "menuitemradio"); b.setAttribute("aria-checked", String(id === script.mode));
      b.append(ael("i", null, ico), ael("b", null, name), ael("span", null, say[id])); b.onclick = () => { closeLang(true); script.set(id); }; langMenu.appendChild(b);
    }
    langMenu.addEventListener("keydown", (e) => { const l = [...langMenu.children], i = l.indexOf(document.activeElement); if (e.key === "Escape") { e.stopPropagation(); closeLang(true); } else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); l[(i + (e.key === "ArrowDown" ? 1 : l.length - 1)) % l.length].focus(); } });
    document.body.appendChild(langMenu); const r = scriptBtn.getBoundingClientRect();
    if (r.width) { langMenu.style.top = r.bottom + 8 + "px"; langMenu.style.left = Math.max(8, Math.min(innerWidth - langMenu.offsetWidth - 8, r.left)) + "px"; } else langMenu.classList.add("mid"); // on a phone it is opened from More
    scriptBtn.setAttribute("aria-expanded", "true"); document.addEventListener("pointerdown", outside, true); langMenu.querySelector(".on")?.focus();
  };
  scriptBtn.onclick = openLang;
  { // Hindi brings the descriptions with it; whatever is open is told again in the new tongue
    const labelled = script.onChange; let told = script.mode;
    script.onChange = async (m) => {
      labelled(m);
      const was = told; told = m; await graph.setHindi(m !== "latin");
      if (was === m) return;
      mountSky(); if (askRun?.last && document.querySelector("#ask-answer.open")) askRun(askRun.last); learn.relang(); epic.load().catch(() => {}).then(() => { epic.relang(); gallery?.relang(); }); deeptime.relabel(); lifeline?.relang?.(); chronicle?.relang?.();
      if (year?.isOpen?.() && year.mode !== "today" && year.mode !== "birth") year.open(year.cur?.fest?.id);
      if (document.querySelector("#panel.open") && ui.current) { const y = ui.$panel.scrollTop; ui.show(ui.current); ui.$panel.scrollTop = y; }
      if (year?.isOpen?.() && year.mode === "today") year._limbs();
    };
    voice.onNoHindi = () => toast("This device has no Hindi voice to read with");
  }
  script.onChange(script.mode);
  const guideBtn = document.querySelector(".utility .tool-guide");
  if (guideBtn) guideBtn.before(scriptBtn); else document.querySelector(".utility")?.appendChild(scriptBtn);
  window.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "d" || e.key === "D") script.toggle();
  });
  setupCalm({ engine, journey, graph, onSurprise: surprise, onGuide: () => onboarding.start(null, true),
    onSave: (id) => {
      const b = document.querySelector("#panel.open .node-save");
      if (b) b.click(); else saved.toggle(id);
      toast(saved.has(id) ? "★ Saved to your constellation" : "Removed from your constellation");
    } });
  // image-credits link (lives in scope where `ui` is available)
  const _legendEl = document.getElementById("legend");
  if (_legendEl) {
    const verseBtn = document.createElement("button");
    verseBtn.className = "legend-credits";
    verseBtn.textContent = "📖 Verse Hall";
    verseBtn.onclick = () => ui.showVerseHall();
    _legendEl.appendChild(verseBtn);

    const creditsBtn = document.createElement("button");
    creditsBtn.className = "legend-credits";
    creditsBtn.textContent = "✦ Image credits";
    creditsBtn.onclick = () => ui.showCredits();
    _legendEl.appendChild(creditsBtn);
  }
  ui.voiceFn = ui.voiceFn || (() => null);

  // Ask the cosmos
  const ask = new AskEngine(graph, { sky: () => skyAt(new Date()) }); ask.epic = epic;
  if (atlas?.ready) ask.atlas = atlas;
  if (year?.ready) ask.year = year;
  buildAsk();

  function buildAsk() {
    const form = document.getElementById("ask-form");
    const input = document.getElementById("ask-input");
    const box = document.getElementById("ask-answer");
    const EXAMPLES = [
      "Who are Śiva's children?", "When did Arjuna win Draupadī?", "Where did Rāma and Hanumān meet?",
      "How is Hanumān connected to Bhīma?", "Family of Kṛṣṇa", "Who slew Rāvaṇa?", "The dice game",
      "How was Gaṇeśa born?", "Where did Rāma go?", "Avatāras of Viṣṇu", "What is today's tithi?",
      "Compare Karṇa and Arjuna", "Life of Sītā", "Who worships Śiva?", "Surprise me", "When is Diwali?", "What is the next festival?", "What is my birth star?", "When is the next Ekādaśī?", "When is sunrise today?", "Where is Saturn in the sky?", "Show me the Seven Sages",
      "Who is the goddess of wealth?", "Who taught Arjuna?", "List the twelve jyotirliṅgas", "Who came first, Rāma or Kṛṣṇa?", "Who are the Pāṇḍavas?",
    ];
    const EXAMPLES_HI = ["राम के पिता कौन थे?", "रावण को किसने मारा?", "हनुमान और भीम का क्या रिश्ता है?", "कृष्ण का परिवार", "धन की देवी कौन हैं?", "अर्जुन के गुरु कौन थे?", "कर्ण और अर्जुन की तुलना", "राम और हनुमान कहाँ मिले?", "गणेश का जन्म कैसे हुआ?", "शिव के कितने पुत्र हैं?", "सीता का जीवन", "पांडव कौन हैं?", "विष्णु के अवतार", "दिवाली कब है?", "अगला उत्सव कौन सा है?", "आज की तिथि क्या है?", "मेरा जन्म-नक्षत्र क्या है?", "महाभारत किसने लिखी?", "कुछ भी दिखाओ"];
    const examples = () => (graph.hindi ? EXAMPLES_HI : EXAMPLES);
    const recent = () => { try { return JSON.parse(localStorage.getItem("ananta.askHistory") || "[]"); } catch (e) { return []; } };
    const remember = (q) => { try { localStorage.setItem("ananta.askHistory", JSON.stringify([q, ...recent().filter((x) => x !== q)].slice(0, 6))); } catch (e) {} };

    // the box teaches by example: a new suggestion in the placeholder every few seconds
    let exI = Math.floor(Math.random() * EXAMPLES.length);
    setInterval(() => { if (document.activeElement !== input && !input.value && !document.getElementById("ask").classList.contains("mini")) { exI = (exI + 1) % examples().length; input.placeholder = `Ask the cosmos — e.g. ${examples()[exI]}`; } }, 6000);

    const run = (q, shown) => { // `shown`: the question as its button put it, in the reader's language
      q = (q || "").trim();
      if (!q) return;
      input.value = shown || q; run.last = q;
      remember(q);
      const ans = ask.ask(q);
      renderAnswer(ans);
      if (ans.autoAction) doAction(ans.autoAction);
      else if (ans.kind === "moments" && ans.actions[0]?.type === "moment") engine.frame(ans.path);
      else if (ans.path.length > 1) engine.tour(ans.path);
      else if (ans.path.length === 1) navigate(ans.path[0]);
      if (voice.enabled) voice.speak([ans.headline, ans.lead].filter(Boolean).map((t) => (graph.hindi ? aloud(t) : t)).join(graph.hindi ? "। " : ". ").slice(0, 400));
    };
    form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); if (input.value.trim()) pilgrim?.track("ask"); });
    askRun = run;
    // ask aloud, where the browser can listen (its own speech service does the hearing, not this site)
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (Rec) {
      const mic = ael("button", "ask-mic"); mic.type = "button"; mic.setAttribute("aria-label", "Ask aloud"); mic.setAttribute("aria-pressed", "false");
      mic.title = "Ask aloud. Your browser's own speech service turns your words into text; on some browsers that happens online";
      mic.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
      let rec = null;
      const done = () => { rec = null; mic.classList.remove("on"); mic.setAttribute("aria-pressed", "false"); };
      mic.onclick = () => {
        if (rec) { rec.stop(); return; }
        voice.cancel?.();
        rec = new Rec(); rec.lang = engine.script === "deva" ? "hi-IN" : "en-IN"; rec.interimResults = true;
        mic.classList.add("on"); mic.setAttribute("aria-pressed", "true"); input.value = "";
        rec.onresult = (e) => { const r = e.results[e.results.length - 1]; input.value = r[0].transcript; if (r.isFinal) { run(input.value); pilgrim?.track("ask"); } };
        rec.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed") toast("The microphone is off for this site. You can still type"); else if (e.error !== "aborted") toast("I didn't catch that. Try again, or type it"); done(); };
        rec.onend = done;
        try { rec.start(); } catch { done(); }
      };
      document.getElementById("ask-send").before(mic);
    }

    // an empty box shows things to try, and what you asked before
    input.addEventListener("focus", () => { if (!input.value.trim() && !box.classList.contains("open")) renderStarter(); });
    input.addEventListener("input", () => { if (!input.value.trim() && box.dataset.mode === "starter") renderStarter(); });

    function shell(title) {
      box.innerHTML = "";
      const head = ael("div", "ask-head");
      head.appendChild(ael("div", "ask-title", title));
      const x = ael("button", "ask-x", "✕");
      x.title = "Close"; x.onclick = () => { box.classList.remove("open"); engine.cancelTour(); voice.cancel?.(); };
      head.appendChild(x);
      box.appendChild(head);
    }
    function chips(list, cls = "ask-chip ask-q") {
      const s = ael("div", "ask-sugg");
      for (const q of list) { const c = ael("button", cls, q); c.onclick = () => run(q, c.textContent); s.appendChild(c); }
      return s;
    }
    function renderStarter() {
      shell("Ask anything about the cosmos");
      box.dataset.mode = "starter";
      box.appendChild(ael("div", "ask-lead", "Family, lives, meetings, slayings, avatāras, how two beings connect, a moment by name, today's sky — every answer cited."));
      const r = recent();
      if (r.length) { box.appendChild(ael("div", "ask-group", "You asked")); box.appendChild(chips(r.slice(0, 4), "ask-chip ask-q ask-recent")); }
      box.appendChild(ael("div", "ask-group", "Try"));
      const pick = [...examples()].sort(() => Math.random() - 0.5).slice(0, 6);
      box.appendChild(chips(pick));
      box.classList.add("open");
      document.getElementById("ask").classList.remove("mini");
    }

    function doAction(a) {
      if (a.type === "lifeline") openLife(a.id);
      else if (a.type === "moment") openLife(a.id, a.ev);
      else if (a.type === "compare") compare.open(a.a, a.b);
      else if (a.type === "frame") engine.frame(a.ids);
      else if (a.type === "atlas" && atlas?.ready) atlas.open({ place: a.id });
      else if (a.type === "atlas-journey" && atlas?.ready) atlas.open({ journey: a.id });
      else if (a.type === "open") navigate(a.id);
      else if (a.type === "sky") skyview.open(a.id);
      else if (a.type === "epic") epic.open(a.id, a.scene);
      else if (a.type === "worlds") worlds.open(a.id);
      else if (a.type === "stars") heavens.open(a.id);
      else if (a.type === "year" && year?.ready) { if (a.id === "me") year.openBirth(); else if (String(a.id).startsWith("mansions")) year.openMansions(a.id.split("/")[1]); else if (/^today(\/|$)/.test(a.id || "")) year.openToday(a.id.split("/")[1]); else year.open(a.id); }
    }

    function thumb(id) {
      const n = graph.get(id);
      const t = ael("span", "ask-thumb");
      if (n?.media?.image) { const im = document.createElement("img"); im.alt = ""; im.loading = "lazy"; setThumb(im, n.media.image); t.appendChild(im); }
      else t.textContent = (n?.name || "?").replace(/[^A-Za-zĀ-ž]/g, "").charAt(0);
      return t;
    }

    function renderAnswer(ans) {
      shell(ans.headline);
      box.dataset.mode = "answer";
      if (ans.note) box.appendChild(ael("div", "ask-note ask-reading", ans.note));
      if (ans.kind === "summary" && ans.image) {
        const fig = ael("div", "ask-hero");
        const im = document.createElement("img"); im.src = "../" + ans.image; im.alt = ans.headline; im.loading = "lazy";
        fig.appendChild(im); box.appendChild(fig);
      }
      if (ans.facts && ans.facts.length) box.appendChild(ael("div", "ask-facts", ans.facts.join(" · ")));
      if (ans.lead) box.appendChild(ael("div", "ask-lead", ans.lead));
      if (ans.cites && ans.cites.length) box.appendChild(citeRow(ans.cites));
      if (ans.actions && ans.actions.length) {
        const row = ael("div", "ask-actions");
        for (const a of ans.actions) { const b = ael("button", "ask-act", a.label); b.onclick = () => doAction(a); row.appendChild(b); }
        box.appendChild(row);
      }

      let lastGroup = null;
      for (const ln of ans.lines) {
        if (ln.group && ln.group !== lastGroup) { box.appendChild(ael("div", "ask-group", ln.group)); lastGroup = ln.group; }
        const row = ael("div", "ask-line" + (ln.eventId ? " ask-ev" : ""));
        const b = ael("button", "ask-node");
        if (ln.eventId) {
          b.appendChild(ael("span", "ask-evmark", "⏳"));
          const t = ael("span", "ask-ntext"); t.appendChild(ael("span", "", ln.text)); if (ln.sub) t.appendChild(ael("span", "ask-sub", ln.sub)); b.appendChild(t);
          b.title = "Open this moment in the timeline";
          b.onclick = () => doAction({ type: "moment", id: ln.person, ev: ln.eventId });
        } else {
          if (ln.nodeId) b.appendChild(thumb(ln.nodeId));
          const t = ael("span", "ask-ntext"); t.appendChild(ael("span", "", ln.text)); if (ln.sub) t.appendChild(ael("span", "ask-sub", ln.sub)); b.appendChild(t);
          if (ln.nodeId && graph.get(ln.nodeId)) b.onclick = () => navigate(ln.nodeId); else b.disabled = true;
        }
        row.appendChild(b);
        if (ln.note) row.appendChild(ael("div", "ask-note", ln.note));
        if (ln.cites && ln.cites.length) row.appendChild(citeRow(ln.cites));
        box.appendChild(row);
      }

      if (ans.suggestions && ans.suggestions.length) {
        const s = ael("div", "ask-sugg");
        for (const id of ans.suggestions) {
          const n = graph.get(id); if (!n) continue;
          const c = ael("button", "ask-chip", n.name);
          c.onclick = () => navigate(id);
          s.appendChild(c);
        }
        box.appendChild(s);
      }
      if (ans.follow && ans.follow.length) {
        box.appendChild(ael("div", "ask-group", "Ask next"));
        box.appendChild(chips(ans.follow));
      }
      if (ans.kind !== "none" && ans.question) {
        const sh = ael("button", "ask-replay ask-share", "🔗 Share this answer");
        sh.title = "Copy a link that asks this question";
        sh.onclick = () => shareLink("#/ask/" + encodeURIComponent(ans.question), sh, ans.headline + " — Ānanta");
        box.appendChild(sh);
      }
      if (ans.path.length > 1 && ans.kind === "path") {
        const r = ael("button", "ask-replay", "↻ Replay the tour");
        r.onclick = () => engine.tour(ans.path);
        box.appendChild(r);
      }
      box.scrollTop = 0;
      box.classList.add("open");
      document.getElementById("ask").classList.remove("mini"); document.body.classList.remove("calm");
    }

    function citeRow(cites) {
      const row = ael("div", "ask-cites");
      for (const c of cites) {
        const r = graph.resolveCitation(c);
        const verse = graph.getVerse(c);
        const chip = ael("span", "ask-cite" + (verse ? " has-verse" : ""), `${r.title} ${r.locus}`.trim() + (verse ? " 📖" : ""));
        if (verse) { chip.title = "Read the verse"; chip.onclick = () => ui.showVerse(c); }
        row.appendChild(chip);
      }
      return row;
    }
  }

  // render behind the intro zoomed into the source; entering opens onto the Trimūrti
  engine.cam.scale = engine.camTarget.scale = 3.0;
  engine.cam.x = engine.cam.y = engine.camTarget.x = engine.camTarget.y = 0;
  engine.start();

  // a shared deep-link skips the opening and lands straight on its node/universe
  const initialHash = location.hash;
  const deepLink = parseHash(initialHash);
  initIntro(() => {
    engine.home();
    if (deepLink) Promise.race([script.ready, new Promise((r) => setTimeout(r, 6000))]).then(() => graph.setHindi(script.mode !== "latin")).catch(() => {}).then(() => { if (location.hash === initialHash) applyHashString(initialHash); });
    // first visit: a short guided walkthrough, then the darśana of the day
    else {
      // (held back while the Chronicle is being told — it starts once that closes)
      const firstRun = () => (chronicle?.isOpen() || window.__wantChron) ? setTimeout(firstRun, 1500)
        : (onboarding.done && whatsNewDue()) ? showWhatsNew()
        : onboarding.start(() => setTimeout(() => journey.showDarsana(false), 600));
      setTimeout(firstRun, 3400); // once the flight out of the lotus has landed
    }
  }, { quick: () => !!deepLink, hold: (ms) => engine.holdFlight(ms) });
  if (deepLink) document.getElementById("enter")?.click();

  // ---- "New in Ānanta": once, for someone who has been here before (a first visit gets the walkthrough) ----
  const WN_VER = "2026-12-19b";
  function whatsNewDue() { try { return localStorage.getItem("ananta.whatsNew") !== WN_VER; } catch { return false; } }
  function showWhatsNew() {
    try { localStorage.setItem("ananta.whatsNew", WN_VER); } catch {}
    const items = [
      ["☀", "The story of the Goddess", "Every god gives up his light, and it becomes one woman. The Devī Māhātmya in 22 scenes, in a sky of its own: the buffalo who changes shape, the drops that turn into demons, the Mothers going home.", () => epic.open("devi")],
      ["♪", "The life of Kṛṣṇa", "From the prison at midnight to the hunter's arrow, in 45 scenes after the Bhāgavata Purāṇa. In Braj the map comes close enough to see the river and the groves.", () => epic.open("krishna")],
      ["➳", "Four great stories, told whole", "The Rāmāyaṇa and the Mahābhārata, and now two more: 187 scenes in all, 145 of them with a painting of their own. Tap a picture to see it large.", () => epic.open()],
      year?.ready && ["🗓", "The story behind the festival", "Open a festival and read the scene it remembers: Rāma's birth on Rāma Navamī, the lifted hill on Govardhana Pūjā, and a scene of the Goddess for each of her nine nights.", () => year.open()],
      year?.ready && ["🪔", "Cards to send your family", "Today, a festival or a family birthday as a picture card, in your language and with your name on it. Open a festival and press Send a card.", () => year.open()],
      ["✦", "Ask in your own language", "Ask in Hindi or Hinglish, typed or aloud: \u201cRavan ko kisne mara?\u201d Search understands राम as well as Rama.", () => document.getElementById("ask-input")?.focus()],
      ["अ", "The site in Hinglish", "Choose English, हिंदी or Hinglish from the language button. The timeline, the journeys and every tagline now speak all three."],
      year?.ready && ["🎂", "Family birthdays", "Save the birthdays of the people you love. See each one's birth star, and the day their lunar birthday falls this year. They stay on this device.", () => year.openBirth()],
      ["✧", "Network and By age, redrawn", "Network shows one being with everyone tied to them, grouped by how they are related. By age sets the four ages side by side, best known first."],
      ["◐", "A clearer, calmer Ānanta", "One palette of midnight and temple gold, names you can read, tools in three short groups with their own icons, and a phone screen that leaves the sky open."],
      year?.ready && ["✦", "Your own birth page", "Enter your date of birth to see your nakṣatra, your Moon and Sun signs and your lunar birthday. It stays on this device.", () => year.openBirth()],
      ["❁", "Learn who is who", "Every name on the map now wears the colour of its family. Scroll through a family one by one, the map flying along, then see what you remember.", () => learn.open("saints")],
      ["➤", "Easier to travel", "A small bar carries you from one universe to the next, or to someone you have not met. Signposts at the edge point to what is near. Zoom out of a being to step back.", () => travel.openList()],
      ["▶", "Show me around", "In any universe, sit back and be flown past its best-known beings, one by one. Every card now leads to the next.", () => travel.around(travel.dom || "brahma")],
      ["✶", "The Book of Stars", "The stars behind the map are now the real ones: all 88 constellations, every star the eye can see, comets where they stand today, and the next meteor shower. The sky stays dim; shooting stars and breaking fireballs light it up.", () => heavens.open()],
      ["❁", "The Fourteen Worlds", "The whole egg of Brahmā in a place of its own. Climb from Viṣṇu to Satya, walk the seven islands, ride the planets.", () => worlds.open()],
      ["🙏", "The universe of saints", "Over 230 sages and saints from all four ages, set out as a lotus: the older ages at its heart, our own age in eight petals.", () => engine._flyToGalaxy("saints")],
      ["☾", "The Living Sky", "The real stars and planets above you now: the Moon, the Seven Sages, Dhruva. Tap one for its story, or hold up your phone and turn.", () => skyview.open()],
      ["☸", "The wheel of time", "The four ages, the fourteen Manus, and time from one atom to the life of Brahmā, drawn as one turning wheel.", () => engine._flyToGalaxy("time")],
      ["🐘", "230 new beings", "Creatures, demons, dawn-goddesses and forgotten queens, each from a cited chapter — and two universes: the Rāmāyaṇa, and Beings & Creatures.", () => engine._flyToGalaxy("beings")],
      ["🌱", "Guided journeys", "Who is Śiva? The life of Kṛṣṇa? Seventeen short paths; the map carries you along each one.", () => story.openChooser()],
      year?.ready && ["☀", "Today, with a verse", "Sunrise, tithi, nakṣatra and the hours of the day for your city — and a verse from the scriptures.", () => year.openToday()],
      year?.ready && ["🪔", "The Sacred Year", "Every festival on its true lunar day, with Ekādaśīs and moons if you want them — and a calendar file to keep.", () => year.open()],
      year?.ready && ["☾", "The 27 Mansions", "Where the Moon is tonight, who rules each nakṣatra, and who was born under it.", () => year.openMansions()],
      atlas?.ready && ["📍", "Sacred places near me", "The Atlas finds the holy places closest to you. Your location never leaves the device.", () => { atlas.open(); setTimeout(() => document.querySelector(".at-near-btn")?.click(), 700); }],
      ["⌘", "Go anywhere", `${/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"} K opens any view, being or festival in a keystroke.`, () => palette.open()],
    ].filter(Boolean);
    const root = ael("div", "wn"); root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "New in Ānanta");
    const card = ael("div", "wn-card");
    card.append(ael("div", "wn-k", "New in Ānanta"), ael("h2", "wn-t", "Four great stories"));
    const grid = ael("div", "wn-grid");
    const close = () => { root.classList.remove("open"); window.removeEventListener("keydown", onKey, true); setTimeout(() => root.remove(), 400); };
    for (const [ico, title, sub, run] of items) {
      const b = ael("button", "wn-item");
      b.append(ael("span", "wn-ico", ico), (() => { const t = ael("span", "wn-txt"); t.append(ael("b", null, title), ael("i", null, sub)); return t; })());
      b.onclick = () => { close(); setTimeout(run, 250); };
      grid.appendChild(b);
    }
    const ok = ael("button", "wn-ok", "Explore the cosmos"); ok.onclick = close;
    card.append(grid, ok); root.appendChild(card);
    root.addEventListener("click", (e) => { if (e.target === root) close(); });
    const onKey = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); close(); } };
    window.addEventListener("keydown", onKey, true);
    document.body.appendChild(root);
    requestAnimationFrame(() => root.classList.add("open"));
    setTimeout(() => ok.focus({ preventScroll: true }), 80); // the newest comes first, so stay at the top
  }
  window.__whatsNew = showWhatsNew; // debug handle

  // a festival today or tomorrow: one quiet note a day, once nothing else is asking for attention
  const festGreet = (tries = 0) => {
    if (!year?.ready || tries > 20) return;
    const kin = year.familySoon(1)[0], e = kin ? null : year.next(); if (!kin && !e) return; // a birthday in the family comes first
    const d = daysUntil(kin ? kin.date : e.date); if (d > 1) return;
    const tag = `${kin ? "family" : e.fest.id}:${new Date().toDateString()}`, day = d === 0 ? (graph.hindi ? "आज" : "Today") : (graph.hindi ? "कल" : "Tomorrow");
    try { if (localStorage.getItem("ananta.festGreet") === tag) return; } catch {}
    const busy = document.querySelector(".coach, .wn, .share-modal.open, .yr.open, .gal.open, .chron.open, .atlas.open, #darsana.open, #darsana.show, .story-chooser.open, .pal.open")
      || document.body.classList.contains("intro-active") || document.body.classList.contains("story-on");
    if (busy) { setTimeout(() => festGreet(tries + 1), 5000); return; }
    try { localStorage.setItem("ananta.festGreet", tag); } catch {}
    const box = ael("div", "fest-note"); box.setAttribute("role", "status");
    const txt = ael("div", "fest-note-t");
    if (kin) txt.append(ael("b", null, graph.hindi ? `🎂 ${day}: ${kin.p.n} का तिथि-जन्मदिन` : `🎂 ${day}: ${kin.p.n}'s lunar birthday`), ael("span", null, graph.hindi ? "चंद्र पंचांग के अनुसार" : "By the lunar calendar"));
    else txt.append(ael("b", null, `🪔 ${day}: ${graph.fest(e.fest, "name").split(" · ")[0]}`), ael("span", null, graph.fest(e.fest, "why")));
    const go = ael("button", "fest-note-go", "Open"); go.onclick = () => { box.remove(); if (kin) year.openBirth(); else year.open(e.fest.id); };
    const x = ael("button", "fest-note-x", "✕"); x.setAttribute("aria-label", "Dismiss"); x.onclick = () => box.remove();
    box.append(txt, go, x); document.body.appendChild(box);
    requestAnimationFrame(() => box.classList.add("on"));
    setTimeout(() => { box.classList.remove("on"); setTimeout(() => box.remove(), 600); }, 14000);
  };
  setTimeout(() => festGreet(), 6000);
  window.__sky = skyview; window.__worlds = worlds; window.__stars = heavens; window.__year = year; window.__festGreet = festGreet; // debug handles (console inspection only)
}

function ael(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function buildLegend() {
  const legend = document.getElementById("legend");
  // a small heading so the side bar reads as the key
  const head = document.createElement("div");
  head.className = "legend-head";
  head.textContent = "What orbits what";
  legend.appendChild(head);
  // the type symbols — a persistent vertical bar pinned to the side
  const types = ["deity", "avatar", "story", "character", "text", "place", "yuga", "loka", "figure"];
  for (const t of types) {
    const item = document.createElement("span");
    item.className = "legend-item";
    const dot = document.createElement("span");
    dot.className = "legend-dot legend-shape";
    dot.innerHTML = legendSwatchSVG(t, TYPE_COLOR[t]); // swatch matches the node's on-screen silhouette
    item.appendChild(dot);
    item.appendChild(document.createTextNode(typeLabel(t)));
    legend.appendChild(item);
  }
}

// a tiny SVG mirroring how each kind is drawn in the cosmos (disc / spark / slab / ring / wheel)
function legendSwatchSVG(t, c) {
  let shape;
  if (t === "story") {
    const pts = [];
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 2.1 : 6.2; pts.push((7 + Math.cos(a) * r).toFixed(1) + "," + (7 + Math.sin(a) * r).toFixed(1)); }
    shape = `<polygon points="${pts.join(" ")}" fill="${c}"/>`;
  } else if (t === "text") {
    shape = `<rect x="2.3" y="1.6" width="9.4" height="10.8" rx="2" fill="${c}"/>`;
  } else if (t === "place" || t === "loka") {
    shape = `<circle cx="7" cy="7" r="5" fill="none" stroke="${c}" stroke-width="2"/><circle cx="7" cy="7" r="1.4" fill="${c}"/>`;
  } else if (t === "yuga") {
    let spokes = "";
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; spokes += `<line x1="7" y1="7" x2="${(7 + Math.cos(a) * 5).toFixed(1)}" y2="${(7 + Math.sin(a) * 5).toFixed(1)}" stroke="#1c1624" stroke-width="0.9"/>`; }
    shape = `<circle cx="7" cy="7" r="5.2" fill="${c}"/>${spokes}`;
  } else {
    shape = `<circle cx="7" cy="7" r="5.2" fill="${c}"/>`;
  }
  return `<svg viewBox="0 0 14 14" width="13" height="13" style="display:block">${shape}</svg>`;
}
