# Ānanta · Sanātana Cosmos

An interactive, zoomable map of Hindu cosmology — a cited knowledge graph of deities, avatāras,
sages, epics, sacred places and the stories that bind them, rendered as a living multiverse of
orbiting universes.

**787 nodes · 1344 relationships · 111 cited sources · 346 cited life events.** Zero dependencies, no build step, pure
vanilla JavaScript + HTML5 Canvas. (Three.js is lazy-loaded from a CDN for the optional 3D view.)

**🔗 [Live Demo](https://thestoicrohit.github.io/ananta/engine/)** — explore the interactive cosmos in your browser.

## Run locally

```
node tools/serve.mjs
```

Then open **http://localhost:5173/** (it redirects into the app at `/engine/`).

## Features

- **Bubble-tree cosmos** — pan/zoom canvas map with minimap, culling, search-fly, trail, deep-links
  (`#/n/<id>`), keyboard/touch/mobile support.
- **Story Mode** — cinematic guided tours that fly the camera myth-to-myth with narration.
- **Trace a thread** — shortest-path finder between any two beings, with a fly-along tour.
- **Ask the Cosmos** — a natural-language query engine over the graph (relations + connections).
- **Voice narration**, **Darśana quiz**, **Verse Hall**, **Devanāgarī** for every name,
  **Share your constellation**, a visit-history journey panel, and an installable **PWA** (offline).
- **Artwork** — ~492 nodes carry a cited, freely-licensed image (public-domain / CC); every other
  node shows rich per-node procedural sacred-geometry art, so **every node has a picture**.

## Layout

```
index.html        → redirect into engine/
engine/           → the app (index.html, js/, css/, manifest, service worker)
data/             → the knowledge graph (nodes/*.json, edges, sources, verses, media, tours)
assets/           → hero image + assets/art/ (cited node images)
tools/            → serve.mjs (dev server), validate.mjs (data validator)
```

The **data layer is strictly separate from the engine** — edit `data/*.json` to change content, and
run `node tools/validate.mjs` to check integrity (nodes, edges, sources, citations).

## Deploy (GitHub Pages)

Push to GitHub, then enable **Settings → Pages → deploy from branch → root**. The site root
redirects into `engine/`; a `.nojekyll` file is included so Pages serves all files as-is. After the
first deploy, set the `og:image` / `og:url` in `engine/index.html` to the full public URL so social
previews work.

## License

The original code and data are released under the **MIT License** (see [`LICENSE`](LICENSE)). Each
node image carries its own source + license in `data/media.json` (public domain or Creative Commons)
and is governed by that license, not by MIT. Scripture text is from public-domain editions.
