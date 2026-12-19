// script.js — one tap between Roman (IAST) and Devanāgarī: map labels are transliterated, and the
// interface's fixed words switch to Hindi. Works by swapping known text nodes (and placeholders) in
// place, so every view — cards, timeline, modals — follows without each module knowing about it.

import { toHinglish, needsHinglish, loadHinglish, nameWords } from "./hinglish.js";
import { devaName, toDevanagari } from "./translit.js";

const HI = {
  // views & lenses
  "Cosmos": "ब्रह्मांड", "Network": "जाल", "By age": "युगानुसार", "Yugas": "चार युग", "Lokas": "चौदह लोक",
  "Sacred Places": "तीर्थ", "Nine Grahas": "नवग्रह",
  // toolbar
  "Surprise": "अचरज", "Stories": "कथाएँ", "Trace": "पथ", "Quiz": "प्रश्नोत्तरी", "Beheld": "दर्शन",
  "Saved": "सहेजे", "Narrate": "वाचन", "Ambience": "नाद", "Guide": "मार्गदर्शन",
  "Chronicle": "इतिवृत्त", "For you": "आपके लिए", "Explore": "खोजें", "Ask": "पूछें", "Learn": "जानें", "The Moon's mansion, the tithi and the lunar month of the day you were born — the star a family remembers, and the lunar birthday it keeps.": "आपके जन्म के दिन का नक्षत्र, तिथि और चंद्र मास — वह नक्षत्र जिसे परिवार याद रखता है, और वह तिथि जिस पर जन्मदिन मनाया जाता है।", "Worked out in your browser — nothing is sent anywhere. Without a time the Moon is read at noon; it changes mansion about once a day.": "यह गणना आपके ब्राउज़र में ही होती है, कुछ भी कहीं भेजा नहीं जाता। समय न देने पर चंद्रमा दोपहर का माना जाता है; वह लगभग हर दिन नक्षत्र बदलता है।", "Date of birth": "जन्म तिथि", "Time (optional)": "समय (वैकल्पिक)", "Remember on this device": "इस उपकरण पर याद रखें", "Gallery": "चित्रशाला", "Sacred Year": "पर्व", "More": "और", "Path": "साधना", "Atlas": "मानचित्र",
  // the Sacred Year & Go anywhere
  "Today": "आज", "Sky": "आकाश", "✧ See in the sky": "✧ आकाश में देखें", "❁ See in the worlds": "❁ लोकों में देखें", "❁ Scroll through all the worlds ↓": "❁ सब लोकों से होकर जाएँ ↓", "Stars": "तारे", "⌂ Back to the universes": "⌂ ब्रह्मांडों पर लौटें", "Verse of the day": "आज का श्लोक", "Verse for this day": "इस दिन का श्लोक", "Guided journeys": "मार्गदर्शित यात्राएँ", "All journeys": "सभी यात्राएँ", "Journey complete": "यात्रा पूर्ण",
  "The Sacred Year": "पावन वर्ष", "📅 Add to my calendar": "📅 मेरे कैलेंडर में जोड़ें", "↗ Share this day": "↗ यह दिन साझा करें", "✧ Play the story": "✧ कथा देखें", "📍 Near me": "📍 मेरे पास", "✦ Your birth star": "✦ आपका जन्म-नक्षत्र", "✦ Read my sky": "✦ मेरा आकाश पढ़ें", "Your birth star": "आपका जन्म-नक्षत्र",
  "Go to": "जाएँ", "Beings": "देव-प्राणी", "Festivals": "उत्सव", "Coming up": "आगामी", "Pick up where you left off": "जहाँ छोड़ा था",
  "ruled by": "अधिपति", "Presides over": "अधिपति हैं", "Presided over by": "अधिष्ठाता", "Born under": "जन्म-नक्षत्र", "Birth star": "जन्म-तारा", "🪔 Festivals": "🪔 उत्सव", "☾ 27 Mansions": "☾ २७ नक्षत्र", "☀ Today": "☀ आज का दिन", "Today's Pañcāṅga": "आज का पञ्चाङ्ग", "Vāra": "वार", "Tithi": "तिथि", "Nakṣatra": "नक्षत्र", "Yoga": "योग", "Karaṇa": "करण", "Sunrise": "सूर्योदय", "Sunset": "सूर्यास्त", "Moonrise": "चन्द्रोदय", "Moonset": "चन्द्रास्त", "Rāhu-kāla": "राहुकाल", "Brahma-muhūrta": "ब्राह्म मुहूर्त", "Also show": "यह भी दिखाएँ", "Kept above all at": "विशेष रूप से मनाया जाता है", "Festivals kept here": "यहाँ के पर्व", "🌿 Ekādaśīs": "🌿 एकादशी", "🌕 Full moons": "🌕 पूर्णिमा", "🌑 New moons": "🌑 अमावस्या", "The 27 Mansions": "सत्ताईस नक्षत्र", "Ruled by": "स्वामी", "Birth star of": "इनका जन्म-नक्षत्र",
  // card
  "☆ Save": "☆ सहेजें", "★ Saved": "★ सहेजा", "↗ Share": "↗ साझा", "⇄ Compare": "⇄ तुलना", "🔊 Listen": "🔊 सुनें",
  "✧ Play story": "✧ कथा चलाएँ", "Explore next": "आगे देखें", "Family": "परिवार", "Did you know?": "क्या आप जानते हैं?",
  "Kind": "प्रकार", "Galaxy": "आकाशगंगा", "Tradition": "परंपरा", "Age": "काल", "Place": "स्थान", "Threads": "सूत्र",
  "Citations": "प्रमाण", "Tellings": "कथांतर", "You": "आप", "Parents": "माता-पिता", "Siblings": "भाई-बहन",
  "Consorts": "जीवनसाथी", "Children": "संतान", "Earlier birth": "पूर्वजन्म", "Reborn as": "पुनर्जन्म",
  // timeline
  "Timeline ▾": "कालरेखा ▾", "Timeline ▴": "कालरेखा ▴", "All history": "संपूर्ण इतिहास", "With": "साथ", "Who": "कौन",
  "◎ See them on the map": "◎ मानचित्र पर देखें", "✦ The full story": "✦ पूरी कथा", "✦ the telling ends": "✦ कथा पूर्ण",
  "first told ✦": "प्रथम उल्लेख ✦", "from the story": "कथा से", "History of the cosmos": "ब्रह्मांड का इतिहास",
  // ages
  "Dawn of Creation": "सृष्टि का आरंभ", "Devas & Asuras": "देव और असुर", "The Vedic Seers": "वैदिक ऋषि",
  "Kings of the Sun": "सूर्यवंशी राजा", "The Rāmāyaṇa": "रामायण", "Kings of the Moon": "चंद्रवंशी राजा",
  "The Mahābhārata": "महाभारत", "Dawn of Kali": "कलियुग का आरंभ",
  // misc
  "Key ▾": "कुंजी ▾", "◉ Key ▸": "◉ कुंजी ▸", "Deity": "देवता", "Avatāra": "अवतार", "Story": "कथा", "Character": "पात्र",
  "Text": "ग्रंथ", "Loka": "लोक", "Yuga": "युग", "Age & time": "युग और काल", "Figure": "ऋषि/संत", "Compare two beings": "दो की तुलना",
};
// how one being stands to another
Object.assign(HI, {
  "avatar of": "इनके अवतार", "incarnation of": "इनका अंशावतार", "emanates from": "इनसे प्रकट", "consort of": "इनके जीवनसाथी", "child of": "इनकी संतान", "parent of": "इनके माता-पिता",
  "appears in": "इस कथा में", "narrated in": "इस ग्रंथ में वर्णित", "rebirth of": "इनका पुनर्जन्म", "leads to": "इसका परिणाम", "boon": "वरदान", "slays": "इनका वध किया",
  "slain by": "इनके हाथों वध", "devotee of": "इनके भक्त", "enemy of": "इनके शत्रु", "abode of": "इनका धाम", "one of": "इस समूह में", "followed by": "इसके बाद",
  "set in": "इस स्थान पर", "disciple of": "इनके शिष्य", "teacher of": "इनके गुरु", "explains": "इसकी व्याख्या", "explained by": "इनके द्वारा व्याख्या", "critiques": "इसकी आलोचना",
  "critiqued by": "इनके द्वारा आलोचना", "identified with": "इनसे अभिन्न", "presided over by": "इनके अधीन", "presides over": "इनके अधिपति", "born under": "इस नक्षत्र में जन्म", "birth star of": "इस नक्षत्र में जन्मे",
  "sibling of": "इनके भाई-बहन", "serves": "इनकी सेवा में", "served by": "इनके सेवक", "companion of": "इनके साथी", "descendant of": "इनके वंशज", "ancestor of": "इनके पूर्वज",
  "linked with": "इनसे जुड़े", "caused by": "इसका कारण", "consort": "जीवनसंगी", "dwells at": "इस धाम में निवास", "emanates into": "इनसे प्रकट हुए", "follows": "इसके पूर्व", "has avatar": "इनका अवतार", "reborn as": "अगला जन्म", "revered by": "इन्हें पूजने वाले", "scene of": "यहाँ की घटनाएँ", "incarnates as": "इन रूपों में जन्म", "features": "इसमें पात्र", "includes": "इसमें सम्मिलित", "narrates": "इसमें वर्णित", "27 Mansions": "२७ नक्षत्र",
  "⏳ Timeline": "⏳ समयरेखा", "🗺 Journey": "🗺 यात्रा", "✦ Cosmos": "✦ ब्रह्मांड", "✦ Bright star": "✦ उज्ज्वल तारा", "Read my sky": "मेरा आकाश पढ़ें", "Janma-nakṣatra": "जन्मकालीन चंद्र-नक्षत्र", "Utsava-cakra": "उत्सव-चक्र",
});
const PH = {
  "Search — Narasimha, Bhāgavata, Kurukṣetra…": "खोजें — नरसिंह, भागवत, कुरुक्षेत्र…",
  "Search — Narasiṁha, Bhāgavata, Kurukṣetra…": "खोजें — नृसिंह, भागवत, कुरुक्षेत्र…",
  "Ask the cosmos…": "ब्रह्मांड से पूछें…",
  "Go anywhere — a being, a view, a festival…": "कहीं भी जाएँ — देव, दृश्य या उत्सव…",
};
// everything else the site says: whole phrases, and patterns with a name or a number in them (data/ui-hi.json, read when needed)
let UI = null, named = null; const told = new Map();
const json = (u) => fetch(u).then((r) => r.json());
const loadUI = () => (UI ||= Promise.all([json("../data/ui-hi.json"), json("../data/short-hi.json")]).then(([d, s]) => (UI = { phrases: { ...s.epithets, ...d.notes, ...d.phrases }, loci: d.loci, patterns: d.patterns.map(([a, b]) => [new RegExp(`^${a}$`), b]) })).catch(() => { UI = null; }));
const SANSKRIT = /[āīūṛṝḷśṣṭḍṇṅñṃṁḥḻĀĪŪṚŚṢṬḌṆ]/;
// a short label with an English word in it must not be spelled out letter by letter: "Rāma crowned", "Your yātrā", "Daṇḍaka Forest"
const ENGLISH = /^(?:\w*[fqwxz]\w*|your|my|lake|forest|mount|river|cosmos|slays?|king|queen|temple|story|born|sun|moon|day|night|age|end|hill|city|sea|sons?|fire|song|test|curse|sage|lord|great)$/i;
const english = (k) => k.split(/\s+/).some((w) => /^[a-z]{3,}$/.test(w) || (/^[A-Za-z]+$/.test(w) && ENGLISH.test(w)));
const asName = (k) => (k.length < 40 && !english(k) && SANSKRIT.test(k) && /^[\p{L}\p{M}\s'-]+$/u.test(k) && k.split(/\s+/).length < 4 && !/\b(the|of|and|to|in|is|a)\b/i.test(k) ? toDevanagari(k).replace(/्(?=\s|$)/g, "") : null);
// "Vālmīki Rāmāyaṇa Bala.2": the book, and the part of an epic, are said in Hindi; the number stays
function cited(k) {
  const m = /^(.+?)(?: ([A-Z][a-z]+(?:[.-][A-Z][a-z]+)*))?[. ]?([\d.,–-]*)$/.exec(k); if (!m || (!m[2] && !m[3])) return null;
  const b = UI?.phrases?.[m[1]] || named?.get(m[1]) || asName(m[1]); if (!b) return null;
  const part = (w) => (/Rāmāyaṇa|Mahābhārata/.test(m[1]) && UI?.phrases?.["@" + w]) || UI?.loci?.[w] || w.split(".").map((x) => UI?.loci?.[x] || x).join(" ");
  return [b, m[2] && part(m[2]), m[3]].filter(Boolean).join(" ");
}
// several things in a row, when every one of them can be said
function parts(k, by) { if (!k.includes(by) || k.length > 160) return null; const p = k.split(by).map((x) => (/[A-Za-z]/.test(x) && !/^\d[\d:]* ?[ap]m$/i.test(x) ? say(x.trim()) : x)); return p.every(Boolean) ? p.join(by) : null; }
function say(k) {
  if (HI[k]) return HI[k]; if (!/[A-Za-z]/.test(k)) return null;
  if (told.has(k)) return told.get(k); if (told.size > 9000) told.clear();
  let r = UI?.phrases?.[k] || named?.get(k) || null;
  if (!r) { const n = /^(.+?) · (\d+)$/.exec(k), w = n && (HI[n[1]] || UI?.phrases?.[n[1]]); if (w) r = `${w} · ${n[2]}`; } // "Timeline · 28": the words change, the count stays
  if (!r && k.length < 900) for (const [re, hi] of UI?.patterns || []) {
    const m = re.exec(k); if (!m) continue; let ok = true;
    r = hi.replace(/\{([@,]?)(\d)\}/g, (_, at, i) => { const p = (m[i] || "").trim(); if (!p) return ""; if (at === ",") return p.split(", ").map((x) => say(x) || x).join(", "); const s = say(at + p); if (!s && /(^|\s)[a-z]{2,}/.test(p)) ok = false; return (/^\s/.test(m[i]) ? " " : "") + (s || p); }).replace(/\$(\d)/g, (_, i) => m[i] || "");
    if (ok) break; r = null;
  }
  if (!r) r = asName(k) || cited(k) || parts(k, " · ") || parts(k, " & ") || parts(k, ", ");
  told.set(k, r); return r;
}
const REV = Object.fromEntries(Object.entries(HI).map(([k, v]) => [v, k]));
const REVPH = Object.fromEntries(Object.entries(PH).map(([k, v]) => [v, k]));

// an English sentence of the site, in Hindi, for reading aloud (the page itself is translated where it stands)
export const aloud = (t) => say(String(t).trim()) || t;
export const inHindi = (text) => HI[text] || text;
const SWAP = new WeakMap(); // a text node, or an element's attributes, as written in English
const STAY = "canvas, script, style, .desc, .ll-sum, .telling-sum, .brand, .intro-title, textarea, [contenteditable], .node-deva, .verse-dev, .verse-iast, .pn-dev, [lang=sa], .lang-menu, .art-credit, .chron-credit, .node-name";

// Hinglish is the Hindi page with every Hindi word spelled in Roman letters, on the page and on the canvas alike
const SAID = new WeakMap(); // a text node, or an element's attributes, as they were before that
const ATTRS = ["placeholder", "title", "aria-label", "data-tip"], KEEP = ".brand, .intro-title, script, style, textarea, [contenteditable], .node-deva, .verse-dev, .verse-iast, .pn-dev, [lang=sa], .lang-menu";
let hing = false; const drawn = new Map();
const onCanvas = (t) => { if (!hing || typeof t !== "string" || !needsHinglish(t)) return t; let r = drawn.get(t); if (r == null) { if (drawn.size > 6000) drawn.clear(); drawn.set(t, (r = toHinglish(t))); } return r; };
for (const k of ["fillText", "strokeText", "measureText"]) { const was = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function (t, ...a) { return was.call(this, this.keepScript ? t : onCanvas(t), ...a); }; }
export const inHinglish = (t) => (hing ? toHinglish(t) : t);
function texts(root) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out = []; for (let t = w.nextNode(); t; t = w.nextNode()) out.push(t); return out; }
function romanise(root) {
  for (const t of texts(root)) { const v = t.nodeValue; if (!needsHinglish(v) || t.parentElement?.closest(KEEP)) continue; const r = toHinglish(v); if (r !== v) { SAID.set(t, [v, r]); t.nodeValue = r; } }
  for (const el of root.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(","))) for (const a of ATTRS) {
    const v = el.getAttribute(a); if (!v || !needsHinglish(v) || el.closest(".lang-menu")) continue; const r = toHinglish(v); if (r === v) continue;
    const m = SAID.get(el) || {}; m[a] = [v, r]; SAID.set(el, m); el.setAttribute(a, r);
  }
}
function unromanise(root) {
  for (const t of texts(root)) { const m = SAID.get(t); if (m && t.nodeValue === m[1]) t.nodeValue = m[0]; }
  for (const el of root.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(","))) { const m = SAID.get(el); if (m) for (const a in m) if (el.getAttribute(a) === m[a][1]) el.setAttribute(a, m[a][0]); }
}

export const LANGS = [["latin", "English", "A"], ["deva", "हिंदी", "अ"], ["hing", "Hinglish", "Aa"]];
export class Script {
  constructor(engine, { onChange } = {}) {
    this.engine = engine; this.onChange = onChange;
    const kept = localStorage.getItem("ananta.script"); this.mode = LANGS.some((l) => l[0] === kept) ? kept : "latin";
    let raf = 0;
    const again = () => { if (this.mode === "latin") return; this._apply(document.body, HI, PH); if (hing) romanise(document.body); };
    this.obs = new MutationObserver(() => { if (this.mode === "latin" || raf) return; raf = requestAnimationFrame(() => { raf = 0; again(); }); }); // one pass a frame, never put off
    this.obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRS });
    this.ready = this.mode === "latin" ? Promise.resolve() : this.set(this.mode).catch(() => {}); // a link opened at the start waits for the language
  }
  toggle() { const i = LANGS.findIndex((l) => l[0] === this.mode); this.set(LANGS[(i + 1) % LANGS.length][0]); } // the D key goes round
  async set(m) {
    this.mode = m;
    try { localStorage.setItem("ananta.script", m); } catch {}
    if (m !== "latin") { await loadUI(); if (!named) { named = new Map(); for (const n of this.engine.graph.all()) { const d = devaName(n); if (d && !named.has(n.name)) named.set(n.name, d); } } told.clear(); if (this.mode !== m) return; }
    if (m === "hing") { await loadHinglish("../data/hinglish.json", () => nameWords(this.engine.graph.all(), devaName)); if (this.mode !== m) return; }
    if (hing) unromanise(document.body);
    hing = m === "hing"; drawn.clear();
    this.engine.script = m === "latin" ? "latin" : "deva"; // Hinglish is Hindi underneath
    document.documentElement.lang = m === "deva" ? "hi" : m === "hing" ? "hi-Latn" : "en";
    document.body.classList.toggle("script-deva", m === "deva"); document.body.classList.toggle("script-hing", hing);
    if (m === "latin") this._apply(document.body, REV, REVPH); else this._apply(document.body, HI, PH);
    if (hing) romanise(document.body);
    if (this.onChange) await this.onChange(m);
    if (m !== "latin") this._apply(document.body, HI, PH); // what was just drawn afresh, before it is spelled
    if (hing) romanise(document.body);
  }
  _apply(root, dict, ph) {
    const back = dict === REV, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
    for (let t = w.nextNode(); t; t = w.nextNode()) {
      const v = t.nodeValue, was = SWAP.get(t);
      if (back) { const k = v.trim(); if (was && was[1] === v) hits.push([t, was[0]]); else if (dict[k]) hits.push([t, v.replace(k, dict[k])]); continue; }
      if ((was && was[1] === v) || SAID.get(t)?.[1] === v) continue;
      const k = v.trim(), r = k && say(k); if (!r || r === k || t.parentElement?.closest(STAY)) continue;
      hits.push([t, v.replace(k, () => r)]);
    }
    for (const [t, r] of hits) { if (back) SWAP.delete(t); else SWAP.set(t, [t.nodeValue, r]); t.nodeValue = r; }
    for (const el of root.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(","))) {
      const was = SWAP.get(el);
      for (const a of ATTRS) {
        const v = el.getAttribute(a); if (!v) continue;
        if (back) { if (was?.[a]?.[1] === v) el.setAttribute(a, was[a][0]); else if (a === "placeholder" && ph[v]) el.setAttribute(a, ph[v]); continue; }
        if (was?.[a]?.[1] === v || SAID.get(el)?.[a]?.[1] === v) continue;
        const r = (a === "placeholder" && ph[v]) || say(v.trim()); if (!r || r === v || el.closest(".lang-menu")) continue;
        const m = SWAP.get(el) || {}; m[a] = [v, r]; SWAP.set(el, m); el.setAttribute(a, r);
      }
      if (back) SWAP.delete(el);
    }
  }
}
