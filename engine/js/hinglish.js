// hinglish.js — Hindi as people type it: Roman letters, no accents, everyday words.
// The Hindi text is the one source. This file spells it by rule; data/hinglish.json holds the words whose usual
// spelling breaks the rules, the everyday words used in place of bookish ones, and whole labels said another way.
import { toDevanagari } from "./translit.js";

const C = { "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n", "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "n", "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n", "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l", "ळ": "l", "ऴ": "zh", "व": "v", "श": "sh", "ष": "sh", "स": "s", "ह": "h" };
const NUKTA = { "क": "q", "ख": "kh", "ग": "g", "ज": "z", "ड": "d", "ढ": "dh", "फ": "f" };
const V = { "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ऋ": "ri", "ॠ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऑ": "o" };
const M = { "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "ॄ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॆ": "e", "ॊ": "o" };
const RUN = /[\u0900-\u0963\u0970-\u097F\u200C\u200D]+/g, HAS = /[\u0900-\u097F]/, CH = /\b[Cc](?!h)[a-z]+/, MARKED = /[āīūṛṝḷśṣṭḍṇṅñṃṁḥḻĀĪŪṚŚṢṬḌṆ]/;
let words = {}, labels = {}, names = new Set(), lower = new Set(); const memo = new Map();

// one word → its sounds: [consonants, vowel ("" = none, null = the unwritten a), nasal]
function sounds(w) {
  const s = w.normalize("NFD").replace(/[\u200C\u200D]/g, ""), out = [];
  for (let i = 0; i < s.length;) {
    if (V[s[i]]) { out.push({ c: [], v: V[s[i]], n: "" }); i++; }
    else if (C[s[i]]) {
      const c = [];
      for (;;) { let x = s[i++]; if (s[i] === "\u093C") { c.push(NUKTA[x] || C[x]); i++; } else c.push(x === "ज" && s[i] === "्" && s[i + 1] === "ञ" ? (i += 2, "gy") : C[x]); if (s[i] === "्") { i++; if (C[s[i]]) continue; out.push({ c, v: "", n: "" }); break; } if (M[s[i]]) out.push({ c, v: M[s[i++]], n: "" }); else out.push({ c, v: null, n: "" }); break; }
    } else if ((s[i] === "ं" || s[i] === "ँ") && out.length) { out[out.length - 1].n = "n"; i++; }
    else if (s[i] === "ः" && out.length) { out[out.length - 1].n = "h"; i++; }
    else if (s[i] === "ॐ") { out.push({ c: ["o"], v: "", n: "m" }); i++; }
    else i++;
  }
  return out;
}
function spell(w) {
  const t = sounds(w), last = t.length - 1;
  // the unwritten a falls silent at the end of a word, unless the cluster before it needs it: Krishna, mantra, but dharm, bhakt
  if (last > 0 && t[last].v === null && !t[last].n) { const c = t[last].c, e = c[c.length - 1]; if (c.length < 2 ? c[0] !== "gy" : (c[0] === "r" && e !== "y") || !["r", "l", "v", "y", "n", "m", "gy"].includes(e)) t[last].v = ""; }
  // and between two lone consonants with a sounded vowel on either side: kar(a)ne, av(a)tar
  for (let i = last - 1; i > 0; i--) if (t[i].v === null && !t[i].n && t[i].c.length === 1 && t[i + 1].c.length === 1 && t[i + 1].v !== "" && t[i - 1].v !== "" && !(t[i - 1].n)) t[i].v = "";
  const one = t.filter((x) => x.v !== "").length === 1 && t[last].v === "" && !t[last].n && t.every((x) => x.c.length === 1); // one closed syllable shows its long vowel: naam, teen, doodh
  let out = "";
  t.forEach((x, i) => {
    const v = x.v === null ? "a" : x.v, next = t[i + 1];
    out += x.c.join("").replace(/(k|g|d|dh|j|s|sh|h)v/, "$1w");
    if (!x.c.length && i && ((v === "e" && /[ai]$/.test(out)) || (v === "ee" && t[i - 1].v === null))) out += "y"; // gaye, liye, gayi
    out += one ? v : v === "aa" ? "a" : v === "ee" ? "i" : v === "oo" ? "u" : v; // long vowels are written short, as everyone types them
    if (x.n === "n") out += next && /^[pbm]/.test(next.c[0] || "") ? "m" : "n"; else if (x.n) out += x.n;
  });
  return out;
}
// "वृन्दावन" and "वृंदावन" are the same word
const norm = (w) => w.replace(/[ङञणनम]्(?=[कखगघचछजझटठडढतथदधपफबभ])/g, "ं");
// the same by rule alone, with no word list: one steady spelling to search by
export const soundOut = (s) => String(s).replace(RUN, (w) => spell(norm(w)));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function word(w) {
  if (memo.has(w)) return memo.get(w);
  const asked = w; w = norm(w); let r = words[w];
  if (r == null && w.length > 3 && w.endsWith("ों") && C[w.at(-3)]) { const b = w.slice(0, -2); r = (words[b] ?? spell(b)).replace(/a$/, "") + "on"; } // many of them: Kaurav, Kauravon
  if (r == null) r = spell(w);
  const base = w.endsWith("ों") ? w.slice(0, -2) : w;
  if ((names.has(w) && !lower.has(w)) || (names.has(base) && !lower.has(base))) r = cap(r);
  memo.set(asked, r); return r;
}
const inner = (t) => t.replace(RUN, word).replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966).replace(/\s*।/g, ".").replace(/॥/g, "");

// any text: Hindi is spelled out, a marked Sanskrit name (Kṛṣṇa) is written plainly (Krishna), English is left alone
export function toHinglish(text) {
  const s = String(text); if (!HAS.test(s)) return MARKED.test(s) || CH.test(s) ? plain(s) : s;
  const key = s.trim(); if (labels[key]) return s.replace(key, labels[key]);
  const num = /^(.+?)( · \d+)$/.exec(key); if (num && labels[num[1]]) return s.replace(key, labels[num[1]] + num[2]);
  const out = plain(inner(s));
  return out.replace(/(^|[.?!]\s+)([^A-Za-z0-9]*)([a-z])/g, (m, a, b, c) => (/\p{L}/u.test(b) ? m : a + b + c.toUpperCase()));
}
const PLAIN = { c: "ch", "ṛ": "ri", "ś": "sh", "ṣ": "sh", "ṃ": "m", "ṁ": "m", "ḻ": "zh" };
// names the site keeps in marked letters. The site's own name is never touched.
export function plain(s) {
  return s.replace(/[A-Za-zÀ-ɏḀ-ỿ]+/g, (w) => {
    if (w === "Ānanta" || w === "ĀNANTA" || (!MARKED.test(w) && !CH.test(w))) return w;
    const d = norm(toDevanagari(w)); if (!MARKED.test(w) && !names.has(d)) return w; // Caitanya is a name, Cosmos is not
    const known = d && (words[d] != null || names.has(d)) ? word(d) : null;
    const r = known || w.toLowerCase().replace(/ch/g, "chh").replace(/c(?!h)/g, "ch").replace(/[ṛśṣṃṁḻ]/g, (x) => PLAIN[x]).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return /^[A-ZĀĪŪṚŚṢṬḌṆ]/.test(w) ? cap(r) : r;
  });
}
export const needsHinglish = (s) => HAS.test(s) || MARKED.test(s) || CH.test(s);

// which words of the site's names take a capital: one-word names, and every word of a person's name
const PEOPLE = new Set(["deity", "avatar", "character", "figure"]);
export function nameWords(nodes, hindiOf) {
  const out = new Set();
  for (const n of nodes) { const p = (hindiOf(n) || "").split(/[\s\-·()]+/).filter(Boolean); if (p.length === 1 ? n.type !== "story" : PEOPLE.has(n.type) && p.length < 4) p.forEach((w) => HAS.test(w) && out.add(norm(w))); }
  return out;
}

let loading = null;
// the word list, and which words are names (so they get their capital)
export function loadHinglish(url, names) {
  return (loading ||= fetch(url).then((r) => r.json()).then((d) => setHinglish(d, names())).catch(() => { loading = null; setHinglish({}, names()); }));
}
export function setHinglish(d, nameWords) { words = Object.fromEntries(Object.entries(d.words || {}).map(([k, v]) => [norm(k), v])); labels = d.labels || {}; lower = new Set(d.lower || []); names = new Set(nameWords || []); memo.clear(); }
