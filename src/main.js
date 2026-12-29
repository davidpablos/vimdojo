/**
 * Controlador principal de VimDojo (bilingüe ES/EN).
 * Conecta VimEngine, Gramática, Coach, Campaña, Drills, Sandbox y UI Neo-Dojo.
 */

import { applyKey, createState } from './engine/vimEngine.js';
import { normalizeKeyboardEvent } from './engine/keyboard.js';
import { parseGrammar } from './engine/grammar.js';
import { analyzeKeystroke, evaluateAttempt } from './engine/coach.js';
import { checkGoal, LEVELS, WORLDS } from './content/campaign.js';
import { generateDrill, getDrillCategories, pickSmartCategory } from './content/drills.js';
import { detectDefaultLang, localizeLevel, t } from './i18n/i18n.js';
import { getCommandDocForKey, getLevelGuideEntries } from './i18n/commandDocs.js';
import {
  addCustomLevels,
  computeBeltRank,
  exportProgressJson,
  importProgressJson,
  loadProgress,
  recordDrillResult,
  recordLevelResult,
  saveProgress,
} from './state/storage.js';
import { renderEditor, renderGoalPanel } from './ui/editorView.js';
import { formatKeyLabel, renderGrammarHud } from './ui/grammarHud.js';
import { renderKeyboardMap } from './ui/keyboardMap.js';
import { renderCheatSheetModal, renderStatsModal, renderVictoryModal } from './ui/modals.js';
import { pixelLogoSvg, shurikenSvg } from './ui/pixelArt.js';
import { renderSidebar } from './ui/sidebarView.js';
import { playSound } from './ui/sound.js';

const SANDBOX_LEVEL = {
  id: 'sandbox',
  worldId: 'sandbox',
  title: 'Sandbox Libre',
  category: 'editing',
  language: 'js',
  filename: 'sandbox.js',
  teaches: ['i', 'w', 'd', 'c', 'v', '/'],
  brief: 'Practica sin límites ni puntuación. Prueba combos como ci", dd, yy, p, ., Vj> o *cw…',
  hints: ['Pulsa ? o el botón Chuleta para ver los comandos soportados.'],
  initialLines: [
    '// Welcome to the VimDojo Sandbox',
    'function train(skill) {',
    '  const message = "Master Vim grammar";',
    '  const steps = ["motion", "operator", "text-object"];',
    '  return { skill, message, steps };',
    '}',
    '',
    '// Try: ci"  |  da[  |  %  |  ddp  |  Vj>  |  *cw',
    'const belt = "white";',
    'const goal = "white";',
  ],
  initialCursor: { row: 0, col: 0 },
  goal: null,
  optimalSolution: { keys: [], display: 'Free', explanation: '' },
  par: 0,
};

const app = {
  progress: loadProgress(),
  mode: 'campaign', // 'campaign' | 'drills' | 'sandbox'
  activeLevelId: LEVELS[0].id,
  activeDrillCategory: 'smart',
  currentLevel: LEVELS[0],
  vimState: null,
  checkpointIndex: 0,
  almostDone: false,
  warnings: [],
  activeCoachWarning: null,
  coachTimer: null,
  lastKeyFlash: '',
  flashTimer: null,
  expandedWorlds: new Set(['white']),
  hintVisible: false,
  guideVisible: false,
  focusedDocId: null,
  activeModal: null, // null | 'victory' | 'cheatsheet' | 'stats'
  lastVictoryResult: null,
  mobileDrawerOpen: false,
  mobileBannerDismissed: false,
  kbShift: false,
  lastDeadKeyTs: 0,
};

const dom = {
  sidebar: document.getElementById('sidebar'),
  sidebarBackdrop: document.getElementById('sidebar-backdrop'),
  topbar: document.getElementById('topbar'),
  mobileBanner: document.getElementById('mobile-banner'),
  missionCard: document.getElementById('mission-card'),
  editorContainer: document.getElementById('editor-container'),
  goalContainer: document.getElementById('goal-container'),
  grammarHud: document.getElementById('grammar-hud'),
  keyboardContainer: document.getElementById('keyboard-container'),
  modalRoot: document.getElementById('modal-root'),
};

function getLang() {
  return app.progress.settings.lang || detectDefaultLang();
}

function getDisplayLevel() {
  return localizeLevel(app.currentLevel, getLang());
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getAllLevels() {
  return [...LEVELS, ...app.progress.customLevels];
}

function loadLevel(level) {
  app.currentLevel = level;
  app.vimState = createState({
    lines: level.initialLines,
    cursor: level.initialCursor || { row: 0, col: 0 },
  });
  app.checkpointIndex = 0;
  app.almostDone = false;
  app.warnings = [];
  app.activeCoachWarning = null;
  app.hintVisible = false;
  app.guideVisible = false;
  app.focusedDocId = null;
  app.activeModal = null;
  app.lastVictoryResult = null;
  dom.modalRoot.innerHTML = '';

  if (level.worldId && WORLDS.some((w) => w.id === level.worldId)) {
    app.expandedWorlds.add(level.worldId);
  }
  renderAll();
}

function setMobileDrawer(open) {
  app.mobileDrawerOpen = open;
  dom.sidebar.classList.toggle('is-open', open);
  dom.sidebarBackdrop?.classList.toggle('hidden', !open);
}

function toggleLanguage() {
  const next = getLang() === 'en' ? 'es' : 'en';
  app.progress.settings.lang = next;
  saveProgress(app.progress);

  if (app.activeModal === 'cheatsheet') {
    openCheatSheet();
  } else if (app.activeModal === 'stats') {
    openStatsModal();
  } else if (app.activeModal === 'victory' && app.lastVictoryResult) {
    const updatedResult = evaluateAttempt(
      {
        keystrokes: app.lastVictoryResult.keystrokes,
        par: app.lastVictoryResult.par,
        warnings: app.warnings,
      },
      next
    );
    openVictoryModal(updatedResult);
  }

  renderAll();
}

function selectMode(newMode) {
  app.mode = newMode;
  setMobileDrawer(false);
  if (newMode === 'sandbox') {
    loadLevel(SANDBOX_LEVEL);
    return;
  }
  if (newMode === 'drills') {
    startNewDrill();
    return;
  }
  const all = getAllLevels();
  const lvl = all.find((l) => l.id === app.activeLevelId) || LEVELS[0];
  app.activeLevelId = lvl.id;
  loadLevel(lvl);
}

function selectLevel(levelId) {
  const all = getAllLevels();
  const lvl = all.find((l) => l.id === levelId);
  if (!lvl) return;
  app.mode = 'campaign';
  app.activeLevelId = lvl.id;
  setMobileDrawer(false);
  loadLevel(lvl);
}

function startNewDrill(categoryOverride) {
  if (categoryOverride) app.activeDrillCategory = categoryOverride;
  const cat =
    app.activeDrillCategory === 'smart'
      ? pickSmartCategory(app.progress.drillStats)
      : app.activeDrillCategory;
  app.mode = 'drills';
  loadLevel(generateDrill(cat, Math.random, getLang()));
}

function getNextLevel() {
  if (app.mode !== 'campaign') return null;
  const all = getAllLevels();
  const idx = all.findIndex((l) => l.id === app.currentLevel.id);
  if (idx === -1 || idx + 1 >= all.length) return null;
  return all[idx + 1];
}

function renderTopbar() {
  const lang = getLang();
  const s = app.progress.settings;
  const modeTitle =
    app.mode === 'sandbox'
      ? t(lang, 'modeSandbox')
      : app.mode === 'drills'
      ? t(lang, 'modeDrills', { streak: app.progress.drillStats.currentStreak })
      : t(lang, 'modeCampaign');

  const drillBar =
    app.mode === 'drills'
      ? `
        <div class="drill-pills">
          <button class="pill-btn ${app.activeDrillCategory === 'smart' ? 'is-active' : ''}" data-drill="smart" type="button">${escapeHtml(t(lang, 'drillSmart'))}</button>
          ${getDrillCategories(lang)
            .map(
              (cat) =>
                `<button class="pill-btn ${app.activeDrillCategory === cat.id ? 'is-active' : ''}" data-drill="${cat.id}" type="button">${escapeHtml(cat.label)}</button>`
            )
            .join('')}
        </div>
      `
      : '';

  dom.topbar.innerHTML = `
    <div class="topbar-left">
      <button class="mobile-menu-btn" id="btn-open-drawer" type="button" aria-label="${escapeHtml(t(lang, 'openLevels'))}">
        ${pixelLogoSvg()}
        <span>${escapeHtml(t(lang, 'drawerBtn'))}</span>
      </button>
      <span class="topbar-badge">${shurikenSvg(12)} ${escapeHtml(modeTitle)}</span>
      ${drillBar}
    </div>
    <div class="topbar-controls">
      <button class="toggle-btn ${s.relativeNumbers ? 'is-on' : ''}" id="btn-rel" type="button" title="${escapeHtml(t(lang, 'btnRelTitle'))}">${escapeHtml(t(lang, 'btnRel'))}</button>
      <button class="toggle-btn ${s.strictMode ? 'is-on' : ''}" id="btn-strict" type="button" title="${escapeHtml(t(lang, 'btnStrictTitle'))}">${escapeHtml(t(lang, 'btnStrict'))}</button>
      <button class="toggle-btn ${s.showKeyboard ? 'is-on' : ''}" id="btn-kb" type="button" title="${escapeHtml(t(lang, 'btnKbTitle'))}">${escapeHtml(t(lang, 'btnKb'))}</button>
      <button class="toggle-btn ${s.soundEnabled ? 'is-on' : ''}" id="btn-sound" type="button" title="${escapeHtml(t(lang, 'btnSfxTitle'))}">${escapeHtml(s.soundEnabled ? t(lang, 'btnSfxOn') : t(lang, 'btnSfxOff'))}</button>
      <button class="toggle-btn action" id="btn-lang" type="button" title="${escapeHtml(t(lang, 'btnLangTitle'))}">${escapeHtml(t(lang, 'btnLangLabel'))}</button>
      <button class="toggle-btn action" id="btn-cheatsheet" type="button">${escapeHtml(t(lang, 'btnCheat'))}</button>
      <button class="toggle-btn action" id="btn-stats" type="button">${escapeHtml(t(lang, 'btnStats'))}</button>
      <button class="toggle-btn action" id="btn-restart" type="button" title="${escapeHtml(t(lang, 'btnRestartTitle'))}">↻</button>
    </div>
  `;

  dom.topbar.querySelector('#btn-open-drawer')?.addEventListener('click', () => setMobileDrawer(true));
  dom.topbar.querySelector('#btn-rel')?.addEventListener('click', () => {
    app.progress.settings.relativeNumbers = !app.progress.settings.relativeNumbers;
    saveProgress(app.progress);
    renderAll();
  });
  dom.topbar.querySelector('#btn-strict')?.addEventListener('click', () => {
    app.progress.settings.strictMode = !app.progress.settings.strictMode;
    saveProgress(app.progress);
    renderAll();
  });
  dom.topbar.querySelector('#btn-kb')?.addEventListener('click', () => {
    app.progress.settings.showKeyboard = !app.progress.settings.showKeyboard;
    saveProgress(app.progress);
    renderAll();
  });
  dom.topbar.querySelector('#btn-sound')?.addEventListener('click', () => {
    app.progress.settings.soundEnabled = !app.progress.settings.soundEnabled;
    saveProgress(app.progress);
    renderAll();
  });
  dom.topbar.querySelector('#btn-lang')?.addEventListener('click', toggleLanguage);
  dom.topbar.querySelector('#btn-cheatsheet')?.addEventListener('click', openCheatSheet);
  dom.topbar.querySelector('#btn-stats')?.addEventListener('click', openStatsModal);
  dom.topbar.querySelector('#btn-restart')?.addEventListener('click', () => loadLevel(app.currentLevel));

  dom.topbar.querySelectorAll('.pill-btn[data-drill]').forEach((btn) => {
    btn.addEventListener('click', () => startNewDrill(btn.dataset.drill));
  });
}

function renderMobileBanner() {
  if (!dom.mobileBanner) return;
  const lang = getLang();
  if (app.mobileBannerDismissed) {
    dom.mobileBanner.innerHTML = '';
    dom.mobileBanner.classList.add('is-dismissed');
    return;
  }
  dom.mobileBanner.classList.remove('is-dismissed');
  dom.mobileBanner.innerHTML = `
    <span class="mobile-banner-text">${t(lang, 'mobileBanner')}</span>
    <button class="mobile-banner-close" id="btn-dismiss-banner" type="button" aria-label="${escapeHtml(t(lang, 'mobileBannerClose'))}">×</button>
  `;
  dom.mobileBanner.querySelector('#btn-dismiss-banner')?.addEventListener('click', () => {
    app.mobileBannerDismissed = true;
    renderMobileBanner();
  });
}

function renderMissionCard() {
  const lang = getLang();
  const lvl = getDisplayLevel();
  const guideEntries = getLevelGuideEntries(lvl, lang);

  const teachesHtml = (lvl.teaches || [])
    .map((k) => {
      const doc = getCommandDocForKey(k, lvl.id, lang);
      const isActive = app.guideVisible && doc && app.focusedDocId === doc.id;
      const tip = doc ? `${doc.title}: ${doc.summary}` : k;
      return `<button class="keycap mini teach-keycap ${isActive ? 'is-selected' : ''}" type="button" data-doc-key="${escapeHtml(k)}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">${escapeHtml(formatKeyLabel(k))}</button>`;
    })
    .join('');

  const hintsHtml =
    app.hintVisible && lvl.hints?.length
      ? `<div class="mission-hints">${lvl.hints.map((h) => `<p>• ${escapeHtml(h)}</p>`).join('')}</div>`
      : '';

  const guideHtml =
    app.guideVisible && guideEntries.length
      ? `
        <div class="mission-guide" role="region" aria-label="${escapeHtml(t(lang, 'guideHeading'))}">
          <div class="guide-heading">${escapeHtml(t(lang, 'guideHeading'))}</div>
          <div class="guide-cards">
            ${guideEntries
              .map(
                (entry) => `
                  <article class="guide-card ${app.focusedDocId === entry.id ? 'is-focused' : ''}">
                    <div class="guide-card-head">
                      <kbd class="guide-key">${escapeHtml(entry.display)}</kbd>
                      <span class="guide-title">${escapeHtml(entry.title)}</span>
                    </div>
                    <p class="guide-summary">${escapeHtml(entry.summary)}</p>
                    ${entry.contrast ? `<p class="guide-contrast">${escapeHtml(entry.contrast)}</p>` : ''}
                    ${
                      entry.example
                        ? `<p class="guide-example"><span>${escapeHtml(t(lang, 'guideExampleLabel'))}</span> <code>${escapeHtml(entry.example)}</code></p>`
                        : ''
                    }
                  </article>
                `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

  const goalTag =
    lvl.goal?.type === 'checkpoints'
      ? t(lang, 'goalSeals', { done: app.checkpointIndex, total: lvl.goal.targets.length })
      : lvl.goal?.type === 'text'
      ? t(lang, 'goalEdit')
      : t(lang, 'goalFree');

  dom.missionCard.innerHTML = `
    <div class="mission-main">
      <div class="mission-title-row">
        <h2 class="mission-title">${escapeHtml(lvl.title)}</h2>
        <span class="mission-tag">${escapeHtml(goalTag)}</span>
      </div>
      <p class="mission-brief">${escapeHtml(lvl.brief)}</p>
      ${hintsHtml}
      ${guideHtml}
    </div>
    <div class="mission-side">
      <div class="teaches-group">${teachesHtml}</div>
      <div class="mission-actions">
        ${
          guideEntries.length
            ? `<button class="arcade-btn mini ${app.guideVisible ? 'primary' : 'secondary'}" id="btn-toggle-guide" type="button" aria-expanded="${app.guideVisible ? 'true' : 'false'}">${escapeHtml(app.guideVisible ? t(lang, 'hideGuide') : t(lang, 'showGuide'))}</button>`
            : ''
        }
        ${
          lvl.hints?.length
            ? `<button class="arcade-btn mini secondary" id="btn-toggle-hint" type="button" aria-expanded="${app.hintVisible ? 'true' : 'false'}">${escapeHtml(app.hintVisible ? t(lang, 'hideHint') : t(lang, 'showHint'))}</button>`
            : ''
        }
      </div>
    </div>
  `;

  dom.missionCard.querySelector('#btn-toggle-hint')?.addEventListener('click', (e) => {
    e.currentTarget.blur();
    app.hintVisible = !app.hintVisible;
    renderMissionCard();
  });

  dom.missionCard.querySelector('#btn-toggle-guide')?.addEventListener('click', (e) => {
    e.currentTarget.blur();
    app.guideVisible = !app.guideVisible;
    if (!app.guideVisible) app.focusedDocId = null;
    renderMissionCard();
  });

  dom.missionCard.querySelectorAll('.teach-keycap[data-doc-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.docKey;
      const doc = getCommandDocForKey(key, lvl.id, lang);
      btn.blur();
      if (!doc) return;
      if (app.guideVisible && app.focusedDocId === doc.id) {
        app.guideVisible = false;
        app.focusedDocId = null;
      } else {
        app.guideVisible = true;
        app.focusedDocId = doc.id;
      }
      renderMissionCard();
    });
  });
}

function renderAll() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.title = t(lang, 'pageTitle');

  const rank = computeBeltRank(app.progress, LEVELS.length);
  const grammar = parseGrammar(app.vimState, lang);
  const displayLevel = getDisplayLevel();

  dom.sidebar.classList.toggle('is-open', app.mobileDrawerOpen);
  dom.sidebarBackdrop?.classList.toggle('hidden', !app.mobileDrawerOpen);

  renderSidebar(dom.sidebar, {
    lang,
    mode: app.mode,
    levels: LEVELS,
    customLevels: app.progress.customLevels,
    activeLevelId: app.currentLevel.id,
    progress: app.progress,
    rank,
    expandedWorlds: app.expandedWorlds,
    onSelectMode: selectMode,
    onSelectLevel: selectLevel,
    onToggleWorld: (worldId) => {
      if (app.expandedWorlds.has(worldId)) app.expandedWorlds.delete(worldId);
      else app.expandedWorlds.add(worldId);
      renderAll();
    },
    onCloseDrawer: () => setMobileDrawer(false),
  });

  renderTopbar();
  renderMobileBanner();
  renderMissionCard();

  renderEditor(dom.editorContainer, {
    lang,
    state: app.vimState,
    level: displayLevel,
    checkpointIndex: app.checkpointIndex,
    almostDone: app.almostDone,
    previewRange: grammar.previewRange,
    relativeNumbers: app.progress.settings.relativeNumbers,
  });

  renderGoalPanel(dom.goalContainer, {
    lang,
    level: displayLevel,
    state: app.vimState,
    almostDone: app.almostDone,
  });

  renderGrammarHud(dom.grammarHud, {
    lang,
    grammar,
    state: app.vimState,
    coachWarning: app.activeCoachWarning,
    almostDone: app.almostDone,
    keystrokes: app.vimState.countKeystrokes,
    par: app.currentLevel.par || 0,
  });

  renderKeyboardMap(dom.keyboardContainer, {
    lang,
    mode: app.vimState.mode,
    pending: app.vimState.pending,
    teaches: app.currentLevel.teaches || [],
    visible: app.progress.settings.showKeyboard,
    lastKey: app.lastKeyFlash,
    shiftActive: app.kbShift,
    onToggleShift: () => {
      app.kbShift = !app.kbShift;
      renderAll();
    },
    onPressKey: (sendKey) => {
      if (app.activeModal) return;
      if (app.kbShift && sendKey.length === 1) {
        app.kbShift = false;
      }
      processVimKey(sendKey);
    },
    onCloseKeyboard: () => {
      app.progress.settings.showKeyboard = false;
      saveProgress(app.progress);
      renderAll();
    },
  });

  const mainStage = document.querySelector('.main-stage');
  mainStage?.classList.toggle('has-mobile-kb', Boolean(app.progress.settings.showKeyboard));
}

function closeModal() {
  app.activeModal = null;
  dom.modalRoot.innerHTML = '';
}

function openCheatSheet() {
  app.activeModal = 'cheatsheet';
  renderCheatSheetModal(dom.modalRoot, { lang: getLang(), onClose: closeModal });
}

function openStatsModal() {
  app.activeModal = 'stats';
  const rank = computeBeltRank(app.progress, LEVELS.length);
  renderStatsModal(dom.modalRoot, {
    lang: getLang(),
    progress: app.progress,
    rank,
    onExport: () => exportProgressJson(app.progress),
    onImportProgress: (json) => {
      app.progress = importProgressJson(json);
      renderAll();
    },
    onAddCustomLevels: (json) => {
      const added = addCustomLevels(app.progress, json);
      renderAll();
      return added;
    },
    onResetProgress: () => {
      localStorage.removeItem('vimdojo_v1');
      app.progress = loadProgress();
      app.expandedWorlds = new Set(['white']);
      selectLevel(LEVELS[0].id);
    },
    onClose: closeModal,
  });
}

function openVictoryModal(result) {
  app.activeModal = 'victory';
  app.lastVictoryResult = result;
  const next = getNextLevel();
  const userTape = app.vimState.keystrokeLog.map((e) => e.key);

  renderVictoryModal(dom.modalRoot, {
    lang: getLang(),
    level: getDisplayLevel(),
    result,
    isDrill: app.mode === 'drills',
    hasNext: Boolean(next),
    userTape,
    onNext: () => {
      if (app.mode === 'drills') startNewDrill();
      else if (next) selectLevel(next.id);
      else closeModal();
    },
    onRetry: () => loadLevel(app.currentLevel),
    onClose: closeModal,
  });
}

function triggerCoachWarning(warning) {
  app.warnings.push(warning);
  app.activeCoachWarning = warning;
  clearTimeout(app.coachTimer);
  app.coachTimer = setTimeout(() => {
    app.activeCoachWarning = null;
    if (!app.activeModal) renderAll();
  }, 4500);
}



function processVimKey(key) {
  const lang = getLang();
  app.vimState = applyKey(app.vimState, key, {
    strictMode: app.progress.settings.strictMode,
  });

  app.lastKeyFlash = key;
  clearTimeout(app.flashTimer);
  app.flashTimer = setTimeout(() => {
    app.lastKeyFlash = '';
    const pressed = dom.keyboardContainer.querySelectorAll('.kb-key.is-pressed');
    pressed.forEach((el) => el.classList.remove('is-pressed'));
  }, 120);

  const latest = app.vimState.keystrokeLog[app.vimState.keystrokeLog.length - 1];
  const warning = analyzeKeystroke(app.vimState.keystrokeLog, latest, lang);
  if (warning) {
    triggerCoachWarning(warning);
    playSound(warning.code === 'arrow_key' ? 'blocked' : 'warn', app.progress.settings.soundEnabled);
  } else {
    playSound('key', app.progress.settings.soundEnabled);
  }

  if (app.currentLevel.goal) {
    const status = checkGoal(app.currentLevel, app.vimState, {
      checkpointIndex: app.checkpointIndex,
    });
    app.almostDone = status.almostDone;
    if (status.hitCheckpoint && !status.completed) {
      playSound('checkpoint', app.progress.settings.soundEnabled);
    }
    app.checkpointIndex = status.nextCheckpointIndex;

    if (status.completed) {
      const result = evaluateAttempt(
        {
          keystrokes: app.vimState.countKeystrokes,
          par: app.currentLevel.par,
          warnings: app.warnings,
        },
        lang
      );
      if (app.mode === 'drills') {
        recordDrillResult(app.progress, app.currentLevel.category, result);
      } else {
        recordLevelResult(app.progress, app.currentLevel.id, result);
      }
      playSound('victory', app.progress.settings.soundEnabled);
      renderAll();
      openVictoryModal(result);
      return;
    }
  }

  renderAll();
}

function handleGlobalKeyDown(e) {
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) {
    if (e.key === 'Escape' && app.activeModal) closeModal();
    return;
  }

  if (app.mobileDrawerOpen && e.key === 'Escape' && !app.activeModal) {
    e.preventDefault();
    setMobileDrawer(false);
    return;
  }

  if (app.activeModal) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (app.activeModal === 'victory') {
      if (e.key === 'Enter') {
        e.preventDefault();
        const next = getNextLevel();
        if (app.mode === 'drills') startNewDrill();
        else if (next) selectLevel(next.id);
        else closeModal();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        loadLevel(app.currentLevel);
      }
    }
    return;
  }

  const normalized = normalizeKeyboardEvent(e, app.vimState.mode);
  if (!normalized) return;

  const { key, fromDeadKey } = normalized;

  if (fromDeadKey) {
    app.lastDeadKeyTs = Date.now();
    e.preventDefault();
  } else if (
    key === ' ' &&
    app.vimState.mode !== 'INSERT' &&
    app.vimState.mode !== 'SEARCH' &&
    Date.now() - app.lastDeadKeyTs < 800
  ) {
    // Absorbe el Espacio de costumbre tras pulsar Shift+^ o AltGr+4 en teclado ES
    app.lastDeadKeyTs = 0;
    e.preventDefault();
    return;
  } else if (
    [' ', '/', "'", 'Tab', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Ctrl+r'].includes(key)
  ) {
    e.preventDefault();
  }

  processVimKey(key);
}

let pulseTimer = null;
function pulseMobileKeyboard() {
  const chassis = dom.keyboardContainer.querySelector('.kb-chassis');
  if (!chassis) return;
  chassis.classList.remove('is-focused-pulse');
  void chassis.offsetWidth;
  chassis.classList.add('is-focused-pulse');
  clearTimeout(pulseTimer);
  pulseTimer = setTimeout(() => {
    chassis.classList.remove('is-focused-pulse');
  }, 260);
}

dom.editorContainer?.addEventListener('click', () => {
  if (window.innerWidth > 640 || app.activeModal) return;
  if (!app.progress.settings.showKeyboard) {
    app.progress.settings.showKeyboard = true;
    saveProgress(app.progress);
    renderAll();
    dom.editorContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  pulseMobileKeyboard();
});

dom.sidebarBackdrop?.addEventListener('click', () => setMobileDrawer(false));
window.addEventListener('keydown', handleGlobalKeyDown);
loadLevel(LEVELS[0]);
