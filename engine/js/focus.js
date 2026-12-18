// focus.js — keyboard and screen-reader manners for every full view (anything with role="dialog" that
// opens by gaining the class "open"): focus moves in, Tab stays inside, and closing gives it back.
const SEL = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
const stack = []; // [{ el, back }] — the view in front is last
const modal = (el) => { const r = el.getBoundingClientRect(); return r.width >= innerWidth * 0.95 && r.height >= innerHeight * 0.8; }; // small floating cards never trap

function opened(el) {
  if (stack.some((x) => x.el === el)) return;
  const back = document.activeElement;
  stack.push({ el, back });
  setTimeout(() => {
    if (!el.classList.contains("open") || !modal(el) || el.contains(document.activeElement)) return; // a view that focused its own field keeps it
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.style.outline = "none"; el.focus({ preventScroll: true });
  }, 80);
}
function closed(el) {
  const i = stack.findIndex((x) => x.el === el); if (i < 0) return;
  const { back } = stack.splice(i, 1)[0], a = document.activeElement;
  if ((el.contains(a) || a === document.body) && back?.isConnected && back !== document.body && shown(back)) back.focus({ preventScroll: true });
}
export function startFocusManners() {
  const check = (el) => { if (el.getAttribute?.("role") === "dialog") el.classList.contains("open") ? opened(el) : closed(el); };
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "attributes") check(m.target);
      else { m.addedNodes.forEach((n) => n.nodeType === 1 && check(n)); m.removedNodes.forEach((n) => n.nodeType === 1 && closed(n)); }
    }
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !stack.length) return;
    const { el } = stack[stack.length - 1]; if (!modal(el)) return;
    const list = [...el.querySelectorAll(SEL)].filter(shown); if (!list.length) return;
    const a = document.activeElement, first = list[0], last = list[list.length - 1];
    if (!el.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && (a === first || a === el)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  }, true);
}
