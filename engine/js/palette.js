// =====================================================================================
// Go anywhere — the command palette (Ctrl/⌘ + K). One box that reaches every view, tool,
// being and festival: type a few letters, Enter. It reads the live toolbar, so anything new
// added there turns up here by itself.
// =====================================================================================
import { setThumb } from "./thumb.js";
import { foldText } from "./data.js";
import { soundOut } from "./hinglish.js";
import { devaName, dateLoc } from "./translit.js";
const said = new Map(), hindiName = (n) => { let v = said.get(n.id); if (v == null) said.set(n.id, (v = fold(devaName(n)))); return v; }; // राम, Ram
const fold = (s) => (/[\u0900-\u097F]/.test(s || "") ? soundOut(s) : s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[ṁṃ]/g, "m").toLowerCase();
function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

// how well `q` matches `text`: word-start beats substring beats loose subsequence
function score(q, text) {
  const t = fold(text); if (!q || !t) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 80 - Math.min(20, t.length / 6);
  const i = t.indexOf(q);
  if (i > 0 && /[\s\-·(]/.test(t[i - 1])) return 65;
  if (i > 0) return 45;
  if (q.length < 3) return 0;
  let k = 0; for (const c of t) if (c === q[k]) k++;
  return k === q.length ? 20 : 0;
}

// views and toggles that carry no tooltip of their own
const DESCRIBE = {
  cosmos: "The whole cosmos — galaxies of beings",
  network: "Every thread at once — the web of relations",
  "by age": "Arrange every being by its yuga",
  "3d": "Fly through the cosmos in three dimensions",
  yugas: "Show only the four ages", lokas: "Show only the worlds", "sacred places": "Show only the holy places", "nine grahas": "Show only the planets",
};

import { svg } from "./icons.js";
export function initPalette({ graph, navigate, year, find = () => [], recent = () => [], extras = [] }) {
  let root, input, list, items = [], sel = 0, lastFocus = null;

  function harvest() {
    const acts = [];
    const seen = new Set();
    for (const b of document.querySelectorAll(".utility button.tool, .topbar button, .viewtabs button, .view-tabs button, .filters button")) {
      if (b.offsetParent === null && !b.closest(".utility, .filters")) continue;
      const label = (b.querySelector(".tool-label")?.textContent || b.textContent || "").replace(/^[^\p{L}]+/u, "").replace(/\d[\d,]*/g, "").trim();
      if (b.classList.contains("tool-more")) continue;
      if (!label || label.length < 2 || label.length > 30 || seen.has(label.toLowerCase())) continue;
      seen.add(label.toLowerCase());
      const lead = ((b.textContent || "").trim().match(/^[^\p{L}\p{N}\s]+/u) || [""])[0].slice(0, 2);
      const ico = b.querySelector(".tool-ico")?.textContent || (b.classList.contains("pil-pill") ? "☸" : "") || lead || (b.classList.contains("filter") ? "◌" : "◆");
      const tip = b.dataset.tip || b.title || b.getAttribute("aria-label") || DESCRIBE[label.toLowerCase()] || "";
      const key = (tip.match(/\(([A-Z?])\)\s*$/) || [])[1] || "";
      const rank = b.closest(".utility") ? 0 : b.classList.contains("filter") ? 3 : 2;
      acts.push({ kind: "act", rank, ico, draw: b.dataset.ico, label: b.classList.contains("filter") ? `Filter · ${label}` : label, sub: tip.replace(/\s*\([A-Z?]\)\s*$/, ""), key, run: () => b.click() });
    }
    return acts.concat(extras.map((x) => ({ kind: "act", rank: 1, ...x }))).sort((p, q) => p.rank - q.rank);
  }

  function build() {
    root = h("div", "pal"); root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Go anywhere");
    const box = h("div", "pal-box");
    const top = h("div", "pal-top");
    input = h("input", "pal-in"); input.type = "text"; input.placeholder = "Go anywhere — a being, a view, a festival…";
    input.setAttribute("aria-label", "Go anywhere"); input.setAttribute("autocomplete", "off"); input.spellcheck = false;
    top.append(h("span", "pal-ico", "⌘"), input, h("kbd", "pal-esc", "Esc"));
    list = h("div", "pal-list"); list.setAttribute("role", "listbox");
    const foot = h("div", "pal-foot"); foot.innerHTML = "<span><kbd>↑</kbd><kbd>↓</kbd> choose</span><span><kbd>Enter</kbd> go</span><span><kbd>Ctrl</kbd><kbd>K</kbd> anytime</span>";
    box.append(top, list, foot); root.appendChild(box);
    root.addEventListener("pointerdown", (e) => { if (e.target === root) close(); });
    input.addEventListener("input", render);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(e.key === "ArrowDown" ? 1 : -1); }
      else if (e.key === "Enter") { e.preventDefault(); go(items[sel]); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    });
    document.body.appendChild(root);
  }

  function results(q) {
    const acts = harvest();
    const out = [];
    if (!q) {
      const nf = year?.ready ? year.events().slice(0, 3) : [];
      const menu = root?.classList.contains("menu");
      const back = recent().map((id) => graph.get(id)).filter(Boolean).slice(0, menu ? 3 : 4);
      out.push(...back.map((n) => ({ ...beingItem(n), group: "Pick up where you left off" })));
      out.push(...acts.slice(0, menu ? 40 : 12).map((a) => ({ ...a, group: "Go to" })));
      out.push(...nf.map((e) => festItem(e, "Coming up")));
      return out;
    }
    const fq = fold(q);
    let A = acts.map((a) => ({ a, s: Math.max(score(fq, a.label), score(fq, a.sub) * 0.6) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).slice(0, 5);
    if ((A[0]?.s || 0) >= 45) A = A.filter((x) => x.s >= 25); // a clear hit: drop the letters-in-order noise
    const B = [];
    for (const n of graph.all()) {
      let s = Math.max(score(fq, n.name), score(fq, hindiName(n)) * 0.98);
      for (const al of n.aliases || []) s = Math.max(s, score(fq, al) * 0.92);
      for (const ep of n.epithets || []) s = Math.max(s, score(fq, ep) * 0.6);
      if (s > 0) B.push({ n, s: s + (n.media?.image && !n.media.related ? 2 : 0) + Math.min(6, (graph.degree?.(n.id) || 0) / 4) });
    }
    B.sort((x, y) => y.s - x.s);
    // loose (letters-in-order) matches only when nothing better turned up
    const strong = (arr) => (arr[0]?.s || 0) >= 45 ? arr.filter((x) => x.s >= 40) : arr;
    const F = year?.ready ? year.events().filter((e, i, arr) => arr.findIndex((o) => o.fest.id === e.fest.id) === i)
      .map((e) => ({ e, s: Math.max(score(fq, e.fest.name), score(foldText(q), foldText(graph.fest(e.fest, "name"))), ...[e.fest.name, ...(e.fest.aka || [])].map((x) => score(foldText(q), foldText(x))), ...(e.fest.aka || []).map((x) => score(fq, x))) })).filter((x) => x.s >= 40).sort((x, y) => y.s - x.s).slice(0, 4) : [];
    const E = find((text) => score(fq, text)).filter((x) => x.s >= 40).sort((x, y) => y.s - x.s).slice(0, 5);
    // the strongest group leads
    const groups = [
      { s: A[0]?.s || 0, rows: A.map((x) => ({ ...x.a, group: "Go to" })) },
      { s: B[0]?.s || 0, rows: strong(B).slice(0, 8).map((x) => beingItem(x.n)) },
      { s: F[0]?.s || 0, rows: F.map((x) => festItem(x.e, "Festivals")) },
      { s: (E[0]?.s || 0) - 1, rows: E.map((x) => ({ kind: "scene", group: "Scenes from the great stories", draw: "epic", ...x })) },
    ].sort((x, y) => y.s - x.s);
    for (const g of groups) out.push(...g.rows);
    return out;
  }
  function beingItem(n) {
    const pic = n.media?.image || null;
    const sub = [n.type, graph.epi(n)[0]].filter(Boolean).join(" · ");
    return { kind: "being", group: "Beings", label: n.name, sub, pic, run: () => navigate(n.id) };
  }
  function festItem(e, group) {
    const d = Math.round((new Date(e.date).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
    return { kind: "fest", group, ico: "🪔", label: e.fest.name, sub: `${e.date.toLocaleDateString(dateLoc(), { weekday: "short", day: "numeric", month: "short" })} · ${d === 0 ? "today" : d === 1 ? "tomorrow" : "in " + d + " days"}`, run: () => year.open(e.fest.id) };
  }

  function render() {
    items = results(input.value.trim());
    sel = 0; list.innerHTML = "";
    let g = null;
    items.forEach((it, i) => {
      if (it.group !== g) { g = it.group; list.appendChild(h("div", "pal-g", g)); }
      const r = h("button", "pal-row"); r.setAttribute("role", "option"); r.tabIndex = -1;
      const ic = h("span", "pal-ri");
      if (it.pic) { const im = h("img"); im.alt = ""; im.loading = "lazy"; setThumb(im, it.pic); ic.appendChild(im); } else if (it.draw) ic.innerHTML = svg(it.draw); else ic.textContent = it.ico || "◆";
      const tx = h("span", "pal-rt"); tx.append(h("b", null, it.label)); if (it.sub) tx.append(h("i", null, it.sub));
      r.append(ic, tx);
      if (it.key) r.appendChild(h("kbd", "pal-rk", it.key));
      r.addEventListener("pointermove", () => { if (sel !== i) { sel = i; mark(); } });
      r.addEventListener("click", () => go(it));
      list.appendChild(r);
    });
    if (!items.length) list.appendChild(h("div", "pal-none", "Nothing by that name — try another spelling, or press Enter to ask the cosmos."));
    mark();
  }
  function mark() {
    const rows = list.querySelectorAll(".pal-row");
    rows.forEach((r, i) => { r.classList.toggle("on", i === sel); r.setAttribute("aria-selected", i === sel ? "true" : "false"); });
    rows[sel]?.scrollIntoView({ block: "nearest" });
  }
  function move(d) { if (!items.length) return; sel = (sel + d + items.length) % items.length; mark(); }
  function go(it) {
    if (!it) { // nothing matched: hand the words to Ask the Cosmos
      const q = input.value.trim(); const ask = document.querySelector("#ask input, #ask textarea");
      close(); if (q && ask) { ask.focus(); ask.value = q; ask.dispatchEvent(new Event("input", { bubbles: true })); }
      return;
    }
    close(); setTimeout(() => it.run(), 30);
  }

  // opts.focus === false opens it as a menu (phones: no keyboard springing up until you tap the box)
  function open(opts = {}) {
    if (!root) build();
    lastFocus = document.activeElement;
    input.value = "";
    root.classList.add("open");
    root.classList.toggle("menu", opts.focus === false);
    render();
    if (opts.focus !== false) requestAnimationFrame(() => input.focus());
  }
  function close() {
    if (!root?.classList.contains("open")) return;
    root.classList.remove("open"); input.blur();
    if (lastFocus && lastFocus !== document.body && lastFocus.isConnected) lastFocus.focus?.();
  }
  const isOpen = () => !!root?.classList.contains("open");

  window.addEventListener("keydown", (e) => {
    if (isOpen() && document.activeElement !== input) { // menu mode: keys still steer it
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); move(e.key === "ArrowDown" ? 1 : -1); return; }
      if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); go(items[sel]); return; }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { input.focus(); return; } // typing goes to the box
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "k" || e.key === "K")) {
      e.preventDefault(); e.stopPropagation();
      isOpen() ? close() : open();
    }
  }, true);
  return { open, close, isOpen };
}
