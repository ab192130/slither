/**
 * SLITHER — the game's DOM: arena canvas, HUD, menus, reports, mobile
 * controls, the milestone toast and the feel tuner. The module's mount()
 * puts it into the shell's game root and unmount() takes it out, so nothing
 * of the game is left in the page once another game is mounted.
 */
window.SNAKE_VIEW = `
        <canvas id="game-canvas"></canvas>

      <!-- In-game HUD: lives inside the canvas frame, below every modal.
           Identity / state / resources. Decorative, never interactive. -->
      <div id="hud" class="hidden" aria-label="HUD">
        <div id="hud-pill-left" class="hud-pill hud-pill--left">
          <div class="hud-stat hud-stat--hero">
            <span class="hud-label" data-i18n="score">XAL</span>
            <span id="hud-score" class="hud-value hud-value--hero">000</span>
          </div>
          <div class="hud-stat hud-stat--record" id="hud-record-stat">
            <span class="hud-label" data-i18n="highScore">REKORD</span>
            <span id="hud-high-score" class="hud-value hud-value--ghost">000</span>
          </div>
        </div>

        <div id="hud-center-group" class="hud-center-group">
          <div id="powerup-stack" class="powerup-stack" aria-live="off"></div>
          <div id="frenzy-timer-wrap" class="frenzy-chip hidden">
            <span id="frenzy-ring" class="frenzy-ring" aria-hidden="true"></span>
            <span id="frenzy-timer">60</span><span aria-hidden="true">s</span>
          </div>
        </div>

        <div id="hud-pill-right" class="hud-pill hud-pill--right">
          <div class="hud-stat hud-stat--length">
            <span class="hud-label" data-i18n="length">ÖLÇÜ</span>
            <span id="hud-length" class="hud-value">4</span>
          </div>
          <div id="hud-combo-gauge" class="combo-gauge" role="img" aria-label="1x">
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <circle class="gauge-track" cx="22" cy="22" r="18"></circle>
              <circle id="combo-ring-fill" class="gauge-fill" cx="22" cy="22" r="18"></circle>
            </svg>
            <span id="hud-combo-val">1x</span>
          </div>
          <div id="boost-gauge" class="boost-gauge" role="img" aria-label="TURBO">
            <svg class="boost-icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M9 1.5L3.5 9h3.2l-.7 5.5L12.5 7H9.3z"></path>
            </svg>
            <div class="meter-track">
              <div id="boost-bar-fill" class="meter-fill"></div>
              <span class="boost-tick" aria-hidden="true"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- VIDEO GAME TITLE SCREEN OVERLAY -->

      <div id="start-modal" class="game-modal title-screen-active">
        <div class="title-screen-container">
          
          <!-- Top Bar: Studio Branding & Status -->
          <div class="title-header-bar">
            <div class="title-brand-group">
              <div class="brand-eyebrow">NEURAL ARCADE SYSTEM</div>
              <h1 class="brand-hero-title">SLITHER<span class="title-version-tag">v2.4</span></h1>
            </div>

            <div class="title-status-group">
              <div class="status-indicator">
                <span class="status-dot"></span>
                <span class="status-text">SYSTEM ONLINE</span>
              </div>
              <div class="lang-group">
                <button class="lang-btn active" data-lang="az">AZ</button>
                <button class="lang-btn" data-lang="en">EN</button>
              </div>
            </div>
          </div>

          <!-- Center-Left: Video Game Command Menu -->
          <div class="title-menu-wrapper">
            <div class="command-menu-list" id="command-menu-list">
              
              <!-- 01: Launch Game -->
              <div class="command-menu-item active" data-action="start" data-index="0">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="menuStart">BAŞLA</span>
              </div>

              <!-- 02: Mode Selector (Inline Stepper) -->
              <div class="command-menu-item" data-action="mode" data-index="1">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-label" data-i18n="mode">REJİM</span>
                <div class="cmd-stepper">
                  <span class="stepper-arrow left" id="mode-arrow-left">◀</span>
                  <span class="stepper-val" id="menu-mode-val" data-i18n="classic">Klassik</span>
                  <span class="stepper-arrow right" id="mode-arrow-right">▶</span>
                </div>
              </div>

              <!-- 03: Difficulty Selector (Inline Stepper) -->
              <div class="command-menu-item" data-action="diff" data-index="2">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-label" data-i18n="difficulty">DİNAMİKA</span>
                <div class="cmd-stepper">
                  <span class="stepper-arrow left" id="diff-arrow-left">◀</span>
                  <span class="stepper-val" id="menu-diff-val" data-i18n="diffNormal">Standart</span>
                  <span class="stepper-arrow right" id="diff-arrow-right">▶</span>
                </div>
              </div>

              <!-- 04: Quantum Codex -->
              <div class="command-menu-item" data-action="codex" data-index="3">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="codexTitle">KVANT KODEKSİ</span>
              </div>

              <!-- 05: Milestones -->
              <div class="command-menu-item" data-action="achievements" data-index="4">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="achievements">NAİLİYYƏTLƏR</span>
              </div>

              <!-- 06: Preferences -->
              <div class="command-menu-item" data-action="settings" data-index="5">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text" data-i18n="settings">TƏNZİMLƏMƏLƏR</span>
              </div>

              <!-- 07: Fullscreen Toggle -->
              <div class="command-menu-item" data-action="fullscreen" data-index="6">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text"><span data-i18n="fullscreen">TAM EKRAN</span> [F]</span>
              </div>

              <!-- 08: Back to the shell home screen -->
              <div class="command-menu-item" data-action="games" data-index="7">
                <span class="cmd-cursor">▸</span>
                <span class="cmd-text"><span data-i18n="menuGames">ANA SƏHİFƏ</span> [ESC]</span>
              </div>

            </div>
          </div>

          <div class="title-controls-hint" data-i18n="howToPlay">[WASD] və ya [Oxlar] hərəkət. [Space] və ya istiqaməti iki dəfə basıb tutaraq Turbo.</div>

          <!-- Bottom Footer Bar: Ticker & Press Space Prompt -->
          <div class="title-footer-bar">
            <div class="footer-nav-hint">
              <span class="key-hint">W/S</span> <span class="key-hint">↑/↓</span> NAVIGATE &nbsp;•&nbsp;
              <span class="key-hint">A/D</span> <span class="key-hint">←/→</span> CYCLE OPTION &nbsp;•&nbsp;
              <span class="key-hint">ENTER/SPACE</span> EXECUTE
            </div>

            <div class="footer-press-prompt" id="btn-press-launch">
              <span class="prompt-pulse-dot"></span>
              <span class="prompt-text">PRESS [SPACE] TO COMMENCE</span>
            </div>
          </div>

        </div>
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

      <!-- MILESTONE LOG -->
      <div id="achievements-modal" class="game-modal console-screen hidden">
        <div class="screen-container">
          <div class="screen-header">
            <div>
              <div class="brand-eyebrow">MILESTONE LOG</div>
              <h2 class="screen-title" data-i18n="achievements">NAİLİYYƏTLƏR</h2>
            </div>
            <div class="screen-status">
              <span id="ach-progress">00 / 11</span>
            </div>
          </div>

          <div class="screen-body">
            <div class="ach-progress-track">
              <div id="ach-progress-fill"></div>
            </div>
            <div class="achievement-grid" id="achievements-list"></div>
          </div>

          <div class="screen-footer">
            <div class="footer-nav-hint">W/S SELECT • ESC BACK</div>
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
              <span id="settings-selection-label">01 / 08</span>
            </div>
          </div>

          <div class="screen-body">
            <div class="settings-flat" id="settings-flat">

              <div class="settings-section-label">AUDIO</div>
              <div class="settings-row" data-setting-row data-setting-key="sfx">
                <span class="settings-row-label" data-i18n="sound">Səs Effektləri</span>
                <span class="settings-row-control">
                  <span class="value-arrow">◀</span>
                  <span class="value-chip value-clickable" id="settings-sfx-val" data-action="cycle-sound">SAKİT</span>
                  <span class="value-arrow">▶</span>
                </span>
              </div>
              <div class="settings-row" data-setting-row data-setting-key="music">
                <span class="settings-row-label" data-i18n="music">Generativ Ambient</span>
                <span class="settings-row-control">
                  <span class="value-chip" id="settings-music-val">ON</span>
                  <label class="switch">
                    <input id="toggle-music" type="checkbox" checked>
                    <span class="slider"></span>
                  </label>
                </span>
              </div>
              <div class="settings-row" data-setting-row data-setting-key="impact">
                <span class="settings-row-label" data-i18n="impact">Təsir Effektləri</span>
                <span class="settings-row-control">
                  <span class="value-chip" id="settings-impact-val">ON</span>
                  <label class="switch">
                    <input id="toggle-impact" type="checkbox" checked>
                    <span class="slider"></span>
                  </label>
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

              <div class="settings-section-label">SYSTEM</div>
              <div class="settings-row" data-setting-row data-setting-key="lang">
                <span class="settings-row-label">LANGUAGE</span>
                <span class="settings-row-control">
                  <span class="value-arrow">◀</span>
                  <span class="value-chip value-clickable" id="settings-lang-val" data-action="cycle-lang">AZ</span>
                  <span class="value-arrow">▶</span>
                </span>
              </div>
              <div class="settings-row" data-setting-row data-setting-key="fullscreen">
                <span class="settings-row-label" data-i18n="fullscreen">TAM EKRAN</span>
                <span class="settings-row-control">
                  <button id="settings-fullscreen" class="btn-secondary">[ F ]</button>
                </span>
              </div>

              <div class="settings-row" data-setting-row data-setting-key="arrowBoost">
                <span class="settings-row-label" data-i18n="arrowBoost">Ox ilə Turbo</span>
                <span class="settings-row-control">
                  <span class="value-arrow">◀</span>
                  <span class="value-chip value-clickable" id="settings-arrowBoost-val" data-action="cycle-arrow-boost">ON</span>
                  <span class="value-arrow">▶</span>
                </span>
              </div>

              <div class="settings-section-label">AGENT LINK</div>
              <div class="settings-row" data-setting-row data-setting-key="rivalry">
                <span class="settings-row-label" data-i18n="rivalry">Agent Rəqabəti</span>
                <span class="settings-row-control">
                  <span class="value-arrow">◀</span>
                  <span class="value-chip value-clickable" id="settings-rivalry-val" data-action="cycle-rivalry">STANDART</span>
                  <span class="value-arrow">▶</span>
                </span>
              </div>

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

  <!-- Milestone Notification Toast -->
  <div id="achievement-toast" class="hidden">
    <div style="width: 6px; height: 6px; border-radius: 50%; background: var(--accent);"></div>
    <div>
      <div id="ach-title" style="font-size: 11px; font-weight: 600; color: #fff;"></div>
      <div id="ach-desc" style="font-size: 10px; color: var(--text-tertiary);"></div>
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
