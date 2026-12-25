export class AudioBus {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
  }

  ensure() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.22;
    this.master.connect(this.ctx.destination);
  }

  resume() {
    this.ensure();
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  tone(freq, dur, type, gain, slide) {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, gain, hp) {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx) return;
    const n = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = hp;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start();
  }

  shot() {
    this.noise(0.09, 0.7, 400);
    this.tone(180, 0.08, "square", 0.12, 70);
  }

  enemyShot() {
    this.noise(0.07, 0.28, 500);
    this.tone(140, 0.06, "sawtooth", 0.05, 60);
  }

  hit() {
    this.tone(880, 0.05, "triangle", 0.08, 420);
  }

  hurt() {
    this.tone(90, 0.16, "sawtooth", 0.12, 50);
  }

  reload() {
    this.tone(240, 0.08, "square", 0.05, 180);
    setTimeout(() => this.tone(320, 0.07, "square", 0.05, 200), 280);
  }

  step() {
    this.noise(0.04, 0.08, 200);
  }

  ui() {
    this.tone(520, 0.06, "triangle", 0.05, 640);
  }

  objective() {
    this.tone(440, 0.12, "triangle", 0.07, 660);
    setTimeout(() => this.tone(660, 0.16, "triangle", 0.07, 880), 90);
  }
}
