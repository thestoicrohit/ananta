// screen-audit.js — paste into the browser console (or import it) on any screen, then run auditScreen().
// Lists what a reader would call a glitch: covered or unnamed buttons, cut-off text, broken pictures, stray "undefined", sideways scroll.
window.auditScreen = function (label = location.hash) {
  const out = [], W = innerWidth, H = innerHeight, coarse = W < 768;
  const nm = (e) => `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${e.classList.length ? "." + [...e.classList].slice(0, 2).join(".") : ""} “${(e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40)}”`;
  const say = (k, e, x = "") => out.push(`${k}: ${typeof e === "string" ? e : nm(e)} ${x}`.trim());
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }) !== false; };
  const clipped = (e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) { const q = p.getBoundingClientRect(); if (x < q.left || x > q.right || y < q.top || y > q.bottom) return true; } } return false; };
  if (document.documentElement.scrollWidth > W + 1) say("SIDEWAYS", "page", document.documentElement.scrollWidth + ">" + W);
  const ids = {}; document.querySelectorAll("[id]").forEach((e) => (ids[e.id] = (ids[e.id] || 0) + 1)); for (const k in ids) if (ids[k] > 1) say("SAME-ID", k, "×" + ids[k]);
  document.querySelectorAll("img").forEach((e) => { if (shown(e) && e.complete && !e.naturalWidth && e.getAttribute("src")) say("BROKEN-PICTURE", e, e.src); });
  const seen = new Set();
  document.querySelectorAll("button,a[href],input,select,textarea,[role=button]").forEach((e) => {
    if (!shown(e) || clipped(e)) return; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!(e.getAttribute("aria-label") || e.textContent.trim() || e.title || e.placeholder || e.labels?.length || e.querySelector("img[alt]:not([alt=''])"))) say("NO-NAME", e);
    if (x < 0 || x > W || y < 0 || y > H) { if (getComputedStyle(e).position === "fixed") say("OFF-SCREEN", e, `${x | 0},${y | 0}`); return; }
    const t = document.elementFromPoint(x, y), under = (q) => q?.closest("#share-modal,.chron,.gal,.lsk,.yr,.atlas,.at,[role=dialog],[aria-modal],.quiz-modal,.trace-modal,.codex,.verse-modal"); if (t && under(t) && under(t) !== under(e)) return; // a full view on top hides what is beneath it: not a glitch
    if (t && t !== e && !e.contains(t) && !t.contains(e) && !t.closest("label")?.contains(e)) { const k = nm(t) + e.className; if (!seen.has(k)) { seen.add(k); say("COVERED", e, "by " + nm(t)); } }
    const pad = getComputedStyle(e, "::before"), grow = pad.content !== "none" && pad.position === "absolute" ? -2 * (parseFloat(pad.top) || 0) : 0;
    if (coarse && (r.width < 28 || r.height + grow < 28) && r.width + grow < 60 && !e.closest("p,li p,.prose") && getComputedStyle(e).display !== "inline") { const k = "s" + e.className; if (!seen.has(k)) { seen.add(k); say("SMALL-TARGET", e, `${r.width | 0}×${r.height | 0}`); } }
  });
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = walk.nextNode())) {
    const s = n.data.trim(), e = n.parentElement; if (!s || !e || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(e.tagName) || !shown(e)) continue;
    if (/\bundefined\b|\bNaN\b|\[object|\bnull\b|&amp;|&#\d|Invalid Date|\$\{/.test(s)) say("STRAY", e, s.slice(0, 60));
    if (clipped(e)) continue; const cs = getComputedStyle(e);
    const key = "c" + e.className + e.tagName; if (seen.has(key)) continue;
    if (!e.namespaceURI.includes("svg")) {
      if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && /(hidden|clip)/.test(cs.overflowX) && cs.textOverflow !== "ellipsis") { seen.add(key); say("CUT-TEXT", e, `${e.scrollWidth}>${e.clientWidth}`); }
      const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if ((r.right > W + 2 || r.left < -2) && r.top < H && r.bottom > 0 && cs.overflowX === "visible") { seen.add(key); say("TEXT-OFF-EDGE", e, `${r.left | 0}–${r.right | 0}`); }
      if (parseFloat(cs.fontSize) < 11) { seen.add(key); say("TINY-TEXT", e, cs.fontSize); }
    }
  }
  return { screen: label, problems: out.slice(0, 12), more: Math.max(0, out.length - 12) };
};

// every full screen in turn: await auditAll()
window.AUDIT_SCREENS = ["#/n/krishna", "#/n/brahma", "#/n/ganga", "#/n/rohini", "#/n/bhagavad-gita", "#/n/vaikuntha", "#/chronicle", "#/life/rama", "#/age/dvapara", "#/learn", "#/epic", "#/epic/ramayana", "#/epic/ramayana/bridge", "#/epic/mahabharata/births", "#/epic/mahabharata/day17", "#/epic/mahabharata/heaven", "#/epic/devi", "#/epic/devi/ocean", "#/epic/devi/gifts", "#/epic/devi/mothers", "#/epic/devi/bank", "#/epic/krishna", "#/epic/krishna/river", "#/epic/krishna/govardhana", "#/epic/krishna/eclipse", "#/learn/devas", "#/gallery", "#/sky", "#/worlds", "#/stars", "#/year", "#/year/holi", "#/year/today", "#/year/me", "#/year/mansions", "#/atlas", "#/atlas/kashi", "#/ask/Who is Karna?", "#/c/rama,sita,hanuman"];
window.auditAll = async function (screens = AUDIT_SCREENS, wait = 1500) {
  if (!document.getElementById("audit-still")) { const st = document.createElement("style"); st.id = "audit-still"; st.textContent = "*,*::before,*::after{transition:none!important;animation:none!important}"; document.head.append(st); } // fades off, so a screen that has closed is gone
  dispatchEvent(new Event("resize")); const errs = [], on = (e) => errs.push(String(e.message || e.reason)); addEventListener("error", on); addEventListener("unhandledrejection", on);
  const out = []; for (const s of screens) { location.hash = s; await new Promise((r) => setTimeout(r, wait)); const a = auditScreen(s); if (a.problems.length) out.push(a); }
  removeEventListener("error", on); removeEventListener("unhandledrejection", on); location.hash = ""; return { clean: screens.length - out.length, out, errs };
};

// a careless visitor: random clicks and keys for so many seconds; reports every error with the steps before it. Saved data is put back after.
window.monkey = async function (seconds = 50, seed = 7) {
  const keep = JSON.stringify({ ...localStorage }), errs = [], steps = []; let x = seed; const rnd = () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const on = (e) => errs.push({ error: String(e.message || e.reason?.stack || e.reason).slice(0, 300), at: (e.filename || "").split("/").pop() + ":" + (e.lineno || ""), after: steps.slice(-4) }); addEventListener("error", on); addEventListener("unhandledrejection", on);
  const ce = console.error; console.error = (...a) => { errs.push({ console: a.map(String).join(" ").slice(0, 300), after: steps.slice(-4) }); };
  const skip = /download|save image|image|calendar|where i am|📍|mic|aloud|share|send|copy|print|reset|clear|forget|साझा|सहेज|भेज|कॉपी|हटा|कैलेंडर/i, keys = ["Escape", "ArrowRight", "ArrowLeft", "ArrowDown", "+", "-", "g", "r", "z", "t", "n", "u", "[", "]", "Enter", " ", "l", "y", "b", "k", "w", "a", "v", "j", "q", "c", "?"], end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    if (rnd() < 0.72) { const all = [...document.querySelectorAll("button,[role=button],g[tabindex]")].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false; const t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); return t && (t === e || e.contains(t)); }); const e = all[(rnd() * all.length) | 0]; if (e) { const n = (e.className?.baseVal ?? e.className) + " “" + (e.getAttribute("aria-label") || e.textContent).trim().slice(0, 30) + "”"; if (!skip.test(n + (e.title || ""))) { steps.push(n); e.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window })); } } }
    else { const k = keys[(rnd() * keys.length) | 0], t = document.activeElement || document.body; if (!/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || k === "Escape") { steps.push("key " + k); t.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); t.dispatchEvent(new KeyboardEvent("keyup", { key: k, bubbles: true })); } }
    await new Promise((r) => setTimeout(r, 90));
  }
  removeEventListener("error", on); removeEventListener("unhandledrejection", on); console.error = ce; localStorage.clear(); for (const [k, v] of Object.entries(JSON.parse(keep))) localStorage.setItem(k, v);
  const seen = new Set(); return { steps: steps.length, errors: errs.filter((e) => { const k = e.error || e.console; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 12), hash: location.hash, after: auditScreen("after").problems };
};
