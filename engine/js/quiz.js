// quiz.js — "Darśana" quiz. Shows a being's artwork (real art or its generated emblem) and
// asks you to name it from four choices; distractors are drawn from the same type so it stays
// fair. Keeps a running score and streak. A playful way to turn exploring into remembering.

import { devaName } from "./translit.js";

export class Quiz {
  constructor(graph, journey, voice, handlers = {}) {
    this.graph = graph;
    this.journey = journey;
    this.voice = voice;
    this.handlers = handlers; // { onNavigate }
    this.score = 0; this.streak = 0; this.best = 0; this.asked = 0;
    // a pool of recognisable beings with a face (real art preferred, emblem fine too)
    this.pool = graph.all().filter((n) => ["deity", "avatar", "character", "figure"].includes(n.type) && (n.description || n.epithets));
  }

  mountButton(container) {
    const b = document.createElement("button");
    b.className = "quiz-btn";
    b.title = "Darśana quiz — can you name the beings?";
    b.innerHTML = `<span class="qb-ico">❓</span>`;
    b.onclick = () => this.open();
    container.appendChild(b);
  }

  open() {
    this.score = 0; this.streak = 0; this.asked = 0;
    let m = document.getElementById("quiz-modal");
    if (!m) {
      m = document.createElement("div");
      m.id = "quiz-modal"; m.className = "quiz-modal";
      m.addEventListener("click", (e) => { if (e.target === m) m.classList.remove("open"); });
      document.body.appendChild(m);
    }
    m.classList.add("open");
    this._next();
  }
  close() { const m = document.getElementById("quiz-modal"); if (m) m.classList.remove("open"); this.voice && this.voice.cancel(); }

  _pick(n, arr) {
    const out = []; const used = new Set();
    const a = arr.slice();
    while (out.length < n && a.length) {
      const i = Math.floor(Math.random() * a.length);
      const x = a.splice(i, 1)[0];
      if (!used.has(x.id)) { used.add(x.id); out.push(x); }
    }
    return out;
  }

  _next() {
    const m = document.getElementById("quiz-modal"); if (!m) return;
    if (this.pool.length < 4) { m.innerHTML = "<div class='quiz-card'>Not enough beings to quiz.</div>"; return; }
    const answer = this._pick(1, this.pool)[0];
    const sameType = this.pool.filter((x) => x.type === answer.type && x.id !== answer.id);
    const distract = this._pick(3, sameType.length >= 3 ? sameType : this.pool.filter((x) => x.id !== answer.id));
    const options = this._pick(4, [answer, ...distract]); // shuffle
    this.asked++;

    m.innerHTML = "";
    const card = qel("div", "quiz-card");
    const top = qel("div", "quiz-top");
    top.appendChild(qel("div", "quiz-score", `Score ${this.score} · Streak ${this.streak}${this.best ? " · Best " + this.best : ""}${this._dayLabel()}`));
    const x = qel("button", "quiz-x", "✕"); x.onclick = () => this.close();
    top.appendChild(x);
    card.appendChild(top);

    card.appendChild(qel("div", "quiz-q", "Who is this?"));

    const fig = qel("div", "quiz-fig");
    if (answer.media && answer.media.image && !answer.media.related) {
      const img = document.createElement("img");
      img.src = "../" + answer.media.image; img.alt = "mystery being";
      img.onerror = () => { fig.innerHTML = ""; fig.appendChild(this._emblemFor(answer)); };
      fig.appendChild(img);
    } else { fig.appendChild(this._emblemFor(answer)); }
    card.appendChild(fig);

    const opts = qel("div", "quiz-opts");
    for (const opt of options) {
      const b = qel("button", "quiz-opt", opt.name); b.dataset.id = opt.id;
      b.onclick = () => this._answer(b, opt, answer, opts);
      opts.appendChild(b);
    }
    card.appendChild(opts);

    const foot = qel("div", "quiz-foot");
    const reveal = qel("div", "quiz-reveal"); foot.appendChild(reveal);
    card.appendChild(foot);
    m.appendChild(card);
  }

  _answer(btn, chosen, answer, opts) {
    if (this._locked) return; this._locked = true;
    const correct = chosen.id === answer.id;
    for (const b of opts.querySelectorAll(".quiz-opt")) {
      b.disabled = true;
      if (b.dataset.id === answer.id) b.classList.add("right");
    }
    if (correct) { btn.classList.add("right"); this.score++; this.streak++; this.best = Math.max(this.best, this.streak); this._dayStreak();  this.onCorrect?.(); }
    else { btn.classList.add("wrong"); this.streak = 0; }

    const foot = btn.closest(".quiz-card").querySelector(".quiz-foot");
    foot.innerHTML = "";
    const rev = qel("div", "quiz-reveal");
    rev.appendChild(qel("span", "quiz-rv-name", answer.name + "  "));
    rev.appendChild(qel("span", "quiz-rv-deva", devaName(answer)));
    foot.appendChild(rev);
    if (answer.description) foot.appendChild(qel("div", "quiz-rv-desc", this.graph.about(answer)));
    const row = qel("div", "quiz-actions");
    const openB = qel("button", "quiz-open", "Open ↗");
    openB.onclick = () => { this.close(); this.handlers.onNavigate(answer.id); };
    const nextB = qel("button", "quiz-next", "Next ▸");
    nextB.onclick = () => { this._locked = false; this._next(); };
    row.appendChild(openB); row.appendChild(nextB);
    foot.appendChild(row);
    if (this.voice && this.voice.enabled && answer.description) this.voice.speak(this.graph.hindi ? this.graph.about(answer) : answer.name + ". " + answer.description);
  }

  // use the shared emblem generator if the UI exposed it, else a minimal disc
  // a daily streak: answer at least one right each day to keep it alive (kept in localStorage)
  _days() { try { return JSON.parse(localStorage.getItem("ananta.quizDays")) || { last: null, days: 0, best: 0 }; } catch { return { last: null, days: 0, best: 0 }; } }
  _dayStreak() {
    const key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const today = key(new Date()), y = new Date(); y.setDate(y.getDate() - 1);
    const st = this._days();
    if (st.last === today) return;
    st.days = st.last === key(y) ? st.days + 1 : 1;
    st.best = Math.max(st.best || 0, st.days); st.last = today;
    try { localStorage.setItem("ananta.quizDays", JSON.stringify(st)); } catch {}
    const sc = document.querySelector("#quiz-modal .quiz-score");
    if (sc) sc.textContent += ` · 🔥 ${st.days}-day streak`;
  }
  _dayLabel() {
    const st = this._days();
    const key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const alive = st.last === key(new Date()) || st.last === key(y);
    return alive && st.days ? ` · 🔥 ${st.days}-day streak${st.last === key(new Date()) ? "" : " — answer one today to keep it"}` : "";
  }

  _emblemFor(n) {
    if (this._uiEmblem) return this._uiEmblem(n);
    const d = document.createElement("div"); d.className = "hero-emblem"; d.textContent = (n.name || "?")[0]; return d;
  }
}

function qel(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
