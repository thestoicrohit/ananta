// Compare — two beings side by side: who they are, the shortest chain of cited threads between
// them, the beings they share, and the moments in the texts where they actually met.
import { shareModal } from "./welcome.js";
import { devaName } from "./translit.js";
import { inHinglish } from "./script.js";

function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export class Compare {
  constructor(graph, engine, ui, { onOpen, onMoment, closeModal } = {}) {
    this.graph = graph; this.engine = engine; this.ui = ui;
    this.onOpen = onOpen; this.onMoment = onMoment; this.closeModal = closeModal;
  }

  open(a, b) {
    this.a = a || this.engine.selected || null;
    this.b = b || null;
    const m = this.m = shareModal("Compare two beings");
    m.querySelector(".share-card").classList.add("cmp-card");
    this.body = m.querySelector(".share-body");
    this._render();
  }

  _picker(which) {
    const id = this[which];
    const n = id && this.graph.get(id);
    const wrap = h("div", "cmp-pick");
    const inp = h("input", "cmp-input");
    inp.placeholder = which === "a" ? "First being…" : "Compare with…";
    inp.value = n ? (this.graph.hindi ? inHinglish(devaName(n)) : n.name) : "";
    inp.setAttribute("aria-label", inp.placeholder);
    const list = h("div", "cmp-results");
    inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); list.querySelector("button")?.click(); } };
    inp.oninput = () => {
      list.innerHTML = "";
      const q = inp.value.trim(); if (!q) return;
      for (const r of this.graph.search(q).slice(0, 6)) {
        const node = this.graph.get(r.id); if (!node) continue;
        const b = h("button", "cmp-opt", node.name);
        b.appendChild(h("span", null, " " + (node.type || "")));
        b.onclick = () => { this[which] = node.id; this._render(); };
        list.appendChild(b);
      }
    };
    inp.onfocus = () => inp.select();
    wrap.append(inp, list);
    return wrap;
  }

  _side(id) {
    const n = this.graph.get(id);
    const col = h("div", "cmp-side");
    const pic = h("div", "cmp-pic");
    if (n.media?.image) { const im = document.createElement("img"); im.src = "../" + n.media.image; im.alt = ""; pic.appendChild(im); }
    else pic.innerHTML = this.ui._emblem(n).innerHTML;
    col.appendChild(pic);
    const nm = h("button", "cmp-name", n.name); nm.onclick = () => this._go(id);
    col.appendChild(nm);
    const u = this.ui.universeFn && this.ui.universeFn(id);
    const facts = [
      ["Kind", n.type],
      ["Galaxy", u?.label],
      ["Age", n.yuga && this.graph.get(n.yuga)?.name],
      ["Threads", String(new Set(this.graph.neighbors(id).map((x) => x.node.id)).size)],
      ["Moments", this.graph.lives ? String(this.graph.lives.of(id).length) : null],
    ];
    const dl = h("div", "cmp-facts");
    for (const [k, v] of facts) if (v) { dl.append(h("span", "cmp-k", k), h("span", "cmp-v", v)); }
    col.appendChild(dl);
    if (n.description) col.appendChild(h("p", "cmp-desc", this.graph.about(n).split(/(?<=[.!?।])\s+/)[0]));
    return col;
  }

  _path(a, b) {
    const prev = new Map([[a, null]]); const q = [a];
    while (q.length) {
      const u = q.shift(); if (u === b) break;
      for (const { other } of this.graph.adjacency.get(u) || []) if (!prev.has(other)) { prev.set(other, u); q.push(other); }
    }
    if (!prev.has(b)) return null;
    const chain = []; for (let x = b; x != null; x = prev.get(x)) chain.unshift(x);
    return chain;
  }

  _render() {
    const body = this.body; body.innerHTML = "";
    const pick = h("div", "cmp-pickers");
    pick.append(this._picker("a"), h("span", "cmp-vs", "⇄"), this._picker("b"));
    body.appendChild(pick);
    if (!this.a || !this.b || this.a === this.b) {
      body.appendChild(h("p", "saved-sub", this.a ? "Choose a second being to compare with." : "Choose two beings."));
      return;
    }
    const a = this.a, b = this.b;
    const sides = h("div", "cmp-sides");
    sides.append(this._side(a), this._side(b));
    body.appendChild(sides);

    // the chain of threads between them
    const chain = this._path(a, b);
    const sec = h("div", "cmp-sec");
    sec.appendChild(h("h3", "cmp-h", chain ? `How they are linked · ${chain.length - 1} step${chain.length === 2 ? "" : "s"}` : "How they are linked"));
    if (chain) {
      const row = h("div", "cmp-chain");
      chain.forEach((id, i) => {
        if (i) {
          const rel = this.graph.neighbors(chain[i - 1]).find((x) => x.node.id === id)?.label || "→";
          row.appendChild(h("span", "cmp-rel", rel));
        }
        const c = h("button", "chip", this.graph.get(id).name); c.onclick = () => this._go(id);
        row.appendChild(c);
      });
      sec.appendChild(row);
      const show = h("button", "ll-act", "◎ Show the chain on the map");
      show.onclick = () => { this.closeModal && this.closeModal(); this.engine.setEventLight(chain, a, "chain"); this.engine.frame(chain); };
      sec.appendChild(show);
    } else sec.appendChild(h("p", "saved-sub", "No chain of cited threads joins them yet."));
    body.appendChild(sec);

    // moments they shared
    if (this.graph.lives) {
      const met = this.graph.lives.of(a).filter((ev) => ev.who.includes(b));
      const s2 = h("div", "cmp-sec");
      s2.appendChild(h("h3", "cmp-h", met.length ? `Where they met · ${met.length}` : "Where they met"));
      if (met.length) {
        for (const ev of met) {
          const r = h("button", "cmp-moment");
          r.append(h("b", null, ev.title), h("span", null, " · " + (this.graph.lives.eras.find((e) => e.id === ev.era)?.name || "")));
          r.onclick = () => { this.closeModal && this.closeModal(); this.onMoment && this.onMoment(a, ev.id); };
          s2.appendChild(r);
        }
      } else s2.appendChild(h("p", "saved-sub", "The texts in this map don't place them in the same moment."));
      body.appendChild(s2);
    }

    // shared threads
    const na = new Map(this.graph.neighbors(a).map((x) => [x.node.id, x]));
    const nb = new Map(this.graph.neighbors(b).map((x) => [x.node.id, x]));
    const both = [...na.keys()].filter((k) => nb.has(k) && k !== a && k !== b);
    const s3 = h("div", "cmp-sec");
    s3.appendChild(h("h3", "cmp-h", `In common · ${both.length}`));
    if (both.length) {
      const row = h("div", "cmp-common");
      for (const id of both.slice(0, 24)) { const c = h("button", "chip", this.graph.get(id).name); c.onclick = () => this._go(id); row.appendChild(c); }
      s3.appendChild(row);
    } else s3.appendChild(h("p", "saved-sub", "No directly shared threads."));
    s3.appendChild(h("p", "saved-sub", `Only ${this.graph.get(a).name}: ${[...na.keys()].filter((k) => !nb.has(k)).length} threads · only ${this.graph.get(b).name}: ${[...nb.keys()].filter((k) => !na.has(k)).length}`));
    body.appendChild(s3);
  }

  _go(id) { this.closeModal && this.closeModal(); this.onOpen && this.onOpen(id); }
}
