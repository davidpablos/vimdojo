/**
 * Modales: Victoria con sello Hanko, Chuleta rápida, y Estadísticas/Niveles JSON.
 */

import { DRILL_CATEGORIES } from '../content/drills.js';
import { formatKeyLabel } from './grammarHud.js';
import { hankoStampSvg, senseiSvg, starSvg } from './pixelArt.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderVictoryModal(root, {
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
    ? hankoStampSvg('par', 'PAR!')
    : result.stars === 2
    ? hankoStampSvg('bien', 'BIEN')
    : hankoStampSvg('ok', 'OK');

  const deltaText =
    result.delta < 0
      ? `${Math.abs(result.delta)} bajo par`
      : result.delta === 0
      ? '¡Exactamente al par!'
      : `+${result.delta} sobre par`;

  const warningsHtml =
    result.uniqueWarnings.length > 0
      ? `
        <div class="modal-warnings">
          <h4>Consejos del Sensei</h4>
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
            <p class="modal-kicker">${isDrill ? 'DRILL COMPLETADO' : 'RETO SUPERADO'}</p>
            <h2 class="modal-title">${escapeHtml(level.title)}</h2>
            <div class="victory-stars">${starsHtml}</div>
          </div>
        </div>

        <div class="victory-stats">
          <div class="stat-box">
            <span class="stat-lbl">TUS TECLAS</span>
            <span class="stat-val ${result.isPar ? 'text-jade' : ''}">${result.keystrokes}</span>
          </div>
          <div class="stat-box">
            <span class="stat-lbl">PAR OBJETIVO</span>
            <span class="stat-val text-gold">${result.par}</span>
          </div>
          <div class="stat-box">
            <span class="stat-lbl">RANGO</span>
            <span class="stat-val small">${escapeHtml(result.rankLabel)}</span>
            <span class="stat-sub">${escapeHtml(deltaText)}</span>
          </div>
        </div>

        <div class="solution-compare">
          <div class="compare-row">
            <span class="compare-lbl">Tu secuencia:</span>
            <code class="compare-code">${escapeHtml(userSeq || '—')}</code>
          </div>
          <div class="compare-row optimal">
            <span class="compare-lbl">Óptima (${result.par}):</span>
            <code class="compare-code">${escapeHtml(level.optimalSolution?.display || '—')}</code>
          </div>
          <p class="compare-note">${escapeHtml(level.optimalSolution?.explanation || '')}</p>
        </div>

        ${warningsHtml}

        <div class="modal-actions">
          <button class="arcade-btn secondary" id="btn-modal-retry" type="button">Reintentar (r)</button>
          ${
            hasNext || isDrill
              ? `<button class="arcade-btn primary" id="btn-modal-next" type="button">${isDrill ? 'Otro Drill (Enter)' : 'Siguiente nivel (Enter)'}</button>`
              : `<button class="arcade-btn primary" id="btn-modal-close" type="button">Cerrar</button>`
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

export function renderCheatSheetModal(root, { onClose }) {
  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card wide-card">
        <div class="modal-header-bar">
          <h2>Chuleta de Gramática Vim</h2>
          <button class="arcade-btn mini" id="btn-close-modal" type="button">ESC</button>
        </div>

        <div class="formula-banner">
          <span class="f-part gold">[CONTEO]</span> +
          <span class="f-part torii">[OPERADOR]</span> +
          <span class="f-part ume">[i / a]</span> +
          <span class="f-part aizome">[MOVIMIENTO / OBJETO]</span>
        </div>

        <div class="cheat-grid">
          <div class="cheat-section">
            <h3>Movimiento</h3>
            <ul>
              <li><kbd>h j k l</kbd> izq, abajo, arriba, der</li>
              <li><kbd>0 ^ $</kbd> col 0, inicio real, fin</li>
              <li><kbd>w b e</kbd> palabras (inicio / atrás / fin)</li>
              <li><kbd>W B E</kbd> palabras grandes (espacios)</li>
              <li><kbd>gg G 5G</kbd> inicio, fin, línea N</li>
              <li><kbd>{ } %</kbd> párrafos y llave pareja</li>
            </ul>
          </div>
          <div class="cheat-section">
            <h3>Francotirador &amp; Búsqueda</h3>
            <ul>
              <li><kbd>f c / t c</kbd> ir sobre / antes de c</li>
              <li><kbd>F c / T c</kbd> igual hacia atrás</li>
              <li><kbd>; ,</kbd> repetir / invertir f,t,F,T</li>
              <li><kbd>/texto</kbd> buscar adelante</li>
              <li><kbd>?texto</kbd> buscar atrás</li>
              <li><kbd>n N * #</kbd> sig., ant., palabra actual</li>
            </ul>
          </div>
          <div class="cheat-section">
            <h3>Modos &amp; Edición</h3>
            <ul>
              <li><kbd>i a I A</kbd> insertar (antes/después/extremos)</li>
              <li><kbd>o O</kbd> nueva línea abajo / arriba</li>
              <li><kbd>x X r</kbd> borrar char / reemplazar char</li>
              <li><kbd>J ~</kbd> unir líneas / cambiar mayús.</li>
              <li><kbd>u Ctrl+r</kbd> deshacer / rehacer</li>
              <li><kbd>.</kbd> repetir último cambio</li>
            </ul>
          </div>
          <div class="cheat-section">
            <h3>Operadores &amp; Text Objects</h3>
            <ul>
              <li><kbd>d c y</kbd> borrar / cambiar / copiar</li>
              <li><kbd>dd yy p P</kbd> línea entera y pegar</li>
              <li><kbd>D C &gt; &lt;</kbd> hasta fin / indentar</li>
              <li><kbd>iw aw</kbd> dentro / alrededor palabra</li>
              <li><kbd>i" i( i[ i{</kbd> comillas y delimitadores</li>
              <li><kbd>it at</kbd> dentro / alrededor tag HTML</li>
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
  progress,
  rank,
  onExport,
  onImportProgress,
  onAddCustomLevels,
  onResetProgress,
  onClose,
}) {
  const byCat = progress.drillStats.byCategory || {};
  const catRows = DRILL_CATEGORIES.map((cat) => {
    const stat = byCat[cat.id] || { solved: 0, parHits: 0, warnings: 0 };
    const ratio = stat.solved ? Math.round((stat.parHits / stat.solved) * 100) : 0;
    return `
      <div class="cat-stat-row">
        <span class="cat-name">${escapeHtml(cat.name)}</span>
        <span class="cat-bar-wrap"><span class="cat-bar-fill" style="width:${ratio}%"></span></span>
        <span class="cat-nums">${stat.solved} hechos · ${ratio}% PAR · ${stat.warnings}⚠</span>
      </div>
    `;
  }).join('');

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card wide-card">
        <div class="modal-header-bar">
          <h2>Estadísticas y Niveles JSON</h2>
          <button class="arcade-btn mini" id="btn-close-modal" type="button">ESC</button>
        </div>

        <div class="victory-stats">
          <div class="stat-box">
            <span class="stat-lbl">CAMPAÑA</span>
            <span class="stat-val">${rank.completedCount}/${rank.totalLevels}</span>
          </div>
          <div class="stat-box">
            <span class="stat-lbl">DRILLS</span>
            <span class="stat-val">${progress.drillStats.totalSolved}</span>
          </div>
          <div class="stat-box">
            <span class="stat-lbl">MEJOR RACHA</span>
            <span class="stat-val text-gold">${progress.drillStats.bestStreak}</span>
          </div>
        </div>

        <div class="stats-section">
          <h3>Drills por categoría</h3>
          ${catRows}
        </div>

        <div class="stats-section">
          <h3>Importar niveles propios (JSON)</h3>
          <p class="helper-text">Ejemplo: <code>{"title":"Mi reto","language":"bash","initialLines":["echo old"],"goal":{"type":"text","expectedLines":["echo new"]},"optimalSolution":{"keys":["f","o","c","w","n","e","w","Escape"],"display":"focwnew&lt;Esc&gt;","explanation":"Cambiar palabra"}}</code></p>
          <textarea id="custom-level-json" class="dojo-textarea" rows="4" placeholder='Pega aquí un objeto JSON o array de niveles...'></textarea>
          <div id="custom-msg" class="inline-msg"></div>
          <div class="modal-actions left">
            <button class="arcade-btn primary" id="btn-import-levels" type="button">Añadir niveles</button>
            <button class="arcade-btn secondary" id="btn-export-progress" type="button">Copiar progreso JSON</button>
            <button class="arcade-btn secondary" id="btn-import-progress" type="button">Restaurar desde textarea</button>
            <button class="arcade-btn danger" id="btn-reset-progress" type="button">Reiniciar progreso</button>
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
      msgEl.textContent = `✓ Añadido(s) ${added.length} nivel(es) personalizado(s).`;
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
    msgEl.textContent = 'Progreso exportado al cuadro de texto. Cópialo para guardarlo.';
  });

  root.querySelector('#btn-import-progress')?.addEventListener('click', () => {
    try {
      onImportProgress(textarea.value);
      msgEl.className = 'inline-msg is-ok';
      msgEl.textContent = '✓ Progreso restaurado.';
    } catch (err) {
      msgEl.className = 'inline-msg is-err';
      msgEl.textContent = `Error: ${err.message}`;
    }
  });

  root.querySelector('#btn-reset-progress')?.addEventListener('click', () => {
    if (confirm('¿Seguro que quieres borrar todo tu progreso local?')) {
      onResetProgress();
      onClose();
    }
  });
}
