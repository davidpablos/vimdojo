/**
 * Modales bilingües (ES/EN): Victoria con sello Hanko, Chuleta rápida y Estadísticas/JSON.
 */

import { getDrillCategories } from '../content/drills.js';
import { DOC_CATEGORIES, getDocsByCategory } from '../i18n/commandDocs.js';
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
  let activeCat = 'all';
  let query = '';

  const renderCards = () => {
    const q = query.trim().toLowerCase();
    const docs = getDocsByCategory(activeCat, lang).filter((doc) => {
      if (!q) return true;
      const hay = `${doc.display} ${doc.title} ${doc.summary} ${doc.contrast || ''} ${doc.example || ''}`.toLowerCase();
      return hay.includes(q);
    });

    if (docs.length === 0) {
      return `<p class="cheat-empty">${escapeHtml(t(lang, 'cheatEmpty'))}</p>`;
    }

    return docs
      .map(
        (doc) => `
          <article class="doc-card">
            <div class="doc-card-head">
              <kbd class="doc-key">${escapeHtml(doc.display)}</kbd>
              <h3 class="doc-title">${escapeHtml(doc.title)}</h3>
            </div>
            <p class="doc-summary">${escapeHtml(doc.summary)}</p>
            ${doc.contrast ? `<p class="doc-contrast">${escapeHtml(doc.contrast)}</p>` : ''}
            ${
              doc.example
                ? `<p class="doc-example"><span>${escapeHtml(t(lang, 'guideExampleLabel'))}</span> <code>${escapeHtml(doc.example)}</code></p>`
                : ''
            }
          </article>
        `
      )
      .join('');
  };

  const tabsHtml = [
    `<button class="cheat-tab is-active" data-cat="all" type="button">${escapeHtml(t(lang, 'cheatAllTab'))}</button>`,
    ...DOC_CATEGORIES.map(
      (cat) =>
        `<button class="cheat-tab" data-cat="${cat.id}" type="button">${escapeHtml(lang === 'en' ? cat.labelEn : cat.labelEs)}</button>`
    ),
  ].join('');

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card wide-card cheat-modal-card">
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

        <div class="cheat-toolbar">
          <div class="cheat-tabs" role="tablist">${tabsHtml}</div>
          <input
            type="search"
            id="cheat-search-input"
            class="cheat-search-input"
            placeholder="${escapeHtml(t(lang, 'cheatSearchPlaceholder'))}"
            autocomplete="off"
          />
        </div>

        <p class="cheat-hint-note">${escapeHtml(t(lang, 'cheatHintNote'))}</p>

        <div class="cheat-docs-grid" id="cheat-docs-grid">${renderCards()}</div>
      </div>
    </div>
  `;

  const gridEl = root.querySelector('#cheat-docs-grid');
  const searchEl = root.querySelector('#cheat-search-input');

  root.querySelectorAll('.cheat-tab[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      root.querySelectorAll('.cheat-tab').forEach((b) => b.classList.toggle('is-active', b === btn));
      gridEl.innerHTML = renderCards();
    });
  });

  searchEl?.addEventListener('input', (e) => {
    query = e.target.value || '';
    gridEl.innerHTML = renderCards();
  });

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
