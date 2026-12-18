// =====================================================================================
// The Pilgrim's Path — why one more step, and why come back tomorrow.
//
// Built on the motivators that make exploring a joy, used honestly:
//   · progress you can see (puṇya → nine ranks, a ring that fills toward the next one)
//   · surprise (every being is a star of some brightness; obscure ones are worth more,
//     and you never know what the next reveal will be — but it is fixed, not a dice roll)
//   · curiosity (a daily riddle: a hidden being, clues unlocked one by one)
//   · completion (collections you are close to finishing, with clues to the missing)
//   · small daily goals (today's three) and a reason to return (a gentle streak)
// And deliberately NOT: no loss-aversion (a missed day never wipes the streak — rest days
// are earned), no fake timers, no nagging, no notifications, nothing that blocks leaving.
// Everything is local (localStorage); nothing leaves the browser.
// =====================================================================================

const KEY = "ananta.pilgrim";

export const RANKS = [
  { at: 0, name: "Jijñāsu", en: "the seeker — one who longs to know" },
  { at: 120, name: "Yātrī", en: "the pilgrim — one who has set out" },
  { at: 350, name: "Śraddhālu", en: "the faithful — one who trusts the road" },
  { at: 800, name: "Sādhaka", en: "the practitioner — one who walks it daily" },
  { at: 1600, name: "Jñānī", en: "the knower — one who has seen much" },
  { at: 3000, name: "Muni", en: "the silent sage" },
  { at: 5500, name: "Ṛṣi", en: "the seer — one who sees the hymns" },
  { at: 9000, name: "Maharṣi", en: "the great seer" },
  { at: 14000, name: "Brahmarṣi", en: "seer of Brahman — Vasiṣṭha's rank, the one Viśvāmitra strove for" },
];
export const STARS = [
  { key: "bright", name: "Bright star", pts: 10, glyph: "✦" },
  { key: "star", name: "Star", pts: 15, glyph: "✧" },
  { key: "faint", name: "Faint star", pts: 25, glyph: "✶" },
  { key: "hidden", name: "Hidden star", pts: 40, glyph: "✷" },
  { key: "lost", name: "Lost star", pts: 70, glyph: "✺" },
];
const TRAD = { vaishnava: "Vaiṣṇava", shaiva: "Śaiva", shakta: "Śākta", advaita: "Advaita" };
const TYPE = { deity: "deity", avatar: "avatāra", character: "being of the epics", figure: "teacher or saint", text: "text", story: "story", place: "place", loka: "world", yuga: "age" };
const PERSON = new Set(["deity", "avatar", "character", "figure"]);

function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function hash(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return Math.abs(x); }
function dayKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function addDays(k, n) { const [y, m, d] = k.split("-").map(Number); return dayKey(new Date(y, m - 1, d + n)); }
function daysBetween(a, b) { const p = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getTime(); }; return Math.round((p(b) - p(a)) / 86400000); }

export class Pilgrim {
  constructor(graph, journey, { onNavigate, soundOn, lives } = {}) {
    this.graph = graph; this.journey = journey; this.onNavigate = onNavigate; this.soundOn = soundOn;
    this.state = this._load();
    this._stars();
    this._riddlePool = graph.all().filter((n) => PERSON.has(n.type) && (n.epithets || []).length && graph.neighbors(n.id).length >= 2)
      .sort((a, b) => a.id.localeCompare(b.id));
    this.today = dayKey();
    this._quests = this._makeQuests(this.today);
  }

  // ---------- persistence ----------
  _load() {
    const empty = { punya: 0, rank: 0, log: [], days: {}, streak: { cur: 0, best: 0, last: null, rests: 0 }, riddle: null, finds: [], chron: {}, quizToday: 0 };
    try { return Object.assign(empty, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { return empty; }
  }
  _save() { try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch {} }
  _day() {
    const k = dayKey();
    if (k !== this.today) { this.today = k; this._quests = this._makeQuests(k); }
    const d = this.state.days[k] || (this.state.days[k] = { done: {}, prog: {}, keys: {}, full: false, asks: 0 });
    // keep the store small: only the last 40 days
    const ks = Object.keys(this.state.days).sort();
    while (ks.length > 40) delete this.state.days[ks.shift()];
    return d;
  }

  // ---------- star brightness: how hidden a being is in the web ----------
  _stars() {
    const lives = this.graph.lives;
    const evCount = new Map();
    for (const ev of lives?.events || []) for (const w of ev.who) evCount.set(w, (evCount.get(w) || 0) + 1);
    const scored = this.graph.all().map((n) => ({ id: n.id, s: this.graph.neighbors(n.id).length + 2 * (evCount.get(n.id) || 0) + (n.media?.image ? 2 : 0) }));
    scored.sort((a, b) => b.s - a.s);
    const N = scored.length, cut = [0.3, 0.6, 0.82, 0.95];          // 30% bright · 30% star · 22% faint · 13% hidden · 5% lost
    this.star = new Map();
    scored.forEach((x, i) => { const q = i / N; this.star.set(x.id, STARS[q < cut[0] ? 0 : q < cut[1] ? 1 : q < cut[2] ? 2 : q < cut[3] ? 3 : 4]); });
  }
  starOf(id) { return this.star.get(id) || STARS[0]; }

  // ---------- ranks ----------
  rankIx(p = this.state.punya) { let i = 0; while (i + 1 < RANKS.length && p >= RANKS[i + 1].at) i++; return i; }
  progress() {
    const i = this.rankIx(), cur = RANKS[i], next = RANKS[i + 1];
    if (!next) return { i, cur, next: null, frac: 1, need: 0 };
    return { i, cur, next, frac: (this.state.punya - cur.at) / (next.at - cur.at), need: next.at - this.state.punya };
  }
  gain(pts, why) {
    if (!pts) return;
    const before = this.rankIx();
    this.state.punya += pts;
    this.state.log.unshift({ t: Date.now(), pts, why }); this.state.log.length = Math.min(this.state.log.length, 30);
    this._activeToday();
    this._save();
    this._pop(`+${pts}`, why);
    this._refresh();
    const after = this.rankIx();
    if (after > before) { this.state.rank = after; this._save(); setTimeout(() => this._ceremony(RANKS[after], after), 700); }
  }

  // ---------- the streak, kindly ----------
  _activeToday() {
    const k = dayKey(), st = this.state.streak;
    if (st.last === k) return;
    if (!st.last) st.cur = 1;
    else {
      const gap = daysBetween(st.last, k);
      if (gap === 1) st.cur++;
      else if (gap > 1 && st.rests >= gap - 1) { st.rests -= gap - 1; st.cur++; }   // rest days cover the gap
      else st.cur = 1;                                                              // a fresh start, never a scolding
    }
    if (st.cur > 0 && st.cur % 7 === 0) st.rests = Math.min(3, st.rests + 1);      // a rest day earned every week
    st.best = Math.max(st.best, st.cur);
    st.last = k;
  }

  // ---------- today's three ----------
  _makeQuests(k) {
    const r = (salt, n) => hash(k + salt) % n;
    const cols = this.journey?.collections || [];
    const eras = this.graph.lives?.eras || [];
    const tr = Object.keys(TRAD);
    const A = [
      { id: "disc3", text: "Reveal 3 beings you have never met", need: 3, on: "discover" },
      (() => { const t = tr[r("t", tr.length)]; return { id: "trad:" + t, text: `Open a being of the ${TRAD[t]} tradition`, need: 1, on: "open", test: (n) => (n.tradition || []).includes(t) }; })(),
      { id: "story", text: "Open a story and read how it is told", need: 1, on: "open", test: (n) => n.type === "story" },
      ...(cols.length ? [(() => { const c = cols[r("c", cols.length)]; return { id: "col:" + c.key, text: `Find one of ${c.name}`, need: 1, on: "open", test: (n) => c.members.includes(n.id) }; })()] : []),
    ];
    const B = [
      { id: "verse", text: "Read a verse in the scripture reader", need: 1, on: "verse" },
      { id: "ask", text: "Ask the cosmos a question", need: 1, on: "ask" },
      { id: "quiz", text: "Name 2 beings in the Darśana quiz", need: 2, on: "quiz" },
      { id: "life", text: "Walk through a being's timeline", need: 1, on: "timeline" },
    ];
    const C = [
      { id: "atlas", text: "Follow a life across the Sacred Atlas", need: 1, on: "atlas" },
      { id: "places2", text: "Visit 2 sacred places on the Atlas", need: 2, on: "place" },
      ...(eras.length ? [(() => { const e = eras[r("e", eras.length)]; return { id: "chron:" + e.id, text: `Read the Chronicle into “${e.name}”`, need: 1, on: "chronicle", test: (x) => x === e.id }; })()] : []),
      { id: "riddle", text: "Solve the riddle of the day", need: 1, on: "riddle" },
    ];
    return [A[r("a", A.length)], B[r("b", B.length)], C[r("cc", C.length)]].map((q) => ({ ...q, pts: 30 }));
  }
  quests() { this._day(); return this._quests; }

  // ---------- the riddle ----------
  riddleFor(k) {
    const pool = this._riddlePool; if (!pool.length) return null;
    return pool[hash("riddle" + k) % pool.length];
  }
  riddle() {
    const k = dayKey();
    if (!this.state.riddle || this.state.riddle.day !== k) {
      const n = this.riddleFor(k); if (!n) return null;
      this.state.riddle = { day: k, id: n.id, clues: 1, solved: false }; this._save();
    }
    return this.state.riddle;
  }
  clues(id) {
    const n = this.graph.get(id);
    const trad = (n.tradition || []).map((t) => TRAD[t]).filter(Boolean)[0];
    const out = [`A ${TYPE[n.type] || n.type}${trad ? ` of the ${trad} tradition` : ""}${n.type === "deity" || n.type === "avatar" ? "" : ""}.`];
    const ep = (n.epithets || []).find((e) => !e.toLowerCase().includes(n.name.toLowerCase().split(" ")[0])) || n.epithets?.[0];
    if (ep) out.push(`Called “${ep}”.`);
    const nb = this.graph.neighbors(id).filter((x) => PERSON.has(x.node.type) || x.node.type === "text" || x.node.type === "place")
      .sort((a, b) => this.graph.neighbors(b.node.id).length - this.graph.neighbors(a.node.id).length)[0];
    if (nb) out.push(`Look near ${nb.node.name} — ${nb.label}.`);
    return out;
  }
  moreClue() {
    const r = this.riddle(); if (!r || r.solved) return;
    r.clues = Math.min(3, r.clues + 1); this._save(); this._refresh();
  }

  // ---------- events from the rest of the app ----------
  track(type, payload) {
    const d = this._day();
    let fresh = false;
    const once = (k) => { if (d.keys[k]) return false; d.keys[k] = 1; fresh = true; return true; };
    if (type === "discover") {
      const st = this.starOf(payload), n = this.graph.get(payload);
      if (n) {
        this.gain(st.pts, `${st.name} · ${n.name}`);
        if (st.key === "hidden" || st.key === "lost") {
          this.state.finds.unshift({ id: payload, star: st.key, t: Date.now() }); this.state.finds.length = Math.min(this.state.finds.length, 12);
          this._shine(n, st);
        }
        this._checkCollections(payload);
      }
    } else if (type === "verse") { if (once("verse:" + payload)) this.gain(15, "A verse read"); }
    else if (type === "atlas") { if (once("atlas:" + payload)) this.gain(20, "A journey followed"); }
    else if (type === "timeline") { if (once("life:" + payload)) this.gain(5, "A life walked"); }
    else if (type === "chronicle") { const k = "c:" + payload.key; if (!this.state.chron[k]) { this.state.chron[k] = 1; this.gain(payload.era ? 6 : 3, "A chapter of the Chronicle"); } }
    else if (type === "ask") { if (d.asks < 10) { d.asks++; this.gain(3, "A question asked"); } }
    else if (type === "quiz") this.gain(5, "Named in the quiz");
    else if (type === "place") { if (!once("place:" + payload)) return; }
    else if (type === "open") {
      const r = this.state.riddle;
      if (r && r.day === dayKey() && !r.solved && r.id === payload) {
        r.solved = true; const pts = [0, 120, 90, 60][r.clues] || 60;
        this._save();
        this.gain(pts, "Riddle solved");
        setTimeout(() => this._solved(this.graph.get(payload), pts), 400);
        this.track("riddle");
      }
    }
    // quests
    for (const q of this._quests) {
      if (d.done[q.id] || q.on !== type) continue;
      if (q.test) {
        const arg = type === "open" ? this.graph.get(payload) : type === "chronicle" ? payload?.era : payload;
        if (!arg || !q.test(arg)) continue;
      }
      d.prog[q.id] = (d.prog[q.id] || 0) + 1;
      if (d.prog[q.id] >= q.need) {
        d.done[q.id] = Date.now();
        this.gain(q.pts, "Quest · " + q.text);
        this._chime(2);
        if (!d.full && this._quests.every((x) => d.done[x.id])) { d.full = true; setTimeout(() => { this.gain(60, "Pūrṇa — all three today"); this._fullDay(); }, 900); }
      } else fresh = true;
    }
    this._save();
    if (fresh) this._refresh();
  }

  _checkCollections(id) {
    for (const c of this.journey?.collections || []) {
      if (!c.members.includes(id)) continue;
      const k = "col:" + c.key;
      this.state.cols = this.state.cols || {};
      if (!this.state.cols[k] && c.members.every((m) => this.journey.isDiscovered(m))) { this.state.cols[k] = 1; this.gain(100, "Collection · " + c.name); }
    }
  }
  circuitDone(c) {
    this.state.cols = this.state.cols || {};
    const k = "circ:" + c.key;
    if (this.state.cols[k]) return;
    this.state.cols[k] = 1; this._save();
    this.gain(120, "Yātrā complete · " + c.name);
    const e = h("div", "pil-shine s-full");
    e.innerHTML = `<i>🛕</i><div><span>Yātrā complete</span><b>${c.name}</b><em>all ${c.ids.length} places received · +120 puṇya</em></div>`;
    this._queue(e, 4200, 5);
  }
  nearCollections(max = 3) {
    return (this.journey?.collections || []).map((c) => {
      const missing = c.members.filter((m) => !this.journey.isDiscovered(m));
      return { c, missing, have: c.members.length - missing.length };
    }).filter((x) => x.have > 0 && x.missing.length > 0).sort((a, b) => a.missing.length - b.missing.length || b.have - a.have).slice(0, max);
  }
  clueFor(id) {
    const n = this.graph.get(id);
    const known = this.graph.neighbors(id).find((x) => this.journey.isDiscovered(x.node.id));
    return { text: (n.epithets || [])[0] || TYPE[n.type] || "a being", near: known ? known.node : null, label: known?.label };
  }

  // ---------- the toolbar pill ----------
  mount(container) {
    const b = this.pill = h("button", "tool pil-pill");
    b.innerHTML = `<svg class="pil-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="pil-ring-bg"/><circle cx="18" cy="18" r="15" class="pil-ring-fg" pathLength="100"/></svg>
      <span class="pil-num"></span><span class="pil-diya">🪔<b></b></span><span class="tool-label">Path</span>`;
    b.dataset.tip = "The Pilgrim's Path — your puṇya, rank, today's three and the riddle of the day (P)";
    b.setAttribute("aria-label", "The Pilgrim's Path");
    b.onclick = () => this.open();
    container.prepend(b);
    this._refresh();
    addEventListener("keydown", (e) => {
      const tag = e.target?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key === "p" || e.key === "P") && !document.querySelector(".coach, .share-modal.open, .chron.open, .atlas.open")) { this.isOpen() ? this.close() : this.open(); }
      else if (e.key === "Escape" && this.isOpen()) { e.stopImmediatePropagation(); this.close(); }
    }, true);
  }
  _refresh() {
    if (this.pill) {
      const p = this.progress(), d = this.state.days[dayKey()];
      const doneN = this._quests.filter((q) => d?.done[q.id]).length;
      this.pill.querySelector(".pil-ring-fg").style.strokeDasharray = `${Math.max(2, p.frac * 100)} 100`;
      this.pill.querySelector(".pil-num").textContent = this.state.punya.toLocaleString();
      this.pill.querySelector(".pil-diya b").textContent = this.state.streak.cur || "";
      this.pill.classList.toggle("has-quests", doneN < 3);
      this.pill.dataset.tip = `${RANKS[p.i].name} · ${this.state.punya} puṇya${p.next ? ` · ${p.need} to ${p.next.name}` : ""} · today ${doneN}/3 (P)`;
    }
    if (this.isOpen()) this.render();
  }

  // ---------- the panel ----------
  isOpen() { return !!this.root?.classList.contains("open"); }
  open() {
    if (!this.root) {
      this.root = h("div", "pil");
      this.root.setAttribute("role", "dialog"); this.root.setAttribute("aria-label", "The Pilgrim's Path");
      this.root.addEventListener("click", (e) => { if (e.target === this.root) this.close(); });
      this.card = h("div", "pil-card");
      this.root.appendChild(this.card);
      document.body.appendChild(this.root);
    }
    this.riddle();
    this.render();
    this.root.classList.add("open");
  }
  close() { this.root?.classList.remove("open"); }

  render() {
    const c = this.card; c.replaceChildren();
    const p = this.progress(), st = this.state.streak, d = this._day();
    const head = h("div", "pil-head");
    const x = h("button", "pil-x", "✕"); x.setAttribute("aria-label", "Close"); x.onclick = () => this.close();
    head.append(h("div", "pil-kicker", "The Pilgrim's Path"), x);
    c.appendChild(head);

    // rank
    const rank = h("div", "pil-rank");
    const ring = h("div", "pil-bigring");
    ring.innerHTML = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="pil-ring-bg"/><circle cx="60" cy="60" r="52" class="pil-ring-fg" pathLength="100" style="stroke-dasharray:${Math.max(1, p.frac * 100)} 100"/></svg><div class="pil-bignum"><b>${this.state.punya.toLocaleString()}</b><span>puṇya</span></div>`;
    const info = h("div", "pil-rinfo");
    info.append(h("div", "pil-rname", p.cur.name), h("div", "pil-ren", p.cur.en));
    info.appendChild(h("div", "pil-next", p.next ? `${p.need} puṇya to ${p.next.name} — ${p.next.en.split(" — ")[0]}` : "The summit of the path."));
    const ladder = h("div", "pil-ladder");
    RANKS.forEach((r, i) => { const s = h("i", i <= p.i ? "on" : ""); s.title = r.name; ladder.appendChild(s); });
    info.appendChild(ladder);
    rank.append(ring, info);
    c.appendChild(rank);

    // streak
    const sk = h("div", "pil-streak");
    sk.innerHTML = `<span class="pil-flame">🪔</span><div><b>${st.cur || 0} day${st.cur === 1 ? "" : "s"} on the path</b><span>Best ${st.best || 0} · ${st.rests ? `${st.rests} rest day${st.rests === 1 ? "" : "s"} saved — each covers a missed day` : "every 7 days on the path earns a rest day that covers a missed one"}</span></div>`;
    c.appendChild(sk);

    // today's three
    c.appendChild(h("div", "pil-h", "Today's three"));
    const ql = h("div", "pil-quests");
    for (const q of this._quests) {
      const done = !!d.done[q.id], prog = Math.min(d.prog[q.id] || 0, q.need);
      const row = h("div", "pil-q" + (done ? " done" : ""));
      row.append(h("span", "pil-check", done ? "✓" : ""), h("span", "pil-qt", q.text), h("span", "pil-qp", done ? `+${q.pts}` : q.need > 1 ? `${prog}/${q.need}` : `+${q.pts}`));
      ql.appendChild(row);
    }
    c.appendChild(ql);
    if (d.full) c.appendChild(h("div", "pil-full", "✦ Pūrṇa — all three done today. Tomorrow brings three more."));

    // riddle
    const r = this.riddle();
    if (r) {
      const rn = this.graph.get(r.id);
      c.appendChild(h("div", "pil-h", "The riddle of the day"));
      const box = h("div", "pil-riddle" + (r.solved ? " solved" : ""));
      if (r.solved) {
        const b = h("button", "pil-solved");
        b.innerHTML = `<span>Solved — it was</span><b>${rn.name}</b>`;
        b.onclick = () => { this.close(); this.onNavigate?.(r.id); };
        box.appendChild(b);
      } else {
        const sil = h("div", "pil-sil", "?");
        const cl = h("div", "pil-clues");
        this.clues(r.id).slice(0, r.clues).forEach((t, i) => cl.appendChild(h("div", "pil-clue", `${i + 1}. ${t}`)));
        const acts = h("div", "pil-racts");
        acts.appendChild(h("span", "pil-worth", `Worth ${[0, 120, 90, 60][r.clues]} puṇya — find and open it`));
        if (r.clues < 3) { const m = h("button", "pil-more", "Another clue"); m.onclick = () => this.moreClue(); acts.appendChild(m); }
        cl.appendChild(acts);
        box.append(sil, cl);
      }
      c.appendChild(box);
      const tn = this.riddleFor(addDays(dayKey(), 1));
      if (tn) c.appendChild(h("div", "pil-tomorrow", `Tomorrow's riddle hides a ${TYPE[tn.type] || tn.type}${(tn.tradition || []).map((t) => TRAD[t]).filter(Boolean)[0] ? ` of the ${(tn.tradition || []).map((t) => TRAD[t]).filter(Boolean)[0]} tradition` : ""}.`));
    }

    // so close
    const near = this.nearCollections();
    if (near.length) {
      c.appendChild(h("div", "pil-h", "So close"));
      for (const x of near) {
        const row = h("div", "pil-col");
        const bar = h("div", "pil-cbar"); const f = h("i"); f.style.width = `${(x.have / x.c.members.length) * 100}%`; bar.appendChild(f);
        row.append(h("div", "pil-cname", `${x.c.name}`), h("div", "pil-cn", `${x.have}/${x.c.members.length}`), bar);
        const miss = h("div", "pil-miss");
        for (const id of x.missing.slice(0, 4)) {
          const cl = this.clueFor(id);
          const b = h("button", "pil-mchip");
          b.innerHTML = `<b>?</b> ${cl.text}${cl.near ? ` <em>· near ${cl.near.name}</em>` : ""}`;
          b.title = cl.near ? `Travel to ${cl.near.name} and look among its threads` : "Search the cosmos";
          b.onclick = () => { if (cl.near) { this.close(); this.onNavigate?.(cl.near.id); } };
          miss.appendChild(b);
        }
        if (x.missing.length > 4) miss.appendChild(h("span", "pil-more-n", `+${x.missing.length - 4} more`));
        row.appendChild(miss);
        c.appendChild(row);
      }
    }

    // finds + stars
    c.appendChild(h("div", "pil-h", "Stars of the cosmos"));
    const sl = h("div", "pil-stars");
    for (const s of STARS) { const e = h("span", "pil-star s-" + s.key); e.innerHTML = `<i>${s.glyph}</i>${s.name} <b>+${s.pts}</b>`; sl.appendChild(e); }
    c.appendChild(sl);
    c.appendChild(h("p", "pil-note", "Every being is a star. The famous blaze bright; the obscure are hidden or lost — and worth far more when you reveal them. Brightness is fixed by how hidden a being is in the web of threads, never by chance."));
    if (this.state.finds.length) {
      const fl = h("div", "pil-finds");
      for (const f of this.state.finds.slice(0, 6)) {
        const n = this.graph.get(f.id); if (!n) continue;
        const b = h("button", "pil-find s-" + f.star, n.name);
        b.onclick = () => { this.close(); this.onNavigate?.(f.id); };
        fl.appendChild(b);
      }
      c.appendChild(h("div", "pil-sub", "Your rarest finds"));
      c.appendChild(fl);
    }
  }

  // ---------- small ceremonies ----------
  _pop(txt, why) {
    const host = this.pill?.getBoundingClientRect();
    const e = h("div", "pil-pop");
    e.innerHTML = `<b>${txt}</b><span>${why}</span>`;
    const narrow = innerWidth <= 760;
    if (host && host.width && !narrow) { e.style.left = `${Math.min(host.left, innerWidth - 240)}px`; e.style.top = `${host.bottom + 8}px`; }
    else { e.classList.add("pil-pop-c"); }
    document.body.appendChild(e);
    requestAnimationFrame(() => e.classList.add("in"));
    setTimeout(() => { e.classList.remove("in"); e.classList.add("out"); setTimeout(() => e.remove(), 500); }, 1900);
    this.pill?.classList.remove("bump"); void this.pill?.offsetWidth; this.pill?.classList.add("bump");
  }
  _shine(n, st) {
    const e = h("div", "pil-shine s-" + st.key);
    const what = n.type === "place" ? "sacred places" : n.type === "text" ? "texts" : "beings";
    e.innerHTML = `<i>${st.glyph}</i><div><span>${st.name} found</span><b>${n.name}</b><em>one of the ${st.key === "lost" ? "rarest" : "less-seen"} ${what} of the cosmos · +${st.pts}</em></div>`;
    this._queue(e, 3600, st.key === "lost" ? 4 : 3);
  }
  _ceremony(r, i) {
    const e = h("div", "pil-cer");
    e.innerHTML = `<div class="pil-cer-in"><div class="pil-cer-k">A new rank on the path</div><div class="pil-cer-n">${r.name}</div><div class="pil-cer-e">${r.en}</div><div class="pil-cer-l">Rank ${i + 1} of ${RANKS.length}${RANKS[i + 1] ? ` · next: ${RANKS[i + 1].name} at ${RANKS[i + 1].at.toLocaleString()}` : ""}</div><button class="pil-cer-b">Continue</button></div>`;
    const done = () => { e.classList.remove("in"); setTimeout(() => e.remove(), 500); };
    e.addEventListener("click", done);
    document.body.appendChild(e);
    requestAnimationFrame(() => e.classList.add("in"));
    this._chime(5);
    setTimeout(done, 6500);
  }
  _solved(n, pts) {
    const e = h("div", "pil-shine s-riddle");
    e.innerHTML = `<i>❖</i><div><span>Riddle solved</span><b>${n.name}</b><em>+${pts} puṇya · a new riddle tomorrow</em></div>`;
    this._queue(e, 3800, 4);
  }
  _fullDay() {
    const e = h("div", "pil-shine s-full");
    e.innerHTML = `<i>✦</i><div><span>Pūrṇa</span><b>All three done today</b><em>+60 puṇya · tomorrow brings three more</em></div>`;
    this._queue(e, 3600, 0);
  }
  // celebrations take turns: one at a time, shorter when several are waiting
  _queue(e, ms, chime) {
    (this._q = this._q || []).push({ e, ms, chime });
    if (!this._qBusy) this._next();
  }
  _next() {
    const it = this._q.shift();
    if (!it) { this._qBusy = false; return; }
    this._qBusy = true;
    const ms = this._q.length ? Math.min(it.ms, 2200) : it.ms;
    document.body.appendChild(it.e);
    requestAnimationFrame(() => it.e.classList.add("in"));
    if (it.chime) this._chime(it.chime);
    setTimeout(() => { it.e.classList.remove("in"); setTimeout(() => it.e.remove(), 600); setTimeout(() => this._next(), 350); }, ms);
  }
  // a soft bell — only when the person has sound on (Ambience); never by surprise
  _chime(n = 2) {
    if (!this.soundOn?.()) return;
    try {
      const ac = this._ac || (this._ac = new (window.AudioContext || window.webkitAudioContext)());
      const base = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (let k = 0; k < Math.min(n, base.length); k++) {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * 0.09;
        o.type = "sine"; o.frequency.value = base[k];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.5);
      }
    } catch {}
  }
}
