// preview.js — a small glance card: hover a body (desktop) or long-press it (touch) to see
// its picture, kind and first line before committing to open the full card.

import { setThumb } from "./thumb.js";
import { typeLabel } from "./ui.js";

export class Preview {
  constructor(graph, engine, ui) {
    this.graph = graph; this.engine = engine; this.ui = ui;
    this.$ = document.createElement("div");
    this.$.className = "peek";
    this.$.setAttribute("role", "tooltip");
    document.body.appendChild(this.$);
    this.id = null; this._t = null; this.mx = 0; this.my = 0;
    const c = engine.canvas;

    // desktop: follow the cursor, show after a short rest on a body
    c.addEventListener("mousemove", (e) => { this.mx = e.clientX; this.my = e.clientY; if (this.id) this._place(); });
    c.addEventListener("mouseleave", () => this.hide());
    c.addEventListener("mousedown", () => this.hide());
    c.addEventListener("wheel", () => this.hide(), { passive: true });

    // touch: long-press a body to peek; the tap that ends the press doesn't open it
    let lp = null, sx = 0, sy = 0;
    c.addEventListener("touchstart", (e) => {
      this.hide();
      if (e.touches.length !== 1) { clearTimeout(lp); return; }
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY;
      clearTimeout(lp);
      lp = setTimeout(() => {
        const id = engine._hit({ clientX: sx, clientY: sy });
        if (!id) return;
        this.mx = sx; this.my = sy - 30;
        this.show(id, true);
        engine._suppressClick = performance.now() + 800;
        if (navigator.vibrate) navigator.vibrate(12);
      }, 480);
    }, { passive: true });
    c.addEventListener("touchmove", (e) => {
      const t = e.touches[0]; if (!t) return;
      if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) clearTimeout(lp);
    }, { passive: true });
    c.addEventListener("touchend", () => clearTimeout(lp), { passive: true });
  }

  // called by the engine whenever the hovered body changes (mouse only)
  onHover(id) {
    clearTimeout(this._t);
    if (!id || id === this.engine.selected) { this.hide(); return; }
    if (this.id) { this.show(id); return; }            // already peeking: swap instantly
    this._t = setTimeout(() => this.show(id), 380);     // else wait for the eye to settle
  }

  show(id, touch = false) {
    const n = this.graph.get(id); if (!n) return;
    this.id = id;
    const p = this.$; p.innerHTML = "";
    const pic = document.createElement("div"); pic.className = "peek-pic";
    if (n.media?.image) {
      const im = document.createElement("img"); im.alt = ""; setThumb(im, n.media.image);
      im.onerror = () => { pic.innerHTML = this.ui._emblem(n).innerHTML; };
      pic.appendChild(im);
    } else pic.innerHTML = this.ui._emblem(n).innerHTML;
    const tx = document.createElement("div"); tx.className = "peek-text";
    const k = document.createElement("div"); k.className = "peek-kind"; k.textContent = typeLabel(n.type);
    const nm = document.createElement("div"); nm.className = "peek-name"; nm.textContent = n.name;
    const ln = document.createElement("div"); ln.className = "peek-line";
    const first = (this.graph.about(n) || n.epithets?.join(" · ") || "").split(/(?<=[.;।])\s/)[0];
    ln.textContent = first.length > 150 ? first.slice(0, 147).replace(/\s\S*$/, "") + "…" : first;
    const deg = this.graph.neighbors(id).length;
    const hint = document.createElement("div"); hint.className = "peek-hint";
    hint.textContent = `${deg} connection${deg === 1 ? "" : "s"}` + (touch ? "" : " · click to open");
    tx.append(k, nm, ln, hint);
    p.append(pic, tx);
    if (touch) {
      const open = document.createElement("button"); open.className = "peek-open"; open.textContent = "Open";
      open.onclick = () => { this.hide(); this.engine.focus(id); };
      tx.appendChild(open);
      p.classList.add("touch");
    } else p.classList.remove("touch");
    p.classList.add("on");
    this._place();
  }

  _place() {
    const p = this.$, w = p.offsetWidth || 300, h = p.offsetHeight || 110;
    let x = this.mx + 18, y = this.my + 18;
    if (x + w > window.innerWidth - 8) x = this.mx - w - 18;
    if (y + h > window.innerHeight - 8) y = this.my - h - 18;
    p.style.left = Math.max(8, x) + "px"; p.style.top = Math.max(8, y) + "px";
  }

  hide() { clearTimeout(this._t); this.id = null; this.$.classList.remove("on"); }
}
