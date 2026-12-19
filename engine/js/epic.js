// epic.js — the Rāmāyaṇa, the Mahābhārata, the life of Kṛṣṇa and the Devī Māhātmya, told whole. The story scrolls; beside it the land of India lies open and the
// road of the story draws itself from place to place. On the eighteen days of the war the land gives way to the field (battle.js); for Kṛṣṇa the map comes down into Braj (braj.js); the Goddess has a sky of her own (devi.js).
// Words: data/epics.json + data/epics-hi.json, built by tools/build-epics.mjs. Built on the Chronicle's scroll.
// Key I · #/epic · #/epic/<ramayana|mahabharata|krishna|devi>/<scene>
import { Chronicle } from "./chronicle.js";
import { shareLink } from "./lifeline.js";
import { Battle } from "./battle.js";
import { Braj, BRAJ } from "./braj.js";
import { DeviStage } from "./devi.js";

const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const COS = Math.cos((22 * Math.PI) / 180), proj = (lat, lon) => [(lon - 60) * COS * 10, (38 - lat) * 10]; // the Sacred Atlas's own projection
const TAU = Math.PI * 2, STORE = "ananta.epic", FONT = '"Inter", system-ui, "Noto Sans Devanagari", sans-serif', SERIF = 'Georgia, "Noto Serif Devanagari", serif';
const COLOR = { ramayana: "#f0b65c", mahabharata: "#e58fb6", krishna: "#7fb2ff", devi: "#ff9a7e" }, ROMAN = "I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII".split(" ");
const LEDE = {
  ramayana: ["A prince walks into the forest to keep his father's word. Follow him from Ayodhyā to Laṅkā and home again.", "एक राजकुमार पिता के वचन के लिए वन चला जाता है। अयोध्या से लंका और फिर घर तक उनके साथ चलिए।"],
  mahabharata: ["Five brothers, a hundred cousins and one throne. Follow them from the court to the forest, to the field, and up into the snow.", "पाँच भाई, सौ चचेरे भाई और एक सिंहासन। दरबार से वन, वन से रणभूमि, और फिर हिमालय तक उनके साथ चलिए।"],
  krishna: ["Born in a prison, raised among cows, king of a city in the sea. His whole life, after the Bhāgavata Purāṇa.", "कारागार में जन्म, गायों के बीच बचपन, और समुद्र में एक नगरी। भागवत पुराण के अनुसार उनका पूरा जीवन।"],
  devi: ["The gods have lost. One light gathers out of all of them, and it is a woman. The Devī Māhātmya, read aloud every Navarātri.", "देवता हार चुके हैं। सबका तेज मिलकर एक होता है, और वह एक स्त्री है। देवी माहात्म्य, जिसका पाठ हर नवरात्रि में होता है।"],
};
const FACE = { ramayana: "rama", mahabharata: "gita-upadesha", krishna: "krishna", devi: "durga" }, NEXT = { ramayana: "mahabharata", mahabharata: "krishna", krishna: "devi", devi: "ramayana" };

// where the stories' forests stood, for the trees on the map: latitude, longitude, reach in degrees, trees
const FORESTS = [[19.6, 80.4, 2.6, 46], [27.3, 80.6, 0.9, 11], [29.5, 76.4, 0.7, 9], [15.2, 76.2, 1.2, 14], [25.1, 81, 0.8, 9], [23.2, 78.4, 1.8, 18]];
const FIRE = new Set(["burning", "lac", "khandava", "fire", "svayamvara", "rite", "raid"]);

export class Epic extends Chronicle {
  constructor(graph, engine, ui, opts) {
    super(graph, engine, ui, opts); Object.assign(this, { kin: opts.kin, nameOf: opts.nameOf }); this.subject = { epic: null }; this.battle = new Battle(); this.braj = new Braj(proj); this.goddess = new DeviStage(); this.cam = null;
    try { this.mark = JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch { this.mark = {}; }
  }
  get ready() { return true; }
  t(en, hi) { return this.engine.script === "deva" ? hi : en; }
  async load() { // the story is fetched once, its Hindi only when somebody reads Hindi
    const get = async (f) => { const r = await fetch(`../data/${f}.json`); if (!r.ok) throw new Error(f); return r.json(); };
    this.data ||= await get("epics"); if (this.engine.script === "deva") this.hi ||= await get("epics-hi").catch(() => null); this._index(); return this.data;
  }
  _index() { if (this.byBeing) return; this.byBeing = new Map(); for (const [key, e] of Object.entries(this.data.epics)) for (const b of e.books) for (const s of b.scenes) for (const w of s.who) { if (!this.byBeing.has(w)) this.byBeing.set(w, []); this.byBeing.get(w).push([key, s.id]); } }
  scenesOf(id) { return this.byBeing?.get(id) || []; }
  // on a being's card: the scenes it appears in, three of them and the way to the rest
  cardRow(id) {
    const all = this.scenesOf(id); if (!all.length) return null; const T = this.t.bind(this), box = h("div", "moments ep-row"), far = all.length > 3 ? [all[0], all[all.length >> 1], all.at(-1)] : all; box.append(h("h2", "section-h", T("Scenes from the great stories", "महाकथाओं के दृश्य")));
    for (const [key, sid] of far) { const { book, scene } = this._find(key, sid), w = this.said(key, book, scene), r = h("button", "mom-row"), x = h("span", "mom-text"); r.append(h("span", "mom-dot")); x.append(h("span", "mom-title", w.title), h("span", "mom-sub", `${this.title(key)} · ${this.said(key, book).name}`)); r.append(x); r.onclick = () => this.open(key, sid); box.append(r); }
    return box;
  }
  _find(key, id) { for (const book of this.data.epics[key].books) for (const scene of book.scenes) if (scene.id === id) return { book, scene }; return null; }
  sceneName(key) { if (!this.data) return null; const [epic, id] = key.split("/"), at = this._find(epic, id); return at && this.said(epic, at.book, at.scene).title; }
  // every painting made for a scene, for the credits
  pictures() { const out = []; if (this.data) for (const [epic, e] of Object.entries(this.data.epics)) for (const b of e.books) for (const s of b.scenes) if (s.img) out.push({ epic, id: s.id, title: this.said(epic, b, s).title, img: s.img, told: () => this.said(epic, b, s), open: () => this.open(epic, s.id) }); return out; }
  // for Ask: "what happened on day 13 of the war?", "महाभारत की कथा", "Ramayan ki kahani sunao"
  answer(raw) {
    if (!this.data) return null; const T = this.t.bind(this), q = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966), war = /\b(war|battle|kurukshetra|mahabharat\w*|yudd?h)\b|युद्ध|महाभारत|कुरुक्षेत्र/.test(q);
    const n = war && +(/\bday (\d{1,2})\b/.exec(q) || /\b(\d{1,2})(?:st|nd|rd|th) day\b/.exec(q) || /(\d{1,2})\s?(?:ve|va|vaan|van|ven|vein|वें|वे|वाँ|वां|वा)?\s?(?:din\b|दिन)/.exec(q) || [])[1], act = (label, id, scene) => ({ label, type: "epic", id, scene });
    const base = { question: raw, kind: "epic", subject: null, lines: [], path: [], follow: [] };
    if (n >= 1 && n <= 18) { const key = "mahabharata", [b, s] = this.data.epics[key].books.flatMap((b) => b.scenes.map((s) => [b, s])).find(([, s]) => s.day?.n === n && !s.day.night), w = this.said(key, b, s); return { ...base, headline: w.title, lead: w.text, cites: s.sources, actions: [act(T("➳ See the field that day", "➳ उस दिन की रणभूमि देखें"), key, s.id)] }; }
    const key = /\b(life|story|katha|kahani|jeevan|jivan) of (lord |shri |sri )?kri?shna|\bkri?shna('s)? (ki |ka |ke )?(whole |poori |puri )?(life|story|katha|kahani|jeevan|jivan|leela|lila)\b/.test(q) || /कृष्ण (का|की) (पूरा |पूरी |संपूर्ण )?(जीवन|कथा|कहानी|लीला)/.test(q) ? "krishna" : /\bdev[iy]\s?mah[aā]tm|\bdurga\s?sapt\w*|\bchandi\s?pa(a)?th/.test(q) || /देवी\s?माहात्म्य|देवी\s?महात्म्य|दुर्गा\s?सप्तशती|चंडी\s?पाठ/.test(q) ? "devi" : /\bramayan/.test(q) || /रामायण/.test(q) ? "ramayana" : /\bmahabharat/.test(q) || /महाभारत/.test(q) ? "mahabharata" : null;
    if (key && /\b(tell|read|show|story|whole|life|play|summar\w+|katha|jeevan|jivan|lila|leela|kahani|sunao|dikhao|padho)\b|कथा|कहानी|जीवन|लीला|सुनाओ|दिखाओ|पढ़/.test(q) && q.split(/\s+/).length < 9) { const at = this._marked(key); return { ...base, headline: this.title(key), lead: T(...LEDE[key]), actions: [act(T("➳ From the beginning", "➳ आरंभ से"), key), ...(at ? [act(T("Continue: ", "आगे पढ़ें: ") + this.said(key, at.book, at.scene).title, key, at.scene.id)] : [])] }; }
    return null;
  }
  // for Go anywhere: scenes by their title, in the language of the reader
  find(score) {
    if (!this.data) return []; const out = []; for (const [key, e] of Object.entries(this.data.epics)) for (const b of e.books) for (const s of b.scenes) { const w = this.said(key, b, s), v = Math.max(score(s.title), score(w.title)); if (v > 0) out.push({ s: v, label: w.title, sub: `${this.title(key)} · ${this.said(key, b).name}`, run: () => this.open(key, s.id) }); } return out;
  }
  // a scene's or a book's words in the reader's language
  said(key, b, s) { const w = this.engine.script === "deva" && this.hi?.scenes[`${key}/${s ? b.id + "/" + s.id : b.id}`]; return s ? (w ? { title: w[0], text: w[1], note: w[2] } : s) : w ? { name: w[0], blurb: w[1] } : b; }
  title(key) { return this.t(this.data.epics[key].title, this.hi?.epics[key]); }
  place(id) { if (!id) return null; const p = this.data.spots[id] || this.graph.geo?.places[id]; if (id === "svarga") return { x: proj(36.6, 80)[0], y: proj(36.6, 80)[1], name: this.t("Heaven", "स्वर्ग"), sky: true }; if (!p) return null; const [x, y] = proj(p.lat, p.lon); return { x, y, name: this.data.spots[id] ? this.t(p.name, this.hi?.spots[id]) : this.nameOf(id), trad: !!this.data.spots[id] || p.kind === "trad" }; }
  _key(s = this.subject) { return "epic" + (s.epic ? "/" + s.epic : ""); }
  _hashFor(id) { return this._key() + (id && this.subject.epic ? "/" + id : ""); }

  async open(epic, id) {
    const turn = (this._turn = (this._turn || 0) + 1);
    try { await this.load(); } catch { const b = h("div", "toast", this.t("The story could not be loaded. Check the connection and try again.", "कथा लोड नहीं हो सकी। इंटरनेट जाँचकर फिर कोशिश करें।")); document.body.append(b); setTimeout(() => b.remove(), 5000); return; }
    if (turn !== this._turn) return; const was = this.isOpen(); this._teardown(); this.subject = { epic: this.data.epics[epic] ? epic : null }; this.active = -1; this._build();
    if (was) { this.root.classList.add("open", "instant"); requestAnimationFrame(() => this.root?.classList.remove("instant")); }
    if (this.engine.mode !== "cosmos") document.querySelector('[data-view="cosmos"]')?.click();
    this.ui.hide?.(); document.body.classList.add("chron-open", "epic-open"); void this.root.offsetWidth; this.root.classList.add("open"); if (!this._held) { this._held = true; this._wasPaused = this.engine.paused; this.engine.paused = true; }
    window.removeEventListener("keydown", this._onKey, true); window.addEventListener("keydown", this._onKey, true);
    const start = Math.max(0, this.sections.findIndex((s) => id && (s.scene?.id === id || (s.kind === "era" && s.book.id === id))));
    this.scroller.scrollTo({ top: start ? this.sections[start].node.offsetTop : 0, behavior: "instant" }); this._activate(start, true); this._onScroll(); this.setHash?.(this._hashFor(start ? id : null)); this._run();
  }
  close() { this._unlook?.(); this._turn = (this._turn || 0) + 1; const was = this.isOpen(); super.close(); document.body.classList.remove("epic-open"); cancelAnimationFrame(this._raf); if (this._held) { this.engine.paused = this._wasPaused; this._held = false; } if (was) { this.battle.clear(); this.goddess.clear(); } }
  _teardown() { super._teardown(); this._size?.disconnect(); cancelAnimationFrame(this._raf); this.cam = this.goal = this.now_ = null; this.battle.clear(); this.goddess.clear(); }
  relang() { if (this.isOpen()) { const s = this.sections[this.active]; this.open(this.subject.epic, s?.scene?.id || s?.book?.id); } }

  _build() {
    const T = this.t.bind(this), key = this.subject.epic, root = h("div", "chron epic"); root.setAttribute("role", "dialog"); root.setAttribute("aria-label", key ? this.title(key) : T("The great stories", "महाकथाएँ")); root.style.setProperty("--era", COLOR[key] || "#eac482");
    const cv = h("canvas", "ep-stage"), col = h("div", "chron-col"), scroller = h("div", "chron-scroll"), bar = h("div", "chron-bar"), rail = h("nav", "chron-rail"), fill = h("div", "chron-fill"); cv.setAttribute("aria-hidden", "true");
    const ctl = (cls, text, label, fn) => { const b = h("button", "chron-btn " + cls, text); b.setAttribute("aria-label", label); b.title = label; b.onclick = fn; return b; };
    const play = ctl("chron-play", "▶", T("Play it for me (Space)", "चलाएँ (Space)"), () => (this.playing ? this.stop() : this.play()));
    if (key) bar.append(ctl("ep-all", "☰", T("All the stories", "सभी कथाएँ"), () => this.open()), play);
    bar.append(ctl("", "🔗", T("Share this page", "यह पृष्ठ साझा करें"), (e) => shareLink(this._hashFor(this.sections[this.active]?.scene?.id), e.currentTarget, "Ānanta")), ctl("chron-x", "✕", T("Close (Esc)", "बंद करें (Esc)"), () => this.close()));
    rail.setAttribute("aria-label", T("The books", "कांड और पर्व")); rail.append(fill); col.append(scroller, bar); if (key) col.append(rail); root.append(cv, col);
    this.sections = []; const add = (node, meta) => { node.classList.add("chron-sec"); node.dataset.i = this.sections.length; scroller.append(node); this.sections.push({ node, ...meta }); return this.sections.length - 1; };
    Object.assign(this, { root, col, scroller, rail, fill, playBtn: play, cv });
    if (key) this._story(key, add); else this._choose(add);
    document.body.append(root); this._watch(); this._size = new ResizeObserver(() => this._fit()); this._size.observe(root); this._fit();
  }

  // ---- which of the two ----
  _choose(add) {
    const T = this.t.bind(this), s = h("section", "ep-choose"); s.append(h("div", "chron-kicker", "Ānanta"), h("h1", "chron-hero chron-hero-sm", T("The great stories", "महाकथाएँ")), h("p", "chron-lede", T("Four stories told whole, scene by scene. The two epics and the life of Kṛṣṇa draw their road across the land; the story of the Goddess opens the sky.", "चार कथाएँ, आदि से अंत तक, दृश्य दर दृश्य। दोनों महाकाव्यों और कृष्ण के जीवन का मार्ग भूमि पर बनता जाता है; देवी की कथा आकाश में खुलती है।")));
    for (const key of Object.keys(this.data.epics)) {
      const e = this.data.epics[key], n = e.books.reduce((a, b) => a + b.scenes.length, 0), card = h("div", "ep-pick"), pic = this.graph.get(FACE[key])?.media?.image; card.style.setProperty("--era", COLOR[key]);
      const go = h("button", "ep-pick-go"); if (pic) { const im = h("img"); im.src = "../" + pic; im.alt = ""; go.append(im); }
      const words = h("span", "ep-pick-words"); words.append(h("b", null, this.title(key)), h("span", null, T(...LEDE[key])), h("em", null, T(`${e.books.length} ${key === "ramayana" ? "books" : "parts"}, ${n} scenes`, `${e.books.length} ${key === "ramayana" ? "कांड" : "भाग"}, ${n} दृश्य`))); go.append(words); go.onclick = () => this.open(key); card.append(go);
      const at = this._marked(key); if (at) { const r = h("button", "chron-ghost chron-small", T("Continue: ", "आगे पढ़ें: ") + this.said(key, at.book, at.scene).title); r.onclick = () => this.open(key, at.scene.id); card.append(r); }
      s.append(card);
    }
    add(s, { kind: "choose" });
  }
  _marked(key) { return this._find(key, this.mark[key]); }

  // ---- one epic, from its first scene to its last ----
  _story(key, add) {
    const T = this.t.bind(this), e = this.data.epics[key], n = e.books.reduce((a, b) => a + b.scenes.length, 0), intro = h("section", "chron-intro"), at = this._marked(key), first = new Map(), list = h("div", "ep-books");
    const go = h("button", "chron-cta", T("▶  Play it as a film", "▶  फ़िल्म की तरह चलाएँ")); go.onclick = () => this.play();
    const acts = h("div", "chron-acts"); acts.append(go); if (at && at.scene.id !== e.books[0].scenes[0].id) { const r = h("button", "chron-ghost", T("Continue: ", "आगे पढ़ें: ") + this.said(key, at.book, at.scene).title); r.onclick = () => this.goTo(this.sections.findIndex((x) => x.scene === at.scene), false); acts.append(r); }
    e.books.forEach((b, i) => { const x = h("button", "ep-book"); x.append(h("i", null, ROMAN[i]), h("span", null, this.said(key, b).name)); x.onclick = () => this.goTo(first.get(b), false); list.append(x); });
    intro.append(h("div", "chron-kicker", T(`${e.books.length} ${key === "ramayana" ? "books" : "parts"}, ${n} scenes`, `${e.books.length} ${key === "ramayana" ? "कांड" : "भाग"}, ${n} दृश्य`)), h("h1", "chron-hero", this.title(key)), h("p", "chron-lede", T(...LEDE[key])), acts, list); add(intro, { kind: "intro" });
    let k = 0; e.books.forEach((b, i) => {
      const w = this.said(key, b), s = h("section", "chron-era"); s.append(h("div", "chron-num", ROMAN[i]), h("h2", "chron-era-name", w.name), h("p", "chron-lede", w.blurb), h("div", "chron-meta", T(b.scenes.length === 1 ? "1 scene" : `${b.scenes.length} scenes`, `${b.scenes.length} दृश्य`)));
      const j = add(s, { kind: "era", book: b, step: k }); first.set(b, j); const dot = h("button", "chron-dot"); dot.style.top = `${(i / Math.max(1, e.books.length - 1)) * 100}%`; dot.title = w.name; dot.setAttribute("aria-label", w.name); dot.onclick = () => this.goTo(j, false); this.rail.append(dot);
      for (const sc of b.scenes) add(this._scene(key, b, sc), { kind: "scene", book: b, scene: sc, step: ++k });
    });
    const other = NEXT[key], end = h("section", "chron-end"), a2 = h("div", "chron-acts"), b1 = h("button", "chron-cta", this.title(other) + " →"), b2 = h("button", "chron-ghost", T("↺ Begin again", "↺ फिर से")); b1.onclick = () => this.open(other); b2.onclick = () => this.goTo(0, false); a2.append(b1, b2);
    end.append(h("div", "chron-kicker", this.title(key)), h("h2", "chron-hero chron-hero-sm", T("Here the story ends", "यहाँ कथा समाप्त होती है")), h("p", "chron-lede", key === "devi" ? T("Whenever she is remembered, she has said she will come.", "उन्होंने कहा है कि जब-जब उनका स्मरण होगा, वे आएँगी।") : T("The road behind you is everywhere it went.", "पीछे बना मार्ग वे सब स्थान हैं जहाँ कथा गई।")), a2,
      h("p", "ep-about", key === "ramayana" ? T("Told after Vālmīki. Chapter numbers of the first six books follow Griffith's English translation, those of the last book Shastri's; other editions differ by a few. Places are those tradition points to.", "वाल्मीकि रामायण के अनुसार। पहले छह कांडों की सर्ग-संख्या ग्रिफ़िथ के और अंतिम कांड की शास्त्री के अंग्रेज़ी अनुवाद के अनुसार है; अन्य संस्करणों में थोड़ा अंतर होता है। स्थान परंपरा के अनुसार हैं।")
        : key === "krishna" ? T("Told after the tenth and eleventh books of the Bhāgavata Purāṇa. Chapter numbers follow G. V. Tagare's English translation; other editions differ by a few. In Braj the map comes close: the villages stand where pilgrims visit them today, while the trees and the bends of the river are drawn, not measured.", "भागवत पुराण के दशम और एकादश स्कंध के अनुसार। अध्याय-संख्या जी. वी. टागरे के अंग्रेज़ी अनुवाद की है; अन्य संस्करणों में थोड़ा अंतर होता है। व्रज में नक्शा पास आ जाता है: गाँव वहीं हैं जहाँ आज यात्री जाते हैं, पर वृक्ष और नदी के मोड़ चित्र हैं, माप नहीं।")
        : key === "devi" ? T("Told after the Devī Māhātmya, thirteen chapters inside the Mārkaṇḍeya Purāṇa, where F. E. Pargiter's English translation numbers them 81 to 93; other editions differ. The text gives no map, so the lights and sparks here are a drawing of its words, not of any place.", "देवी माहात्म्य के अनुसार, जो मार्कंडेय पुराण के तेरह अध्याय हैं; एफ. ई. पार्जिटर के अंग्रेज़ी अनुवाद में इनकी संख्या 81 से 93 है, अन्य संस्करणों में अंतर होता है। ग्रंथ कोई नक्शा नहीं देता, इसलिए यहाँ के प्रकाश और चिनगारियाँ उसके शब्दों का चित्र हैं, किसी स्थान का नहीं।")
        : T("The eighteen books are told here in sixteen parts. Chapter numbers follow K. M. Ganguli's complete English translation; other editions differ. The arrays are drawn after the names the text gives them, not from any plan of the battle. Places are those tradition points to.", "अठारह पर्व यहाँ सोलह भागों में कहे गए हैं। अध्याय-संख्या के. एम. गांगुली के संपूर्ण अंग्रेज़ी अनुवाद के अनुसार है; अन्य संस्करणों में अंतर होता है। व्यूह ग्रंथ में दिए नामों के अनुसार बनाए गए हैं, युद्ध के किसी नक्शे से नहीं। स्थान परंपरा के अनुसार हैं।"))); add(end, { kind: "end", step: k });
    this.steps = e.books.flatMap((b) => b.scenes);
    this.days = h("div", "ep-days"); if (key === "mahabharata") { const daily = this.steps.filter((s) => s.day && s.day.n && !s.day.night); this.days.setAttribute("role", "group"); this.days.setAttribute("aria-label", T("The eighteen days", "अठारह दिन")); for (const s of daily) { const b = h("button", "ep-day", s.day.n); b.dataset.n = s.day.n; b.setAttribute("aria-label", T(`Day ${s.day.n}`, `दिन ${s.day.n}`)); b.onclick = () => this.goTo(this.sections.findIndex((x) => x.scene === s), false); this.days.append(b); } this.root.append(this.days); }
  }
  _scene(key, b, sc) {
    const T = this.t.bind(this), w = this.said(key, b, sc), s = h("section", "chron-ev ep-scene"), pl = this.place(sc.at), art = sc.img ? sc.img : this.graph.get(sc.pic)?.media;
    if (art?.image) { const fig = h("figure", "chron-pic"), im = h("img"); im.alt = w.title; im.loading = "lazy"; im.decoding = "async"; im.src = "../" + art.image; fig.append(im); const cr = this.ui._artCredit?.(art); if (cr) { cr.classList.add("chron-credit"); fig.append(cr); }
      const see = h("button", "ep-see"); see.setAttribute("aria-label", T("See the picture large", "चित्र बड़ा देखें")); see.title = T("See it large", "बड़ा देखें"); see.onclick = () => this._look(art, w.title, see); fig.append(see); s.append(fig); }
    s.append(h("div", "chron-kicker", [this.said(key, b).name, pl?.name].filter(Boolean).join(" · ")), h("h3", "chron-title", w.title), h("p", "chron-text", w.text)); if (w.note) s.append(h("p", "ep-note", w.note));
    const who = h("div", "chron-who"); for (const id of sc.who) { const x = h("button", "chron-chip", this.nameOf(id)), c = this.kin.color(id); if (c) x.style.setProperty("--era", c); x.onclick = () => { this.close(); this.onOpenBeing?.(id); }; who.append(x); } s.append(who);
    const foot = h("div", "chron-foot"), c = this.ui._citeRow(sc.sources); c.classList.add("chron-cites"); foot.append(c);
    if (sc.at && this.atlas?.hasPlace?.(sc.at)) { const a = h("button", "chron-ghost chron-small", T("📍 On the atlas", "📍 एटलस पर")); a.onclick = () => { this.close(); this.atlas.open({ place: sc.at }); }; foot.append(a); } s.append(foot); return s;
  }

  // one picture, whole and large, over the land
  _look(art, title, from) {
    this._unlook?.(); this.stop(); const box = h("div", "ep-look"), im = h("img"), cap = h("div", "ep-look-cap"), x = h("button", "chron-ghost", "✕"), cr = this.ui._artCredit?.(art); x.setAttribute("aria-label", this.t("Close the picture", "चित्र बंद करें")); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", title);
    im.src = "../" + art.image; im.alt = title; cap.append(h("b", null, title)); if (cr) cap.append(cr); cap.append(x); box.append(im, cap); this.root.append(box);
    this._lookKey = (ev) => { if (ev.key === "Tab") { const f = [...box.querySelectorAll("a,button")], i = f.indexOf(document.activeElement); ev.preventDefault(); f[(i + (ev.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } else if (ev.key !== "Enter" && ev.key !== " ") { ev.preventDefault(); this._unlook(); } ev.stopImmediatePropagation(); };
    this._unlook = () => { box.remove(); this._unlook = null; from?.focus?.({ preventScroll: true }); };
    box.onclick = (ev) => { if (!ev.target.closest("a")) this._unlook(); }; x.focus({ preventScroll: true });
  }
  // ---- the scroll says where the story is; the stage goes there ----
  _activate(i, now) {
    if (i === this.active || !this.sections[i]) return; super._activate(i, now); const s = this.sections[i]; if (!this.isOpen()) return;
    this.setHash?.(this._hashFor(s.scene?.id || (s.kind === "era" ? s.book.id : null))); if (s.scene) { this.mark[this.subject.epic] = s.scene.id; try { localStorage.setItem(STORE, JSON.stringify(this.mark)); } catch {} this.onScene?.(s.scene); }
  }
  _sync(s) {
    if (!s || !this.isOpen()) return; const now = performance.now(), before = this.now_, prev = before?.place; let step = s.step ?? 0;
    const steps = this.steps || [], road = []; for (let i = 0; i < step; i++) { const p = this.place(steps[i].at); if (p && steps[i].at !== road.at(-1)?.id) road.push({ id: steps[i].at, ...p }); }
    const sc = s.scene, day = sc?.day || null, act = this.subject.epic !== "devi" ? null : sc?.act || (s.kind === "era" ? s.book.scenes[0].act : s.kind === "end" ? "hymn" : "reading"), place = sc ? (sc.at ? road.at(-1) : null) : null, forward = !!before && step > before.step && sc?.at && road.length > 1 && prev?.id !== sc.at;
    this.now_ = { s, step, road, place, day, act, t: now, leg: forward ? now : 0, who: sc ? sc.who.slice(0, 6) : [] };
    if (act) this.goddess.set(act, now); if (day) this.battle.set(day, now, this._still()); this.days?.classList.toggle("on", !!day); for (const b of this.days?.children || []) { const n = +b.dataset.n; b.classList.toggle("now", !!day && n === day.n); b.classList.toggle("past", !!day && n < day.n); if (day && n === day.n && this.days.scrollWidth > this.days.clientWidth) this.days.scrollTo({ left: b.offsetLeft - (this.days.clientWidth - b.offsetWidth) / 2, behavior: "smooth" }); }
    // where to look: the last step of the road, the whole book, or the whole land
    let pts = place ? [place, ...(road.length > 1 && sc.at ? [road.at(-2)] : [])] : s.kind === "era" ? s.book.scenes.map((x) => this.place(x.at)).filter(Boolean) : s.kind === "end" ? road : []; const near = this.subject.epic === "krishna" && (sc ? BRAJ.has(sc.at) : s.kind === "era" && s.book.scenes.every((x) => BRAJ.has(x.at))); // all of Braj fits in one look
    if (near) pts = place ? [place] : pts; else if (pts.length && Math.hypot(pts[0].x - pts.at(-1).x, pts[0].y - pts.at(-1).y) < 4 && place) pts = [place];
    this.goal = near ? this._frame(pts, place ? 2 : 2.8, 0.5) : this._frame(pts, place ? 74 : 110); this.cam ||= { ...this._frame([], 0) };
  }
  _still() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }
  _fit() { const cv = this.cv; if (!cv) return; const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); this.dpr = d; const c = this.col, narrow = innerWidth <= 760, L = c.offsetLeft + c.offsetWidth; this.box = narrow ? { x: 0, y: 0, w: innerWidth, h: Math.max(160, c.offsetTop) } : { x: L, y: 0, w: innerWidth - L, h: innerHeight }; this.land = null; if (this.now_) { const s = this.now_.s; this.now_.leg = 0; this._sync(s); } }
  _frame(pts, least, pad = 40) {
    const B = this.box; if (!pts.length) { const s = Math.min(B.w / 330, B.h / 330); return { x: 189, y: 178, s }; }
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(least, (x1 - x0) * 1.5 + pad), H = Math.max(least, (y1 - y0) * 1.45 + pad);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: Math.min(B.w / w, B.h / H) };
  }

  _run() { cancelAnimationFrame(this._raf); let last = 0; const tick = (now) => { if (!this.isOpen()) return; this._raf = requestAnimationFrame(tick); if (now - last < 15 || document.hidden) return; const dt = Math.min(60, now - last); last = now; this._draw(now, dt); }; this._raf = requestAnimationFrame(tick); }
  _draw(now, dt) {
    const N = this.now_, cv = this.cv; if (!N || !cv || !this.goal || !this.cam) return; const c = cv.getContext("2d"), still = this._still(), k = still ? 1 : 1 - Math.exp(-dt / 420), B = this.box, C = this.cam, G = this.goal;
    C.x += (G.x - C.x) * k; C.y += (G.y - C.y) * k; C.s *= Math.pow(G.s / C.s, k); const stage = N.day || N.act; this.field = still || N.act ? +!!stage : Math.max(0, Math.min(1, (this.field || 0) + (N.day ? dt : -dt) / 700));
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.globalAlpha = 1;
    if (this.field < 1) this._map(c, now, still); else { c.fillStyle = "#0b0f1f"; c.fillRect(0, 0, innerWidth, innerHeight); }
    if (N.act) this.goddess.draw(c, B, now, { T: this.t.bind(this), nameOf: this.nameOf, colorOf: (id) => this.kin.color(id) || "#f2c777", still, font: FONT }); else if (this.field > 0 && this.battle.day) this.battle.draw(c, { x: B.x, y: B.y, w: B.w, h: B.h }, now, { T: this.t.bind(this), nameOf: this.nameOf, colorOf: (id) => this.kin.color(id) || "#f2c777", still, fade: this.field, font: FONT }); else if (!N.day && this.battle.day) this.battle.clear();
  }

  // ---- the land ----
  _map(c, now, still) {
    const N = this.now_, B = this.box, C = this.cam, geo = this.graph.geo, W = innerWidth, H = innerHeight, X = B.x + B.w / 2, Y = B.y + B.h / 2, S = C.s, at = (x, y) => [X + (x - C.x) * S, Y + (y - C.y) * S], small = B.w < 560 || B.h < 430, hi = this.engine.script === "deva";
    const sea = c.createRadialGradient(X, Y, 0, X, Y, Math.max(B.w, B.h) * 0.85); sea.addColorStop(0, "#0f2036"); sea.addColorStop(1, "#080d1c"); c.fillStyle = sea; c.fillRect(0, 0, W, H);
    if (!this.land) { // the shapes once, in the atlas's units
      const path = (pts, shut) => { const p = new Path2D(); const q = pts.map(([la, lo]) => proj(la, lo)), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (shut) { if (Math.hypot(q[0][0] - q.at(-1)[0], q[0][1] - q.at(-1)[1]) < 0.01) q.pop(); p.moveTo(...mid(q.at(-1), q[0])); q.forEach((a, i) => p.quadraticCurveTo(...a, ...mid(a, q[(i + 1) % q.length]))); p.closePath(); } else { p.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) p.quadraticCurveTo(...q[i], ...mid(q[i], q[i + 1])); p.lineTo(...q.at(-1)); } return p; };
      this.land = { land: (geo?.land || []).map((p) => path(p, true)), coast: (geo?.coast || []).map((p) => path(p)), rivers: (geo?.rivers || []).map((r) => ({ id: r.id, p: path(r.pts), mid: proj(...r.pts[Math.floor(r.pts.length * 0.5)]) })), ranges: (geo?.ranges || []).map((r) => r.pts.map(([a, b]) => proj(a, b))) };
    }
    const L = this.land; c.save(); c.translate(X - C.x * S, Y - C.y * S); c.scale(S, S); c.lineJoin = c.lineCap = "round";
    const soil = c.createRadialGradient(190, 170, 10, 190, 170, 190); soil.addColorStop(0, "#4d4029"); soil.addColorStop(0.6, "#33301f"); soil.addColorStop(1, "rgba(22,28,38,0)"); c.fillStyle = soil; for (const p of L.land) c.fill(p);
    c.strokeStyle = "rgba(120,190,214,0.1)"; c.lineWidth = 9 / Math.sqrt(S); for (const p of L.coast) c.stroke(p); c.strokeStyle = "rgba(214,196,150,0.62)"; c.lineWidth = 1.2 / S; for (const p of L.coast) c.stroke(p);
    c.strokeStyle = "rgba(110,178,206,0.5)"; c.lineWidth = 1.6 / S; for (const r of L.rivers) c.stroke(r.p); c.restore();
    if (S < 120) this._marks(c, at, S, B, now, still);
    if (this.subject.epic === "krishna") this.braj.draw(c, { at, S, B, now, still, scene: N.s.scene?.id, mood: N.s.scene?.mood, since: now - N.t, past: N.step > this.steps.findIndex((x) => x.id === "siege") });
    c.textAlign = "center"; c.textBaseline = "alphabetic"; const taken = [], room = (x, y, w, hh) => { const b = [x - w / 2 - 5, y - hh, x + w / 2 + 5, y + 5]; if (b[0] < B.x + 4 || b[2] > B.x + B.w - 4 || b[1] < 4 || b[3] > B.y + B.h - 4 || taken.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return false; taken.push(b); return true; };
    const say = (text, x, y, fs, col, { w = 500, f = FONT, must } = {}) => { c.font = `${w} ${fs}px ${f}`; const tw = c.measureText(text).width; if (must) { x = Math.max(B.x + tw / 2 + 8, Math.min(B.x + B.w - tw / 2 - 8, x)); taken.push([x - tw / 2 - 5, y - fs, x + tw / 2 + 5, y + 5]); } else if (!room(x, y, tw, fs)) return; c.lineWidth = 4; c.strokeStyle = "rgba(9,13,24,0.8)"; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); };

    // the road so far; the newest stretch draws itself
    const road = N.road, shown = road.length, legT = N.leg && !still ? Math.min(1, (now - N.leg - 250) / 1700) : 1, e = legT <= 0 ? 0 : legT < 0.5 ? 2 * legT * legT : 1 - Math.pow(-2 * legT + 2, 2) / 2; let head = null;
    const bend = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, q = 0.16; return [(a.x + b.x) / 2 - dy * q, (a.y + b.y) / 2 + dx * q]; }, along = (a, m, b, t) => [(1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * m[0] + t * t * b.x, (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * m[1] + t * t * b.y];
    for (let i = 1; i < shown; i++) {
      const a = road[i - 1], b = road[i], m = bend(a, b), last = i === shown - 1, end = last ? e : 1, far = shown - 1 - i, al = last ? 1 : Math.max(0.2, 0.62 - far * 0.07); if (end <= 0) { head = at(a.x, a.y); continue; }
      const n = Math.max(2, Math.round(26 * end)); c.beginPath(); for (let j = 0; j <= n; j++) { const p = at(...along(a, m, b, (end * j) / n)); j ? c.lineTo(...p) : c.moveTo(...p); if (last && j === n) head = p; }
      c.lineCap = "round"; if (last) { c.strokeStyle = "rgba(255,206,120,0.16)"; c.lineWidth = 9; c.stroke(); } c.strokeStyle = `rgba(250,206,128,${al})`; c.lineWidth = last ? 2.6 : 1.7; c.stroke();
    }
    const here = N.place && at(N.place.x, N.place.y), seen = new Map(); for (const p of road) seen.set(p.id, p); head = head || here;
    for (const p of seen.values()) { const q = at(p.x, p.y); c.fillStyle = "rgba(250,214,150,0.9)"; c.beginPath(); c.arc(q[0], q[1], p.id === N.place?.id ? 3.4 : 2.4, 0, TAU); c.fill(); }

    // where the story is now: its name, and the people of the scene as stars about it
    const M = here || [X, Y], lit = still ? 1 : Math.min(1, Math.max(0, (now - N.t - (N.leg ? 1100 : 150)) / 700));
    if (N.place) {
      const r = small ? 30 : 46, pulse = still ? 0.5 : (now / 2600) % 1; c.strokeStyle = `rgba(255,214,140,${0.5 * (1 - pulse) * lit})`; c.lineWidth = 1.4; c.beginPath(); c.arc(M[0], M[1], 6 + r * pulse, 0, TAU); c.stroke();
      c.globalAlpha = lit; say(N.place.name, M[0], M[1] + (small ? 22 : 30), small ? 16 : 22, "#fff1cf", { w: 600, f: SERIF, must: true }); if (N.place.trad && !small) say(this.t("by tradition", "परंपरा के अनुसार"), M[0], M[1] + 47, 12, "#a9adba", { must: true }); c.globalAlpha = 1;
    }
    if (N.place && FIRE.has(N.s.scene?.id) && lit > 0 && !still) for (let i = 0; i < 34; i++) { // embers, where something burns
      const t = (now / (1500 + (i % 7) * 190) + i * 0.37) % 1, x = M[0] + Math.sin(i * 12.9) * 26 * (0.4 + t) + Math.sin(now / 300 + i) * 4, y = M[1] + 4 - t * (small ? 52 : 92); c.globalAlpha = lit * (1 - t) * 0.9; c.fillStyle = i % 3 ? "#ffab4a" : "#ff6a3a"; c.beginPath(); c.arc(x, y, 2.6 * (1 - t) + 0.5, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    const span = this.subject.epic === "ramayana" ? N.step - 1 - this.steps.findIndex((x) => x.id === "bridge") : -1; // the bridge, stone by stone, and there from then on
    if (span >= 0) { const a = this.place("rameshwaram"), b = this.place("lanka"), n = 26, done = span || still ? n : Math.min(n, Math.floor((now - N.t - 600) / 110)); for (let i = 0; i < done; i++) { const t = (i + 0.5) / n, p = at(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + Math.sin(t * 9) * 0.12), z = Math.max(1.6, S * 0.2) * (0.85 + ((i * 7) % 4) * 0.12); c.fillStyle = i % 2 ? "#cdbb93" : "#a8987a"; c.beginPath(); c.ellipse(p[0], p[1], z * 1.25, z, i, 0, TAU); c.fill(); } }
    if (N.who.length && lit > 0) {
      const ids = N.who.slice(0, small ? 4 : 6), n = ids.length, rx = small ? Math.min(B.w * 0.3, 118) : Math.min(B.w * 0.24, 190), ry = small ? Math.min(B.h * 0.27, 74) : Math.min(B.h * 0.2, 150);
      ids.forEach((id, i) => {
        const a = -Math.PI / 2 + (n === 1 ? 0 : (i / (n - 1) - 0.5) * Math.PI * Math.min(1.16, 0.2 * n + 0.2)) + (still ? 0 : Math.sin(now / 2600 + i * 1.7) * 0.025), g = 0.4 + 0.6 * lit, x = M[0] + Math.cos(a) * rx * g, y = M[1] + Math.sin(a) * ry * g, col = this.kin.color(id) || "#e8dcc0", r = small ? 2.6 : 3.4;
        c.globalAlpha = 0.2 * lit; c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(M[0], M[1]); c.lineTo(x, y); c.stroke(); c.globalAlpha = lit; const q = c.createRadialGradient(x, y, 0, x, y, r * 5); q.addColorStop(0, col); q.addColorStop(0.3, col + "55"); q.addColorStop(1, col + "00"); c.fillStyle = q; c.beginPath(); c.arc(x, y, r * 5, 0, TAU); c.fill(); c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        const fs = small ? 12 : 15; c.font = `600 ${fs}px ${FONT}`; say(this.nameOf(id).replace(/\s*\(.*\)$/, ""), x, y - (small ? 9 : 13), fs, col, { w: 600, must: true });
      }); c.globalAlpha = 1;
    }
    if (head && N.road.length) { const q = c.createRadialGradient(head[0], head[1], 0, head[0], head[1], 20); q.addColorStop(0, "rgba(255,240,205,0.95)"); q.addColorStop(0.25, "rgba(255,206,120,0.45)"); q.addColorStop(1, "rgba(255,206,120,0)"); c.fillStyle = q; c.beginPath(); c.arc(head[0], head[1], 20, 0, TAU); c.fill(); }
    // the other places of the road, then rivers and ranges, wherever there is room
    for (const p of [...seen.values()].reverse()) if (p.id !== N.place?.id) { const q = at(p.x, p.y); say(p.name, q[0], q[1] + 17, small ? 11 : 13, "rgba(236,222,190,0.82)"); }
    for (const r of L.rivers) { const q = S >= 120 && r.id === "yamuna" ? this.braj.name(at, B) : at(...r.mid); say(this.nameOf(r.id), q[0], q[1] - 6, small ? 10 : 12, "rgba(134,196,220,0.75)", { f: SERIF }); }
    if (geo?.ranges?.[0]) { const r = L.ranges[0], q = at(...r[Math.floor(r.length / 2)]); say(hi ? "हिमालय" : geo.ranges[0].name, q[0], q[1] - 15, small ? 11 : 13, "rgba(214,206,186,0.6)", { f: SERIF }); }
  }

  // the mapmaker's small marks: peaks, trees, waves
  _marks(c, at, S, B, now, still) {
    const L = this.land, seen = (p) => p[0] > B.x - 30 && p[0] < B.x + B.w + 30 && p[1] > -30 && p[1] < B.y + B.h + 30, fit = Math.min(1, Math.max(0.5, S / 2.3)); c.lineWidth = 1.1; c.lineJoin = c.lineCap = "round";
    c.strokeStyle = "rgba(128,186,214,0.2)"; for (let i = 0; i < 60; i++) { const lat = 5 + ((i * 7.3) % 17), lon = i % 2 ? 64 + ((i * 3.7) % 8) - (lat < 12 ? 0 : 1) : 83.5 + ((i * 2.9) % 10), p = at(...proj(lat > 16.5 && !(i % 2) ? lat - 7 : lat, lon)); if (!seen(p)) continue; const d = still ? 0 : Math.sin(now / 1800 + i) * 3; c.beginPath(); c.arc(p[0] + d - 5, p[1], 5, Math.PI * 1.15, Math.PI * 1.85); c.arc(p[0] + d + 5, p[1], 5, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    for (const [la, lo, r, n] of FORESTS) for (let i = 0; i < n; i++) { const a = i * 2.39996, q = r * Math.sqrt((i + 0.5) / n), p = at(...proj(la + Math.sin(a) * q * 0.8, lo + Math.cos(a) * q)); if (!seen(p)) continue; const z = (3.4 + (i % 3)) * fit; c.fillStyle = "rgba(122,158,104,0.34)"; c.beginPath(); c.moveTo(p[0], p[1] - z * 1.7); c.lineTo(p[0] + z, p[1] + z * 0.5); c.lineTo(p[0] - z, p[1] + z * 0.5); c.fill(); c.strokeStyle = "rgba(122,158,104,0.4)"; c.beginPath(); c.moveTo(p[0], p[1] + z * 0.5); c.lineTo(p[0], p[1] + z * 1.1); c.stroke(); }
    L.ranges.forEach((r, ri) => { const high = ri === 0; for (let i = 1; i < r.length; i++) { const a = at(...r[i - 1]), b = at(...r[i]), n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / ((high ? 19 : 17) * fit))); for (let j = 0; j < n; j++) {
      const x = a[0] + ((b[0] - a[0]) * j) / n, y = a[1] + ((b[1] - a[1]) * j) / n + (high ? (((j * 5) % 3) * 4 - 4) * fit : 0); if (!seen([x, y])) continue; const z = ((high ? 11 : 5) + ((i * 7 + j * 5) % 4) * (high ? 1.6 : 1)) * fit, t = z * (high ? 1.15 : 0.8);
      c.fillStyle = high ? "#2c3040" : "#37321f"; c.beginPath(); c.moveTo(x - z, y + t * 0.7); c.lineTo(x, y - t * 0.8); c.lineTo(x + z, y + t * 0.7); c.fill(); if (high) { c.fillStyle = "rgba(232,238,250,0.72)"; c.beginPath(); c.moveTo(x, y - t * 0.8); c.lineTo(x + z * 0.36, y - t * 0.26); c.lineTo(x + z * 0.1, y - t * 0.36); c.lineTo(x - z * 0.12, y - t * 0.2); c.lineTo(x - z * 0.34, y - t * 0.28); c.fill(); } c.strokeStyle = `rgba(214,206,186,${high ? 0.45 : 0.32})`; c.beginPath(); c.moveTo(x - z, y + t * 0.7); c.lineTo(x, y - t * 0.8); c.lineTo(x + z, y + t * 0.7); c.stroke();
    } } });
  }

  // ---- the film ----
  _said(s) { if (s?.scene) { const w = this.said(this.subject.epic, s.book, s.scene); return `${w.title}. ${w.text}`; } if (s?.kind === "era") { const w = this.said(this.subject.epic, s.book); return `${w.name}. ${w.blurb}`; } return null; }
  _pause(s) { return s?.scene ? Math.min(24000, 5000 + this._said(s).length * 46) : s?.kind === "era" ? 4600 : 2200; }
  play() { if (this.subject.epic) super.play(); }
  _keydown(e) { if (this._unlook) return this._lookKey(e); super._keydown(e); if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || /^(INPUT|TEXTAREA)$/.test(e.target?.tagName || "")) return; if (this.isOpen() && e.key.length === 1) e.stopImmediatePropagation(); }
}
