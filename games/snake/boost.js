/**
 * SLITHER BOOST SYSTEM
 * Turbo as a sequence of readable phases:
 * ignition → sustain → low energy → release / flameout → recharge → ready.
 *
 * Speed changes instantly (steering precision first); only the presentation ramps.
 * Owns input intent, energy, envelopes, boost visuals and the matching audio cues.
 */

const BOOST_FX = {
  drain: 45,            // energy per second while boosting
  regen: 20,            // energy per second while idle
  low: 25,              // below this the exhaust breaks up and the engine sputters
  attack: 0.09,         // visual ramp-in, seconds
  releaseRamp: 0.18,    // visual ramp-out, seconds
  ignite: 0.22,         // rear half-ring lifetime
  flick: 0.24,          // tongue flick on ignition
  wave: 0.32,           // head-to-tail compression wave
  deniedCooldown: 0.3,
  retapWindow: 0.5,     // quick re-taps get a smaller spring and ring
  fatigueStep: 0.7,     // each recent ignition makes the next one this much quieter
  fatigueFloor: 0.3,
  fatigueRecovery: 2.5  // seconds to forget one ignition
};

class BoostSystem {
  constructor(game) {
    this.game = game;
    this.clock = 0;
    this.heat = 0; // recent ignitions; survives restarts on purpose
    this.clearState();
  }

  clearState() {
    this.held = false;
    this.fx = 0;
    this.heldTime = 0;
    this.sinceIgnite = Infinity;
    this.sinceRelease = Infinity;
    this.releaseStrength = 0;
    this.igniteStrength = 1;
    this.deniedCooldown = 0;
    this.wasReady = true;
  }

  // Silent hard stop: pause, death, restart and menu own the mix at that moment.
  reset() {
    this.game.isBoosting = false;
    this.game.boostReadyFlash = 0;
    this.clearState();
    this.wasReady = this.game.boostEnergy > BOOST_THRESHOLD;
    window.soundEngine.stopBoost(0.05);
  }

  // --- INPUT ---

  // Engaging needs a fresh press. Key auto-repeat and a held key after a
  // flameout never re-ignite on their own.
  press() {
    const game = this.game;
    if (this.held || game.state !== 'PLAYING') return;
    this.held = true;
    if (game.boostEnergy > BOOST_THRESHOLD) this.ignite();
    else this.deny();
  }

  release() {
    this.held = false;
    if (!this.game.isBoosting) return;
    this.game.isBoosting = false;
    // A short tap releases quietly; a long burn lets out the full breath.
    this.releaseStrength = Math.max(0.3, Math.min(1, this.heldTime / 0.35));
    this.sinceRelease = 0;
    window.soundEngine.stopBoost(0.12);
    window.soundEngine.playBoostRelease(this.releaseStrength * this.game.tuning.boostAudio);
  }

  // --- TRANSITIONS ---

  ignite() {
    const game = this.game;
    this.igniteStrength = this.sinceIgnite < BOOST_FX.retapWindow ? 0.55 : 1;
    this.sinceIgnite = 0;
    this.sinceRelease = Infinity;
    this.heldTime = 0;
    game.isBoosting = true;

    const fresh = Math.max(BOOST_FX.fatigueFloor, Math.pow(BOOST_FX.fatigueStep, this.heat));
    this.heat = Math.min(4, this.heat + 1);
    window.soundEngine.playBoostIgnite(fresh * game.tuning.boostAudio);
    if (game.snake.length > 0) {
      const c = game.cellSize;
      game.applyImpact('turbo', (game.snake[0].x + 0.5) * c, (game.snake[0].y + 0.5) * c, game.dir);
    }
    game.boostUsesCount++;
    if (game.boostUsesCount >= 5) game.unlockAchievement('ach_turbo');
  }

  flameOut() {
    const game = this.game;
    game.isBoosting = false;
    this.releaseStrength = 0.6;
    this.sinceRelease = 0;

    window.soundEngine.stopBoost(0.04);
    window.soundEngine.playBoostEmpty(game.tuning.boostAudio);

    const tail = game.snake[game.snake.length - 1];
    if (tail) {
      const c = game.cellSize;
      game.particles.spawnEvaporate((tail.x + 0.5) * c, (tail.y + 0.5) * c, '#71717a');
    }
    if (game.impactEnabled) game.pulseHaptics('boostEmpty');
    this.shakeGauge(3);
  }

  deny() {
    if (this.deniedCooldown > 0) return;
    this.deniedCooldown = BOOST_FX.deniedCooldown;
    window.soundEngine.playBoostDenied(this.game.tuning.boostAudio);
    if (this.game.impactEnabled) this.game.pulseHaptics('boostDenied');
    this.shakeGauge(2);

    // Point at the activation threshold: that is what the player is waiting for.
    const gauge = this.game.hudEls && this.game.hudEls['boost-gauge'];
    const tick = gauge && gauge.querySelector('.boost-tick');
    if (tick && tick.animate) {
      tick.animate([
        { transform: 'scaleX(1)', background: '#ffffff' },
        { transform: 'scaleX(4)', background: '#f87171', offset: 0.35 },
        { transform: 'scaleX(1)', background: '#ffffff' }
      ], { duration: 260, easing: 'ease-out' });
    }
  }

  shakeGauge(px) {
    const gauge = this.game.hudEls && this.game.hudEls['boost-gauge'];
    if (!gauge || !gauge.animate || this.game.reducedMotion || !this.game.impactEnabled) return;
    gauge.animate(
      [0, -px, px, -px * 0.6, px * 0.3, 0].map(x => ({ transform: `translateX(${x}px)` })),
      { duration: 220, easing: 'ease-out' }
    );
  }

  // --- SIMULATION ---

  update(dt) {
    const game = this.game;
    this.clock += dt;
    this.sinceIgnite += dt;
    this.sinceRelease += dt;
    this.deniedCooldown = Math.max(0, this.deniedCooldown - dt);
    this.heat = Math.max(0, this.heat - dt / BOOST_FX.fatigueRecovery);

    if (game.isBoosting) {
      const before = game.boostEnergy;
      this.heldTime += dt;
      game.boostEnergy = Math.max(0, game.boostEnergy - BOOST_FX.drain * dt);
      if (game.boostEnergy <= 0) this.flameOut();
      else if (before >= BOOST_FX.low && game.boostEnergy < BOOST_FX.low) {
        window.soundEngine.playBoostLow(game.tuning.boostAudio);
      }
    } else {
      game.boostEnergy = Math.min(game.maxBoostEnergy, game.boostEnergy + BOOST_FX.regen * dt);
    }

    const rate = game.isBoosting ? dt / BOOST_FX.attack : -dt / BOOST_FX.releaseRamp;
    this.fx = Math.max(0, Math.min(1, this.fx + rate));

    // One ring and one soft ping when turbo becomes available again. Tracked
    // across frames so energy granted by pickups or agent telemetry counts too.
    const ready = game.boostEnergy > BOOST_THRESHOLD;
    if (ready && !this.wasReady && !game.isBoosting) {
      game.boostReadyFlash = 0.5;
      window.soundEngine.playBoostReady(game.tuning.boostAudio);
    }
    this.wasReady = ready;
    game.boostReadyFlash = Math.max(0, game.boostReadyFlash - dt);

    if (game.isBoosting) {
      window.soundEngine.driveBoost(
        game.boostEnergy / game.maxBoostEnergy, this.lowness(), game.tuning.boostAudio
      );
    }
  }

  // 0 above the low threshold, rising to 1 at empty.
  lowness() {
    return Math.max(0, Math.min(1, 1 - this.game.boostEnergy / BOOST_FX.low));
  }

  // --- RENDERING ---

  // Accessibility and impact settings scale motion; the tuner scales taste.
  amount() {
    return this.game.particles.motionScale * this.game.tuning.boost;
  }

  eased() {
    return this.fx * this.fx * (3 - 2 * this.fx);
  }

  // Grid falls away toward the edges. Drawn right after the grid, so walls,
  // pickups and hazards keep full contrast.
  drawFocus(ctx, w, h) {
    const a = Math.min(0.85, 0.7 * this.eased() * this.amount());
    if (a < 0.02) return;
    const g = ctx.createRadialGradient(
      w / 2, h / 2, Math.min(w, h) * 0.22, w / 2, h / 2, Math.hypot(w, h) / 2
    );
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, `rgba(0, 0, 0, ${a.toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // Speed lines in lanes beside the body. Time-based, so identical at any
  // refresh rate. Low energy thins them out and breaks them into dashes.
  drawStreaks(ctx, head, angle, cell, color) {
    const a = this.eased() * this.amount();
    if (a < 0.02) return;
    const low = this.lowness();
    const count = Math.round(12 * (1 - 0.5 * low));

    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1, cell * 0.06);
    if (low > 0) ctx.setLineDash([cell * 0.2, cell * 0.22]);
    const baseAlpha = ctx.globalAlpha;

    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1;
      const lane = side * cell * (0.64 + ((i * 0.618) % 1) * 1.05);
      const phase = (this.clock * (2.4 + (i % 3) * 0.55) + i * 0.381) % 1;
      const x = cell * 0.5 - phase * cell * 4.4;
      const length = cell * (0.8 + ((i * 0.754) % 1) * 1.2) * Math.min(1.4, a) * (1 - 0.45 * low);
      ctx.globalAlpha = baseAlpha * Math.sin(Math.PI * phase) * Math.min(1, a) * 0.55;
      ctx.beginPath();
      ctx.moveTo(x, lane);
      ctx.lineTo(x - length, lane);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Body thins under load, then a compression wave runs head → tail on release.
  radiusScale(seg, len) {
    const k = this.amount();
    let s = 1 - 0.12 * this.eased() * k;
    const p = this.sinceRelease / BOOST_FX.wave;
    if (p < 1) {
      const d = (seg - p) / Math.max(0.12, 1.2 / len);
      s += 0.24 * Math.exp(-d * d) * (1 - p * 0.5) * this.releaseStrength * k;
    }
    return s;
  }

  // One soft light travelling head → tail while boosting.
  drawPulse(ctx, points, cell) {
    const a = Math.min(1, this.eased() * this.amount());
    const q = (this.clock * 2.6) % 1.3; // the 0.3 overshoot is a short rest
    if (a < 0.02 || q > 1 || points.length < 2) return;

    const at = q * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(at));
    const from = points[i];
    const to = points[i + 1];
    // Never interpolate across a portal wrap.
    const near = Math.hypot(to.x - from.x, to.y - from.y) < cell * 2.4;
    const t = near ? at - i : 0;
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    const r = from.radius * 2.2;

    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255, 255, 255, ${(0.55 * a * Math.sin(Math.PI * q)).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Stretch on ignition with a damped spring, brief squash on release.
  headScale() {
    let s = 0.12 * this.eased();
    if (this.sinceIgnite < 0.4) {
      s += 0.2 * this.igniteStrength * Math.exp(-this.sinceIgnite * 14) * Math.cos(this.sinceIgnite * 28);
    }
    if (this.sinceRelease < BOOST_FX.releaseRamp) {
      s -= 0.12 * this.releaseStrength * Math.sin(Math.PI * this.sinceRelease / BOOST_FX.releaseRamp);
    }
    s *= this.amount();
    return { x: 1 + s, y: 1 - s * 0.6 };
  }

  // One quick, fine white tongue flick on ignition only.
  // Head-local context, drawn before the head so the root stays hidden.
  drawTongue(ctx, headRadius, cell) {
    if (this.sinceIgnite >= BOOST_FX.flick || this.amount() <= 0) return;
    const out = Math.sin(Math.PI * this.sinceIgnite / BOOST_FX.flick);
    const split = headRadius + cell * 0.2 * out;
    const prong = cell * 0.11 * out;

    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1, cell * 0.045);
    ctx.beginPath();
    ctx.moveTo(headRadius * 0.8, 0);
    ctx.lineTo(split, 0);
    ctx.lineTo(split + prong, -prong * 0.6);
    ctx.moveTo(split, 0);
    ctx.lineTo(split + prong, prong * 0.6);
    ctx.stroke();
    ctx.restore();
  }

  // Rear half-ring at ignition. Expects the head-local, rotated context.
  drawIgnition(ctx, cell) {
    if (this.sinceIgnite >= BOOST_FX.ignite) return;
    const p = this.sinceIgnite / BOOST_FX.ignite;
    const a = (1 - p) * 0.8 * this.igniteStrength * Math.min(1, this.amount());
    if (a < 0.02) return;
    const out = 1 - Math.pow(1 - p, 3);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1, cell * 0.12 * (1 - p));
    ctx.beginPath();
    ctx.arc(-cell * 0.1, 0, cell * (0.55 + 1.4 * out), Math.PI * 0.6, Math.PI * 1.4);
    ctx.stroke();
    ctx.restore();
  }
}

window.BoostSystem = BoostSystem;
