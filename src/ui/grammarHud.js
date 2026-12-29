/**
 * HUD de Gramática en vivo estilo combo RPG/Arcade + Vim Sensei + cinta de keycaps.
 */

import { senseiSvg } from './pixelArt.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function formatKeyLabel(key) {
  if (key === 'Escape' || key === 'Ctrl+[') return 'Esc';
  if (key === ' ') return '␣';
  if (key === 'Enter') return '↵';
  if (key === 'Backspace') return '⌫';
  if (key === 'Tab') return '⇥';
  if (key === 'ArrowUp') return '↑';
  if (key === 'ArrowDown') return '↓';
  if (key === 'ArrowLeft') return '←';
  if (key === 'ArrowRight') return '→';
  return key;
}

export function renderGrammarHud(container, { grammar, state, coachWarning, almostDone, keystrokes, par }) {
  const { slots, explanation, quickSuggestions } = grammar;

  // Estado del Sensei
  let mood = 'idle';
  let dialogTitle = 'SENSEI';
  let dialogText = explanation;
  let dialogClass = 'sensei-dialog';

  if (coachWarning) {
    mood = 'warning';
    dialogTitle = coachWarning.title;
    dialogText = coachWarning.tip;
    dialogClass = 'sensei-dialog is-warn';
  } else if (almostDone) {
    mood = 'victory';
    dialogTitle = '¡CASI!';
    dialogText = 'El código ya coincide. Pulsa Esc para volver a NORMAL y sellar el reto.';
    dialogClass = 'sensei-dialog is-ok';
  } else if (state.pending || state.mode === 'VISUAL' || state.mode === 'VISUAL_LINE') {
    mood = 'thinking';
    dialogTitle = 'COMBO EN CURSO';
    dialogText = grammar.expecting;
    dialogClass = 'sensei-dialog is-think';
  }

  const slotHtml = (id, title, slot, colorClass) => `
    <div class="grammar-slot ${slot ? 'is-active ' + colorClass : ''}">
      <span class="slot-title">${title}</span>
      <span class="slot-key">${slot ? escapeHtml(formatKeyLabel(slot.key)) : '·'}</span>
      <span class="slot-label">${slot ? escapeHtml(slot.label) : '—'}</span>
    </div>
  `;

  // Cinta de pulsaciones (últimas 14)
  const tail = state.keystrokeLog.slice(-14);
  const tapeHtml =
    tail.length === 0
      ? `<span class="tape-empty">Pulsa una tecla para empezar el combo…</span>`
      : tail
          .map(
            (entry) =>
              `<kbd class="keycap tape-chip ${entry.eventType === 'arrow_blocked' ? 'is-blocked' : ''}">${escapeHtml(
                formatKeyLabel(entry.key)
              )}</kbd>`
          )
          .join('');

  const suggHtml = (quickSuggestions || [])
    .map((s) => `<span class="sugg-chip">${escapeHtml(s)}</span>`)
    .join('');

  const parClass =
    keystrokes === 0
      ? 'par-neutral'
      : keystrokes <= par
      ? 'par-good'
      : keystrokes <= Math.ceil(par * 1.45) + 2
      ? 'par-ok'
      : 'par-high';

  container.innerHTML = `
    <div class="hud-top-row">
      <div class="grammar-slots" aria-label="Gramática Vim en vivo">
        ${slotHtml('count', 'CONTEO', slots.count, 'slot-gold')}
        <span class="slot-plus">+</span>
        ${slotHtml('operator', 'OPERADOR', slots.operator, 'slot-torii')}
        <span class="slot-plus">+</span>
        ${slotHtml('modifier', 'MOD', slots.modifier, 'slot-ume')}
        <span class="slot-plus">+</span>
        ${slotHtml('motion', 'DESTINO', slots.motion, 'slot-aizome')}
      </div>
      <div class="par-meter ${parClass}">
        <span class="par-label">TECLAS / PAR</span>
        <span class="par-value">${keystrokes} <span class="par-sep">/</span> ${par}</span>
      </div>
    </div>

    <div class="sensei-row">
      <div class="sensei-avatar">${senseiSvg(mood)}</div>
      <div class="${dialogClass}">
        <div class="sensei-header">
          <span class="sensei-name">${escapeHtml(dialogTitle)}</span>
          <div class="sensei-suggestions">${suggHtml}</div>
        </div>
        <p class="sensei-text">${escapeHtml(dialogText)}</p>
      </div>
    </div>

    <div class="tape-row">
      <span class="tape-label">CINTA</span>
      <div class="tape-chips">${tapeHtml}</div>
    </div>
  `;
}
