// voice.js — narration with the browser's built-in SpeechSynthesis (no backend, no assets).
// Reads descriptions, verses and story narration aloud, and powers a soft "chant" drone via
// WebAudio while narration plays, for a calmer, temple-like reading. Fully optional & toggled.

export class Voice {
  constructor() {
    this.enabled = false;
    this.supported = typeof window !== "undefined" && "speechSynthesis" in window;
    this._voice = null;
    this._drone = null;
    this._btn = null;
    if (this.supported) {
      const pick = () => { this._voice = this._pickVoice(); };
      pick();
      window.speechSynthesis.onvoiceschanged = pick;
    }
  }

  _pickVoice() {
    const vs = window.speechSynthesis.getVoices() || [];
    if (!vs.length) return null;
    // prefer an Indian-English voice, then any English, then the default
    return vs.find((v) => /en[-_]?IN/i.test(v.lang)) ||
      vs.find((v) => /^en/i.test(v.lang) && /female|google|natural/i.test(v.name)) ||
      vs.find((v) => /^en/i.test(v.lang)) || vs[0];
  }

  mountButton(container) {
    if (!this.supported) return;
    const b = document.createElement("button");
    b.className = "voice-btn";
    b.title = "Narration — read descriptions and stories aloud";
    b.innerHTML = `<span class="vb-ico">🔈</span>`;
    b.onclick = () => this.toggle();
    container.appendChild(b);
    this._btn = b;
    this._sync();
  }
  _sync() {
    if (!this._btn) return;
    this._btn.classList.toggle("on", this.enabled);
    this._btn.querySelector(".vb-ico").textContent = this.enabled ? "🔊" : "🔈";
  }
  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.cancel();
    this._sync();
    return this.enabled;
  }

  // speak text; returns a promise resolving when done (or immediately if disabled/unsupported)
  speak(text, { force = false, onEnd } = {}) {
    if (!this.supported || (!this.enabled && !force) || !text) { if (onEnd) onEnd(); return Promise.resolve(); }
    this.cancel();
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(String(text).slice(0, 600));
      if (/[\u0900-\u097F]{3}/.test(text)) { // Hindi needs a Hindi voice; an English one would skip it
        const hi = (window.speechSynthesis.getVoices() || []).find((v) => /^hi/i.test(v.lang));
        if (!hi) { this.onNoHindi?.(); if (onEnd) onEnd(); resolve(); return; }
        u.voice = hi; u.lang = hi.lang;
      } else if (this._voice) u.voice = this._voice;
      u.rate = 0.9; u.pitch = 1.0; u.volume = 1.0;
      const done = () => { this._stopDrone(); if (onEnd) onEnd(); resolve(); };
      u.onend = done; u.onerror = done;
      this._startDrone();
      try { window.speechSynthesis.speak(u); } catch (e) { done(); }
    });
  }
  cancel() {
    if (this.supported) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    this._stopDrone();
  }

  // a very soft tanpura-like drone under narration
  _startDrone() {
    if (this._drone) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ctx = this._actx || (this._actx = new AC());
      const gain = ctx.createGain(); gain.gain.value = 0.0; gain.connect(ctx.destination);
      const osc1 = ctx.createOscillator(); osc1.type = "sine"; osc1.frequency.value = 146.83; // D3
      const osc2 = ctx.createOscillator(); osc2.type = "sine"; osc2.frequency.value = 220.0;  // A3 (fifth)
      osc1.connect(gain); osc2.connect(gain);
      osc1.start(); osc2.start();
      gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 1.2);
      this._drone = { ctx, gain, osc1, osc2 };
    } catch (e) {}
  }
  _stopDrone() {
    const d = this._drone; if (!d) return; this._drone = null;
    try {
      d.gain.gain.linearRampToValueAtTime(0.0001, d.ctx.currentTime + 0.6);
      setTimeout(() => { try { d.osc1.stop(); d.osc2.stop(); } catch (e) {} }, 700);
    } catch (e) {}
  }
}
