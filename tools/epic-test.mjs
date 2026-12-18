// The two epics: every scene can be opened, told in Hindi and asked for.   node tools/epic-test.mjs
import { pathToFileURL } from "url";
import fs from "fs";
const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1"), J = (f) => JSON.parse(fs.readFileSync(root + f, "utf8"));
globalThis.localStorage = { getItem: () => null, setItem() {} }; globalThis.document = { createElement: () => ({ style: {}, classList: { add() {} }, append() {} }) };
const { Epic } = await import(pathToFileURL(root + "engine/js/epic.js")), { ARRAYS } = await import(pathToFileURL(root + "engine/js/battle.js"));
const data = J("data/epics.json"), hi = J("data/epics-hi.json"), geo = J("data/geo.json"); let ok = 0; const bad = [], is = (c, what) => (c ? ok++ : bad.push(what));
const nodes = new Map(); for (const f of fs.readdirSync(root + "data/nodes")) for (const n of J("data/nodes/" + f).nodes || []) nodes.set(n.id, n);
const E = new Epic({ geo, get: (id) => nodes.get(id) }, { script: "latin" }, {}, { kin: {}, nameOf: (id) => nodes.get(id)?.name }); E.data = data; E.hi = hi; E._index();
const days = []; for (const [key, e] of Object.entries(data.epics)) for (const b of e.books) {
  is(hi.scenes[`${key}/${b.id}`]?.every(Boolean), `${key}/${b.id}: Hindi`);
  for (const s of b.scenes) { const at = `${key}/${s.id}`, w = hi.scenes[`${key}/${b.id}/${s.id}`]; is(w?.[0] && w[1] && !s.note === !w[2], at + ": Hindi"); is(s.who.every((x) => nodes.has(x)), at + ": who"); is(!s.at || E.place(s.at), at + ": place"); is(s.sources.length, at + ": sources"); is(!s.img || fs.existsSync(root + s.img.image), at + ": picture"); if (s.day) { is(ARRAYS[s.day.k] && ARRAYS[s.day.p], at + ": arrays"); if (s.day.n && !s.day.night) days.push(s.day.n); } }
}
is(days.join() === Array.from({ length: 18 }, (_, i) => i + 1).join(), "the eighteen days, in order: " + days);
const ASK = { "What happened on day 13 of the war?": "day13", "the 10th day of the battle": "day10", "महाभारत युद्ध के 18वें दिन क्या हुआ?": "day18", "yuddh ke 5ve din kya hua": "day5", "Tell me the Ramayana": "ramayana", "रामायण की कथा सुनाओ": "ramayana", "Mahabharat ki kahani": "mahabharata" };
for (const [q, want] of Object.entries(ASK)) { const a = E.answer(q)?.actions[0]; is((a?.scene || a?.id) === want, `${q} → ${a?.scene || a?.id}, wanted ${want}`); }
for (const q of ["Who wrote the Mahabharata?", "महाभारत किसने लिखी?", "Who slew Rāvaṇa?", "When is Diwali?", "Who was born on day 3?"]) is(!E.answer(q), `${q} should be left to the others`);
console.log(`${ok} OK, ${bad.length} wrong`); if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
