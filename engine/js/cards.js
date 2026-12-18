// cards.js — tall picture cards to send to family: the day's pañcāṅga and verse, a festival greeting, a lunar birthday.
// Painted here on a canvas, in the language the site is in. Nothing is uploaded: the picture leaves only when it is shared.
import { shareModal, copyText, download, loadImg, rr } from "./welcome.js";
import { inHinglish } from "./script.js";
import { devaName } from "./translit.js";
import { decodeEnt } from "./ui.js";

const W = 1080, H = 1350, GOLD = "#e8c07d", DEVA = "'Nirmala UI', 'Noto Sans Devanagari', 'Kohinoor Devanagari', Mangal", SERIF = `Georgia, ${DEVA}, serif`, SANS = `system-ui, ${DEVA}, sans-serif`;
function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

// lines of text no wider than `max`; a line break already in the text is kept
function lines(g, text, max) {
  const out = [];
  for (const part of String(text || "").split("\n")) { let line = ""; for (const w of part.split(/\s+/)) { const t = line ? line + " " + w : w; if (line && g.measureText(t).width > max) { out.push(line); line = w; } else line = t; } if (line) out.push(line); }
  return out;
}
// the largest of the sizes at which the text keeps to so many lines; past that it is cut with an ellipsis
function fit(g, text, max, rows, sizes, font) {
  let l = [], px = sizes[0];
  for (px of sizes) { g.font = font(px); l = lines(g, text, max); if (l.length <= rows && l.every((x) => g.measureText(x).width <= max)) return { l, px }; }
  if (l.length > rows) { l = l.slice(0, rows); let s = l[rows - 1]; while (s && g.measureText(s + "…").width > max) s = s.slice(0, -1); l[rows - 1] = s.replace(/[\s,;:.]+$/, "") + "…"; }
  return { l, px };
}

export class Cards {
  constructor(graph) { this.graph = graph; }

  // spec: { kicker, title, sub, facts, body, verse: { dev, text, ref }, pics: [ids], from }
  async paint(spec) {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"); g.keepScript = true; // a verse stays in its own script, whatever the language
    const say = (t) => inHinglish(t || "");
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#161d3a"); bg.addColorStop(0.55, "#0d1428"); bg.addColorStop(1, "#090d1a"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(W / 2, 430, 60, W / 2, 430, 720); glow.addColorStop(0, "rgba(232,192,125,0.26)"); glow.addColorStop(1, "rgba(232,192,125,0)"); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 150; i++) { g.globalAlpha = 0.1 + (i % 7) / 34; g.fillStyle = "#e6ecff"; g.beginPath(); g.arc((i * 7919) % W, (i * 104729) % H, (i % 3) * 0.6 + 0.5, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = "rgba(232,192,125,0.55)"; g.lineWidth = 2; rr(g, 28, 28, W - 56, H - 56, 34); g.stroke(); g.strokeStyle = "rgba(232,192,125,0.22)"; g.lineWidth = 1; rr(g, 40, 40, W - 80, H - 80, 26); g.stroke();

    // the picture, always whole: the frame takes the picture's own shape
    let img = null, node = null;
    for (const id of spec.pics || []) { const n = this.graph.get(id); if (!n?.media?.image || n.media.related) continue; img = await loadImg("../" + n.media.image); if (img) { node = n; break; } }
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    const line = (t, y, color, font) => { g.fillStyle = color; g.font = font; g.fillText(t, W / 2, y); };

    // words first, to know how much room the picture may have
    const MAX = W - 190, title = fit(g, say(spec.title), MAX, 2, [66, 58, 50, 43], (p) => `600 ${p}px ${SERIF}`), sub = spec.sub ? fit(g, say(spec.sub), MAX, 2, [32, 28, 25], (p) => `${p}px ${SERIF}`) : null;
    const facts = spec.facts?.length ? fit(g, spec.facts.map(say).join("   ·   "), MAX, 2, [27, 24, 22], (p) => `${p}px ${SANS}`) : null, body = spec.body ? fit(g, say(spec.body), MAX, 4, [31, 28, 25], (p) => `${p}px ${SERIF}`) : null;
    const dev = spec.verse ? fit(g, spec.verse.dev, MAX, 4, [34, 30, 27, 24], (p) => `${p}px ${DEVA}, serif`) : null, tr = spec.verse ? fit(g, say(spec.verse.text), MAX, 5, [28, 25, 23, 21], (p) => `italic ${p}px ${SERIF}`) : null;
    const tall = (b, k) => (b ? b.l.length * b.px * k : 0), from = (spec.from || "").trim();
    const need = tall(title, 1.2) + (sub ? tall(sub, 1.35) + 8 : 0) + (facts ? tall(facts, 1.5) + 12 : 0) + (body ? tall(body, 1.42) + 22 : 0) + (dev ? 46 + tall(dev, 1.5) + 12 + tall(tr, 1.38) + 44 : 0) + (from ? 62 : 0);
    const top = 132, foot = H - 128, room = Math.max(200, Math.min(660, foot - top - need - 78)); let y = top;
    line(say(spec.kicker), 96, GOLD, `600 27px ${SANS}`);
    if (img) {
      const k = Math.min((W - 170) / img.width, room / img.height), iw = img.width * k, ih = img.height * k, x = (W - iw) / 2; y = top + (room - ih) / 2;
      g.save(); g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 40; g.shadowOffsetY = 14; g.fillStyle = "#0a0f1c"; rr(g, x, y, iw, ih, 16); g.fill(); g.restore();
      g.save(); rr(g, x, y, iw, ih, 16); g.clip(); g.drawImage(img, x, y, iw, ih); g.restore(); g.strokeStyle = "rgba(232,192,125,0.85)"; g.lineWidth = 3; rr(g, x - 6, y - 6, iw + 12, ih + 12, 21); g.stroke(); y = top + room;
    } else { g.globalAlpha = 0.9; line("ॐ", top + room / 2 + 60, GOLD, `190px ${DEVA}, serif`); g.globalAlpha = 1; y = top + room; }
    y += 30;
    const block = (b, k, color, font) => { for (const t of b.l) { y += b.px * k; line(t, y, color, font(b.px)); } };
    block(title, 1.2, "#f6e2b3", (p) => `600 ${p}px ${SERIF}`);
    if (sub) { y += 8; block(sub, 1.35, "#cfd8e6", (p) => `${p}px ${SERIF}`); }
    if (facts) { y += 12; block(facts, 1.5, "#9fd3d6", (p) => `${p}px ${SANS}`); }
    if (body) { y += 22; block(body, 1.42, "#e4e9f1", (p) => `${p}px ${SERIF}`); }
    if (dev) {
      y += 34; g.fillStyle = "rgba(232,192,125,0.4)"; g.fillRect(W / 2 - 90, y - 4, 180, 1.5); y += 12;
      block(dev, 1.5, GOLD, (p) => `${p}px ${DEVA}, serif`); y += 12; block(tr, 1.38, "#d7deea", (p) => `italic ${p}px ${SERIF}`); y += 40; line(say(spec.verse.ref), y, "#9fb0c4", `22px ${SANS}`);
    }
    if (from) { y += 52; line(this._cut(g, "— " + from, MAX, `600 30px ${SERIF}`), y, "#f6e2b3", `600 30px ${SERIF}`); }

    g.fillStyle = "rgba(232,192,125,0.25)"; g.fillRect(90, H - 108, W - 180, 1);
    g.textAlign = "left"; g.fillStyle = GOLD; g.font = "600 30px Georgia, serif"; g.fillText("Ānanta", 90, H - 66);
    g.textAlign = "right"; g.fillStyle = "#93a4b8"; const home = location.host + location.pathname.replace(/\/(engine\/)?(index\.html)?$/, ""); g.font = `20px ${SANS}`; g.fillText(home, W - 90, H - 66);
    const credit = node && [decodeEnt(node.media.artist), node.media.license].filter(Boolean).join(" · ");
    if (credit) { g.textAlign = "center"; line(this._cut(g, credit, W - 480, `15px ${SANS}`), H - 84, "rgba(190,202,218,0.75)", `15px ${SANS}`); }
    return new Promise((ok) => cv.toBlob((blob) => ok(blob), "image/jpeg", 0.92));
  }
  _cut(g, t, max, font) { g.font = font; if (g.measureText(t).width <= max) return t; while (t && g.measureText(t + "…").width > max) t = t.slice(0, -1); return t + "…"; }

  // the sheet that shows the card: your name on it if you like, then share, save or copy
  async open({ heading, file, link, text, spec }) {
    const T = (en, hi) => (this.graph.hindi ? hi : en), m = shareModal(heading), body = m.querySelector(".share-body"), turn = (this._turn = (this._turn || 0) + 1);
    m.querySelector(".share-card").classList.add("tall");
    const im = h("img", "share-preview"), load = h("div", "share-loading", T("Painting the card…", "कार्ड बन रहा है…")); im.alt = inHinglish([spec.kicker, spec.title, spec.sub].filter(Boolean).join(". ")); im.hidden = true;
    const name = h("input", "share-url share-from"); name.type = "text"; name.maxLength = 40; name.autocomplete = "off"; name.placeholder = T("Add your name to the card", "कार्ड पर अपना नाम लिखें"); name.setAttribute("aria-label", name.placeholder); name.value = spec.from || "";
    const acts = h("div", "share-acts"); let blob = null, url = null, wait = 0, job = 0;
    const draw = async () => {
      const mine = ++job, b = await this.paint({ ...spec, from: name.value }); if (mine !== job || turn !== this._turn) return;
      blob = b; if (url) URL.revokeObjectURL(url); if (!b) { load.textContent = T("The card could not be painted here", "कार्ड यहाँ नहीं बन सका"); return; }
      url = URL.createObjectURL(b); im.src = url; im.hidden = false; load.remove(); for (const x of acts.querySelectorAll("button")) x.disabled = false;
    };
    name.oninput = () => { clearTimeout(wait); wait = setTimeout(draw, 350); };
    const settled = async () => { clearTimeout(wait); await draw(); return blob; }; // the name just typed is on the card that leaves
    const btn = (label, main, run) => { const b = h("button", "share-btn" + (main ? " primary" : ""), label); b.disabled = true; b.onclick = run; acts.append(b); return b; };
    const canFile = (() => { try { return !!navigator.canShare?.({ files: [new File(["x"], "a.jpg", { type: "image/jpeg" })] }); } catch { return false; } })();
    if (canFile) btn(T("Share…", "साझा करें…"), true, () => { // straight from the tap: a phone refuses if we first wait for a repaint
      if (blob) navigator.share({ files: [new File([blob], file, { type: "image/jpeg" })], text: `${inHinglish(text)}\n${link}` }).catch(() => {}); });
    btn(T("Save image", "चित्र सहेजें"), !canFile, async () => { const b = await settled(); if (b) download(b, file); });
    const cp = btn(T("Copy link", "लिंक कॉपी करें"), false, () => copyText(link, cp));
    body.append(load, im, name, acts); await draw();
  }

  openDay(d) { // { date, tithi, month, nakshatra, sunrise, sunset, place, fests, verse, lord, link }
    const T = (en, hi) => (this.graph.hindi ? hi : en), pic = [...d.fests.flatMap((e) => e.nodes), d.verse?.node, d.lord];
    return this.open({ heading: T("Send today's card", "आज का कार्ड भेजें"), file: "ananta-today.jpg", link: d.link, text: `${d.date}: ${d.tithi}`,
      spec: { kicker: d.date, title: d.tithi, sub: d.fests.length ? "🪔 " + d.fests.map((e) => e.name).slice(0, 2).join(", ") : d.month, pics: pic,
        facts: [d.nakshatra && T(`Moon in ${d.nakshatra}`, `चंद्र ${d.nakshatra} में`), d.sunrise && `${T("Sunrise", "सूर्योदय")} ${d.sunrise}`, d.sunset && `${T("Sunset", "सूर्यास्त")} ${d.sunset}`, d.place].filter(Boolean), verse: d.verse } });
  }
  openFestival(e) { // { id, kind, name, why, date, lunar, nodes, link }
    const T = (en, hi) => (this.graph.hindi ? hi : en), quiet = e.kind === "amavasya" || ["mahalaya", "bhishma-ashtami"].includes(e.id); // days of remembrance carry no good wishes
    return this.open({ heading: T(`Send a card for ${e.name}`, `${e.name} का कार्ड भेजें`), file: `ananta-${e.id}.jpg`, link: e.link, text: `${e.name}, ${e.date}`,
      spec: { kicker: e.date, title: e.name, sub: quiet ? e.lunar : T("Warm wishes to you and your family", "आपको और आपके परिवार को हार्दिक शुभकामनाएँ"), facts: quiet ? [] : [e.lunar], body: e.why, pics: e.nodes } });
  }
  openBirthday(b) { // { name, date, star (node), lunar, link }
    const T = (en, hi) => (this.graph.hindi ? hi : en), star = b.star && (this.graph.hindi ? devaName(b.star) : b.star.name), lords = b.star ? this.graph.neighbors(b.star.id).filter((x) => x.edge.relation === "presided_by" && x.dir === "out").map((x) => x.node.id) : [];
    return this.open({ heading: T(`A birthday card for ${b.name}`, `${b.name} के लिए जन्मदिन का कार्ड`), file: "ananta-birthday.jpg", link: b.link, text: T(`Happy birthday, ${b.name}`, `${b.name}, जन्मदिन की शुभकामनाएँ`),
      spec: { kicker: b.date, title: T(`Happy birthday, ${b.name}`, `${b.name}, जन्मदिन की शुभकामनाएँ`), sub: T("by the lunar calendar", "चंद्र पंचांग के अनुसार"), facts: [b.lunar, star && T(`Birth star ${star}`, `जन्म-नक्षत्र ${star}`)].filter(Boolean),
        pics: [...lords, b.star?.id], verse: { dev: "पश्येम शरदः शतं\nजीवेम शरदः शतम्", text: T("May we see a hundred autumns, may we live a hundred autumns.", "हम सौ शरद देखें, हम सौ शरद जिएँ।"), ref: T("Ṛgveda 7.66.16", "ऋग्वेद 7.66.16") } } });
  }
}
