/**
 * HIGGSFIELD CINEMATIC PARTICLE & MOTION SYSTEM
 * Ethereal micro-dust, razor-thin luminous shockwaves, smooth kinetic physics,
 * and high-fidelity optical camera damping.
 */

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.trauma = 0;
  }

  reset() {
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.trauma = 0;
  }

  addTrauma(amount) {
    this.trauma = Math.min(0.65, this.trauma + amount * 0.7);
  }

  getShakeOffset() {
    if (this.trauma <= 0.001) {
      this.trauma = 0;
      return { x: 0, y: 0, rot: 0 };
    }
    const power = Math.pow(this.trauma, 2.2);
    const maxOffset = 8.0; // Restrained, cinematic micro-shake
    const maxAngle = 0.015;

    const x = (Math.random() * 2 - 1) * maxOffset * power;
    const y = (Math.random() * 2 - 1) * maxOffset * power;
    const rot = (Math.random() * 2 - 1) * maxAngle * power;

    this.trauma = Math.max(0, this.trauma - 0.04);
    return { x, y, rot };
  }

  // Luminous micro-burst on food/mote absorption
  spawnFoodBurst(x, y, color = '#ffffff', count = 18, speedMult = 1.0) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 2.8 + 0.8) * speedMult;
      const size = Math.random() * 2.2 + 0.8;
      const life = Math.random() * 0.4 + 0.45;

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        baseSize: size,
        color,
        life,
        maxLife: life,
        drag: 0.92
      });
    }

    // Delicate concentric light pulse
    this.spawnShockwave(x, y, color, 45 * speedMult, 0.4);
  }

  // Smooth stardust wake behind snake head during velocity/turbo
  spawnSpeedTrail(x, y, color = 'rgba(255, 255, 255, 0.5)') {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 1.8 + 0.6,
      baseSize: 1.8,
      color,
      life: 0.35,
      maxLife: 0.35,
      drag: 0.93
    });
  }

  // Razor-thin light ring shockwave
  spawnShockwave(x, y, color = '#ffffff', maxRadius = 40, duration = 0.45) {
    this.shockwaves.push({
      x,
      y,
      radius: 4,
      maxRadius,
      color,
      life: duration,
      maxLife: duration
    });
  }

  // Delicate evaporating motes when a pickup expires
  spawnEvaporate(x, y, color = '#ffffff') {
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -Math.random() * 1.6 - 0.6,
        size: Math.random() * 1.6 + 0.8,
        baseSize: 1.6,
        color,
        life: 0.55,
        maxLife: 0.55,
        drag: 0.95
      });
    }
  }

  // Minimalist floating numerical feedback
  spawnFloatingText(x, y, text, color = '#ffffff', fontSize = 13) {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      fontSize,
      vy: -1.2,
      life: 0.75,
      maxLife: 0.75
    });
  }

  // Celebrate records with an ambient stardust ascension
  spawnConfetti(canvasWidth, canvasHeight) {
    for (let i = 0; i < 40; i++) {
      this.particles.push({
        x: canvasWidth * 0.5 + (Math.random() - 0.5) * 260,
        y: canvasHeight * 0.6 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 3.5,
        vy: -Math.random() * 4 - 1.5,
        size: Math.random() * 2.5 + 1.0,
        baseSize: 2.5,
        color: Math.random() > 0.5 ? '#f59e0b' : '#ffffff',
        life: 1.6,
        maxLife: 1.6,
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
        this.particles.splice(i, 1);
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
        this.shockwaves.splice(i, 1);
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
        this.floatingTexts.splice(i, 1);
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
}

window.ParticleSystem = ParticleSystem;
