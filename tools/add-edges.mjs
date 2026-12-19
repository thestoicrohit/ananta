#!/usr/bin/env node
// Append edges from compact wave files:  from | relation | to | sources (space-separated) | tag[+verify] | note | Hindi note
// A source written @epic/scene stands for that scene's own sources in data/epics.json. A source written =id stands for the sources on that being's own card. Hindi notes go to data/ui-hi.json ("notes").
// Skips any edge already present (same from|relation|to). Then run node tools/validate.mjs.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const P = resolve(ROOT, "data/edges/edges.json");
const doc = JSON.parse(readFileSync(P, "utf8"));
const have = new Set(doc.edges.map((e) => `${e.from}|${e.relation}|${e.to}`));
const ids = new Set(doc.edges.map((e) => e.id));
const lines = [], EP = resolve(ROOT, "data/epics.json"), UI = resolve(ROOT, "data/ui-hi.json"), ui = JSON.parse(readFileSync(UI, "utf8")); let told = 0, book;
let cards; const cardCites = (id) => { if (!cards) { cards = {}; for (const f of readdirSync(resolve(ROOT, "data/nodes"))) for (const n of JSON.parse(readFileSync(resolve(ROOT, "data/nodes", f), "utf8")).nodes || []) cards[n.id] = n.sources || []; } if (!cards[id]?.length) throw new Error("no sources on card " + id); return cards[id]; };
const cites = (s) => { if (s[0] === "=") return cardCites(s.slice(1)); if (s[0] !== "@") return [s]; book ||= JSON.parse(readFileSync(EP, "utf8")).epics; const [k, id] = s.slice(1).split("/"), sc = book[k]?.books.flatMap((b) => b.scenes).find((x) => x.id === id); if (!sc) throw new Error("no scene " + s); return sc.sources; };
for (const f of process.argv.slice(2)) for (const raw of readFileSync(f, "utf8").split(/\r?\n/)) {
  const l = raw.trim(); if (!l || l.startsWith("#")) continue;
  const [from, relation, to, src, tagf, note, noteHi] = l.split("|").map((s) => (s || "").trim());
  const key = `${from}|${relation}|${to}`; if (have.has(key)) continue; have.add(key);
  const [tag, ver] = (tagf || "puranic").split("+");
  let id = `ew-${from}-${relation.replace(/_.*/, "")}-${to}`, i = 2; while (ids.has(id)) id = `ew-${from}-${relation}-${to}-${i++}`; ids.add(id);
  const e = { id, from, to, relation, sources: [...new Set(src.split(/\s+/).filter(Boolean).flatMap(cites))], tag };
  if (note && noteHi && !ui.notes[note]) { ui.notes[note] = noteHi; told++; }
  if (note) e.note = note; if (ver === "verify") e.verify = true;
  lines.push("    " + JSON.stringify(e).replace(/,"/g, ', "').replace(/":/g, '": ').replace(/^\{/, "{ ").replace(/\}$/, " }"));
}
let s = readFileSync(P, "utf8");
const end = s.lastIndexOf("]");
const before = s.slice(0, end).replace(/\s*$/, "");
s = before + ",\n\n" + lines.join(",\n") + "\n  " + s.slice(end);
writeFileSync(P, s);
if (told) writeFileSync(UI, JSON.stringify(ui, null, 2) + "\n");
console.log("added", lines.length, "edges,", told, "Hindi notes");
