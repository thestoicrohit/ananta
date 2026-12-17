// Try Ask-the-cosmos questions from the command line:  node tools/ask-test.mjs "who killed ravana" "family of arjuna"
import { pathToFileURL } from "url";
import fs from "fs";
const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
globalThis.fetch = async (u) => { const p = root + String(u).replace(/^\.\.\//, ""); if (!fs.existsSync(p)) return { ok: false, status: 404, json: async () => ({}) }; return { ok: true, json: async () => JSON.parse(fs.readFileSync(p, "utf8")) }; };
const data = await import(pathToFileURL(root + "engine/js/data.js"));
const { AskEngine } = await import(pathToFileURL(root + "engine/js/ask.js"));
const graph = await data.loadGraph();
const ask = new AskEngine(graph, { sky: () => ({ tithiIndex: 8, tithi: "Aṣṭamī", paksha: "Śukla", nakshatra: "purva-bhadrapada", illumination: 0.5, waxing: true, observance: null }) });
for (const q of process.argv.slice(2)) {
  const a = ask.ask(q);
  console.log(`\n? ${q}\n  [${a.kind}] ${a.headline}${a.note ? "  (" + a.note + ")" : ""}\n  ${String(a.lead || "").slice(0, 110)}`);
  for (const l of a.lines.slice(0, 5)) console.log("   -", l.group ? l.group + ":" : "", l.text, l.sub ? "· " + l.sub.slice(0, 60) : "");
  console.log("  actions:", a.actions.map((x) => x.label).join(" | "), "\n  follow:", a.follow.join(" | "));
}
