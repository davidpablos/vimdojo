/**
 * Modales bilingües (ES/EN): Victoria con sello Hanko, Chuleta rápida y Estadísticas/JSON.
 */

import { getDrillCategories } from '../content/drills.js';
import { t } from '../i18n/i18n.js';
import { formatKeyLabel } from './grammarHud.js';
import { hankoStampSvg, senseiSvg, starSvg } from './pixelArt.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderVictoryModal(root, {
  lang = 'es',
  level,
  result,
  isDrill,
  hasNext,
  userTape,
  onNext,
  onRetry,
  onClose,
}) {
  const starsHtml = [1, 2, 3].map((n) => starSvg(n <= result.stars, 28)).join('');
  const stamp = result.isPar
    ? hankoStampSvg('par', t(lang, 'stampPar'))
    : result.stars === 2
    ? hankoStampSvg('bien', t(lang, 'stampGood'))
    : hankoStampSvg('ok', t(lang, 'stampOk'));

  const deltaText =
    result.delta < 0
      ? t(lang, 'deltaUnder', { n: Math.abs(result.delta) })
      : result.delta === 0
      ? t(lang, 'deltaExact')
      : t(lang, 'deltaOver', { n: result.delta });

  const warningsHtml =
    result.uniqueWarnings.length > 0
      ? `
        <div class="modal-warnings">
          <h4>${escapeHtml(t(lang, 'senseiTipsHeading'))}</h4>
          ${result.uniqueWarnings
            .map((w) => `<p><strong>${escapeHtml(w.title)}:</strong> ${escapeHtml(w.tip)}</p>`)
            .join('')}
        </div>
      `
      : '';

  const userSeq = userTape.map((k) => formatKeyLabel(k)).join(' ');

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card victory-card">
        ${stamp}
        <div class="victory-top">
          <div class="victory-sensei">${senseiSvg('victory')}</div>
          <div>
            <p class="modal-kicker">${escapeHtml(isDrill ? t(lang, 'victoryDrill') : t(lang, 'victoryStage'))}</p>
            <h2 class="modal-title">${escapeHtml(level.title)}</h2>
            <div class="victory-stars">${starsHtml}</div>
          </div>
        </div>

        <div class="victory-stats">
          <div class="stat-box">
            <span class="stat-lbl">${escapeHtml(t(lang, 'statYourKeys'))}</span>
            <span class="stat-val ${result.isPar ? 'text-jade' : ''}">${result.keystrokes}</span>
          </div>
          <div class="stat-box">
            <span class="stat-lbl">${escapeHtml(t(lang, 'statParTarget'))}</span>
            <span class="stat-val text-gold">${result.par}</span>
          </div>
          <div class="stat-box">
            <span class="stat-lbl">${escapeHtml(t(lang, 'statRank'))}</span>
            <span class="stat-val small">${escapeHtml(result.rankLabel)}</span>
            <span class="stat-sub">${escapeHtml(deltaText)}</span>
          </div>
        </div>

        <div class="solution-compare">
          <div class="compare-row">
            <span class="compare-lbl">${escapeHtml(t(lang, 'yourSeq'))}</span>
            <code class="compare-code">${escapeHtml(userSeq || '—')}</code>
          </div>
          <div class="compare-row optimal">
            <span class="compare-lbl">${escapeHtml(t(lang, 'optimalSeq', { par: result.par }))}</span>
            <code class="compare-code">${escapeHtml(level.optimalSolution?.display || '—')}</code>
          </div>
          <p class="compare-note">${escapeHtml(level.optimalSolution?.explanation || '')}</p>
        </div>

        ${warningsHtml}

        <div class="modal-actions">
          <button class="arcade-btn secondary" id="btn-modal-retry" type="button">${escapeHtml(t(lang, 'btnRetry'))}</button>
          ${
            hasNext || isDrill
              ? `<button class="arcade-btn primary" id="btn-modal-next" type="button">${escapeHtml(isDrill ? t(lang, 'btnNextDrill') : t(lang, 'btnNextLevel'))}</button>`
              : `<button class="arcade-btn primary" id="btn-modal-close" type="button">${escapeHtml(t(lang, 'btnClose'))}</button>`
          }
        </div>
      </div>
    </div>
  `;

  root.querySelector('#btn-modal-retry')?.addEventListener('click', onRetry);
  root.querySelector('#btn-modal-next')?.addEventListener('click', onNext);
  root.querySelector('#btn-modal-close')?.addEventListener('click', onClose);
  root.querySelector('.modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-backdrop')) onClose();
  });
}

export function renderCheatSheetModal(root, { lang = 'es', onClose }) {
  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card wide-card">
        <div class="modal-header-bar">
          <h2>${escapeHtml(t(lang, 'cheatTitle'))}</h2>
          <button class="arcade-btn mini" id="btn-close-modal" type="button">ESC</button>
        </div>

        <div class="formula-banner">
          <span class="f-part gold">${escapeHtml(t(lang, 'cheatFormulaCount'))}</span> +
          <span class="f-part torii">${escapeHtml(t(lang, 'cheatFormulaOp'))}</span> +
          <span class="f-part ume">${escapeHtml(t(lang, 'cheatFormulaMod'))}</span> +
          <span class="f-part aizome">${escapeHtml(t(lang, 'cheatFormulaTarget'))}</span>
        </div>

        <div class="cheat-grid">
          <div class="cheat-section">
            <h3>${escapeHtml(t(lang, 'cheatMoveTitle'))}</h3>
            <ul>
              <li><kbd>h j k l</kbd> ${escapeHtml(t(lang, 'cheatMove1'))}</li>
              <li><kbd>0 ^ $</kbd> ${escapeHtml(t(lang, 'cheatMove2'))}</li>
              <li><kbd>w b e</kbd> ${escapeHtml(t(lang, 'cheatMove3'))}</li>
              <li><kbd>W B E</kbd> ${escapeHtml(t(lang, 'cheatMove4'))}</li>
              <li><kbd>gg G 5G</kbd> ${escapeHtml(t(lang, 'cheatMove5'))}</li>
              <li><kbd>{ } %</kbd> ${escapeHtml(t(lang, 'cheatMove6'))}</li>
            </ul>
          </div>
          <div class="cheat-section">
            <h3>${escapeHtml(t(lang, 'cheatSearchTitle'))}</h3>
            <ul>
              <li><kbd>f c / t c</kbd> ${escapeHtml(t(lang, 'cheatSearch1'))}</li>
              <li><kbd>F c / T c</kbd> ${escapeHtml(t(lang, 'cheatSearch2'))}</li>
              <li><kbd>; ,</kbd> ${escapeHtml(t(lang, 'cheatSearch3'))}</li>
              <li><kbd>/text</kbd> ${escapeHtml(t(lang, 'cheatSearch4'))}</li>
              <li><kbd>?text</kbd> ${escapeHtml(t(lang, 'cheatSearch5'))}</li>
              <li><kbd>n N * #</kbd> ${escapeHtml(t(lang, 'cheatSearch6'))}</li>
            </ul>
          </div>
          <div class="cheat-section">
            <h3>${escapeHtml(t(lang, 'cheatEditTitle'))}</h3>
            <ul>
              <li><kbd>i a I A</kbd> ${escapeHtml(t(lang, 'cheatEdit1'))}</li>
              <li><kbd>o O</kbd> ${escapeHtml(t(lang, 'cheatEdit2'))}</li>
              <li><kbd>x X r</kbd> ${escapeHtml(t(lang, 'cheatEdit3'))}</li>
              <li><kbd>J ~</kbd> ${escapeHtml(t(lang, 'cheatEdit4'))}</li>
              <li><kbd>u Ctrl+r</kbd> ${escapeHtml(t(lang, 'cheatEdit5'))}</li>
              <li><kbd>.</kbd> ${escapeHtml(t(lang, 'cheatEdit6'))}</li>
            </ul>
          </div>
          <div class="cheat-section">
            <h3>${escapeHtml(t(lang, 'cheatOpTitle'))}</h3>
            <ul>
              <li><kbd>d c y</kbd> ${escapeHtml(t(lang, 'cheatOp1'))}</li>
              <li><kbd>dd yy p P</kbd> ${escapeHtml(t(lang, 'cheatOp2'))}</li>
              <li><kbd>D C &gt; &lt;</kbd> ${escapeHtml(t(lang, 'cheatOp3'))}</li>
              <li><kbd>iw aw</kbd> ${escapeHtml(t(lang, 'cheatOp4'))}</li>
              <li><kbd>i" i( i[ i{</kbd> ${escapeHtml(t(lang, 'cheatOp5'))}</li>
              <li><kbd>it at</kbd> ${escapeHtml(t(lang, 'cheatOp6'))}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#btn-close-modal')?.addEventListener('click', onClose);
  root.querySelector('.modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-backdrop')) onClose();
  });
}

export function renderStatsModal(root, {
  lang = 'es',
  progress,
  rank,
  onExport,
  onImportProgress,
  onAddCustomLevels,
  onResetProgress,
  onClose,
}) {
  const byCat = progress.drillStats.byCategory || {};
  const catRows = getDrillCategories(lang)
    .map((cat) => {
      const stat = byCat[cat.id] || { solved: 0, parHits: 0, warnings: 0 };
      const ratio = stat.solved ? Math.round((stat.parHits / stat.solved) * 100) : 0;
      return `
        <div class="cat-stat-row">
          <span class="cat-name">${escapeHtml(cat.label)}</span>
          <span class="cat-bar-wrap"><span class="cat-bar-fill" style="width:${ratio}%"></span></span>
          <span class="cat-nums">${escapeHtml(t(lang, 'catNums', { solved: stat.solved, ratio, warnings: stat.warnings }))}</span>
        </div>
      `;
    })
    .join('');

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card wide-card">
        <div class="modal-header-bar">
          <h2>${escapeHtml(t(lang, 'statsTitle'))}</h2>
          <button class="arcade-btn mini" id="btn-close-modal" type="button">ESC</button>
        </div>

        <div class="victory-stats">
          <div class="stat-box">
            <span class="stat-lbl">${escapeHtml(t(lang, 'statCampaign'))}</span>
            <span class="stat-val">${rank.completedCount}/${rank.totalLevels}</span>
          </div>
          <div class="stat-box">
            <span class="stat-lbl">${escapeHtml(t(lang, 'statDrills'))}</span>
            <span class="stat-val">${progress.drillStats.totalSolved}</span>
          </div>
          <div class="stat-box">
            <span class="stat-lbl">${escapeHtml(t(lang, 'statStreak'))}</span>
            <span class="stat-val text-gold">${progress.drillStats.bestStreak}</span>
          </div>
        </div>

        <div class="stats-section">
          <h3>${escapeHtml(t(lang, 'statsByCat'))}</h3>
          ${catRows}
        </div>

        <div class="stats-section">
          <h3>${escapeHtml(t(lang, 'customTitle'))}</h3>
          <p class="helper-text"><code>{"title":"My stage","language":"bash","initialLines":["echo old"],"goal":{"type":"text","expectedLines":["echo new"]},"optimalSolution":{"keys":["f","o","c","w","n","e","w","Escape"],"display":"focwnew&lt;Esc&gt;","explanation":"Change word"}}</code></p>
          <textarea id="custom-level-json" class="dojo-textarea" rows="4" placeholder="${escapeHtml(t(lang, 'customPlaceholder'))}"></textarea>
          <div id="custom-msg" class="inline-msg"></div>
          <div class="modal-actions left">
            <button class="arcade-btn primary" id="btn-import-levels" type="button">${escapeHtml(t(lang, 'btnAddLevels'))}</button>
            <button class="arcade-btn secondary" id="btn-export-progress" type="button">${escapeHtml(t(lang, 'btnExportProgress'))}</button>
            <button class="arcade-btn secondary" id="btn-import-progress" type="button">${escapeHtml(t(lang, 'btnImportProgress'))}</button>
            <button class="arcade-btn danger" id="btn-reset-progress" type="button">${escapeHtml(t(lang, 'btnResetProgress'))}</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const msgEl = root.querySelector('#custom-msg');
  const textarea = root.querySelector('#custom-level-json');

  root.querySelector('#btn-close-modal')?.addEventListener('click', onClose);
  root.querySelector('.modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-backdrop')) onClose();
  });

  root.querySelector('#btn-import-levels')?.addEventListener('click', () => {
    try {
      const added = onAddCustomLevels(textarea.value);
      msgEl.className = 'inline-msg is-ok';
      msgEl.textContent = t(lang, 'msgAddedLevels', { count: added.length });
      textarea.value = '';
    } catch (err) {
      msgEl.className = 'inline-msg is-err';
      msgEl.textContent = `Error: ${err.message}`;
    }
  });

  root.querySelector('#btn-export-progress')?.addEventListener('click', () => {
    const json = onExport();
    textarea.value = json;
    textarea.select();
    msgEl.className = 'inline-msg is-ok';
    msgEl.textContent = t(lang, 'msgExported');
  });

  root.querySelector('#btn-import-progress')?.addEventListener('click', () => {
    try {
      onImportProgress(textarea.value);
      msgEl.className = 'inline-msg is-ok';
      msgEl.textContent = t(lang, 'msgImported');
    } catch (err) {
      msgEl.className = 'inline-msg is-err';
      msgEl.textContent = `Error: ${err.message}`;
    }
  });

  root.querySelector('#btn-reset-progress')?.addEventListener('click', () => {
    if (confirm(t(lang, 'confirmReset'))) {
      onResetProgress();
      onClose();
    }
  });
}
