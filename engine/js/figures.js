// The universes that have a shape of their own, so they are drawn as that shape
// and not as a swarm of orbits:
//   time   — kāla-cakra: Kāla at the hub, the four ages as arcs of 4 : 3 : 2 : 1, the fourteen Manus,
//            and the measures of time from the atom to Brahmā's life and the dissolutions (BhP 3.11, 8.1, 8.13, 12.4)
//   cosmos — the Brahmāṇḍa: Viṣṇu on Śeṣa at the foot, fourteen worlds rising from him, the grahas and
//            the twenty-seven nakṣatras wheeling round (BhP 5.20–26, ViP 2.5–7). worlds.js shows the same in depth.
//   saints — the assembly of saints, age within age, and the Kali age as a lotus of eight petals
const TAU = Math.PI * 2, TOP = -Math.PI / 2;

const K = 1.7; // the Worlds stand apart with the sky to themselves, so they are drawn large
export const TOWER_VIEW = { left: 330 * K, right: 205 * K, half: (8 * 86 + 50) * K }; // what the Lokas view must hold, names aside
const STEP = 86;             // height between one world and the next
export const TOWER = ["satyaloka", "tapa-loka", "jana-loka", "mahar-loka", "svarga", "bhuvar-loka", "bhu-loka",
  "atala", "vitala", "sutala", "talatala", "mahatala", "rasatala", "patala", "naraka", "ananta-shesha", "maha-vishnu"];
const MID = (TOWER.length - 1) / 2; // the world that sits at the middle of the egg
// those who stand beside a world: [whose level, how far to the side]
const BESIDE = {
  meru: ["bhu-loka", -290], "causal-ocean": ["ananta-shesha", -250], multiverse: ["maha-vishnu", -290],
};
const reach = (i) => (i === 6 ? 205 : i < 6 ? 120 + i * 11 : 172 - (i - 7) * 7); // half the width of a world's disc
// a few words under a name, [English, Hindi]; `here` marks where we ourselves stand
const NOTES = {
  satyaloka: ["Brahmā's own world", "ब्रह्मा का लोक"], "tapa-loka": ["of the great ascetics", "महान तपस्वियों का लोक"],
  "jana-loka": ["of Brahmā's mind-born sons", "ब्रह्मा के मानस पुत्रों का लोक"], "mahar-loka": ["of Bhṛgu and the sages", "भृगु और ऋषियों का लोक"],
  svarga: ["Indra's heaven", "इंद्र का स्वर्ग"], "bhuvar-loka": ["the air, home of the siddhas", "अंतरिक्ष, सिद्धों का निवास"],
  "bhu-loka": ["the earth · we are here", "पृथ्वी · हम यहाँ हैं", true],
  atala: ["first of the lower worlds", "नीचे के लोकों में पहला"], vitala: ["of Śiva as Hāṭakeśvara", "हाटकेश्वर शिव का लोक"],
  sutala: ["of Bali, with Vāmana at the gate", "बलि का लोक, द्वार पर वामन"], talatala: ["of Maya the architect", "शिल्पी मय का लोक"],
  mahatala: ["of the many-hooded serpents", "अनेक फणों वाले नागों का लोक"], rasatala: ["of the Dānavas", "दानवों का लोक"],
  patala: ["of Vāsuki and the nāga kings", "वासुकि और नागराजों का लोक"], naraka: ["where deeds are answered for", "जहाँ कर्मों का फल मिलता है"],
  "ananta-shesha": ["who bears them all", "जो सबको धारण करते हैं"],
  "satya-yuga": ["1,728,000 years", "17,28,000 वर्ष"], "treta-yuga": ["1,296,000 years", "12,96,000 वर्ष"],
  "dvapara-yuga": ["864,000 years", "8,64,000 वर्ष"], "kali-yuga": ["432,000 years · now", "4,32,000 वर्ष · अभी", true],
  "vaivasvata-manu": ["the seventh · now", "सातवें · अभी", true],
  "brahma-day": ["4,320,000,000 years", "4,32,00,00,000 वर्ष"], mahayuga: ["4,320,000 years", "43,20,000 वर्ष"], manvantara: ["306,720,000 years", "30,67,20,000 वर्ष"],
  muhurta: ["48 minutes", "48 मिनट"], "divya-varsha": ["360 of our years", "हमारे 360 वर्ष"],
};
const GRAHA_RING = ["navagraha", "surya", "chandra", "mangala", "rahu", "budha", "brihaspati", "shukra", "shani", "ketu"]; // Rāhu and Ketu stay opposite
const STARS = ["ashvini", "bharani", "krittika", "rohini", "mrigashira", "ardra", "punarvasu", "pushya", "ashlesha", "magha",
  "purva-phalguni", "uttara-phalguni", "hasta", "chitra", "svati", "vishakha", "anuradha", "jyeshtha", "mula", "purva-ashadha",
  "uttara-ashadha", "shravana", "dhanishtha", "shatabhisha", "purva-bhadrapada", "uttara-bhadrapada", "revati"];
const R_GRAHA = 830, R_STAR = 965, EGG = 1030;

export const AGES = [ // share of the great age, and the colour the Lord wears in it (BhP 11.5)
  { id: "satya-yuga", part: 4, color: "#f3ead2" }, { id: "treta-yuga", part: 3, color: "#e0735a" },
  { id: "dvapara-yuga", part: 2, color: "#6fa3c9" }, { id: "kali-yuga", part: 1, color: "#7d6aa8" },
];
export const MANUS = ["svayambhuva-manu", "svarochisha-manu", "uttama-manu", "tamasa-manu", "raivata-manu", "chakshusha-manu", "vaivasvata-manu",
  "savarni-manu", "daksha-savarni-manu", "brahma-savarni-manu", "dharma-savarni-manu", "rudra-savarni-manu", "deva-savarni-manu", "indra-savarni-manu"];
export const MEASURES = ["paramanu", "truti", "nimesha", "muhurta", "ahoratra", "paksha", "masa", "ritu", "ayana", "samvatsara", "divya-varsha",
  "yuga-sandhya", "mahayuga", "manvantara", "brahma-day", "brahma-night", "parardha",
  "nitya-pralaya", "naimittika-pralaya", "prakritika-pralaya", "atyantika-pralaya"];
const R_AGE = 235, AGE_W = 58, R_MANU = 455, R_MEASURE = 680, RIM = 770;
const WHEEL = TAU / (40 * 60 * 1000), STAR_TURN = TAU / (30 * 60 * 1000); // one slow turn in 40 and 30 minutes

// ---- the assembly of saints: Vyāsa at the heart; round him the seers of the Veda, then those whom the texts place in the
// first three ages, ring by ring; and the saints of our own age as a lotus of eight petals, each petal one family of teaching ----
export const RINGS = [
  { R: 225, color: "#f3ead2", en: "Seers of the Veda", hi: "वेद के ऋषि", ids: `gritsamada vamadeva kanva ghosha apala yajnavalkya maitreyi gargi uddalaka shvetaketu
    nachiketa nachiketa-yama satyakama raikva shandilya mahidasa patanjali kanada` },
  { R: 352, color: "#f0d58c", en: "Satya Yuga", hi: "सत्य युग", ids: `kumaras sanatkumara narada daksha marichi angiras pulastya pulaha kratu bhrigu atri anasuya
    dattatreya durvasa kardama devahuti kapila dadhichi chyavana sukanya saubhari markandeya shilada medhas jada-bharata madalasa pushkar` },
  { R: 474, color: "#e0735a", en: "Tretā Yuga", hi: "त्रेता युग", ids: `vasishtha arundhati vishvamitra vishvamitra-menaka galava shunahshepa richika jamadagni gautama shatananda
    bharadvaja agastya lopamudra sutikshna sharabhanga matanga valmiki ashtavakra sulabha` },
  { R: 596, color: "#6fa3c9", en: "Dvāpara Yuga", hi: "द्वापर युग", ids: `parashara maitreya shukadeva jaimini paila vaishampayana sumantu lomaharshana ugrashravas shaunaka naimisharanya
    garga sandipani sudama dhaumya upamanyu uttanka lomasha devala mandavya shamika vidura-jaratkaru ruru pramadvara dharmavyadha` },
];
export const PETALS = [
  { color: "#5fa8dc", en: "Āḻvārs & Śrīvaiṣṇavas", hi: "आळ्वार और श्रीवैष्णव", ids: `poygai-alvar bhutattalvar peyalvar tirumazhisai nammalvar madhurakavi periyalvar andal kulasekhara
    tondaradippodi tiruppan tirumangai-alvar nathamuni yamunacharya ramanuja pillai-lokacharya vedanta-desika manavala-mamuni` },
  { color: "#e58a5a", en: "Singers & Dāsas of the South", hi: "दक्षिण के गायक और दास", ids: `madhva jayatirtha vyasatirtha purandara-dasa kanaka-dasa vadiraja raghavendra vijaya-dasa
    annamacharya potana vemana bhadrachala-ramadas narayana-tirtha tyagaraja muthuswami-dikshitar syama-sastri ezhuthachan melpathur poonthanam` },
  { color: "#f0c25e", en: "Vārkarīs & Datta masters", hi: "वारकरी और दत्त परंपरा", ids: `nivrittinath jnaneshwar sopandev muktabai changadev namdev janabai chokhamela gora-kumbhar savata-mali
    kanhopatra eknath tukaram bahinabai ramdas shripada-shrivallabha narasimha-saraswati swami-samarth gajanan-maharaj sai-baba` },
  { color: "#e07f9c", en: "Masters of recent times", hi: "आधुनिक संत", ids: `ramakrishna sarada-devi vivekananda trailanga-swami lahiri-mahasaya dayananda ram-tirtha narayana-guru aurobindo
    ramana-maharshi yogananda sivananda anandamayi-ma neem-karoli-baba chandrashekharendra bhaktivinoda prabhupada chinmayananda` },
  { color: "#8bc78a", en: "Sants of the North & West", hi: "उत्तर और पश्चिम के संत", ids: `ramananda kabir ravidas pipa dhanna surdas tulsidas nabhadas mirabai narsinh-mehta dadu-dayal malukdas
    charandas sahajobai ramdevji jalaram swaminarayan` },
  { color: "#b79be8", en: "Vraja, Bengal, Odisha & Assam", hi: "ब्रज, बंगाल, ओडिशा और असम", ids: `nimbarka vallabha vitthalnath hit-harivansh swami-haridas raskhan jayadeva vidyapati caitanya nityananda
    haridasa rupa-goswami sanatana-goswami jiva-goswami shankaradeva madhavadeva jagannatha-dasa balarama-dasa ramprasad-sen bamakhepa` },
  { color: "#f2e2b8", en: "Advaita, Nāths & Kashmir", hi: "अद्वैत, नाथ और कश्मीर", ids: `gaudapada shankara padmapada sureshvara hastamalaka totaka shringeri vidyaranya madhusudana-saraswati appayya-dikshita
    sadashiva-brahmendra matsyendranath gorakhnath bhartrihari vasugupta abhinavagupta lalleshwari` },
  { color: "#9fd0dc", en: "Nāyaṉmārs & Vīraśaivas", hi: "नायनार और वीरशैव", ids: `karaikkal-ammaiyar tirumular kannappa nandanar appar sambandar sundarar manikkavacakar sekkizhar pattinathar avvaiyar
    arunagirinathar thayumanavar vallalar basava allama-prabhu akka-mahadevi siddharama channabasava` },
];
for (const g of [...RINGS, ...PETALS]) g.ids = g.ids.trim().split(/\s+/);
const PETAL_IN = 700, PETAL_OUT = 1560, WEDGE = TAU / PETALS.length, RING_GAP = 0.62; // the gap at the top of each ring holds its name
PETALS.forEach((p, i) => { p.mid = TOP + (i + 0.5) * WEDGE; });
const ROWS = [3, 4, 5, 4, 3, 2]; // how many stand side by side, from the base of a petal to its tip

const arcs = (() => { let a = TOP; return AGES.map((g) => { const w = g.part / 10 * TAU, s = { ...g, from: a, to: a + w, mid: a + w / 2 }; a += w; return s; }); })();

// For every body of a figure: where it stands from its universe's centre — {x, y}, or {R, a, w} on a turning ring —
// its drawn size, and which side its name goes. `core` is the reach of the figure itself.
export const FIGURES = {
  cosmos: {
    core: EGG * K, hubs: new Set(Object.keys(BESIDE)),
    gather: () => "meru", // the islands of the earth lie round Meru
    at: (() => {
      const m = new Map(), y = (id) => (TOWER.indexOf(id) - MID) * STEP;
      for (const id of TOWER) m.set(id, { x: 0, y: y(id), tower: true, side: id === "maha-vishnu" ? 0 : id === "ananta-shesha" ? 30 : reach(TOWER.indexOf(id)), size: id === "maha-vishnu" ? 24 : id === "bhu-loka" ? 13 : 10 });
      for (const [id, [by, x]] of Object.entries(BESIDE)) m.set(id, { x, y: y(by), size: 10, beside: by });
      ["jambudvipa", "plaksha-dvipa", "shalmali-dvipa", "kusha-dvipa", "krauncha-dvipa", "shaka-dvipa", "pushkara-dvipa", "lokaloka"].forEach((id, i) => { // the islands of the earth, round Meru
        const a = TOP + (i + 0.5) / 8 * TAU; m.set(id, { x: -290 + Math.cos(a) * 92, y: y("bhu-loka") + Math.sin(a) * 62, size: 5 });
      });
      m.set("one-universe", { x: 0, y: -EGG, size: 12 }); // the egg itself, named on its shell
      GRAHA_RING.forEach((id, i) => m.set(id, { R: R_GRAHA, a: TOP + (i + 0.5) / GRAHA_RING.length * TAU, w: -STAR_TURN * 2, size: 12 }));
      STARS.forEach((id, i) => m.set(id, { R: R_STAR, a: TOP + (i + 0.5) / STARS.length * TAU, w: STAR_TURN, size: 8 }));
      for (const b of m.values()) { for (const k of ["x", "y", "R", "side"]) if (b[k]) b[k] *= K; b.size *= 1.45; }
      return m;
    })(),
  },
  time: {
    core: RIM, hubs: new Set(),
    at: (() => {
      const m = new Map([["kala", { x: 0, y: 0, size: 24 }]]);
      for (const g of arcs) m.set(g.id, { R: R_AGE, a: g.mid, w: WHEEL, size: 17 });
      MANUS.forEach((id, i) => m.set(id, { R: R_MANU, a: TOP + i / MANUS.length * TAU, w: WHEEL, size: id === "vaivasvata-manu" ? 13 : 8 }));
      MEASURES.forEach((id, i) => m.set(id, { R: R_MEASURE + (i % 2 ? 24 : -24), a: TOP + i / MEASURES.length * TAU, w: WHEEL, size: 10 }));
      return m;
    })(),
  },
  saints: {
    core: PETAL_OUT, hubs: new Set(),
    at: (() => {
      const m = new Map([["vyasa", { x: 0, y: 0, size: 22 }]]);
      const put = (id, R, a, size) => m.set(id, { x: Math.cos(a) * R, y: Math.sin(a) * R, size });
      for (const g of RINGS) g.ids.forEach((id, i) => put(id, g.R, TOP + RING_GAP * 225 / g.R + 0.12 + (i + 0.5) / g.ids.length * (TAU - 2 * (RING_GAP * 225 / g.R + 0.12)), 9));
      for (const p of PETALS) {
        let k = 0;
        for (let r = 0; k < p.ids.length; r++) {
          const n = Math.min(ROWS[r] || 1, p.ids.length - k), R = 800 + r * 124;
          for (let i = 0; i < n; i++, k++) put(p.ids[k], R + (n > 2 ? Math.abs(i - (n - 1) / 2) * -14 : 0), p.mid + (i - (n - 1) / 2) * 138 / R, 9);
        }
      }
      return m;
    })(),
  },
};

for (const f of Object.values(FIGURES)) for (const [id, b] of f.at) if (NOTES[id]) { b.note = NOTES[id]; b.here = !!NOTES[id][2]; }

const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
const mix = (p, q, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(p.slice(i, i + 2), 16) * (1 - k) + parseInt(q.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
// gold-white at the top, the green of the earth in the middle, deep violet below
export const worldColor = (i) => (i <= 6 ? mix("#ffe9b0", "#8fcf9a", i / 6) : mix("#8fcf9a", "#6a4fa3", Math.min(1, (i - 6) / 8)));

export function drawCosmos(ctx, c, t, scale, fade) {
  const px = 1 / scale / K;
  ctx.save(); ctx.translate(c.x, c.y); ctx.scale(K, K);
  // the shell of the egg, and the two wheels within it
  ctx.lineWidth = 2.2 * px; ctx.strokeStyle = rgba("#d9c48f", 0.34 * fade); ctx.beginPath(); ctx.arc(0, 0, EGG, 0, TAU); ctx.stroke();
  ctx.lineWidth = px; ctx.strokeStyle = rgba("#d9c48f", 0.16 * fade); ctx.beginPath(); ctx.arc(0, 0, EGG + 9, 0, TAU); ctx.stroke();
  ctx.strokeStyle = rgba("#a9b4f0", 0.17 * fade);
  for (const R of [R_GRAHA, R_STAR]) { ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); }
  // the lotus stalk that rises from Viṣṇu and holds the worlds
  const y = (i) => (i - MID) * STEP, last = TOWER.length - 1;
  const g = ctx.createLinearGradient(0, y(last), 0, y(0));
  g.addColorStop(0, rgba("#ffe2a0", 0.75 * fade)); g.addColorStop(0.55, rgba("#8fcf9a", 0.5 * fade)); g.addColorStop(1, rgba("#ffe9b0", 0.75 * fade));
  ctx.strokeStyle = g; ctx.lineWidth = Math.max(5, 1.6 * px); ctx.beginPath(); ctx.moveTo(0, y(last)); ctx.lineTo(0, y(0)); ctx.stroke();
  // each world is a disc seen from a little above; the lower worlds are drawn first so the higher lie over them
  for (let i = 14; i >= 0; i--) {
    const rx = reach(i), ry = rx * 0.15, col = worldColor(i);
    const f = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    f.addColorStop(0, rgba(col, 0.5 * fade)); f.addColorStop(0.7, rgba(col, 0.2 * fade)); f.addColorStop(1, rgba(col, 0.08 * fade));
    ctx.save(); ctx.translate(0, y(i)); ctx.scale(1, ry / rx);
    ctx.fillStyle = f; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
    ctx.strokeStyle = rgba(col, (i === 6 ? 0.8 : 0.5) * fade); ctx.lineWidth = (i === 6 ? 1.8 : 1.1) * px;
    ctx.beginPath(); ctx.ellipse(0, y(i), rx, ry, 0, 0, TAU); ctx.stroke();
  }
  // a short tie from each world to the one who stands beside it
  ctx.strokeStyle = rgba("#d9c48f", 0.22 * fade); ctx.lineWidth = px; ctx.setLineDash([4 * px, 5 * px]);
  for (const [by, x] of Object.values(BESIDE)) { ctx.beginPath(); ctx.moveTo(0, y(TOWER.indexOf(by))); ctx.lineTo(x, y(TOWER.indexOf(by))); ctx.stroke(); }
  ctx.restore();
}

export function drawTime(ctx, c, t, scale, fade) {
  const px = 1 / scale;
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(t * WHEEL);
  for (const g of arcs) { // the four ages
    const gap = 0.018, now = g.id === "kali-yuga";
    ctx.lineWidth = AGE_W; ctx.strokeStyle = rgba(g.color, (now ? 0.42 : 0.26) * fade);
    ctx.beginPath(); ctx.arc(0, 0, R_AGE, g.from + gap, g.to - gap); ctx.stroke();
    ctx.lineWidth = 1.5 * px; ctx.strokeStyle = rgba(g.color, 0.75 * fade);
    for (const r of [R_AGE - AGE_W / 2, R_AGE + AGE_W / 2]) { ctx.beginPath(); ctx.arc(0, 0, r, g.from + gap, g.to - gap); ctx.stroke(); }
    // dharma stands on four legs, then three, two and one
    ctx.fillStyle = rgba(g.color, 0.9 * fade);
    for (let k = 0; k < g.part; k++) { const a = g.mid + (k - (g.part - 1) / 2) * 0.085; ctx.beginPath(); ctx.arc(Math.cos(a) * (R_AGE - 52), Math.sin(a) * (R_AGE - 52), Math.max(4.5, 1.3 * px), 0, TAU); ctx.fill(); }
  }
  // the reigns of the Manus: six are past, the seventh is ours, seven are to come
  const seg = TAU / MANUS.length;
  MANUS.forEach((_, i) => {
    ctx.lineWidth = (i === 6 ? 5 : 2) * Math.max(1, 0.5 * px); ctx.strokeStyle = rgba(i === 6 ? "#ffd98a" : "#c9a2da", (i < 6 ? 0.42 : i === 6 ? 0.95 : 0.16) * fade);
    ctx.beginPath(); ctx.arc(0, 0, R_MANU, TOP + (i - 0.5) * seg + 0.03, TOP + (i + 0.5) * seg - 0.03); ctx.stroke();
  });
  // the rim: from the atom round to the dissolutions, growing as the measures grow
  MEASURES.forEach((_, i) => {
    const s = TAU / MEASURES.length, end = i >= 17;
    ctx.lineWidth = (1 + i * 0.22) * px; ctx.strokeStyle = rgba(end ? "#e0735a" : "#d9b8e6", (0.16 + i * 0.016) * fade);
    ctx.beginPath(); ctx.arc(0, 0, RIM, TOP + (i - 0.5) * s, TOP + (i + 0.5) * s); ctx.stroke();
  });
  ctx.strokeStyle = rgba("#d9b8e6", 0.1 * fade); ctx.lineWidth = px; // spokes
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 60); ctx.lineTo(Math.cos(a) * 170, Math.sin(a) * 170); ctx.stroke(); }
  ctx.restore();
}

export function drawSaints(ctx, c, t, scale, fade, deva) {
  const px = 1 / scale;
  ctx.save(); ctx.translate(c.x, c.y);
  for (const p of PETALS) { // each petal of the lotus
    ctx.save(); ctx.rotate(p.mid);
    const half = WEDGE / 2 * 0.95, bx = Math.cos(half) * PETAL_IN, by = Math.sin(half) * PETAL_IN, wide = Math.sin(half) * 1330;
    ctx.beginPath(); ctx.moveTo(bx, -by); ctx.bezierCurveTo(1080, -wide, 1370, -wide * 0.72, PETAL_OUT, 0); ctx.bezierCurveTo(1370, wide * 0.72, 1080, wide, bx, by);
    ctx.quadraticCurveTo(PETAL_IN * 1.06, 0, bx, -by); ctx.closePath();
    const g = ctx.createRadialGradient(0, 0, PETAL_IN, 0, 0, PETAL_OUT);
    g.addColorStop(0, rgba(p.color, 0.17 * fade)); g.addColorStop(0.6, rgba(p.color, 0.075 * fade)); g.addColorStop(1, rgba(p.color, 0.14 * fade));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(p.color, 0.5 * fade); ctx.lineWidth = 1.3 * px; ctx.stroke();
    ctx.strokeStyle = rgba(p.color, 0.13 * fade); ctx.lineWidth = px; // its veins
    ctx.beginPath(); for (const s of [-0.55, 0, 0.55]) { ctx.moveTo(PETAL_IN * 1.03, s * by); ctx.quadraticCurveTo(1150, s * wide * 1.15, PETAL_OUT - 60, s * 30); } ctx.stroke();
    ctx.restore();
  }
  for (const r of RINGS) { // the ages, ring within ring, open at the top where the name stands
    const gap = RING_GAP * 225 / r.R + 0.12;
    ctx.strokeStyle = rgba(r.color, 0.06 * fade); ctx.lineWidth = 84; ctx.beginPath(); ctx.arc(0, 0, r.R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = rgba(r.color, 0.42 * fade); ctx.lineWidth = 1.1 * px; ctx.beginPath(); ctx.arc(0, 0, r.R, TOP + gap * 0.86, TOP + TAU - gap * 0.86); ctx.stroke();
  }
  // the names of the ages and of the petals, upright and always the same size to the eye
  const write = (text, x, y, color, size, a, side = "center") => {
    if (a <= 0.02) return;
    ctx.font = `600 ${size * px}px Georgia, serif`; ctx.textAlign = side; ctx.textBaseline = "middle";
    ctx.lineWidth = 4 * px; ctx.strokeStyle = `rgba(6,8,14,${0.8 * a})`; ctx.strokeText(text, x, y); ctx.fillStyle = rgba(color, a); ctx.fillText(text, x, y);
  };
  const at = (lo, hi) => Math.max(0, Math.min(1, (scale - lo) / (hi - lo))) * fade, big = Math.min(15, Math.max(11, scale * 40));
  for (const p of PETALS) {
    const R = PETAL_OUT + 22 * px + 10, x = Math.cos(p.mid) * R, y = Math.sin(p.mid) * R;
    write(deva ? p.hi : p.en, x, y, p.color, big, at(0.13, 0.2), x > 0 ? "left" : "right");
  }
  for (const r of RINGS) write(deva ? r.hi : r.en, 0, -r.R, r.color, Math.min(14, scale * 44), at(0.3, 0.42));
  ctx.restore();
}

export const DRAW = { cosmos: drawCosmos, time: drawTime, saints: drawSaints };
