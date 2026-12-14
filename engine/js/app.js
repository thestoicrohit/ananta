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
  const engine = new ViewEngine(canvas, graph, {
    onSelect: (id) => { ui.show(id); setHash("n/" + id); },
    onHover: () => {},
    onExit: () => ui.close(),
    onGalaxy: (dom) => setHash("u/" + dom),
    onLens: (active) => syncLensButtons(active), // keep the top-bar buttons lit with the active lens
  });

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
    const val = decodeURIComponent(slash >= 0 ? h.slice(slash + 1) : h);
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
    if (!p) { engine.home(); ui.close(); return; }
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

  const ambient = new Ambient();
  const voice = new Voice();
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

  // let the info panel read itself aloud and launch a story of the open node
  ui.handlers.onSpeak = (text) => voice.speak(text, { force: true });
  ui.handlers.onStory = (id) => story.tellNode(id);
  ui.voiceFn = () => voice;
  quiz._uiEmblem = (n) => ui._emblem(n); // reuse the rich emblem art (no initial → no spoiler)

  const brand = document.querySelector(".brand");
  if (brand) { brand.style.cursor = "pointer"; brand.title = "Back to the cosmos"; brand.onclick = goHome; }

  // keyboard: "/" jumps to search · Esc / Backspace steps back up the trail (then out to the cosmos)
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const typing = tag === "INPUT" || tag === "TEXTAREA";
    if (e.key === "/" && !typing) { e.preventDefault(); ui.$search.focus(); return; }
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
  const ask = new AskEngine(graph);
  buildAsk();

  function buildAsk() {
    const form = document.getElementById("ask-form");
    const input = document.getElementById("ask-input");
    const box = document.getElementById("ask-answer");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      const ans = ask.ask(q);
      renderAnswer(ans);
      if (ans.path.length > 1) engine.tour(ans.path);
      else if (ans.path.length === 1) navigate(ans.path[0]);
    });

    function renderAnswer(ans) {
      box.innerHTML = "";
      const head = ael("div", "ask-head");
      head.appendChild(ael("div", "ask-title", ans.headline));
      const x = ael("button", "ask-x", "✕");
      x.onclick = () => { box.classList.remove("open"); engine.cancelTour(); };
      head.appendChild(x);
      box.appendChild(head);

      if (ans.lead) box.appendChild(ael("div", "ask-lead", ans.lead));
      if (ans.cites && ans.cites.length) box.appendChild(citeRow(ans.cites));

      for (const ln of ans.lines) {
        const row = ael("div", "ask-line");
        const b = ael("button", "ask-node", ln.text);
        if (ln.nodeId && graph.get(ln.nodeId)) b.onclick = () => navigate(ln.nodeId);
        else b.disabled = true;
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

      if (ans.path.length > 1) {
        const r = ael("button", "ask-replay", "↻ Replay the tour");
        r.onclick = () => engine.tour(ans.path);
        box.appendChild(r);
      }
      box.classList.add("open");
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
    else setTimeout(() => journey.showDarsana(false), 1500);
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
  // the onboarding guide is a DISMISSIBLE hint, so it never sits over the cosmos for long
  let dismissed = false;
  try { dismissed = localStorage.getItem("ananta.guideDismissed") === "1"; } catch (e) {}
  if (!dismissed) {
    const guide = document.createElement("div");
    guide.className = "guide-hint";
    const txt = document.createElement("p");
    txt.className = "guide-hint-text";
    txt.textContent = "Each galaxy is a tradition · its bright sun a great deity · the bodies orbiting it are that deity's avatāras, kin & tales. Zoom to reveal more; click a universe to fly in, or use the map (top-left) to travel. The buttons up top are lenses — isolate the Yugas, Lokas, sacred places or the nine Grahas. Press / to search · Esc to go back.";
    const close = document.createElement("button");
    close.className = "guide-hint-close";
    close.setAttribute("aria-label", "Dismiss hint");
    close.textContent = "✕";
    close.onclick = () => { guide.remove(); try { localStorage.setItem("ananta.guideDismissed", "1"); } catch (e) {} };
    guide.appendChild(close);
    guide.appendChild(txt);
    document.body.appendChild(guide);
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
