// app.js — wires the graph, the canvas view engine, and the DOM overlay.
import { loadGraph } from "./data.js";
import { ViewEngine } from "./cosmos.js";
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
import { skyAt, moonSVG } from "./sky.js";
import { Script } from "./script.js";
import { devaName } from "./translit.js";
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
  let chronicle = null; // the scroll-told Chronicle of the cosmos
  let askRun = null; // set once the Ask box is built — lets #/ask/<question> links run a question // the timeline dock (history of the cosmos / a being's life)
  let preview = null; // glance card (hover / long-press) — created once the engine exists
  const engine = new ViewEngine(canvas, graph, {
    onSelect: (id) => { ui.show(id); setHash("n/" + id); if (lifeline) lifeline.follow(id); },
    onHover: (id) => preview && preview.onHover(id),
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
    onMoment: (id, evId) => { if (lifeline.ready) { lifeline.setPerson(id, evId); lifeline.open(); } },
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
    const ll = document.getElementById("lifeline")?.getBoundingClientRect();
    const pn = document.getElementById("panel");
    const phone = innerWidth <= 760;
    const ch = document.body.classList.contains("chron-open") ? document.querySelector(".chron-col")?.getBoundingClientRect() : null;
    if (ch) return phone ? { top: 10, bottom: innerHeight - ch.top + 10, left: 0, right: 0 } : { top: 20, bottom: 20, left: ch.right + 10, right: 20 };
    return { top: tb ? tb.bottom : 0, bottom: ll ? innerHeight - ll.top : 0, left: phone ? 0 : 120,
      right: !phone && pn && pn.classList.contains("open") ? pn.getBoundingClientRect().width : 0 };
  };
  if (lifeline.ready) {
    ui.lifeCount = (id) => graph.lives.of(id).length;
    ui.lifeFn = (id) => graph.lives.of(id);
    ui.eraNameFn = (eid) => graph.lives.eras.find((e) => e.id === eid)?.name || "";
    ui.handlers.onMoment = (ev, person) => {
      const who = person && ev.who.includes(person) ? person : ev.who[0];
      if (person && matchMedia("(max-width: 760px)").matches) ui.handlers.onDismiss();
      lifeline.setPerson(who, ev.id);
      lifeline.open();
      engine.frame(ev.who);
    };
    ui.handlers.onLifeline = (id) => {
      lifeline.setPerson(id);
      if (matchMedia("(max-width: 760px)").matches) ui.handlers.onDismiss();
      lifeline.open();
    };
  }
  ui.handlers.onDismiss = () => { engine.selected = null; engine.hover = null; ui.hide(); setHash(""); };
  // glass costs GPU: if this machine can't hold ~30fps with it (twice running, tab visible), keep the look but drop the blur
  (() => {
    let low = 0;
    const sample = () => {
      let n = 0; const t0 = performance.now();
      const tick = () => {
        n++;
        if (performance.now() - t0 < 2500) return requestAnimationFrame(tick);
        if (document.hidden || n < 5) return setTimeout(sample, 4000); // paused, not slow
        if (n / 2.5 < 30) { if (++low >= 2) document.body.classList.add("lite-glass"); else setTimeout(sample, 1500); }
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
  let suppressHash = false;
  function parseHash(h) {
    h = (h || "").replace(/^#\/?/, "").trim();
    if (!h) return null;
    const slash = h.indexOf("/");
    const kind = slash >= 0 ? h.slice(0, slash) : "n";
    const val = (slash >= 0 ? h.slice(slash + 1) : h).split("/").map(decodeURIComponent).join("/");
    return val ? { kind, val } : null;
  }
  function setHash(frag) {
    const target = "#/" + (frag || "");
    if (location.hash === target) return;
    suppressHash = true;
    location.hash = target;
  }
  function applyHashString(h) {
    const p = parseHash(h);
    const chronHash = p && (p.kind === "chronicle" || (p.kind === "n" && p.val === "chronicle"));
    if (chronicle?.isOpen() && !chronHash) chronicle.close();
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
    if (chronHash && chronicle?.ready) { ui.close(); chronicle.open(p.kind === "chronicle" ? p.val : null); return; }
    if (!p) { engine.home(); ui.close(); return; }
    if (p.kind === "c") { engine.home(); ui.close(); savedView.open(p.val.split(",")); return; }
    if (p.kind === "m" && lifeline?.ready) { // a shared timeline moment: #/m/<event>[/<person>]
      const [evId, person] = p.val.split("/");
      const ev = graph.lives.events.find((e) => e.id === evId);
      if (ev) { ui.close(); ui.handlers.onMoment(ev, person); return; }
    }
    if (p.kind === "ask" && askRun) { engine.home(); ui.close(); askRun(p.val); return; } // a shared question
    if (p.kind === "u" && engine.islandCenter && engine.islandCenter.has(p.val)) engine.travelTo(p.val);
    else if (graph.get(p.val)) engine.locate(p.val);   // node: fly to it in context, open panel
    else { engine.home(); ui.close(); }
  }
  window.addEventListener("hashchange", () => {
    if (suppressHash) { suppressHash = false; return; } // our own update — don't re-navigate
    applyHashString(location.hash);
  });

  // the living journey — the cosmos remembers you and lights up as you explore
  const journey = new Journey(graph, {
    onNavigate: (id) => navigate(id),
    onDiscover: (id) => engine.bloom(id),
  });
  engine.discoveredFn = (id) => journey.isDiscovered(id);
  ui.accentFn = (id) => engine.domainColor(id); // tint the panel by the node's universe
  ui.universeFn = (id) => engine.universeOf(id); // the trail's "Cosmos › <Universe> › …" step
  ui.handlers.onReveal = (id) => { journey.markNode(id); journey.recordVisit(id); };
  ui.handlers.onVerse = (cite) => journey.markVerse(cite);
  ui.discoveredFn = (id) => journey.isDiscovered(id);
  ui.handlers.onUniverse = (dom) => { ui.hide(); engine.travelTo(dom); };

  const ambient = new Ambient();
  const voice = new Voice();
  if (lifeline) lifeline.voice = voice; // ▶ on the timeline reads each moment aloud when Narrate is on
  const story = new Story(graph, engine, ui, voice, {
    onOpen: () => { ui.close(); engine.home(); document.body.classList.add("story-on"); },
    onClose: () => document.body.classList.remove("story-on"),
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

  // ---------- The Chronicle: the whole cosmos told as one scroll ----------
  chronicle = new Chronicle(graph, engine, ui, {
    voice,
    onOpenBeing: (id) => engine.locate(id),
    onMoment: (ev) => ui.handlers.onMoment?.(ev),
    onClose: () => { if (/^#\/chronicle/.test(location.hash)) setHash(""); },
    setHash: (f) => setHash(f),
  });
  atlas = new Atlas(graph, ui, {
    voice,
    onOpenBeing: (id) => engine.locate(id),
    onClose: () => { if (/^#\/atlas/.test(location.hash)) setHash(""); },
    setHash: (f) => setHash(f),
  });
  // a full-screen story (atlas / chronicle) stops any map tour still playing underneath
  for (const o of [atlas, chronicle]) { const op = o.open.bind(o); o.open = (arg) => { engine.cancelTour(); return op(arg); }; }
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
  function layoutChrome() {
    const rs = document.documentElement.style;
    rs.setProperty("--topbar-h", Math.round(topbarEl.getBoundingClientRect().bottom) + "px");
    const cb = crumbEl.getBoundingClientRect();
    const mmTop = Math.round(cb.bottom + 10);
    engine.minimapTop = mmTop;
    rs.setProperty("--legend-top", (window.innerWidth > 760 ? mmTop + 150 + 30 : 120) + "px");
  }
  if (window.ResizeObserver) new ResizeObserver(layoutChrome).observe(topbarEl);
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
      if (pan) { e.preventDefault(); engine.nudge(pan[0], pan[1]); return; }
      if (e.key === "+" || e.key === "=") { e.preventDefault(); engine.nudge(0, 0, 1.35); return; }
      if (e.key === "-" || e.key === "_") { e.preventDefault(); engine.nudge(0, 0, 1 / 1.35); return; }
    }
    if (e.key === "Escape" && lifeline?.isOpen()) return; // Esc first folds the timeline away (lifeline.js handles it)
    if ((e.key === "Escape" || e.key === "Backspace") && !typing) {
      if (e.key === "Backspace") e.preventDefault();
      const t = ui.trail;
      if (t && t.length > 1) navigate(t[t.length - 2]);
      else goHome();
    }
  });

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
      if (v === "timeline") deeptime.open();
      else deeptime.close();
    };
  });

  // thematic lenses — isolate & frame a major theme (Yugas, Lokas, Sacred Places, Nine Grahas)
  const filterBar = document.getElementById("filters");
  LENSES.forEach(({ key, label }) => {
    const b = document.createElement("button");
    b.className = "filter"; b.textContent = label;
    b.onclick = () => { engine.setLens(key); ui.close(); }; // onLens syncs the button highlight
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
    const t1 = document.createElement("b"); t1.textContent = `${s.paksha} ${s.tithi}`;
    const t2 = document.createElement("button"); t2.className = "sky-nk";
    t2.textContent = `Moon in ${nk ? nk.name : s.nakshatra}`;
    t2.title = "Tonight's lunar mansion — open it on the map";
    t2.onclick = () => engine.locate(s.nakshatra);
    txt.append(t1, t2); top.appendChild(txt); box.appendChild(top);
    if (s.observance) { const o = document.createElement("div"); o.className = "sky-obs"; o.textContent = s.observance; box.appendChild(o); }
    box.title = `Tithi ${s.tithiIndex} of 30 · computed in your browser (Lahiri ayanāṃśa) — near a boundary it may be off by a few hours`;
    // phones: the side bar is hidden, so the moon rides in the timeline bar
    const bar = document.querySelector(".ll-bar");
    if (bar) {
      let mb = bar.querySelector(".ll-moon");
      if (!mb) { mb = document.createElement("button"); mb.className = "ll-moon"; bar.insertBefore(mb, bar.querySelector(".ll-ctrl")); }
      mb.innerHTML = moonSVG(s, 22);
      const label = `${s.paksha} ${s.tithi} · Moon in ${nk ? nk.name : s.nakshatra}${s.observance ? " · " + s.observance : ""}`;
      mb.title = label; mb.setAttribute("aria-label", label);
      mb.onclick = () => { toast("☾ " + label); engine.locate(s.nakshatra); };
    }
  };
  mountSky(); setInterval(mountSky, 10 * 60 * 1000);
  // Roman ⇄ Devanāgarī: map labels transliterate, the interface's fixed words switch to Hindi
  engine.devaFn = devaName;
  const scriptBtn = document.createElement("button");
  scriptBtn.className = "tool tool-script";
  const script = new Script(engine, { onChange: (m) => {
    scriptBtn.innerHTML = `<span class="tool-ico">${m === "deva" ? "A" : "अ"}</span>`;
    scriptBtn.dataset.tip = m === "deva" ? "Show names in Roman letters (D)" : "देवनागरी — names in Devanāgarī, menus in Hindi (D)";
    scriptBtn.setAttribute("aria-label", scriptBtn.dataset.tip);
  } });
  scriptBtn.onclick = () => script.toggle();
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
  const ask = new AskEngine(graph, { sky: () => skyAt(new Date()) });
  if (atlas?.ready) ask.atlas = atlas;
  buildAsk();

  function buildAsk() {
    const form = document.getElementById("ask-form");
    const input = document.getElementById("ask-input");
    const box = document.getElementById("ask-answer");
    const EXAMPLES = [
      "Who are Śiva's children?", "When did Arjuna win Draupadī?", "Where did Rāma and Hanumān meet?",
      "How is Hanumān connected to Bhīma?", "Family of Kṛṣṇa", "Who slew Rāvaṇa?", "The dice game",
      "How was Gaṇeśa born?", "Where did Rāma go?", "Avatāras of Viṣṇu", "What is today's tithi?",
      "Compare Karṇa and Arjuna", "Life of Sītā", "Who worships Śiva?", "Surprise me",
      "Who is the goddess of wealth?", "Who taught Arjuna?", "List the twelve jyotirliṅgas", "Who came first, Rāma or Kṛṣṇa?", "Who are the Pāṇḍavas?",
    ];
    const recent = () => { try { return JSON.parse(localStorage.getItem("ananta.askHistory") || "[]"); } catch (e) { return []; } };
    const remember = (q) => { try { localStorage.setItem("ananta.askHistory", JSON.stringify([q, ...recent().filter((x) => x !== q)].slice(0, 6))); } catch (e) {} };

    // the box teaches by example: a new suggestion in the placeholder every few seconds
    let exI = Math.floor(Math.random() * EXAMPLES.length);
    setInterval(() => { if (document.activeElement !== input && !input.value && !document.getElementById("ask").classList.contains("mini")) { exI = (exI + 1) % EXAMPLES.length; input.placeholder = `Ask the cosmos — e.g. ${EXAMPLES[exI]}`; } }, 6000);

    const run = (q) => {
      q = (q || "").trim();
      if (!q) return;
      input.value = q;
      remember(q);
      const ans = ask.ask(q);
      renderAnswer(ans);
      if (ans.autoAction) doAction(ans.autoAction);
      else if (ans.kind === "moments" && ans.actions[0]?.type === "moment") engine.frame(ans.path);
      else if (ans.path.length > 1) engine.tour(ans.path);
      else if (ans.path.length === 1) navigate(ans.path[0]);
      if (voice.enabled) voice.speak([ans.headline, ans.lead].filter(Boolean).join(". ").slice(0, 400));
    };
    form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); });
    askRun = run;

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
      for (const q of list) { const c = ael("button", cls, q); c.onclick = () => run(q); s.appendChild(c); }
      return s;
    }
    function renderStarter() {
      shell("Ask anything about the cosmos");
      box.dataset.mode = "starter";
      box.appendChild(ael("div", "ask-lead", "Family, lives, meetings, slayings, avatāras, how two beings connect, a moment by name, today's sky — every answer cited."));
      const r = recent();
      if (r.length) { box.appendChild(ael("div", "ask-group", "You asked")); box.appendChild(chips(r.slice(0, 4), "ask-chip ask-q ask-recent")); }
      box.appendChild(ael("div", "ask-group", "Try"));
      const pick = [...EXAMPLES].sort(() => Math.random() - 0.5).slice(0, 6);
      box.appendChild(chips(pick));
      box.classList.add("open");
      document.getElementById("ask").classList.remove("mini");
    }

    function doAction(a) {
      if (a.type === "lifeline" && lifeline?.ready) { lifeline.setPerson(a.id); lifeline.open(); engine.locate(a.id); }
      else if (a.type === "moment" && lifeline?.ready) { lifeline.setPerson(a.id, a.ev); lifeline.open(); const ev = graph.lives.events.find((e) => e.id === a.ev); if (ev) engine.frame(ev.who); }
      else if (a.type === "compare") compare.open(a.a, a.b);
      else if (a.type === "frame") engine.frame(a.ids);
      else if (a.type === "atlas" && atlas?.ready) atlas.open({ place: a.id });
      else if (a.type === "atlas-journey" && atlas?.ready) atlas.open({ journey: a.id });
      else if (a.type === "open") navigate(a.id);
    }

    function thumb(id) {
      const n = graph.get(id);
      const t = ael("span", "ask-thumb");
      if (n?.media?.image) { const im = document.createElement("img"); im.src = "../" + n.media.image; im.alt = ""; im.loading = "lazy"; t.appendChild(im); }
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
    if (deepLink) applyHashString(initialHash);
    // first visit: a short guided walkthrough, then the darśana of the day
    else {
      // (held back while the Chronicle is being told — it starts once that closes)
      const firstRun = () => (chronicle?.isOpen() || window.__wantChron) ? setTimeout(firstRun, 1500)
        : onboarding.start(() => setTimeout(() => journey.showDarsana(false), 600));
      setTimeout(firstRun, 900);
    }
  });
  if (deepLink) document.getElementById("enter")?.click();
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
