// icons.js — one hand for every tool: a small line drawing each, in the colour of its button.
const P = {
  birth: '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.6l1.6 3.6 3.9.4-2.9 2.6.8 3.9-3.4-2-3.4 2 .8-3.9-2.9-2.6 3.9-.4z"/>',
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
  festivals: '<path d="M3.5 13.5h17c-.6 4-4 6.5-8.5 6.5s-7.9-2.500-8.500-6.500z"/><path d="M12 13.500c-2.400-1.800-2.600-4.700 0-9 2.600 4.300 2.400 7.200 0 9z"/>',
  beheld: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
  saved: '<path d="M6.500 4h11v16L12 16l-5.500 4z"/>',
  chronicle: '<path d="M6.500 4.500h10.200a2 2 0 0 1 2 2v13H8.500a2 2 0 0 1-2-2zM6.500 17.500a2 2 0 0 1 2-2h10.200M10 8.500h5.200M10 11.500h3.600"/>',
  learn: '<path d="M12 18.500c-4.500 0-8-2.300-9-7 2.200 0 4 .5 5.500 1.700C8.200 10 9.600 7 12 4.500c2.400 2.500 3.800 5.500 3.500 8.700C17 12 18.800 11.500 21 11.500c-1 4.700-4.500 7-9 7z"/>',
  epic: '<path d="M6 3.500c8 2.500 8 14.500 0 17M6 3.500l2.500 8.500L6 20.500M3 12h17M16.500 8.500L20 12l-3.500 3.500"/>',
  stories: '<path d="M4 5h16v11h-9l-4.500 3.500V16H4zM8 9h8M8 12h5"/>',
  quiz: '<circle cx="12" cy="12" r="8.500"/><path d="M9.600 9.700c.1-1.500 1.100-2.400 2.500-2.400s2.500.9 2.500 2.200c0 1.900-2.500 2-2.500 4M12.100 16.600v.1"/>',
  sky: '<path d="M19.500 14.500A8.300 8.300 0 0 1 9.500 4.500a8.300 8.300 0 1 0 10 10z"/>',
  stars: '<path d="M5 17.500l4.500-9 6 4L19 5"/><circle cx="5" cy="17.500" r="1.500"/><circle cx="9.500" cy="8.500" r="1.500"/><circle cx="15.500" cy="12.500" r="1.500"/><circle cx="19" cy="5" r="1.500"/>',
  gallery: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><circle cx="8.500" cy="9.800" r="1.500"/><path d="M4 17l5-4.500 3.500 3 3.500-3.500 4.500 4"/>',
  trace: '<circle cx="5.500" cy="18" r="2.200"/><circle cx="18.500" cy="6" r="2.200"/><path d="M7.700 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7.300"/>',
  surprise: '<rect x="4.500" y="4.500" width="15" height="15" rx="3.500"/><path d="M9 9v.1M15 9v.1M12 12v.1M9 15v.1M15 15v.1" stroke-width="2.600"/>',
  guide: '<circle cx="12" cy="12" r="8.500"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
  more: '<path d="M5.500 12v.1M12 12v.1M18.500 12v.1" stroke-width="3.200"/>',
  ask: '<path d="M12 3.500l2 6.500 6.500 2-6.500 2-2 6.500-2-6.500-6.500-2 6.500-2z"/>',
  narrate: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="on-wave" d="M15.300 9a4.200 4.200 0 0 1 0 6M17.900 6.500a7.800 7.800 0 0 1 0 11"/>',
  ambience: '<path d="M9 18V6.500l10-2V16"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
};
export const svg = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
// which tool wears which drawing, and where it belongs: yours, to learn from, to wander
const YOURS = [[".tool-birth", "birth"], [".tool-today", "today"], [".tool-year", "festivals"], [".journey-btn", "beheld"], [".tool-saved", "saved"]];
const LEARN = [[".tool-chronicle", "chronicle"], [".tool-epic", "epic"], [".tool-learn", "learn"], [".story-btn", "stories"], [".quiz-btn", "quiz"]];
const ROAM = [[".tool-sky", "sky"], [".tool-stars", "stars"], [".tool-gallery", "gallery"], [".trace-btn", "trace"], [".tool-surprise", "surprise"]];

export function dressToolbar(utility, { onAsk }) {
  const q = (s) => utility.querySelector(s), wear = (b, k) => {
    let i = b.querySelector(".tool-ico, .sb-ico, .tb-ico, .qb-ico, .jb-spark, .vb-ico");
    if (!i) { i = document.createElement("span"); b.prepend(i); }
    i.classList.add("tool-ico"); i.innerHTML = svg(k); b.dataset.ico = k;
  };
  const rail = q(".tool-rail"), play = q(".tg-play"), mine = q(".tg-mine"), learn = document.createElement("div");
  learn.className = "tool-group tg-learn"; learn.setAttribute("role", "group"); learn.setAttribute("aria-label", "Learn");
  for (const [g, set, title] of [[mine, YOURS, "For you"], [learn, LEARN, "Learn"], [play, ROAM, "Explore"]]) {
    const t = document.createElement("div"); t.className = "tg-name"; t.textContent = title; g.prepend(t);
    for (const [sel, k] of set) { const b = q(sel); if (b) { wear(b, k); g.append(b); } }
  }
  rail.append(mine, learn, play);
  for (const [sel, k] of [[".voice-btn", "narrate"], [".sound-btn", "ambience"], [".tool-guide", "guide"], [".tool-more", "more"]]) { const b = q(sel); if (b) wear(b, k); }
  // phones: Ask takes a place in the bar at the foot, instead of a button floating over the map
  const a = document.createElement("button"); a.className = "tool tool-ask"; a.setAttribute("aria-label", "Ask the cosmos a question");
  a.innerHTML = `<span class="tool-ico">${svg("ask")}</span><span class="tool-label">Ask</span>`; a.onclick = onAsk; a.dataset.ico = "ask"; rail.append(a);
}
