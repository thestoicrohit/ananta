// journey.js — the living journey. The cosmos starts dark and remembers you: every
// being you behold and every verse you read is kept in localStorage across visits, the
// map lights up as you go, a daily darśana calls you back, and milestones unlock as the
// dark heavens fill with light. This is the loop that turns a map into a pilgrimage.

const KEY = "satmos.journey.v2";

export const COLLECTIONS = [
  { key: "trimurti", name: "The Trimūrti", ids: ["brahma", "vishnu", "shiva"] },
  { key: "dashavatara", name: "The Ten Descents", pred: (n) => n.type === "avatar" },
  { key: "yugas", name: "The Four Ages", pred: (n) => n.type === "yuga" && !!n.meta?.order },
  { key: "vedas", name: "The Four Vedas", ids: ["rig-veda", "sama-veda", "yajur-veda", "atharva-veda"] },
  { key: "lokas", name: "The Worlds", pred: (n) => n.type === "loka" },
  { key: "pandavas", name: "The Five Pāṇḍavas", ids: ["yudhishthira", "bhima", "arjuna", "nakula", "sahadeva"] },
  { key: "rama-house", name: "The House of Rāma", ids: ["rama", "sita", "lakshmana", "bharata", "shatrughna", "hanuman"] },
  { key: "navagraha", name: "The Nine Grahas", ids: ["surya", "chandra", "mangala", "budha", "brihaspati", "shukra", "shani", "rahu", "ketu"] },
  { key: "navadurga", name: "The Nine Durgās", ids: ["shailaputri", "brahmacharini", "chandraghanta", "kushmanda", "skandamata", "katyayani", "kalaratri", "mahagauri", "siddhidatri"] },
  { key: "mahavidya", name: "The Ten Mahāvidyās", ids: ["kali", "tara", "tripura-sundari", "bhuvaneshwari", "bhairavi", "chhinnamasta", "dhumavati", "bagalamukhi", "matangi", "kamala"] },
  { key: "matrikas", name: "The Seven Mothers", ids: ["brahmani", "maheshvari", "kaumari", "vaishnavi", "varahi", "indrani", "chamunda"] },
  { key: "saptarishi", name: "The Seven Sages", ids: ["kashyapa", "atri", "vasishtha", "vishvamitra", "gautama", "jamadagni", "bharadvaja"] },
  { key: "jyotirlinga", name: "The Twelve Jyotirliṅgas", ids: ["somnath", "mallikarjuna", "mahakaleshwar", "omkareshwar", "kedarnath", "bhimashankar", "varanasi", "trimbakeshwar", "vaidyanath", "nageshwar", "rameshwaram", "grishneshwar"] },
  { key: "char-dham", name: "The Four Dhāmas", ids: ["badrinath", "dvaraka", "puri", "rameshwaram"] },
  { key: "alvars", name: "The Twelve Āḻvārs", ids: ["poygai-alvar", "bhutattalvar", "peyalvar", "tirumazhisai", "nammalvar", "madhurakavi", "kulasekhara", "periyalvar", "andal", "tondaradippodi", "tiruppan", "tirumangai-alvar"] },
  { key: "nayanmars", name: "The Four Śaiva Teachers", ids: ["appar", "sambandar", "sundarar", "manikkavacakar"] },
];

const ACHIEVEMENTS = [
  { key: "first-light", name: "First Light", desc: "You beheld your first being", icon: "✦", test: (s) => s.n >= 1 },
  { key: "pantheon", name: "A Pantheon", desc: "Twenty-five beings beheld", icon: "☀", test: (s) => s.n >= 25 },
  { key: "scripture", name: "Scripture Student", desc: "Three verses read", icon: "📖", test: (s) => s.v >= 3 },
  { key: "ages", name: "Walker of the Ages", desc: "All four yugas beheld", icon: "⏳", test: (s) => s.yugasTotal > 0 && s.yugas >= s.yugasTotal },
  { key: "dashavatara", name: "The Ten Descents", desc: "Every avatāra found", icon: "❁", test: (s) => s.avatarsTotal > 0 && s.avatars >= s.avatarsTotal },
  { key: "hundred", name: "A Hundred Forms", desc: "One hundred discovered", icon: "✺", test: (s) => s.n >= 100 },
  { key: "half", name: "Half the Heavens", desc: "Half the cosmos revealed", icon: "◑", test: (s) => s.total > 0 && s.n / s.total >= 0.5 },
  { key: "purna", name: "Pūrṇa — Fullness", desc: "The whole cosmos revealed", icon: "॰", test: (s) => s.total > 0 && s.n >= s.total },
];

export class Journey {
  constructor(graph, handlers = {}) {
    this.graph = graph;
    this.handlers = handlers; // { onNavigate(id), onDiscover(id) }
    this.state = this._load();
    this.total = graph.all().length;
    this._migrateHistory();
    this._resolveCollections();
    this._mountToasts();
  }

  // Seed the visit history for returning explorers who have discoveries but no history
  // list yet (the feature post-dates their save): rebuild it from discovery timestamps.
  _migrateHistory() {
    if (!Array.isArray(this.state.history)) this.state.history = [];
    if (!this.state.lastSeen || typeof this.state.lastSeen !== "object") this.state.lastSeen = {};
    if (this.state.history.length === 0 && Object.keys(this.state.discovered || {}).length) {
      const entries = Object.entries(this.state.discovered).sort((a, b) => b[1] - a[1]);
      this.state.history = entries.map(([id]) => id).slice(0, 150);
      for (const [id, t] of entries) if (this.state.lastSeen[id] == null) this.state.lastSeen[id] = t;
      this._save();
    }
  }

  // Record a visit (even a revisit) — keeps an ordered, de-duplicated trail of where the
  // person has been, most-recent first, so the Journey panel can show their history.
  recordVisit(id) {
    if (!this.graph.get(id)) return;
    this.state.history = (this.state.history || []).filter((x) => x !== id);
    this.state.history.unshift(id);
    if (this.state.history.length > 150) this.state.history.length = 150;
    (this.state.lastSeen = this.state.lastSeen || {})[id] = Date.now();
    this._save();
    if (this._codexOpen) this.renderCodex();
  }

  // ---------- persistence ----------
  _load() {
    const empty = { discovered: {}, verses: {}, achievements: {}, firstVisit: Date.now(), darsana: null, history: [], lastSeen: {} };
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return empty;
      return Object.assign(empty, JSON.parse(raw));
    } catch (e) { return empty; }
  }
  _save() { try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) {} }

  // ---------- marking discovery ----------
  isDiscovered(id) { return !!this.state.discovered[id]; }

  markNode(id) {
    const n = this.graph.get(id);
    if (!n || this.state.discovered[id]) return false;
    this.state.discovered[id] = Date.now();
    this._save();
    this._updateButton();
    if (this.handlers.onDiscover) this.handlers.onDiscover(id);
    this._toast("✦ Revealed", n.name, typeLabel(n.type) + " · " + this.count() + " of " + this.total + " beheld", "reveal");
    this._checkAchievements();
    if (this._codexOpen) this.renderCodex();
    return true;
  }
  markVerse(cite) {
    if (this.state.verses[cite]) return;
    this.state.verses[cite] = Date.now();
    this._save();
    this._toast("📖 Verse read", cite, Object.keys(this.state.verses).length + " verses studied", "verse");
    this._checkAchievements();
    if (this._codexOpen) this.renderCodex();
  }

  count() { return Object.keys(this.state.discovered).length; }
  verseCount() { return Object.keys(this.state.verses).length; }

  // ---------- stats ----------
  _resolveCollections() {
    this.collections = COLLECTIONS.map((c) => {
      let members;
      if (c.ids) members = c.ids.filter((id) => this.graph.get(id));
      else members = this.graph.all().filter(c.pred).map((n) => n.id);
      return { ...c, members };
    }).filter((c) => c.members.length);
  }
  _stats() {
    const disc = this.state.discovered;
    const n = this.count();
    const byType = {};
    for (const node of this.graph.all()) {
      byType[node.type] = byType[node.type] || { have: 0, total: 0 };
      byType[node.type].total++;
      if (disc[node.id]) byType[node.type].have++;
    }
    const avatars = byType.avatar || { have: 0, total: 0 };
    const yugas = byType.yuga || { have: 0, total: 0 };
    return {
      n, total: this.total, v: this.verseCount(), byType,
      avatars: avatars.have, avatarsTotal: avatars.total,
      yugas: yugas.have, yugasTotal: yugas.total,
    };
  }

  _checkAchievements() {
    const s = this._stats();
    // a toast for every collection completed
    for (const c of this.collections || []) {
      const k = "col:" + c.key;
      if (!this.state.achievements[k] && c.members.length && c.members.every((id) => this.state.discovered[id])) {
        this.state.achievements[k] = Date.now();
        this._save();
        this._toast("✧ " + c.name, "Collection complete", `All ${c.members.length} beheld`, "achieve");
      }
    }
    for (const a of ACHIEVEMENTS) {
      if (!this.state.achievements[a.key] && a.test(s)) {
        this.state.achievements[a.key] = Date.now();
        this._save();
        this._toast(a.icon + " " + a.name, "Milestone unlocked", a.desc, "achieve");
      }
    }
  }

  // ---------- the discover button (topbar) ----------
  mountButton(container) {
    const btn = document.createElement("button");
    btn.className = "journey-btn";
    btn.title = "Your journey through the cosmos";
    btn.innerHTML = `<span class="jb-spark">✦</span><span class="jb-count">0</span>`;
    btn.onclick = () => this.openCodex();
    container.appendChild(btn);
    this._btn = btn;
    this._updateButton();
  }
  _updateButton() {
    if (!this._btn) return;
    this._btn.querySelector(".jb-count").textContent = this.count();
  }

  // ---------- the Codex overlay ----------
  openCodex() {
    let m = document.getElementById("codex");
    if (!m) {
      m = document.createElement("div");
      m.id = "codex"; m.className = "codex";
      m.addEventListener("click", (e) => { if (e.target === m) this.closeCodex(); });
      document.body.appendChild(m);
    }
    this._codexOpen = true;
    this.renderCodex();
    m.classList.add("open");
  }
  closeCodex() { this._codexOpen = false; const m = document.getElementById("codex"); if (m) m.classList.remove("open"); }

  renderCodex() {
    const m = document.getElementById("codex"); if (!m) return;
    const s = this._stats();
    const pct = s.total ? Math.round((s.n / s.total) * 100) : 0;
    const circ = 2 * Math.PI * 52;
    const dash = circ * (s.n / Math.max(1, s.total));

    m.innerHTML = "";
    const card = elx("div", "codex-card");

    // header: progress ring + title
    const head = elx("div", "codex-head");
    head.innerHTML = `
      <svg class="codex-ring" viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r="52" class="cr-track"></circle>
        <circle cx="60" cy="60" r="52" class="cr-fill"
          stroke-dasharray="${dash} ${circ}" transform="rotate(-90 60 60)"></circle>
        <text x="60" y="56" class="cr-pct">${pct}%</text>
        <text x="60" y="76" class="cr-sub">revealed</text>
      </svg>`;
    const htext = elx("div", "codex-htext");
    htext.appendChild(elx("div", "codex-title", "Your Journey"));
    htext.appendChild(elx("div", "codex-lead", `${s.n} of ${s.total} beings beheld · ${s.v} verses studied`));
    htext.appendChild(elx("div", "codex-hint", "The cosmos brightens as you discover it. Keep exploring — the dark is still full of light."));
    head.appendChild(htext);
    const x = elx("button", "codex-x", "✕");
    x.onclick = () => this.closeCodex();
    head.appendChild(x);
    card.appendChild(head);

    // type breakdown bars
    const bars = elx("div", "codex-bars");
    const order = ["deity", "avatar", "character", "figure", "story", "text", "place", "loka", "yuga"];
    for (const t of order) {
      const b = s.byType[t]; if (!b || !b.total) continue;
      const row = elx("div", "cx-bar");
      row.appendChild(elx("span", "cx-bar-name", typeLabel(t)));
      const track = elx("span", "cx-bar-track");
      const fill = elx("span", "cx-bar-fill");
      fill.style.width = Math.round((b.have / b.total) * 100) + "%";
      fill.style.background = TYPE_COLOR[t];
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(elx("span", "cx-bar-num", `${b.have}/${b.total}`));
      bars.appendChild(row);
    }
    card.appendChild(bars);

    // history — the path you have walked (most recent first)
    const hist = this.state.history || [];
    if (hist.length) {
      const wrap = elx("div", "codex-section");
      const h = elx("div", "codex-sec-h");
      h.appendChild(document.createTextNode("Where you've been"));
      h.appendChild(elx("span", "codex-sec-count", " · " + hist.length));
      wrap.appendChild(h);
      const list = elx("div", "codex-history");
      const shown = hist.slice(0, 40);
      for (const id of shown) {
        const node = this.graph.get(id); if (!node) continue;
        const chip = elx("button", "cx-hist");
        const dot = elx("span", "cx-hist-dot");
        dot.style.background = TYPE_COLOR[node.type] || "#c9a24b";
        chip.appendChild(dot);
        chip.appendChild(elx("span", "cx-hist-name", node.name));
        const t = this.state.lastSeen && this.state.lastSeen[id];
        if (t) chip.appendChild(elx("span", "cx-hist-ago", timeAgo(t)));
        chip.onclick = () => { this.closeCodex(); this.handlers.onNavigate(id); };
        list.appendChild(chip);
      }
      wrap.appendChild(list);
      if (hist.length > shown.length) wrap.appendChild(elx("div", "cx-hist-more", "+ " + (hist.length - shown.length) + " more earlier"));
      card.appendChild(wrap);
    }

    // collections
    const colsWrap = elx("div", "codex-section");
    colsWrap.appendChild(elx("div", "codex-sec-h", "Collections"));
    const cols = elx("div", "codex-cols");
    for (const c of this.collections) {
      const have = c.members.filter((id) => this.isDiscovered(id)).length;
      const done = have === c.members.length;
      const chip = elx("div", "cx-coll" + (done ? " done" : ""));
      chip.appendChild(elx("span", "cx-coll-name", c.name));
      const dots = elx("span", "cx-coll-dots");
      for (const id of c.members) {
        const d = elx("button", "cx-dot" + (this.isDiscovered(id) ? " lit" : ""));
        const node = this.graph.get(id);
        d.title = this.isDiscovered(id) ? node.name : "Undiscovered";
        if (this.isDiscovered(id)) d.onclick = () => { this.closeCodex(); this.handlers.onNavigate(id); };
        dots.appendChild(d);
      }
      chip.appendChild(dots);
      chip.appendChild(elx("span", "cx-coll-num", `${have}/${c.members.length}`));
      cols.appendChild(chip);
    }
    colsWrap.appendChild(cols);
    card.appendChild(colsWrap);

    // achievements
    const achWrap = elx("div", "codex-section");
    achWrap.appendChild(elx("div", "codex-sec-h", "Milestones"));
    const ach = elx("div", "codex-ach");
    for (const a of ACHIEVEMENTS) {
      const got = !!this.state.achievements[a.key];
      const it = elx("div", "cx-ach" + (got ? " got" : ""));
      it.appendChild(elx("span", "cx-ach-icon", a.icon));
      const txt = elx("span", "cx-ach-txt");
      txt.appendChild(elx("span", "cx-ach-name", a.name));
      txt.appendChild(elx("span", "cx-ach-desc", got ? a.desc : "Locked"));
      it.appendChild(txt);
      ach.appendChild(it);
    }
    achWrap.appendChild(ach);
    card.appendChild(achWrap);

    // share your constellation — export the map of what you've beheld as an image
    const share = elx("button", "codex-share-link", "✦  Share your constellation");
    share.onclick = () => this.shareConstellation();
    card.appendChild(share);

    // darśana reminder
    const dar = elx("button", "codex-darsana-link", "✦  Behold today's darśana");
    dar.onclick = () => { this.closeCodex(); this.showDarsana(true); };
    card.appendChild(dar);

    m.appendChild(card);
  }

  // ---------- darśana of the day ----------
  _todayKey() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
  dailyNode() {
    const pool = this.graph.all().filter((n) => ["deity", "avatar", "story", "text", "place"].includes(n.type));
    const list = pool.length ? pool : this.graph.all();
    const idx = hashStr(this._todayKey()) % list.length;
    return list[idx];
  }
  showDarsana(force) {
    const today = this._todayKey();
    if (!force && this.state.darsana === today) return; // already shown today
    this.state.darsana = today; this._save();
    const n = this.dailyNode(); if (!n) return;

    let d = document.getElementById("darsana");
    if (!d) { d = document.createElement("div"); d.id = "darsana"; d.className = "darsana"; document.body.appendChild(d); }
    d.innerHTML = "";
    const card = elx("div", "darsana-card");
    card.appendChild(elx("div", "darsana-kicker", "Darśana of the day"));
    card.appendChild(elx("div", "darsana-name", n.name));
    if (n.epithets?.length) card.appendChild(elx("div", "darsana-ep", n.epithets[0]));
    else if (n.description) card.appendChild(elx("div", "darsana-ep", n.description.slice(0, 110) + "…"));
    const row = elx("div", "darsana-row");
    const go = elx("button", "darsana-go", "Behold ↗");
    go.onclick = () => { this._dismissDarsana(); this.handlers.onNavigate(n.id); };
    const later = elx("button", "darsana-later", "Later");
    later.onclick = () => this._dismissDarsana();
    row.appendChild(go); row.appendChild(later);
    card.appendChild(row);
    d.appendChild(card);
    requestAnimationFrame(() => d.classList.add("open"));
  }
  _dismissDarsana() { const d = document.getElementById("darsana"); if (d) d.classList.remove("open"); }

  // ---------- share your constellation ----------
  // Render the map of everything the explorer has beheld as a shareable star-chart PNG:
  // each discovered being a star, placed by a stable hash of its id, coloured by type.
  shareConstellation() {
    const ids = Object.keys(this.state.discovered || {});
    const W = 1200, H = 630, cx = W / 2, cy = H / 2 + 24;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    // backdrop
    const bg = g.createRadialGradient(cx, cy, 40, cx, cy, 720);
    bg.addColorStop(0, "#15203a"); bg.addColorStop(0.6, "#0c1426"); bg.addColorStop(1, "#070b16");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // faint distant stars
    for (let i = 0; i < 180; i++) {
      const r = hashStr("bg" + i); const x = (r % W), y = (hashStr("by" + i) % H);
      g.globalAlpha = 0.12 + (r % 30) / 150; g.fillStyle = "#cfe0ff";
      g.beginPath(); g.arc(x, y, (r % 3) * 0.5 + 0.3, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    // the beheld constellation — place each by a stable hash around the centre
    const R = 250;
    for (const id of ids) {
      const n = this.graph.get(id); if (!n) continue;
      const h = hashStr(id);
      const ang = (h % 3600) / 3600 * Math.PI * 2;
      const rad = 46 + ((h >> 4) % 1000) / 1000 * R;
      const x = cx + Math.cos(ang) * rad * 1.6, y = cy + Math.sin(ang) * rad;
      const col = TYPE_COLOR[n.type] || "#e8c07d";
      g.globalAlpha = 0.9; g.fillStyle = col;
      g.shadowColor = col; g.shadowBlur = 8;
      g.beginPath(); g.arc(x, y, 2.4 + (h % 3), 0, 7); g.fill();
    }
    g.shadowBlur = 0; g.globalAlpha = 1;
    // title
    g.textAlign = "center"; g.fillStyle = "#f3ead2";
    g.font = "600 46px Georgia, serif"; g.fillText("Ānanta", cx, 92);
    g.fillStyle = "#c9a24b"; g.font = "600 18px Georgia, serif";
    g.fillText("S A N Ā T A N A   C O S M O S", cx, 120);
    g.fillStyle = "#9fb0c8"; g.font = "16px system-ui, sans-serif";
    g.fillText(`My constellation — ${this.count()} of ${this.total} beings beheld`, cx, H - 36);

    cv.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], "ananta-constellation.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: "My Ānanta constellation", text: `${this.count()} of ${this.total} beings beheld in the Sanātana Cosmos.` }).catch(() => {});
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = "ananta-constellation.png";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      }
    }, "image/png");
  }

  // ---------- toasts ----------
  _mountToasts() {
    let host = document.getElementById("journey-toasts");
    if (!host) { host = document.createElement("div"); host.id = "journey-toasts"; host.className = "journey-toasts"; document.body.appendChild(host); }
    this._toastHost = host;
  }
  _toast(title, main, sub, kind) {
    const t = elx("div", "jtoast jtoast-" + kind);
    t.appendChild(elx("div", "jt-title", title));
    if (main) t.appendChild(elx("div", "jt-main", main));
    if (sub) t.appendChild(elx("div", "jt-sub", sub));
    this._toastHost.querySelectorAll(".jtoast-" + kind).forEach((x) => x.remove()); // one of a kind at a time
    this._toastHost.appendChild(t);
    requestAnimationFrame(() => t.classList.add("in"));
    setTimeout(() => { t.classList.remove("in"); setTimeout(() => t.remove(), 400); }, 4200);
  }
}

// ---------- helpers ----------
function elx(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
function timeAgo(t) {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 45) return "just now";
  const m = s / 60; if (m < 60) return Math.floor(m) + "m ago";
  const h = m / 60; if (h < 24) return Math.floor(h) + "h ago";
  const d = h / 24; if (d < 30) return Math.floor(d) + "d ago";
  const mo = d / 30; if (mo < 12) return Math.floor(mo) + "mo ago";
  return Math.floor(d / 365) + "y ago";
}

const TYPE_LABELS = {
  deity: "Deities", avatar: "Avatāras", character: "Characters", figure: "Figures",
  text: "Texts", story: "Stories", place: "Places", loka: "Lokas", yuga: "Yugas",
};
function typeLabel(t) { return TYPE_LABELS[t] || t; }
const TYPE_COLOR = {
  deity: "#e8c07d", avatar: "#d8a657", character: "#c58a63", figure: "#b0a0b8",
  text: "#7fb0a6", story: "#d98f6d", place: "#86a878", loka: "#6f93a6", yuga: "#b38bc0",
};
