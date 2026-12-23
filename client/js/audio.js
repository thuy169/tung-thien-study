// Procedural ambience + UI sounds with Web Audio (no audio files to ship).
export class AudioEngine {
  constructor() { this.ctx = null; this.volume = 0.7; this.outdoor = 0; this.fanOn = true; }

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = this.volume; this.master.connect(ctx.destination);

    const noise = (seconds, brown) => {
      const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
      const d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
      }
      return buf;
    };
    this.whiteBuf = noise(1, false);
    // wind: brown noise through a slowly modulated band-pass
    const wind = ctx.createBufferSource(); wind.buffer = noise(6, true); wind.loop = true;
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 0.6;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lfoG = ctx.createGain(); lfoG.gain.value = 260;
    lfo.connect(lfoG).connect(wf.frequency); lfo.start();
    wind.connect(wf).connect(this.windGain).connect(this.master); wind.start();
    // room tone: very low, muffled
    const room = ctx.createBufferSource(); room.buffer = noise(5, true); room.loop = true;
    const rf = ctx.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 180;
    this.roomGain = ctx.createGain(); this.roomGain.gain.value = 0;
    room.connect(rf).connect(this.roomGain).connect(this.master); room.start();
    // ceiling-fan hum
    const hum = ctx.createOscillator(); hum.type = 'sine'; hum.frequency.value = 96;
    this.humGain = ctx.createGain(); this.humGain.gain.value = 0;
    hum.connect(this.humGain).connect(this.master); hum.start();
    this.birdTimer = 2;
    // rain, water, insects: silent until nature() turns them up
    const loop = (type, f, q, brown) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise(4, brown); s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(this.master); s.start(); return g; };
    this.rainGain = loop('highpass', 1800, 0.5, false); this.waterGain = loop('bandpass', 520, 0.7, true); this.frogTimer = 1;
    this.bugGain = ctx.createGain(); this.bugGain.gain.value = 0; this.bugGain.connect(this.master);
    for (const [f, beat] of [[4200, 23], [4550, 29]]) { const o = ctx.createOscillator(), a = ctx.createGain(), p = ctx.createOscillator(), d = ctx.createGain(); o.frequency.value = f; p.frequency.value = beat; a.gain.value = d.gain.value = 0.5; p.connect(d).connect(a.gain); o.connect(a).connect(this.bugGain); o.start(); p.start(); }
  }

  setVolume(v) { this.volume = v; if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }

  /** outdoor: 0 = deep inside a room, 1 = in the courtyard. */
  update(dt, outdoor, indoorFans) {
    if (!this.ctx) return;
    this.outdoor += (outdoor - this.outdoor) * Math.min(1, dt * 2);
    const t = this.ctx.currentTime;
    this.windGain.gain.setTargetAtTime(0.05 + this.outdoor * 0.16, t, 0.3);
    this.roomGain.gain.setTargetAtTime((1 - this.outdoor) * 0.09, t, 0.3);
    this.humGain.gain.setTargetAtTime(indoorFans ? (1 - this.outdoor) * 0.006 : 0, t, 0.3);
    this.birdTimer -= dt;
    if (this.birdTimer <= 0) {
      this.birdTimer = 2.5 + Math.random() * 6;
      if (Math.random() < 0.35 + this.outdoor * 0.6) this.bird(0.02 + this.outdoor * 0.05);
    }
  }

  /** What is heard out of doors: rain and water 0..1, frogs where rice fields are, insects at night. Call it after update(). */
  nature(dt, { rain = 0, water = 0, field = false, night = false } = {}) {
    if (!this.ctx) return; const t = this.ctx.currentTime, o = this.outdoor;
    this.rainGain.gain.setTargetAtTime(rain * (0.012 + o * 0.05), t, 0.8); this.waterGain.gain.setTargetAtTime(water * o * 0.1, t, 0.8); this.bugGain.gain.setTargetAtTime(night && !rain ? o * 0.006 : 0, t, 1.5);
    if (field && (night || rain) && (this.frogTimer -= dt) <= 0) { this.frogTimer = 0.6 + Math.random() * 2.2; const f = 180 + Math.random() * 60; for (let i = 0, n = 3 + Math.floor(Math.random() * 4); i < n; i++) this.tone(f, 0.07, { type: 'sawtooth', vol: 0.03 * o, delay: i * 0.11, slide: 0.8 }); }
  }

  bird(vol) {
    const ctx = this.ctx; let t = ctx.currentTime + 0.01;
    const base = 2600 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.4), t + 0.06);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.12);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.15);
      t += 0.12 + Math.random() * 0.08;
    }
  }

  tone(freq, dur, { type = 'sine', vol = 0.12, delay = 0, slide = 0 } = {}) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }

  click() { this.tone(1800, 0.04, { vol: 0.05, type: 'triangle' }); }
  pop() { this.tone(620, 0.12, { vol: 0.08, slide: 1.8 }); }
  correct() { this.tone(660, 0.18, { vol: 0.1 }); this.tone(880, 0.22, { vol: 0.1, delay: 0.1 }); this.tone(1320, 0.3, { vol: 0.08, delay: 0.2 }); }
  wrong() { this.tone(220, 0.28, { vol: 0.09, type: 'triangle', slide: 0.7 }); }
  tick() { this.tone(1200, 0.03, { vol: 0.04, type: 'square' }); }
  /** Short random pentatonic phrase on a soft "piano". */
  piano() {
    const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
    let i = Math.floor(Math.random() * 4);
    for (let n = 0; n < 6; n++) {
      i = Math.max(0, Math.min(scale.length - 1, i + Math.floor(Math.random() * 5) - 2));
      const f = scale[i], d = n * 0.28;
      this.tone(f, 1.1, { vol: 0.09, type: 'triangle', delay: d });
      this.tone(f * 2, 0.5, { vol: 0.025, type: 'sine', delay: d });
    }
  }
  kick() { this.tone(140, 0.12, { vol: 0.16, type: 'sine', slide: 0.5 }); this.tone(900, 0.03, { vol: 0.03, type: 'triangle' }); }
  /** Ball bouncing on the floor (dribble). */
  bounce(vol = 1) { this.tone(95, 0.09, { vol: 0.13 * vol, type: 'sine', slide: 0.6 }); this.tone(420, 0.02, { vol: 0.02 * vol, type: 'triangle' }); }
  honk(moto = false) { const f = moto ? 520 : 390; this.tone(f, 0.18, { vol: 0.07, type: 'square' }); this.tone(f * 1.26, 0.18, { vol: 0.05, type: 'square' }); this.tone(f, 0.22, { vol: 0.07, type: 'square', delay: 0.26 }); this.tone(f * 1.26, 0.22, { vol: 0.05, type: 'square', delay: 0.26 }); }
  whistle() { this.tone(2400, 0.25, { vol: 0.06, type: 'sine' }); this.tone(2600, 0.5, { vol: 0.06, type: 'sine', delay: 0.3 }); }
  /** One beat of a petrol pump: motor hum and the tick of the counter. */
  /** Metal on metal, louder the faster (v in m/s). */
  crash(v = 8) {
    const k = Math.min(1, 0.25 + v / 22); this.tone(85, 0.3, { vol: 0.2 * k, type: 'sawtooth', slide: 0.4 }); this.tone(190, 0.16, { vol: 0.12 * k, type: 'square', slide: 0.5 }); for (let i = 0; i < 3; i++) this.tone(900 + Math.random() * 1700, 0.08 + 0.1 * Math.random(), { vol: 0.035 * k, type: 'triangle', delay: 0.04 + i * 0.05, slide: 0.7 });
    if (!this.ctx || !this.whiteBuf) return; const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(), t = this.ctx.currentTime; s.buffer = this.whiteBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(3800, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.35); g.gain.setValueAtTime(0.3 * k, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4); s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + 0.42);
  }
  pump() { this.tone(74, 0.3, { vol: 0.05, type: 'sawtooth' }); this.tone(148, 0.3, { vol: 0.02, type: 'triangle' }); this.tone(1500, 0.02, { vol: 0.03, type: 'square', delay: 0.05 }); this.tone(1500, 0.02, { vol: 0.03, type: 'square', delay: 0.18 }); }
  /** Snowball hitting something: short soft noise burst. */
  snow(vol = 1) {
    if (!this.ctx) return;
    const ctx = this.ctx, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    src.buffer = this.whiteBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.18);
    g.gain.setValueAtTime(0.28 * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    src.connect(f).connect(g).connect(this.master); src.start(t, Math.random() * 0.7, 0.22);
  }
  /** Jingle Bells refrain (1857, public domain) on little bells. */
  jingle(vol = 1) {
    const E = 659.3, G = 784, C = 523.3, D = 587.3, F = 698.5; let t = 0;
    for (const [f, d] of [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, 0.5], [E, 4], [F, 1], [F, 1], [F, 1.5], [F, 0.5], [F, 1], [E, 1], [E, 1], [E, 0.5], [E, 0.5], [E, 1], [D, 1], [D, 1], [E, 1], [D, 2], [G, 2]]) {
      this.tone(f, 0.7, { vol: 0.05 * vol, type: 'triangle', delay: t }); this.tone(f * 3, 0.25, { vol: 0.012 * vol, delay: t }); t += d * 0.24;
    }
  }
  step() {
    if (!this.ctx) return;
    const ctx = this.ctx, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.whiteBuf; f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 300; f.Q.value = 1.2;
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    src.connect(f).connect(g).connect(this.master); src.start(t, Math.random() * 0.8, 0.1);
  }
}
