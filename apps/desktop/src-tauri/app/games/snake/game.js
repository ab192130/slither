/**
 * SLITHER ENGINE (Studio-Grade Deslopped Experience)
 * Smooth kinetic rendering, procedural luminous motes, minimal tactile feedback,
 * and high-end interactive state management.
 */

// Refined Studio Localization
const I18N = {
  az: {
    title: "SLITHER",
    subtitle: "Minimalist Arcade Simulation",
    score: "XAL",
    highScore: "REKORD",
    combo: "ÇARPAN",
    length: "ÖLÇÜ",
    boost: "TURBO",
    classic: "Klassik",
    portal: "Keçid",
    hazards: "Monolitlər",
    frenzy: "Taym-Atak (60s)",
    mode: "Rejim",
    theme: "Palitra",
    difficulty: "Dinamika",
    diffEasy: "Mülayim",
    diffNormal: "Standart",
    diffHard: "Ciddi",
    play: "BAŞLA",
    resume: "DAVAM ET",
    restart: "YENİDƏN",
    mainMenu: "MENYU",
    settings: "Tənzimləmələr",
    systemSettings: "Sistem ayarları",
    achievements: "Nailiyyətlər",
    sound: "Səs Effektləri",
    soundOff: "BAĞLI",
    soundQuiet: "SAKİT",
    soundFull: "TAM",
    music: "Generativ Ambient",
    impact: "Təsir Effektləri",
    arrowBoost: "Ox ilə Turbo",
    rivalry: "Agent Rəqabəti",
    arenaShare: "Arena Payı",
    shareYou: "SƏN",
    shareMore: "+{n} agent",
    shareLeft: "Arenadan çıxıb",
    moteUnit: "mote",
    rivalryCalm: "SAKİT",
    rivalryStandard: "STANDART",
    rivalryFierce: "SƏRT",
    paused: "FASİLƏ",
    gameOver: "SESSİYA BİTDİ",
    newRecord: "YENİ ŞƏXSİ REKORD",
    foodEaten: "Toplanan Mote",
    maxCombo: "Maksimal Çarpan",
    survivalTime: "Müddət",
    howToPlay: "[WASD] və ya [Oxlar] hərəkət. [Space] və ya istiqaməti iki dəfə basıb tutaraq Turbo. [P] Fasilə.",
    touchTip: "Sürüşdürün və ya toxunma düymələrindən istifadə edin.",
    achUnlocked: "Nailiyyət Əldə Edildi",
    powerupSpeed: "SÜRƏT DALĞASI",
    powerupFreeze: "KRYO DONMA",
    powerupMagnet: "KVANT MAQNİTİ",
    powerupGhost: "SPEKTRAL KEÇİD",
    close: "Bağla",
    menuStart: "BAŞLA",
    menuGames: "ANA SƏHİFƏ",
    systemOnline: "SİSTEM AKTİVDİR",
    pressToCommence: "BAŞLAMAQ ÜÇÜN [SPACE] BASIN",
    fullscreen: "TAM EKRAN",
    pauseResume: "DAVAM ET",
    pauseCodex: "KVANT KODEKSİ",
    pauseSettings: "TƏNZİMLƏMƏLƏR",
    pauseRestart: "YENİDƏN BAŞLA",
    pauseMainMenu: "ƏSAS MENYU",
    codex: "Zərrələr",
    codexTitle: "KVANT KODEKSİ",
    codexSubtitle: "Arenadakı kinetik motelar və gücləndiricilər",
    entity_core: {
      name: "Luminous Pearl",
      sub: "Kvant Mirvarisi • Əsas",
      desc: "İlanın kütləsini 1 vahid böyüdür, +{points} xal verir və kombo zəncirini aktiv saxlayır.",
      stats: "+{points} Xal • Sonsuz Ömür • Tez-tez"
    },
    entity_solar: {
      name: "Solar Singularity",
      sub: "Günəş Pulsarı • Nadir",
      desc: "Məhdud vaxt mövcuddur. Mənimsənildikdə +{points} xal verir; kombo çarpanını digər zərrələr kimi 1 pillə artırır.",
      stats: "+{points} Xal • {life}s Ömür • Nadir"
    },
    entity_flux: {
      name: "Cryo Flux",
      sub: "Kryo Prizması • Zaman",
      desc: "{duration} saniyə ilanı {slow}% yavaşladır; dar keçidlərdə cərrahi manevrlər etməyə imkan verir.",
      stats: "+{points} Xal • {duration}s Donma • Zaman Yavaşlaması • Xüsusi"
    },
    entity_magnet: {
      name: "Quantum Magnet",
      sub: "Qravitasiya Dipolu • Cəzb",
      desc: "{duration} saniyə ərzində {radius} xana radiusundakı xal zərrələrini (core, signal, solar) ilanın başına çəkib yığır. Gücləndiricilərə təsir etmir.",
      stats: "+{points} Xal • {duration}s Müddət • {radius} Xana Radius • Xüsusi"
    },
    entity_ghost: {
      name: "Spectral Void",
      sub: "Spektral Faza • Kvant",
      desc: "{duration} saniyə ilanı fazadan çıxarır; divarların və öz quyruğunun içindən toxunmadan keçir.",
      stats: "+{points} Xal • {duration}s Toxunulmazlıq • Faza Keçidi • Əfsanəvi"
    },
    entity_signal: {
      name: "Agent Signal",
      sub: "Canlı Tool Nəticəsi • Telemetriya",
      desc: "Lokal agentin (Claude / OpenCode / Codex) tamamladığı əməliyyatdan doğan zərrə. Rəngi tool növünü bildirir: Read mavi, Edit/Write yaşıl, Bash narıncı, Grep/Glob bənövşəyi, MCP açıq sian. Mənimsənildikdə +{points} xal və turbo enerjisi verir. Hər rəqib ilan bir aktiv agent sessiyasını təmsil edir.",
      stats: "+{points} Xal • +{turbo} Turbo • {life}s Ömür"
    },
    entity_hazard: {
      name: "Monolith Pylon",
      sub: "Qara Monolit • Maneə",
      desc: "Tələlər rejimində lazer pilonları. Dəymək ölümlə nəticələnir (yalnız Spektral Fazada keçilə bilər).",
      stats: "Ölümlü Təmas • Lazer Sərhədi • Maneə"
    },
    // Codex demo stage captions (one short line per phase)
    demo_core: {
      pre: "Mirvarini götür",
      on: "+1 uzunluq, +{points} xal"
    },
    demo_solar: {
      pre: "Nadir: {life} saniyə ərzində tutulmalıdır",
      on: "+{points} xal; tutulmayan günəş sönür"
    },
    demo_flux: {
      pre: "Kryo prizmasını götür",
      on: "İlan {slow}% yavaş hərəkət edir",
      off: "Sürət bərpa olundu"
    },
    demo_signal: {
      pre: "Agent siqnalı: rəng tool növünü bildirir",
      on: "Hər biri +{points} xal və +{turbo} turbo"
    },
    demo_hazard: {
      on: "Spektral fazada pilondan keçir",
      off: "Faza olmadan pilona toxunmaq ölümdür"
    },
    demo_magnet: {
      pre: "Maqniti götür",
      on: "{radius} xana radius: xal zərrələri başa uçur, gücləndirici yerində qalır",
      off: "Maqnit söndü"
    },
    demo_ghost: {
      pre: "Spektral fazanı götür",
      on: "Divarın və öz gövdəsinin içindən keçir",
      off: "Faza bitdi: toqquşma yenə ölümcüldür"
    },
    // Clean achievement badges
    ach_first_bite: { title: "İlk Zərrə", desc: "İlk kvant zərrəsini mənimsə" },
    ach_score_100: { title: "Dəqiqlik 100", desc: "100 xal baryerini keç" },
    ach_score_500: { title: "Kinetik Usta", desc: "500 xal baryerini keç" },
    ach_score_1000: { title: "Mütləq Zirvə", desc: "1,000 xala çat" },
    ach_len_25: { title: "Genişlənmə", desc: "25 vahid uzunluğa çat" },
    ach_len_50: { title: "Nəhəng İpək", desc: "50 vahid uzunluğa çat" },
    ach_combo_3: { title: "Ritm Axını", desc: "3x çarpan əldə et" },
    ach_combo_5: { title: "Maksimal Takt", desc: "5x maksimum çarpana çat" },
    ach_freeze: { title: "Sıfır Hərarət", desc: "Kryo kristalını mənimsə" },
    ach_ghost: { title: "Kvant Boşluğu", desc: "Spektral faza ilə gövdədən keç" },
    ach_turbo: { title: "Hiper Sürət", desc: "Turbo gücündən 5 dəfə istifadə et" }
  },
  en: {
    title: "SLITHER",
    subtitle: "Minimalist Arcade Simulation",
    score: "SCORE",
    highScore: "BEST",
    combo: "MULTIPLIER",
    length: "LENGTH",
    boost: "TURBO",
    classic: "Classic",
    portal: "Portal",
    hazards: "Monoliths",
    frenzy: "Time Attack (60s)",
    mode: "Mode",
    theme: "Palette",
    difficulty: "Pacing",
    diffEasy: "Calm",
    diffNormal: "Standard",
    diffHard: "Strict",
    play: "INITIALIZE",
    resume: "RESUME",
    restart: "RETRY",
    mainMenu: "MENU",
    settings: "Preferences",
    systemSettings: "System settings",
    achievements: "Achievements",
    sound: "Sound Effects",
    soundOff: "OFF",
    soundQuiet: "QUIET",
    soundFull: "FULL",
    music: "Generative Ambient",
    impact: "Impact Feedback",
    arrowBoost: "Arrow Turbo",
    rivalry: "Agent Rivalry",
    arenaShare: "Arena Share",
    shareYou: "YOU",
    shareMore: "+{n} agents",
    shareLeft: "Left the arena",
    moteUnit: "motes",
    rivalryCalm: "CALM",
    rivalryStandard: "STANDARD",
    rivalryFierce: "FIERCE",
    paused: "PAUSED",
    gameOver: "SESSION CONCLUDED",
    newRecord: "NEW PERSONAL BEST",
    foodEaten: "Motes Absorbed",
    maxCombo: "Peak Multiplier",
    survivalTime: "Duration",
    howToPlay: "[WASD / Arrows] to steer. [Space] or double-tap a direction and hold for Turbo. [P] Pause.",
    touchTip: "Swipe or use subtle touch controls.",
    achUnlocked: "Milestone Reached",
    powerupSpeed: "VELOCITY SURGE",
    powerupFreeze: "CRYO FLUX",
    powerupMagnet: "QUANTUM MAGNET",
    powerupGhost: "SPECTRAL PHASE",
    close: "Dismiss",
    menuStart: "START EXPEDITION",
    menuGames: "HOME",
    systemOnline: "SYSTEM ONLINE",
    pressToCommence: "PRESS [SPACE] TO COMMENCE",
    fullscreen: "FULLSCREEN",
    pauseResume: "RESUME SESSION",
    pauseCodex: "QUANTUM CODEX",
    pauseSettings: "PREFERENCES",
    pauseRestart: "RESTART EXPEDITION",
    pauseMainMenu: "MAIN MENU",
    codex: "Entities",
    codexTitle: "QUANTUM CODEX",
    codexSubtitle: "Properties and kinetic behaviors of arena entities",
    entity_core: {
      name: "Luminous Pearl",
      sub: "Quantum Pearl • Core",
      desc: "Expands length by 1, grants +{points} base score, and maintains active multiplier chains.",
      stats: "+{points} Score • Infinite Life • Common"
    },
    entity_solar: {
      name: "Solar Singularity",
      sub: "Amber Pulsar • High-Yield",
      desc: "Transient entity. Grants +{points} score and raises your multiplier by one step, like any other mote.",
      stats: "+{points} Score • {life}s Life • Rare"
    },
    entity_flux: {
      name: "Cryo Flux",
      sub: "Frost Prism • Temporal",
      desc: "Slows the snake by {slow}% for {duration}s. Enables surgical navigation through congested corridors.",
      stats: "+{points} Score • {duration}s Duration • Temporal Slow • Utility"
    },
    entity_magnet: {
      name: "Quantum Magnet",
      sub: "Gravitational Dipole • Pull",
      desc: "For {duration}s, pulls score motes (core, signal, solar) within {radius} cells into the snake head and collects them. Power-ups are unaffected.",
      stats: "+{points} Score • {duration}s Field • {radius}-Cell Pull • Utility"
    },
    entity_ghost: {
      name: "Spectral Void",
      sub: "Phase Aperture • Exotic",
      desc: "Phases your mass for {duration}s, allowing effortless passage through walls and self body.",
      stats: "+{points} Score • {duration}s Intangible • Phase Shift • Exotic"
    },
    entity_signal: {
      name: "Agent Signal",
      sub: "Live Tool Result • Telemetry",
      desc: "A mote born from a completed operation of a local agent (Claude / OpenCode / Codex). Its colour encodes the tool: Read blue, Edit/Write green, Bash amber, Grep/Glob violet, MCP cyan. Collecting it grants +{points} points and turbo energy. Each rival snake represents one active agent session.",
      stats: "+{points} Points • +{turbo} Turbo • {life}s Lifetime"
    },
    entity_hazard: {
      name: "Monolith Pylon",
      sub: "Obsidian Pylon • Hazard",
      desc: "Dense monolithic pillars with active laser boundaries. Fatal collision unless phased.",
      stats: "Lethal Collision • Laser Boundary • Barrier"
    },
    demo_core: {
      pre: "Collect the pearl",
      on: "+1 length, +{points} points"
    },
    demo_solar: {
      pre: "Rare: catch it within {life} seconds",
      on: "+{points} points; an uncaught sun fades out"
    },
    demo_flux: {
      pre: "Collect the cryo prism",
      on: "The snake moves {slow}% slower",
      off: "Speed restored"
    },
    demo_signal: {
      pre: "Agent signal: colour encodes the tool",
      on: "Each one: +{points} points and +{turbo} turbo"
    },
    demo_hazard: {
      on: "Phased, it slips through a pylon",
      off: "Unphased, touching a pylon is fatal"
    },
    demo_magnet: {
      pre: "Collect the magnet",
      on: "{radius}-cell radius: score motes fly to the head, power-ups stay put",
      off: "Magnet off"
    },
    demo_ghost: {
      pre: "Collect the phase",
      on: "Passes through the wall and its own body",
      off: "Phase over: collisions are lethal again"
    },
    ach_first_bite: { title: "First Mote", desc: "Absorb your initial quantum mote" },
    ach_score_100: { title: "Precision 100", desc: "Cross the 100-point threshold" },
    ach_score_500: { title: "Kinetic Master", desc: "Cross the 500-point threshold" },
    ach_score_1000: { title: "Singularity", desc: "Reach 1,000 points" },
    ach_len_25: { title: "Extension", desc: "Reach a length of 25" },
    ach_len_50: { title: "Colossus", desc: "Reach a length of 50" },
    ach_combo_3: { title: "Cadence", desc: "Sustain a 3x multiplier" },
    ach_combo_5: { title: "Peak Flow", desc: "Reach the 5x max multiplier" },
    ach_freeze: { title: "Absolute Zero", desc: "Absorb a Cryo Flux crystal" },
    ach_ghost: { title: "Quantum Tunnel", desc: "Phase through tail with Spectral power" },
    ach_turbo: { title: "Hypersonic", desc: "Activate Turbo 5 times" }
  }
};

// Studio Refined Palettes
const THEMES = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Studio',
    bg: '#070709',
    grid: 'rgba(255, 255, 255, 0.035)',
    primary: '#f4f4f5',
    accent: '#f59e0b',
    snakeHead: '#ffffff',
    snakeBodyStart: 'rgba(255, 255, 255, 0.95)',
    snakeBodyEnd: 'rgba(161, 161, 170, 0.45)',
    boundary: 'rgba(255, 255, 255, 0.12)'
  },
  glacier: {
    id: 'glacier',
    name: 'Glacier Blue',
    bg: '#050a0f',
    grid: 'rgba(56, 189, 248, 0.035)',
    primary: '#38bdf8',
    accent: '#7dd3fc',
    snakeHead: '#e0f2fe',
    snakeBodyStart: 'rgba(56, 189, 248, 0.95)',
    snakeBodyEnd: 'rgba(14, 116, 144, 0.45)',
    boundary: 'rgba(56, 189, 248, 0.18)'
  },
  aurora: {
    id: 'aurora',
    name: 'Emerald Jade',
    bg: '#050d09',
    grid: 'rgba(16, 185, 129, 0.035)',
    primary: '#10b981',
    accent: '#6ee7b7',
    snakeHead: '#ecfdf5',
    snakeBodyStart: 'rgba(16, 185, 129, 0.95)',
    snakeBodyEnd: 'rgba(4, 120, 87, 0.45)',
    boundary: 'rgba(16, 185, 129, 0.18)'
  },
  amethyst: {
    id: 'amethyst',
    name: 'Velvet Violet',
    bg: '#090510',
    grid: 'rgba(168, 85, 247, 0.035)',
    primary: '#a855f7',
    accent: '#e879f9',
    snakeHead: '#faf5ff',
    snakeBodyStart: 'rgba(168, 85, 247, 0.95)',
    snakeBodyEnd: 'rgba(107, 33, 168, 0.45)',
    boundary: 'rgba(168, 85, 247, 0.18)'
  },
  monochrome: {
    id: 'monochrome',
    name: 'Pure Titanium',
    bg: '#000000',
    grid: 'rgba(255, 255, 255, 0.04)',
    primary: '#ffffff',
    accent: '#ffffff',
    snakeHead: '#ffffff',
    snakeBodyStart: 'rgba(255, 255, 255, 0.9)',
    snakeBodyEnd: 'rgba(113, 113, 122, 0.35)',
    boundary: 'rgba(255, 255, 255, 0.15)'
  }
};

// Live game-feel tunables — adjustable with [T] during play, persisted locally.
const TUNING_DEFAULTS = {
  trauma: 1, decay: 1, impulse: 1, zoom: 1,
  hitStop: 1, slowMo: 1, post: 1, flash: 1,
  boost: 0.7, boostAudio: 0.6, arrowBoostWindow: 0.28
};
const FX_SCALE = 0.5; // post-FX buffers run at half resolution for high-DPI performance
const BOOST_THRESHOLD = 10; // turbo engages above this; mirrored by .boost-tick at 10% in CSS
// Agent lifecycle beats share one voice: a burst of sessions (or a turn that
// ends while the player sits in a menu) collapses into a single cue.
const BEAT_SOUND_GAP_MS = 2500;

// Keyboard turbo alternate: a second press of the current direction.
// A retap must use the same physical key; W then ArrowUp is just a steering change.
const TAP_DIRS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0]
};


// Fixed logical arena (cells). Landscape is long x short; portrait swaps them.
// Every balance number assumes this size, so it does not follow the window.
const ARENA_GRID = { long: 40, short: 24 };
// Height (px) reserved above the arena for the HUD band: top margin + band +
// gap. Mirrors #hud --hud-h / --hud-gap in style.css (desktop, then <=640px).
const HUD_BAND = { full: 56, compact: 48 };
// Cryo Flux only enters the pickup pool once the snake is this long
// (~10% of the arena); it then stays available for the rest of the run.
const CRYO_UNLOCK_LENGTH = 100;

// Single source of truth for what each pickup does. Read by gameplay
// (handleEatFood, spawnFood, getCurrentInterval), the HUD rings, the codex
// demo stage and the codex text ({points}, {duration}, ... placeholders).
const PICKUP_EFFECTS = {
  core:   { points: 10, lifetime: Infinity },
  solar:  { points: 50, lifetime: 9.5 },
  signal: { points: 25, lifetime: 14, turbo: 18 },
  flux:   { points: 20, lifetime: 9.5, powerup: 'freeze', duration: 6.0, stepScale: 1.6 },
  magnet: { points: 25, lifetime: 9.5, powerup: 'magnet', duration: 7.0 },
  ghost:  { points: 30, lifetime: 9.5, powerup: 'ghost', duration: 6.5 }
};

// HUD semantic map. Colors mirror the --pw-* tokens in style.css :root.
// Names stay out of the HUD: icon + draining ring + aria-label do the talking.
const HUD_POWERUPS = {
  speed: {
    varName: '--pw-speed', labelKey: 'powerupSpeed', full: 5,
    icon: '<svg viewBox="0 0 16 16"><path d="M2 4l4.5 4L2 12M9 4l4.5 4L9 12"/></svg>'
  },
  freeze: {
    varName: '--pw-freeze', labelKey: 'powerupFreeze', full: PICKUP_EFFECTS.flux.duration,
    icon: '<svg viewBox="0 0 16 16"><path d="M8 1.5v13M2.4 4.7l11.2 6.6M2.4 11.3l11.2-6.6M8 1.5L5.7 3.4M8 1.5l2.3 1.9M8 14.5l-2.3-1.9M8 14.5l2.3-1.9"/></svg>'
  },
  magnet: {
    varName: '--pw-magnet', labelKey: 'powerupMagnet', full: PICKUP_EFFECTS.magnet.duration,
    icon: '<svg viewBox="0 0 16 16"><path d="M3.5 3v4.2a4.5 4.5 0 009 0V3"/><path d="M3.5 3h2.6M9.9 3h2.6"/></svg>'
  },
  ghost: {
    varName: '--pw-ghost', labelKey: 'powerupGhost', full: PICKUP_EFFECTS.ghost.duration,
    icon: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5"/><path d="M5.2 8a2.8 2.8 0 015.6 0"/></svg>'
  }
};

// Quantum Magnet: score motes only — when to take a power-up stays the player's call.
const MAGNET_PULL = {
  types: new Set(['core', 'signal', 'solar']),
  radius: 7,              // cells
  baseDuration: 0.22,     // seconds of flight at point-blank range
  durationPerCell: 0.016,
  arrivalGap: 0.06        // spacing between collections so cues never stack
};

// Codex copy carries {points}, {duration}, {life}, {turbo}, {radius} and {slow}
// placeholders, filled from PICKUP_EFFECTS so the text cannot drift from the code.
function fillPickupText(text, type) {
  const e = PICKUP_EFFECTS[type] || {};
  const vals = {
    points: e.points,
    duration: e.duration,
    life: e.lifetime,
    turbo: e.turbo,
    radius: MAGNET_PULL.radius,
    slow: e.stepScale ? (1 - 1 / e.stepScale) * 100 : undefined
  };
  return String(text || '').replace(/\{(\w+)\}/g, (m, k) =>
    (typeof vals[k] === 'number' && isFinite(vals[k])) ? String(Math.round(vals[k] * 10) / 10) : m);
}

class CyberSnakeGame {
  constructor(ctx = {}) {
    // Every DOM listener this game binds carries this signal, and every agent
    // subscription lands in linkOffs: teardown() removes them all at once.
    this.listeners = new AbortController();
    this.linkOffs = [];
    this.resizeObserver = null;

    // Everything shared comes from the shell (see shell/shell.js).
    this.shell = ctx.shell || null;
    this.root = ctx.root || document.getElementById('game-root');
    this.agents = ctx.agents || null;
    this.store = ctx.storage || window.HubStorage.game('snake');
    // Language changed elsewhere in the shell.
    if (this.shell) this.shell.on('lang', (l) => { if (l !== this.lang) this.setLanguage(l); });
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.particles = new ParticleSystem();

    // High precision grid
    this.gridWidth = ARENA_GRID.long;
    this.gridHeight = ARENA_GRID.short;
    this.cellSize = 24;
    this.dpr = window.devicePixelRatio || 1;

    // Ambient start backdrop
    const startX = Math.floor(this.gridWidth / 2);
    const startY = Math.floor(this.gridHeight / 2);
    this.snake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
      { x: startX - 3, y: startY }
    ];
    this.foods = [
      { x: startX + 5, y: startY, type: 'core', lifetime: Infinity, age: 0 }
    ];
    this.resetMagnetPull();

    // State
    this.state = 'START';
    this.lang = 'az';
    this.themeKey = 'obsidian';
    this.theme = THEMES[this.themeKey];
    this.mode = 'classic';
    this.difficulty = 'normal';

    // Timing & Physics
    this.lastTime = 0;
    this.accumulatedTime = 0;
    this.baseStepInterval = 0.115;
    this.stepInterval = 0.115;

    this.dir = { x: 1, y: 0 };
    this.inputQueue = [];
    this.headAngle = 0;
    this.targetHeadAngle = 0;
    this.prevSnake = this.snake.map(s => ({ x: s.x, y: s.y }));

    // Entities
    this.hazards = [];

    // Metrics
    this.score = 0;
    this.highScore = 0;
    this.foodEatenCount = 0;
    this.startTime = 0;
    this.elapsedGameTime = 0;
    this.frenzyRemainingTime = 60;
    this.cryoUnlocked = false;

    // Multiplier
    this.combo = 1;
    this.comboTimer = 0;
    this.comboDuration = 3.6;
    this.maxSessionCombo = 1;

    // Turbo Energy
    this.isBoosting = false;
    this.boostEnergy = 100;
    this.maxBoostEnergy = 100;
    this.boostUsesCount = 0;
    this.boost = new BoostSystem(this);
    this.lastInterval = 0;
    // Space, touch and double-tapped arrows share one hold-to-boost system.
    // Owning the hold stops one input from cutting a boost started by another.
    this.boostHoldOwner = null;

    // Active powerups
    this.activePowerups = { speed: 0, freeze: 0, magnet: 0, ghost: 0 };
    this.unlockedAchievements = new Set();

    // Impact / game-feel state
    this.impactEnabled = true;
    this.arrowBoostEnabled = true; // alternate turbo input; toggleable in Preferences
    this.reducedMotion = false;
    this.hitStop = 0;
    this.slowMo = 0;
    this.impactCooldowns = {};
    this.tuning = { ...TUNING_DEFAULTS };

    // HUD is dirty-checked: no DOM writes on frames where nothing changed.
    this.hudEls = null;
    this.hudPowerEls = {};
    this.hudCache = {};
    this.boostReadyFlash = 0;

    // Imminent-collision telegraph: raw target + perceptually damped view.
    this.danger = { level: 0, kind: null, cell: null, side: null };
    this.dangerView = { level: 0, kind: null, cell: null, side: null, nearMiss: false, nearMissSeverity: 0 };
    this.prevDangerLevel = 0;
    this.dangerSfxCooldown = 0;
    this.nearMissCooldown = 0;

    // Post-processing scratch canvases (chromatic split + radial ghost)
    this.postCanvas = null;
    this.postCtx = null;
    this.blurCanvas = null;
    this.blurCtx = null;

    // Video Game Menu Console Navigation
    this.menuIndex = 0;
    this.pauseMenuIndex = 0;
    this.modesList = ['classic', 'portal', 'hazards', 'frenzy'];
    this.diffsList = ['easy', 'normal', 'hard'];

    // Unified console screen system
    this.activeScreen = null;
    this.screenReturnTo = 'start';
    this.codexIndex = 0;
    this.achievementIndex = 0;
    this.settingsRowIndex = 0;
    // Sound, language, fullscreen, motion and impact live in the hub's
    // settings (shell/settings.js); the 'system' row opens them.
    this.settingsKeys = ['system', 'theme', 'arrowBoost', 'rivalry'];
    this.gameOverMenuIndex = 0;
    this.codexEntities = [
      { key: 'entity_core', type: 'core', tag: 'CORE' },
      { key: 'entity_solar', type: 'solar', tag: 'HIGH YIELD' },
      { key: 'entity_flux', type: 'flux', tag: 'TEMPORAL' },
      { key: 'entity_magnet', type: 'magnet', tag: 'UTILITY' },
      { key: 'entity_ghost', type: 'ghost', tag: 'EXOTIC' },
      { key: 'entity_signal', type: 'signal', tag: 'AGENT LINK' },
      { key: 'entity_hazard', type: 'hazard', tag: 'HAZARD' }
    ];

    // Attract Mode AI Snake
    this.aiAccumulated = 0;
    this.aiStepInterval = 0.13;

    // Local agent link (optional metadata telemetry)
    this.agentLinkBound = false;
    this.lastAgentSignalAt = 0;
    // One rival ribbon per active agent session (attract mode + ghost overlay).
    this.agentRivals = [];
    this.rivalry = 'standard';
    // Motes each agent's rival took during the current run, by session id.
    this.arenaTally = new Map();
    this.agentRivalPalette = ['#67e8f9', '#a3e635', '#f472b6', '#c084fc', '#f59e0b', '#34d399', '#fb7185', '#38bdf8'];

    this.init();
  }

  init() {
    this.loadStorage();
    this.initMotionPreference();
    this.resizeCanvas();
    this.initPostFx();
    this.bindEvents();
    this.updateLanguageUI();
    this.applyTheme(this.themeKey);
    this.renderStartScreenGrid();
    this.initAgentLink();

    requestAnimationFrame((t) => this.loop(t));
  }

  loadStorage() {
    try {
      const savedScore = this.store.getItem('high');
      if (savedScore) this.highScore = parseInt(savedScore, 10) || 0;

      const savedTheme = this.store.getItem('theme');
      if (savedTheme && THEMES[savedTheme]) this.themeKey = savedTheme;
      else this.themeKey = 'obsidian';

      const shellLang = this.shell ? this.shell.lang : null;
      if (shellLang && I18N[shellLang]) this.lang = shellLang;

      const savedAchs = this.store.getItem('ach');
      if (savedAchs) {
        JSON.parse(savedAchs).forEach(id => this.unlockedAchievements.add(id));
      }

      // Impact is the hub's setting now. A value this game stored before
      // moves to the shell once, if the player has not chosen there yet.
      const savedImpact = this.store.getItem('impact');
      if (this.shell) {
        if (savedImpact !== null && !this.shell.impactChosen) this.shell.setImpact(savedImpact === '1');
        this.impactEnabled = this.shell.impact;
      } else if (savedImpact !== null) {
        this.impactEnabled = savedImpact === '1';
      }

      const savedArrowBoost = this.store.getItem('arrowBoost');
      if (savedArrowBoost !== null) this.arrowBoostEnabled = savedArrowBoost === '1';

      const savedRivalry = this.store.getItem('rivalry');
      if (savedRivalry && RivalBrain.RIVALRY[savedRivalry]) this.rivalry = savedRivalry;

      const savedTune = this.store.getItem('tune');
      if (savedTune) {
        const parsed = JSON.parse(savedTune);
        for (const k of Object.keys(TUNING_DEFAULTS)) {
          if (typeof parsed[k] === 'number' && isFinite(parsed[k])) this.tuning[k] = parsed[k];
        }
      }
    } catch (e) {}
  }

  saveStorage() {
    try {
      this.store.setItem('high', this.highScore.toString());
      this.store.setItem('theme', this.themeKey);
      this.store.setItem('ach', JSON.stringify([...this.unlockedAchievements]));
      this.store.setItem('arrowBoost', this.arrowBoostEnabled ? '1' : '0');
      this.store.setItem('tune', JSON.stringify(this.tuning));
      this.store.setItem('rivalry', this.rivalry);
    } catch (e) {}
  }

  resizeCanvas() {
    const container = this.root;
    // On narrow screens the touch controls take their own band under the arena.
    const pad = document.getElementById('mobile-controls');
    const padH = pad && getComputedStyle(pad).display !== 'none' ? pad.offsetHeight : 0;
    const width = Math.max(240, Math.floor((container && container.clientWidth) || window.innerWidth || 800));
    const height = Math.max(240, Math.floor(((container && container.clientHeight) || window.innerHeight || 800) - padH));

    // The HUD owns a band above the arena and never covers play.
    const band = width <= 640 ? HUD_BAND.compact : HUD_BAND.full;
    const availH = Math.max(120, height - band);

    // The world is a fixed grid: the window only changes how big a cell is
    // drawn, never how many there are. Desktop is always landscape, however
    // the window is dragged; only a touch device held upright gets the same
    // grid turned on its side. Orientation is chosen between runs only, so
    // a resize mid-run can never move a wall.
    const inRun = this.state === 'PLAYING' || this.state === 'PAUSED';
    let portrait = this.gridHeight > this.gridWidth;
    if (!inRun || this.gridWidth !== ARENA_GRID.long && this.gridWidth !== ARENA_GRID.short) {
      const touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      portrait = touch && availH > width;
    }
    const cols = portrait ? ARENA_GRID.short : ARENA_GRID.long;
    const rows = portrait ? ARENA_GRID.long : ARENA_GRID.short;
    const gridChanged = cols !== this.gridWidth || rows !== this.gridHeight;
    this.gridWidth = cols;
    this.gridHeight = rows;

    // Whole device pixels per cell keep the grid crisp; the leftover space
    // letterboxes evenly around the arena.
    const cellPx = Math.max(4, Math.floor(Math.min(width * this.dpr / cols, availH * this.dpr / rows)));
    this.cellSize = cellPx;
    this.canvas.width = cellPx * cols;
    this.canvas.height = cellPx * rows;
    const cssW = this.canvas.width / this.dpr;
    const cssH = this.canvas.height / this.dpr;
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    const left = Math.round((width - cssW) / 2);
    const top = Math.round(band + (availH - cssH) / 2);
    this.canvas.style.left = `${left}px`;
    this.canvas.style.top = `${top}px`;
    // The HUD band lines up with the arena it describes (style.css #hud).
    if (container) {
      container.style.setProperty('--arena-left', `${left}px`);
      container.style.setProperty('--arena-top', `${top}px`);
      container.style.setProperty('--arena-width', `${cssW}px`);
    }

    if (gridChanged) {
      const clamp = (p) => {
        if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') return;
        p.x = Math.max(0, Math.min(cols - 1, p.x));
        p.y = Math.max(0, Math.min(rows - 1, p.y));
      };
      (this.snake || []).forEach(clamp);
      (this.prevSnake || []).forEach(clamp);
      (this.foods || []).forEach(clamp);
      (this.pulledFoods || []).forEach(f => { clamp(f); clamp(f.pull.from); });
      (this.hazards || []).forEach(clamp);
      (this.agentRivals || []).forEach(r => {
        [r, ...r.helpers].forEach(body => {
          body.snake.forEach(clamp);
          body.prevSnake.forEach(clamp);
        });
        r.path = r.target = r.pull = null;
        r.trail = [];
      });
    }

    document.documentElement.style.setProperty('--canvas-size', `${Math.min(cssW, cssH)}px`);
  }

  applyTheme(themeKey) {
    if (!THEMES[themeKey]) themeKey = 'obsidian';
    this.themeKey = themeKey;
    this.theme = THEMES[themeKey];
    document.documentElement.style.setProperty('--bg-color', this.theme.bg);
    document.documentElement.style.setProperty('--accent', this.theme.accent);
    document.documentElement.style.setProperty('--primary', this.theme.primary);
    this.saveStorage();
  }

  // --- IMPACT / GAME FEEL ---

  // Motion and impact follow the hub's settings (shell.js), live.
  initMotionPreference() {
    if (this.shell) {
      this.reducedMotion = this.shell.reducedMotion;
      this.linkOffs.push(this.shell.on('motion', (reduced) => {
        this.reducedMotion = reduced;
        this.updateMotionScale();
      }));
      this.linkOffs.push(this.shell.on('impact', (on) => this.applyImpact(on)));
    } else {
      const mql = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = !!(mql && mql.matches);
    }
    this.updateMotionScale();
  }

  updateMotionScale() {
    this.particles.setMotionScale(this.impactEnabled ? (this.reducedMotion ? 0.3 : 1) : 0);
  }

  setImpactEnabled(val) {
    if (this.shell) this.shell.setImpact(val); // comes back through applyImpact
    else this.applyImpact(val);
  }

  applyImpact(val) {
    this.impactEnabled = !!val;
    if (!this.impactEnabled) {
      this.hitStop = 0;
      this.slowMo = 0;
    }
    this.updateMotionScale();
    this.updateSettingsUI();
  }

  // Repeated hits inside this window lose intensity — prevents shake fatigue.
  impactFatigue(type) {
    const window = {
      core: 0.18, solar: 0.6, powerup: 0.5, turbo: 0.5,
      achievement: 0.45, spawn: 0.6, death: 0.4
    }[type] || 0.3;
    const f = (this.impactCooldowns[type] || 0) > 0 ? 0.45 : 1;
    this.impactCooldowns[type] = window;
    return f;
  }

  // One place for every tactile reaction: camera, flash, time, post and haptics.
  applyImpact(type, x = 0, y = 0, dir = null, reason = '') {
    if (!this.impactEnabled) return;
    const P = this.particles;
    const T = this.tuning;
    const F = this.impactFatigue(type);
    const A = T.trauma * F, D = T.decay, I = T.impulse * F;
    const Z = T.zoom * F, L = T.flash * F, X = T.post * F;
    const dx = dir ? dir.x : 0;
    const dy = dir ? dir.y : 0;

    switch (type) {
      case 'core': {
        // Scales gently with combo so a chain feels like it is accelerating.
        const k = 0.028 + Math.min(this.combo, 5) * 0.007;
        P.addTrauma(k * A, 5.5 * D);
        P.addImpulse(dx, dy, 0.6 * I);
        P.punchZoom(0.002 * Z);
        break;
      }
      case 'solar':
        P.addTrauma(0.22 * A, 3.4 * D);
        P.addImpulse(dx, dy, 2.6 * I);
        P.punchZoom(0.013 * Z);
        P.addFlash('#f59e0b', 0.14 * L, 13);
        P.addPostFx(0.5 * X, 0.4 * X);
        this.slowMo = Math.max(this.slowMo, 0.1 * T.slowMo * F);
        break;
      case 'powerup': {
        const color = reason === 'flux' ? '#38bdf8'
          : reason === 'magnet' ? '#a855f7'
          : reason === 'ghost' ? 'rgba(255,255,255,0.9)' : this.theme.accent;
        P.addTrauma(0.18 * A, 3.6 * D);
        P.addImpulse(dx, dy, 2.0 * I);
        P.punchZoom(0.009 * Z);
        P.addFlash(color, 0.11 * L, 13);
        P.addPostFx(0.35 * X, 0.3 * X);
        break;
      }
      case 'turbo':
        P.addTrauma(0.09 * A, 5.0 * D);
        P.addImpulse(dx, dy, 1.8 * I);
        P.punchZoom(0.006 * Z);
        P.addPostFx(0.22 * X, 0.2 * X);
        break;
      case 'achievement':
        P.addTrauma(0.07 * A, 5.0 * D);
        P.addFlash(this.theme.accent, 0.07 * L, 15);
        break;
      case 'spawn':
        P.addTrauma(0.18 * A, 3.2 * D);
        P.punchZoom(0.022 * Z);
        P.addFlash(this.theme.primary, 0.18 * L, 12);
        P.addPostFx(0.3 * X, 0.25 * X);
        break;
      case 'death': {
        const isTime = reason === 'time';
        const rgb = isTime ? '56, 189, 248' : '239, 68, 68';
        P.addTrauma(0.9 * A, 1.9 * D);
        // Camera kicks back against the direction of travel — you feel the wall.
        P.addImpulse(-dx, -dy, (isTime ? 3 : 9) * I);
        P.punchZoom(0.055 * Z);
        P.addFlash(isTime ? '#38bdf8' : '#ef4444', 0.34 * L, 9);
        P.addVignette(rgb, 0.55 * L, 1.9);
        P.addPostFx(1.0 * X, 1.0 * X);
        this.hitStop = 0.09 * T.hitStop * F;
        break;
      }
    }

    if (type === 'solar' || type === 'powerup' || type === 'death' || type === 'spawn') {
      window.soundEngine.duckAmbient(type === 'death' ? 0.7 : 0.4, type === 'death' ? 0.35 : 0.18);
    }

    this.kickHud(type, dx, dy);
    this.pulseHaptics(type, F);
  }

  // Device feedback: mobile vibration + gamepad rumble when available.
  pulseHaptics(type, fatigue = 1, severity = 1) {
    const base = {
      core: 8, solar: 22, powerup: 16, turbo: 10,
      achievement: 12, spawn: 16, death: 70, nearMiss: 14,
      boostEmpty: 22, boostDenied: 6
    }[type] || 10;
    const scale = (0.5 + 0.5 * fatigue) * (type === 'nearMiss' ? (0.3 + 0.7 * severity) : 1);
    const ms = Math.max(4, Math.round(base * scale));
    const mag = Math.min(1, ms / 70);

    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {}

    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        const actuator = pad.vibrationActuator || (pad.hapticActuators && pad.hapticActuators[0]);
        if (!actuator) continue;
        if (actuator.playEffect) {
          actuator.playEffect('dual-rumble', {
            duration: ms, strongMagnitude: mag, weakMagnitude: mag * 0.55
          });
        } else if (actuator.pulse) {
          actuator.pulse(mag, ms);
        }
      }
    } catch (e) {}
  }

  getCurrentInterval() {
    let v = this.baseStepInterval;
    if (this.isBoosting) v *= 0.54;
    if (this.activePowerups.speed > 0) v *= 0.68;
    if (this.activePowerups.freeze > 0) v *= PICKUP_EFFECTS.flux.stepScale;
    return v;
  }

  // --- IMMINENT COLLISION TELEGRAPH ---

  updateDangerTelegraph(dt) {
    this.dangerSfxCooldown = Math.max(0, this.dangerSfxCooldown - dt);
    this.nearMissCooldown = Math.max(0, this.nearMissCooldown - dt);

    if (this.state !== 'PLAYING' || !this.snake.length || this.activePowerups.ghost > 0) {
      this.danger = { level: 0, kind: null, cell: null, side: null };
      this.prevDangerLevel = 0;
      this.updateDangerView(dt);
      return;
    }

    const d = this.dir;
    const head = this.snake[0];
    // Sub-cell progress makes the warning grow smoothly instead of stepping.
    const progress = Math.max(0, Math.min(1, this.accumulatedTime / this.getCurrentInterval()));
    const levelFor = (s) => Math.max(0, Math.min(1, 1.12 - 0.34 * (s - progress)));
    let found = null;

    for (let s = 1; s <= 3 && !found; s++) {
      let x = head.x + d.x * s;
      let y = head.y + d.y * s;

      if (this.mode === 'portal') {
        if (x < 0) x = this.gridWidth - 1;
        else if (x >= this.gridWidth) x = 0;
        if (y < 0) y = this.gridHeight - 1;
        else if (y >= this.gridHeight) y = 0;
      } else if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) {
        const side = x < 0 ? 'left' : x >= this.gridWidth ? 'right' : y < 0 ? 'top' : 'bottom';
        found = { level: levelFor(s), kind: 'wall', cell: { x, y }, side };
        break;
      }

      for (let h of this.hazards) {
        if (h.x === x && h.y === y) {
          found = { level: levelFor(s), kind: 'hazard', cell: { x, y }, side: null };
          break;
        }
      }
      if (found) break;

      // Tail cells vacate as the snake advances (later if growth is pending).
      const limit = Math.max(0, this.snake.length - Math.max(0, s - this.pendingGrowth));
      for (let i = 0; i < limit; i++) {
        if (this.snake[i].x === x && this.snake[i].y === y) {
          found = { level: levelFor(s), kind: 'self', cell: { x, y }, side: null };
          break;
        }
      }
    }

    this.danger = found || { level: 0, kind: null, cell: null, side: null };

    // Rising edge → one warning. Falling from a serious threat → near miss.
    if (found && this.danger.level > 0 && this.prevDangerLevel <= 0 && this.dangerSfxCooldown <= 0) {
      window.soundEngine.playWarning();
      this.particles.addTrauma(0.025 * this.tuning.trauma, 6 * this.tuning.decay);
      this.dangerSfxCooldown = 0.7;
    }
    if (this.prevDangerLevel >= 0.4 && this.danger.level <= 0.01 && this.nearMissCooldown <= 0) {
      // prevDangerLevel encodes how close the threat was: ~1 = last cell, ~0.4 = 2–3 cells.
      this.triggerNearMiss(this.prevDangerLevel);
      this.nearMissCooldown = 0.9;
    }
    this.prevDangerLevel = this.danger.level;
    this.updateDangerView(dt);
  }

  // Fast attack / slow release: turning away leaves a readable afterglow.
  updateDangerView(dt) {
    const v = this.dangerView;
    const target = this.danger.level;
    if (target > 0.01) {
      v.kind = this.danger.kind;
      v.cell = this.danger.cell;
      v.side = this.danger.side;
      v.nearMiss = false;
    }
    const rate = target > v.level ? 18 : 4.5; // ~400 ms readable release
    v.level += (target - v.level) * (1 - Math.exp(-rate * dt));
    if (Math.abs(v.level - target) < 0.003) v.level = target;
    if (v.level <= 0.01 && target <= 0.01) {
      v.kind = null;
      v.cell = null;
      v.side = null;
    }
  }

  triggerNearMiss(severity = 0.6) {
    // Closer call = louder whoosh, longer rumble, brighter afterglow.
    // No text: the fading gray reticle IS the message.
    const s = Math.max(0.12, Math.min(1, severity));
    this.dangerView.nearMiss = true;
    this.dangerView.nearMissSeverity = s;
    window.soundEngine.playNearMiss(s);
    this.particles.addFlash('#a1a1aa', 0.035 * s, 11);
    this.pulseHaptics('nearMiss', 1, s);
  }

  drawDanger(ctx, w, h) {
    const g = this.dangerView;
    if (!g || g.level <= 0.012) return;
    const cool = !!g.nearMiss;
    // Desaturated zinc: threat is legible without shouting; a miss is dimmer still.
    const rgb = cool ? '113, 113, 122' : '161, 161, 170';
    const inner = cool ? '161, 161, 170' : '244, 244, 245';
    const sev = cool ? (g.nearMissSeverity || 0.6) : 1;
    const dim = cool ? (0.5 + 0.3 * sev) : 1;
    const now = performance.now() * 0.006;
    const pulse = 0.5 + 0.5 * Math.sin(now * 2.4);
    const a = g.level * (0.22 + 0.16 * pulse) * dim;

    ctx.save();
    if (g.kind === 'wall') {
      // Localized glow centered on the wall segment nearest the head — not the whole edge.
      const c = this.cellSize;
      const head = this.snake.length ? this.snake[0] : null;
      const hx = head ? (head.x + 0.5) * c : w / 2;
      const hy = head ? (head.y + 0.5) * c : h / 2;
      let ex = w / 2, ey = h / 2, offset = 2, vertical = true;
      if (g.side === 'left') { ex = 0; ey = hy; }
      else if (g.side === 'right') { ex = w; ey = hy; offset = -2; }
      else if (g.side === 'top') { ex = hx; ey = 0; vertical = false; }
      else { ex = hx; ey = h; offset = -2; vertical = false; }

      const reach = Math.min(c * 4.5, Math.min(w, h) * 0.24);
      const glow = ctx.createRadialGradient(ex, ey, 0, ex, ey, reach);
      glow.addColorStop(0, `rgba(${rgb}, ${a})`);
      glow.addColorStop(0.5, `rgba(${rgb}, ${a * 0.4})`);
      glow.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ex, ey, reach, 0, Math.PI * 2);
      ctx.fill();

      // Hot segment on the wall itself makes the threatened stretch unambiguous.
      const half = reach * 0.5;
      ctx.strokeStyle = `rgba(${rgb}, ${Math.min(1, a * 1.5)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (vertical) {
        ctx.moveTo(ex + offset, Math.max(0, ey - half));
        ctx.lineTo(ex + offset, Math.min(h, ey + half));
      } else {
        ctx.moveTo(Math.max(0, ex - half), ey + offset);
        ctx.lineTo(Math.min(w, ex + half), ey + offset);
      }
      ctx.stroke();
    } else if (g.cell) {
      const c = this.cellSize;
      const px = g.cell.x * c;
      const py = g.cell.y * c;

      // After turning away, a fading dashed tether shows what was avoided.
      if (cool && this.snake.length) {
        const head = this.snake[0];
        ctx.strokeStyle = `rgba(${rgb}, ${a * 0.55})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo((head.x + 0.5) * c, (head.y + 0.5) * c);
        ctx.lineTo(px + c * 0.5, py + c * 0.5);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.shadowColor = `rgba(${rgb}, 0.55)`;
      ctx.shadowBlur = 10 * g.level;
      ctx.strokeStyle = `rgba(${rgb}, ${Math.min(1, a * 1.6)})`;
      ctx.lineWidth = 1.2 + g.level * 1.2;
      ctx.strokeRect(px + 2, py + 2, c - 4, c - 4);

      // Contracting reticle — closer to the hit, tighter the frame.
      const inset = c * (0.08 + 0.22 * (1 - g.level));
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${inner}, ${a * 0.9})`;
      ctx.strokeRect(px + inset, py + inset, c - inset * 2, c - inset * 2);
    }
    ctx.restore();
  }

  syncComboIntensity() {
    window.soundEngine.setComboIntensity((this.combo - 1) / 4);
  }

  syncComboIntensityToZero() {
    this.combo = 1;
    this.syncComboIntensity();
  }

  // --- POST-PROCESSING (canvas 2D approximation) ---

  initPostFx() {
    const make = () => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round((this.canvas.width || 1) * FX_SCALE));
      c.height = Math.max(1, Math.round((this.canvas.height || 1) * FX_SCALE));
      return { c, ctx: c.getContext('2d', { alpha: false }) };
    };
    const a = make();
    const b = make();
    this.postCanvas = a.c;
    this.postCtx = a.ctx;
    this.blurCanvas = b.c;
    this.blurCtx = b.ctx;
  }

  applyPostFx(ctx, w, h) {
    const chroma = this.particles.chroma;
    const radial = this.particles.radial;
    if (chroma < 0.002 && radial < 0.002) return;
    if (!this.postCtx || !this.blurCtx) return;

    const fw = Math.max(1, Math.round(w * FX_SCALE));
    const fh = Math.max(1, Math.round(h * FX_SCALE));
    if (this.postCanvas.width !== fw || this.postCanvas.height !== fh) {
      this.postCanvas.width = fw; this.postCanvas.height = fh;
      this.blurCanvas.width = fw; this.blurCanvas.height = fh;
    }
    const snap = this.postCtx;
    const work = this.blurCtx;
    const src = this.canvas;

    // Radial ghost: a few slightly scaled copies smeared outward from center.
    if (radial > 0.002) {
      work.globalCompositeOperation = 'source-over';
      work.globalAlpha = 1;
      work.clearRect(0, 0, fw, fh);
      for (let i = 1; i <= 3; i++) {
        const s = 1 + i * 0.009 * radial;
        work.globalAlpha = 0.32;
        work.drawImage(src, 0, 0, w, h, (fw - fw * s) / 2, (fh - fh * s) / 2, fw * s, fh * s);
      }
      work.globalAlpha = 1;
      ctx.save();
      ctx.globalAlpha = Math.min(0.3, radial * 0.22);
      ctx.drawImage(this.blurCanvas, 0, 0, fw, fh, 0, 0, w, h);
      ctx.restore();
    }

    // Chromatic split: isolate R and cyan channels, offset them, recombine.
    if (chroma > 0.002) {
      const shift = 8 * chroma * FX_SCALE;
      work.globalCompositeOperation = 'source-over';
      work.globalAlpha = 1;
      work.fillStyle = '#000000';
      work.fillRect(0, 0, fw, fh);

      const tintChannel = (color) => {
        snap.globalCompositeOperation = 'source-over';
        snap.globalAlpha = 1;
        snap.clearRect(0, 0, fw, fh);
        snap.drawImage(src, 0, 0, w, h, 0, 0, fw, fh);
        snap.globalCompositeOperation = 'multiply';
        snap.fillStyle = color;
        snap.fillRect(0, 0, fw, fh);
        snap.globalCompositeOperation = 'source-over';
      };

      tintChannel('#ff0000');
      work.globalCompositeOperation = 'lighter';
      work.drawImage(this.postCanvas, shift, 0, fw, fh);
      tintChannel('#00ffff');
      work.drawImage(this.postCanvas, -shift, 0, fw, fh);
      work.globalCompositeOperation = 'source-over';

      ctx.save();
      ctx.globalAlpha = Math.min(0.9, chroma);
      ctx.drawImage(this.blurCanvas, 0, 0, fw, fh, 0, 0, w, h);
      ctx.restore();
    }
  }

  // --- LIVE FEEL TUNER [T] ---

  bindTuning() {
    for (const key of Object.keys(TUNING_DEFAULTS)) {
      const slider = document.getElementById(`tune-${key}`);
      if (!slider) continue;
      slider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (!isFinite(val)) return;
        this.tuning[key] = val;
        const label = document.getElementById(`val-${key}`);
        if (label) label.textContent = val.toFixed(2);
        this.saveStorage();
      }, { signal: this.listeners.signal });
      // Release focus only after the drag ends, not on every input tick.
      slider.addEventListener('change', (e) => e.target.blur(), { signal: this.listeners.signal });
    }
    const reset = document.getElementById('tune-reset');
    if (reset) reset.addEventListener('click', () => {
      this.tuning = { ...TUNING_DEFAULTS };
      this.syncTuningUI();
      this.saveStorage();
      window.soundEngine.playTactileClick();
    }, { signal: this.listeners.signal });
    const close = document.getElementById('tune-close');
    if (close) close.addEventListener('click', () => {
      const p = document.getElementById('tuning-panel');
      if (p) p.classList.add('hidden');
    }, { signal: this.listeners.signal });
    this.syncTuningUI();
  }

  syncTuningUI() {
    for (const key of Object.keys(TUNING_DEFAULTS)) {
      const slider = document.getElementById(`tune-${key}`);
      const label = document.getElementById(`val-${key}`);
      if (slider) slider.value = this.tuning[key];
      if (label) label.textContent = Number(this.tuning[key]).toFixed(2);
    }
  }

  toggleTuningPanel() {
    const p = document.getElementById('tuning-panel');
    if (!p) return;
    const show = p.classList.contains('hidden');
    p.classList.toggle('hidden', !show);
    if (show) this.syncTuningUI();
  }

  setLanguage(lang) {
    if (!I18N[lang]) return;
    this.lang = lang;
    if (this.shell) this.shell.setLang(lang);
    this.saveStorage();
    this.updateLanguageUI();
  }

  updateLanguageUI() {
    const t = I18N[this.lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (t[key]) el.textContent = t[key];
    });

    document.querySelectorAll('#start-modal .lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === this.lang);
    });

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === this.themeKey);
    });

    document.getElementById('hud-high-score').textContent = this.formatNumber(this.highScore);
    this.updateMenuUI();
    this.updatePauseMenuUI();
    this.updateGameOverUI();

    if (this.activeScreen === 'codex-modal') {
      this.renderCodexList();
      this.updateCodexDetail();
    } else if (this.activeScreen === 'achievements-modal') {
      this.showAchievementsModal(true);
    } else if (this.activeScreen === 'settings-modal') {
      this.updateSettingsUI();
    } else if (this.activeScreen === 'game-over-modal') {
      this.renderArenaShare();
    }
  }

  // --- VIDEO GAME MENU CONSOLE CONTROLS ---

  navigateMenu(delta) {
    window.soundEngine.playMenuMove();
    const count = 8;
    this.menuIndex = (this.menuIndex + delta + count) % count;
    this.updateMenuUI();
  }

  cycleMode(delta) {
    window.soundEngine.playTactileClick();
    const idx = this.modesList.indexOf(this.mode);
    const newIdx = (idx + delta + this.modesList.length) % this.modesList.length;
    this.mode = this.modesList[newIdx];
    this.updateMenuUI();
  }

  cycleDifficulty(delta) {
    window.soundEngine.playTactileClick();
    const idx = this.diffsList.indexOf(this.difficulty);
    const newIdx = (idx + delta + this.diffsList.length) % this.diffsList.length;
    this.difficulty = this.diffsList[newIdx];
    this.updateMenuUI();
  }

  // Back to the shell's home screen. Only offered on the title screen, so
  // there is never a run to lose.
  openHome() {
    if (this.shell) this.shell.showHome();
  }

  executeMenuAction() {
    window.soundEngine.playMenuSelect();
    switch (this.menuIndex) {
      case 0: // BAŞLA
        this.startGame();
        break;
      case 1: // REJİM
        this.cycleMode(1);
        break;
      case 2: // DİNAMİKA
        this.cycleDifficulty(1);
        break;
      case 3: // KODEX
        this.showCodexModal();
        break;
      case 4: // NAİLİYYƏTLƏR
        this.showAchievementsModal();
        break;
      case 5: // TƏNZİMLƏMƏLƏR
        this.openScreen('settings-modal');
        break;
      case 6: // FULLSCREEN
        this.toggleFullscreen();
        break;
      case 7: // ANA SƏHİFƏ
        this.openHome();
        break;
    }
  }

  updateMenuUI() {
    const items = document.querySelectorAll('#command-menu-list .command-menu-item');
    items.forEach((item, idx) => {
      item.classList.toggle('active', idx === this.menuIndex);
    });

    const t = I18N[this.lang];
    const modeValEl = document.getElementById('menu-mode-val');
    if (modeValEl && t && t[this.mode]) {
      modeValEl.textContent = t[this.mode];
    }

    const diffValEl = document.getElementById('menu-diff-val');
    const diffKeys = { easy: 'diffEasy', normal: 'diffNormal', hard: 'diffHard' };
    if (diffValEl && t && t[diffKeys[this.difficulty]]) {
      diffValEl.textContent = t[diffKeys[this.difficulty]];
    }

    const frenzyWrap = document.getElementById('frenzy-timer-wrap');
    if (frenzyWrap) frenzyWrap.classList.toggle('hidden', this.mode !== 'frenzy');
  }

  // --- CLAUDE CODE AGENT LINK (read-only local telemetry) ---

  initAgentLink() {
    const agents = this.agents;
    if (!agents || this.agentLinkBound) return;
    // Every subscription is kept, so teardown() can drop them all.
    const link = Object.assign(Object.create(agents), {
      on: (type, fn) => { const off = agents.on(type, fn); this.linkOffs.push(off); return off; }
    });
    this.agentLinkBound = true;

    // A completed tool call becomes a collectable signal mote in the arena.
    link.on('tool.result', (e) => {
      if (e.ok === false) {
        // That agent's own ribbon stumbles for a moment.
        const stumbling = this.agentRivals.find(r => r.id === e.session);
        if (stumbling) stumbling.stagger = 1.2;
        // Failure = a cold warning pulse only. The player is never punished
        // for an agent's error — this stays entertainment, not extra work.
        // Batched: at most one pulse per 2 s, however noisy the agent is.
        const nowMs = performance.now();
        if (nowMs - (this.lastAgentFaultAt || 0) < 2000) return;
        this.lastAgentFaultAt = nowMs;
        const pos = this.getRandomEmptyCell();
        if (pos && this.particles) {
          this.particles.spawnShockwave(
            (pos.x + 0.5) * this.cellSize,
            (pos.y + 0.5) * this.cellSize,
            '#ef4444', 30, 0.35
          );
        }
        return;
      }
      this.spawnAgentSignal(e.tool);
    });

    // Lifecycle beats: a crisp transition on birth and completion, never
    // ambient blinking. Respects the impact toggle and reduced-motion.
    link.on('session.start', (e) => this.playAgentBeat('start', e));
    link.on('session.end', (e) => this.playAgentBeat('end', e));

    // Each live local agent session becomes a rival ribbon in the arena.
    link.on('agents.snapshot', (e) => {
      this.syncAgentRivals(e.agents || []);
    });

    // A tool call gives that agent's ribbon a short speed surge.
    link.on('tool.use', (e) => {
      const rival = this.agentRivals.find(r => r.id === e.session);
      if (rival) { rival.goneSince = 0; rival.charge = 1; }
    });

    // Deep-work guard: while the window is unfocused, beats are queued and
    // replayed as ONE summary when the user comes back. No background sound.
    this.pendingBeats = [];
    this.lastBeatSoundAt = -Infinity;
    window.addEventListener('focus', () => this.flushAgentBeats(), { signal: this.listeners.signal });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.flushAgentBeats();
    }, { signal: this.listeners.signal });

    // Reverse link: pointing at a ribbon in the arena lights up its sidebar row.
    const canvas = this.canvas;
    canvas.addEventListener('mousemove', (ev) => {
      if (this.state === 'PLAYING' || !link.setHover) return;
      const rect = canvas.getBoundingClientRect();
      const cx = ((ev.clientX - rect.left) / rect.width) * canvas.width / this.cellSize;
      const cy = ((ev.clientY - rect.top) / rect.height) * canvas.height / this.cellSize;
      let hit = null;
      let best = 1.3;
      for (const r of this.agentRivals) {
        for (const seg of r.snake) {
          const d = Math.hypot(seg.x + 0.5 - cx, seg.y + 0.5 - cy);
          if (d < best) { best = d; hit = r.id; }
        }
      }
      link.setHover(hit, 'arena');
    }, { signal: this.listeners.signal });
    canvas.addEventListener('mouseleave', () => {
      if (link.setHover) link.setHover(null, 'arena');
    }, { signal: this.listeners.signal });

    // Agent throughput trickles into turbo. Busy agent = faster snake.
    link.on('usage', (e) => {
      if (this.state !== 'PLAYING' || !e.out) return;
      this.boostEnergy = Math.min(this.maxBoostEnergy, this.boostEnergy + Math.min(6, e.out / 120));
    });
  }

  spawnAgentSignal(tool) {
    const now = performance.now();
    if (now - this.lastAgentSignalAt < 180) return;
    if (!this.foods || this.foods.length >= 14) return;
    const pos = this.getRandomEmptyCell();
    if (!pos) return;
    this.lastAgentSignalAt = now;

    const colors = (this.agents && this.agents.TOOL_COLORS) || {};
    const color = colors[tool] || colors.tool || '#67e8f9';

    this.foods.push({
      x: pos.x,
      y: pos.y,
      type: 'signal',
      color,
      tool: tool || 'tool',
      lifetime: PICKUP_EFFECTS.signal.lifetime,
      age: 0,
      entryDuration: 0.45
    });

    const cellPx = this.cellSize;
    this.particles.spawnShockwave((pos.x + 0.5) * cellPx, (pos.y + 0.5) * cellPx, color, 30, 0.38);
  }

  playAgentBeat(kind, e) {
    if (!this.particles || !this.cellSize) return;
    // A session the backend finds at start-up is history, not a live
    // transition: it neither flashes nor sounds.
    if (e && e.silent) return;
    // The user is in another app: don't flash or sound behind their back.
    if (document.hidden || !document.hasFocus()) {
      // Replay only a real start or a real close on return; a turn boundary
      // would queue a chime for every turn that ended while away.
      if (this.pendingBeats && (kind === 'start' || (e && e.reason === 'closed'))) {
        this.pendingBeats.push(kind);
      }
      return;
    }
    const rival = (this.agentRivals || []).find(r => r.id === e.session);
    const head = rival && rival.snake[0];
    const px = head ? (head.x + 0.5) * this.cellSize : this.canvas.width * 0.5;
    const py = head ? (head.y + 0.5) * this.cellSize : this.canvas.height * 0.42;
    // During play a beat is a shockwave only: no text, no slow-mo — the
    // sidebar row flash carries the meaning without taking control away.
    const playing = this.state === 'PLAYING';
    // `complete` / `stop` / `result` are turn boundaries: the session keeps
    // going. Only a closed session is an end — otherwise the menu chimes on
    // every turn an agent finishes.
    const realEnd = kind !== 'start' && (!e || e.reason === 'closed');
    // The home is silent (shell/home.js), and a burst of sessions is one beat.
    const maySound = !(this.shell && this.shell.covered)
      && (kind === 'start' || realEnd)
      && performance.now() - (this.lastBeatSoundAt || 0) >= BEAT_SOUND_GAP_MS;
    const canCelebrate = maySound && this.impactEnabled && !this.reducedMotion && !playing;
    if (canCelebrate) this.lastBeatSoundAt = performance.now();

    if (kind === 'start') {
      this.particles.spawnShockwave(px, py, '#67e8f9', 44, 0.5);
      if (!playing) this.particles.spawnFloatingText(px, py - this.cellSize * 1.7, 'AGENT ONLINE', '#67e8f9', 12);
      if (canCelebrate && window.soundEngine && window.soundEngine.isFull) {
        window.soundEngine.playPowerup('flux');
        window.soundEngine.playImpact(0.35, 'bright');
      }
      return;
    }

    this.particles.spawnShockwave(px, py, '#fbbf24', 48, 0.58);
    if (!playing) this.particles.spawnFloatingText(px, py - this.cellSize * 1.7, 'SESSION COMPLETE', '#fbbf24', 12);
    if (canCelebrate) {
      this.slowMo = Math.max(this.slowMo, 0.12);
      if (window.soundEngine && window.soundEngine.isFull) window.soundEngine.playAchievement();
    }
  }

  // One summary beat for everything that happened while the user was away.
  flushAgentBeats() {
    const queued = this.pendingBeats || [];
    if (!queued.length || !this.particles || !this.cellSize) return;
    this.pendingBeats = [];
    const ends = queued.filter(k => k === 'end').length;
    const starts = queued.length - ends;
    const px = this.canvas.width * 0.5;
    const py = this.canvas.height * 0.42;
    const color = ends ? '#fbbf24' : '#67e8f9';
    this.particles.spawnShockwave(px, py, color, 52, 0.6);
    if (this.state === 'PLAYING') return;
    const parts = [];
    if (ends) parts.push(ends === 1 ? 'SESSION COMPLETE' : `${ends} SESSIONS COMPLETE`);
    if (starts) parts.push(starts === 1 ? 'AGENT ONLINE' : `${starts} AGENTS ONLINE`);
    this.particles.spawnFloatingText(px, py - this.cellSize * 1.7, parts.join(' · '), color, 12);
    const maySound = !(this.shell && this.shell.covered)
      && this.impactEnabled && !this.reducedMotion
      && performance.now() - (this.lastBeatSoundAt || 0) >= BEAT_SOUND_GAP_MS;
    if (maySound) {
      this.lastBeatSoundAt = performance.now();
      if (window.soundEngine && window.soundEngine.isFull) {
        if (ends) window.soundEngine.playAchievement();
        else window.soundEngine.playPowerup('flux');
      }
    }
  }

  // --- RIVAL AGENT RIBBONS (one per open local agent session) ---

  syncAgentRivals(list) {
    const seen = new Set();
    // Only working sessions get a ribbon. Waiting/done sessions stay in the
    // sidebar. "Working" includes long silent tool calls (Grep, Bash,
    // WebSearch, subagents): the backend keeps those sessions active.
    const live = (list || []).filter(a => a && a.id &&
      (a.status === 'active' || a.status === 'start' || a.status === 'fault'));
    const done = new Set((list || []).filter(a => a && a.status === 'done').map(a => a.id));
    live.forEach((a, idx) => {
      seen.add(a.id);
      let rival = this.agentRivals.find(r => r.id === a.id);
      if (!rival) {
        rival = this.createAgentRival(a, idx);
        this.agentRivals.push(rival);
      }
      rival.goneSince = 0;
      rival.sub = !!a.sub;
      if (a.source) rival.source = a.source;
      if (a.name) rival.name = a.name;
    });

    // Grace period: a ribbon that drops out of "working" keeps moving for a
    // few seconds before dissolving, so short gaps never make it blink out
    // and respawn. A finished session dissolves immediately.
    const GRACE_MS = 4000;
    const now = performance.now();
    for (let i = this.agentRivals.length - 1; i >= 0; i--) {
      const r = this.agentRivals[i];
      if (seen.has(r.id)) continue;
      if (!done.has(r.id)) {
        if (!r.goneSince) r.goneSince = now;
        if (now - r.goneSince < GRACE_MS) continue;
      }
      const head = r.snake[0];
      if (head && this.particles) {
        this.particles.spawnEvaporate(
          (head.x + 0.5) * this.cellSize,
          (head.y + 0.5) * this.cellSize,
          r.color
        );
        this.showRivalFarewell(r);
      }
      const entry = this.arenaTally.get(r.id);
      if (entry) entry.left = true;
      this.agentRivals.splice(i, 1);
    }
  }

  // One quiet line at the spot, longer-lived than a pickup readout so it can
  // be read at a glance. A rival that took nothing leaves without a word.
  showRivalFarewell(r) {
    // During a run it counts the same motes as the report; on the menu,
    // everything the rival took since it arrived.
    const run = this.state !== 'START' && this.arenaTally.get(r.id);
    const motes = run ? run.motes : r.eaten;
    if (!motes) return;
    const head = r.snake[0];
    const unit = I18N[this.lang].moteUnit;
    // Kept clear of the side edges, where a centred line would be cut off.
    const margin = this.cellSize * 3;
    const tag = this.particles.spawnFloatingText(
      Math.max(margin, Math.min(this.canvas.width - margin, (head.x + 0.5) * this.cellSize)),
      (head.y - 0.2) * this.cellSize,
      `${this.rivalLabel(r)} ${'•'.repeat(r.level)} · ${motes} ${unit}`,
      r.color, 11
    );
    tag.life = tag.maxLife = 2.4;
    tag.vy = -0.35;
  }

  tallyRival(r) {
    let entry = this.arenaTally.get(r.id);
    if (!entry) {
      entry = { motes: 0 };
      this.arenaTally.set(r.id, entry);
    }
    Object.assign(entry, { name: r.name, color: r.color, level: r.level, source: r.source || 'claude', left: false });
    return entry;
  }

  createAgentRival(meta, idx) {
    // Identity hue comes from AgentLink, so the ribbon, its label and its
    // sidebar row always share one colour.
    const link = this.agents;
    const palette = this.agentRivalPalette;
    const color = link && link.colorFor ? link.colorFor(meta.id) : palette[idx % palette.length];
    const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    const cx = 3 + Math.floor(Math.random() * Math.max(1, this.gridWidth - 6));
    const cy = 3 + Math.floor(Math.random() * Math.max(1, this.gridHeight - 6));
    const clamp = (v, max) => Math.max(1, Math.min(max - 2, v));
    const snake = [0, 1, 2].map(i => ({
      x: clamp(cx - dir.x * i, this.gridWidth),
      y: clamp(cy - dir.y * i, this.gridHeight)
    }));

    return {
      id: meta.id,
      name: meta.name || meta.id,
      source: meta.source || 'claude',
      sub: !!meta.sub,
      goneSince: 0,
      color,
      dir,
      snake,
      prevSnake: snake.map(s => ({ x: s.x, y: s.y })),
      accumulated: Math.random() * 0.1,
      interval: 0.15 + Math.random() * 0.06,
      charge: 0,
      eatCooldown: 0,
      headAngle: Math.atan2(dir.y, dir.x),
      age: 0,
      role: null,
      level: link && link.levelOf ? link.levelOf(meta.id) : 1,
      stagger: 0,
      eaten: 0,
      width: RivalBrain.styleFor(null).width,
      path: null,
      target: null,
      dash: false,
      trail: [],
      swallow: Infinity,
      pull: null,
      helpers: []
    };
  }

  rivalInterval(r) {
    const base = RivalBrain.styleFor(r.role, r.level).interval || r.interval;
    if (r.stagger > 0) return base * 1.8;
    if (r.dash) return base * 0.38;
    return base * (r.charge > 0 ? 0.62 : 1);
  }

  // 0 → 1 between two grid steps, for sub-pixel motion.
  rivalHead(r) {
    const t = Math.max(0, Math.min(1, r.accumulated / this.rivalInterval(r)));
    const from = r.prevSnake[0] || r.snake[0];
    const to = r.snake[0];
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
  }

  // Rivals contest ordinary motes too — but never power-ups, and never
  // ones already under the player's nose. This stays competitive, not cruel.
  rivalMayHunt(f) {
    if (!this.rivalMayEat(f)) return false;
    const head = this.snake && this.snake[0];
    const { gap } = RivalBrain.RIVALRY[this.rivalry];
    return !(head && f.type === 'core' && Math.abs(f.x - head.x) + Math.abs(f.y - head.y) <= gap);
  }

  // Agent signals are always fair game. At the calm setting the player's core
  // motes are off limits while a run is on.
  rivalMayEat(f) {
    if (f.type === 'signal') return true;
    if (f.type !== 'core') return false;
    return RivalBrain.RIVALRY[this.rivalry].takesCore || this.state !== 'PLAYING';
  }

  updateAgentRivals(dt) {
    const link = this.agents;
    for (const r of this.agentRivals) {
      r.role = link && link.roleOf ? link.roleOf(r.id) : null;
      const level = link && link.levelOf ? link.levelOf(r.id) : 1;
      if (level > r.level) {
        // One ring marks a level gained. No text or sound.
        const at = this.rivalHead(r);
        this.particles.spawnShockwave((at.x + 0.5) * this.cellSize, (at.y + 0.5) * this.cellSize, r.color, 40, 0.5);
      }
      r.level = level;
      if (this.state === 'PLAYING') this.tallyRival(r);
      r.stagger = Math.max(0, r.stagger - dt);
      const style = RivalBrain.styleFor(r.role, r.level);
      if (!style.dash || r.stagger > 0) r.dash = false;
      r.age += dt;
      r.charge = Math.max(0, r.charge - dt * 1.6);
      r.eatCooldown = Math.max(0, r.eatCooldown - dt);
      r.swallow += dt * 1.3;
      // A role change reshapes the body gradually, never in one frame.
      r.width += (style.width - r.width) * Math.min(1, dt * 3);
      const targetAngle = Math.atan2(r.dir.y, r.dir.x);
      const delta = Math.atan2(Math.sin(targetAngle - r.headAngle), Math.cos(targetAngle - r.headAngle));
      r.headAngle += delta * Math.min(1, dt * 18);
      const interval = this.rivalInterval(r);
      r.accumulated += dt;
      if (r.accumulated >= interval) {
        r.accumulated = Math.min(interval, r.accumulated - interval);
        this.stepAgentRival(r);
      }
      if (r.dash && !this.reducedMotion) r.trail.push({ ...this.rivalHead(r), life: 0.35 });
      r.trail.forEach(t => { t.life -= dt; });
      r.trail = r.trail.filter(t => t.life > 0);
      this.updateRivalPull(r, style, dt);
      this.updateRivalHelpers(r, style, dt);
    }
  }

  stepAgentRival(r) {
    if (!r.snake.length) return;
    const style = RivalBrain.styleFor(r.role, r.level);
    const canEat = r.eatCooldown <= 0 && !r.pull;
    // Two rivals never chase the same mote.
    const claimed = new Set(this.agentRivals.filter(o => o !== r).map(o => o.target));
    const targets = canEat ? this.foods.filter(f => !claimed.has(f) && this.rivalMayHunt(f)) : [];

    const move = RivalBrain.plan({
      snake: r.snake,
      dir: r.dir,
      cols: this.gridWidth,
      rows: this.gridHeight,
      blocked: new Set(this.hazards.map(h => `${h.x},${h.y}`)),
      targets,
      vision: style.vision
    });
    r.path = move.path;
    r.target = move.target;
    r.dash = style.dash && r.stagger <= 0 && RivalBrain.isStraight(move.path);
    const oldLength = r.snake.length;
    r.prevSnake = r.snake.map(s => ({ x: s.x, y: s.y }));
    if (!move.next) return;

    r.dir = { x: move.next.x - r.snake[0].x, y: move.next.y - r.snake[0].y };
    r.snake.unshift(move.next);

    const eatIdx = canEat ? this.foods.findIndex(
      f => this.rivalMayEat(f) && f.x === move.next.x && f.y === move.next.y
    ) : -1;
    if (eatIdx !== -1) this.rivalConsume(r, this.foods.splice(eatIdx, 1)[0]);

    // A role has its own length; without one the snake grows by eating, up to 7.
    const limit = style.length || Math.min(7, eatIdx !== -1 ? oldLength + 1 : oldLength);
    for (let i = 0; i < 2 && r.snake.length > limit; i++) r.snake.pop();
  }

  rivalConsume(r, f) {
    const px = (f.x + 0.5) * this.cellSize;
    const py = (f.y + 0.5) * this.cellSize;
    this.particles.spawnFoodBurst(px, py, f.color || r.color, 12, 0.8);
    // A small readout makes the contest legible without stealing attention.
    // Readouts are budgeted globally (one per 2 s) so several busy rivals
    // never turn the arena into a ticker.
    const nowMs = performance.now();
    if (nowMs - (this.lastRivalTextAt || 0) > 2000) {
      this.lastRivalTextAt = nowMs;
      this.particles.spawnFloatingText(px, py - this.cellSize * 0.7, `${this.rivalLabel(r)} +1`, r.color, 10);
    }
    r.eatCooldown = RivalBrain.RIVALRY[this.rivalry].cooldown;
    r.swallow = 0;
    r.eaten++;
    if (this.state === 'PLAYING') this.tallyRival(r).motes++;
    // Audible only during play and only when the player is actually there;
    // no sound behind their back, no noise on the attract screen.
    if (this.state === 'PLAYING' && !document.hidden && document.hasFocus()) {
      window.soundEngine.playRivalEat();
    }
    this.ensureFoodSupply();
  }

  // The voyager draws a nearby mote in. As with the player's magnet, a captured
  // mote leaves `foods`, so nothing else can take it before it arrives.
  updateRivalPull(r, style, dt) {
    if (!r.pull) {
      if (!style.reach || r.eatCooldown > 0 || r.stagger > 0) return;
      const head = r.snake[0];
      const i = this.foods.findIndex(f => this.rivalMayHunt(f) &&
        f.age >= (f.entryDuration || 0.45) && Math.hypot(f.x - head.x, f.y - head.y) <= style.reach);
      if (i === -1) return;
      const food = this.foods.splice(i, 1)[0];
      r.pull = { food, from: { x: food.x, y: food.y }, progress: 0 };
      r.target = null;
      this.ensureFoodSupply();
      return;
    }
    const p = r.pull;
    p.progress = Math.min(1, p.progress + dt / 0.35);
    const head = this.rivalHead(r);
    const eased = p.progress * p.progress;
    p.food.x = p.from.x + (head.x - p.from.x) * eased;
    p.food.y = p.from.y + (head.y - p.from.y) * eased;
    if (p.progress < 1) return;
    r.pull = null;
    this.rivalConsume(r, p.food);
  }

  // The conductor's helpers stay close to it. They are show only: they never
  // eat, so delegating does not take more motes from the player.
  updateRivalHelpers(r, style, dt) {
    while (r.helpers.length < style.helpers) {
      const head = { x: r.snake[0].x, y: r.snake[0].y };
      r.helpers.push({
        snake: [head], prevSnake: [{ ...head }], dir: { ...r.dir },
        accumulated: r.helpers.length * 0.07
      });
    }
    if (r.helpers.length > style.helpers) r.helpers.length = style.helpers;
    if (!r.helpers.length) return;

    const blocked = new Set(this.hazards.map(h => `${h.x},${h.y}`));
    for (const [i, h] of r.helpers.entries()) {
      h.accumulated += dt;
      if (h.accumulated < 0.15) continue;
      h.accumulated = Math.min(0.15, h.accumulated - 0.15);
      // Each helper keeps to its own flank, so it never hides the leader.
      const side = i % 2 ? -3 : 3;
      const lead = r.snake[0];
      const { next } = RivalBrain.plan({
        snake: h.snake, dir: h.dir, cols: this.gridWidth, rows: this.gridHeight, blocked,
        leash: { x: lead.x - r.dir.y * side - r.dir.x, y: lead.y + r.dir.x * side - r.dir.y }
      });
      h.prevSnake = h.snake.map(s => ({ x: s.x, y: s.y }));
      if (!next) continue;
      h.dir = { x: next.x - h.snake[0].x, y: next.y - h.snake[0].y };
      h.snake.unshift(next);
      if (h.snake.length > 3) h.snake.pop();
    }
  }

  drawAgentRivals(ctx) {
    if (!this.agentRivals.length) return;
    const cell = this.cellSize;
    const playing = this.state === 'PLAYING';
    // Hovering a sidebar row spotlights that ribbon and recedes the rest.
    const hoverId = this.agents ? this.agents.hoverId : null;
    const spotlight = hoverId && this.agentRivals.some(r => r.id === hoverId) ? hoverId : null;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `600 ${Math.max(8, cell * 0.32)}px Inter, sans-serif`;

    for (const r of this.agentRivals) {
      if (!r.snake.length) continue;
      const lit = spotlight === r.id;
      const restAlpha = playing ? 0.62 : 0.92;
      const baseAlpha = spotlight ? (lit ? 1 : Math.min(0.22, restAlpha)) : restAlpha;
      const progress = Math.max(0, Math.min(1, r.accumulated / this.rivalInterval(r)));
      const pts = this.rivalPoints(r, progress, r.width);
      const hp = pts[0];

      // Role effects sit around the body, never on it.
      this.drawRivalRole(ctx, r, hp, baseAlpha * (playing ? 0.6 : 1));

      for (const h of r.helpers) {
        const t = Math.max(0, Math.min(1, h.accumulated / 0.15));
        const helperPts = this.rivalPoints(h, t, 0.22);
        ctx.globalAlpha = baseAlpha * 0.4;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(helperPts[0].x, helperPts[0].y);
        ctx.lineTo(hp.x, hp.y);
        ctx.stroke();
        this.drawRivalBody(ctx, helperPts, r.color, baseAlpha, playing);
        this.drawRivalFace(ctx, helperPts[0], Math.atan2(h.dir.y, h.dir.x), cell * 0.24, r.color, baseAlpha, false);
      }

      // A builder that just ate carries a soft swell from head to tail.
      const swell = r.role === 'builder' && r.swallow < 1 ? r.swallow * (pts.length - 1) : null;
      this.drawRivalBody(ctx, pts, r.color, baseAlpha, playing, swell);
      const headRadius = cell * (r.width + 0.02);
      // A stumble after a failed call shows as a head wobble that dies down.
      const wobble = this.reducedMotion ? 0 : Math.sin(r.age * 28) * 0.4 * Math.min(1, r.stagger);
      this.drawRivalFace(ctx, hp, (r.headAngle || 0) + wobble, headRadius, r.color, baseAlpha, r.dash);

      if (lit) {
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1.5, cell * 0.06);
        ctx.beginPath();
        ctx.arc(hp.x, hp.y, headRadius * 1.9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Session name above the head — the same name the sidebar row shows.
      ctx.globalAlpha = spotlight ? (lit ? 1 : 0.2) : (playing ? 0.5 : 0.85);
      ctx.fillStyle = r.color;
      ctx.fillText(
        (r.sub ? '· ' : '') + this.rivalLabel(r) + ' ' + '•'.repeat(r.level),
        hp.x,
        hp.y - cell * (lit ? 1.05 : Math.max(0.72, r.width + 0.3))
      );
    }
    ctx.restore();
  }

  // Same sub-pixel interpolation as the player ribbon.
  rivalPoints(body, progress, width) {
    const cell = this.cellSize;
    const len = body.snake.length;
    return body.snake.map((to, i) => {
      const from = body.prevSnake[i] || to;
      return {
        x: (from.x + (to.x - from.x) * progress + 0.5) * cell,
        y: (from.y + (to.y - from.y) * progress + 0.5) * cell,
        radius: cell * width * (1 - (i / len) * 0.4)
      };
    });
  }

  // Fluid body, tinted per agent. Each segment is stroked on its own, so the
  // translucent round caps overlap into the beads along the ribbon.
  drawRivalBody(ctx, pts, color, alpha, playing, swell = null) {
    ctx.globalAlpha = alpha;
    ctx.shadowColor = color;
    ctx.shadowBlur = playing ? 5 : 9;
    for (let i = pts.length - 1; i >= 1; i--) {
      const p1 = pts[i];
      const p0 = pts[i - 1];
      const bulge = swell === null ? 1 : 1 + 0.24 * Math.max(0, 1 - Math.abs(i - swell) / 1.6);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p0.x, p0.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = p1.radius * 2 * bulge;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  // Same head anatomy as the player, with dual optical sensors.
  drawRivalFace(ctx, point, angle, radius, color, alpha, dashing) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * (dashing ? 1.35 : 1), radius * (dashing ? 0.7 : 0.88), 0, 0, Math.PI * 2);
    ctx.fill();

    const ex = radius * 0.38;
    const ey = radius * (dashing ? 0.34 : 0.42);
    const er = radius * 0.227;
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(ex, -ey, er, 0, Math.PI * 2);
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(ex + 0.7, -ey, er * 0.4, 0, Math.PI * 2);
    ctx.arc(ex + 0.7, ey, er * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawRivalRole(ctx, r, head, alpha) {
    const cell = this.cellSize;
    const style = RivalBrain.styleFor(r.role, r.level);
    const centre = v => (v + 0.5) * cell;
    ctx.save();
    ctx.strokeStyle = r.color;
    ctx.fillStyle = r.color;

    // Scout: the planned route and a scanning ring.
    if (style.scan) {
      if (style.route && r.path && r.path.length > 1) {
        ctx.globalAlpha = alpha * 0.5;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([2, cell * 0.28]);
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        for (let i = 1; i < r.path.length; i++) ctx.lineTo(centre(r.path[i].x), centre(r.path[i].y));
        ctx.stroke();
        ctx.setLineDash([]);
        const end = r.path[r.path.length - 1];
        ctx.strokeRect(end.x * cell + 1, end.y * cell + 1, cell - 2, cell - 2);
      }
      const k = (r.age % 1.6) / 1.1;
      if (k < 1 && !this.reducedMotion) {
        ctx.globalAlpha = alpha * (1 - k) * 0.6;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(head.x, head.y, cell * (0.6 + k * style.scan), 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Runner: afterimages left by a dash.
    for (const t of r.trail) {
      ctx.globalAlpha = alpha * t.life * 0.9;
      ctx.beginPath();
      ctx.arc(centre(t.x), centre(t.y), cell * r.width * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Voyager: its reach.
    if (style.reach) {
      ctx.globalAlpha = alpha * 0.22;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(head.x, head.y, cell * style.reach, 0, Math.PI * 2);
      ctx.stroke();
    }

    // The mote being drawn in, whatever the role has become meanwhile.
    if (r.pull) {
      const f = r.pull.food;
      const x = centre(f.x);
      const y = centre(f.y);
      ctx.globalAlpha = alpha * 0.45;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(head.x, head.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.fillStyle = f.color || '#f4f4f5';
      ctx.beginPath();
      ctx.arc(x, y, cell * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  rivalLabel(r) {
    const link = this.agents;
    const name = r.name || r.id;
    const short = link && link.shortName ? link.shortName(name) : String(name).slice(0, 8);
    // Claude was the first provider; its ribbons stay unbadged. The others
    // carry a two-letter origin so a Codex run reads differently at a glance.
    const provider = (r.source || 'claude') === 'claude' ? '' :
      ((link && link.PROVIDERS && link.PROVIDERS[r.source] && link.PROVIDERS[r.source].short) || '');
    return provider ? `${provider} ${short}` : short;
  }

  // --- ATTRACT MODE: LIVING AUTONOMOUS AI SLITHER ---

  updateAISnake(dt) {
    this.aiAccumulated += dt;
    this.elapsedGameTime += dt;

    const targetAngle = Math.atan2(this.dir.y, this.dir.x);
    this.headAngle = this.lerpAngle(this.headAngle, targetAngle, Math.min(1.0, dt * 22));

    if (this.aiAccumulated >= this.aiStepInterval) {
      this.aiAccumulated -= this.aiStepInterval;
      this.stepAISnake();
    }
  }

  stepAISnake() {
    if (this.snake.length === 0) return;
    const head = this.snake[0];
    const target = (this.foods && this.foods.length > 0)
      ? this.foods[0]
      : { x: Math.floor(this.gridWidth / 2), y: Math.floor(this.gridHeight / 2) };

    const candidates = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 }
    ];

    const validMoves = candidates.filter(m => !(m.x === -this.dir.x && m.y === -this.dir.y));

    let bestMove = validMoves[0];
    let bestDist = Infinity;

    for (let m of validMoves) {
      let nx = head.x + m.x;
      let ny = head.y + m.y;

      if (this.mode === 'portal') {
        if (nx < 0) nx = this.gridWidth - 1;
        else if (nx >= this.gridWidth) nx = 0;
        if (ny < 0) ny = this.gridHeight - 1;
        else if (ny >= this.gridHeight) ny = 0;
      } else {
        if (nx < 0 || nx >= this.gridWidth || ny < 0 || ny >= this.gridHeight) continue;
      }

      let selfHit = false;
      for (let i = 0; i < this.snake.length - 1; i++) {
        if (this.snake[i].x === nx && this.snake[i].y === ny) {
          selfHit = true;
          break;
        }
      }
      if (selfHit) continue;

      const dist = Math.abs(target.x - nx) + Math.abs(target.y - ny);
      if (dist < bestDist) {
        bestDist = dist;
        bestMove = m;
      }
    }

    if (bestMove) this.dir = bestMove;

    this.prevSnake = this.snake.map(s => ({ x: s.x, y: s.y }));
    this.targetHeadAngle = Math.atan2(this.dir.y, this.dir.x);

    let newHead = { x: head.x + this.dir.x, y: head.y + this.dir.y };
    if (this.mode === 'portal') {
      if (newHead.x < 0) newHead.x = this.gridWidth - 1;
      else if (newHead.x >= this.gridWidth) newHead.x = 0;
      if (newHead.y < 0) newHead.y = this.gridHeight - 1;
      else if (newHead.y >= this.gridHeight) newHead.y = 0;
    } else {
      if (newHead.x < 0 || newHead.x >= this.gridWidth || newHead.y < 0 || newHead.y >= this.gridHeight) {
        this.resetAISnake();
        return;
      }
    }

    this.snake.unshift(newHead);

    let eatenIdx = -1;
    for (let i = 0; i < this.foods.length; i++) {
      if (this.foods[i].x === newHead.x && this.foods[i].y === newHead.y) {
        eatenIdx = i;
        break;
      }
    }

    if (eatenIdx !== -1) {
      const f = this.foods.splice(eatenIdx, 1)[0];
      const cellPx = this.cellSize;
      this.particles.spawnFoodBurst((f.x + 0.5) * cellPx, (f.y + 0.5) * cellPx, '#ffffff', 14, 0.8);
      this.spawnFood('core');
      if (this.snake.length > 8) this.snake.pop();
    } else {
      this.snake.pop();
    }
  }

  resetAISnake() {
    const cx = Math.floor(this.gridWidth / 2);
    const cy = Math.floor(this.gridHeight / 2);
    this.dir = { x: 1, y: 0 };
    this.snake = [
      { x: cx, y: cy },
      { x: cx - 1, y: cy },
      { x: cx - 2, y: cy },
      { x: cx - 3, y: cy }
    ];
    this.prevSnake = this.snake.map(s => ({ x: s.x, y: s.y }));
  }

  formatNumber(num) {
    return num.toString().padStart(3, '0');
  }

  startGame() {
    window.soundEngine.ensureContext();
    window.soundEngine.playGameStart();
    window.soundEngine.startAmbient();

    this.state = 'PLAYING';
    // Run count for the shell's home screen.
    this.store.setItem('plays', String((Number(this.store.getItem('plays')) || 0) + 1));
    this.score = 0;
    this.foodEatenCount = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.maxSessionCombo = 1;
    this.boostEnergy = this.maxBoostEnergy;
    this.boostUsesCount = 0;
    this.boost.reset();
    this.boostHoldOwner = null;
    this.lastInterval = 0;
    this.elapsedGameTime = 0;
    this.startTime = performance.now();
    this.frenzyRemainingTime = 60;
    this.cryoUnlocked = false;

    this.activePowerups = { speed: 0, freeze: 0, magnet: 0, ghost: 0 };
    this.hitStop = 0;
    this.slowMo = 0;
    this.impactCooldowns = {};
    this.danger = { level: 0, kind: null, cell: null, side: null };
    this.dangerView = { level: 0, kind: null, cell: null, side: null, nearMiss: false, nearMissSeverity: 0 };
    this.prevDangerLevel = 0;
    this.nearMissCooldown = 0;
    this.syncComboIntensity();
    this.hudCache = {};

    if (this.difficulty === 'easy') this.baseStepInterval = 0.14;
    else if (this.difficulty === 'hard') this.baseStepInterval = 0.09;
    else this.baseStepInterval = 0.115;

    this.stepInterval = this.baseStepInterval;
    this.accumulatedTime = 0;
    this.lastTime = performance.now();

    const startX = Math.floor(this.gridWidth / 2);
    const startY = Math.floor(this.gridHeight / 2);

    this.dir = { x: 1, y: 0 };
    this.inputQueue = [];
    this.headAngle = Math.atan2(this.dir.y, this.dir.x);
    this.targetHeadAngle = this.headAngle;

    this.snake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
      { x: startX - 3, y: startY }
    ];
    this.prevSnake = this.snake.map(s => ({ x: s.x, y: s.y }));

    this.foods = [];
    this.resetMagnetPull();
    this.hazards = [];
    this.particles.reset();
    this.agentRivals.forEach(r => { r.path = r.target = r.pull = null; });
    this.arenaTally.clear();

    // Materialization birth shockwave at center
    const cellPx = this.cellSize;
    const pxX = (startX + 0.5) * cellPx;
    const pxY = (startY + 0.5) * cellPx;
    this.particles.spawnShockwave(pxX, pxY, '#ffffff', 55, 0.45);
    this.particles.spawnFoodBurst(pxX, pxY, this.theme.primary, 22, 1.2);
    this.applyImpact('spawn', pxX, pxY);

    if (this.mode === 'hazards') this.generateHazards();

    this.spawnFood('core');
    if (this.mode === 'frenzy') {
      this.spawnFood('core');
      this.spawnFood('solar');
    }

    this.updateHUD();

    // Hide all modals immediately
    this.activeScreen = null;
    document.querySelectorAll('.game-modal').forEach(m => {
      m.classList.add('hidden');
      m.style.transform = '';
      m.style.opacity = '';
    });
    this.setHudVisible(true);
  }

  generateHazards() {
    this.hazards = [];
    const center = Math.floor(this.gridWidth / 2);

    const positions = [
      { x: 6, y: 6 }, { x: 7, y: 6 }, { x: 6, y: 7 },
      { x: this.gridWidth - 7, y: 6 }, { x: this.gridWidth - 8, y: 6 }, { x: this.gridWidth - 7, y: 7 },
      { x: 6, y: this.gridHeight - 7 }, { x: 7, y: this.gridHeight - 7 }, { x: 6, y: this.gridHeight - 8 },
      { x: this.gridWidth - 7, y: this.gridHeight - 7 }, { x: this.gridWidth - 8, y: this.gridHeight - 7 }, { x: this.gridWidth - 7, y: this.gridHeight - 8 },
      { x: center, y: 7 }, { x: center, y: this.gridHeight - 8 }
    ];

    positions.forEach(p => {
      this.hazards.push({ x: p.x, y: p.y, phase: Math.random() * Math.PI * 2 });
    });
  }

  spawnFood(type = null) {
    if (!type) {
      const rand = Math.random();
      if (rand < 0.65) type = 'core';
      else if (rand < 0.78) type = 'solar';
      else if (rand < 0.86) {
        if (this.snake.length >= CRYO_UNLOCK_LENGTH) this.cryoUnlocked = true;
        type = this.cryoUnlocked ? 'flux' : 'core';
      }
      else if (rand < 0.93) type = 'magnet';
      else type = 'ghost';
    }

    let pos = this.getRandomEmptyCell();
    if (!pos) return;

    this.foods.push({
      x: pos.x,
      y: pos.y,
      type,
      lifetime: PICKUP_EFFECTS[type].lifetime,
      age: 0,
      entryDuration: 0.45
    });

    // Kinetic birth ripple
    const cellPx = this.cellSize;
    const pxX = (pos.x + 0.5) * cellPx;
    const pxY = (pos.y + 0.5) * cellPx;
    const color = type === 'solar' ? '#f59e0b' : (type === 'flux' ? '#38bdf8' : (type === 'magnet' ? '#a855f7' : (type === 'ghost' ? 'rgba(255,255,255,0.7)' : '#ffffff')));
    this.particles.spawnShockwave(pxX, pxY, color, 28, 0.35);
  }

  // Rivals and natural expiry can drain the arena of motes. Always leave the
  // player something to chase — a lost pickup must never soft-lock a session.
  ensureFoodSupply() {
    const isCore = f => f.type === 'core';
    if (!(this.foods || []).some(isCore) && !this.pulledFoods.some(isCore)) {
      this.spawnFood('core');
    }
  }

  // --- QUANTUM MAGNET ---
  // Shared with CodexDemo, like step(): collection goes through this.handleEatFood.
  // A captured mote leaves the grid (`foods`) for `pulledFoods`: from then on it
  // cannot expire or be contested, and it is always collected on arrival.
  resetMagnetPull() {
    this.pulledFoods = [];
    this.pullCooldown = 0;
    this.pendingGrowth = 0;
  }

  updateMagnetPull(dt) {
    if (!this.snake.length) return;
    const wraps = this.mode === 'portal' || this.activePowerups.ghost > 0;

    if (this.activePowerups.magnet > 0) {
      const head = this.snake[0];
      for (let i = this.foods.length - 1; i >= 0; i--) {
        const f = this.foods[i];
        // Let the birth animation finish so a fresh mote is seen before it flies.
        if (!MAGNET_PULL.types.has(f.type) || f.age < (f.entryDuration || 0.45)) continue;

        let dx = Math.abs(head.x - f.x);
        let dy = Math.abs(head.y - f.y);
        if (wraps) {
          dx = Math.min(dx, this.gridWidth - dx);
          dy = Math.min(dy, this.gridHeight - dy);
        }
        const dist = Math.hypot(dx, dy);
        if (dist > MAGNET_PULL.radius) continue;

        this.foods.splice(i, 1);
        f.lifetime = Infinity;
        f.pull = {
          from: { x: f.x, y: f.y },
          elapsed: 0,
          duration: MAGNET_PULL.baseDuration + dist * MAGNET_PULL.durationPerCell,
          progress: 0
        };
        this.pulledFoods.push(f);
      }
    }

    this.pullCooldown = Math.max(0, this.pullCooldown - dt);
    if (!this.pulledFoods.length) return;

    // Home in on the head as it is drawn, not on its logical cell.
    const stepProgress = Math.max(0, Math.min(1, this.accumulatedTime / this.getCurrentInterval()));
    const head = this.getWrappedInterpolation(
      this.prevSnake[0], this.snake[0], stepProgress, this.gridWidth, this.gridHeight
    );

    for (const f of this.pulledFoods) {
      const p = f.pull;
      p.elapsed += dt;
      p.progress = Math.min(1, p.elapsed / p.duration);
      const eased = p.progress * p.progress; // accelerate into the head
      const pos = wraps
        ? this.getWrappedInterpolation(p.from, head, eased, this.gridWidth, this.gridHeight)
        : { x: p.from.x + (head.x - p.from.x) * eased, y: p.from.y + (head.y - p.from.y) * eased };
      f.x = pos.x;
      f.y = pos.y;
    }

    if (this.pullCooldown > 0) return;
    const arrived = this.pulledFoods.findIndex(f => f.pull.progress >= 1);
    if (arrived === -1) return;

    const food = this.pulledFoods.splice(arrived, 1)[0];
    this.pullCooldown = MAGNET_PULL.arrivalGap;
    this.pendingGrowth++;
    this.handleEatFood(food);
  }

  getRandomEmptyCell() {
    const occupied = new Set();
    this.snake.forEach(seg => occupied.add(`${seg.x},${seg.y}`));
    this.foods.forEach(f => occupied.add(`${f.x},${f.y}`));
    this.hazards.forEach(h => occupied.add(`${h.x},${h.y}`));

    const available = [];
    for (let x = 1; x < this.gridWidth - 1; x++) {
      for (let y = 1; y < this.gridHeight - 1; y++) {
        if (!occupied.has(`${x},${y}`)) {
          available.push({ x, y });
        }
      }
    }

    if (available.length === 0) return null;
    return available[Math.floor(Math.random() * available.length)];
  }

  handleInput(dx, dy) {
    if (this.state !== 'PLAYING') return;

    const lastDir = this.inputQueue.length > 0 
      ? this.inputQueue[this.inputQueue.length - 1] 
      : this.dir;

    if (dx !== 0 && dx === -lastDir.x) return;
    if (dy !== 0 && dy === -lastDir.y) return;
    if (dx === lastDir.x && dy === lastDir.y) return;

    if (this.inputQueue.length < 2) {
      this.inputQueue.push({ x: dx, y: dy });
      window.soundEngine.playTactileClick();
    }
  }

  setTurbo(active) {
    if (active) this.boost.press();
    else this.boost.release();
  }

  // A hold belongs to exactly one input source. A Space keyup, for example,
  // must not stop a boost that an arrow double-tap is still sustaining.
  setTurboSource(source, active) {
    if (active) {
      if (this.boostHoldOwner === source) return;
      // Space stays primary and may take over; other inputs must not cut a
      // hold that someone else already owns.
      if (this.boostHoldOwner && source !== 'space') return;
      // A flamed-out hold is still "pressed" until its key is released.
      if (this.boostHoldOwner && !this.isBoosting) this.boost.release();
      this.boostHoldOwner = source;
      this.setTurbo(true);
    } else {
      if (this.boostHoldOwner !== source) return;
      this.boostHoldOwner = null;
      this.setTurbo(false);
    }
  }

  // Focus loss and visibility changes always let go, regardless of source.
  releaseTurbo() {
    this.boostHoldOwner = null;
    this.setTurbo(false);
  }

  // silent: the shell pauses/resumes through its door, which owns the mix.
  togglePause(silent = false) {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      this.boost.reset();
      this.boostHoldOwner = null;
      this.pauseMenuIndex = 0;
      if (!silent) window.soundEngine.playMenuSelect();
      this.setHudVisible(false); // the pause report owns the frame now
      const modal = document.getElementById('pause-modal');
      if (modal) modal.classList.remove('hidden');
      this.updatePauseMenuUI();
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      if (!silent) window.soundEngine.playTactileClick();
      const modal = document.getElementById('pause-modal');
      if (modal) modal.classList.add('hidden');
      this.setHudVisible(true);
      this.lastTime = performance.now();
    }
  }

  // --- CONSOLE PAUSE MENU CONTROLS ---

  navigatePauseMenu(delta) {
    window.soundEngine.playMenuMove();
    const count = 5;
    this.pauseMenuIndex = (this.pauseMenuIndex + delta + count) % count;
    this.updatePauseMenuUI();
  }

  executePauseMenuAction() {
    window.soundEngine.playMenuSelect();
    switch (this.pauseMenuIndex) {
      case 0: // RESUME
        this.togglePause();
        break;
      case 1: // CODEX
        this.showCodexModal();
        break;
      case 2: // SETTINGS
        this.openScreen('settings-modal');
        break;
      case 3: // RESTART
        this.startGame();
        break;
      case 4: // MAIN MENU
        this.returnToMainMenu();
        break;
    }
  }

  updatePauseMenuUI() {
    const items = document.querySelectorAll('#pause-menu-list .command-menu-item');
    items.forEach((item, idx) => {
      item.classList.toggle('active', idx === this.pauseMenuIndex);
    });
    this.updatePauseTelemetry();
  }

  updatePauseTelemetry() {
    const scoreEl = document.getElementById('pause-score');
    if (scoreEl) scoreEl.textContent = this.formatNumber(this.score);
    const lenEl = document.getElementById('pause-length');
    if (lenEl) lenEl.textContent = this.snake.length;
    const comboEl = document.getElementById('pause-combo');
    if (comboEl) comboEl.textContent = `${this.combo}x`;
  }

  // Shortest arc angle interpolation
  lerpAngle(a, b, t) {
    let diff = (b - a) % (Math.PI * 2);
    if (diff < -Math.PI) diff += Math.PI * 2;
    if (diff > Math.PI) diff -= Math.PI * 2;
    return a + diff * t;
  }

  // Sub-pixel position interpolation with portal edge handling
  getWrappedInterpolation(from, to, progress, gridW, gridH) {
    if (!from || !to) return to || from || { x: 0, y: 0 };
    let dx = to.x - from.x;
    if (dx > gridW / 2) dx -= gridW;
    else if (dx < -gridW / 2) dx += gridW;

    let dy = to.y - from.y;
    if (dy > gridH / 2) dy -= gridH;
    else if (dy < -gridH / 2) dy += gridH;

    let x = from.x + dx * progress;
    let y = from.y + dy * progress;

    if (x < 0) x += gridW;
    if (x >= gridW) x -= gridW;
    if (y < 0) y += gridH;
    if (y >= gridH) y -= gridH;

    return { x, y };
  }

  // Also run by CodexDemo (codex-demo.js) on its own state. Keep side effects
  // behind this.handleEatFood / triggerDeath / unlockAchievement so the demo
  // can stay silent and never reach the live run.
  step() {
    if (this.inputQueue.length > 0) {
      this.dir = this.inputQueue.shift();
    }

    // Snapshot previous positions for 60/120 FPS sub-pixel kinetic interpolation
    this.prevSnake = this.snake.map(s => ({ x: s.x, y: s.y }));
    this.targetHeadAngle = Math.atan2(this.dir.y, this.dir.x);

    const head = this.snake[0];
    let newHead = { x: head.x + this.dir.x, y: head.y + this.dir.y };

    // Portal or Wall Bounds
    if (this.mode === 'portal') {
      if (newHead.x < 0) newHead.x = this.gridWidth - 1;
      else if (newHead.x >= this.gridWidth) newHead.x = 0;
      if (newHead.y < 0) newHead.y = this.gridHeight - 1;
      else if (newHead.y >= this.gridHeight) newHead.y = 0;
    } else {
      if (newHead.x < 0 || newHead.x >= this.gridWidth || newHead.y < 0 || newHead.y >= this.gridHeight) {
        if (this.activePowerups.ghost <= 0) {
          this.triggerDeath('wall');
          return;
        } else {
          if (newHead.x < 0) newHead.x = this.gridWidth - 1;
          else if (newHead.x >= this.gridWidth) newHead.x = 0;
          if (newHead.y < 0) newHead.y = this.gridHeight - 1;
          else if (newHead.y >= this.gridHeight) newHead.y = 0;
        }
      }
    }

    // Hazard Monoliths
    if (this.hazards.length > 0 && this.activePowerups.ghost <= 0) {
      for (let h of this.hazards) {
        if (h.x === newHead.x && h.y === newHead.y) {
          this.triggerDeath('hazard');
          return;
        }
      }
    }

    // Self-intersection
    if (this.activePowerups.ghost <= 0) {
      const limit = this.snake.length - (this.pendingGrowth > 0 ? 0 : 1);
      for (let i = 0; i < limit; i++) {
        if (this.snake[i].x === newHead.x && this.snake[i].y === newHead.y) {
          this.triggerDeath('self');
          return;
        }
      }
    } else {
      for (let i = 0; i < this.snake.length; i++) {
        if (this.snake[i].x === newHead.x && this.snake[i].y === newHead.y) {
          this.unlockAchievement('ach_ghost');
          break;
        }
      }
    }

    this.snake.unshift(newHead);

    let eatenIdx = -1;
    for (let i = 0; i < this.foods.length; i++) {
      if (this.foods[i].x === newHead.x && this.foods[i].y === newHead.y) {
        eatenIdx = i;
        break;
      }
    }

    if (eatenIdx !== -1) {
      const food = this.foods.splice(eatenIdx, 1)[0];
      this.handleEatFood(food);
    } else if (this.pendingGrowth > 0) {
      this.pendingGrowth--;
    } else {
      this.snake.pop();
    }
  }

  handleEatFood(food) {
    this.foodEatenCount++;
    this.unlockAchievement('ach_first_bite');

    const cellPx = this.cellSize;
    const pxX = (food.x + 0.5) * cellPx;
    const pxY = (food.y + 0.5) * cellPx;

    this.comboTimer = this.comboDuration;
    this.combo = Math.min(5, this.combo + 1);
    this.syncComboIntensity();
    if (this.combo > this.maxSessionCombo) {
      this.maxSessionCombo = this.combo;
      if (this.combo >= 3) this.unlockAchievement('ach_combo_3');
      if (this.combo >= 5) this.unlockAchievement('ach_combo_5');
    }

    const effect = PICKUP_EFFECTS[food.type] || PICKUP_EFFECTS.core;
    const basePts = effect.points;
    let particleColor = '#ffffff';
    let label = `+${basePts * this.combo}`;
    let pickupKey = null;

    window.soundEngine.playPickup(food.type, this.combo);

    switch (food.type) {
      case 'core':
        particleColor = this.theme.primary;
        this.applyImpact('core', pxX, pxY, this.dir);
        break;

      case 'signal':
        // Live local-agent tool result — reward + a small turbo top-up.
        label = `+${basePts * this.combo} ${food.tool || 'AGENT'}`;
        particleColor = food.color || '#67e8f9';
        this.applyImpact('core', pxX, pxY, this.dir);
        this.boostEnergy = Math.min(this.maxBoostEnergy, this.boostEnergy + effect.turbo);
        break;

      case 'solar':
        particleColor = '#f59e0b';
        this.applyImpact('solar', pxX, pxY, this.dir);
        break;

      case 'flux':
        particleColor = '#38bdf8';
        this.activePowerups.freeze = effect.duration;
        pickupKey = 'freeze';
        label = I18N[this.lang].powerupFreeze;
        this.unlockAchievement('ach_freeze');
        this.applyImpact('powerup', pxX, pxY, this.dir, 'flux');
        break;

      case 'magnet':
        particleColor = '#a855f7';
        this.activePowerups.magnet = effect.duration;
        pickupKey = 'magnet';
        label = I18N[this.lang].powerupMagnet;
        this.applyImpact('powerup', pxX, pxY, this.dir, 'magnet');
        break;

      case 'ghost':
        particleColor = 'rgba(255, 255, 255, 0.85)';
        this.activePowerups.ghost = effect.duration;
        pickupKey = 'ghost';
        label = I18N[this.lang].powerupGhost;
        this.applyImpact('powerup', pxX, pxY, this.dir, 'ghost');
        break;
    }

    if (this.mode === 'frenzy') {
      this.frenzyRemainingTime += 3.0;
    }

    const scoreAdd = basePts * this.combo * (this.activePowerups.speed > 0 ? 2 : 1);
    this.score += scoreAdd;

    if (this.score >= 100) this.unlockAchievement('ach_score_100');
    if (this.score >= 500) this.unlockAchievement('ach_score_500');
    if (this.score >= 1000) this.unlockAchievement('ach_score_1000');
    if (this.snake.length >= 25) this.unlockAchievement('ach_len_25');
    if (this.snake.length >= 50) this.unlockAchievement('ach_len_50');

    this.particles.spawnFoodBurst(pxX, pxY, particleColor, 18, 1.0);
    this.particles.spawnFloatingText(pxX, pxY - 12, label, particleColor, 12);

    this.spawnFood('core');
    if (Math.random() < 0.35 && this.foods.length < 3) {
      this.spawnFood();
    }

    this.updateHUD();
    if (pickupKey) this.announcePowerup(pickupKey, food.x, food.y);
  }

  triggerDeath(reason = 'wall') {
    this.state = 'GAME_OVER';
    this.boost.reset();
    this.boostHoldOwner = null;
    this.setHudVisible(false); // clear the arena before the report slides in
    this.danger = { level: 0, kind: null, cell: null, side: null };
    this.dangerView = { level: 0, kind: null, cell: null, side: null, nearMiss: false, nearMissSeverity: 0 };
    this.prevDangerLevel = 0;
    this.nearMissCooldown = 0;
    this.syncComboIntensityToZero();
    window.soundEngine.playDeath(reason);
    window.soundEngine.playImpact(1.15, 'low');

    const headPx = this.cellSize;
    const pxX = (this.snake[0].x + 0.5) * headPx;
    const pxY = (this.snake[0].y + 0.5) * headPx;

    this.applyImpact('death', pxX, pxY, reason === 'time' ? null : this.dir, reason);
    this.particles.spawnFoodBurst(pxX, pxY, reason === 'time' ? '#38bdf8' : '#ef4444', 36, 1.4);

    const isNewHigh = this.score > this.highScore;
    if (isNewHigh) {
      this.highScore = this.score;
      this.saveStorage();
      this.particles.spawnConfetti(this.canvas.width, this.canvas.height);
    }

    setTimeout(() => {
      if (this.stopped) return; // swapped out: its report is gone with its DOM
      this.showGameOverModal(isNewHigh);
    }, 450);
  }

  // SESSION REPORT
  showGameOverModal(isNewHigh) {
    document.querySelectorAll('.game-modal').forEach(m => m.classList.add('hidden'));
    const modal = document.getElementById('game-over-modal');
    if (modal) modal.classList.remove('hidden');
    this.activeScreen = 'game-over-modal';
    this.gameOverMenuIndex = 0;
    this.updateGameOverUI();

    document.getElementById('go-high').textContent = this.formatNumber(this.highScore);
    document.getElementById('go-food').textContent = this.foodEatenCount;
    document.getElementById('go-combo').textContent = `${this.maxSessionCombo}x`;

    const elapsedSec = Math.floor((performance.now() - this.startTime) / 1000);
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    document.getElementById('go-time').textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

    const rankEl = document.getElementById('go-rank');
    if (rankEl) rankEl.textContent = this.getSessionRank();

    const newRecordBadge = document.getElementById('new-record-badge');
    newRecordBadge.classList.toggle('hidden', !isNewHigh);

    this.renderArenaShare();
    this.animateReportScore(this.score);
  }

  // How the run's motes were split between the player and the agents. The
  // player always comes first: this is a share, not a ranking. Hidden when no
  // rival took anything.
  renderArenaShare() {
    const box = document.getElementById('go-share');
    if (!box) return;
    const agents = [...this.arenaTally.values()].filter(a => a.motes > 0).sort((a, b) => b.motes - a.motes);
    box.classList.toggle('hidden', !agents.length);
    if (!agents.length) return;

    const t = I18N[this.lang];
    const parts = [{ name: t.shareYou, color: 'var(--primary)', motes: this.foodEatenCount, you: true },
      ...agents.slice(0, 4)];
    const rest = agents.slice(4);
    if (rest.length) {
      parts.push({
        name: t.shareMore.replace('{n}', rest.length),
        color: 'var(--text-tertiary)',
        motes: rest.reduce((sum, a) => sum + a.motes, 0)
      });
    }

    const el = (tag, className, text) => {
      const node = document.createElement(tag);
      node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    };
    document.getElementById('go-share-bar').replaceChildren(...parts.filter(p => p.motes > 0).map(p => {
      const segment = el('i', '');
      segment.style.flexGrow = p.motes;
      segment.style.background = p.color;
      return segment;
    }));
    document.getElementById('go-share-list').replaceChildren(...parts.map(p => {
      const item = el('li', p.you ? 'share-item is-you' : 'share-item');
      item.style.setProperty('--sc', p.color);
      item.append(el('span', 'share-name', p.name));
      if (p.source && p.source !== 'claude') {
        const providers = this.agents && this.agents.PROVIDERS;
        const prov = providers && providers[p.source];
        const badge = el('span', 'share-src', prov ? prov.short : p.source.slice(0, 2).toUpperCase());
        badge.title = prov ? prov.label : p.source;
        item.append(badge);
      }
      if (p.level) item.append(el('span', 'share-level', '•'.repeat(p.level)));
      if (p.left) {
        const done = el('span', 'share-left', '✓');
        done.title = t.shareLeft;
        item.append(done);
      }
      item.append(el('strong', '', p.motes));
      return item;
    }));
  }

  getSessionRank() {
    let rank = this.score >= 1000 ? 'S' : (this.score >= 500 ? 'A' : (this.score >= 200 ? 'B' : 'C'));
    if (this.maxSessionCombo >= 4 && rank === 'B') rank = 'A';
    if (this.maxSessionCombo >= 5 && rank === 'A') rank = 'S';
    return rank;
  }

  animateReportScore(target) {
    const el = document.getElementById('go-score');
    if (!el) return;
    const duration = 700;
    const t0 = performance.now();
    const tick = (now) => {
      if (this.stopped) return;
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = this.formatNumber(Math.floor(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  navigateGameOverMenu(delta) {
    window.soundEngine.playMenuMove();
    this.gameOverMenuIndex = (this.gameOverMenuIndex + delta + 2) % 2;
    this.updateGameOverUI();
  }

  updateGameOverUI() {
    document.querySelectorAll('#gameover-menu-list .command-menu-item').forEach((item, idx) => {
      item.classList.toggle('active', idx === this.gameOverMenuIndex);
    });
  }

  executeGameOverAction() {
    window.soundEngine.playMenuSelect();
    if (this.gameOverMenuIndex === 0) this.startGame();
    else this.returnToMainMenu();
  }

  unlockAchievement(id) {
    if (this.unlockedAchievements.has(id)) return;
    this.unlockedAchievements.add(id);
    this.saveStorage();
    window.soundEngine.playAchievement();
    this.applyImpact('achievement');

    const t = I18N[this.lang];
    const data = t[id] || { title: id, desc: '' };

    const toast = document.getElementById('achievement-toast');
    document.getElementById('ach-title').textContent = data.title;
    document.getElementById('ach-desc').textContent = data.desc;

    toast.classList.remove('hidden');
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.classList.add('hidden'), 350);
    }, 3200);
  }

  loop(timestamp) {
    if (this.stopped) return; // set by the snake module's unmount()
    // Behind the home screen: nobody sees this frame unless the home blits it
    // as its live backdrop, and then 30 fps is enough. lastTime stays put so
    // the skipped time is not simulated (dt is clamped below anyway).
    const shell = this.shell;
    if (shell && shell.covered) {
      if (!shell.backdropLive || timestamp - (this.coveredAt || 0) < 33) {
        requestAnimationFrame((t) => this.loop(t));
        return;
      }
      this.coveredAt = timestamp;
    }
    if (!this.lastTime) this.lastTime = timestamp;
    // A frame timestamp can predate a performance.now() reset (start, resume),
    // so clamp below zero too: negative time breaks canvas radii.
    const dt = Math.max(0, Math.min(0.08, (timestamp - this.lastTime) / 1000));
    this.lastTime = timestamp;

    for (const key in this.impactCooldowns) {
      this.impactCooldowns[key] = Math.max(0, this.impactCooldowns[key] - dt);
    }

    // Hit-stop / slow-mo affect the simulation only. Camera shake keeps real dt
    // so the impact itself never gets frozen — that contrast is the whole feel.
    let simDt = dt;
    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - dt);
      simDt = dt * 0.06;
    } else if (this.slowMo > 0) {
      this.slowMo = Math.max(0, this.slowMo - dt);
      simDt = dt * 0.45;
    }

    this.update(simDt);
    this.draw(dt);

    // The archive stage animates only while the codex screen is open.
    if (this.activeScreen === 'codex-modal') {
      this.renderCodexStage(dt, timestamp);
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    this.particles.update(dt);

    // Rival agent ribbons live in both attract mode and gameplay (non-colliding),
    // and hold still while the game is paused.
    if (this.state !== 'PAUSED' && this.agentRivals.length) this.updateAgentRivals(dt);

    // Attract Mode: Living simulation while on the Main Menu
    if (this.state === 'START') {
      this.updateAISnake(dt);
      return;
    }

    if (this.state !== 'PLAYING') return;

    this.elapsedGameTime += dt;

    if (this.mode === 'frenzy') {
      this.frenzyRemainingTime -= dt;
      if (this.frenzyRemainingTime <= 0) {
        this.frenzyRemainingTime = 0;
        this.triggerDeath('time');
        return;
      }
      // The HUD owns this readout now; see updateHUD().
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.comboTimer = 0;
        this.syncComboIntensity();
      }
    }

    this.updateDangerTelegraph(dt);

    this.boost.update(dt);

    for (let p in this.activePowerups) {
      if (this.activePowerups[p] > 0) {
        this.activePowerups[p] = Math.max(0, this.activePowerups[p] - dt);
      }
    }

    this.updateMagnetPull(dt);

    // Food lifecycle with graceful dissolution
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      f.age += dt;
      if (f.age > f.lifetime) {
        const cellPx = this.cellSize;
        const pxX = (f.x + 0.5) * cellPx;
        const pxY = (f.y + 0.5) * cellPx;
        const color = f.color || (f.type === 'solar' ? '#f59e0b' : (f.type === 'flux' ? '#38bdf8' : (f.type === 'magnet' ? '#a855f7' : '#ffffff')));
        this.particles.spawnEvaporate(pxX, pxY, color);

        this.foods.splice(i, 1);
      }
    }
    this.ensureFoodSupply();

    const currentInterval = this.getCurrentInterval();

    // Smooth head orientation damping
    const targetAngle = Math.atan2(this.dir.y, this.dir.x);
    this.headAngle = this.lerpAngle(this.headAngle, targetAngle, Math.min(1.0, dt * 24));

    // A speed change (turbo, powerup) rescales the pending sub-step, so the
    // interpolated head never jumps forward or back.
    if (this.lastInterval && currentInterval !== this.lastInterval) {
      this.accumulatedTime *= currentInterval / this.lastInterval;
    }
    this.lastInterval = currentInterval;

    this.accumulatedTime += dt;
    if (this.accumulatedTime >= currentInterval) {
      this.accumulatedTime -= currentInterval;
      this.step();
    }

    this.updateHUD();
  }

  setHudVisible(visible) {
    const hud = document.getElementById('hud');
    if (!hud) return;
    clearTimeout(this.hudHideTimer);
    if (visible) {
      hud.classList.remove('hidden', 'is-exiting');
      if (!this.reducedMotion && hud.animate) {
        hud.classList.remove('is-entering');
        void hud.offsetWidth; // restart the entrance keyframe
        hud.classList.add('is-entering');
      }
    } else if (!hud.classList.contains('hidden')) {
      hud.classList.remove('is-entering');
      hud.classList.add('is-exiting');
      this.hudHideTimer = setTimeout(() => {
        hud.classList.add('hidden');
        hud.classList.remove('is-exiting');
      }, this.reducedMotion ? 0 : 140);
    }
  }

  // HUD inherits the world's time: boost quickens it, freeze/hit-stop/slow-mo
  // stretch it, and the [T] Decay slider reaches it too. The visuals then speak
  // the same language as the camera instead of running on a fixed web clock.
  updateHudTimeScale() {
    const hud = this.hudEls && this.hudEls['hud'];
    if (!hud) return;
    let s = 1;
    if (this.hitStop > 0) s *= 0.3;
    if (this.slowMo > 0) s *= Math.max(0.2, 1 - 0.45 * this.tuning.slowMo);
    if (this.activePowerups.freeze > 0) s *= 0.75;
    if (this.isBoosting) s *= 1.3;
    s /= Math.max(0.5, Math.min(2, this.tuning.decay));
    s = Math.max(0.25, Math.min(1.75, Math.round(s * 100) / 100));
    if (this.reducedMotion) s = 1;
    if (this.hudCache.timeScale !== s) {
      this.hudCache.timeScale = s;
      hud.style.setProperty('--hud-time-scale', s);
    }
  }

  // Heavy impacts only — the HUD takes a damped counter-kick, never the full
  // trauma. Runs on the pills, so it never fights the container's centering.
  kickHud(type, dx = 0, dy = 0) {
    if (type !== 'spawn' && type !== 'death' && type !== 'solar') return;
    if (this.reducedMotion || !this.hudEls) return;
    if (!dx && !dy) dy = -1; // time death has no travel direction
    const mag = type === 'death' ? 2.2 : (type === 'solar' ? 1.6 : 1.2);
    const duration = Math.round(220 * (this.hudCache.timeScale || 1));
    const targets = [
      [this.hudEls['hud-pill-left'], 1],
      [this.hudEls['hud-center-group'], 0.6],
      [this.hudEls['hud-pill-right'], 1]
    ];
    targets.forEach(([el, factor]) => {
      if (!el || !el.animate) return;
      const ox = (-dx * mag * factor).toFixed(2);
      const oy = (-dy * mag * factor).toFixed(2);
      el.animate([
        { transform: 'translate(0px, 0px)' },
        { transform: `translate(${ox}px, ${oy}px)` },
        { transform: 'translate(0px, 0px)' }
      ], { duration, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    });
  }

  // A pickup chip slides in from the arena cell it came from — the eye sees
  // where the information originated without a single extra word.
  announcePowerup(key, gx, gy) {
    const el = this.hudPowerEls[key];
    if (!el || this.reducedMotion || !el.root.animate) return;
    const dx = gx - this.gridWidth / 2;
    const dy = gy - this.gridHeight / 2;
    const len = Math.hypot(dx, dy) || 1;
    const dist = 8;
    const duration = Math.round(260 * (this.hudCache.timeScale || 1));
    el.root.animate([
      { transform: `translate(${(dx / len * dist).toFixed(1)}px, ${(dy / len * dist).toFixed(1)}px)` },
      { transform: 'translate(0px, 0px)' }
    ], { duration, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  }

  // Resolve the semantic CSS tokens once; build one chip per powerup up front.
  initHUD() {
    const ids = [
      'hud', 'hud-pill-left', 'hud-center-group', 'hud-pill-right',
      'hud-score', 'hud-high-score', 'hud-length', 'hud-record-stat',
      'hud-combo-val', 'boost-gauge', 'boost-bar-fill',
      'frenzy-timer-wrap', 'frenzy-timer'
    ];
    this.hudEls = {};
    ids.forEach(id => { this.hudEls[id] = document.getElementById(id); });
    if (!this.hudEls['hud-score']) return;

    const cs = window.getComputedStyle(document.documentElement);
    const root = document.getElementById('powerup-stack');
    Object.keys(HUD_POWERUPS).forEach(key => {
      const meta = HUD_POWERUPS[key];
      meta.color = (cs.getPropertyValue(meta.varName) || '').trim() || '#f4f4f5';
      if (!root) return;
      const chip = document.createElement('div');
      chip.className = 'powerup-chip hidden';
      chip.style.setProperty('--pw-color', meta.color);
      chip.innerHTML =
        '<span class="pw-icon" aria-hidden="true">' + meta.icon + '</span>' +
        '<svg class="pw-frame" viewBox="0 0 30 30" aria-hidden="true">' +
        '<rect class="pw-track" x="0.75" y="0.75" width="28.5" height="28.5" rx="5.25"/>' +
        '<rect class="pw-fill" x="0.75" y="0.75" width="28.5" height="28.5" rx="5.25" pathLength="100"/>' +
        '</svg>';
      root.appendChild(chip);
      this.hudPowerEls[key] = { root: chip, ratio: -1, sec: -1, secs: 0, leaveTimer: 0 };
    });
    // Effect boxes in pickup order; positions follow this list (kinetic HUD).
    this.hudPowerOrder = [];
    this.hudCache = {};
  }

  // A changed score brightens once and settles back — one flash, no pulse.
  popHudScore() {
    const el = this.hudEls && this.hudEls['hud-score'];
    if (!el || this.reducedMotion || !el.animate) return;
    el.animate([
      { color: '#ffffff', textShadow: '0 0 10px rgba(255, 255, 255, 0.55)' },
      { color: '#f4f4f5', textShadow: '0 0 6px rgba(255, 255, 255, 0.25)', offset: 0.35 },
      { color: '#d4d4d8', textShadow: '0 0 0 rgba(255, 255, 255, 0)' }
    ], {
      duration: Math.round(400 * (this.hudCache.timeScale || 1)),
      easing: 'ease-out'
    });
  }

  // Lays the effect boxes out in pickup order. The CSS transition on left
  // slides the ones behind an ending box into its place.
  layoutPowerups() {
    const step = (window.innerWidth <= 640 ? 26 + 6 : 30 + 10);
    this.hudPowerOrder.forEach((key, i) => {
      const el = this.hudPowerEls[key];
      if (el) el.root.style.left = `${i * step}px`;
    });
  }

  // One-shot class animation; re-adding restarts it.
  replayClass(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  updateHUD() {
    const E = this.hudEls;
    if (!E || !E['hud-score']) return;
    this.updateHudTimeScale();
    const c = this.hudCache;
    const t = I18N[this.lang] || I18N.az;

    // Identity: the current score dominates; the record only wakes up near the finish.
    if (c.score !== this.score) {
      c.score = this.score;
      E['hud-score'].textContent = this.formatNumber(this.score);
      this.popHudScore();
    }
    if (c.high !== this.highScore) {
      c.high = this.highScore;
      E['hud-high-score'].textContent = this.formatNumber(this.highScore);
    }
    const recordState = this.highScore > 0 && this.score > this.highScore ? 2
      : (this.highScore > 0 && this.score >= this.highScore * 0.9 ? 1 : 0);
    if (c.recordState !== recordState) {
      c.recordState = recordState;
      const stat = E['hud-record-stat'];
      if (stat) {
        stat.classList.toggle('is-near', recordState === 1);
        stat.classList.toggle('is-beaten', recordState === 2);
      }
    }
    if (c.length !== this.snake.length) {
      c.length = this.snake.length;
      E['hud-length'].textContent = this.snake.length;
    }

    // The multiplier stays beside the score; its timer is the ring on the head.
    if (c.combo !== this.combo) {
      c.combo = this.combo;
      const el = E['hud-combo-val'];
      el.textContent = `×${this.combo}`;
      el.classList.toggle('is-idle', this.combo <= 1);
      el.setAttribute('aria-label', `${this.combo}x ${t.combo}`);
    }

    // Turbo: the band's lower edge, shown only while it is not full.
    const boostStep = Math.round(Math.max(0, Math.min(1, this.boostEnergy / this.maxBoostEnergy)) * 100);
    if (c.boostStep !== boostStep && E['boost-bar-fill']) {
      c.boostStep = boostStep;
      E['boost-bar-fill'].style.transform = `scaleX(${boostStep / 100})`;
    }
    const shown = this.isBoosting || boostStep < 100;
    const low = this.boostEnergy <= BOOST_THRESHOLD || (this.isBoosting && this.boost.lowness() > 0);
    if ((c.boostShown !== shown || c.boosting !== this.isBoosting || c.boostLow !== low) && E['boost-gauge']) {
      c.boostShown = shown;
      c.boosting = this.isBoosting;
      c.boostLow = low;
      E['boost-gauge'].classList.toggle('is-shown', shown);
      E['boost-gauge'].classList.toggle('is-low', low);
      E['boost-gauge'].classList.toggle('is-active', this.isBoosting && !low);
    }
    // Crossing the activation threshold is the moment turbo stops answering:
    // the bracket that marks it brightens once.
    const below = this.boostEnergy <= BOOST_THRESHOLD;
    if (below && c.boostBelow === false && !this.reducedMotion && E['boost-gauge']) {
      const tick = E['boost-gauge'].querySelector('.boost-tick');
      if (tick && tick.animate) {
        tick.animate([
          { borderColor: 'rgba(255, 255, 255, 0.45)', boxShadow: '0 0 0 rgba(248, 113, 113, 0)' },
          { borderColor: '#f87171', boxShadow: '0 0 8px rgba(248, 113, 113, 0.8)', offset: 0.3 },
          { borderColor: 'rgba(255, 255, 255, 0.45)', boxShadow: '0 0 0 rgba(248, 113, 113, 0)' }
        ], { duration: Math.round(600 * (this.hudCache.timeScale || 1)), easing: 'ease-out' });
      }
    }
    c.boostBelow = below;
    if (c.boostLabel !== boostStep && E['boost-gauge']) {
      c.boostLabel = boostStep;
      E['boost-gauge'].setAttribute('aria-label', `${t.boost} ${boostStep}%`);
    }

    // Every active effect as a box, in pickup order. A new one joins the end,
    // an ending one shrinks out and the rest slide over; taking one again
    // refills it in place with a single pulse. The frame drains as time runs.
    let reflow = false;
    Object.keys(HUD_POWERUPS).forEach(key => {
      const el = this.hudPowerEls[key];
      if (!el) return;
      const secs = this.activePowerups[key] || 0;
      const at = this.hudPowerOrder.indexOf(key);
      if (secs <= 0) {
        if (at >= 0) {
          this.hudPowerOrder.splice(at, 1);
          reflow = true;
          el.root.classList.remove('is-entering', 'is-refreshed', 'is-warn');
          el.root.classList.add('is-leaving');
          clearTimeout(el.leaveTimer);
          el.leaveTimer = setTimeout(() => {
            el.root.classList.add('hidden');
            el.root.classList.remove('is-leaving');
          }, this.reducedMotion ? 0 : 240);
        }
        el.ratio = -1;
        el.sec = -1;
        el.secs = 0;
        return;
      }
      const meta = HUD_POWERUPS[key];
      if (at < 0) {
        clearTimeout(el.leaveTimer);
        this.hudPowerOrder.push(key);
        reflow = true;
        el.root.classList.remove('hidden', 'is-leaving', 'is-warn');
        this.layoutPowerups();
        if (!this.reducedMotion) this.replayClass(el.root, 'is-entering');
      } else if (secs > el.secs + 0.05 && !this.reducedMotion) {
        this.replayClass(el.root, 'is-refreshed');
        el.root.classList.remove('is-warn');
      }
      if (secs <= 2 && el.secs > 2 && !this.reducedMotion) el.root.classList.add('is-warn');
      el.secs = secs;
      const rStep = Math.round(Math.max(0, Math.min(1, secs / meta.full)) * 100);
      if (el.ratio !== rStep) {
        el.ratio = rStep;
        el.root.style.setProperty('--p', rStep);
      }
      const sec = Math.ceil(secs);
      if (el.sec !== sec) {
        el.sec = sec;
        const name = t[meta.labelKey] || key;
        el.root.setAttribute('aria-label', `${name}: ${sec}s`);
      }
    });
    if (reflow) this.layoutPowerups();

    if (this.mode === 'frenzy') {
      const f = Math.ceil(this.frenzyRemainingTime);
      if (c.frenzy !== f && E['frenzy-timer']) {
        c.frenzy = f;
        E['frenzy-timer'].textContent = f;
      }
    }
  }

  // --- RENDER PIPELINE ---
  draw(dt = 0) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Deep studio background
    ctx.fillStyle = this.theme.bg;
    ctx.fillRect(0, 0, w, h);

    const shake = this.particles.getShakeOffset(dt);
    ctx.save();
    // Zoom + rotation pivot around arena center; translation is the impact kick.
    ctx.translate(w / 2 + shake.x, h / 2 + shake.y);
    ctx.scale(shake.zoom, shake.zoom);
    if (shake.rot !== 0) ctx.rotate(shake.rot);
    ctx.translate(-w / 2, -h / 2);

    // 1. Minimal Hairline Grid
    this.drawGrid(ctx, w, h);
    this.boost.drawFocus(ctx, w, h);

    // 2. Monolith Hazards
    this.drawHazards(ctx);

    // 3. Procedural Luminous Motes
    this.drawFoods(ctx);

    // 3b. Rival agent ribbons (telemetry, non-colliding, under the player)
    if (this.agentRivals && this.agentRivals.length) this.drawAgentRivals(ctx);

    // 4. Kinetic Snake Ribbon
    if (this.snake.length > 0) {
      this.drawSnake(ctx);
    }

    // 5. Particles & Light Rings
    this.particles.draw(ctx);

    // 6. Imminent-collision telegraph + Subtle Arena Perimeter
    if (this.state === 'PLAYING') this.drawDanger(ctx, w, h);
    this.drawBoundaries(ctx, w, h);

    ctx.restore();

    // 7. Full-frame feedback (unshaken): flash + vignette + post-processing
    this.particles.drawScreenFx(ctx, w, h);
    this.applyPostFx(ctx, w, h);
  }

  drawGrid(ctx, w, h) {
    const cell = this.cellSize;
    ctx.save();
    ctx.strokeStyle = this.theme.grid;
    ctx.lineWidth = 1;

    for (let x = 0; x <= this.gridWidth; x++) {
      ctx.beginPath();
      ctx.moveTo(x * cell, 0);
      ctx.lineTo(x * cell, h);
      ctx.stroke();
    }
    for (let y = 0; y <= this.gridHeight; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * cell);
      ctx.lineTo(w, y * cell);
      ctx.stroke();
    }

    // Subtle edge vignette
    const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.35, w / 2, h / 2, w * 0.65);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  drawBoundaries(ctx, w, h) {
    ctx.save();
    if (this.mode === 'portal') {
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(1, 1, w - 2, h - 2);
    } else {
      ctx.strokeStyle = this.theme.boundary;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(1, 1, w - 2, h - 2);
    }
    ctx.restore();
  }

  drawHazards(ctx) {
    if (this.hazards.length === 0) return;
    const cell = this.cellSize;
    const now = performance.now() * 0.003;

    ctx.save();
    for (let h of this.hazards) {
      const pxX = h.x * cell;
      const pxY = h.y * cell;
      const pulse = 0.5 + Math.sin(now + h.phase) * 0.25;

      // Dark obsidian monolith
      ctx.fillStyle = '#18181b';
      ctx.fillRect(pxX + 3, pxY + 3, cell - 6, cell - 6);

      // Razor-thin warning border
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pxX + 3, pxY + 3, cell - 6, cell - 6);
    }
    ctx.restore();
  }

  // Mesmerizing Procedural Quantum Entities (Tactile Entry / Exit Physics & Proximity Tension)
  drawFoods(ctx) {
    const cell = this.cellSize;
    const now = performance.now() * 0.004;

    ctx.save();
    for (let f of this.foods.concat(this.pulledFoods)) {
      const pxX = (f.x + 0.5) * cell;
      const pxY = (f.y + 0.5) * cell;
      const radius = cell * 0.38;

      // 1. Kinetic Entry Elastic Scale
      const entryDur = f.entryDuration || 0.45;
      let entryScale = 1.0;
      if (f.age < entryDur) {
        const t = Math.max(0, Math.min(1.0, f.age / entryDur));
        entryScale = Math.sin(-13 * (t + 1) * Math.PI * 0.5) * Math.pow(2, -10 * t) + 1;
      }

      // 2. Kinetic Exit / Dissolution Scale
      let exitScale = 1.0;
      let trembleX = 0;
      let trembleY = 0;
      if (f.lifetime < Infinity) {
        const timeLeft = f.lifetime - f.age;
        if (timeLeft < 0.75) {
          const tExit = Math.max(0, timeLeft / 0.75);
          exitScale = tExit * tExit; // Smooth quadratic shrink to singularity
        } else if (timeLeft < 2.5) {
          // Urgent harmonic micro-vibration
          const urgency = 1.0 - (timeLeft - 0.75) / 1.75;
          trembleX = Math.sin(now * 32 + f.x) * (urgency * 1.8);
          trembleY = Math.cos(now * 28 + f.y) * (urgency * 1.8);
        }
      }

      // 3. Dynamic Proximity Tension (Entity senses the approaching snake)
      let leanX = 0;
      let leanY = 0;
      let proximity = 0;
      if (!f.pull && this.snake && this.snake.length > 0) {
        const head = this.snake[0];
        const dx = head.x - f.x;
        const dy = head.y - f.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 4.5 && dist > 0.05) {
          proximity = 1.0 - (dist / 4.5);
          leanX = (dx / dist) * (cell * 0.2 * proximity);
          leanY = (dy / dist) * (cell * 0.2 * proximity);
        }
      }

      // 4. Smooth Floating Vertical Bobbing
      // Motes in flight stay on their path and shrink as they are drawn in.
      const bob = f.pull ? 0 : Math.sin(now * 3.8 + f.x * 2.2 + f.y * 1.8) * (cell * 0.065);
      const pullScale = f.pull ? 1 - 0.45 * f.pull.progress : 1;
      const totalScale = Math.max(0.01, entryScale * exitScale * pullScale);

      ctx.save();
      ctx.translate(pxX + leanX + trembleX, pxY + leanY + bob + trembleY);
      ctx.scale(totalScale, totalScale);

      // --- 5. ENTITY ARTISTRY ---

      if (f.type === 'core') {
        // === LUMINOUS QUANTUM PEARL ===
        const breath = 1.0 + Math.sin(now * 4.5) * 0.06 + proximity * 0.16;
        ctx.scale(breath, breath);

        // Radiant soft aura
        const aura = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 2.0);
        aura.addColorStop(0, `rgba(255, 255, 255, ${0.4 + proximity * 0.4})`);
        aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 2.0, 0, Math.PI * 2);
        ctx.fill();

        // Pearl nucleus
        const pearlGrad = ctx.createRadialGradient(-radius * 0.2, -radius * 0.2, 1, 0, 0, radius * 0.7);
        pearlGrad.addColorStop(0, '#ffffff');
        pearlGrad.addColorStop(0.7, '#f4f4f5');
        pearlGrad.addColorStop(1, '#a1a1aa');
        ctx.fillStyle = pearlGrad;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
        ctx.fill();

        // Dual Orbiting Micro-Satellites
        const sat1 = now * 3.2;
        const sat1X = Math.cos(sat1) * (radius * 1.35);
        const sat1Y = Math.sin(sat1) * (radius * 0.85);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sat1X, sat1Y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        const sat2 = -now * 2.4 + Math.PI;
        const sat2X = Math.cos(sat2) * (radius * 0.95);
        const sat2Y = Math.sin(sat2) * (radius * 1.45);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(sat2X, sat2Y, 1.4, 0, Math.PI * 2);
        ctx.fill();

      } else if (f.type === 'solar') {
        // === SOLAR SINGULARITY (Amber Pulsar) ===
        // Radiant solar heat aura
        const solarAura = ctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius * 2.2);
        solarAura.addColorStop(0, 'rgba(245, 158, 11, 0.55)');
        solarAura.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = solarAura;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 2.2, 0, Math.PI * 2);
        ctx.fill();

        // 4 Spinning Solar Flare Rays
        ctx.save();
        ctx.rotate(now * 0.9);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(0, -radius * 0.6);
          ctx.lineTo(0, -radius * 1.5);
          ctx.stroke();
          ctx.rotate(Math.PI / 2);
        }
        ctx.restore();

        // Counter-rotating accretion rings
        ctx.save();
        ctx.rotate(now * 1.5);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.rotate(-now * 2.2);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.85, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Incandescent core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.45, 0, Math.PI * 2);
        ctx.fill();

      } else if (f.type === 'flux') {
        // === CRYO FLUX (Faceted Frost Prism) ===
        ctx.save();
        ctx.rotate(now * 1.1);

        const s = radius * 1.05;

        // Outer crystal boundary
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s, 0);
        ctx.closePath();
        ctx.stroke();

        // Internal crystal refraction facets
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.fill();

        ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(0, s);
        ctx.moveTo(-s, 0);
        ctx.lineTo(s, 0);
        ctx.stroke();

        // 4 Vertex sparkle glints
        const glint = (Math.sin(now * 8) + 1) * 0.5;
        ctx.fillStyle = '#ffffff';
        const vertices = [{ x: 0, y: -s }, { x: s, y: 0 }, { x: 0, y: s }, { x: -s, y: 0 }];
        vertices.forEach(v => {
          ctx.beginPath();
          ctx.arc(v.x, v.y, 1.2 + glint * 1.0, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();

      } else if (f.type === 'magnet') {
        // === QUANTUM MAGNET (Dual Attractor Dipole) ===
        const orbitAngle = now * 2.8;
        const d = radius * 0.72;
        const poleAX = Math.cos(orbitAngle) * d;
        const poleAY = Math.sin(orbitAngle) * d;
        const poleBX = -poleAX;
        const poleBY = -poleAY;

        // Ambient magnetic flux loops
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 1.4, radius * 0.7, orbitAngle, 0, Math.PI * 2);
        ctx.stroke();

        // Dynamic electric plasma arc between poles
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(poleAX, poleAY);
        const midJitterX = (Math.sin(now * 25) * 4);
        const midJitterY = (Math.cos(now * 25) * 4);
        ctx.lineTo(midJitterX, midJitterY);
        ctx.lineTo(poleBX, poleBY);
        ctx.stroke();

        // Pole A
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(poleAX, poleAY, radius * 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Pole B
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(poleBX, poleBY, radius * 0.35, 0, Math.PI * 2);
        ctx.fill();

      } else if (f.type === 'ghost') {
        // === SPECTRAL VOID (Phase Aperture) ===
        // Moiré phase rings
        ctx.save();
        ctx.rotate(now * 1.2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([2, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.rotate(-now * 1.6);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.85, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Phase-shifting center singularity
        const phaseAlpha = 0.4 + Math.sin(now * 6) * 0.3;
        ctx.fillStyle = `rgba(255, 255, 255, ${phaseAlpha})`;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.4, 0, Math.PI * 2);
        ctx.fill();

      } else if (f.type === 'signal') {
        // === AGENT SIGNAL (live tool result from a local agent) ===
        const sigColor = f.color || '#67e8f9';
        const sigPulse = 1 + Math.sin(now * 7 + f.x) * 0.12;
        ctx.scale(sigPulse, sigPulse);

        const halo = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 2.1);
        halo.addColorStop(0, sigColor);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.save();
        ctx.rotate(now * 1.9);
        ctx.strokeStyle = sigColor;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-radius * 0.55, -radius * 0.55, radius * 1.1, radius * 1.1);
        ctx.restore();

        ctx.fillStyle = sigColor;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
        ctx.fill();

        // Crosshair ticks — reads as a data packet, not another pearl.
        ctx.strokeStyle = sigColor;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-radius * 1.3, 0); ctx.lineTo(-radius * 0.75, 0);
        ctx.moveTo(radius * 0.75, 0); ctx.lineTo(radius * 1.3, 0);
        ctx.moveTo(0, -radius * 1.3); ctx.lineTo(0, -radius * 0.75);
        ctx.moveTo(0, radius * 0.75); ctx.lineTo(0, radius * 1.3);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }
    ctx.restore();
  }

  // 60/120 FPS Sub-Pixel Kinetic Snake Ribbon Rendering
  drawSnake(ctx) {
    const cell = this.cellSize;
    const len = this.snake.length;

    ctx.save();

    if (this.activePowerups.ghost > 0) {
      ctx.globalAlpha = 0.4 + Math.sin(performance.now() * 0.008) * 0.15;
    }

    // Sub-step progress (0.0 to 1.0)
    const currentInterval = this.getCurrentInterval();

    const progress = (this.state === 'PLAYING')
      ? Math.max(0, Math.min(1.0, this.accumulatedTime / currentInterval))
      : 1.0;

    // Calculate sub-pixel interpolated coordinates for every segment
    const interpPoints = [];
    for (let i = 0; i < len; i++) {
      const from = (this.prevSnake && this.prevSnake[i])
        ? this.prevSnake[i]
        : (this.prevSnake && this.prevSnake[this.prevSnake.length - 1] ? this.prevSnake[this.prevSnake.length - 1] : this.snake[i]);
      const to = this.snake[i];

      const pos = this.getWrappedInterpolation(from, to, progress, this.gridWidth, this.gridHeight);
      const pxX = (pos.x + 0.5) * cell;
      const pxY = (pos.y + 0.5) * cell;

      // Subtle organic breathing undulation along body
      const wavePhase = this.elapsedGameTime * 14 - i * 0.48;
      const waveAmp = (i > 0 && i < len - 1) ? Math.sin(wavePhase) * (cell * 0.04) : 0;
      const perpX = -this.dir.y * waveAmp;
      const perpY = this.dir.x * waveAmp;

      const segProgress = i / len;
      const radius = (cell * 0.44) * (1.0 - segProgress * 0.36) * this.boost.radiusScale(segProgress, len);

      interpPoints.push({
        x: pxX + perpX,
        y: pxY + perpY,
        radius
      });
    }

    this.boost.drawStreaks(ctx, interpPoints[0], this.headAngle, cell, this.theme.primary);

    // 1. Draw smooth fluid body segments from tail to head
    for (let i = len - 1; i >= 1; i--) {
      const p1 = interpPoints[i];
      const p0 = interpPoints[i - 1];
      const segProgress = i / len;
      const color = segProgress < 0.4 ? this.theme.snakeBodyStart : this.theme.snakeBodyEnd;

      // Connect adjacent segments if contiguous
      const distSq = (p1.x - p0.x) ** 2 + (p1.y - p0.y) ** 2;
      if (distSq < (cell * 2.4) ** 2) {
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p0.x, p0.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = p1.radius * 2.0;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    this.boost.drawPulse(ctx, interpPoints, cell);

    // 2. Sculpted Optical Head with smooth rotational damping
    const headPt = interpPoints[0];
    const headRadius = cell * 0.46;

    ctx.save();
    ctx.translate(headPt.x, headPt.y);
    ctx.rotate(this.headAngle);

    // Diegetic state lives where the eye already is — no HUD glance needed.
    if (this.state === 'PLAYING') {
      if (this.combo > 1) {
        const strength = Math.min(1, (this.combo - 1) / 4);
        const ratio = Math.max(0, Math.min(1, this.comboTimer / this.comboDuration));
        const ringR = headRadius + cell * 0.22;
        const lw = Math.max(2.5, cell * 0.11);

        // Dim full track first — the lit arc then reads as a draining charge.
        ctx.save();
        ctx.globalAlpha *= 0.2;
        ctx.strokeStyle = this.theme.accent;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.globalAlpha *= 0.7 + 0.3 * strength;
        ctx.strokeStyle = this.theme.accent;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.shadowColor = this.theme.accent;
        ctx.shadowBlur = 5 + 9 * strength;
        const end = -Math.PI / 2 + Math.PI * 2 * ratio;
        ctx.beginPath();
        ctx.arc(0, 0, ringR, -Math.PI / 2, end);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(Math.cos(end) * ringR, Math.sin(end) * ringR, lw * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (this.boostReadyFlash > 0) {
        const p = 1 - this.boostReadyFlash / 0.5;
        ctx.save();
        ctx.globalAlpha *= (1 - p) * 0.6;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, headRadius + cell * (0.12 + p * 0.5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    this.boost.drawIgnition(ctx, cell);
    // Only the head and its optics stretch; the state rings above stay circular.
    const stretch = this.boost.headScale();
    ctx.scale(stretch.x, stretch.y);
    this.boost.drawTongue(ctx, headRadius, cell);

    // Head capsule
    ctx.fillStyle = this.theme.snakeHead;
    ctx.beginPath();
    ctx.ellipse(0, 0, headRadius, headRadius * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    // Precision micro optical apertures (clean dual sensor dots)
    const eyeOffsetX = headRadius * 0.38;
    const eyeOffsetY = headRadius * 0.42;
    const eyeRadius = cell * 0.11;

    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(eyeOffsetX, -eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX, eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    // Inner optical flare
    ctx.fillStyle = this.theme.accent;
    ctx.beginPath();
    ctx.arc(eyeOffsetX + 0.8, -eyeOffsetY, eyeRadius * 0.4, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + 0.8, eyeOffsetY, eyeRadius * 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // head rotation

    // A tiny upright chip makes the ring unambiguous: "3x", not just a glow.
    if (this.state === 'PLAYING' && this.combo > 1) {
      const label = `${this.combo}x`;
      const fontPx = Math.max(10, Math.round(cell * 0.42));
      ctx.save();
      ctx.font = `700 ${fontPx}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const w = ctx.measureText(label).width + 12;
      const h = fontPx + 8;
      const cx = headPt.x;
      const cy = headPt.y - headRadius - cell * 0.72 - h / 2;
      ctx.globalAlpha *= 0.92;
      ctx.fillStyle = 'rgba(8, 8, 12, 0.82)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = this.theme.accent;
      ctx.globalAlpha *= 0.55;
      ctx.stroke();
      ctx.globalAlpha = 1; // the numeral stays crisp even in spectral phase
      ctx.fillStyle = this.theme.accent;
      ctx.fillText(label, cx, cy + 0.5);
      ctx.restore();
    }

    ctx.restore();
  }

  renderStartScreenGrid() {
    this.draw();
  }

  // The shell is swapping this game out: stop the frame loop and drop every
  // listener, observer and agent subscription it holds.
  teardown() {
    this.stopped = true;
    this.listeners.abort();
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.resizeObserver = null;
    this.linkOffs.forEach(off => off());
    this.linkOffs = [];
  }

  bindEvents() {
    // The arena follows its own box, not just the window: collapsing the
    // sidebar (G) or any layout change refits the grid. Coalesced per frame.
    let resizeQueued = false;
    const refit = () => {
      if (resizeQueued) return;
      resizeQueued = true;
      requestAnimationFrame(() => {
        resizeQueued = false;
        this.resizeCanvas();
        this.initPostFx();
        this.draw();
      });
    };
    window.addEventListener('resize', refit, { signal: this.listeners.signal });
    const arenaBox = this.root;
    if (arenaBox && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(refit);
      this.resizeObserver.observe(arenaBox);
      // The touch pad can appear after the first fit; the arena makes room then.
      const pad = document.getElementById('mobile-controls');
      if (pad) this.resizeObserver.observe(pad);
    }

    // First tap of a possible same-direction double-tap. Only a fresh keydown
    // advances it, so auto-repeat and a plain release cannot arm the turbo.
    let dirTap = null;

    window.addEventListener('keydown', (e) => {
      // A shell screen (home, onboarding) covers this game: it owns the keyboard.
      if (this.shell && this.shell.covered) return;
      // Still going through the door from the home: a held key must not act
      // before the player has arrived.
      if (this.shell && this.shell.entering) return;
      window.soundEngine.ensureContext();

      // Live game-feel tuner takes priority so sliders never steer the snake.
      const tuningPanel = document.getElementById('tuning-panel');
      const tuningOpen = tuningPanel && !tuningPanel.classList.contains('hidden');
      if (e.code === 'KeyT') {
        e.preventDefault();
        this.toggleTuningPanel();
        return;
      }
      if (tuningOpen && e.code === 'Escape') {
        e.preventDefault();
        tuningPanel.classList.add('hidden');
        return;
      }
      if (tuningOpen) return;

      // A tap left over from a previous run must not arm turbo on restart.
      if (this.state !== 'PLAYING') dirTap = null;

      // Active console screen (archive / milestones / preferences)
      if (this.activeScreen === 'codex-modal' || this.activeScreen === 'achievements-modal' || this.activeScreen === 'settings-modal') {
        if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          this.closeScreen();
          return;
        }

        if (this.activeScreen === 'codex-modal') {
          if (e.code === 'KeyW' || e.code === 'ArrowUp') {
            e.preventDefault();
            this.navigateCodex(-1);
          } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
            e.preventDefault();
            this.navigateCodex(1);
          }
          return;
        }

        if (this.activeScreen === 'achievements-modal') {
          if (e.code === 'KeyW' || e.code === 'ArrowUp') {
            e.preventDefault();
            this.navigateAchievements(-1);
          } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
            e.preventDefault();
            this.navigateAchievements(1);
          }
          return;
        }

        if (this.activeScreen === 'settings-modal') {
          if (e.code === 'KeyW' || e.code === 'ArrowUp') {
            e.preventDefault();
            this.navigateSettings(-1);
          } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
            e.preventDefault();
            this.navigateSettings(1);
          } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
            e.preventDefault();
            this.adjustSettingsValue(-1);
          } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
            e.preventDefault();
            this.adjustSettingsValue(1);
          } else if (e.code === 'Enter' || e.code === 'Space') {
            e.preventDefault();
            this.activateSettingsRow();
          }
          return;
        }
      }

      // Session Report navigation
      if (this.activeScreen === 'game-over-modal') {
        if (e.code === 'KeyW' || e.code === 'ArrowUp') {
          e.preventDefault();
          this.navigateGameOverMenu(-1);
        } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
          e.preventDefault();
          this.navigateGameOverMenu(1);
        } else if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.executeGameOverAction();
        }
        return;
      }

      // Console Pause Menu Navigation
      if (this.state === 'PAUSED') {
        if (e.code === 'KeyW' || e.code === 'ArrowUp') {
          e.preventDefault();
          this.navigatePauseMenu(-1);
        } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
          e.preventDefault();
          this.navigatePauseMenu(1);
        } else if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.executePauseMenuAction();
        } else if (e.code === 'KeyP' || e.code === 'Escape') {
          e.preventDefault();
          this.togglePause();
        } else if (e.code === 'KeyF') {
          e.preventDefault();
          this.toggleFullscreen();
        }
        return;
      }

      // Video Game Menu Console Navigation when in START state
      if (this.state === 'START') {
        if (e.code === 'KeyW' || e.code === 'ArrowUp') {
          e.preventDefault();
          this.navigateMenu(-1);
        } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
          e.preventDefault();
          this.navigateMenu(1);
        } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
          e.preventDefault();
          if (this.menuIndex === 1) this.cycleMode(-1);
          else if (this.menuIndex === 2) this.cycleDifficulty(-1);
        } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
          e.preventDefault();
          if (this.menuIndex === 1) this.cycleMode(1);
          else if (this.menuIndex === 2) this.cycleDifficulty(1);
        } else if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.executeMenuAction();
        } else if (e.code === 'Escape') {
          e.preventDefault();
          this.openHome();
        } else if (e.code === 'KeyF') {
          e.preventDefault();
          this.toggleFullscreen();
        }
        return;
      }

      // Alternate turbo: a second fresh press of the current direction.
      // Lives at the keyboard layer so touch swipes never engage it.
      const tapDir = TAP_DIRS[e.code];
      if (tapDir && !e.repeat) {
        e.preventDefault();
        const [dx, dy] = tapDir;
        // Use the same "last accepted direction" as handleInput, so a queued
        // turn counts: Right -> Down,Down is turn + turbo. A reversal is
        // rejected there and therefore cannot boost here either.
        const last = this.inputQueue.length
          ? this.inputQueue[this.inputQueue.length - 1]
          : this.dir;
        const isAccepted = dx === last.x && dy === last.y;
        const now = performance.now();
        const isRetap = dirTap && dirTap.code === e.code && isAccepted &&
          now - dirTap.at <= this.tuning.arrowBoostWindow * 1000;
        dirTap = { code: e.code, at: now };
        if (isRetap && this.arrowBoostEnabled && this.boostEnergy > BOOST_THRESHOLD) {
          dirTap = null; // consume the pair; a third tap starts fresh
          this.setTurboSource(`arrow:${e.code}`, true);
        }
      }

      if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        e.preventDefault();
        this.handleInput(0, -1);
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        this.handleInput(0, 1);
      } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        e.preventDefault();
        this.handleInput(-1, 0);
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        e.preventDefault();
        this.handleInput(1, 0);
      } else if (e.code === 'Space') {
        e.preventDefault();
        // A key still held from a menu confirm must not ignite turbo.
        if (e.repeat) return;
        if (this.state === 'GAME_OVER') {
          this.startGame();
        } else {
          this.setTurboSource('space', true);
        }
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        this.togglePause();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        this.toggleFullscreen();
      }
    }, { signal: this.listeners.signal });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') this.setTurboSource('space', false);
      else if (TAP_DIRS[e.code]) this.setTurboSource(`arrow:${e.code}`, false);
    }, { signal: this.listeners.signal });

    // The keyup is lost when focus leaves mid-hold: let go for the player.
    window.addEventListener('blur', () => this.releaseTurbo(), { signal: this.listeners.signal });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.releaseTurbo();
    }, { signal: this.listeners.signal });

    // Touch swipe
    let touchStartX = 0;
    let touchStartY = 0;
    this.canvas.addEventListener('touchstart', (e) => {
      window.soundEngine.ensureContext();
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true, signal: this.listeners.signal });

    this.canvas.addEventListener('touchend', (e) => {
      if (e.changedTouches.length === 1) {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        const threshold = 22;

        if (Math.abs(dx) > Math.abs(dy)) {
          if (Math.abs(dx) > threshold) this.handleInput(dx > 0 ? 1 : -1, 0);
        } else {
          if (Math.abs(dy) > threshold) this.handleInput(0, dy > 0 ? 1 : -1);
        }
      }
    }, { passive: true, signal: this.listeners.signal });

    // Touch D-Pad buttons
    const bindTouchButton = (id, dx, dy) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        window.soundEngine.ensureContext();
        this.handleInput(dx, dy);
      }, { signal: this.listeners.signal });
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        window.soundEngine.ensureContext();
        this.handleInput(dx, dy);
      }, { signal: this.listeners.signal });
    };

    bindTouchButton('btn-up', 0, -1);
    bindTouchButton('btn-down', 0, 1);
    bindTouchButton('btn-left', -1, 0);
    bindTouchButton('btn-right', 1, 0);

    const boostBtn = document.getElementById('btn-turbo');
    if (boostBtn) {
      // Release only what the button engaged, so stray mouse events never cut a held Space.
      let pressed = false;
      const down = (e) => {
        e.preventDefault();
        pressed = true;
        this.setTurboSource('touch', true);
      };
      const up = () => {
        if (!pressed) return;
        pressed = false;
        this.setTurboSource('touch', false);
      };
      boostBtn.addEventListener('touchstart', down, { signal: this.listeners.signal });
      boostBtn.addEventListener('mousedown', down, { signal: this.listeners.signal });
      boostBtn.addEventListener('touchend', (e) => { e.preventDefault(); up(); }, { signal: this.listeners.signal });
      boostBtn.addEventListener('touchcancel', up, { signal: this.listeners.signal });
      boostBtn.addEventListener('mouseleave', up, { signal: this.listeners.signal });
      window.addEventListener('mouseup', up, { signal: this.listeners.signal });
    }

    // UI Buttons (Safely bound)
    const safeBind = (id, event, handler) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(event, handler, { signal: this.listeners.signal });
    };

    safeBind('btn-start-game', 'click', () => this.startGame());
    safeBind('btn-fullscreen', 'click', () => this.toggleFullscreen());
    safeBind('btn-press-launch', 'click', () => this.startGame());

    // Session Report menu
    document.querySelectorAll('#gameover-menu-list .command-menu-item').forEach((item, idx) => {
      item.addEventListener('mouseenter', () => {
        if (this.gameOverMenuIndex !== idx) {
          this.gameOverMenuIndex = idx;
          window.soundEngine.playMenuMove();
          this.updateGameOverUI();
        }
      }, { signal: this.listeners.signal });
      item.addEventListener('click', () => {
        this.gameOverMenuIndex = idx;
        this.executeGameOverAction();
      }, { signal: this.listeners.signal });
    });

    // Entity Archive list (delegated for dynamically built rows)
    const codexList = document.getElementById('codex-list');
    if (codexList) {
      codexList.addEventListener('mouseover', (e) => {
        const row = e.target.closest ? e.target.closest('.archive-row') : null;
        if (!row) return;
        const idx = Number(row.dataset.codexIndex);
        if (this.codexIndex !== idx) {
          this.codexIndex = idx;
          window.soundEngine.playMenuMove();
          this.updateCodexUI();
        }
      }, { signal: this.listeners.signal });
      codexList.addEventListener('click', (e) => {
        const row = e.target.closest ? e.target.closest('.archive-row') : null;
        if (!row) return;
        this.codexIndex = Number(row.dataset.codexIndex);
        this.updateCodexUI();
      }, { signal: this.listeners.signal });
    }

    // Milestone tiles (delegated)
    const achList = document.getElementById('achievements-list');
    if (achList) {
      achList.addEventListener('mouseover', (e) => {
        const tile = e.target.closest ? e.target.closest('.achievement-tile') : null;
        if (!tile) return;
        const idx = Number(tile.dataset.achievementIndex);
        if (this.achievementIndex !== idx) {
          this.achievementIndex = idx;
          window.soundEngine.playMenuMove();
          this.updateAchievementUI();
        }
      }, { signal: this.listeners.signal });
    }

    // Preferences flat list (delegated hover + click)
    const settingsFlat = document.getElementById('settings-flat');
    if (settingsFlat) {
      settingsFlat.addEventListener('mouseover', (e) => {
        const row = e.target.closest ? e.target.closest('[data-setting-row]') : null;
        if (!row) return;
        const key = row.dataset.settingKey;
        const idx = this.settingsKeys.indexOf(key);
        if (idx >= 0 && idx !== this.settingsRowIndex) {
          this.settingsRowIndex = idx;
          window.soundEngine.playMenuMove();
          this.updateSettingsUI();
        }
      }, { signal: this.listeners.signal });
      settingsFlat.addEventListener('click', (e) => {
        const chip = e.target.closest ? e.target.closest('[data-action]') : null;
        if (chip) {
          e.stopPropagation();
          this.cycleSettingByAction(chip.dataset.action);
          return;
        }
        const row = e.target.closest ? e.target.closest('[data-setting-row]') : null;
        if (!row) return;
        const key = row.dataset.settingKey;
        const idx = this.settingsKeys.indexOf(key);
        if (idx >= 0) {
          this.settingsRowIndex = idx;
          this.activateSettingsRow();
        }
      }, { signal: this.listeners.signal });
    }

    this.updateSettingsUI();
    this.initHUD();
    this.bindTuning();

    // Video Game Console Menu Mouse Hover & Click
    document.querySelectorAll('#command-menu-list .command-menu-item').forEach((item, idx) => {
      item.addEventListener('mouseenter', () => {
        if (this.state === 'START' && this.menuIndex !== idx) {
          this.menuIndex = idx;
          window.soundEngine.playMenuMove();
          this.updateMenuUI();
        }
      }, { signal: this.listeners.signal });
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('stepper-arrow')) return;
        this.menuIndex = idx;
        this.executeMenuAction();
      }, { signal: this.listeners.signal });
    });

    // Console Pause Menu Mouse Hover & Click
    document.querySelectorAll('#pause-menu-list .command-menu-item').forEach((item, idx) => {
      item.addEventListener('mouseenter', () => {
        if (this.state === 'PAUSED' && this.pauseMenuIndex !== idx) {
          this.pauseMenuIndex = idx;
          window.soundEngine.playMenuMove();
          this.updatePauseMenuUI();
        }
      }, { signal: this.listeners.signal });
      item.addEventListener('click', () => {
        this.pauseMenuIndex = idx;
        this.executePauseMenuAction();
      }, { signal: this.listeners.signal });
    });

    const modeArrowL = document.getElementById('mode-arrow-left');
    const modeArrowR = document.getElementById('mode-arrow-right');
    if (modeArrowL) modeArrowL.addEventListener('click', (e) => { e.stopPropagation(); this.cycleMode(-1); }, { signal: this.listeners.signal });
    if (modeArrowR) modeArrowR.addEventListener('click', (e) => { e.stopPropagation(); this.cycleMode(1); }, { signal: this.listeners.signal });

    const diffArrowL = document.getElementById('diff-arrow-left');
    const diffArrowR = document.getElementById('diff-arrow-right');
    if (diffArrowL) diffArrowL.addEventListener('click', (e) => { e.stopPropagation(); this.cycleDifficulty(-1); }, { signal: this.listeners.signal });
    if (diffArrowR) diffArrowR.addEventListener('click', (e) => { e.stopPropagation(); this.cycleDifficulty(1); }, { signal: this.listeners.signal });

    const pressLaunch = document.getElementById('btn-press-launch');
    if (pressLaunch) pressLaunch.addEventListener('click', () => this.startGame(), { signal: this.listeners.signal });

    // Theme selector
    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.soundEngine.playTactileClick();
        this.applyTheme(btn.dataset.theme);
        this.updateLanguageUI();
        this.draw();
      }, { signal: this.listeners.signal });
    });

    // Language pills
    document.querySelectorAll('#start-modal .lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.soundEngine.playTactileClick();
        this.setLanguage(btn.dataset.lang);
      }, { signal: this.listeners.signal });
    });

    // Pacing / Difficulty buttons
    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.soundEngine.playTactileClick();
        document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.difficulty = btn.dataset.diff;
      }, { signal: this.listeners.signal });
    });
  }

  // Only one console screen is visible at a time
  openScreen(id) {
    window.soundEngine.playMenuSelect();
    this.screenReturnTo = (this.state === 'PAUSED') ? 'pause-modal' : 'start-modal';
    document.querySelectorAll('.game-modal').forEach(m => m.classList.add('hidden'));
    const target = document.getElementById(id);
    if (target) target.classList.remove('hidden');
    this.activeScreen = id;
  }

  closeScreen() {
    if (!this.activeScreen) return;
    const current = document.getElementById(this.activeScreen);
    if (current) current.classList.add('hidden');
    this.activeScreen = null;
    const back = document.getElementById(this.screenReturnTo);
    if (back) back.classList.remove('hidden');
    window.soundEngine.playMenuMove();
    if (this.screenReturnTo === 'pause-modal') this.updatePauseMenuUI();
    else this.updateMenuUI();
  }

  showModal(id) {
    window.soundEngine.playTactileClick();
    document.getElementById(id).classList.remove('hidden');
  }

  hideModal(id) {
    window.soundEngine.playTactileClick();
    document.getElementById(id).classList.add('hidden');
  }

  // PREFERENCES — flat list with standard console axis semantics
  navigateSettings(delta) {
    window.soundEngine.playMenuMove();
    const n = this.settingsKeys.length;
    this.settingsRowIndex = (this.settingsRowIndex + delta + n) % n;
    this.updateSettingsUI();
    // In a short window the list scrolls; the selected row must stay in view.
    const row = document.querySelector('#settings-flat [data-setting-row].active');
    if (row) row.scrollIntoView({ block: 'nearest' });
  }

  adjustSettingsValue(delta) {
    const key = this.settingsKeys[this.settingsRowIndex];
    if (!key) return;
    window.soundEngine.playMenuSelect();

    if (key === 'system') {
      // The hub's page opens over this menu; Esc there comes back here.
      if (this.shell && this.shell.settings) this.shell.settings.show();
      return;
    } else if (key === 'arrowBoost') {
      this.arrowBoostEnabled = !this.arrowBoostEnabled;
      this.saveStorage();
    } else if (key === 'theme') {
      const keys = Object.keys(THEMES);
      const idx = keys.indexOf(this.themeKey);
      this.applyTheme(keys[(idx + delta + keys.length) % keys.length]);
      this.updateLanguageUI();
      this.draw();
    } else if (key === 'rivalry') {
      const levels = Object.keys(RivalBrain.RIVALRY);
      const idx = levels.indexOf(this.rivalry);
      this.rivalry = levels[(idx + delta + levels.length) % levels.length];
      this.saveStorage();
    }
    this.updateSettingsUI();
  }

  activateSettingsRow() {
    // Enter is a discrete-value alias for "adjust forward"
    this.adjustSettingsValue(1);
  }

  cycleSettingByAction(action) {
    if (action === 'open-system') {
      this.settingsRowIndex = this.settingsKeys.indexOf('system');
      this.adjustSettingsValue(1);
    } else if (action === 'cycle-theme') {
      this.settingsRowIndex = this.settingsKeys.indexOf('theme');
      this.adjustSettingsValue(1);
    } else if (action === 'cycle-arrow-boost') {
      this.settingsRowIndex = this.settingsKeys.indexOf('arrowBoost');
      this.adjustSettingsValue(1);
    } else if (action === 'cycle-rivalry') {
      this.settingsRowIndex = this.settingsKeys.indexOf('rivalry');
      this.adjustSettingsValue(1);
    }
  }

  updateSettingsUI() {
    const rows = document.querySelectorAll('#settings-flat [data-setting-row]');
    rows.forEach((row, idx) => {
      row.classList.toggle('active', idx === this.settingsRowIndex);
      const key = row.dataset.settingKey;
      const chip = row.querySelector('.value-chip');
      if (!chip) return;
      if (key === 'arrowBoost') {
        chip.textContent = this.arrowBoostEnabled ? 'ON' : 'OFF';
      } else if (key === 'theme') {
        chip.textContent = THEMES[this.themeKey] ? THEMES[this.themeKey].name : this.themeKey;
      } else if (key === 'rivalry') {
        const t = I18N[this.lang] || I18N.az;
        chip.textContent = t[`rivalry${this.rivalry.charAt(0).toUpperCase()}${this.rivalry.slice(1)}`];
      }
    });

    const label = document.getElementById('settings-selection-label');
    if (label) {
      label.textContent = `${String(this.settingsRowIndex + 1).padStart(2, '0')} / ${String(this.settingsKeys.length).padStart(2, '0')}`;
    }
  }

  // MILESTONE LOG
  showAchievementsModal(silent = false) {
    const listEl = document.getElementById('achievements-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    const t = I18N[this.lang];
    const allAchs = [
      'ach_first_bite', 'ach_score_100', 'ach_score_500', 'ach_score_1000',
      'ach_len_25', 'ach_len_50', 'ach_combo_3', 'ach_combo_5',
      'ach_freeze', 'ach_ghost', 'ach_turbo'
    ];

    allAchs.forEach((id, idx) => {
      const data = t[id];
      const isUnlocked = this.unlockedAchievements.has(id);

      const tile = document.createElement('div');
      tile.className = `achievement-tile ${isUnlocked ? 'unlocked' : 'locked'}`;
      tile.dataset.achievementIndex = idx;
      tile.innerHTML = `
        <div class="tile-top">
          <span>${String(idx + 1).padStart(2, '0')}</span>
          <span>${isUnlocked ? 'COMPLETE' : 'LOCKED'}</span>
        </div>
        <div class="tile-name">${data.title}</div>
        <div class="tile-desc">${data.desc}</div>
      `;
      listEl.appendChild(tile);
    });

    const done = allAchs.filter(id => this.unlockedAchievements.has(id)).length;
    const progressEl = document.getElementById('ach-progress');
    if (progressEl) progressEl.textContent = `${String(done).padStart(2, '0')} / ${String(allAchs.length).padStart(2, '0')}`;
    const fill = document.getElementById('ach-progress-fill');
    if (fill) fill.style.width = `${(done / allAchs.length) * 100}%`;

    this.updateAchievementUI();
    if (!silent) this.openScreen('achievements-modal');
  }

  navigateAchievements(delta) {
    window.soundEngine.playMenuMove();
    this.achievementIndex = (this.achievementIndex + delta + 11) % 11;
    this.updateAchievementUI();
  }

  updateAchievementUI() {
    document.querySelectorAll('#achievements-list .achievement-tile').forEach((tile, idx) => {
      tile.classList.toggle('active', idx === this.achievementIndex);
    });
  }

  // ENTITY ARCHIVE
  showCodexModal(silent = false) {
    if (this.codexStage) this.codexStage.restart();
    this.renderCodexList();
    if (!silent) this.openScreen('codex-modal');
  }

  renderCodexList() {
    const listEl = document.getElementById('codex-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    const t = I18N[this.lang];
    this.codexEntities.forEach((item, idx) => {
      const d = t[item.key] || { name: item.type };
      const row = document.createElement('div');
      row.className = 'archive-row';
      row.dataset.codexIndex = idx;
      row.innerHTML = `
        <span class="archive-row-idx">${String(idx + 1).padStart(2, '0')}</span>
        <span class="archive-row-name">${d.name}</span>
        <span class="archive-row-tag">${item.tag}</span>
      `;
      listEl.appendChild(row);
    });

    this.updateCodexUI();
  }

  navigateCodex(delta) {
    window.soundEngine.playMenuMove();
    const n = this.codexEntities.length;
    this.codexIndex = (this.codexIndex + delta + n) % n;
    this.updateCodexUI();
  }

  updateCodexUI() {
    document.querySelectorAll('#codex-list .archive-row').forEach((row, idx) => {
      row.classList.toggle('active', idx === this.codexIndex);
    });
    this.updateCodexDetail();
  }

  updateCodexDetail() {
    const item = this.codexEntities[this.codexIndex];
    if (!item) return;
    const t = I18N[this.lang];
    const d = t[item.key] || { name: item.type, sub: '', desc: '', stats: '' };
    const tag = document.getElementById('codex-detail-tag');
    if (tag) tag.textContent = item.tag;
    const name = document.getElementById('codex-detail-name');
    if (name) name.textContent = d.name;
    const sub = document.getElementById('codex-detail-sub');
    if (sub) sub.textContent = d.sub;
    const desc = document.getElementById('codex-detail-desc');
    if (desc) desc.textContent = fillPickupText(d.desc, item.type);
    const stats = document.getElementById('codex-detail-stats');
    if (stats) stats.textContent = fillPickupText(d.stats, item.type);
    const idxEl = document.getElementById('codex-index');
    if (idxEl) idxEl.textContent = `${String(this.codexIndex + 1).padStart(2, '0')} / ${String(this.codexEntities.length).padStart(2, '0')}`;

    // Items with a scripted demo get the live mini arena; the rest keep the hero icon.
    const hasDemo = !!(window.CodexStage && window.CodexStage.hasDemo(item.type));
    if (hasDemo && !this.codexStage) this.codexStage = new window.CodexStage(this);
    const demoCanvas = document.getElementById('codex-demo-canvas');
    const heroCanvas = document.getElementById('codex-hero-canvas');
    if (demoCanvas) demoCanvas.hidden = !hasDemo;
    if (heroCanvas) heroCanvas.hidden = hasDemo;
    if (this.codexStage) this.codexStage.select(hasDemo ? item.type : null);
  }

  renderCodexStage(dt, timestamp) {
    const item = this.codexEntities[this.codexIndex];
    if (!item) return;
    if (this.codexStage && this.codexStage.type === item.type) {
      this.codexStage.render(dt);
    } else {
      this.renderCodexHero(timestamp * 0.004);
    }
  }

  renderCodexHero(now) {
    const item = this.codexEntities[this.codexIndex];
    if (!item) return;
    const c = document.getElementById('codex-hero-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width;
    const h = c.height;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);

    const radius = (w / 2) * 0.44;

    if (item.type === 'core') {
        const breath = 1.0 + Math.sin(now * 4.5) * 0.08;
        ctx.scale(breath, breath);

        const aura = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.9);
        aura.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
        ctx.fill();

        const sat1 = now * 3.2;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(Math.cos(sat1) * (radius * 1.35), Math.sin(sat1) * (radius * 0.85), 3.0, 0, Math.PI * 2);
        ctx.fill();

        const sat2 = -now * 2.4 + Math.PI;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(Math.cos(sat2) * (radius * 0.95), Math.sin(sat2) * (radius * 1.45), 2.4, 0, Math.PI * 2);
        ctx.fill();

      } else if (item.type === 'solar') {
        ctx.save();
        ctx.rotate(now * 0.9);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 2.0;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(0, -radius * 0.5);
          ctx.lineTo(0, -radius * 1.4);
          ctx.stroke();
          ctx.rotate(Math.PI / 2);
        }
        ctx.restore();

        ctx.save();
        ctx.rotate(now * 1.5);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.48, 0, Math.PI * 2);
        ctx.fill();

      } else if (item.type === 'flux') {
        ctx.save();
        ctx.rotate(now * 1.1);
        const s = radius * 1.05;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.fill();

        ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(0, s);
        ctx.moveTo(-s, 0); ctx.lineTo(s, 0);
        ctx.stroke();

        const glint = (Math.sin(now * 8) + 1) * 0.5;
        ctx.fillStyle = '#ffffff';
        [{ x: 0, y: -s }, { x: s, y: 0 }, { x: 0, y: s }, { x: -s, y: 0 }].forEach(v => {
          ctx.beginPath();
          ctx.arc(v.x, v.y, 2.0 + glint * 1.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

      } else if (item.type === 'magnet') {
        const orbitAngle = now * 2.8;
        const d = radius * 0.72;
        const pAX = Math.cos(orbitAngle) * d;
        const pAY = Math.sin(orbitAngle) * d;

        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(pAX, pAY);
        ctx.lineTo(Math.sin(now * 25) * 4, Math.cos(now * 25) * 4);
        ctx.lineTo(-pAX, -pAY);
        ctx.stroke();

        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(pAX, pAY, radius * 0.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(-pAX, -pAY, radius * 0.35, 0, Math.PI * 2);
        ctx.fill();

      } else if (item.type === 'ghost') {
        ctx.save();
        ctx.rotate(now * 1.2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        const phase = 0.4 + Math.sin(now * 6) * 0.3;
        ctx.fillStyle = `rgba(255, 255, 255, ${phase})`;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.45, 0, Math.PI * 2);
        ctx.fill();

      } else if (item.type === 'signal') {
        // Animated agent packet: rotating data frame + orbiting tool dot.
        const sig = '#67e8f9';
        const breath = 1 + Math.sin(now * 7) * 0.09;
        ctx.scale(breath, breath);

        const halo = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.8);
        halo.addColorStop(0, 'rgba(103, 232, 249, 0.5)');
        halo.addColorStop(1, 'rgba(103, 232, 249, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.rotate(now * 1.6);
        ctx.strokeStyle = sig;
        ctx.lineWidth = 2.2;
        ctx.strokeRect(-radius * 0.66, -radius * 0.66, radius * 1.32, radius * 1.32);
        ctx.restore();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
        ctx.fill();

        const oa = now * 2.4;
        ctx.fillStyle = '#a3e635';
        ctx.beginPath();
        ctx.arc(Math.cos(oa) * radius * 1.35, Math.sin(oa) * radius * 1.35, 3.2, 0, Math.PI * 2);
        ctx.fill();

      } else if (item.type === 'hazard') {
        ctx.fillStyle = '#18181b';
        const s = radius * 1.25;
        ctx.fillRect(-s / 2, -s / 2, s, s);

        const pulse = 0.6 + Math.sin(now * 4) * 0.3;
        ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
        ctx.lineWidth = 2.0;
        ctx.strokeRect(-s / 2, -s / 2, s, s);
      }

    ctx.restore();
  }

  toggleFullscreen() {
    window.soundEngine.playTactileClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    setTimeout(() => {
      if (this.stopped) return;
      this.resizeCanvas();
      this.draw();
    }, 150);
  }

  returnToMainMenu() {
    window.soundEngine.playTactileClick();
    // The title screen is a menu: the run's ambient bed leaves with the run.
    window.soundEngine.stopAmbient();
    this.state = 'START';
    this.boost.reset();
    this.boostHoldOwner = null;
    this.resetMagnetPull();
    this.ensureFoodSupply(); // the attract snake needs a mote if one was in flight
    this.danger = { level: 0, kind: null, cell: null, side: null };
    this.dangerView = { level: 0, kind: null, cell: null, side: null, nearMiss: false, nearMissSeverity: 0 };
    this.prevDangerLevel = 0;
    this.nearMissCooldown = 0;
    this.syncComboIntensityToZero();
    this.activeScreen = null;
    document.querySelectorAll('.game-modal').forEach(m => m.classList.add('hidden'));
    document.getElementById('start-modal').classList.remove('hidden');
    this.setHudVisible(false);
    this.draw();
  }
}

