// sw.js — offline service worker for Ānanta. Network-FIRST (so fresh edits always win when
// online), falling back to the cache when offline, and caching every successful same-origin GET
// so the whole cosmos — engine, data and artwork — becomes available with no connection.

const CACHE = "ananta-cache-v40";

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    // the whole engine and every data file, so the map works offline from the first visit;
    // artwork is cached as it is viewed (each fetch below). Missing files are skipped, never fatal.
    caches.open(CACHE).then((c) => Promise.all([
      "./", "./index.html", "./css/app.css", "./css/glass.css", "./js/chronicle.js", "./js/atlas.js", "./js/pilgrim.js", "./js/picfit.js", "./js/gallery.js", "./js/year.js", "./js/skyview.js", "./js/worlds.js", "./js/heavens.js", "./js/travel.js", "./js/kin.js", "./js/learn.js", "./js/epic.js", "./js/battle.js", "./js/braj.js", "./js/devi.js", "./js/skymap.js", "./js/skyair.js", "./js/skyids.js", "./js/ephem.js", "./js/palette.js", "./js/mansions.js", "./js/thumb.js", "./js/panchanga.js", "./js/focus.js", "../assets/hero-creation-960.webp", "./manifest.webmanifest",
      "./icon.svg", "./js/ambient.js", "./js/icons.js", "./js/app.js", "./js/ask.js",
      "./js/compare.js", "./js/cosmos.js", "./js/look.js", "./js/figures.js", "./js/cosmos3d.js", "./js/data.js",
      "./js/deeptime.js", "./js/intro.js", "./js/journey.js", "./js/lifeline.js",
      "./js/pathfinder.js", "./js/preview.js", "./js/quiz.js", "./js/story.js", "./js/sky.js", "./js/script.js", "./js/hinglish.js", "./js/hindiask.js", "./js/cards.js",
      "./js/translit.js", "./js/ui.js", "./js/voice.js", "./js/welcome.js",
      "../data/sources.json", "../data/edges/edges.json", "../data/verses.json", "../data/media.json",
      "../data/tours.json", "../data/lives.json", "../data/sky.json", "../data/heavens.json", "../data/geo.json", "../data/festivals.json", "../data/hi.json", "../data/names-hi.json", "../data/short-hi.json", "../data/hinglish.json", "../data/ui-hi.json", "../data/lives-hi.json", "../data/epics.json", "../data/epics-hi.json", "../data/sky.json", "../data/nodes/new-beings.json", "../data/nodes/new-saints.json", "../data/nodes/new-time.json", "../data/nodes/new-cosmos.json", "../data/nodes/new-epic.json", "../data/nodes/new-vishnu.json", "../data/nodes/new-brahma.json", "../data/nodes/new-ramayana.json", "../data/nodes/new-devi.json", "../data/nodes/aditi-host.json", "../data/nodes/asura-dynasty.json",
      "../data/nodes/asura-tales.json", "../data/nodes/asuras.json", "../data/nodes/avatars.json", "../data/nodes/celestials.json",
      "../data/nodes/characters.json", "../data/nodes/cosmology.json", "../data/nodes/cosmos3.json", "../data/nodes/deities.json",
      "../data/nodes/devas.json", "../data/nodes/devi-episodes.json", "../data/nodes/dham.json", "../data/nodes/dynasties.json",
      "../data/nodes/epic-tales.json", "../data/nodes/epics.json", "../data/nodes/epics2.json", "../data/nodes/episodes.json",
      "../data/nodes/episodes3.json", "../data/nodes/episodes4.json", "../data/nodes/figures.json", "../data/nodes/folk.json",
      "../data/nodes/forms.json", "../data/nodes/forms4.json", "../data/nodes/krishna-house.json", "../data/nodes/krishna-tales.json",
      "../data/nodes/kurukshetra.json", "../data/nodes/lanka-dynasty.json", "../data/nodes/lanka-tales.json", "../data/nodes/lokas.json",
      "../data/nodes/lunar-dynasty.json", "../data/nodes/lunar-tales.json", "../data/nodes/naga-tales.json", "../data/nodes/nagas-kings.json",
      "../data/nodes/nakshatras.json", "../data/nodes/navadurga.json", "../data/nodes/pantheon.json", "../data/nodes/pithas2.json",
      "../data/nodes/places.json", "../data/nodes/places2.json", "../data/nodes/ramayana2.json", "../data/nodes/sacred-geography.json",
      "../data/nodes/sages.json", "../data/nodes/saints.json", "../data/nodes/saints2.json", "../data/nodes/scriptures.json",
      "../data/nodes/shakti-tales.json", "../data/nodes/shaktis.json", "../data/nodes/shastra.json", "../data/nodes/skanda-tales.json",
      "../data/nodes/skanda.json", "../data/nodes/solar-dynasty.json", "../data/nodes/solar-tales.json", "../data/nodes/stories.json",
      "../data/nodes/texts.json", "../data/nodes/tirthas.json", "../data/nodes/vanara-tales.json", "../data/nodes/vanaras.json",
      "../data/nodes/vasu-tales.json", "../data/nodes/vedangas.json", "../data/nodes/yugas.json",
    ].map((u) => c.add(new Request(u, { cache: "no-cache" })).catch(() => {}))))
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // let the CDN (Three.js) go straight to network

  // GitHub Pages lets a browser reuse a file for ten minutes without asking, which showed people the old
  // site after an update. Pages, code, styles and data are therefore always checked with the server
  // (an unchanged file costs only a tiny "not modified" reply); pictures keep the ordinary cache.
  const fresh = req.mode === "navigate" || /\.(html|js|css|json|webmanifest)$/.test(url.pathname);
  const ask = fresh ? fetch(req.url, { cache: "no-cache", credentials: "same-origin", redirect: req.mode === "navigate" ? "manual" : "follow" }) : fetch(req);
  e.respondWith(
    ask.then((res) => {
      if (res && res.ok && res.type === "basic") {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
