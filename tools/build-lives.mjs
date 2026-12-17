// Merge compact wave files into data/lives.json (events keyed by id; later waves overwrite same id).
// Wave line:  id | era | at | title | who (space-sep, protagonist first) | place | story | sources (space-sep) | summary [| tag]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const [, , repo, ...waves] = process.argv;
const out = `${repo}/data/lives.json`;
const doc = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : { eras: [], storyAt: {}, events: [] };
const head = JSON.parse(readFileSync(new URL("./lives-src/lives_head.json", import.meta.url), "utf8"));
doc.about = head.about; doc.eras = head.eras; doc.storyAt = head.storyAt;
const byId = new Map(); // waves are the source of truth: rebuild from scratch
for (const w of waves) {
  for (const raw of readFileSync(w, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const f = line.split("|").map((s) => s.trim());
    if (f.length < 9) { console.error("bad line:", line.slice(0, 80)); process.exitCode = 1; continue; }
    const [id, era, at, title, who, place, story, sources, summary, tag] = f;
    const ev = { id, era, at: Number(at), title, who: who.split(/\s+/).filter(Boolean) };
    if (place && place !== "-") ev.place = place;
    if (story && story !== "-") ev.story = story;
    ev.summary = summary;
    ev.sources = sources.split(/\s+/).filter(Boolean);
    // optional 10th field: "puranic" | "regional" | "folk", with "+verify" to flag the locus for a human check
    const [tg, vf] = (tag || "").split("+");
    if (tg && tg !== "puranic") ev.tag = tg;
    if (vf === "verify") ev.verify = true;
    if (byId.has(id)) console.warn(`duplicate event id "${id}" in ${w} — later one wins`);
    byId.set(id, ev);
  }
}
const eraOrder = new Map(doc.eras.map((e, i) => [e.id, i]));
doc.events = [...byId.values()].sort((a, b) => (eraOrder.get(a.era) - eraOrder.get(b.era)) || (a.at - b.at));
writeFileSync(out, JSON.stringify(doc, null, 2) + "\n");
console.log("events:", doc.events.length);
