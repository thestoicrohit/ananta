// hindiask.js — a question in Hindi or Hinglish, put as the English question that ask.js already knows how to answer.
// Nothing is looked up here: it finds the names, the kind of question and the order of the words, and says them again in
// English. What it understood is shown above the answer, so a wrong reading is easy to see.
// Everything is compared in one folded spelling (foldText), so "राम के पिता", "Ram ke pita" and "raam ke pitaa" are the same.
import { foldText } from "./data.js";
import { devaName } from "./translit.js";

const f = (s) => foldText(s).replace(/[-()]/g, " ").replace(/\s+/g, " ").trim();
const bare = (s) => s.replace(/([b-df-hj-np-tv-z])a(?= |$)/g, "$1"); // Rama → Ram, as Hindi says it
const W = (list) => new RegExp(`(?:^| )(?:${list})(?= |$)`);

// little words: they show the question is Hindi, and are never names
const STRONG = W("kaun|kon|kisne|kisko|kise|kiska|kiski|kiske|kinka|kinki|kinke|kinhone|kab|kahan|kahaan|kyon|kyun|kyu|kaise|kaisa|kaisi|kitne|kitni|kitna|kya|hai|hain|tha|thi|hua|hui|hue|batao|bataiye|bataen|dikhao|dikhaiye|sunao|uska|uski|uske|unka|unki|unke|inka|inki|inke|iska|iski|iske|agla|agli|mera|meri");
const LINK = /[a-z]{3,} (?:ka|ki|ke|ko|ne|men|mein|aur) ?/;
const LITTLE = new Set(("kaun kon kisne kisko kise kiska kiski kiske kinka kinki kinke kinhone kab kahan kahaan kyon kyun kyu kaise kaisa kaisi kitne kitni kitna kya hai hain he ho tha thi the hua hui hue gaya gayi gaye gai kiya kiye ki ka ke ko ne se men mein me par aur ya bhi hi to jo vo voh yah yeh ye is us in un " +
  "batao bataiye bataen dikhao dikhaiye sunao mujhe hamen agla agli mera meri mere apna apni apne uska uski uske unka unki unke inka inki inke iska iski iske sri ji bhagvan bhagavan devta devi dev devata raja rani svami nam naam sab sabhi sare kuc ek do tin car panc " +
  "janm janma kal aj din rat mas mahine tarikh sal pita mata man ma bap putra putri beta beti bete betiyan santan bace baca bhai bahn bahan behen bahen behan patni pati vivah sadi guru sisya cela parivar khandan kul vans jivan jivni kahani katha avtar avatar bhakt bhakton puja dost mitra sakha satru dusman " +
  "mara mari mare vadh mrityu maut hatya yudh tulna antar fark sambandh rista jude juda jude pehle pahle bada badi bade cota coti vardan sap srap vahan sevak sarathi likha likhi likhe raca raci mile mila mili rahte rahta rehte gae grah ved vedon lok yug").split(" "));

const IS = {
  my: W("mera|meri|mere"), star: W("naksatra|rasi|janm naksatra|janma naksatra|janm tara"), today: W("aj|abhi"), next: W("agla|agli|agle|anevala|anevali"),
  fest: W("tyohar|tyauhar|tyohaar|tyoharon|utsav|parv|parva"), month: W("mahine|mahina|mas"), hours: W("suryoday|suryodaya|suryast|suryasta|candroday|candrodaya|rahukal|muhurt|muhurta|pancang|abhijit muhurt"), tithi: W("tithi|naksatra|cand|candrama|paks|paksa"),
  sky: W("asman|akas|akash|asmaan|akasa"), any: W("kuc bhi|kuc dikhao|kuc sunao|kuc nya|kuc naya"),
  who: W("kaun|kon|kisne|kinhone"), whom: W("kisko|kise|kinko|kinhen|kis kis ko|kiska|kinka"), whose: W("kiske|kiski|kiska|kinke|kinki|kinka"), where: W("kahan|kahaan|kidhar"), when: W("kab|kis din|tarikh"), many: W("kitne|kitni|kitna"),
  kill: W("mara|mari|mare|maar|mar|vadh|hatya|samhar|sanhar|marne|parajit|haraya"), death: W("mrityu|maut|marn|maran|mara gaya|mari gayi|mare gaye|mare|ant"), born: W("janm|janma|janme|paida|utpati|utpati|jnm"),
  spouse: W("patni|patniyan|patniyon|pati|vivah|sadi|bivi|rani|raniyan|jivansathi"), parent: W("pita|mata|mata pita|man|ma|bap|man bap|maan|janak"), child: W("putra|putri|putron|beta|beti|bete|betiyan|santan|santanen|bace|bacon|baca|larka|larki"),
  sibling: W("bhai|bhaiyon|bahn|bahan|behen|bahen|behan|bhai bahn|bahnen"), family: W("parivar|khandan|kul|vans|family|gharana"), guru: W("guru|sisya|sisyon|cela|cele|sikhaya|sikha|siksa|sikhai|siksak|ustad"), bhakt: W("bhakt|bhakton|puja|pujta|pujte|upasak"),
  avatar: W("avtar|avatar|avtaron|rup"), friend: W("dost|mitra|sakha|sathi|dosti"), foe: W("satru|dusman|dusmani|bair|virodhi"), serve: W("sevak|seva|vahan|savari|sarathi|senapati"), boon: W("vardan|var|asirvad"), curse: W("sap|srap|sraap|abhisap"),
  wrote: W("likha|likhi|likhe|raca|raci|rcna|racna|racayita|lekhak|rcayita|rcyita|rci|rca"), compare: W("tulna|antar|fark|pharak|mukabla|banam"), meet: W("mile|mila|mili|milan|mulakat|milna|bhent"), tie: W("sambandh|rista|riste|jude|juda|judi|lagta|lagte|lagti|nata"),
  first: W("pehle|pahle|phle|bada|badi|bade|cota|coti|cote"), life: W("jivan|jivni|kahani|katha|zindagi|jindagi|kalrekha|jivangatha"), group: W("kaun|kon|nam|naam|dikhao|dikhaiye|batao|suci|list|sab|sare|sabhi|kitne"),
};
// things of which there are several, as Hindi counts them
const GROUPS = [["pandav|pandavon|panc pandav", "Who are the Pāṇḍavas?"], ["saptarsi|saptrisi|saptarisi|sat risi|sapt risi", "Who are the seven sages?"], ["navgrah|navagrah|navagraha|nau grah", "List the nine planets"], ["car dham|caron dham", "List the four dhams"],
  ["jyotirling|jyotirlingon|jyotirlinga|barah jyotirling", "List the twelve jyotirliṅgas"], ["car ved|caron ved|vedon", "List the four Vedas"], ["dasavtar|dasavatar|das avtar|das avatar", "List the ten avatars"], ["navdurga|navadurga|nau durga", "List the nine Durgas"], ["mahavidya|mahavidyaen|das mahavidya", "List the ten Mahāvidyās"],
  ["matrika|matrikaen|saptmatrika", "List the seven mothers"], ["tridev|trimurti", "Who are the trimurti?"], ["car yug|caron yug", "List the yugas"], ["alvar|alvaron", "List the alvars"], ["nayanar|nayanmar", "List the nayanmars"]].map(([k, v]) => [W(k), v]);
// "the god of …"
const OF = { vidya: "learning", gyan: "knowledge", jnan: "knowledge", budhi: "wisdom", dhan: "wealth", paise: "wealth", sampati: "wealth", mrityu: "death", maut: "death", varsa: "rain", baris: "rain", hava: "wind", pavan: "wind", ag: "fire", agni: "fire", samudra: "sea", sagar: "sea", jal: "water", pani: "water", prem: "love", pyar: "love", kam: "love",
  yudh: "war", sangit: "music", sarp: "snakes", sarpon: "snakes", nagon: "snakes", sristi: "creation", vinas: "destruction", pralay: "destruction", vighn: "obstacles", suryaday: "dawn", usa: "dawn", nyay: "justice", dharma: "dharma", devtaon: "the gods", devon: "the gods", asuron: "the asuras", svarg: "heaven", ayurved: "medicine", cikitsa: "medicine" };
// words that name a moment in a life
const MOMENT = [["svayamvar|svyamvar|svayambar", "svayamvara"], ["vanvas|banvas", "exile forest"], ["haran|apharan|uthakar le gaya", "abduct carries off"], ["jua|dyut|cauraad|causar|pase|pason", "dice game"], ["setu|pul", "bridge"], ["manthan", "churning ocean"], ["vis|jahar|zahar", "poison"], ["amrit", "nectar"],
  ["dhanus", "bow"], ["pratigya|kasam", "vow"], ["tapasya|tap", "austerity tapas"], ["rajyabhisek|rajtilak|rajyabhisekh", "crowned coronation"], ["cakravyuh", "chakravyuha"], ["jita|jiti|jit", "win wins"], ["jalaya|jalai|jala", "burns burning"], ["uthaya", "lifts"], ["yudh|larai|ladai|jang", "war battle"], ["cirharan|cir haran|vastraharan", "disrobing"], ["phans|phansi|curaya|cori", "steals"]].map(([k, v]) => [W(k), v]);

export class HindiAsk {
  constructor(graph) { this.graph = graph; }
  _index() {
    if (this.names) return this.names;
    const seen = new Map();
    for (const n of this.graph.all()) {
      const w = (this.graph.adjacency.get(n.id) || []).length, add = (v, own) => {
        for (const p of new Set([v, bare(v)])) { if (p.length < 3 || LITTLE.has(p) || / janma?( |$)/.test(p)) continue; const was = seen.get(p), s = own * 1000 + w; if (!was || s > was.s) seen.set(p, { p, n, s }); }
      };
      const hi = f(devaName(n)); add(f(n.name), 1); if (hi) add(hi, 1);
      for (const a of n.aliases || []) add(f(a), 0);
      const par = /^(.+?)\s*\((.+)\)$/.exec(n.name); if (par) { add(f(par[1]), 1); add(f(par[2]), 0); }
      if (/^The /.test(n.name)) add(f(n.name.slice(4)), 1);
    }
    return (this.names = [...seen.values()].sort((a, b) => b.p.length - a.p.length));
  }
  _find(q) {
    let s = ` ${q} `; const out = [];
    for (const { p, n } of this._index()) { const at = s.indexOf(` ${p} `); if (at < 0 || out.some((o) => o.n === n)) continue; out.push({ n, at, p }); s = s.slice(0, at + 1) + "#".repeat(p.length) + s.slice(at + 1 + p.length); }
    return { found: out.sort((a, b) => a.at - b.at), rest: s.replace(/#+/g, " ").replace(/\s+/g, " ").trim() };
  }
  looksHindi(raw) { const q = f(raw); return /[\u0900-\u097F]/.test(raw) || STRONG.test(q) || (LINK.test(q + " ") && !/\b(who|what|when|where|why|how|which|the|of|is|did|and)\b/i.test(raw)); }

  // → an English question, or null when nothing in it was understood. `last` is the being the previous answer was about.
  toEnglish(raw, { last, year } = {}) {
    const q = f(raw); if (!q) return null; const is = (k) => IS[k].test(q);
    if (/(?:^| )(?:caudah|14|sat) (?:lok|lokon)(?= |$)/.test(q)) return "Show me the fourteen worlds";
    if (W("taramandal|rasi tare|dhumketu|ulka|ulka varsa|nebula").test(q)) return W("ulka|ulka varsa").test(q) ? "When is the next meteor shower?" : "Show me the constellations";
    if (is("my") && (is("star") || is("born"))) return "What is my birth star?";
    // festivals by name, before beings: Ram Navami is not a question about Rāma
    const vrat = /(?:^| )(ekadasi|purnima|amavasya)(?= |$)/.exec(q);
    if (year?.ready) for (const e of year.events()) {
      for (const nm of [...e.fest.name.split(/\s*·\s*/), ...(e.fest.aka || [])]) { const k = f(nm); if (k.length > 2 && [k, bare(k)].some((x) => ` ${q} `.includes(` ${x} `)) && !(vrat && k === vrat[1])) return `When is ${nm}?`; }
    }
    if (vrat && (is("when") || is("next"))) return `When is the next ${{ ekadasi: "Ekadashi", purnima: "full moon", amavasya: "new moon" }[vrat[1]]}?`;
    if (is("fest")) { const pl = this._find(q).found.find((x) => x.n.type === "place"); if (pl) return `Festivals at ${pl.n.name}`; return is("month") ? "Festivals this month" : "What is the next festival?"; }
    if (is("hours")) return "When is sunrise today?";
    if (is("any")) return "Surprise me";
    for (const [re, en] of GROUPS) if (re.test(q) && (is("group") || q.split(" ").length < 4)) return en;
    // "dhan ki devi kaun hai"
    const of = /(?:^| )([a-z]+) (?:ke|ki|ka) (devta|devata|dev|devi|bhagvan|bhagavan|isvar|raja|rani|rajkumar|maharaja)(?= |$)/.exec(q);
    if (of) { const role = { devi: "goddess", rani: "queen", raja: "king", maharaja: "king" }[of[2]] || "god"; if (OF[of[1]]) return `Who is the ${role} of ${OF[of[1]]}?`; if (role === "king" || role === "queen") return `Who is the ${role} of ${of[1]}?`; }

    const { found, rest } = this._find(q); let ents = found;
    if (is("today") && is("tithi") && !ents.some((x) => x.n.type !== "place" && x.p !== "candra" && x.p !== "cand")) return "What is today's tithi?";
    if (!ents.length) { // a name spelt another way
      const odd = rest.split(" ").filter((w) => w.length >= 4 && !LITTLE.has(w) && !Object.values(IS).some((re) => re.test(w)) && !MOMENT.some(([re]) => re.test(w)));
      for (const w of odd) { const r = this.graph.search(w)[0]; if (r) { ents = [{ n: r.node, at: q.indexOf(w), p: w }]; break; } }
    }
    if (W("uska|uski|uske|usne|usko|use|unka|unki|unke|unhone|unko|unhen|inka|inki|inke|inhone|iska|iski|iske|isne").test(q) && last && !ents.some((x) => x.n.id === last)) { const n = this.graph.get(last); if (n) ents = [{ n, at: -1 }, ...ents]; }
    const moment = MOMENT.filter(([re]) => re.test(q)).map((x) => x[1]).join(" ");
    if (!ents.length) return moment ? `the ${moment}` : is("tithi") && is("today") ? "What is today's tithi?" : null;
    const A = ents[0].n.name, B = ents[1]?.n.name, person = ["deity", "avatar", "character", "figure"].includes(ents[0].n.type), ne = ents[0].at >= 0 && new RegExp(`^.{${ents[0].at + (ents[0].p?.length || 0)}} ?(?:ji )?ne(?= |$)`).test(q);
    const n = is("many") ? "How many " : "";
    if (is("sky")) return `Where is ${A} in the sky?`;
    if (B) {
      if (is("compare")) return `Compare ${A} and ${B}`;
      if (is("meet")) return `Where did ${A} and ${B} meet?`;
      if (is("first") && /pehle|pahle|phle|kaun|kon/.test(q)) return `Who came first, ${A} or ${B}?`;
      if (moment && !is("tie")) return `When did ${A} and ${B} ${moment}`;
      return `How is ${A} connected to ${B}?`;
    }
    if (ents[0].n.type === "story") return `What is ${A}?`;
    if (is("star") && !/naksatra/.test(ents[0].p || "")) return `What is the birth star of ${A}?`;
    if (is("wrote")) return `Who wrote ${A}?`;
    if (is("kill") || is("death")) { if (is("whom") && !/kisne/.test(q) || (ne && !/kisne/.test(q))) return `${n || "Whom did "}${n ? "did " : ""}${A} slay?`; return `Who slew ${A}?`; }
    if (is("whose") && is("parent")) return `Who are the children of ${A}?`; // whose father is he?
    if (is("whose") && is("child")) return `Who are the parents of ${A}?`;
    if (is("family")) return `Family of ${A}`;
    if (is("sibling")) return `${n}siblings of ${A}`;
    if (is("parent")) return `Who are the parents of ${A}?`;
    if (is("child")) return `${n || "Who are the "}children of ${A}${n ? "" : "?"}`;
    if (is("spouse")) return `${n}consorts of ${A}`;
    if (is("guru")) return `Who taught ${A}?`;
    if (is("avatar")) return `${n}avatars of ${A}`;
    if (is("bhakt")) return `Who worships ${A}?`;
    if (is("friend")) return `friends of ${A}`;
    if (is("foe")) return `enemies of ${A}`;
    if (is("serve")) return `Who serves ${A}?`;
    if (is("boon")) return `boons of ${A}`;
    if (is("curse")) return `curse of ${A}`;
    if (is("born")) return `How was ${A} born?`;
    if (moment) return `When did ${A} ${moment}`;
    if (is("where") && person) return `Where did ${A} go?`;
    if (is("life") && person) return `Life of ${A}`;
    if (is("when") && person) return `Life of ${A}`;
    return `${person ? "Who" : "What"} is ${A}?`;
  }
}
