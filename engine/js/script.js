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
  "Text": "ग्रंथ", "Loka": "लोक", "Yuga": "युग", "Figure": "ऋषि/संत", "Compare two beings": "दो की तुलना",
};
const PH = {
  "Search — Narasimha, Bhāgavata, Kurukṣetra…": "खोजें — नरसिंह, भागवत, कुरुक्षेत्र…",
  "Ask the cosmos…": "ब्रह्मांड से पूछें…",
};
const REV = Object.fromEntries(Object.entries(HI).map(([k, v]) => [v, k]));
const REVPH = Object.fromEntries(Object.entries(PH).map(([k, v]) => [v, k]));

export class Script {
  constructor(engine, { onChange } = {}) {
    this.engine = engine; this.onChange = onChange;
    this.mode = localStorage.getItem("ananta.script") === "deva" ? "deva" : "latin";
    let raf = 0;
    this.obs = new MutationObserver(() => { if (this.mode !== "deva") return; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => this._apply(document.body, HI, PH)); });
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
