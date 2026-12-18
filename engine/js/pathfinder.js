// pathfinder.js — "Trace the thread": pick any two beings and see the shortest chain of
// relationships that connects them, step by step, then fly the camera along it. Runs an
// undirected BFS over the authored graph — no invented links, every step is a real edge.

import { FORWARD_LABEL, INVERSE_LABEL } from "./data.js";
import { devaName } from "./translit.js";
import { inHinglish } from "./script.js";

export class Pathfinder {
  constructor(graph, handlers = {}) {
    this.graph = graph;
    this.handlers = handlers; // { onNavigate, onTour, onLocate }
    this.from = null; this.to = null;
  }

  mountButton(container) {
    const b = document.createElement("button");
    b.className = "trace-btn";
    b.title = "Trace a thread between any two beings";
    b.innerHTML = `<span class="tb-ico">⟿</span><span class="tb-label">Trace</span>`;
    b.onclick = () => this.open();
    container.appendChild(b);
  }

  open() {
    let m = document.getElementById("trace-modal");
    if (!m) {
      m = document.createElement("div");
      m.id = "trace-modal"; m.className = "trace-modal";
      m.addEventListener("click", (e) => { if (e.target === m) m.classList.remove("open"); });
      document.body.appendChild(m);
    }
    m.innerHTML = ""; this.from = this.to = null; this.field = {}; // a fresh pair each time
    const card = pel("div", "trace-card");
    const top = pel("div", "trace-top");
    top.appendChild(pel("div", "trace-title", "Trace a thread"));
    const x = pel("button", "trace-x", "✕"); x.onclick = () => m.classList.remove("open");
    top.appendChild(x);
    card.appendChild(top);
    card.appendChild(pel("div", "trace-lead", "Choose two beings and see how the cosmos links them."));

    const fields = pel("div", "trace-fields");
    fields.appendChild(this._picker("from", "From — e.g. Śiva"));
    fields.appendChild(pel("span", "trace-arrow", "⟿"));
    fields.appendChild(this._picker("to", "To — e.g. the churning"));
    card.appendChild(fields);

    const go = pel("button", "trace-go", "Trace the thread");
    go.onclick = () => this._run();
    card.appendChild(go);

    this._result = pel("div", "trace-result");
    card.appendChild(this._result);

    m.appendChild(card);
    m.classList.add("open");
  }

  _picker(which, placeholder) {
    const wrap = pel("div", "trace-pick");
    const input = pel("input", "trace-input");
    input.placeholder = placeholder; input.autocomplete = "off";
    const drop = pel("div", "trace-drop"); this.field[which] = input; input.setAttribute("aria-label", placeholder);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); drop.classList.remove("open"); this._run(); } });
    input.addEventListener("input", () => {
      const q = input.value.trim();
      drop.innerHTML = "";
      this[which] = null;
      if (q.length < 2) { drop.classList.remove("open"); return; }
      const res = this.graph.search(q).slice(0, 6);
      for (const r of res) {
        const opt = pel("button", "trace-opt", r.node.name);
        opt.onclick = () => { this[which] = r.node.id; input.value = this.graph.hindi ? inHinglish(devaName(r.node)) : r.node.name; drop.classList.remove("open"); };
        drop.appendChild(opt);
      }
      drop.classList.toggle("open", !!res.length);
    });
    input.addEventListener("blur", () => setTimeout(() => drop.classList.remove("open"), 160));
    wrap.appendChild(input); wrap.appendChild(drop);
    return wrap;
  }

  _run() {
    this._result.innerHTML = "";
    for (const w of ["from", "to"]) if (!this[w]) { // a name typed but not chosen from the list: the best match stands for it
      const q = this.field[w]?.value.trim(), n = q && q.length > 1 ? this.graph.search(q)[0]?.node : null;
      if (n) { this[w] = n.id; this.field[w].value = this.graph.hindi ? inHinglish(devaName(n)) : n.name; }
    }
    if (!this.from || !this.to) { this._result.appendChild(pel("div", "trace-msg", "Pick a being for both ends from the suggestions.")); return; }
    if (this.from === this.to) { this._result.appendChild(pel("div", "trace-msg", "Those are the same being — pick two different ones.")); return; }
    const chain = this._bfs(this.from, this.to);
    if (!chain) {
      this._result.appendChild(pel("div", "trace-msg", "No thread links them in the current graph. Open either to explore outward."));
      return;
    }
    const head = pel("div", "trace-head", `${chain.length - 1} step${chain.length - 1 > 1 ? "s" : ""} along the thread`);
    this._result.appendChild(head);
    for (let i = 0; i < chain.length; i++) {
      const n = this.graph.get(chain[i]);
      const row = pel("div", "trace-step");
      if (i > 0) {
        const u = chain[i - 1], v = chain[i];
        const entry = (this.graph.adjacency.get(u) || []).find((e) => e.other === v);
        const edge = entry.edge;
        const phrase = edge.from === u ? FORWARD_LABEL[edge.relation] : INVERSE_LABEL[edge.relation];
        row.appendChild(pel("div", "trace-rel", "↓ " + (phrase || edge.relation)));
      }
      const b = pel("button", "trace-node", n.name);
      b.onclick = () => { document.getElementById("trace-modal").classList.remove("open"); this.handlers.onLocate ? this.handlers.onLocate(n.id) : this.handlers.onNavigate(n.id); };
      row.appendChild(b);
      this._result.appendChild(row);
    }
    const play = pel("button", "trace-play", "▶ Fly along the thread");
    play.onclick = () => { document.getElementById("trace-modal").classList.remove("open"); this.handlers.onTour(chain); };
    this._result.appendChild(play);
  }

  _bfs(a, b) {
    const prev = new Map([[a, null]]);
    const queue = [a];
    while (queue.length) {
      const u = queue.shift();
      if (u === b) break;
      for (const { other } of this.graph.adjacency.get(u) || []) {
        if (!prev.has(other)) { prev.set(other, u); queue.push(other); }
      }
    }
    if (!prev.has(b)) return null;
    const chain = [];
    for (let x = b; x != null; x = prev.get(x)) chain.unshift(x);
    return chain;
  }
}

function pel(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
