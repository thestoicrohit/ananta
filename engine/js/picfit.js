// Every picture whole: framed images (the Chronicle, the Atlas, "Explore next", Compare, the
// quiz, Ask, the glance peek) are shown with object-fit: contain — nothing cropped — and the
// frame around them is filled with a soft, blurred, darkened copy of the same picture.
// One observer does it for every module, so no image anywhere has to remember to.
const FRAMES = ".chron-pic, .at-pic, .next-pic, .peek-pic, .cmp-pic, .quiz-fig, .ask-hero, .hero";

function fit(img) {
  const box = img.parentElement;
  if (!box || !box.matches(FRAMES) || box.classList.contains("pic-fit")) return;
  const src = img.currentSrc || img.src;
  if (!src) return;
  box.classList.add("pic-fit");
  box.style.setProperty("--pic", `url("${src.replace(/"/g, "%22")}")`);
}

// A node with no artwork of its own borrows its closest kin's (data.js assignRelatedArt); the image
// path then carries "#rel=<how> <name>". Label it wherever it appears, so it is never taken for a portrait.
const BADGE_FRAMES = FRAMES + ", .hero, .chron-portrait, #sp-thumb";
function markRelated(img) {
  const m = /#rel=([^#]*)$/.exec(img.getAttribute("src") || "");
  if (!m || img.dataset.rel) return;
  const label = decodeURIComponent(m[1]);
  img.dataset.rel = "1";
  img.title = "Related art — " + label;
  const box = img.parentElement;
  if (!box || !box.matches(BADGE_FRAMES) || box.querySelector(".rel-badge")) return;
  const b = document.createElement("span");
  b.className = "rel-badge";
  b.textContent = "◇ Related art · " + label;
  box.classList.add("rel-host");
  box.appendChild(b);
}

export function startPicFit() {
  const each = (im) => { fit(im); markRelated(im); };
  const scan = (root) => {
    if (root.tagName === "IMG") each(root);
    else root.querySelectorAll?.("img").forEach(each);
  };
  scan(document.body);
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1) scan(n);
  }).observe(document.body, { childList: true, subtree: true });
}
