// The great stories: every scene can be opened, told in Hindi and asked for.   node tools/epic-test.mjs
import { pathToFileURL } from "url";
import fs from "fs";
const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1"), J = (f) => JSON.parse(fs.readFileSync(root + f, "utf8"));
globalThis.localStorage = { getItem: () => null, setItem() {} }; globalThis.document = { createElement: () => ({ style: {}, classList: { add() {} }, append() {} }) };
const { Epic } = await import(pathToFileURL(root + "engine/js/epic.js")), { ARRAYS } = await import(pathToFileURL(root + "engine/js/battle.js"));
const { Braj, BRAJ } = await import(pathToFileURL(root + "engine/js/braj.js"));
const { ACTS, NAMED, FORMS, DeviStage } = await import(pathToFileURL(root + "engine/js/devi.js"));
const data = J("data/epics.json"), hi = J("data/epics-hi.json"), geo = J("data/geo.json"); let ok = 0; const bad = [], is = (c, what) => (c ? ok++ : bad.push(what));
const nodes = new Map(); for (const f of fs.readdirSync(root + "data/nodes")) for (const n of J("data/nodes/" + f).nodes || []) nodes.set(n.id, n);
const E = new Epic({ geo, get: (id) => nodes.get(id) }, { script: "latin" }, {}, { kin: {}, nameOf: (id) => nodes.get(id)?.name }); E.data = data; E.hi = hi; E._index();
const days = []; for (const [key, e] of Object.entries(data.epics)) for (const b of e.books) {
  is(hi.scenes[`${key}/${b.id}`]?.every(Boolean), `${key}/${b.id}: Hindi`);
  for (const s of b.scenes) { const at = `${key}/${s.id}`, w = hi.scenes[`${key}/${b.id}/${s.id}`]; is(w?.[0] && w[1] && !s.note === !w[2], at + ": Hindi"); is(s.who.every((x) => nodes.has(x)), at + ": who"); is(!s.at || E.place(s.at), at + ": place"); is(s.sources.length, at + ": sources"); is(!s.img || fs.existsSync(root + s.img.image), at + ": picture"); if (s.day) { is(ARRAYS[s.day.k] && ARRAYS[s.day.p], at + ": arrays"); if (s.day.n && !s.day.night) days.push(s.day.n); } }
}
is(days.join() === Array.from({ length: 18 }, (_, i) => i + 1).join(), "the eighteen days, in order: " + days);
const B = new Braj((la, lo) => [lo, -la]), moods = new Set(["night", "storm", "moon", "stars", "eclipse", "dawn", "dust", "fire", "poison"]), K = data.epics.krishna.books.flatMap((b) => b.scenes);
for (const id of BRAJ) is(E.place(id), "Braj: " + id); for (const s of K) is(!s.mood || moods.has(s.mood), `krishna/${s.id}: mood ${s.mood}`); for (const id of ["river", "kaliya", "govardhana", "circle", "siege", "eclipse", "sea"]) is(K.some((s) => s.id === id), "braj.js draws a scene that is gone: " + id); is(B.trees.length > 150, "the groves of Braj");
for (const f of J("data/festivals.json").festivals) for (const k of f.scenes || []) is(E.sceneName(k), `${f.id}: no scene ${k}`);
const G = data.epics.devi.books.flatMap((b) => b.scenes), used = new Set(G.map((s) => s.act)); for (const a of ACTS) is(used.has(a), "devi.js draws a scene that is gone: " + a); for (const s of G) is(ACTS.includes(s.act), `devi/${s.id}: act ${s.act}`); for (const id of NAMED) is(nodes.has(id), "devi.js names nobody: " + id);
for (const [k, f] of Object.entries(FORMS)) { let n = 0; for (let x = -1; x <= 1; x += 0.05) for (let y = -1; y <= 1; y += 0.05) n += f(x, y); is(n > 150, `the ${k} has too few sparks: ${n}`); }
const pen = new Proxy({}, { get: (o, k) => o[k] ?? (k === "measureText" ? () => ({ width: 40 }) : /Gradient/.test(k) ? () => ({ addColorStop(p) { if (!(p >= 0 && p <= 1)) throw new Error("stop " + p); } }) : k === "getContext" ? () => pen : (...a) => { if (a.some((v) => typeof v === "number" && !Number.isFinite(v))) throw new Error(`${k}(${a})`); if ((k === "arc" && a[2] < 0) || (k === "ellipse" && (a[2] < 0 || a[3] < 0))) throw new Error(k + " radius " + a); }) });
globalThis.innerWidth = 1200; globalThis.innerHeight = 800; document.createElement = () => ({ getContext: () => pen });
for (const act of ACTS) for (const still of [false, true]) for (const [w, hh] of [[1200, 800], [375, 330]]) { let wrong = ""; const st = new DeviStage(); st.set(act, 5000); for (const t of [-20, 0, 300, 1500, 3500, 6100, 8800, 9900, 12000, 15500, 21800, 60000]) try { st.draw(pen, { x: 0, y: 0, w, h: hh }, 5000 + t, { T: (e) => e, nameOf: (x) => x, colorOf: () => "#ffcc88", still, font: "x" }); } catch (e) { wrong ||= `${t} ms: ${e.message}`; } is(!wrong, `devi.js cannot draw ${act} at ${w}px, ${wrong}`); }
const ASK = { "Tell me the Devi Mahatmya": "devi", "Durga Saptashati ki katha": "devi", "दुर्गा सप्तशती की कथा सुनाओ": "devi", "What happened on day 13 of the war?": "day13", "the 10th day of the battle": "day10", "महाभारत युद्ध के 18वें दिन क्या हुआ?": "day18", "yuddh ke 5ve din kya hua": "day5", "Tell me the Ramayana": "ramayana", "रामायण की कथा सुनाओ": "ramayana", "Mahabharat ki kahani": "mahabharata", "Tell me the life of Krishna": "krishna", "Krishna ki katha sunao": "krishna", "कृष्ण का जीवन सुनाओ": "krishna" };
for (const [q, want] of Object.entries(ASK)) { const a = E.answer(q)?.actions[0]; is((a?.scene || a?.id) === want, `${q} → ${a?.scene || a?.id}, wanted ${want}`); }
for (const q of ["Who wrote the Mahabharata?", "महाभारत किसने लिखी?", "Who slew Rāvaṇa?", "When is Diwali?", "Who was born on day 3?", "Who is Krishna?", "What is the Devi Mahatmya?", "कृष्ण के पिता कौन हैं?"]) is(!E.answer(q), `${q} should be left to the others`);
console.log(`${ok} OK, ${bad.length} wrong`); if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
