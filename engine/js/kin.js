// kin.js — who belongs with whom. Every being has one family within its universe, and every family one colour:
// the map writes a name in the colour of its family, and the Book of Families (learn.js) tells them family by family.
// The saints take the rings and petals of their lotus, the worlds and the ages the colours of their own figure.
import { AGES, MANUS, MEASURES, PETALS, RINGS, TOWER, worldColor } from "./figures.js";

const GOLD = "#f0cc7a", AMBER = "#f0a860", CORAL = "#f08a78", ROSE = "#f092ac", ORCHID = "#d79be6", VIOLET = "#b3a2f5",
  BLUE = "#86b4f5", SKY = "#74c8ea", TEAL = "#6fd2c2", GREEN = "#95d68c", LIME = "#cdd47c", SAND = "#dccbab";

// [colour, English, Hindi, what its members carry: ids, or words among "type tag tag…"] — the first that fits, takes
const FAMILIES = {
  brahma: [
    [GOLD, "The makers", "सृष्टिकर्ता", "trimurti creator knowledge primeval progenitor composite @purusha @hiranyagarbha"],
    [GREEN, "Rivers, mountains & holy towns", "नदियाँ, पर्वत और तीर्थ", "place"],
    [CORAL, "Stories of creation", "सृष्टि की कथाएँ", "story"],
    [AMBER, "The Ādityas & the Sun's house", "आदित्य और सूर्य का परिवार", "aditya solar @samjna @chhaya @yami @ashvins"],
    [TEAL, "The eight Vasus", "आठ वसु", "vasu @vasus"],
    [SKY, "Guardians of the directions", "दिशाओं के रक्षक", "dikpala dikpala-east dikpala-southeast dikpala-northwest dikpala-west dikpala-south dikpala-north yama"],
    [VIOLET, "Powers praised in the Veda", "वेद में स्तुत शक्तियाँ", "vedic deva-class consort"],
    [ROSE, "Others in heaven", "स्वर्ग के अन्य जन", "*"],
  ],
  vishnu: [
    [GOLD, "The avatāras", "अवतार", "avatar"],
    [CORAL, "Stories of grace", "कृपा की कथाएँ", "story"],
    [GREEN, "His holy places", "विष्णु के धाम", "place loka"],
    [AMBER, "Foes of Kṛṣṇa", "कृष्ण के शत्रु", "asura @shankhachuda-yaksha @kuvalayapida @chanura @mushtika @shalva @paundraka @kalayavana @rukmi"],
    [ROSE, "Kṛṣṇa's queens, kin & friends", "कृष्ण की रानियाँ, परिवार और मित्र", "krishna-cycle yadava krishna vishnu-family @radha"],
    [SKY, "Forms of Viṣṇu & those beside him", "विष्णु के रूप और पार्षद", "deity"],
    [VIOLET, "Devotees & kings", "भक्त और राजा", "*"],
  ],
  shiva: [
    [SKY, "Forms of Śiva", "शिव के रूप", "shiva-form trimurti"],
    [GOLD, "The twelve Jyotirliṅgas", "बारह ज्योतिर्लिंग", "jyotirlinga"],
    [CORAL, "Stories of Śiva", "शिव की कथाएँ", "story"],
    [GREEN, "Other holy places", "अन्य पवित्र स्थान", "place"],
    [ORCHID, "Gods of the village", "लोक देवता", "folk regional"],
    [ROSE, "His household", "शिव का परिवार", "*"],
  ],
  devi: [
    [CORAL, "Stories & devotees of the Goddess", "देवी की कथाएँ और भक्त", "story devotee"],
    [GREEN, "Her seats & temples", "शक्तिपीठ और मंदिर", "place"],
    [VIOLET, "The ten Mahāvidyās", "दस महाविद्याएँ", "mahavidya @kali"],
    [GOLD, "The nine Durgās", "नवदुर्गा", "navadurga"],
    [AMBER, "The Mothers", "मातृकाएँ", "matrika tantra"],
    [TEAL, "Gods of village & home", "ग्राम और घर के देवता", "folk grama-devata"],
    [ROSE, "Forms of the Goddess", "देवी के रूप", "*"],
  ],
  ramayana: [
    [CORAL, "Stories of the Rāmāyaṇa", "रामायण की कथाएँ", "story"],
    [GREEN, "Places on the road", "मार्ग के स्थान", "place"],
    [AMBER, "The Vānaras & Bears", "वानर और ऋक्ष", "vanara @hanuman @jambavan @vali @sugriva @tara-kishkindha @nila @kesari"],
    [ROSE, "The Rākṣasas & Laṅkā", "राक्षस और लंका", "rakshasa asura @ravana @mandodari @vibhishana @trijata @lankini @ahiravana @atikaya @prahasta"],
    [GOLD, "Rāma's house & the Solar kings", "राम का कुल और सूर्यवंश", "dashavatara solar-dynasty ikshvaku consort sage-king @kaikeyi @lava @kusha @urmila @mandavi @shrutakirti @shanta @sumantra @manthara"],
    [SKY, "Others met on the way", "मार्ग में मिले अन्य", "*"],
  ],
  epic: [
    [CORAL, "Stories of the Mahābhārata", "महाभारत की कथाएँ", "story"],
    [GREEN, "Its places", "महाभारत के स्थान", "place"],
    [GOLD, "The Pāṇḍavas & their own", "पांडव और उनका परिवार", "pandava @madri @iravan @babhruvahana @hidimbi @upapandavas @chitrangada-queen @barbarika @uttaraa @pandu @parikshit"],
    [ROSE, "The Kauravas & their side", "कौरव और उनका पक्ष", "kaurava @kripa @jayadratha @shalya @bhagadatta @yuyutsu @vikarna @duhshala @bhurishravas @susharman @vrishasena @adhiratha @kritavarma"],
    [AMBER, "Rākṣasas & foes", "राक्षस और शत्रु", "rakshasa asura jaya-vijaya @kartavirya @kichaka"],
    [TEAL, "Allies & others", "मित्र और अन्य", "@shikhandi @jara @satyaki @drupada @dhrishtadyumna @virata @sudeshna @uttara-prince @sanjaya @ekalavya @dharma-dog @savitri-princess @satyavan"],
    [SKY, "The Lunar house & older kings", "चंद्रवंश और प्राचीन राजा", "lunar-dynasty kuru @vichitravirya @ambika @ambalika *"],
  ],
  beings: [
    [CORAL, "Stories", "कथाएँ", "story"],
    [GREEN, "Serpents", "नाग", "serpent"],
    [SKY, "Birds", "पक्षी", "bird"],
    [ORCHID, "Apsarases, gandharvas & yakṣas", "अप्सरा, गंधर्व और यक्ष", "apsara gandharva race yaksha @apsaras @gandharvas"],
    [AMBER, "Asuras of the early ages", "आरंभिक युगों के असुर", "@diti @danu @kayadhu @holika @virochana @kalanemi @viprachitti @simhika @mahabali @vritra @namuchi @hiranyakashipu @hiranyaksha @prahlada @madhu @kaitabha @panis @vala @shushna @vrishaparvan @sharmishtha @vindhyavali @mayasura"],
    [ROSE, "Asuras & Rākṣasas brought down", "परास्त हुए असुर और राक्षस", "asura rakshasa"],
    [TEAL, "Elephants, horses & beasts", "हाथी, घोड़े और पशु", "creature elephant horse beast dog manthana"],
    [GOLD, "Forefathers, sages & others", "पूर्वज, ऋषि और अन्य", "*"],
  ],
  library: [
    [GOLD, "The Vedas & Upaniṣads", "वेद और उपनिषद", "shruti"],
    [ROSE, "Songs of devotion", "भक्ति के गीत", "stotra bhakti"],
    [AMBER, "The Purāṇas", "पुराण", "mahapurana upapurana"],
    [CORAL, "The epics & the Gītā", "इतिहास और गीता", "itihasa"],
    [ORCHID, "Tantras & Āgamas", "तंत्र और आगम", "tantra agama"],
    [SKY, "Books of philosophy", "दर्शन ग्रंथ", "darshana vedanta"],
    [GREEN, "The scholars", "आचार्य और विद्वान", "figure"],
    [TEAL, "Sciences & arts", "शास्त्र और कलाएँ", "*"],
  ],
  time: [
    [null, "Kāla & the four ages", "काल और चार युग", "@kala " + AGES.map((a) => "@" + a.id).join(" "), (id) => AGES.find((a) => a.id === id)?.color, ["kala", ...AGES.map((a) => a.id)]],
    ["#d3abe4", "The fourteen Manus", "चौदह मनु", "manu", null, MANUS],
    [CORAL, "The dissolutions", "प्रलय", "pralaya"],
    [VIOLET, "The measures of time", "काल के माप", "*", null, MEASURES],
  ],
  cosmos: [
    [GOLD, "The egg & the waters", "ब्रह्मांड और जल", "@maha-vishnu @causal-ocean @multiverse @one-universe @ananta-shesha"],
    [VIOLET, "The 27 mansions of the Moon", "चंद्रमा के 27 नक्षत्र", "nakshatra"],
    [AMBER, "The nine Grahas", "नवग्रह", "navagraha"],
    [null, "The worlds, one above another", "एक के ऊपर एक लोक", "loka @naraka", (id) => worldColor(TOWER.indexOf(id)), TOWER],
    [GREEN, "The islands of the earth", "पृथ्वी के द्वीप", "*"],
  ],
};
// the darkest colours are lifted until a name in them can be read against the night
function lift(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), lum = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255, k = lum < 0.66 ? (0.66 - lum) / (1 - lum) : 0;
  return "#" + c.map((v) => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
}
export class Kin {
  // nodes: every node; domainOf: which universe a node is in; walk: an order to keep within a family (optional)
  constructor(nodes, domainOf) {
    this.of = new Map(); this.families = new Map(); // id → family; universe → its families
    for (const d of Object.keys(FAMILIES)) this.families.set(d, FAMILIES[d].map(([color, en, hi, words, tint, order], i) => ({ key: i + 1 + "", dom: d, color: lift(color || "#ece2c6"), en, hi, words: new Set(words.split(" ")), tint, order, ids: [] })));
    const given = new Map();
    this.families.set("saints", [...RINGS, ...PETALS].map((g, i) => { const f = { key: i + 1 + "", dom: "saints", color: lift(g.color), en: g.en, hi: g.hi, ids: [], order: g.ids }; for (const id of g.ids) given.set(id, f); return f; }));
    for (const n of nodes) {
      const d = domainOf(n), list = this.families.get(d); if (!list) continue;
      const f = d === "saints" ? given.get(n.id) || (n.id === "vyasa" ? list[0] : null) : list.find((f) => f.words.has("@" + n.id) || f.words.has(n.type) || (n.tags || []).some((t) => f.words.has(t)) || f.words.has("*"));
      if (f) { f.ids.push(n.id); this.of.set(n.id, f); }
    }
    for (const list of this.families.values()) for (const f of list) if (f.order) { const at = new Map(f.order.map((id, i) => [id, i])); f.ids.sort((a, b) => (at.get(a) ?? -1) - (at.get(b) ?? -1)); }
    for (const [d, list] of this.families) this.families.set(d, list.filter((f) => f.ids.length));
    this._tint = new Map();
  }
  color(id) {
    let c = this._tint.get(id); if (c) return c; const f = this.of.get(id); if (!f) return null;
    const own = f.tint?.(id); c = own ? lift(own) : f.color; this._tint.set(id, c); return c;
  }
}
