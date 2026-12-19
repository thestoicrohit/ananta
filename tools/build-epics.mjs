// build-epics.mjs — turns tools/epics-src/*.txt into data/epics.json (English, places, people, sources) and data/epics-hi.json.
// Format: "# id | name | Hindi | blurb | Hindi"  a book · "@ id | place | who,who | Source;Source"  a scene, then
// "T title | Hindi" "E text" "H Hindi text" "N note | Hindi" "P picture-id" "S night|storm|moon|dawn|dust|fire|poison|stars|eclipse" (the light of the scene, for the life of Kṛṣṇa) "A act" (what the sky shows, for the Goddess: engine/js/devi.js) "D day | kaurava | pandava | commander".
import { readFileSync, existsSync, writeFileSync, readdirSync } from "node:fs";
import { ACTS } from "../engine/js/devi.js";
const root = new URL("../", import.meta.url), read = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));
const nodes = new Map(); for (const f of readdirSync(new URL("data/nodes/", root))) for (const n of read("data/nodes/" + f).nodes || []) nodes.set(n.id, n);
const art = read("data/media.json").art, places = read("data/geo.json").places, srcKeys = read("data/sources.json").sources;
// places of the epics that are not cards of the map; all are traditional identifications
const SPOTS = {
  siddhashrama: [25.57, 83.98, "Siddhāśrama", "सिद्धाश्रम"], shringavera: [25.58, 81.62, "Śṛṅgaverapura", "शृंगवेरपुर"],
  nandigrama: [26.62, 82.2, "Nandigrāma", "नंदीग्राम"], southshore: [8.39, 77.5, "Mahendra, the southern shore", "महेंद्र, दक्षिण तट"],
  "valmiki-ashrama": [26.61, 80.27, "Vālmīki's hermitage", "वाल्मीकि आश्रम"], varanavata: [29.11, 77.43, "Vāraṇāvata", "वारणावत"],
  kampilya: [27.61, 79.28, "Kāmpilya", "कांपिल्य"], viratanagara: [27.42, 76.18, "Virāṭa's city", "विराटनगर"],
  girivraja: [25.03, 85.42, "Girivraja", "गिरिव्रज"], prabhasa: [20.89, 70.4, "Prabhāsa", "प्रभास"],
  "akrura-ghat": [27.54, 77.69, "Akrūra Ghāṭ", "अक्रूर घाट"], kundina: [20.98, 78.13, "Kuṇḍina in Vidarbha", "कुंडिनपुर, विदर्भ"],
  pragjyotisha: [26.18, 91.75, "Prāgjyotiṣa", "प्राग्ज्योतिषपुर"], shonitapura: [26.63, 92.8, "Śoṇitapura", "शोणितपुर"],
  kamyaka: [29.75, 76.3, "The Kāmyaka forest", "काम्यक वन"], dvaitavana: [29.4, 77.0, "The Dvaita forest", "द्वैतवन"],
};
const ARRAYS = new Set(["vajra", "krauncha", "garuda", "halfmoon", "makara", "shyena", "mandala", "ocean", "shringataka", "sarvatobhadra", "shakata", "chakra", "chakrashakata", "brihaspati", "three", "-"]);
const TITLES = { ramayana: ["The Rāmāyaṇa", "रामायण", "ramayana"], mahabharata: ["The Mahābhārata", "महाभारत", "mahabharata"], krishna: ["The Life of Kṛṣṇa", "कृष्ण का जीवन", "bhagavata-purana"], devi: ["The Glory of the Goddess", "देवी माहात्म्य", "devi-mahatmya"] };
const MOODS = new Set("night storm moon dawn dust fire poison stars eclipse".split(" "));
const bad = [], out = { about: "The two epics, and the life of Kṛṣṇa after the Bhāgavata Purāṇa, and the Devī Māhātmya, told scene by scene, for engine/js/epic.js. Built by tools/build-epics.mjs from tools/epics-src; edit there. Mahābhārata sections follow the numbering of K. M. Ganguli's translation, Rāmāyaṇa cantos that of R. T. H. Griffith's for the first six books and H. P. Shastri's for the last; the Bhāgavata's chapters that of G. V. Tagare's; the Devī Māhātmya's (chapters 81-93 of the Mārkaṇḍeya Purāṇa) that of F. E. Pargiter's; other editions differ by a few.", spots: {}, epics: {} }, hi = { spots: {}, epics: {}, scenes: {} };
let words = 0; const ART = JSON.parse(readFileSync(new URL("tools/epics-src/art.json", root), "utf8")); // paintings of the scenes themselves, kept in assets/epic
for (const [key, [title, titleHi, node]] of Object.entries(TITLES)) {
  const epic = { title, node, books: [] }; hi.epics[key] = titleHi; out.epics[key] = epic; const recent = [], ids = new Set(); let book, sc;
  const cut = (s) => s.split("|").map((x) => x.trim()), h = (k, v) => { hi.scenes[`${key}/${k}`] = v; };
  for (const line of readFileSync(new URL(`tools/epics-src/${key}.txt`, root), "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue; const k = line[0], f = cut(line.slice(1)), raw = line.slice(1).trim();
    if (k === "#") { book = { id: f[0], name: f[1], blurb: f[3], scenes: [] }; h(f[0], [f[2], f[4]]); epic.books.push(book); if (f.length !== 5) bad.push("book " + raw); }
    else if (k === "@") { sc = { id: f[0], who: f[2].split(","), sources: f[3].split(";") }; if (f[1] !== "-") sc.at = f[1]; if (ids.has(sc.id)) bad.push("twice: " + sc.id); ids.add(sc.id); book.scenes.push(sc); h(`${book.id}/${sc.id}`, sc.hi = []); }
    else if (k === "T") { sc.title = f[0]; sc.hi[0] = f[1]; }
    else if (k === "E") { sc.text = raw; words += raw.split(" ").length; }
    else if (k === "H") sc.hi[1] = raw;
    else if (k === "N") { sc.note = f[0]; sc.hi[2] = f[1]; }
    else if (k === "P") sc.pic = raw; else if (k === "S") { sc.mood = raw; if (!MOODS.has(raw)) bad.push(`${sc.id}: light ${raw}`); }
    else if (k === "A") { sc.act = raw; if (!ACTS.includes(raw)) bad.push(`${sc.id}: act ${raw}`); }
    else if (k === "D") { sc.day = { n: +f[0], k: f[1], p: f[2], lead: f[3] }; if (f[4]) sc.day.night = true; for (const a of [f[1], f[2]]) if (!ARRAYS.has(a)) bad.push(`${sc.id}: array ${a}`); }
    else bad.push("? " + line);
  }
  for (const b of epic.books) for (const s of b.scenes) {
    const at = `${key}/${s.id}`; for (const w of s.who) if (!nodes.has(w)) bad.push(`${at}: no being "${w}"`);
    for (const c of s.sources) if (!srcKeys[c.split(":")[0]]) bad.push(`${at}: source ${c}`);
    if (s.at && !places[s.at] && s.at !== "svarga") { if (SPOTS[s.at]) { const [lat, lon, name, nh] = SPOTS[s.at]; out.spots[s.at] = { lat, lon, name }; hi.spots[s.at] = nh; } else bad.push(`${at}: place ${s.at}`); }
    if (!s.title || !s.text || !s.hi[0] || !s.hi[1] || !/[\u0900-\u097f]/.test(s.hi[1]) || (s.note && !s.hi[2])) bad.push(at + ": unfinished"); delete s.hi;
    // a picture of someone in the scene, and not the one just shown
    const img = ART[at]; if (img) { if (!existsSync(new URL(img.image, root))) bad.push(`${at}: no file ${img.image}`); delete s.pic; s.img = img; continue; }
    const own = (id) => art[id]?.image; if (s.pic) { if (!own(s.pic)) bad.push(`${at}: no picture ${s.pic}`); } else { const can = s.who.filter(own); s.pic = can.find((id) => !recent.includes(id)) || [...can].sort((a, b) => recent.lastIndexOf(a) - recent.lastIndexOf(b))[0]; if (!s.pic) { delete s.pic; console.log("no own picture:", at); } }
    if (s.pic) { recent.push(s.pic); if (recent.length > 7) recent.shift(); }
  }
  console.log(key, epic.books.length, "books", epic.books.reduce((a, b) => a + b.scenes.length, 0), "scenes");
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
writeFileSync(new URL("data/epics.json", root), JSON.stringify(out, null, 1) + "\n"); writeFileSync(new URL("data/epics-hi.json", root), JSON.stringify(hi, null, 1) + "\n"); console.log(words, "words of English");
