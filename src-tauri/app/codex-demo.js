/**
 * QUANTUM CODEX DEMO STAGE
 * A scripted mini arena that shows what a pickup actually does.
 *
 * CodexDemo runs the game's own step(), updateMagnetPull(), drawSnake() and
 * drawFoods() against its OWN state, so the demo cannot drift from gameplay.
 * It never touches the live run: no second CyberSnakeGame, no sound, score,
 * achievements, storage, HUD or announcements. The hooks those shared methods
 * call (handleEatFood, triggerDeath, unlockAchievement) are demo-local here.
 *
 * Must load after game.js (it borrows CyberSnakeGame.prototype methods).
 */

const DEMO_GRID = { w: 24, h: 12 };
const DEMO_STEP = 0.115;   // Normal pace (CyberSnakeGame.baseStepInterval)
const DEMO_FIXED_DT = 1 / 60;

const UP = [0, -1], DOWN = [0, 1], LEFT = [-1, 0], RIGHT = [1, 0];

// Scripts: grid cells, head first. `turns` are keyed by step number (1-based).
// A power-up's real duration is shown over `effectWindow` seconds so one loop
// stays short; the timer bar drains at that scaled rate. `timer: false` hides
// the bar for items without a duration.
const LAP = { snake: [[3, 6], [2, 6], [1, 6], [0, 6]], dir: RIGHT, turns: { 16: UP, 20: LEFT } };

const CODEX_DEMOS = {
  core: {
    ...LAP,
    timer: false,
    foods: [{ type: 'core', x: 8, y: 6 }, { type: 'core', x: 13, y: 6 }],
    spawns: [],
    length: 4.0,
    staticAt: 0.25,
    staticArrows: 'path',
    pathSteps: 9
  },
  solar: {
    ...LAP,
    timer: false,
    foods: [
      { type: 'solar', x: 10, y: 6 },
      { type: 'solar', x: 15, y: 9, age: 7.2 }  // late in its life: trembles, then dissolves
    ],
    spawns: [],
    length: 4.0,
    staticAt: 0.3,
    staticArrows: 'path',
    pathSteps: 7
  },
  flux: {
    powerup: 'freeze',
    snake: [[3, 6], [2, 6], [1, 6], [0, 6]],
    dir: RIGHT,
    foods: [{ type: 'flux', x: 7, y: 6 }],
    spawns: [],
    turns: { 14: DOWN, 17: LEFT },
    effectWindow: 3.0,
    length: 4.6,
    staticAt: 0.25,
    staticArrows: 'path',
    pathSteps: 10
  },
  magnet: {
    powerup: 'magnet',
    snake: [[3, 6], [2, 6], [1, 6], [0, 6]],
    dir: RIGHT,
    foods: [
      { type: 'magnet', x: 7, y: 6 },
      { type: 'core', x: 10, y: 3 },
      { type: 'solar', x: 12, y: 9 },
      { type: 'signal', x: 5, y: 10 },
      { type: 'flux', x: 12, y: 4 },   // power-up inside the radius: stays put
      { type: 'core', x: 22, y: 6 }    // outside the radius until the head closes in
    ],
    spawns: [{ at: 2.4, type: 'core', x: 7, y: 5 }], // pulled only after its birth animation
    turns: { 13: UP, 17: LEFT, 28: DOWN, 35: RIGHT },
    effectWindow: 4.2,
    length: 5.6,
    staticAt: 0.5,     // just after pickup: motes captured, not yet moved
    staticArrows: 'pull'
  },
  ghost: {
    powerup: 'ghost',
    snake: [[5, 6], [4, 6], [3, 6], [3, 7], [3, 8], [3, 9], [3, 10], [3, 11], [2, 11], [1, 11], [0, 11]],
    dir: RIGHT,
    foods: [{ type: 'ghost', x: 8, y: 6 }],
    spawns: [],
    // Small loop that cuts back through its own body, then out through the left wall.
    turns: { 4: UP, 6: LEFT, 8: DOWN, 13: LEFT, 38: UP, 46: RIGHT },
    effectWindow: 3.8,
    length: 5.6,
    staticAt: 0.82,    // head about to drop through its own body
    staticArrows: 'path',
    pathSteps: 13
  },
  signal: {
    ...LAP,
    timer: false,
    foods: [
      { type: 'signal', x: 7, y: 6, tool: 'Read' },
      { type: 'signal', x: 11, y: 6, tool: 'Edit' },
      { type: 'signal', x: 15, y: 6, tool: 'Bash' }
    ],
    spawns: [],
    length: 4.0,
    staticAt: 0.25,
    staticArrows: 'path',
    pathSteps: 13
  },
  hazard: {
    timer: false,
    expectDeath: true,
    // Starts phased: slips through the first pylon, the phase ends, the second one is fatal.
    preset: { powerup: 'ghost', window: 1.6 },
    snake: [[3, 6], [2, 6], [1, 6], [0, 6]],
    dir: RIGHT,
    foods: [],
    hazards: [[8, 6], [22, 6]],
    spawns: [],
    turns: {},
    length: 4.0,
    staticAt: 0.2,
    staticArrows: 'path',
    pathSteps: 19,
    staticPhase: 'off'   // the arrow ends on the fatal pylon
  }
};

const FOOD_COLORS = {
  core: '#ffffff', solar: '#f59e0b', flux: '#38bdf8', magnet: '#a855f7',
  ghost: 'rgba(255, 255, 255, 0.85)', signal: '#67e8f9'
};

class CodexDemo {
  constructor(game, type) {
    this.game = game; // read only: theme
    this.type = type;
    this.script = CODEX_DEMOS[type];
    this.gridWidth = DEMO_GRID.w;
    this.gridHeight = DEMO_GRID.h;
    this.cellSize = 20;
    this.mode = 'classic';
    this.state = 'PLAYING'; // drives sub-step interpolation in the shared drawSnake
    this.baseStepInterval = DEMO_STEP;
    this.isBoosting = false;
    this.hazards = [];
    this.combo = 1;
    this.comboTimer = 0;
    this.comboDuration = 1;
    this.boostReadyFlash = 0;
    this.boostEnergy = 100;
    this.tuning = { boost: 0 };
    this.particles = new ParticleSystem();
    this.boost = new BoostSystem(this); // never pressed: all boost visuals stay neutral
    this.reset();
  }

  get theme() { return this.game.theme; }

  reset() {
    const s = this.script;
    this.snake = s.snake.map(([x, y]) => ({ x, y }));
    this.prevSnake = this.snake.map(p => ({ x: p.x, y: p.y }));
    this.dir = { x: s.dir[0], y: s.dir[1] };
    this.inputQueue = [];
    this.headAngle = this.targetHeadAngle = Math.atan2(this.dir.y, this.dir.x);
    this.foods = s.foods.map(f => this.makeFood(f));
    this.hazards = (s.hazards || []).map(([x, y]) => ({ x, y, phase: 0 }));
    this.activePowerups = { speed: 0, freeze: 0, magnet: 0, ghost: 0 };
    this.resetMagnetPull();
    this.accumulatedTime = 0;
    this.lastInterval = 0;
    this.elapsedGameTime = 0;
    this.time = 0;
    this.steps = 0;
    this.nextSpawn = 0;
    this.effectStart = null;
    this.effectScale = 1;
    this.failed = false;
    this.dead = false;
    this.labelTimes = [];
    this.trail = [{ x: this.snake[0].x, y: this.snake[0].y }];
    this.particles.reset();
    if (s.preset) {
      const full = PICKUP_EFFECTS[s.preset.powerup].duration;
      this.activePowerups[s.preset.powerup] = full;
      this.effectScale = full / s.preset.window;
      this.effectStart = 0;
    }
  }

  makeFood({ type, x, y, age = 0, tool = 'Read' }) {
    const food = {
      x, y, type,
      lifetime: PICKUP_EFFECTS[type].lifetime,
      age,
      entryDuration: 0.45
    };
    if (type === 'signal') {
      const colors = (window.AgentLink && window.AgentLink.TOOL_COLORS) || {};
      food.tool = tool;
      food.color = colors[tool] || FOOD_COLORS.signal;
    }
    return food;
  }

  // Same order as CyberSnakeGame.update: timers, magnet, food aging, step.
  update(dt) {
    this.time += dt;
    this.elapsedGameTime += dt;
    this.particles.update(dt);

    const spawns = this.script.spawns;
    while (this.nextSpawn < spawns.length && this.time >= spawns[this.nextSpawn].at) {
      this.foods.push(this.makeFood(spawns[this.nextSpawn++]));
    }

    for (const k in this.activePowerups) {
      if (this.activePowerups[k] > 0) {
        this.activePowerups[k] = Math.max(0, this.activePowerups[k] - dt * this.effectScale);
      }
    }

    this.updateMagnetPull(dt);
    // Food lifecycle as in CyberSnakeGame.update: expire with an evaporate puff.
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      f.age += dt;
      if (f.age > f.lifetime) {
        const cell = this.cellSize;
        this.particles.spawnEvaporate((f.x + 0.5) * cell, (f.y + 0.5) * cell, f.color || FOOD_COLORS[f.type] || '#ffffff');
        this.foods.splice(i, 1);
      }
    }
    if (this.dead) return; // hold the collision frame until the loop restarts

    const interval = this.getCurrentInterval();
    this.headAngle = this.lerpAngle(this.headAngle, Math.atan2(this.dir.y, this.dir.x), Math.min(1, dt * 24));
    if (this.lastInterval && interval !== this.lastInterval) {
      this.accumulatedTime *= interval / this.lastInterval;
    }
    this.lastInterval = interval;

    this.accumulatedTime += dt;
    if (this.accumulatedTime >= interval) {
      this.accumulatedTime -= interval;
      const turn = this.script.turns[this.steps + 1];
      if (turn) this.inputQueue.push({ x: turn[0], y: turn[1] });
      this.steps++;
      this.step();
      if (!this.dead) this.trail.push({ x: this.snake[0].x, y: this.snake[0].y });
    }
  }

  // --- Demo-local hooks called by the shared game methods ---

  handleEatFood(food) {
    const effect = PICKUP_EFFECTS[food.type] || PICKUP_EFFECTS.core;
    if (effect.powerup) {
      this.activePowerups[effect.powerup] = effect.duration;
      this.effectStart = this.time;
      this.effectScale = effect.duration / this.script.effectWindow;
    } else if (food.type === this.type && this.effectStart === null) {
      this.effectStart = this.time;
    }
    const cell = this.cellSize;
    const x = (food.x + 0.5) * cell;
    const y = (food.y + 0.5) * cell;
    const color = food.color || FOOD_COLORS[food.type] || '#ffffff';
    this.particles.spawnFoodBurst(x, y, color, 12, 0.7);
    // Magnet arrivals land 0.06s apart at the head: stack their labels instead of overprinting.
    this.labelTimes = this.labelTimes.filter(t => this.time - t < 0.5);
    const n = this.labelTimes.length;
    const lift = cell * (0.6 + 0.8 * n);
    const side = n === 0 ? 0 : (n % 2 ? 1 : -1) * cell * 0.9;
    this.labelTimes.push(this.time);
    const label = food.type === 'signal' ? `+${effect.points} ${food.tool}` : `+${effect.points}`;
    this.particles.spawnFloatingText(x + side, y - lift, label, color, Math.max(10, Math.round(cell * 0.5)));
  }

  // Only the hazard script collides on purpose. Anywhere else a collision means
  // a rule change broke the script: restart quietly and say so in the console.
  triggerDeath(reason) {
    if (!this.script.expectDeath) {
      this.failed = true;
      console.warn(`[codex demo] ${this.type} script collided (${reason}); restarting loop`);
      return;
    }
    this.dead = true;
    const head = this.snake[0];
    const hit = { x: head.x + this.dir.x, y: head.y + this.dir.y };
    this.trail.push(hit);
    const cell = this.cellSize;
    this.particles.spawnFoodBurst((hit.x + 0.5) * cell, (hit.y + 0.5) * cell, '#ef4444', 22, 1.0);
    this.particles.spawnShockwave((hit.x + 0.5) * cell, (hit.y + 0.5) * cell, '#ef4444', cell * 1.6, 0.45);
  }

  unlockAchievement() {}

  // --- Read-outs for the stage ---

  get phase() {
    const s = this.script;
    if (s.preset) return this.activePowerups[s.preset.powerup] > 0 ? 'on' : 'off';
    if (this.effectStart === null) return 'pre';
    if (!s.powerup) return 'on';
    return this.activePowerups[s.powerup] > 0 ? 'on' : 'off';
  }

  get remaining() {
    const k = this.script.powerup;
    const e = PICKUP_EFFECTS[this.type];
    if (!k || !e || !e.duration || this.effectStart === null) return 1;
    return Math.max(0, Math.min(1, this.activePowerups[k] / e.duration));
  }

  // Head as drawn this frame (matches drawSnake's interpolation).
  drawnHead() {
    const p = Math.max(0, Math.min(1, this.accumulatedTime / this.getCurrentInterval()));
    return this.getWrappedInterpolation(this.prevSnake[0], this.snake[0], p, this.gridWidth, this.gridHeight);
  }

  runTo(t) {
    while (this.time + 1e-9 < t && !this.failed) this.update(DEMO_FIXED_DT);
  }
}

// Shared with gameplay: the demo drives the real rules and the real renderer.
[
  'step', 'resetMagnetPull', 'updateMagnetPull', 'getCurrentInterval',
  'getWrappedInterpolation', 'lerpAngle', 'drawGrid', 'drawBoundaries',
  'drawHazards', 'drawFoods', 'drawSnake'
].forEach(name => { CodexDemo.prototype[name] = CyberSnakeGame.prototype[name]; });

class CodexStage {
  static hasDemo(type) { return !!CODEX_DEMOS[type]; }

  constructor(game) {
    this.game = game;
    this.canvas = document.getElementById('codex-demo-canvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.meta = document.getElementById('codex-demo-meta');
    this.captionEl = document.getElementById('codex-demo-caption');
    this.fillEl = document.getElementById('codex-demo-timer-fill');
    this.labelEl = document.getElementById('codex-demo-timer-label');
    this.type = null;
    this.demo = null;
    this.staticKey = null;
    this.shown = { caption: null, fill: -1 };
  }

  select(type) {
    if (this.meta) {
      this.meta.classList.toggle('is-idle', !type);
      this.meta.classList.toggle('no-timer', !!type && CODEX_DEMOS[type].timer === false);
    }
    if (type === this.type) { this.syncMeta(true); return; }
    this.type = type;
    this.demo = type ? new CodexDemo(this.game, type) : null;
    this.staticKey = null;
    this.shown = { caption: null, fill: -1 };
    if (this.labelEl) {
      this.labelEl.textContent = type ? `${fillPickupText('{duration}', type)}s` : '';
    }
    this.syncMeta(true);
  }

  restart() {
    if (this.demo) this.demo.reset();
    this.staticKey = null;
  }

  fit() {
    const c = this.canvas;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(c.clientWidth * dpr));
    const h = Math.max(1, Math.round(c.clientHeight * dpr));
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
      this.staticKey = null;
    }
    return Math.min(w / DEMO_GRID.w, h / DEMO_GRID.h);
  }

  render(dt) {
    if (!this.demo || !this.ctx || !this.canvas.clientWidth) return;
    const cell = this.fit();

    if (this.game.reducedMotion) {
      const key = `${this.type}|${this.canvas.width}x${this.canvas.height}|${this.game.themeKey}`;
      if (key !== this.staticKey) {
        this.staticKey = key;
        this.renderStatic(cell);
      }
      return;
    }
    this.staticKey = null;

    const demo = this.demo;
    demo.cellSize = cell;
    demo.update(Math.min(dt, 0.05));
    if (demo.failed || demo.time >= demo.script.length) demo.reset();
    this.draw(demo);
    this.syncMeta();
  }

  // Reduced motion: one representative frame with direction arrows.
  renderStatic(cell) {
    const type = this.type;
    const script = CODEX_DEMOS[type];
    let path = null;
    if (script.staticArrows === 'path') {
      const full = new CodexDemo(this.game, type);
      full.cellSize = cell;
      full.runTo(script.length);
      path = full.trail;
    }
    const demo = new CodexDemo(this.game, type);
    demo.cellSize = cell;
    demo.runTo(script.staticAt);
    demo.particles.reset();
    demo.prevSnake = demo.snake.map(p => ({ x: p.x, y: p.y })); // settle on whole cells
    demo.accumulatedTime = 0;

    demo.staticFrame = true; // full-strength annotations, no fade
    this.draw(demo, (ctx) => {
      if (script.staticArrows === 'pull') this.drawPullArrows(ctx, demo);
      else if (path) this.drawPathArrows(ctx, demo, path.slice(demo.steps, demo.steps + script.pathSteps + 1));
    });
    this.syncMeta(true, script.staticPhase || 'on', 1);
  }

  draw(demo, overlay) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cell = demo.cellSize;
    const gw = cell * DEMO_GRID.w;
    const gh = cell * DEMO_GRID.h;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = this.game.theme.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(Math.round((w - gw) / 2), Math.round((h - gh) / 2));
    ctx.beginPath();
    ctx.rect(0, 0, gw, gh);
    ctx.clip();

    demo.drawGrid(ctx, gw, gh);
    demo.drawHazards(ctx);
    if (demo.activePowerups.magnet > 0) this.drawMagnetField(ctx, demo);
    demo.drawFoods(ctx);
    demo.drawSnake(ctx);
    demo.particles.draw(ctx);
    if (overlay) overlay(ctx);
    demo.drawBoundaries(ctx, gw, gh);
    ctx.restore();
  }

  // Annotation, not an in-game visual: the exact pull radius around the head.
  drawMagnetField(ctx, demo) {
    const cell = demo.cellSize;
    const head = demo.drawnHead();
    const cx = (head.x + 0.5) * cell;
    const cy = (head.y + 0.5) * cell;
    const r = MAGNET_PULL.radius * cell;
    // Fade in on pickup and out over the last 6% of the field.
    const since = demo.effectStart === null ? 1 : (demo.time - demo.effectStart) / 0.25;
    const alpha = demo.staticFrame ? 1 : Math.min(1, since, demo.remaining / 0.06);

    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
    g.addColorStop(0, 'rgba(168, 85, 247, 0)');
    g.addColorStop(1, 'rgba(168, 85, 247, 0.07)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
    ctx.lineWidth = Math.max(1, cell * 0.05);
    ctx.setLineDash([cell * 0.3, cell * 0.25]);
    ctx.stroke();
    ctx.restore();
  }

  drawArrow(ctx, x0, y0, x1, y1, cell, head = true) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    const hs = cell * 0.32;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    if (!head) return;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - Math.cos(a - 0.5) * hs, y1 - Math.sin(a - 0.5) * hs);
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - Math.cos(a + 0.5) * hs, y1 - Math.sin(a + 0.5) * hs);
    ctx.stroke();
  }

  arrowStyle(ctx, cell, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.2, cell * 0.07);
    ctx.lineCap = 'round';
    ctx.setLineDash([]);
  }

  drawPullArrows(ctx, demo) {
    const cell = demo.cellSize;
    const head = demo.snake[0];
    const hx = (head.x + 0.5) * cell;
    const hy = (head.y + 0.5) * cell;
    ctx.save();
    this.arrowStyle(ctx, cell, 'rgba(216, 180, 254, 0.85)');
    for (const f of demo.pulledFoods) {
      const from = f.pull.from;
      const fx = (from.x + 0.5) * cell;
      const fy = (from.y + 0.5) * cell;
      const d = Math.hypot(hx - fx, hy - fy);
      if (d < cell * 1.6) continue;
      const ux = (hx - fx) / d, uy = (hy - fy) / d;
      this.drawArrow(ctx, fx + ux * cell * 0.7, fy + uy * cell * 0.7, hx - ux * cell * 0.75, hy - uy * cell * 0.75, cell);
    }
    ctx.restore();
  }

  // Future head route; a jump of more than one cell is a wall wrap, drawn as
  // an exit arrow on one edge and an entry stub on the opposite edge.
  drawPathArrows(ctx, demo, path) {
    if (path.length < 2) return;
    const cell = demo.cellSize;
    const c = p => ({ x: (p.x + 0.5) * cell, y: (p.y + 0.5) * cell });
    ctx.save();
    this.arrowStyle(ctx, cell, 'rgba(255, 255, 255, 0.7)');
    ctx.setLineDash([cell * 0.22, cell * 0.2]);
    let seg = [c(path[0])];
    const flush = (exitTo) => {
      if (seg.length > 1 || exitTo) {
        ctx.beginPath();
        ctx.moveTo(seg[0].x, seg[0].y);
        for (let i = 1; i < seg.length; i++) ctx.lineTo(seg[i].x, seg[i].y);
        if (exitTo) ctx.lineTo(exitTo.x, exitTo.y);
        ctx.stroke();
      }
    };
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      const jx = b.x - a.x, jy = b.y - a.y;
      if (Math.abs(jx) > 1 || Math.abs(jy) > 1) {
        // Leaving through the left edge lands on the far right, and so on.
        const sx = jx > 1 ? -1 : (jx < -1 ? 1 : 0);
        const sy = jy > 1 ? -1 : (jy < -1 ? 1 : 0);
        const pa = c(a), pb = c(b);
        const exit = { x: pa.x + sx * cell * 0.5, y: pa.y + sy * cell * 0.5 }; // tip on the wall
        flush(exit);
        ctx.save();
        ctx.setLineDash([]);
        this.drawArrow(ctx, pa.x, pa.y, exit.x, exit.y, cell);
        ctx.restore();
        seg = [{ x: pb.x - sx * cell * 0.5, y: pb.y - sy * cell * 0.5 }, pb];
      } else {
        seg.push(c(b));
      }
    }
    flush(null);
    const end = seg[seg.length - 1];
    const prev = seg[seg.length - 2] || end;
    ctx.setLineDash([]);
    if (prev !== end) this.drawArrow(ctx, prev.x, prev.y, end.x, end.y, cell);
    ctx.restore();
  }

  // Caption + remaining-time bar. DOM writes only when something changed.
  syncMeta(force = false, phaseOverride = null, fillOverride = null) {
    if (!this.demo) return;
    const t = I18N[this.game.lang] || I18N.en;
    const lines = t[`demo_${this.type}`] || {};
    const phase = phaseOverride
      || (this.game.reducedMotion ? (this.demo.script.staticPhase || 'on') : this.demo.phase);
    const caption = fillPickupText(lines[phase] || '', this.type);
    if (force || caption !== this.shown.caption) {
      this.shown.caption = caption;
      if (this.captionEl) this.captionEl.textContent = caption;
      if (this.meta) this.meta.dataset.phase = phase;
    }
    const fill = fillOverride !== null ? fillOverride
      : (this.game.reducedMotion ? 1 : this.demo.remaining);
    if (force || Math.abs(fill - this.shown.fill) > 0.002) {
      this.shown.fill = fill;
      if (this.fillEl) this.fillEl.style.transform = `scaleX(${fill.toFixed(3)})`;
    }
  }
}

window.CodexStage = CodexStage;
