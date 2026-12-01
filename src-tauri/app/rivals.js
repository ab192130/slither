/**
 * SLITHER — RIVAL BRAIN
 * ------------------------------------------------------------------
 * How an agent's rival snake looks and finds its way in this game. The
 * agent layer only names the role a session is playing (AgentLink.roleOf);
 * this file turns that name into snake traits. Pure grid logic: no DOM,
 * canvas or audio.
 */
(function () {
  'use strict';

  // A session with no role yet keeps the plain look and its own random pace.
  const BASE = { width: 0.42, length: null, interval: null, vision: 12, reach: 0, helpers: 0, dash: false, scan: false };
  const STYLES = {
    scout:     { ...BASE, width: 0.30, length: 6,  interval: 0.14, vision: Infinity, scan: true },
    builder:   { ...BASE, width: 0.49, length: 11, interval: 0.22, vision: 9 },
    runner:    { ...BASE, width: 0.36, length: 6,  interval: 0.17, dash: true },
    voyager:   { ...BASE, width: 0.39, length: 7,  interval: 0.17, vision: 10, reach: 2.6 },
    conductor: { ...BASE, width: 0.43, length: 7,  interval: 0.18, vision: 9, helpers: 2 }
  };
  const DIRS = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
  const ROOM_LIMIT = 60;

  const styleFor = (role) => STYLES[role] || BASE;

  /**
   * Chooses one step.
   *   snake    cells, head first
   *   dir      current direction (a snake never turns straight back)
   *   blocked  Set of "x,y" cells that hold a monolith
   *   targets  motes worth walking to
   *   vision   how many steps away a mote can be noticed
   *   leash    optional cell to stay close to while patrolling
   * Rivals stay one cell inside the arena edge, where motes spawn.
   * Returns { next, path, target }; `next` is null only when fully walled in.
   */
  function plan({ snake, dir, cols, rows, blocked, targets = [], vision = 12, leash = null }) {
    const head = snake[0];
    const inside = (x, y) => x >= 1 && y >= 1 && x < cols - 1 && y < rows - 1 && !blocked.has(`${x},${y}`);
    // The tail cell moves away on this step, so it does not count as body.
    const body = new Set(snake.slice(0, -1).map(c => `${c.x},${c.y}`));
    const free = (x, y) => inside(x, y) && !body.has(`${x},${y}`);
    const reverses = (d) => d.x === -dir.x && d.y === -dir.y;

    const room = (from) => {
      const seen = new Set([`${from.x},${from.y}`]);
      const queue = [from];
      for (let i = 0; i < queue.length && queue.length < ROOM_LIMIT; i++) {
        for (const d of DIRS) {
          const x = queue[i].x + d.x, y = queue[i].y + d.y, k = `${x},${y}`;
          if (seen.has(k) || !free(x, y)) continue;
          seen.add(k);
          queue.push({ x, y });
        }
      }
      return queue.length;
    };

    // Shortest route to the nearest mote in sight.
    if (targets.length) {
      const wanted = new Map(targets.map(t => [`${t.x},${t.y}`, t]));
      const seen = new Set([`${head.x},${head.y}`]);
      const queue = [{ x: head.x, y: head.y, steps: 0, from: null }];
      for (let i = 0; i < queue.length; i++) {
        const node = queue[i];
        if (node.steps >= vision) continue;
        for (const d of DIRS) {
          if (node.steps === 0 && reverses(d)) continue;
          const x = node.x + d.x, y = node.y + d.y, k = `${x},${y}`;
          if (seen.has(k) || !free(x, y)) continue;
          seen.add(k);
          const child = { x, y, steps: node.steps + 1, from: node };
          const target = wanted.get(k);
          if (target) {
            const path = [];
            for (let n = child; n; n = n.from) path.unshift({ x: n.x, y: n.y });
            // Skip a route that leads into a pocket too small for the body.
            if (room(path[1]) >= Math.min(snake.length, ROOM_LIMIT)) return { next: path[1], path, target };
            i = queue.length;
            break;
          }
          queue.push(child);
        }
      }
    }

    // Patrol: head for open space and keep going straight, so an idle snake
    // never circles one spot.
    let next = null;
    let best = -Infinity;
    for (const d of DIRS) {
      const x = head.x + d.x, y = head.y + d.y;
      if (reverses(d) || !free(x, y)) continue;
      let score = room({ x, y }) + (d.x === dir.x && d.y === dir.y ? 4 : 0) + Math.random() * 3;
      if (leash) score -= (Math.abs(leash.x - x) + Math.abs(leash.y - y)) * 3;
      if (score > best) { best = score; next = { x, y }; }
    }
    // Boxed in by its own body: rivals do not collide, so pass through it
    // rather than leave the arena or enter a monolith.
    if (!next) {
      const d = DIRS.find(m => inside(head.x + m.x, head.y + m.y));
      if (d) next = { x: head.x + d.x, y: head.y + d.y };
    }
    return { next, path: null, target: null };
  }

  /** True when the next three steps of a route run in one straight line. */
  function isStraight(path) {
    if (!path || path.length < 4) return false;
    const dx = path[1].x - path[0].x, dy = path[1].y - path[0].y;
    return [2, 3].every(i => path[i].x - path[i - 1].x === dx && path[i].y - path[i - 1].y === dy);
  }

  window.RivalBrain = { styleFor, plan, isStraight };
})();
