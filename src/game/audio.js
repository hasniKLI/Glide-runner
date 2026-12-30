export class GameAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.rumble = null;
    this.rumbleGain = null;
    this.enabled = true;
    this.musicTimer = 0;
    this.clipDest = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? 0.22 : 0.0001;
    this.master.connect(this.ctx.destination);
    this.clipDest = this.ctx.createMediaStreamDestination();
    this.master.connect(this.clipDest);
    this.startRumble();
  }

  setMuted(muted) {
    this.enabled = !muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0.0001 : 0.22, this.ctx.currentTime, 0.03);
    }
  }

  captureTracks() {
    return this.clipDest ? this.clipDest.stream.getAudioTracks() : [];
  }

  startRumble() {
    if (!this.ctx || this.rumble) return;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    this.rumbleGain = this.ctx.createGain();
    this.rumbleGain.gain.value = 0.0001;
    src.connect(filter);
    filter.connect(this.rumbleGain);
    this.rumbleGain.connect(this.master);
    src.start();
    this.rumble = src;
  }

  setRumble(amount) {
    if (!this.rumbleGain || !this.ctx) return;
    const v = Math.max(0.0001, Math.min(0.55, amount));
    this.rumbleGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.08);
  }

  tickMusic(dt, playing) {
    if (!this.ctx || !this.enabled || !playing) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 0.42;
    const notes = [196, 247, 294, 330, 294, 247];
    const n = notes[Math.floor(performance.now() / 420) % notes.length];
    this.beep(n, 0.18, 'triangle', 0.045);
  }

  beep(freq, dur, type = 'square', gain = 0.18, slide = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  coin() {
    this.beep(880, 0.09, 'triangle', 0.16, 420);
  }

  jump() {
    this.beep(320, 0.12, 'sine', 0.14, 180);
  }

  lane() {
    this.beep(240, 0.06, 'square', 0.06);
  }

  snowball() {
    this.beep(180, 0.16, 'sawtooth', 0.1, -60);
  }

  boom() {
    this.beep(90, 0.35, 'sawtooth', 0.28, -50);
    this.beep(50, 0.4, 'square', 0.18);
  }

  crash() {
    this.beep(140, 0.22, 'square', 0.2, -80);
  }

  boost() {
    this.beep(420, 0.2, 'triangle', 0.16, 300);
  }

  smash() {
    this.beep(200, 0.1, 'square', 0.12, -90);
  }

  over() {
    this.beep(220, 0.4, 'sawtooth', 0.18, -140);
  }
}
