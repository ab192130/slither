/**
 * SLITHER AUDIO ENGINE
 * Minimalist, tactile sound design: organic acoustic pings, deep 808 sub-bass,
 * micro haptic clicks, and warm generative cinematic ambient soundscape.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.ambientEnabled = true;
    this.masterVolume = 0.65;
    this.sfxVolume = 0.75;
    this.ambientVolume = 0.35;

    this.ambientGain = null;
    this.sfxGain = null;
    this.masterGain = null;

    this.isAmbientPlaying = false;
    this.ambientTimer = null;
    this.droneNodes = [];
    this.comboNodes = null;
    this.comboIntensity = 0;

    // Pure harmonious pentatonic frequencies for organic glass/marimba notes
    this.notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00];

    // Deterministic round-robin pitch variation — never random (sounds sloppy).
    this.variationCounters = {};
    this.eatRepeat = 0;
  }

  variation(key) {
    const seq = {
      click: [1, 1.03, 0.97, 1.06, 0.94],
      powerup: [1, 1.04, 0.96],
      turbo: [1, 1.05, 0.95]
    }[key] || [1];
    const i = (this.variationCounters[key] || 0) % seq.length;
    this.variationCounters[key] = i + 1;
    return seq[i];
  }

  resetEatVariation() {
    this.eatRepeat = 0;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master output
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // SFX bus
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      // Ambient bus
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(this.ambientVolume, this.ctx.currentTime);
      this.ambientGain.connect(this.masterGain);
    } catch (e) {
      console.warn('Web Audio not supported', e);
    }
  }

  ensureContext() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setSfxEnabled(val) {
    this.sfxEnabled = val;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(val ? this.sfxVolume : 0, this.ctx.currentTime, 0.05);
    }
  }

  setAmbientEnabled(val) {
    this.ambientEnabled = val;
    if (val) {
      if (!this.isAmbientPlaying) this.startAmbient();
    } else {
      this.stopAmbient();
    }
  }

  // Briefly dip the ambient bed so an impact transient cuts through the mix.
  duckAmbient(amount = 0.45, duration = 0.18) {
    if (!this.ctx || !this.ambientGain || !this.ambientEnabled) return;
    const now = this.ctx.currentTime;
    const base = this.ambientVolume;
    const g = this.ambientGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(base * (1 - Math.min(0.9, amount)), now + 0.02);
    g.setTargetAtTime(base, now + 0.04, Math.max(0.02, duration / 3));
  }

  // --- TACTILE STUDIO SFX ---

  // Tactile micro-click (like a Leica camera dial or Apple haptic tap)
  playTactileClick() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const v = this.variation('click');
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200 * v, now);
    osc.frequency.exponentialRampToValueAtTime(180 * v, now + 0.012);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.015);
  }

  // Console menu item navigation tick
  playMenuMove() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const v = this.variation('click');
    osc.type = 'sine';
    osc.frequency.setValueAtTime(850 * v, now);
    osc.frequency.exponentialRampToValueAtTime(320 * v, now + 0.018);

    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.022);
  }

  // Console menu selection confirmation
  playMenuSelect() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [523.25, 783.99].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);

      gain.gain.setValueAtTime(0.001, now + idx * 0.04);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.04 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.18);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.2);
    });
  }

  // Cinematic game start deployment riser
  playGameStart() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(65, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.45);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.45);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.25, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  // Organic glass / marimba chime on food collection (calm, satisfying, ASMR)
  playEat(combo = 1) {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Combo climbs a pentatonic ladder; at max it shimmers between the top notes
    // instead of repeating the same 440 Hz forever.
    let noteIdx = Math.min(this.notes.length - 1, combo - 1);
    if (combo >= 5) {
      noteIdx = 5 + (this.eatRepeat % 2);
      this.eatRepeat++;
    } else {
      this.eatRepeat = 0;
    }
    const fundamental = this.notes[noteIdx];

    // Primary bell tone
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(fundamental, now);

    // Warm soft attack, exponential release
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    // Subtle harmonic overtone (celestial chime feel)
    const overtone = this.ctx.createOscillator();
    const overGain = this.ctx.createGain();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(fundamental * 2.76, now);

    overGain.gain.setValueAtTime(0.001, now);
    overGain.gain.linearRampToValueAtTime(0.06, now + 0.006);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(this.sfxGain);
    overGain.connect(this.sfxGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.4);
    overtone.stop(now + 0.25);
  }

  // Solar Core / Super Entity chime (lush major chord arpeggio)
  playSuperEat() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const chord = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    chord.forEach((freq, idx) => {
      const now = this.ctx.currentTime + idx * 0.038;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.5);
    });
  }

  // Power-up activation (warm analog riser)
  playPowerup(type = 'default') {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    const v = this.variation('powerup');
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220 * v, now);
    osc.frequency.exponentialRampToValueAtTime(660 * v, now + 0.26);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.24);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  // Smooth Turbo Boost whoosh
  playTurbo() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    const v = this.variation('turbo');
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90 * v, now);
    osc.frequency.linearRampToValueAtTime(140 * v, now + 0.12);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  // Death has a distinct voice for every cause — the player learns what killed them.
  playDeath(reason = 'wall') {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (reason === 'hazard') {
      // Obsidian pylon: inharmonic metallic resonance with a fast attack.
      [318, 521, 743, 1109].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * (1 + (Math.random() - 0.5) * 0.012), now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.17 / (i + 1), now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6 - i * 0.08);
        o.connect(g);
        g.connect(this.sfxGain);
        o.start(now);
        o.stop(now + 0.65);
      });
      return;
    }

    if (reason === 'time') {
      // Frenzy timeout: cold descending minor third, slow freeze-out.
      [659.25, 493.88].forEach((f, i) => {
        const t = now + i * 0.14;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.15, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
        o.connect(g);
        g.connect(this.sfxGain);
        o.start(t);
        o.stop(t + 0.75);
      });
      return;
    }

    // wall = hard 808 kick / self = muffled dull thud
    const sharp = reason !== 'self';
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(sharp ? 120 : 84, now);
    osc.frequency.exponentialRampToValueAtTime(sharp ? 32 : 38, now + (sharp ? 0.7 : 0.36));
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(sharp ? 0.45 : 0.3, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (sharp ? 0.75 : 0.44));
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + (sharp ? 0.8 : 0.5));
  }

  // Imminent-collision warning — two short glass ticks, rising.
  playWarning() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [880, 1174.66].forEach((f, i) => {
      const t = now + i * 0.07;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(t);
      o.stop(t + 0.09);
    });
  }

  // Near-miss is a RELIEF cue, not a reward: downward, soft-attack, noise-led.
  // No rising chime — that would read as "pickup / achievement" to the player.
  playNearMiss(severity = 1) {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const s = Math.max(0.12, Math.min(1, severity));
    const dur = 0.14 + 0.09 * s;

    // Air moving past the head: band-passed noise sweeping DOWN only.
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t); // fade in and out
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(0.8, now);
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(380 + 600 * (1 - s), now + dur);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.06 * s, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(ng);
    ng.connect(this.sfxGain);
    src.start(now);
    src.stop(now + dur + 0.01);

    // Quiet non-pentatonic body tone — a low exhale, never a musical ping.
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    // Closer call = deeper exhale; distant call = lighter, higher one.
    osc.frequency.setValueAtTime(262 + (1 - s) * 90, now);
    osc.frequency.exponentialRampToValueAtTime(165 + (1 - s) * 70, now + dur * 0.9);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.03 * s, now + 0.04); // soft attack, no "plink"
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.02);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  // Short tactile impact transient — gives weight to every collision / pickup.
  // 'low' = death & heavy hits, 'bright' = pickups & boosts.
  playImpact(strength = 1, tone = 'low') {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const s = Math.max(0.2, Math.min(1.4, strength));
    const bright = tone === 'bright';

    // Sub transient with a fast pitch drop
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(bright ? 420 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(bright ? 130 : 42, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22 * s, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);

    // Filtered noise snap (pre-generated it would click; this decays linearly)
    const len = Math.floor(this.ctx.sampleRate * 0.09);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(bright ? 3200 : 1100, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 0.09);
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.1 * s, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.1);
  }

  // Subtle achievement ping
  playAchievement() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const sequence = [440, 554.37, 659.25, 880];
    sequence.forEach((freq, idx) => {
      const now = this.ctx.currentTime + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.4);
    });
  }

  // --- GENERATIVE CINEMATIC AMBIENT SOUNDSCAPE ---
  startAmbient() {
    if (!this.ambientEnabled || this.isAmbientPlaying) return;
    this.ensureContext();
    if (!this.ctx) return;

    this.isAmbientPlaying = true;
    this.initDrone();
    this.setComboIntensity(this.comboIntensity);
  }

  stopAmbient() {
    this.isAmbientPlaying = false;
    this.droneNodes.forEach(node => {
      try {
        node.stop();
        node.disconnect();
      } catch (e) {}
    });
    this.droneNodes = [];
    this.stopComboLayer();
  }

  // Combo-driven octave layer: the soundscape accelerates with the streak.
  setComboIntensity(level = 0) {
    this.comboIntensity = Math.max(0, Math.min(1, level));
    if (!this.ctx || !this.ambientEnabled || !this.isAmbientPlaying) return;
    if (!this.comboNodes && this.comboIntensity > 0.02) this.initComboLayer();
    if (this.comboNodes) {
      this.comboNodes.gain.gain.setTargetAtTime(
        this.comboIntensity * 0.055, this.ctx.currentTime, 0.25
      );
    }
  }

  initComboLayer() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    const pulse = ctx.createGain();
    pulse.gain.setValueAtTime(0.6, now);
    gain.connect(pulse);
    pulse.connect(this.ambientGain);

    const oscs = [];
    [130.81, 196.00].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f * 2 + i * 0.4, now); // one octave above the drone
      o.connect(gain);
      o.start(now);
      oscs.push(o);
    });

    // LFO modulates a serial pulse gain, so the level automation stays clean.
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(3.2, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.4, now);
    lfo.connect(lfoGain);
    lfoGain.connect(pulse.gain);
    lfo.start(now);

    this.comboNodes = { gain, pulse, oscs, lfo, lfoGain };
  }

  stopComboLayer() {
    if (!this.comboNodes) return;
    const n = this.comboNodes;
    n.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch (e) {} });
    try { n.lfo.stop(); n.lfo.disconnect(); } catch (e) {}
    try { n.gain.disconnect(); n.pulse.disconnect(); n.lfoGain.disconnect(); } catch (e) {}
    this.comboNodes = null;
  }

  initDrone() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Minimalist ambient chord (C2, G2, C3 with soft lowpass filtering)
    const freqs = [65.41, 98.00, 130.81];

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq + (idx * 0.35), now); // micro-detune for warmth

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260 + (idx * 40), now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.065 / (idx + 1), now + 2.0);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientGain);

      osc.start(now);
      this.droneNodes.push(osc);
    });
  }

  setTempoScale(scale) {
    // Elegant, smooth no-op or subtle harmonic shift for ambient
  }
}

window.soundEngine = new SoundEngine();
