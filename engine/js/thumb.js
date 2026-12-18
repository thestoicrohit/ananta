// thumb.js — the small preview of a picture (assets/thumb, made by tools/thumbs.py), for lists, chips and
// tiles. If a preview is missing, the original is shown instead, so a new picture never breaks anything.
export function thumbSrc(image) {
  const m = /^assets\/art\/([^#?]+)\.(?:jpe?g|png|webp)/i.exec(image || "");
  const ep = /^assets\/epic\/([^#?]+\.webp)/.exec(image || ""); if (ep) return "../assets/thumb/epic/" + ep[1];
  return m ? `../assets/thumb/${m[1]}.webp` : /^assets\/hero-creation/.test(image || "") ? "../assets/hero-creation-960.webp" : "../" + image;
}
export function thumbFallback(im, image) {
  im.addEventListener("error", () => { im.src = "../" + image; }, { once: true });
  return im;
}
export function setThumb(im, image) { thumbFallback(im, image); im.src = thumbSrc(image); return im; }
