/**
 * SLITHER — launcher preview
 * ------------------------------------------------------------------
 * A small, self-contained attract loop for the launcher card: one snake
 * hunting motes on a dim grid. It shares no state with the real game, so
 * the card can animate before the game is ever mounted.
 *
 * window.SlitherPreview(canvas) → stop()
 * Reduced motion: one still frame, no loop.
 */
(function () {
  'use strict';

  const COLS = 22;
  const ROWS = 12;
  const STEP_MS = 120;
  const BG = '#070709';
  const GRID = 'rgba(255, 255, 255, 0.035)';
  const HEAD = '#f4f4f5';
  const MOTE = '#f59e0b';
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  function SlitherPreview(canvas) {
    const g = canvas.getContext('2d');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let snake = [];
    let prev = [];
    let mote = null;
    let dir = 0;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let w = 0;
    let h = 0;
    let cell = 0;
    let ox = 0;
    let oy = 0;

    function reset() {
      snake = [];
      for (let i = 0; i < 6; i++) snake.push({ x: 6 - i, y: Math.floor(ROWS / 2) });
      prev = snake.map((s) => ({ ...s }));
      dir = 0;
      placeMote();
    }

    function occupied(x, y) {
      return snake.some((s) => s.x === x && s.y === y);
    }

    function placeMote() {
      for (let i = 0; i < 100; i++) {
        const x = 1 + Math.floor(Math.random() * (COLS - 2));
        const y = 1 + Math.floor(Math.random() * (ROWS - 2));
        if (!occupied(x, y)) { mote = { x, y }; return; }
      }
    }

    function safe(x, y) {
      // Ignore the tail tip: it moves away this step.
      return x >= 0 && y >= 0 && x < COLS && y < ROWS &&
        !snake.slice(0, -1).some((s) => s.x === x && s.y === y);
    }

    // Greedy toward the mote, never reversing, falling back to any safe turn.
    function think() {
      const head = snake[0];
      const options = [dir, (dir + 1) % 4, (dir + 3) % 4].filter((d) => {
        const [dx, dy] = DIRS[d];
        return safe(head.x + dx, head.y + dy);
      });
      if (!options.length) { reset(); return false; }
      options.sort((a, b) => {
        const da = Math.abs(head.x + DIRS[a][0] - mote.x) + Math.abs(head.y + DIRS[a][1] - mote.y);
        const db = Math.abs(head.x + DIRS[b][0] - mote.x) + Math.abs(head.y + DIRS[b][1] - mote.y);
        return da - db;
      });
      dir = options[0];
      return true;
    }

    function step() {
      if (!think()) return;
      prev = snake.map((s) => ({ ...s }));
      const head = snake[0];
      const next = { x: head.x + DIRS[dir][0], y: head.y + DIRS[dir][1] };
      snake.unshift(next);
      if (mote && next.x === mote.x && next.y === mote.y) {
        prev.push({ ...prev[prev.length - 1] });
        if (snake.length > 18) snake.splice(10); // keep the card readable
        placeMote();
      } else {
        snake.pop();
      }
      if (prev.length < snake.length) prev.push({ ...snake[snake.length - 1] });
      if (prev.length > snake.length) prev.length = snake.length;
    }

    function fit() {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.min(w / COLS, h / ROWS);
      ox = (w - cell * COLS) / 2;
      oy = (h - cell * ROWS) / 2;
    }

    function draw(t) {
      g.fillStyle = BG;
      g.fillRect(0, 0, w, h);

      g.strokeStyle = GRID;
      g.lineWidth = 1;
      g.beginPath();
      for (let x = 0; x <= COLS; x++) { g.moveTo(ox + x * cell + 0.5, oy); g.lineTo(ox + x * cell + 0.5, oy + ROWS * cell); }
      for (let y = 0; y <= ROWS; y++) { g.moveTo(ox, oy + y * cell + 0.5); g.lineTo(ox + COLS * cell, oy + y * cell + 0.5); }
      g.stroke();

      if (mote) {
        const cx = ox + (mote.x + 0.5) * cell;
        const cy = oy + (mote.y + 0.5) * cell;
        g.save();
        g.shadowColor = MOTE;
        g.shadowBlur = cell * 0.9;
        g.fillStyle = MOTE;
        g.beginPath();
        g.arc(cx, cy, cell * 0.2, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }

      const n = snake.length;
      for (let i = n - 1; i >= 0; i--) {
        const a = prev[i] || snake[i];
        const b = snake[i];
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t;
        const k = 1 - i / n;
        const size = cell * (0.5 + 0.28 * k);
        g.globalAlpha = 0.25 + 0.75 * k;
        g.fillStyle = HEAD;
        g.beginPath();
        g.roundRect(ox + (x + 0.5) * cell - size / 2, oy + (y + 0.5) * cell - size / 2, size, size, size * 0.3);
        g.fill();
      }
      g.globalAlpha = 1;
    }

    function frame(now) {
      if (!last) last = now;
      acc += Math.min(100, now - last);
      last = now;
      while (acc >= STEP_MS) { acc -= STEP_MS; step(); }
      fit();
      draw(acc / STEP_MS);
      raf = requestAnimationFrame(frame);
    }

    reset();
    if (reduced) {
      for (let i = 0; i < 8; i++) step();
      fit();
      draw(1);
      return () => {};
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  window.SlitherPreview = SlitherPreview;
})();
