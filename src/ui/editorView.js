/**
 * Renderizador del editor retro-dojo con resaltado sintáctico por carácter
 * para mantener alineación exacta de cursor, selección visual y objetivos.
 */

import { comparePos } from '../engine/motions.js';
import { t } from '../i18n/i18n.js';

const KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
  'def', 'pass', 'import', 'export', 'from', 'true', 'false', 'True', 'False',
  'echo', 'exit', 'curl', 'server', 'location', 'Host',
]);

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Asigna una clase de token CSS a cada índice de columna de la línea.
 */
export function tokenizeLine(line, language = 'txt') {
  const classes = new Array(line.length).fill('tok-plain');
  if (language === 'txt' || !line.length) return classes;

  // Comentarios
  const commentSlash = language === 'js' ? line.indexOf('//') : -1;
  const commentHash = language === 'py' || language === 'bash' || language === 'conf' ? line.indexOf('#') : -1;
  const commentStart =
    commentSlash !== -1 && (commentHash === -1 || commentSlash < commentHash)
      ? commentSlash
      : commentHash;

  // Strings y backticks
  let inQuote = null;
  for (let i = 0; i < line.length; i++) {
    if (commentStart !== -1 && i >= commentStart && !inQuote) {
      for (let j = i; j < line.length; j++) classes[j] = 'tok-comment';
      break;
    }
    const ch = line[i];
    if (inQuote) {
      classes[i] = 'tok-string';
      if (ch === inQuote && line[i - 1] !== '\\') {
        inQuote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inQuote = ch;
      classes[i] = 'tok-string';
      continue;
    }
    if (/[0-9]/.test(ch) && (i === 0 || !/[a-zA-Z_]/.test(line[i - 1]))) {
      classes[i] = 'tok-number';
      continue;
    }
    if (/[{}()\[\];,:=<>+\-*/.?!&|]/.test(ch)) {
      classes[i] = 'tok-punct';
    }
  }

  // Palabras clave y tags HTML
  if (language === 'html') {
    const tagRegex = /<\/?[a-zA-Z][\w-]*|\/?>/g;
    let m;
    while ((m = tagRegex.exec(line)) !== null) {
      for (let j = m.index; j < m.index + m[0].length; j++) {
        classes[j] = 'tok-keyword';
      }
    }
    return classes;
  }

  const wordRegex = /[a-zA-Z_][a-zA-Z0-9_]*/g;
  let m;
  while ((m = wordRegex.exec(line)) !== null) {
    if (classes[m.index] === 'tok-string' || classes[m.index] === 'tok-comment') continue;
    const word = m[0];
    if (KEYWORDS.has(word)) {
      for (let j = m.index; j < m.index + word.length; j++) classes[j] = 'tok-keyword';
    } else if (line[m.index + word.length] === '(') {
      for (let j = m.index; j < m.index + word.length; j++) classes[j] = 'tok-func';
    }
  }

  return classes;
}

function isInRange(row, col, range) {
  if (!range) return false;
  if (range.linewise) return row >= range.start.row && row <= range.end.row;
  const pos = { row, col };
  return comparePos(pos, range.start) >= 0 && comparePos(pos, range.end) <= 0;
}

function findSearchMatches(lines, query) {
  const map = new Map();
  if (!query) return map;
  for (let r = 0; r < lines.length; r++) {
    let idx = 0;
    while (idx <= lines[r].length - query.length) {
      const hit = lines[r].indexOf(query, idx);
      if (hit === -1) break;
      for (let c = hit; c < hit + query.length; c++) {
        map.set(`${r}:${c}`, true);
      }
      idx = hit + 1;
    }
  }
  return map;
}

export function renderEditor(container, {
  lang = 'es',
  state,
  level,
  checkpointIndex = 0,
  almostDone = false,
  previewRange = null,
  relativeNumbers = true,
}) {
  const lines = state.lines;
  const language = level?.language || 'txt';
  const targets = level?.goal?.type === 'checkpoints' ? level.goal.targets || [] : [];
  const searchQuery = state.mode === 'SEARCH' ? state.searchBuffer : state.lastSearch?.query || '';
  const searchHits = searchQuery ? findSearchMatches(lines, searchQuery) : new Map();

  let html = '';
  for (let r = 0; r < lines.length; r++) {
    const line = lines[r];
    const isActiveRow = r === state.cursor.row;
    const displayNum = relativeNumbers
      ? isActiveRow
        ? r + 1
        : Math.abs(r - state.cursor.row)
      : r + 1;

    const tokens = tokenizeLine(line, language);
    let cells = '';

    // Siempre renderizamos al menos 1 celda para cursor en línea vacía o fin de línea en INSERT
    const renderLen = Math.max(
      line.length + (state.mode === 'INSERT' && isActiveRow ? 1 : 0),
      1
    );

    for (let c = 0; c < renderLen; c++) {
      const rawCh = line[c] ?? ' ';
      const isCursor = isActiveRow && c === state.cursor.col;
      const cls = ['ch', tokens[c] || 'tok-plain'];

      if (previewRange && isInRange(r, c, previewRange)) {
        cls.push('in-visual');
      }
      if (searchHits.has(`${r}:${c}`)) {
        cls.push('in-search');
      }

      // Checkpoints
      let targetIdx = -1;
      for (let t = 0; t < targets.length; t++) {
        if (targets[t].row === r && targets[t].col === c) {
          targetIdx = t;
          break;
        }
      }
      if (targetIdx !== -1) {
        if (targetIdx < checkpointIndex) cls.push('target-done');
        else if (targetIdx === checkpointIndex) cls.push('target-active');
        else cls.push('target-next');
      }

      if (isCursor) {
        cls.push('cursor');
        cls.push(`cursor-${state.mode.toLowerCase()}`);
      }

      const displayChar = rawCh === ' ' ? '&nbsp;' : escapeHtml(rawCh);
      cells += `<span class="${cls.join(' ')}">${displayChar}</span>`;
    }

    html += `
      <div class="code-line ${isActiveRow ? 'is-active' : ''}">
        <span class="gutter ${isActiveRow ? 'gutter-active' : ''}">${displayNum}</span>
        <span class="line-content">${cells}</span>
      </div>
    `;
  }

  const modeLabel =
    state.mode === 'SEARCH'
      ? `${state.searchDir || '/'}${state.searchBuffer}▌`
      : `-- ${state.mode.replace('_', ' ')} --`;

  const statusExtra = almostDone
    ? `<span class="status-esc-pill">${escapeHtml(t(lang, 'statusEscPill'))}</span>`
    : state.lastEvent?.description
    ? `<span class="status-event">${escapeHtml(state.lastEvent.description)}</span>`
    : '';

  const targetHint =
    level?.goal?.type === 'checkpoints'
      ? `<span class="status-meta">${escapeHtml(t(lang, 'statusSeals', { done: Math.min(checkpointIndex, targets.length), total: targets.length }))}</span>`
      : `<span class="status-meta">${escapeHtml(level?.filename || 'sandbox.vim')}</span>`;

  const modeKey = state.mode.toLowerCase();
  const actionHint =
    level?.goal?.type === 'checkpoints'
      ? t(lang, 'editorHintSeals')
      : level?.goal?.type === 'text'
      ? t(lang, 'editorHintEdit')
      : t(lang, 'editorHintFree');
  const filename = level?.filename || 'sandbox.vim';

  container.innerHTML = `
    <div class="editor-viewport mode-border-${modeKey}">
      <div class="editor-titlebar">
        <div class="editor-title-left">
          <span class="editor-led mode-led-${modeKey}" aria-hidden="true"></span>
          <span class="editor-play-tag">▶ ${escapeHtml(t(lang, 'editorHeaderLabel'))}</span>
          <span class="editor-filename">${escapeHtml(filename)}</span>
        </div>
        <span class="editor-action-hint">${escapeHtml(actionHint)}</span>
      </div>
      <div class="editor-code" role="textbox" aria-label="Editor VimDojo">${html}</div>
      <div class="editor-statusline mode-bg-${modeKey}">
        <span class="status-mode">${escapeHtml(modeLabel)}</span>
        <span class="status-file">${targetHint}</span>
        <span class="status-center">${statusExtra}</span>
        <span class="status-pos">${state.cursor.row + 1}:${state.cursor.col + 1}</span>
      </div>
    </div>
  `;
}

/**
 * Panel paralelo/inferior de Objetivo + Diff línea a línea para niveles tipo 'text'.
 */
export function renderGoalPanel(container, { lang = 'es', level, state, almostDone = false }) {
  if (!level?.goal || level.goal.type !== 'text') {
    container.innerHTML = '';
    container.classList.add('hidden');
    return;
  }

  container.classList.remove('hidden');
  const expected = level.goal.expectedLines || [];
  const language = level.language || 'txt';

  let rows = '';
  for (let r = 0; r < expected.length; r++) {
    const expLine = expected[r];
    const curLine = state.lines[r];
    const ok = curLine === expLine;
    const tokens = tokenizeLine(expLine, language);
    let rendered = '';
    if (expLine.length === 0) {
      rendered = `<span class="tok-comment">${escapeHtml(t(lang, 'emptyLine'))}</span>`;
    } else {
      for (let c = 0; c < expLine.length; c++) {
        const ch = expLine[c] === ' ' ? '&nbsp;' : escapeHtml(expLine[c]);
        rendered += `<span class="${tokens[c]}">${ch}</span>`;
      }
    }
    rows += `
      <div class="diff-line ${ok ? 'is-ok' : 'is-diff'}">
        <span class="diff-badge">${ok ? 'OK' : '!='}</span>
        <span class="diff-gutter">${r + 1}</span>
        <span class="diff-code">${rendered}</span>
      </div>
    `;
  }

  // Avisar si sobran líneas
  if (state.lines.length > expected.length) {
    rows += `
      <div class="diff-line is-diff">
        <span class="diff-badge">++</span>
        <span class="diff-gutter">!</span>
        <span class="diff-code tok-comment">${escapeHtml(t(lang, 'extraLines', { count: state.lines.length - expected.length }))}</span>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="goal-header">
      <span class="goal-title">${escapeHtml(t(lang, 'goalHeaderTitle'))}</span>
      ${
        almostDone
          ? `<span class="goal-alert">${t(lang, 'goalHeaderAlert')}</span>`
          : `<span class="goal-sub">${escapeHtml(t(lang, 'goalHeaderSub'))}</span>`
      }
    </div>
    <div class="goal-lines">${rows}</div>
  `;
}
