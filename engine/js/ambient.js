// ambient.js — a sacred soundscape generated live in the browser, no audio files. A soft
// tānpura-like drone (Sa · Pa · Sa) breathes under the cosmos, with occasional temple-bell
// shimmer on a pentatonic scale. Off by default; the first toggle (a user gesture) starts it.

const DRONE = [65.41, 98.0, 130.81, 130.81];   // C2 · G2 · C3 · C3 (second slightly detuned)
const BELLS = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];  // C D E G A C — pentatonic-ish

export class Ambient {
  constructor() {
    this.on = false;
    this.ctx = null;
    this.master = null;
    this._bellTimer = null;
  }

  mountButton(container) {
    const b = document.createElement("button");
    b.className = "sound-btn";
    b.title = "Sacred ambience";
    b.textContent = "🔇";
    b.onclick = () => this.toggle(b);
    container.appendChild(b);
    this._btn = b;
  }

  toggle(btn) {
    if (this.on) this._stop(btn);
    else this._start(btn);
  }

  _start(btn) {
    try {
      if (!this.ctx) this._build();
      this.ctx.resume();
    } catch (e) { return; }
    this.on = true;
    if (btn) { btn.textContent = "🔊"; btn.classList.add("on"); }
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.5, now + 2.2); // gentle swell
    this._scheduleBell();
  }

  _stop(btn) {
    this.on = false;
    if (btn) { btn.textContent = "🔇"; btn.classList.remove("on"); }
    if (this._bellTimer) { clearTimeout(this._bellTimer); this._bellTimer = null; }
    if (this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.master.gain.value, now);
      this.master.gain.linearRampToValueAtTime(0.0001, now + 1.6);
    }
  }

  _build() {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctor();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(ctx.destination);

    // warm the drone through a soft low-pass so it stays a cushion, never harsh
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 760; lp.Q.value = 0.6;
    lp.connect(this.master);

    // slow "breath" on the drone's loudness
    const breath = ctx.createGain(); breath.gain.value = 0.9; breath.connect(lp);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain); lfoGain.connect(breath.gain); lfo.start();

    DRONE.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === DRONE.length - 1 ? "triangle" : "sawtooth";
      o.frequency.value = f;
      o.detune.value = i === 3 ? 6 : 0; // light chorus on the doubled Sa
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.16 : 0.1;
      o.connect(g); g.connect(breath);
      o.start();
    });
  }

  _scheduleBell() {
    if (!this.on) return;
    const wait = 3500 + Math.random() * 7000;
    this._bellTimer = setTimeout(() => {
      this._ringBell();
      this._scheduleBell();
    }, wait);
  }
  _ringBell() {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const f = BELLS[(Math.random() * BELLS.length) | 0];
    // a struck bell: two inharmonic partials with a fast attack and long decay
    [1, 2.76].forEach((mult, i) => {
      const o = ctx.createOscillator();
      o.type = "sine"; o.frequency.value = f * mult;
      const g = ctx.createGain();
      const peak = i === 0 ? 0.12 : 0.05;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(peak, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
      o.connect(g); g.connect(this.master);
      o.start(now); o.stop(now + 3.6);
    });
  }
}
