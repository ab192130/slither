/**
 * SLITHER AUDIO ENGINE
 * Minimalist, tactile sound design: organic acoustic pings, deep 808 sub-bass,
 * micro haptic clicks, and warm generative cinematic ambient soundscape.
 *
 * Three profiles. QUIET (default) is for a shared room: nothing loops, nothing
 * plays unprompted, and a cue exists only where the screen cannot carry it.
 */

const SOUND_PROFILES = ['off', 'quiet', 'full'];
const QUIET_TRIM = 0.6; // bus gain in the quiet profile, about -4.5 dB
const EMBER_MIX = 0.112; // ember crackle inside the boost loop, tuned by ear

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.profile = 'quiet';
    this.sfxEnabled = true;
    this.ambientChoice = null; // null = follow the profile
    this.ambientEnabled = false;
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
    this.boostLoop = null;
    this.noise = null;
    this.rumble = null;
    this.crackle = null;
    this.ambientDuck = 1; // sustained dip while the boost engine is running

    // Pure harmonious pentatonic frequencies for organic glass/marimba notes
    this.notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00];

    // Deterministic round-robin pitch variation — never random (sounds sloppy).
    this.variationCounters = {};
    this.eatRepeat = 0;
    this.lastRivalEatAt = 0;

    this.loadPrefs();
  }

  // --- PROFILE & PREFERENCES ---

  get isQuiet() {
    return this.profile === 'quiet';
  }

  get isFull() {
    return this.profile === 'full';
  }

  loadPrefs() {
    try {
      const profile = localStorage.getItem('slither_sound');
      if (SOUND_PROFILES.includes(profile)) this.profile = profile;
      const ambient = localStorage.getItem('slither_ambient');
      if (ambient !== null) this.ambientChoice = ambient === '1';
    } catch (e) {}
    this.sfxEnabled = this.profile !== 'off';
    this.ambientEnabled = this.ambientChoice ?? this.isFull;
  }

  savePref(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  sfxLevel() {
    if (!this.sfxEnabled) return 0;
    return this.sfxVolume * (this.isQuiet ? QUIET_TRIM : 1);
  }

  setProfile(profile) {
    if (!SOUND_PROFILES.includes(profile)) return;
    this.profile = profile;
    this.sfxEnabled = profile !== 'off';
    this.savePref('slither_sound', profile);
    if (profile !== 'full') this.stopBoost();
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxLevel(), this.ctx.currentTime, 0.05);
    }
    if (this.ambientChoice === null) this.applyAmbient(this.isFull);
  }

  cycleProfile(delta = 1) {
    const n = SOUND_PROFILES.length;
    const i = SOUND_PROFILES.indexOf(this.profile);
    this.setProfile(SOUND_PROFILES[(i + Math.sign(delta || 1) + n) % n]);
  }

  variation(key) {
    const seq = {
      click: [1, 1.03, 0.97, 1.06, 0.94],
      powerup: [1, 1.04, 0.96],
      turbo: [1, 1.05, 0.95],
      rival: [1, 1.06, 0.95, 1.03]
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
      this.sfxGain.gain.setValueAtTime(this.sfxLevel(), this.ctx.currentTime);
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

  // An explicit user choice: it outlives later profile changes.
  setAmbientEnabled(val) {
    this.ambientChoice = !!val;
    this.savePref('slither_ambient', val ? '1' : '0');
    this.applyAmbient(!!val);
  }

  applyAmbient(val) {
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
    const base = this.ambientVolume * this.ambientDuck;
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
    if (this.isQuiet) return; // the menu confirm already answered the press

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
    if (this.isQuiet) {
      // One short sine, capped low so a long combo never turns shrill.
      const note = this.notes[Math.max(0, Math.min(4, combo - 1))];
      this.tone({ from: note, dur: 0.12, peak: 0.14 });
      return;
    }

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

  // A rival agent taking a mote: low, muted and globally rate-limited, so
  // busy sessions never turn the arena into a bell tower. Distinct from the
  // player's rising chime — this says "someone else scored", not "you did".
  playRivalEat() {
    if (!this.sfxEnabled) return;
    const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (nowMs - this.lastRivalEatAt < 260) return;
    this.lastRivalEatAt = nowMs;
    this.ensureContext();
    if (!this.ctx) return;

    const v = this.variation('rival');
    if (this.isQuiet) {
      this.tone({ from: 196 * v, to: 150 * v, dur: 0.1, peak: 0.075, type: 'triangle' });
      return;
    }
    this.tone({ from: 261.63 * v, to: 220 * v, dur: 0.13, peak: 0.085, type: 'triangle' });
    this.tone({ from: 392 * v, to: 330 * v, dur: 0.11, peak: 0.045, delay: 0.05 });
  }

  // Solar Core / Super Entity chime (lush major chord arpeggio)
  playSuperEat() {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;
    if (this.isQuiet) {
      [523.25, 783.99].forEach((f, i) => this.tone({ from: f, dur: 0.18, peak: 0.09, delay: i * 0.06 }));
      return;
    }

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
    if (this.isQuiet) {
      this.tone({ from: 260, to: 390, dur: 0.14, peak: 0.09, attack: 0.02 });
      return;
    }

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

  // --- BOOST VOICE: air in and out, a muffled hiss-free rush while held ---

  sfxReady(level = 1) {
    if (!this.sfxEnabled || level <= 0) return false;
    this.ensureContext();
    return !!this.ctx;
  }

  noiseBuffer() {
    if (this.noise) return this.noise;
    const len = Math.floor(this.ctx.sampleRate * 2);
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return this.noise;
  }

  // Brown noise: energy sits low, so a long hold rushes instead of hissing.
  rumbleBuffer() {
    if (this.rumble) return this.rumble;
    const len = Math.floor(this.ctx.sampleRate * 3);
    this.rumble = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.rumble.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    // Tilt both ends to zero so the loop point never clicks.
    const head = data[0];
    const drift = data[len - 1] - head;
    for (let i = 0; i < len; i++) data[i] -= head + drift * (i / (len - 1));
    return this.rumble;
  }

  // Sparse, uneven little pops with a few louder ones: embers, not static.
  crackleBuffer() {
    if (this.crackle) return this.crackle;
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * 4);
    this.crackle = this.ctx.createBuffer(1, len, rate);
    const data = this.crackle.getChannelData(0);
    let at = 0;
    while (true) {
      at += Math.floor(rate * (0.012 + Math.random() * Math.random() * 0.14));
      const size = Math.floor(rate * (0.0015 + Math.random() * 0.005));
      if (at + size >= len) break;
      const amp = 0.18 + Math.pow(Math.random(), 3) * 0.82;
      for (let i = 0; i < size; i++) {
        data[at + i] += (Math.random() * 2 - 1) * amp * Math.pow(1 - i / size, 3);
      }
    }
    return this.crackle;
  }

  // One filtered-noise gesture: the filter sweep carries the direction.
  airSweep({ from, to, dur, peak, attack = 0.012, delay = 0, type = 'bandpass', q = 0.9 }) {
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer();
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.setValueAtTime(q, t);
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t, Math.random());
    src.stop(t + dur + 0.02);
  }

  tone({ from, to = from, dur, peak, attack = 0.008, delay = 0, type = 'sine' }) {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // Ignition: sub thump under an upward rush of air.
  playBoostIgnite(level = 1) {
    if (!this.sfxReady(level)) return;
    const v = this.variation('turbo');
    if (this.isQuiet) {
      this.tone({ from: 130 * v, to: 55 * v, dur: 0.12, peak: 0.16 * level });
      return;
    }
    this.tone({ from: 150 * v, to: 46 * v, dur: 0.2, peak: 0.24 * level });
    this.airSweep({ from: 380 * v, to: 3200 * v, dur: 0.22, peak: 0.2 * level, attack: 0.04 });
  }

  // Sustain: looping muffled rush + ember crackle + sub + faint hum.
  // Safe to call every frame.
  // Full profile only: a held loop is what wears a room out.
  driveBoost(energy = 1, low = 0, level = 1) {
    if (!this.isFull || !this.sfxReady(level)) {
      this.stopBoost();
      return;
    }
    if (!this.boostLoop) this.startBoostLoop();
    const n = this.boostLoop;
    // Only schedule automation when something audibly changed.
    const key = `${Math.round(energy * 50)}|${Math.round(low * 20)}|${level}`;
    if (n.key === key) return;
    n.key = key;
    const t = this.ctx.currentTime;
    n.out.gain.setTargetAtTime(level, t, 0.035);
    n.air.frequency.setTargetAtTime(240 + 280 * energy, t, 0.08);
    // The flame burns thinner and slower as the tank empties.
    n.embers.gain.setTargetAtTime(EMBER_MIX * (0.55 + 0.45 * energy), t, 0.08);
    n.pops.playbackRate.setTargetAtTime(0.75 + 0.35 * energy, t, 0.08);
    n.sub.frequency.setTargetAtTime(46 + 18 * energy, t, 0.08);
    n.hum.frequency.setTargetAtTime(92 + 36 * energy, t, 0.08);
    // Sputter: tremolo speeds up and deepens as the tank runs dry.
    n.lfo.frequency.setTargetAtTime(7 + 8 * low, t, 0.05);
    n.depth.gain.setTargetAtTime(0.4 * low, t, 0.05);
    n.pulse.gain.setTargetAtTime(1 - 0.4 * low, t, 0.05);
  }

  startBoostLoop() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const gainNode = (value, target) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(value, t);
      g.connect(target);
      return g;
    };

    const out = gainNode(0.0001, this.sfxGain);
    const pulse = gainNode(1, out);

    const noise = ctx.createBufferSource();
    noise.buffer = this.rumbleBuffer();
    noise.loop = true;
    const air = ctx.createBiquadFilter();
    air.type = 'lowpass';
    air.Q.setValueAtTime(1.1, t);
    air.frequency.setValueAtTime(520, t);
    noise.connect(air);
    air.connect(gainNode(0.2, pulse));
    // A slow sway of the cutoff keeps the rush alive instead of static.
    const sway = ctx.createOscillator();
    sway.frequency.setValueAtTime(1.7, t);
    const swayDepth = ctx.createGain();
    swayDepth.gain.setValueAtTime(70, t);
    sway.connect(swayDepth);
    swayDepth.connect(air.frequency);

    const pops = ctx.createBufferSource();
    pops.buffer = this.crackleBuffer();
    pops.loop = true;
    // Band-limited on both sides: warm snaps, no glassy top end.
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'highpass';
    warmth.frequency.setValueAtTime(420, t);
    const soften = ctx.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.setValueAtTime(2400, t);
    const embers = gainNode(EMBER_MIX, pulse);
    pops.connect(warmth);
    warmth.connect(soften);
    soften.connect(embers);

    const osc = (type, freq, level) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      o.connect(gainNode(level, pulse));
      return o;
    };
    const sub = osc('sine', 62, 0.075);
    const hum = osc('triangle', 124, 0.016);

    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(7, t);
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, t);
    lfo.connect(depth);
    depth.connect(pulse.gain);

    const sources = [noise, sway, pops, sub, hum, lfo];
    sources.forEach(s => s.start(t));
    this.boostLoop = { out, pulse, air, pops, embers, sub, hum, lfo, depth, sources, key: '' };
    this.setAmbientDuck(0.5);
  }

  stopBoost(fade = 0.12) {
    const n = this.boostLoop;
    if (!n) return;
    this.boostLoop = null;
    const t = this.ctx.currentTime;
    n.out.gain.cancelScheduledValues(t);
    n.out.gain.setValueAtTime(n.out.gain.value, t);
    n.out.gain.linearRampToValueAtTime(0, t + fade);
    n.sources[0].onended = () => n.out.disconnect();
    n.sources.forEach(s => s.stop(t + fade + 0.02));
    this.setAmbientDuck(1);
  }

  setAmbientDuck(factor) {
    this.ambientDuck = factor;
    if (!this.ctx || !this.ambientGain) return;
    const g = this.ambientGain.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(this.ambientVolume * factor, t, 0.12);
  }

  // Release: the same air, falling away.
  playBoostRelease(level = 1) {
    if (!this.isFull || !this.sfxReady(level)) return;
    this.airSweep({ from: 2200, to: 260, dur: 0.26, peak: 0.13 * level });
  }

  // Quiet stand-in for the sputtering loop: one tick as the tank runs low.
  playBoostLow(level = 1) {
    if (!this.isQuiet || !this.sfxReady(level)) return;
    this.tone({ from: 330, to: 260, dur: 0.06, peak: 0.07 * level, type: 'triangle' });
  }

  // Flameout: two dry coughs and a dropping body tone.
  playBoostEmpty(level = 1) {
    if (!this.sfxReady(level)) return;
    if (this.isQuiet) {
      this.tone({ from: 160, to: 70, dur: 0.16, peak: 0.14 * level });
      return;
    }
    this.airSweep({ from: 900, to: 220, dur: 0.07, peak: 0.2 * level, type: 'lowpass' });
    this.airSweep({ from: 600, to: 150, dur: 0.12, peak: 0.14 * level, delay: 0.1, type: 'lowpass' });
    this.tone({ from: 170, to: 55, dur: 0.24, peak: 0.16 * level });
  }

  // Denied: two dull ticks, clearly "not yet".
  playBoostDenied(level = 1) {
    if (!this.sfxReady(level)) return;
    if (this.isQuiet) {
      this.tone({ from: 170, to: 120, dur: 0.05, peak: 0.07 * level, type: 'triangle' });
      return;
    }
    [0, 0.075].forEach(delay => {
      this.tone({ from: 190, to: 120, dur: 0.05, peak: 0.11 * level, delay, type: 'triangle' });
    });
  }

  // Ready: one quiet ping.
  playBoostReady(level = 1) {
    if (!this.isFull || !this.sfxReady(level)) return;
    this.tone({ from: 740, to: 988, dur: 0.14, peak: 0.045 * level, attack: 0.02 });
  }

  // Death has a distinct voice for every cause — the player learns what killed them.
  playDeath(reason = 'wall') {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;
    if (this.isQuiet) {
      if (reason === 'time') this.tone({ from: 440, to: 330, dur: 0.35, peak: 0.08, attack: 0.02 });
      else this.tone({ from: 110, to: 45, dur: 0.28, peak: 0.22 });
      return;
    }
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
    if (this.isQuiet) return; // the arena reticle carries the warning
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
    if (this.isQuiet) return; // the fading reticle carries the relief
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
    if (this.isQuiet) return; // pickups and death keep their single cue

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
    if (this.isQuiet) {
      [440, 554.37].forEach((f, i) => this.tone({ from: f, dur: 0.14, peak: 0.07, delay: i * 0.07 }));
      return;
    }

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
