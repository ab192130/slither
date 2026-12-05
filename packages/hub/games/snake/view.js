/**
 * SLITHER — the game's DOM: arena canvas, HUD, menus, reports, mobile
 * controls and the feel tuner. The module's mount()
 * puts it into the shell's game root and unmount() takes it out, so nothing
 * of the game is left in the page once another game is mounted.
 */
window.SNAKE_VIEW = `
        <canvas id="game-canvas"></canvas>

      <!-- In-game HUD: its own band above the arena, never over play.
           Corners hold what rarely changes; the centre holds live effects.
           Decorative, never interactive. -->
      <div id="hud" class="hidden" aria-label="HUD">
        <div id="hud-pill-left" class="hud-zone hud-zone--left">
          <div class="hud-stat">
            <span class="hud-label" data-i18n="score">XAL</span>
            <span id="hud-score" class="hud-value hud-value--score">000</span>
            <span id="hud-combo-val" class="hud-combo is-idle">×1</span>
          </div>
          <div class="hud-stat hud-stat--record" id="hud-record-stat">
            <span class="hud-label" data-i18n="highScore">REKORD</span>
            <span id="hud-high-score" class="hud-value hud-value--ghost">000</span>
          </div>
        </div>

        <div id="hud-center-group" class="hud-center-group">
          <div id="powerup-stack" class="powerup-stack" aria-live="off"></div>
        </div>

        <div id="hud-pill-right" class="hud-zone hud-zone--right">
          <div id="frenzy-timer-wrap" class="hud-stat hidden">
            <svg class="hud-glyph" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.5h8M4 14.5h8M5 1.5c0 4 6 4 6 6.5S5 10 5 14.5M11 1.5c0 4-6 4-6 6.5s6 2 6 6.5"/></svg>
            <span id="frenzy-timer" class="hud-value">60</span>
          </div>
          <div class="hud-stat hud-stat--length">
            <span class="hud-label" data-i18n="length">ÖLÇÜ</span>
            <span id="hud-length" class="hud-value">4</span>
          </div>
        </div>

        <!-- Turbo is the band's own lower edge: it drains toward the centre. -->
        <div id="boost-gauge" class="hud-edge" role="img" aria-label="TURBO">
          <div id="boost-bar-fill" class="hud-edge-fill"></div>
          <span class="boost-tick" aria-hidden="true"></span>
        </div>
      </div>

      <!-- MAIN MENU: the lobby pattern of CoD / Battlefield / PUBG. The live
           arena is the scene on the right; the left column picks a mode
           (playlist bento), sets its options and starts. Settings and exit
           sit in the frame, never as tiles. A click on another mode selects
           it; a click on the selected one starts it (as on the hub home). -->
      <div id="start-modal" class="game-modal title-screen-active sm">
        <header class="sm-head">
          <nav class="sm-tabs">
            <span class="sm-brand">Slither</span>
            <button type="button" class="sm-tab is-on" data-sm="play" data-i18n="smPlay">Oyna</button>
            <button type="button" class="sm-tab" data-sm="codex" data-i18n="smCodex">Kvant kodeksi</button>
          </nav>
          <div class="sm-tools">
            <button type="button" class="sm-tool" data-sm="settings"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.5h6M11.5 4.5h2M2.5 11.5h2M7.5 11.5h6"/><circle cx="10" cy="4.5" r="1.5"/><circle cx="6" cy="11.5" r="1.5"/></svg><span data-i18n="smSettings">Tənzimləmələr</span></button>
            <button type="button" class="sm-tool" data-sm="exit"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2.5H3.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1H6M10.5 11 13.5 8l-3-3M13.5 8H6"/></svg><span data-i18n="smExit">Oyundan çıx</span></button>
          </div>
        </header>
        <main class="sm-main">
          <div class="sm-modes" id="sm-modes">
          <button type="button" class="sm-mode sm-mode--hero" data-mode="classic">
            <span class="sm-mode-art sm-art-classic" aria-hidden="true"></span>
            <span class="sm-mode-name" data-i18n="modeName_classic"></span>
            <span class="sm-mode-foot">
              <span class="sm-mode-rule" data-i18n="rule_classic"></span>
              <span class="sm-stats">
              <span class="sm-stat"><span data-i18n="smBest">Rekord</span><b data-best="classic">—</b></span>
              <span class="sm-stat"><span data-i18n="smLast">Son oyun</span><b data-last="classic">—</b></span>
              </span>
            </span>
          </button>
          <button type="button" class="sm-mode" data-mode="portal">
            <span class="sm-mode-art sm-art-portal" aria-hidden="true"></span>
            <span class="sm-mode-name" data-i18n="modeName_portal"></span>
            <span class="sm-mode-foot">
              <span class="sm-mode-rule" data-i18n="rule_portal"></span>
              <span class="sm-stats">
              <span class="sm-stat"><span data-i18n="smBest">Rekord</span><b data-best="portal">—</b></span>
              </span>
            </span>
          </button>
          <button type="button" class="sm-mode" data-mode="hazards">
            <span class="sm-mode-art sm-art-hazards" aria-hidden="true"></span>
            <span class="sm-mode-name" data-i18n="modeName_hazards"></span>
            <span class="sm-mode-foot">
              <span class="sm-mode-rule" data-i18n="rule_hazards"></span>
              <span class="sm-stats">
              <span class="sm-stat"><span data-i18n="smBest">Rekord</span><b data-best="hazards">—</b></span>
              </span>
            </span>
          </button>
          <button type="button" class="sm-mode" data-mode="frenzy">
            <span class="sm-mode-art sm-art-frenzy" aria-hidden="true"></span>
            <span class="sm-mode-name" data-i18n="modeName_frenzy"></span>
            <span class="sm-mode-foot">
              <span class="sm-mode-rule" data-i18n="rule_frenzy"></span>
              <span class="sm-stats">
              <span class="sm-stat"><span data-i18n="smBest">Rekord</span><b data-best="frenzy">—</b></span>
              </span>
            </span>
          </button>
          </div>
          <div class="sm-opts">
          <div class="sm-opt" data-opt="diff">
            <span class="sm-opt-label" data-i18n="smDifficulty"></span>
            <span class="sm-step">
              <button type="button" class="sm-step-btn" data-step="-1" tabindex="-1" aria-label="‹"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg></button>
              <span class="sm-step-val" id="menu-diff-val"></span>
              <button type="button" class="sm-step-btn" data-step="1" tabindex="-1" aria-label="›"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></button>
            </span>
          </div>
          <div class="sm-opt" data-opt="rivalry">
            <span class="sm-opt-label" data-i18n="smRivalry"></span>
            <span class="sm-step">
              <button type="button" class="sm-step-btn" data-step="-1" tabindex="-1" aria-label="‹"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg></button>
              <span class="sm-step-val" id="menu-rivalry-val"></span>
              <button type="button" class="sm-step-btn" data-step="1" tabindex="-1" aria-label="›"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></button>
            </span>
          </div>
          </div>
          <button type="button" class="sm-start" data-sm="start"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z"/></svg><span data-i18n="smStart">Başla</span></button>
        </main>
      </div>

      <!-- PAUSE // CONSOLE SUSPEND MENU -->
      <div id="pause-modal" class="game-modal pause-screen-active hidden">
        <div class="pause-screen-container">

          <div class="pause-header-bar">
            <div class="pause-brand-group">
              <div class="brand-eyebrow">SESSION SUSPENDED</div>
              <h2 class="pause-hero-title" data-i18n="paused">FASİLƏ</h2>
            </div>

            <div class="pause-telemetry">
              <div class="telemetry-item">
                <span data-i18n="score">XAL</span>
                <strong id="pause-score">000</strong>
              </div>
              <div class="telemetry-item">
                <span data-i18n="length">ÖLÇÜ</span>
                <strong id="pause-length">4</strong>
              </div>
              <div class="telemetry-item">
                <span data-i18n="combo">ÇARPAN</span>
                <strong id="pause-combo">1x</strong>
              </div>
            </div>
          </div>

          <div class="pause-menu-wrapper">
            <div class="command-menu-list" id="pause-menu-list">
              <div class="command-menu-item active" data-pause-index="0">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="pauseResume">DAVAM ET</span>
              </div>
              <div class="command-menu-item" data-pause-index="1">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="pauseCodex">KVANT KODEKSİ</span>
              </div>
              <div class="command-menu-item" data-pause-index="2">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="pauseSettings">TƏNZİMLƏMƏLƏR</span>
              </div>
              <div class="command-menu-item" data-pause-index="3">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="pauseRestart">YENİDƏN BAŞLA</span>
              </div>
              <div class="command-menu-item" data-pause-index="4">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="pauseMainMenu">ƏSAS MENYU</span>
              </div>
            </div>
          </div>

          <div class="pause-footer-bar">
            <div class="footer-nav-hint">
              <span class="key-hint">W/S</span> <span class="key-hint">↑/↓</span> NAVIGATE &nbsp;•&nbsp;
              <span class="key-hint">ENTER/SPACE</span> EXECUTE &nbsp;•&nbsp;
              <span class="key-hint">ESC</span> RESUME
            </div>
            <div class="pause-status-chip">
              <span class="status-dot"></span>
              <span data-i18n="paused">FASİLƏ</span>
            </div>
          </div>

        </div>
      </div>

      <!-- SESSION REPORT -->
      <div id="game-over-modal" class="game-modal console-screen hidden">
        <div class="screen-container">
          <div class="screen-header">
            <div>
              <div class="brand-eyebrow">SESSION REPORT</div>
              <h2 class="screen-title" data-i18n="gameOver">SESSİYA BİTDİ</h2>
            </div>
            <div id="new-record-badge" class="record-chip hidden" data-i18n="newRecord">YENİ ŞƏXSİ REKORD</div>
          </div>

          <div class="screen-body report-body">
            <div class="report-hero">
              <div class="report-score-label" data-i18n="score">XAL</div>
              <div id="go-score" class="report-score">000</div>
              <div class="report-rank-wrap">
                <span>RANK</span>
                <strong id="go-rank">C</strong>
              </div>
            </div>
            <div class="report-grid">
              <div class="report-stat">
                <span data-i18n="highScore">REKORD</span>
                <strong id="go-high">000</strong>
              </div>
              <div class="report-stat">
                <span data-i18n="foodEaten">Toplanan Mote</span>
                <strong id="go-food">0</strong>
              </div>
              <div class="report-stat">
                <span data-i18n="maxCombo">Maksimal Çarpan</span>
                <strong id="go-combo">1x</strong>
              </div>
              <div class="report-stat">
                <span data-i18n="survivalTime">Müddət</span>
                <strong id="go-time">0:00</strong>
              </div>
            </div>
            <section id="go-share" class="report-share hidden">
              <h3 data-i18n="arenaShare">Arena Payı</h3>
              <div id="go-share-bar" class="share-bar" aria-hidden="true"></div>
              <ul id="go-share-list" class="share-list"></ul>
            </section>
          </div>

          <div class="screen-footer screen-footer-menu">
            <div class="command-menu-list" id="gameover-menu-list">
              <div class="command-menu-item active" data-gameover-index="0">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="restart">YENİDƏN</span>
              </div>
              <div class="command-menu-item" data-gameover-index="1">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="mainMenu">MENYU</span>
              </div>
            </div>
            <div class="footer-nav-hint">W/S SELECT • ENTER EXECUTE</div>
          </div>
        </div>
      </div>

      <!-- ENTITY ARCHIVE -->
      <div id="codex-modal" class="game-modal console-screen hidden">
        <div class="screen-container">
          <div class="screen-header">
            <div>
              <div class="brand-eyebrow">ENTITY ARCHIVE</div>
              <h2 class="screen-title" data-i18n="codexTitle">KVANT KODEKSİ</h2>
            </div>
          </div>

          <div class="screen-body split">
            <div class="archive-list" id="codex-list"></div>
            <div class="archive-detail">
              <div class="archive-stage">
                <div class="archive-canvas-wrap">
                  <canvas id="codex-hero-canvas" width="320" height="320"></canvas>
                  <canvas id="codex-demo-canvas" hidden></canvas>
                </div>
                <div id="codex-demo-meta" class="archive-demo-meta is-idle">
                  <span id="codex-demo-caption" class="demo-caption"></span>
                  <span class="demo-timer" aria-hidden="true">
                    <span class="demo-timer-track"><i id="codex-demo-timer-fill"></i></span>
                    <span id="codex-demo-timer-label" class="demo-timer-label"></span>
                  </span>
                </div>
              </div>
              <div class="archive-info">
                <div id="codex-detail-tag" class="detail-tag">CORE</div>
                <div id="codex-detail-name" class="detail-name">Luminous Pearl</div>
                <div id="codex-detail-sub" class="detail-sub"></div>
                <div id="codex-detail-desc" class="detail-desc"></div>
                <div id="codex-detail-stats" class="detail-stats"></div>
              </div>
            </div>
          </div>

          <div class="screen-footer">
            <div class="footer-nav-hint">W/S SELECT • ESC BACK</div>
            <div id="codex-index" class="screen-index">01 / 06</div>
          </div>
        </div>
      </div>


      <!-- PREFERENCES -->
      <div id="settings-modal" class="game-modal console-screen hidden">
        <div class="screen-container">
          <div class="screen-header">
            <div>
              <div class="brand-eyebrow">SYSTEM PREFERENCES</div>
              <h2 class="screen-title" data-i18n="settings">TƏNZİMLƏMƏLƏR</h2>
            </div>
            <div class="screen-status">
              <span id="settings-selection-label">01 / 04</span>
            </div>
          </div>

          <div class="screen-body">
            <div class="settings-flat" id="settings-flat">

              <div class="settings-section-label">SYSTEM</div>
              <div class="settings-row" data-setting-row data-setting-key="system">
                <span class="settings-row-label" data-i18n="systemSettings">Sistem ayarları</span>
                <span class="settings-row-control">
                  <span class="value-chip value-clickable" id="settings-system-val" data-action="open-system">→</span>
                </span>
              </div>

              <div class="settings-section-label">VISUAL</div>
              <div class="settings-row" data-setting-row data-setting-key="theme">
                <span class="settings-row-label" data-i18n="theme">PALİTRA</span>
                <span class="settings-row-control">
                  <span class="value-arrow">◀</span>
                  <span class="value-chip value-clickable" id="settings-theme-val" data-action="cycle-theme">Obsidian Studio</span>
                  <span class="value-arrow">▶</span>
                </span>
              </div>

              <div class="settings-section-label">CONTROLS</div>
              <div class="settings-row" data-setting-row data-setting-key="arrowBoost">
                <span class="settings-row-label" data-i18n="arrowBoost">Ox ilə Turbo</span>
                <span class="settings-row-control">
                  <span class="value-arrow">◀</span>
                  <span class="value-chip value-clickable" id="settings-arrowBoost-val" data-action="cycle-arrow-boost">ON</span>
                  <span class="value-arrow">▶</span>
                </span>
              </div>

              <div class="settings-section-label">AGENT LINK</div>
            </div>
          </div>

          <div class="screen-footer">
            <div class="footer-nav-hint">W/S SELECT • A/D ADJUST • ENTER TOGGLE • ESC BACK</div>
          </div>
        </div>
      </div>

    <!-- Mobile Virtual Controls -->
    <div id="mobile-controls">
      <div class="dpad">
        <button id="btn-up" class="dpad-btn">↑</button>
        <button id="btn-left" class="dpad-btn">←</button>
        <button id="btn-right" class="dpad-btn">→</button>
        <button id="btn-down" class="dpad-btn">↓</button>
      </div>
      <div class="action-buttons">
        <button id="btn-turbo" class="turbo-btn" data-i18n="boost">TURBO</button>
      </div>
    </div>


  <!-- Live Game-Feel Tuner (press [T]) -->
  <div id="tuning-panel" class="hidden">
    <div class="tune-head">
      <span>GAME FEEL · TUNER</span>
      <button id="tune-close" type="button">✕</button>
    </div>
    <div class="tune-rows">
      <div class="tune-row"><label>Trauma</label><input id="tune-trauma" type="range" min="0" max="2" step="0.05" value="1"><span id="val-trauma">1.00</span></div>
      <div class="tune-row"><label>Decay</label><input id="tune-decay" type="range" min="0.3" max="2.5" step="0.05" value="1"><span id="val-decay">1.00</span></div>
      <div class="tune-row"><label>Impulse</label><input id="tune-impulse" type="range" min="0" max="2" step="0.05" value="1"><span id="val-impulse">1.00</span></div>
      <div class="tune-row"><label>Zoom</label><input id="tune-zoom" type="range" min="0" max="2" step="0.05" value="1"><span id="val-zoom">1.00</span></div>
      <div class="tune-row"><label>Hit-stop</label><input id="tune-hitStop" type="range" min="0" max="2.5" step="0.05" value="1"><span id="val-hitStop">1.00</span></div>
      <div class="tune-row"><label>Slow-mo</label><input id="tune-slowMo" type="range" min="0" max="2" step="0.05" value="1"><span id="val-slowMo">1.00</span></div>
      <div class="tune-row"><label>Post FX</label><input id="tune-post" type="range" min="0" max="1.5" step="0.05" value="1"><span id="val-post">1.00</span></div>
      <div class="tune-row"><label>Flash</label><input id="tune-flash" type="range" min="0" max="1.5" step="0.05" value="1"><span id="val-flash">1.00</span></div>
      <div class="tune-row"><label>Boost FX</label><input id="tune-boost" type="range" min="0" max="1.8" step="0.05" value="0.7"><span id="val-boost">0.70</span></div>
      <div class="tune-row"><label>Boost SFX</label><input id="tune-boostAudio" type="range" min="0" max="1.8" step="0.05" value="0.6"><span id="val-boostAudio">0.60</span></div>
      <div class="tune-row"><label>Tap Win</label><input id="tune-arrowBoostWindow" type="range" min="0.12" max="0.6" step="0.01" value="0.28"><span id="val-arrowBoostWindow">0.28</span></div>
    </div>
    <div class="tune-foot">
      <span>[T] BAĞLA</span>
      <button id="tune-reset" type="button">RESET</button>
    </div>
  </div>

`;
