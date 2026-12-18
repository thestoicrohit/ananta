// intro.js — the opening cinematic (spec §3, §12).
// Full-screen Creation hero with breathing + cursor parallax; on scroll / swipe /
// arrow / click we fly into the light behind the lotus, and that same light
// draws back to become the source at the centre of the cosmos.

export function initIntro(onEnter, { quick = () => false, hold } = {}) {
  const intro = document.getElementById("intro");
  if (!intro) { onEnter(); return; }
  const wrap = intro.querySelector(".hero-wrap");
  let entered = false;

  function enter() {
    if (entered) return;
    entered = true;
    const swift = quick() || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!swift) hold?.(820); // the map waits until the light has filled the screen
    intro.classList.add(swift ? "leaving-quick" : "leaving");
    document.body.classList.remove("intro-active");
    onEnter();
    // remove after the blend finishes so the canvas is fully interactive
    setTimeout(() => intro.remove(), swift ? 700 : 2300);
  }

  // cursor parallax — gentle drift of the hero (breathing stays on the inner img)
  window.addEventListener("mousemove", (e) => {
    if (entered || !wrap) return;
    const dx = e.clientX / window.innerWidth - 0.5;
    const dy = e.clientY / window.innerHeight - 0.5;
    wrap.style.transform = `translate(${dx * -16}px, ${dy * -12}px)`;
  });

  // enter triggers
  window.addEventListener("wheel", (e) => { if (e.deltaY > 0) enter(); }, { passive: true });
  window.addEventListener("keydown", (e) => {
    if (["ArrowDown", "PageDown", " ", "Enter", "Spacebar"].includes(e.key)) enter();
  });
  let touchY = null;
  window.addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (touchY != null && touchY - e.touches[0].clientY > 24) enter();
  }, { passive: true });
  const btn = document.getElementById("enter");
  if (btn) btn.addEventListener("click", enter);
}
