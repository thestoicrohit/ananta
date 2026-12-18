// translit.js — a deterministic IAST → Devanāgarī transliterator.
// Every node name/epithet is already stored in clean IAST (ā, ī, ṛ, ś, ṣ, ṭ, ṅ, ñ …),
// and IAST → Devanāgarī is a well-defined, lossless mapping (unlike the reverse), so we can
// render authentic देवनागरी for the whole corpus with no data changes and no guesswork.

const VINDEP = {
  a: "अ", "ā": "आ", i: "इ", "ī": "ई", u: "उ", "ū": "ऊ",
  "ṛ": "ऋ", "ṝ": "ॠ", "ḷ": "ऌ", "ḹ": "ॡ",
  e: "ए", ai: "ऐ", o: "ओ", au: "औ",
};
const VMATRA = {
  a: "", "ā": "ा", i: "ि", "ī": "ी", u: "ु", "ū": "ू",
  "ṛ": "ृ", "ṝ": "ॄ", "ḷ": "ॢ", "ḹ": "ॣ",
  e: "े", ai: "ै", o: "ो", au: "ौ",
};
const CONS = {
  k: "क", kh: "ख", g: "ग", gh: "घ", "ṅ": "ङ",
  c: "च", ch: "छ", j: "ज", jh: "झ", "ñ": "ञ",
  "ṭ": "ट", "ṭh": "ठ", "ḍ": "ड", "ḍh": "ढ", "ṇ": "ण",
  t: "त", th: "थ", d: "द", dh: "ध", n: "न",
  p: "प", ph: "फ", b: "ब", bh: "भ", m: "म",
  y: "य", r: "र", l: "ल", v: "व", w: "व",
  "ś": "श", "ṣ": "ष", s: "स", h: "ह", "ḻ": "ळ",
};
const MARKS = { "ṃ": "ं", "ṁ": "ं", "ṅ̇": "ं", "ḥ": "ः", "m̐": "ँ", "ã": "ाँ" };
const VIRAMA = "्";
const TWO = new Set(["kh", "gh", "ch", "jh", "ṭh", "ḍh", "th", "dh", "ph", "bh", "ai", "au"]);

function isVowel(t) { return Object.prototype.hasOwnProperty.call(VMATRA, t); }
function isCons(t) { return Object.prototype.hasOwnProperty.call(CONS, t); }

// an English title ("The Boon of Rāvaṇa", "Kṛṣṇa's Song to Arjuna") has no honest Devanāgarī
// spelling: transliterating it letter by letter gives nonsense, so such names get none
const ENGLISH = /(^|[\s(-])(the|mount|of|and|to|in|on|at|by|for|from|with|into|over|a|an|his|her|their|who|how|why|song|boon|birth|game|race|tale|story|war|curse|trial|great|king|queen|lord|death|return|wedding|marriage|slaying|churning|lifting|ocean|river|mountain|city|age|ages|sons|daughters|brothers|bulls|dice|stealing|theft|night|day|rescue|exile|battle|vow|gift|test|fall|rise|dance|drinks|eats|meets|breaks|crosses)(?=$|[\s,:-])|'|\u2019/i;
export function isSanskritName(input) { return !!input && !ENGLISH.test(String(input)); }

export function toDevanagari(input) {
  if (!input || ENGLISH.test(String(input))) return "";
  const s = String(input).toLowerCase().normalize("NFC");
  // tokenize: aspirates & diphthongs are 2-char; everything else 1 char
  const toks = [];
  for (let i = 0; i < s.length;) {
    const two = s.slice(i, i + 2);
    if (TWO.has(two)) { toks.push(two); i += 2; }
    else if (s[i] === "ḷ" && !(s[i - 1] === "k" && s[i + 1] === "p")) { toks.push("ḻ"); i += 1; } // the southern and Marathi ḷ is a consonant, ळ (Āṇḍāḷ); the vowel ऌ lives only in kḷp-
    else { toks.push(s[i]); i += 1; }
  }
  let out = "";
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (isCons(t)) {
      out += CONS[t];
      const nx = toks[i + 1];
      if (nx && isVowel(nx)) { out += VMATRA[nx]; i++; }
      else out += VIRAMA; // bare consonant → halanta (forms a conjunct with what follows)
    } else if (isVowel(t)) {
      out += VINDEP[t];
    } else if (MARKS[t] != null) {
      out += MARKS[t];
    } else {
      out += t; // spaces, hyphens, digits, punctuation pass through
    }
  }
  return out;
}

// convenience: the Devanāgarī for a node's display name (falls back to the name itself)
export function devaName(node) {
  if (!node) return "";
  return node.nameHi || toDevanagari(node.name || "") || node.name || "";
}

// dates and hours in the language of the site, whatever language the browser itself is in
export const dateLoc = () => (typeof document !== "undefined" && document.documentElement.lang.startsWith("hi") ? "hi-IN" : typeof navigator !== "undefined" && /^en/i.test(navigator.language || "") ? navigator.language : "en-IN");
