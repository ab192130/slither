/**
 * SLITHER PARTICLE & MOTION SYSTEM
 * Ethereal micro-dust, razor-thin luminous shockwaves, smooth kinetic physics,
 * and high-fidelity optical camera damping / impact feedback.
 */

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];

    // --- Camera impact feedback ---
    this.trauma = 0;              // 0..1 — decays per SECOND (frame-rate independent)
    this.traumaDecay = 2.6;
    this.impulse = { x: 0, y: 0 }; // directional kick in pixels ("where it hit")
    this.zoom = 0;                // additive scale punch
    this.flash = { color: '#ffffff', alpha: 0, decay: 7 };
    this.vignette = { color: '239, 68, 68', alpha: 0, decay: 2.6 };
    this.chroma = 0;              // post-processing: chromatic aberration 0..1
    this.radial = 0;              // post-processing: radial ghost 0..1
    this.motionScale = 1;         // accessibility multiplier (0..1)
    this.time = 0;

    // Object pools — no per-pickup allocations, no GC micro-stutters.
    this.particlePool = [];
    this.shockwavePool = [];
    this.textPool = [];
    this.POOL_LIMIT = 600;
  }

  reset() {
    // Return live objects to their pools instead of letting them be collected.
    while (this.particles.length) this.recycleParticle(this.particles.pop());
    while (this.shockwaves.length) this.recycleShockwave(this.shockwaves.pop());
    while (this.floatingTexts.length) this.recycleText(this.floatingTexts.pop());
    this.clearFeedback();
  }

  clearFeedback() {
    this.trauma = 0;
    this.traumaDecay = 2.6;
    this.impulse.x = 0;
    this.impulse.y = 0;
    this.zoom = 0;
    this.flash.alpha = 0;
    this.vignette.alpha = 0;
    this.chroma = 0;
    this.radial = 0;
  }

  setMotionScale(v) {
    this.motionScale = Math.max(0, Math.min(1, v));
    if (this.motionScale === 0) this.clearFeedback();
  }

  // Classic cumulative shake energy, but time-based instead of per-frame.
  addTrauma(amount, decay = 2.6) {
    const a = amount * this.motionScale;
    if (a <= 0) return;
    if (this.trauma <= 0.001) this.traumaDecay = decay;
    else this.traumaDecay = Math.min(this.traumaDecay, decay);
    this.trauma = Math.min(1, this.trauma + a);
  }

  // Directional kick — communicates WHERE the impact came from.
  addImpulse(dx, dy, strength = 1) {
    const s = strength * this.motionScale;
    if (s <= 0) return;
    const len = Math.hypot(dx, dy) || 1;
    this.impulse.x += (dx / len) * s;
    this.impulse.y += (dy / len) * s;
    const m = Math.hypot(this.impulse.x, this.impulse.y);
    if (m > 14) {
      this.impulse.x = (this.impulse.x / m) * 14;
      this.impulse.y = (this.impulse.y / m) * 14;
    }
  }

  punchZoom(amount = 0.01) {
    this.zoom = Math.min(0.09, this.zoom + amount * this.motionScale);
  }

  // Chromatic split + radial ghost, decoded by the game's post-FX pass.
  addPostFx(chroma = 0.4, radial = 0.3) {
    const m = this.motionScale;
    this.chroma = Math.min(1, Math.max(this.chroma, chroma * m));
    this.radial = Math.min(1, Math.max(this.radial, radial * m));
  }

  // --- Pooled allocation helpers ---

  spawnParticle(data) {
    const p = this.particlePool.pop() || {};
    p.x = data.x; p.y = data.y;
    p.vx = data.vx; p.vy = data.vy;
    p.size = data.size; p.baseSize = data.size;
    p.color = data.color;
    p.life = data.life; p.maxLife = data.life;
    p.drag = data.drag;
    this.particles.push(p);
    return p;
  }

  recycleParticle(p) {
    if (this.particlePool.length < this.POOL_LIMIT) this.particlePool.push(p);
  }

  spawnShockwave(x, y, color = '#ffffff', maxRadius = 40, duration = 0.45) {
    const sw = this.shockwavePool.pop() || {};
    sw.x = x; sw.y = y;
    sw.radius = 4; sw.maxRadius = maxRadius;
    sw.color = color;
    sw.life = duration; sw.maxLife = duration;
    this.shockwaves.push(sw);
    return sw;
  }

  recycleShockwave(sw) {
    if (this.shockwavePool.length < this.POOL_LIMIT) this.shockwavePool.push(sw);
  }

  spawnFloatingText(x, y, text, color = '#ffffff', fontSize = 13) {
    const ft = this.textPool.pop() || {};
    ft.x = x; ft.y = y;
    ft.text = text; ft.color = color; ft.fontSize = fontSize;
    ft.vy = -1.2;
    ft.life = 0.75; ft.maxLife = 0.75;
    this.floatingTexts.push(ft);
    return ft;
  }

  recycleText(ft) {
    if (this.textPool.length < this.POOL_LIMIT) this.textPool.push(ft);
  }

  addFlash(color = '#ffffff', alpha = 0.2, decay = 6) {
    const a = alpha * this.motionScale;
    if (a > this.flash.alpha) {
      this.flash.color = color;
      this.flash.alpha = a;
      this.flash.decay = decay;
    }
  }

  addVignette(color = '239, 68, 68', alpha = 0.4, decay = 2.5) {
    const a = alpha * this.motionScale;
    if (a > this.vignette.alpha) {
      this.vignette.color = color;
      this.vignette.alpha = a;
      this.vignette.decay = decay;
    }
  }

  getShakeOffset(dt = 0) {
    if (dt > 0) this.time += dt;

    const active = this.trauma > 0.001 ||
      Math.abs(this.impulse.x) + Math.abs(this.impulse.y) > 0.01 ||
      this.zoom > 0.001 || this.chroma > 0.002 || this.radial > 0.002;
    if (!active) {
      this.trauma = 0;
      this.impulse.x = 0;
      this.impulse.y = 0;
      this.zoom = 0;
      this.chroma = 0;
      this.radial = 0;
    }

    const f = this.time;
    const power = Math.pow(this.trauma, 1.9);
    // Layered incommensurate waves = organic, non-repeating jitter (no per-frame RNG).
    const nx = Math.sin(f * 97.3) * 0.62 + Math.sin(f * 61.7 + 1.7) * 0.38;
    const ny = Math.cos(f * 83.9 + 0.6) * 0.62 + Math.cos(f * 53.1 + 2.3) * 0.38;
    const nr = Math.sin(f * 71.7 + 0.3) * 0.7 + Math.cos(f * 41.3) * 0.3;
    const maxOffset = 9;
    const maxAngle = 0.02;

    const out = {
      x: nx * maxOffset * power + this.impulse.x,
      y: ny * maxOffset * power + this.impulse.y,
      rot: nr * maxAngle * power,
      zoom: 1 + this.zoom
    };

    if (dt > 0) {
      this.trauma = Math.max(0, this.trauma - this.traumaDecay * dt);
      if (this.trauma === 0) this.traumaDecay = 2.6;
      const k = Math.exp(-9 * dt);
      this.impulse.x *= k;
      this.impulse.y *= k;
      this.zoom *= Math.exp(-11 * dt);
      this.chroma *= Math.exp(-7.5 * dt);
      this.radial *= Math.exp(-8.5 * dt);
      // Exponential flash decay scales with its own amplitude — tiny flashes
      // stay visible for a frame or two instead of being wiped instantly.
      this.flash.alpha *= Math.exp(-this.flash.decay * dt);
      if (this.flash.alpha < 0.002) this.flash.alpha = 0;
      this.vignette.alpha = Math.max(0, this.vignette.alpha - this.vignette.decay * dt);
    }
    return out;
  }

  // Luminous micro-burst on food/mote absorption
  spawnFoodBurst(x, y, color = '#ffffff', count = 18, speedMult = 1.0) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 2.8 + 0.8) * speedMult;
      const size = Math.random() * 2.2 + 0.8;
      const life = Math.random() * 0.4 + 0.45;

      this.spawnParticle({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        color,
        life,
        drag: 0.92
      });
    }

    // Delicate concentric light pulse
    this.spawnShockwave(x, y, color, 45 * speedMult, 0.4);
  }

  // Smooth stardust wake behind snake head during velocity/turbo
  spawnSpeedTrail(x, y, color = 'rgba(255, 255, 255, 0.5)') {
    this.spawnParticle({
      x: x + (Math.random() - 0.5) * 4,
      y: y + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 1.8 + 0.6,
      color,
      life: 0.35,
      drag: 0.93
    });
  }

  // Delicate evaporating motes when a pickup expires
  spawnEvaporate(x, y, color = '#ffffff') {
    for (let i = 0; i < 8; i++) {
      this.spawnParticle({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -Math.random() * 1.6 - 0.6,
        size: Math.random() * 1.6 + 0.8,
        color,
        life: 0.55,
        drag: 0.95
      });
    }
  }

  // Celebrate records with an ambient stardust ascension
  spawnConfetti(canvasWidth, canvasHeight) {
    for (let i = 0; i < 40; i++) {
      this.spawnParticle({
        x: canvasWidth * 0.5 + (Math.random() - 0.5) * 260,
        y: canvasHeight * 0.6 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 3.5,
        vy: -Math.random() * 4 - 1.5,
        size: Math.random() * 2.5 + 1.0,
        color: Math.random() > 0.5 ? '#f59e0b' : '#ffffff',
        life: 1.6,
        drag: 0.98
      });
    }
  }

  update(dt) {
    // Update Micro-Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.recycleParticle(this.particles.splice(i, 1)[0]);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.size = p.baseSize * (p.life / p.maxLife);
    }

    // Update Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.recycleShockwave(this.shockwaves.splice(i, 1)[0]);
        continue;
      }
      const progress = 1 - (sw.life / sw.maxLife);
      // Smooth cubic out expansion
      sw.radius = 4 + (sw.maxRadius - 4) * Math.sin(progress * Math.PI * 0.5);
    }

    // Update Floating Numerical Labels
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.recycleText(this.floatingTexts.splice(i, 1)[0]);
        continue;
      }
      ft.y += ft.vy;
      ft.vy *= 0.95;
    }
  }

  draw(ctx) {
    ctx.save();

    // 1. Draw Shockwave Rings
    for (let sw of this.shockwaves) {
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 1.2 * alpha;
      ctx.globalAlpha = alpha * 0.7;
      ctx.stroke();
    }

    // 2. Draw Luminous Micro-Particles
    for (let p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.4, p.size), 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Draw Clean Floating Labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let ft of this.floatingTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.globalAlpha = alpha;
      ctx.font = `600 ${ft.fontSize}px 'Inter', -apple-system, sans-serif`;
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }

    ctx.restore();
  }

  // Full-frame flash + colored edge vignette, drawn OUTSIDE the camera transform.
  drawScreenFx(ctx, w, h) {
    if (this.vignette.alpha <= 0.002 && this.flash.alpha <= 0.002) return;
    ctx.save();

    if (this.vignette.alpha > 0.002) {
      const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.16, w / 2, h / 2, w * 0.72);
      g.addColorStop(0, `rgba(${this.vignette.color}, 0)`);
      g.addColorStop(1, `rgba(${this.vignette.color}, ${this.vignette.alpha.toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    if (this.flash.alpha > 0.002) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, this.flash.alpha);
      ctx.fillStyle = this.flash.color;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }
}

window.ParticleSystem = ParticleSystem;
