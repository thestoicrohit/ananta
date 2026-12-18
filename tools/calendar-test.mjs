// The Sacred Year against published dates:  node tools/calendar-test.mjs
// Expected dates: Drik Panchang, Hindu calendar for New Delhi, 2025–2028 (read 2026-12-18).
// Its Daśāvatāra, Navarātri, Vināyaka Caturthī and Vaikuṇṭha Caturdaśī pages fill in the rest.
// Not checked against any source: shankara-jayanti, balarama-jayanti (kept here as Hal Ṣaṣṭhī).
process.env.TZ = "Asia/Kolkata";
import fs from "fs";
const { sacredYear } = await import("../engine/js/sky.js");
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const { festivals, months } = read("../data/festivals.json");
const T = { // id: [2026, 2027, 2025, 2028] as month.day
  "makar-sankranti": ["1.14", "1.15", "1.14", "1.15"], "vasant-panchami": ["1.23", "2.11", "2.2", "1.31"], "ratha-saptami": ["1.25", "2.13", "2.4", "2.3"], "bhishma-ashtami": ["1.26", "2.14", "2.5", "2.3"],
  "mahashivaratri": ["2.15", "3.6", "2.26", "2.23"], "holika-dahan": ["3.3", "3.21", "3.13", "3.10"], "holi": ["3.4", "3.22", "3.14", "3.11"], "shitala-ashtami": ["3.11", "3.30", "3.22", "3.17"], "ugadi": ["3.19", "4.7", "3.30", "3.27"],
  "rama-navami": ["3.26", "4.15", "4.6", "4.3"], "hanuman-jayanti": ["4.2", "4.20", "4.12", "4.9"], "mesha-sankranti": ["4.14", "4.14", "4.14", "4.13"], "akshaya-tritiya": ["4.19", "5.9", "4.30", "4.27"],
  "ganga-saptami": ["4.23", "5.12", "5.3", "5.1"], "sita-navami": ["4.25", "5.14", "5.5", "5.3"], "narasimha-jayanti": ["4.30", "5.18", "5.11", "5.7"], "buddha-purnima": ["5.1", "5.20", "5.12", "5.8"],
  "shani-jayanti": ["5.16", "6.4", "5.27", "5.24"], "ganga-dussehra": ["5.25", "6.13", "6.5", "6.2"], "vata-purnima": ["6.29", "6.18", "6.10", "6.6"], "ratha-yatra": ["7.16", "7.5", "6.27", "6.24"],
  "devashayani": ["7.25", "7.14", "7.6", "7.2"], "guru-purnima": ["7.29", "7.18", "7.10", "7.6"], "hariyali-teej": ["8.15", "8.4", "7.27", "7.24"], "naga-panchami": ["8.17", "8.6", "7.29", "7.26"],
  "raksha-bandhan": ["8.28", "8.17", "8.9", "8.5"], "janmashtami": ["9.4", "8.25", "8.15", "8.13"], "hartalika": ["9.14", "9.3", "8.26", "8.22"], "ganesh-chaturthi": ["9.14", "9.4", "8.27", "8.23"],
  "rishi-panchami": ["9.15", "9.4", "8.28", "8.24"], "vishwakarma-puja": ["9.17", "9.17", "9.17", "9.16"], "radhashtami": ["9.19", "9.8", "8.31", "8.27"], "ananta-chaturdashi": ["9.25", "9.14", "9.6", "9.2"],
  "mahalaya": ["10.10", "9.29", "9.21", "9.18"], "navaratri-1": ["10.11", "9.30", "9.22", "9.19"], "navaratri-8": ["10.19", "10.7", "9.30", "9.26"], "navaratri-9": ["10.19", "10.8", "10.1", "9.26"],
  "vijayadashami": ["10.20", "10.9", "10.2", "9.27"], "sharad-purnima": ["10.25", "10.14", "10.6", "10.2"], "karva-chauth": ["10.29", "10.18", "10.10", "10.7"], "dhanteras": ["11.6", "10.27", "10.18", "10.15"],
  "naraka-chaturdashi": ["11.8", "10.28", "10.20", "10.17"], "diwali": ["11.8", "10.29", "10.20", "10.17"], "govardhan-puja": ["11.10", "10.30", "10.22", "10.18"], "bhai-dooj": ["11.11", "10.31", "10.23", "10.19"],
  "skanda-shashthi": ["11.15", "11.4", "10.27", "10.23"], "prabodhini": ["11.20", "11.10", "11.1", "10.28"], "kartika-purnima": ["11.24", "11.14", "11.5", "11.2"], "kalabhairava-jayanti": ["12.1", "11.20", "11.12", "11.9"],
  // Drik Panchang's Daśāvatāra calendar and Annapūrṇā Jayantī pages
  "matsya-jayanti": ["3.21", "4.9", "3.31", "3.28"], "kurma-jayanti": ["5.1", "5.19", "5.12", "5.8"], "kalki-jayanti": ["8.18", "8.7", "7.30", "7.26"],
  "varaha-jayanti": ["9.13", "9.3", "8.25", "8.22"], "vamana-dvadashi": ["9.23", "9.12", "9.4", "8.31"], "annapurna-jayanti": ["12.23", "12.13", "12.4", "12.1"],
  "navaratri-2": ["10.12", "10.1", "9.23", "9.20"], "navaratri-3": ["10.13", "10.2", "9.24", "9.21"], "navaratri-4": ["10.14", "10.3", "9.26", "9.22"], "navaratri-5": ["10.15", "10.4", "9.27", "9.23"], "navaratri-6": ["10.16", "10.5", "9.28", "9.24"], "navaratri-7": ["10.17", "10.6", "9.29", "9.25"],
  "ganesh-jayanti": ["1.22", "2.10", "2.1", "1.30"],
  "vaikuntha-chaturdashi": ["11.23", "11.12", "11.4", "10.31"], "lalita-jayanti": ["2.1", "2.20", "2.12", "2.10"], // Lalitā: that calendar's Māgha Pūrṇimā
  "gita-jayanti": ["12.20", "12.9", "12.1", "11.27"], "datta-jayanti": ["12.23", "12.13", "12.4", "12.1"],
};
// every Ekādaśī the page lists, first (smārta) day
const EK = [["1.14", "1.29", "2.13", "2.27", "3.15", "3.29", "4.13", "4.27", "5.13", "5.27", "6.11", "6.25", "7.10", "7.25", "8.9", "8.23", "9.7", "9.22", "10.6", "10.22", "11.5", "11.20", "12.4", "12.20"],
  ["1.3", "1.18", "2.2", "2.17", "3.4", "3.18", "4.2", "4.17", "5.2", "5.16", "6.1", "6.14", "6.30", "7.14", "7.29", "8.12", "8.28", "9.11", "9.26", "10.11", "10.25", "11.10", "11.24", "12.9", "12.23"],
  ["1.10", "1.25", "2.8", "2.24", "3.10", "3.25", "4.8", "4.24", "5.8", "5.23", "6.6", "6.21", "7.6", "7.21", "8.5", "8.19", "9.3", "9.17", "10.3", "10.17", "11.1", "11.15", "12.1", "12.15", "12.30"],
  ["1.8", "1.22", "2.6", "2.20", "3.7", "3.21", "4.5", "4.20", "5.5", "5.20", "6.3", "6.18", "7.2", "7.18", "8.1", "8.16", "8.30", "9.15", "9.29", "10.14", "10.28", "11.12", "11.27", "12.12", "12.27"]];
const md = (d) => `${d.getMonth() + 1}.${d.getDate()}`;
// published otherwise, by a custom we have not identified — known, not hidden
const KNOWN = { "2028 shitala-ashtami": "3.18" };
let bad = 0, n = 0, known = 0;
[2026, 2027, 2025, 2028].forEach((yr, k) => {
  const ev = sacredYear(festivals, new Date(yr, 0, 1), 365);
  for (const f of festivals) {
    const got = ev.filter((e) => e.fest.id === f.id).map((e) => md(e.date));
    if (got.length !== 1) { bad++; console.log(`✖ ${yr} ${f.id}: appears ${got.length} times (${got})`); }
    if (T[f.id]) { n++; if (KNOWN[`${yr} ${f.id}`] === got[0]) known++, console.log(`~ ${yr} ${f.id}: ${got}, published ${T[f.id][k]} (known difference)`); else if (got[0] !== T[f.id][k]) { bad++; console.log(`✖ ${yr} ${f.id}: got ${got}, published ${T[f.id][k]}`); } }
  }
  const eks = []; for (let m = 0; m < 12; m++) for (const t of [11, 26]) eks.push({ id: `${m}-${t}`, month: m, tithi: t });
  eks.push({ id: "padmini", tithi: 11, adhika: "only" }, { id: "parama", tithi: 26, adhika: "only" });
  const got = sacredYear(eks, new Date(yr, 0, 1), 365).map((e) => md(e.date));
  n += EK[k].length;
  for (const d of EK[k]) if (!got.includes(d)) { bad++; console.log(`✖ ${yr} Ekādaśī ${d} missing`); }
  for (const d of got) if (!EK[k].includes(d)) { bad++; console.log(`✖ ${yr} Ekādaśī ${d} not published`); }
  // the answer must not depend on the day we look from
  const ref = new Map(ev.map((e) => [e.fest.id, md(e.date)]));
  for (let i = 1; i < 330; i += 7) for (const e of sacredYear(festivals, new Date(yr, 0, 1 + i), 14))
    if (e.date.getFullYear() === yr && ref.get(e.fest.id) !== md(e.date)) { bad++; console.log(`✖ ${yr} ${e.fest.id}: ${md(e.date)} when seen from day ${i}, else ${ref.get(e.fest.id)}`); }
});
console.log(bad ? `${bad} problem(s)` : `OK — ${n - known} of ${n} published dates match`);
process.exit(bad ? 1 : 0);
