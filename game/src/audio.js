// Ember Clash sound: every sound is synthesized with WebAudio, no audio files.
// A tiny step sequencer also plays a driving forge-drum loop during fights.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicOn = true;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noise(dur, vol, low) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = low || 2400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  swing() { this.noise(0.09, 0.10, 3200); }
  hit(light) {
    if (light) { this.tone(190, 0.09, 'square', 0.22, 90); this.noise(0.07, 0.16, 1800); }
    else { this.tone(120, 0.16, 'square', 0.30, 55); this.noise(0.14, 0.26, 1200); }
  }
  block() { this.tone(520, 0.07, 'triangle', 0.16, 340); this.noise(0.05, 0.10, 4200); }
  jump() { this.tone(280, 0.12, 'sine', 0.12, 520); }
  ko() {
    this.tone(70, 0.7, 'sawtooth', 0.34, 30);
    this.noise(0.6, 0.34, 900);
    this.tone(140, 0.5, 'square', 0.18, 40);
  }
  special() {
    this.tone(880, 0.22, 'sawtooth', 0.16, 220);
    this.noise(0.25, 0.20, 3000);
  }
  round() { this.tone(440, 0.12, 'triangle', 0.22); setTimeout(() => this.tone(660, 0.18, 'triangle', 0.22), 120); }
  click() { this.tone(700, 0.05, 'square', 0.12); }

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const bass = [55, 0, 55, 0, 65.4, 0, 49, 0, 55, 0, 55, 0, 73.4, 0, 82.4, 0];
    this.musicTimer = setInterval(() => {
      if (!this.musicOn || !this.ctx) return;
      const b = bass[this.step % bass.length];
      if (b) this.tone(b, 0.22, 'triangle', 0.14);
      if (this.step % 4 === 0) this.noise(0.05, 0.10, 900);
      if (this.step % 8 === 6) this.tone(330, 0.08, 'square', 0.05, 440);
      this.step++;
    }, 170);
  }

  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
}
