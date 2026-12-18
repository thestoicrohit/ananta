// script.js — one tap between Roman (IAST) and Devanāgarī: map labels are transliterated, and the
// interface's fixed words switch to Hindi. Works by swapping known text nodes (and placeholders) in
// place, so every view — cards, timeline, modals — follows without each module knowing about it.

const HI = {
  // views & lenses
  "Cosmos": "ब्रह्मांड", "Network": "जाल", "By age": "युगानुसार", "Yugas": "चार युग", "Lokas": "चौदह लोक",
  "Sacred Places": "तीर्थ", "Nine Grahas": "नवग्रह",
  // toolbar
  "Surprise": "अचरज", "Stories": "कथाएँ", "Trace": "पथ", "Quiz": "प्रश्नोत्तरी", "Beheld": "दर्शन",
  "Saved": "सहेजे", "Narrate": "वाचन", "Ambience": "नाद", "Guide": "मार्गदर्शन",
  "Chronicle": "इतिवृत्त", "Learn": "जानें", "The Moon's mansion, the tithi and the lunar month of the day you were born — the star a family remembers, and the lunar birthday it keeps.": "आपके जन्म के दिन का नक्षत्र, तिथि और चंद्र मास — वह नक्षत्र जिसे परिवार याद रखता है, और वह तिथि जिस पर जन्मदिन मनाया जाता है।", "Worked out in your browser — nothing is sent anywhere. Without a time the Moon is read at noon; it changes mansion about once a day.": "यह गणना आपके ब्राउज़र में ही होती है, कुछ भी कहीं भेजा नहीं जाता। समय न देने पर चंद्रमा दोपहर का माना जाता है; वह लगभग हर दिन नक्षत्र बदलता है।", "Date of birth": "जन्म तिथि", "Time (optional)": "समय (वैकल्पिक)", "Remember on this device": "इस उपकरण पर याद रखें", "Gallery": "चित्रशाला", "Sacred Year": "पर्व", "More": "और", "Path": "साधना", "Atlas": "मानचित्र",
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
const PH = {
  "Search — Narasimha, Bhāgavata, Kurukṣetra…": "खोजें — नरसिंह, भागवत, कुरुक्षेत्र…",
  "Search — Narasiṁha, Bhāgavata, Kurukṣetra…": "खोजें — नृसिंह, भागवत, कुरुक्षेत्र…",
  "Ask the cosmos…": "ब्रह्मांड से पूछें…",
  "Go anywhere — a being, a view, a festival…": "कहीं भी जाएँ — देव, दृश्य या उत्सव…",
};
const REV = Object.fromEntries(Object.entries(HI).map(([k, v]) => [v, k]));
const REVPH = Object.fromEntries(Object.entries(PH).map(([k, v]) => [v, k]));

export class Script {
  constructor(engine, { onChange } = {}) {
    this.engine = engine; this.onChange = onChange;
    this.mode = localStorage.getItem("ananta.script") === "deva" ? "deva" : "latin";
    let raf = 0;
    this.obs = new MutationObserver(() => { if (this.mode !== "deva") return; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => this.mode === "deva" && this._apply(document.body, HI, PH)); });
    this.obs.observe(document.body, { childList: true, subtree: true });
    if (this.mode === "deva") this._set("deva");
  }
  toggle() { this._set(this.mode === "deva" ? "latin" : "deva"); }
  _set(m) {
    this.mode = m;
    try { localStorage.setItem("ananta.script", m); } catch {}
    this.engine.script = m;
    document.documentElement.lang = m === "deva" ? "hi" : "en";
    document.body.classList.toggle("script-deva", m === "deva");
    if (m === "deva") this._apply(document.body, HI, PH); else this._apply(document.body, REV, REVPH);
    if (this.onChange) this.onChange(m);
  }
  _apply(root, dict, ph) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits = [];
    for (let t = w.nextNode(); t; t = w.nextNode()) {
      const k = t.nodeValue.trim();
      if (k && dict[k] && !t.parentElement?.closest("canvas, script, style, .desc, .ll-sum, .telling-sum")) hits.push([t, k]);
    }
    for (const [t, k] of hits) t.nodeValue = t.nodeValue.replace(k, dict[k]);
    for (const el of root.querySelectorAll("input[placeholder]")) if (ph[el.placeholder]) el.placeholder = ph[el.placeholder];
  }
}
