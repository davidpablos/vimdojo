/**
 * Motor Vim puro e inmutable (cubre ~45 comandos esenciales del día a día).
 * Sin dependencias del DOM para poder ejecutarse en Node y navegador.
 */

import {
  clampCol,
  clampRow,
  comparePos,
  firstNonBlank,
  findSearchMatch,
  maxNormalCol,
  resolveMotion,
  resolveTextObject,
  wordUnderCursor,
} from './motions.js';

const IGNORED_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Dead',
  'AltGraph',
]);

const ARROW_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const OPERATORS = new Set(['d', 'c', 'y', '>', '<']);
const SIMPLE_MOTIONS = new Set(['h', 'j', 'k', 'l', 'w', 'W', 'b', 'B', 'e', 'E', '0', '^', '_', '$', 'G', '{', '}', '%']);
const CHAR_MOTIONS = new Set(['f', 'F', 't', 'T']);
const TEXT_OBJECT_TARGETS = new Set(['w', 'W', '"', "'", '`', '(', ')', 'b', '[', ']', '{', '}', 'B', 't']);

export function createState({ lines = [''], cursor = { row: 0, col: 0 } } = {}) {
  const safeLines = lines.length > 0 ? [...lines] : [''];
  const row = clampRow(safeLines, cursor.row ?? 0);
  const col = clampCol(safeLines[row], cursor.col ?? 0);
  return {
    lines: safeLines,
    cursor: { row, col },
    mode: 'NORMAL',
    visualAnchor: null,
    pending: '',
    searchDir: null,
    searchBuffer: '',
    lastSearch: null,
    lastFind: null,
    register: { text: '', linewise: false },
    undoStack: [],
    redoStack: [],
    lastChange: null,
    recordingChange: null,
    replayingDot: false,
    keystrokeLog: [],
    countKeystrokes: 0,
    lastEvent: { type: 'init', description: '' },
  };
}

export function cloneState(state) {
  return {
    lines: [...state.lines],
    cursor: { row: state.cursor.row, col: state.cursor.col },
    mode: state.mode,
    visualAnchor: state.visualAnchor ? { row: state.visualAnchor.row, col: state.visualAnchor.col } : null,
    pending: state.pending,
    searchDir: state.searchDir,
    searchBuffer: state.searchBuffer,
    lastSearch: state.lastSearch ? { ...state.lastSearch } : null,
    lastFind: state.lastFind ? { ...state.lastFind } : null,
    register: { ...state.register },
    undoStack: state.undoStack.map((snap) => ({
      lines: [...snap.lines],
      cursor: { ...snap.cursor },
    })),
    redoStack: state.redoStack.map((snap) => ({
      lines: [...snap.lines],
      cursor: { ...snap.cursor },
    })),
    lastChange: state.lastChange ? [...state.lastChange] : null,
    recordingChange: state.recordingChange ? [...state.recordingChange] : null,
    replayingDot: state.replayingDot,
    keystrokeLog: state.keystrokeLog.map((entry) => ({ ...entry })),
    countKeystrokes: state.countKeystrokes,
    lastEvent: { ...state.lastEvent },
  };
}

function pushUndo(state) {
  if (state.replayingDot) return;
  state.undoStack.push({
    lines: [...state.lines],
    cursor: { row: state.cursor.row, col: state.cursor.col },
  });
  if (state.undoStack.length > 100) state.undoStack.shift();
  state.redoStack = [];
}

function normalizeBuffer(state) {
  if (state.lines.length === 0) state.lines = [''];
  state.cursor.row = clampRow(state.lines, state.cursor.row);
  const allowPastEnd = state.mode === 'INSERT';
  state.cursor.col = clampCol(state.lines[state.cursor.row], state.cursor.col, allowPastEnd);
}

function logKey(state, key, mode, valid, counted = true, eventType = 'key') {
  if (state.replayingDot) return;
  state.keystrokeLog.push({ key, mode, valid, counted, eventType });
  if (counted) state.countKeystrokes++;
}

function parsePending(pending) {
  const m = pending.match(/^([1-9]\d*)?([dcy><])?([1-9]\d*)?([ia])?(.*)$/);
  if (!m) return { count: 1, hasCount: false, operator: null, modifier: null, rest: pending };
  const c1 = m[1] ? Number(m[1]) : 1;
  const operator = m[2] || null;
  const c2 = m[3] ? Number(m[3]) : 1;
  const modifier = m[4] || null;
  const rest = m[5] || '';
  const hasCount = Boolean(m[1] || m[3]);
  return { count: c1 * c2, hasCount, operator, modifier, rest };
}

function getSliceText(lines, start, endInclusive) {
  if (start.row === endInclusive.row) {
    return lines[start.row].slice(start.col, endInclusive.col + 1);
  }
  const parts = [lines[start.row].slice(start.col)];
  for (let r = start.row + 1; r < endInclusive.row; r++) {
    parts.push(lines[r]);
  }
  parts.push(lines[endInclusive.row].slice(0, endInclusive.col + 1));
  return parts.join('\n');
}

function deleteCharRange(lines, start, endInclusive) {
  const copy = [...lines];
  if (start.row === endInclusive.row) {
    const line = copy[start.row];
    copy[start.row] = line.slice(0, start.col) + line.slice(endInclusive.col + 1);
  } else {
    const prefix = copy[start.row].slice(0, start.col);
    const suffix = copy[endInclusive.row].slice(endInclusive.col + 1);
    copy.splice(start.row, endInclusive.row - start.row + 1, prefix + suffix);
  }
  if (copy.length === 0) copy.push('');
  return copy;
}

function deleteLineRange(lines, startRow, endRow) {
  const copy = [...lines];
  const s = clampRow(copy, Math.min(startRow, endRow));
  const e = clampRow(copy, Math.max(startRow, endRow));
  const deleted = copy.slice(s, e + 1);
  copy.splice(s, e - s + 1);
  if (copy.length === 0) copy.push('');
  return { lines: copy, deleted };
}

function toggleCaseChar(ch) {
  const lower = ch.toLowerCase();
  const upper = ch.toUpperCase();
  if (ch === lower && ch !== upper) return upper;
  if (ch === upper && ch !== lower) return lower;
  return ch;
}

function indentLines(lines, startRow, endRow, dir) {
  const copy = [...lines];
  const s = clampRow(copy, Math.min(startRow, endRow));
  const e = clampRow(copy, Math.max(startRow, endRow));
  const unit = '  ';
  for (let r = s; r <= e; r++) {
    if (dir === '>') {
      if (copy[r].length > 0) copy[r] = unit + copy[r];
    } else {
      if (copy[r].startsWith(unit)) copy[r] = copy[r].slice(unit.length);
      else if (copy[r].startsWith('\t')) copy[r] = copy[r].slice(1);
      else copy[r] = copy[r].replace(/^ /, '');
    }
  }
  return copy;
}

function motionToRange(lines, cur, target, inclusive, linewise) {
  if (linewise) {
    const startRow = Math.min(cur.row, target.row);
    const endRow = Math.max(cur.row, target.row);
    return {
      linewise: true,
      start: { row: startRow, col: 0 },
      end: { row: endRow, col: maxNormalCol(lines[endRow]) },
    };
  }

  let start;
  let end;
  if (comparePos(cur, target) <= 0) {
    start = { ...cur };
    end = { ...target };
    if (!inclusive) {
      if (end.col > 0) {
        end = { row: end.row, col: end.col - 1 };
      } else if (end.row > start.row) {
        end = { row: end.row - 1, col: Math.max(0, lines[end.row - 1].length - 1) };
      } else {
        return { empty: true, start, end: start, linewise: false };
      }
    }
  } else {
    start = { ...target };
    end = { ...cur };
    // Al ir hacia atrás, en Vim los operadores son exclusivos en la posición original del cursor
    if (end.col > 0) {
      end = { row: end.row, col: end.col - 1 };
    } else if (end.row > start.row) {
      end = { row: end.row - 1, col: Math.max(0, lines[end.row - 1].length - 1) };
    } else {
      return { empty: true, start, end: start, linewise: false };
    }
  }

  if (comparePos(start, end) > 0) {
    return { empty: true, start, end: start, linewise: false };
  }

  return { empty: false, linewise: false, start, end };
}

function executeOperatorOnRange(state, operator, range, recordKeys) {
  if (range.empty) {
    if (operator === 'c') {
      pushUndo(state);
      state.mode = 'INSERT';
      state.cursor = { ...range.start };
      state.recordingChange = recordKeys ? [...recordKeys] : null;
      state.lastEvent = { type: 'mode', description: 'INSERT (sin borrar)' };
    }
    state.pending = '';
    return;
  }

  if (operator === 'y') {
    if (range.linewise) {
      const yanked = state.lines.slice(range.start.row, range.end.row + 1);
      state.register = { text: yanked.join('\n'), linewise: true };
    } else {
      state.register = { text: getSliceText(state.lines, range.start, range.end), linewise: false };
    }
    state.cursor = { ...range.start };
    state.mode = 'NORMAL';
    state.visualAnchor = null;
    state.pending = '';
    state.lastEvent = { type: 'yank', description: 'Copiado al registro' };
    return;
  }

  pushUndo(state);

  if (operator === '>' || operator === '<') {
    state.lines = indentLines(state.lines, range.start.row, range.end.row, operator);
    const targetRow = clampRow(state.lines, range.start.row);
    state.cursor = { row: targetRow, col: firstNonBlank(state.lines[targetRow]) };
    state.mode = 'NORMAL';
    state.visualAnchor = null;
    state.pending = '';
    if (!state.replayingDot && recordKeys) state.lastChange = [...recordKeys];
    state.lastEvent = { type: 'edit', description: operator === '>' ? 'Indentar' : 'Desindentar' };
    return;
  }

  if (operator === 'd' || operator === 'c') {
    if (range.linewise) {
      if (operator === 'c') {
        const deleted = state.lines.slice(range.start.row, range.end.row + 1);
        state.register = { text: deleted.join('\n'), linewise: true };
        const indentMatch = state.lines[range.start.row].match(/^\s*/);
        const indent = indentMatch ? indentMatch[0] : '';
        state.lines.splice(range.start.row, range.end.row - range.start.row + 1, indent);
        state.cursor = { row: range.start.row, col: indent.length };
        state.mode = 'INSERT';
        state.visualAnchor = null;
        state.pending = '';
        state.recordingChange = recordKeys ? [...recordKeys] : null;
        state.lastEvent = { type: 'change', description: 'Cambiar línea(s)' };
        return;
      }
      const { lines, deleted } = deleteLineRange(state.lines, range.start.row, range.end.row);
      state.register = { text: deleted.join('\n'), linewise: true };
      state.lines = lines;
      const newRow = clampRow(state.lines, range.start.row);
      state.cursor = { row: newRow, col: firstNonBlank(state.lines[newRow]) };
      state.mode = 'NORMAL';
      state.visualAnchor = null;
      state.pending = '';
      if (!state.replayingDot && recordKeys) state.lastChange = [...recordKeys];
      state.lastEvent = { type: 'delete', description: 'Línea(s) borrada(s)' };
      return;
    }

    const removed = getSliceText(state.lines, range.start, range.end);
    state.register = { text: removed, linewise: false };
    state.lines = deleteCharRange(state.lines, range.start, range.end);
    state.cursor = { ...range.start };
    state.visualAnchor = null;
    state.pending = '';

    if (operator === 'c') {
      state.mode = 'INSERT';
      normalizeBuffer(state);
      state.recordingChange = recordKeys ? [...recordKeys] : null;
      state.lastEvent = { type: 'change', description: 'Cambiar texto' };
    } else {
      state.mode = 'NORMAL';
      normalizeBuffer(state);
      if (!state.replayingDot && recordKeys) state.lastChange = [...recordKeys];
      state.lastEvent = { type: 'delete', description: 'Texto borrado' };
    }
  }
}

function replayLastChange(state) {
  if (!state.lastChange || state.lastChange.length === 0) {
    state.lastEvent = { type: 'noop', description: 'Sin cambio previo que repetir' };
    return;
  }
  const savedKeys = [...state.lastChange];
  pushUndo(state);
  state.replayingDot = true;
  state.pending = '';
  for (const k of savedKeys) {
    stepKey(state, k, { strictMode: false });
  }
  state.replayingDot = false;
  state.recordingChange = null;
  state.lastChange = savedKeys;
  state.lastEvent = { type: 'repeat', description: `Repetido: ${savedKeys.join('')}` };
}

function handleInsertKey(state, key) {
  if (key === 'Escape' || key === 'Ctrl+[') {
    state.mode = 'NORMAL';
    state.cursor.col = Math.max(0, state.cursor.col - 1);
    normalizeBuffer(state);
    if (!state.replayingDot && state.recordingChange) {
      state.recordingChange.push('Escape');
      state.lastChange = state.recordingChange;
      state.recordingChange = null;
    }
    state.lastEvent = { type: 'mode', description: 'NORMAL' };
    return true;
  }

  if (!state.replayingDot && state.recordingChange) {
    state.recordingChange.push(key);
  }

  const line = state.lines[state.cursor.row];
  if (key === 'Backspace') {
    if (state.cursor.col > 0) {
      state.lines[state.cursor.row] = line.slice(0, state.cursor.col - 1) + line.slice(state.cursor.col);
      state.cursor.col--;
    } else if (state.cursor.row > 0) {
      const prevLine = state.lines[state.cursor.row - 1];
      state.lines.splice(state.cursor.row - 1, 2, prevLine + line);
      state.cursor.row--;
      state.cursor.col = prevLine.length;
    }
    state.lastEvent = { type: 'insert', description: 'Backspace' };
    return true;
  }

  if (key === 'Delete') {
    if (state.cursor.col < line.length) {
      state.lines[state.cursor.row] = line.slice(0, state.cursor.col) + line.slice(state.cursor.col + 1);
    } else if (state.cursor.row + 1 < state.lines.length) {
      state.lines.splice(state.cursor.row, 2, line + state.lines[state.cursor.row + 1]);
    }
    state.lastEvent = { type: 'insert', description: 'Delete' };
    return true;
  }

  if (key === 'Enter') {
    const before = line.slice(0, state.cursor.col);
    const after = line.slice(state.cursor.col);
    const indentMatch = before.match(/^\s*/);
    const indent = indentMatch ? indentMatch[0] : '';
    state.lines.splice(state.cursor.row, 1, before, indent + after);
    state.cursor.row++;
    state.cursor.col = indent.length;
    state.lastEvent = { type: 'insert', description: 'Nueva línea' };
    return true;
  }

  if (key === 'Tab') {
    const spaces = '  ';
    state.lines[state.cursor.row] = line.slice(0, state.cursor.col) + spaces + line.slice(state.cursor.col);
    state.cursor.col += spaces.length;
    state.lastEvent = { type: 'insert', description: 'Tab' };
    return true;
  }

  if (key.length === 1) {
    state.lines[state.cursor.row] = line.slice(0, state.cursor.col) + key + line.slice(state.cursor.col);
    state.cursor.col++;
    state.lastEvent = { type: 'insert', description: key };
    return true;
  }

  return false;
}

function handleSearchKey(state, key) {
  if (key === 'Escape' || key === 'Ctrl+[') {
    state.mode = 'NORMAL';
    state.searchBuffer = '';
    state.searchDir = null;
    state.lastEvent = { type: 'mode', description: 'Búsqueda cancelada' };
    return true;
  }
  if (key === 'Backspace') {
    if (state.searchBuffer.length === 0) {
      state.mode = 'NORMAL';
      state.searchDir = null;
      state.lastEvent = { type: 'mode', description: 'Búsqueda cancelada' };
    } else {
      state.searchBuffer = state.searchBuffer.slice(0, -1);
      state.lastEvent = { type: 'search', description: `${state.searchDir}${state.searchBuffer}` };
    }
    return true;
  }
  if (key === 'Enter') {
    const query = state.searchBuffer;
    const dir = state.searchDir || '/';
    state.mode = 'NORMAL';
    state.searchBuffer = '';
    state.searchDir = null;
    if (query) {
      state.lastSearch = { query, dir };
      const res = findSearchMatch(state.lines, state.cursor, query, dir, 1);
      if (res.found) {
        state.cursor = res.pos;
        state.lastEvent = { type: 'search', description: `Match: ${query}` };
      } else {
        state.lastEvent = { type: 'search_miss', description: `Sin resultados: ${query}` };
      }
    }
    return true;
  }
  if (key.length === 1) {
    state.searchBuffer += key;
    state.lastEvent = { type: 'search', description: `${state.searchDir}${state.searchBuffer}` };
    return true;
  }
  return false;
}

function getVisualRange(state) {
  const anchor = state.visualAnchor || state.cursor;
  const cur = state.cursor;
  if (state.mode === 'VISUAL_LINE') {
    const sRow = Math.min(anchor.row, cur.row);
    const eRow = Math.max(anchor.row, cur.row);
    return {
      empty: false,
      linewise: true,
      start: { row: sRow, col: 0 },
      end: { row: eRow, col: maxNormalCol(state.lines[eRow]) },
    };
  }
  const s = comparePos(anchor, cur) <= 0 ? anchor : cur;
  const e = comparePos(anchor, cur) <= 0 ? cur : anchor;
  return {
    empty: false,
    linewise: false,
    start: { ...s },
    end: { ...e },
  };
}

function handleVisualKey(state, key) {
  if (key === 'Escape' || key === 'Ctrl+[') {
    state.mode = 'NORMAL';
    state.visualAnchor = null;
    state.pending = '';
    normalizeBuffer(state);
    state.lastEvent = { type: 'mode', description: 'NORMAL' };
    return true;
  }

  // Cambiar entre VISUAL y VISUAL_LINE
  if (!state.pending && key === 'v' && state.mode === 'VISUAL') {
    state.mode = 'NORMAL';
    state.visualAnchor = null;
    state.lastEvent = { type: 'mode', description: 'NORMAL' };
    return true;
  }
  if (!state.pending && key === 'V' && state.mode === 'VISUAL_LINE') {
    state.mode = 'NORMAL';
    state.visualAnchor = null;
    state.lastEvent = { type: 'mode', description: 'NORMAL' };
    return true;
  }
  if (!state.pending && (key === 'v' || key === 'V')) {
    state.mode = key === 'V' ? 'VISUAL_LINE' : 'VISUAL';
    state.lastEvent = { type: 'mode', description: state.mode };
    return true;
  }

  // Operadores en VISUAL
  if (!state.pending && ['d', 'x', 'c', 's', 'y', '>', '<', '~', 'p'].includes(key)) {
    const range = getVisualRange(state);
    if (key === 'x') {
      executeOperatorOnRange(state, 'd', range, null);
      return true;
    }
    if (key === 's') {
      executeOperatorOnRange(state, 'c', range, null);
      return true;
    }
    if (key === '~') {
      pushUndo(state);
      for (let r = range.start.row; r <= range.end.row; r++) {
        const line = state.lines[r];
        const cStart = r === range.start.row ? range.start.col : 0;
        const cEnd = r === range.end.row ? range.end.col : line.length - 1;
        let out = line.slice(0, cStart);
        for (let c = cStart; c <= cEnd && c < line.length; c++) {
          out += toggleCaseChar(line[c]);
        }
        out += line.slice(Math.min(line.length, cEnd + 1));
        state.lines[r] = out;
      }
      state.cursor = { ...range.start };
      state.mode = 'NORMAL';
      state.visualAnchor = null;
      state.lastEvent = { type: 'edit', description: 'Invertir mayúsculas/minúsculas' };
      return true;
    }
    if (key === 'p') {
      pushUndo(state);
      const oldReg = { ...state.register };
      const removed = range.linewise
        ? state.lines.slice(range.start.row, range.end.row + 1).join('\n')
        : getSliceText(state.lines, range.start, range.end);
      state.register = { text: removed, linewise: range.linewise };
      if (range.linewise) {
        const insertLines = oldReg.text.split('\n');
        state.lines.splice(range.start.row, range.end.row - range.start.row + 1, ...insertLines);
        state.cursor = { row: range.start.row, col: firstNonBlank(state.lines[range.start.row]) };
      } else {
        const linesAfter = deleteCharRange(state.lines, range.start, range.end);
        const line = linesAfter[range.start.row];
        const insertText = oldReg.text.replace(/\n/g, ' ');
        linesAfter[range.start.row] =
          line.slice(0, range.start.col) + insertText + line.slice(range.start.col);
        state.lines = linesAfter;
        state.cursor = {
          row: range.start.row,
          col: range.start.col + Math.max(0, insertText.length - 1),
        };
      }
      state.mode = 'NORMAL';
      state.visualAnchor = null;
      normalizeBuffer(state);
      state.lastEvent = { type: 'paste', description: 'Pegado sobre selección' };
      return true;
    }
    executeOperatorOnRange(state, key, range, null);
    return true;
  }

  // Conteos
  if (/^[1-9]$/.test(key) || (key === '0' && /[1-9]\d*$/.test(state.pending))) {
    state.pending += key;
    state.lastEvent = { type: 'pending', description: state.pending };
    return true;
  }

  // Text objects en VISUAL: vi", va{, viw
  if ((key === 'i' || key === 'a') && !/[ia]$/.test(state.pending)) {
    state.pending += key;
    state.lastEvent = { type: 'pending', description: state.pending };
    return true;
  }

  if (/[ia]$/.test(state.pending)) {
    const mod = state.pending.slice(-1);
    state.pending = '';
    if (TEXT_OBJECT_TARGETS.has(key)) {
      const obj = resolveTextObject(state.lines, state.cursor, mod, key);
      if (obj.found && !obj.empty) {
        state.visualAnchor = { ...obj.start };
        state.cursor = { ...obj.end };
        state.lastEvent = { type: 'select', description: `Seleccionado ${mod}${key}` };
      } else {
        state.lastEvent = { type: 'noop', description: `Objeto ${mod}${key} no encontrado` };
      }
      return true;
    }
    return false;
  }

  // Movimientos con pendiente f/F/t/T/g
  if (state.pending.endsWith('g')) {
    const parsed = parsePending(state.pending.slice(0, -1));
    state.pending = '';
    if (key === 'g') {
      const res = resolveMotion(state.lines, state.cursor, 'gg', parsed.count, {
        hasCount: parsed.hasCount,
      });
      state.cursor = res.target;
      state.lastEvent = { type: 'motion', description: 'gg' };
      return true;
    }
    return false;
  }

  const lastPending = state.pending.slice(-1);
  if (CHAR_MOTIONS.has(lastPending) && key.length === 1) {
    const parsed = parsePending(state.pending.slice(0, -1));
    state.pending = '';
    const res = resolveMotion(state.lines, state.cursor, lastPending, parsed.count, { char: key });
    state.lastFind = { type: lastPending, char: key };
    if (res.found) {
      state.cursor = res.target;
      state.lastEvent = { type: 'motion', description: `${lastPending}${key}` };
    }
    return true;
  }

  if (key === 'g') {
    state.pending += 'g';
    state.lastEvent = { type: 'pending', description: state.pending };
    return true;
  }

  if (CHAR_MOTIONS.has(key)) {
    state.pending += key;
    state.lastEvent = { type: 'pending', description: state.pending };
    return true;
  }

  if (SIMPLE_MOTIONS.has(key)) {
    const parsed = parsePending(state.pending);
    state.pending = '';
    const res = resolveMotion(state.lines, state.cursor, key, parsed.count, {
      hasCount: parsed.hasCount,
    });
    if (res.found) {
      state.cursor = res.target;
      state.lastEvent = { type: 'motion', description: key };
    }
    return true;
  }

  if ((key === ';' || key === ',') && state.lastFind) {
    const parsed = parsePending(state.pending);
    state.pending = '';
    const invert = { f: 'F', F: 'f', t: 'T', T: 't' };
    const type = key === ';' ? state.lastFind.type : invert[state.lastFind.type];
    const res = resolveMotion(state.lines, state.cursor, type, parsed.count, {
      char: state.lastFind.char,
    });
    if (res.found) {
      state.cursor = res.target;
      state.lastEvent = { type: 'motion', description: `${type}${state.lastFind.char}` };
    }
    return true;
  }

  state.pending = '';
  return false;
}

function handleNormalKey(state, key) {
  if (key === 'Escape' || key === 'Ctrl+[') {
    state.pending = '';
    state.lastEvent = { type: 'mode', description: 'NORMAL' };
    return true;
  }

  const pending = state.pending;

  // 1. Pendiente de `r` (reemplazar un carácter)
  if (pending.endsWith('r') && !/[ia]$/.test(pending)) {
    const beforeR = pending.slice(0, -1);
    if (/^[1-9]*\d*$/.test(beforeR) && key.length === 1) {
      const count = beforeR ? Number(beforeR) : 1;
      const line = state.lines[state.cursor.row];
      if (state.cursor.col + count <= line.length) {
        pushUndo(state);
        state.lines[state.cursor.row] =
          line.slice(0, state.cursor.col) +
          key.repeat(count) +
          line.slice(state.cursor.col + count);
        state.cursor.col += count - 1;
        if (!state.replayingDot) state.lastChange = [...pending.split(''), key];
        state.lastEvent = { type: 'edit', description: `Reemplazado por '${key}'` };
      }
      state.pending = '';
      return true;
    }
  }

  // 2. Pendiente de `f/F/t/T`
  const lastCh = pending.slice(-1);
  if (CHAR_MOTIONS.has(lastCh) && key.length === 1) {
    const prefix = pending.slice(0, -1);
    const parsed = parsePending(prefix);
    state.lastFind = { type: lastCh, char: key };
    const res = resolveMotion(state.lines, state.cursor, lastCh, parsed.count, {
      char: key,
      forOperator: Boolean(parsed.operator),
      operator: parsed.operator,
    });
    state.pending = '';
    if (!res.found) {
      state.lastEvent = { type: 'noop', description: `'${key}' no encontrado` };
      return true;
    }
    if (parsed.operator) {
      const range = motionToRange(state.lines, state.cursor, res.target, res.inclusive, false);
      const recordKeys = [...pending.split(''), key];
      executeOperatorOnRange(state, parsed.operator, range, recordKeys);
    } else {
      state.cursor = res.target;
      state.lastEvent = { type: 'motion', description: `${lastCh}${key}` };
    }
    return true;
  }

  // 3. Pendiente de `g` (para `gg`)
  if (pending.endsWith('g')) {
    const prefix = pending.slice(0, -1);
    const parsed = parsePending(prefix);
    state.pending = '';
    if (key === 'g') {
      const res = resolveMotion(state.lines, state.cursor, 'gg', parsed.count, {
        hasCount: parsed.hasCount,
        forOperator: Boolean(parsed.operator),
      });
      if (parsed.operator) {
        const range = motionToRange(state.lines, state.cursor, res.target, true, true);
        executeOperatorOnRange(state, parsed.operator, range, [...pending.split(''), 'g']);
      } else {
        state.cursor = res.target;
        state.lastEvent = { type: 'motion', description: 'gg' };
      }
      return true;
    }
    state.lastEvent = { type: 'noop', description: 'Secuencia cancelada' };
    return false;
  }

  // 4. Pendiente de modificador de text object (`i` o `a` tras un operador)
  const parsed = parsePending(pending);
  if (parsed.operator && parsed.modifier) {
    state.pending = '';
    if (TEXT_OBJECT_TARGETS.has(key)) {
      const obj = resolveTextObject(state.lines, state.cursor, parsed.modifier, key);
      if (!obj.found) {
        state.lastEvent = { type: 'noop', description: `Objeto ${parsed.modifier}${key} no encontrado` };
        return true;
      }
      const recordKeys = [...pending.split(''), key];
      if (obj.empty) {
        if (parsed.operator === 'c') {
          pushUndo(state);
          state.mode = 'INSERT';
          state.cursor = { ...obj.start };
          state.recordingChange = recordKeys;
          state.lastEvent = { type: 'change', description: `Cambiar dentro de ${key}` };
        }
        return true;
      }
      executeOperatorOnRange(
        state,
        parsed.operator,
        { empty: false, linewise: false, start: obj.start, end: obj.end },
        recordKeys
      );
      return true;
    }
    state.lastEvent = { type: 'noop', description: `Objeto desconocido: ${key}` };
    return false;
  }

  // 5. Dígitos de conteo (OJO: '0' solo es dígito si ya hay conteo previo)
  if (/^[1-9]$/.test(key) || (key === '0' && /[1-9]\d*$/.test(pending))) {
    state.pending += key;
    state.lastEvent = { type: 'pending', description: state.pending };
    return true;
  }

  // 6. Con operador pendiente
  if (parsed.operator) {
    // Operador doblado: dd, cc, yy, >>, <<
    if (key === parsed.operator) {
      const startRow = state.cursor.row;
      const endRow = clampRow(state.lines, startRow + parsed.count - 1);
      const recordKeys = [...pending.split(''), key];
      state.pending = '';
      executeOperatorOnRange(
        state,
        parsed.operator,
        {
          empty: false,
          linewise: true,
          start: { row: startRow, col: 0 },
          end: { row: endRow, col: maxNormalCol(state.lines[endRow]) },
        },
        recordKeys
      );
      return true;
    }

    // Modificador de text object: di, ci, yi, da, ca, ya
    if (key === 'i' || key === 'a') {
      state.pending += key;
      state.lastEvent = { type: 'pending', description: state.pending };
      return true;
    }

    // Iniciar f/F/t/T o g tras operador
    if (CHAR_MOTIONS.has(key) || key === 'g') {
      state.pending += key;
      state.lastEvent = { type: 'pending', description: state.pending };
      return true;
    }

    // Repetir búsqueda f/F/t/T tras operador (; o ,)
    if ((key === ';' || key === ',') && state.lastFind) {
      const invert = { f: 'F', F: 'f', t: 'T', T: 't' };
      const type = key === ';' ? state.lastFind.type : invert[state.lastFind.type];
      const res = resolveMotion(state.lines, state.cursor, type, parsed.count, {
        char: state.lastFind.char,
        forOperator: true,
      });
      const recordKeys = [...pending.split(''), key];
      state.pending = '';
      if (res.found) {
        const range = motionToRange(state.lines, state.cursor, res.target, res.inclusive, false);
        executeOperatorOnRange(state, parsed.operator, range, recordKeys);
      }
      return true;
    }

    // Movimiento simple tras operador
    if (SIMPLE_MOTIONS.has(key)) {
      const res = resolveMotion(state.lines, state.cursor, key, parsed.count, {
        hasCount: parsed.hasCount,
        forOperator: true,
        operator: parsed.operator,
      });
      const recordKeys = [...pending.split(''), key];
      state.pending = '';
      if (res.found) {
        const range = motionToRange(state.lines, state.cursor, res.target, res.inclusive, res.linewise);
        executeOperatorOnRange(state, parsed.operator, range, recordKeys);
      }
      return true;
    }

    state.pending = '';
    state.lastEvent = { type: 'noop', description: 'Operación cancelada' };
    return false;
  }

  // 7. Sin operador pendiente: iniciar operador, f/F/t/T, g, r
  if (OPERATORS.has(key)) {
    state.pending += key;
    state.lastEvent = { type: 'pending', description: state.pending };
    return true;
  }

  if (CHAR_MOTIONS.has(key) || key === 'g' || key === 'r') {
    state.pending += key;
    state.lastEvent = { type: 'pending', description: state.pending };
    return true;
  }

  const count = parsed.count;
  const hasCount = parsed.hasCount;
  state.pending = '';

  // Movimientos simples
  if (SIMPLE_MOTIONS.has(key)) {
    const res = resolveMotion(state.lines, state.cursor, key, count, { hasCount });
    if (res.found) {
      state.cursor = res.target;
      state.lastEvent = { type: 'motion', description: hasCount ? `${count}${key}` : key };
    } else {
      state.lastEvent = { type: 'noop', description: `Sin destino para ${key}` };
    }
    return true;
  }

  // Repetir find ; / ,
  if ((key === ';' || key === ',') && state.lastFind) {
    const invert = { f: 'F', F: 'f', t: 'T', T: 't' };
    const type = key === ';' ? state.lastFind.type : invert[state.lastFind.type];
    const res = resolveMotion(state.lines, state.cursor, type, count, { char: state.lastFind.char });
    if (res.found) {
      state.cursor = res.target;
      state.lastEvent = { type: 'motion', description: `${key} → ${type}${state.lastFind.char}` };
    }
    return true;
  }

  // Entrar en modo INSERT
  if (key === 'i') {
    pushUndo(state);
    state.mode = 'INSERT';
    state.recordingChange = ['i'];
    state.lastEvent = { type: 'mode', description: 'INSERT' };
    return true;
  }
  if (key === 'a') {
    pushUndo(state);
    const line = state.lines[state.cursor.row];
    state.mode = 'INSERT';
    if (line.length > 0) state.cursor.col = Math.min(line.length, state.cursor.col + 1);
    state.recordingChange = ['a'];
    state.lastEvent = { type: 'mode', description: 'INSERT (después)' };
    return true;
  }
  if (key === 'I') {
    pushUndo(state);
    state.mode = 'INSERT';
    state.cursor.col = firstNonBlank(state.lines[state.cursor.row]);
    state.recordingChange = ['I'];
    state.lastEvent = { type: 'mode', description: 'INSERT (inicio línea)' };
    return true;
  }
  if (key === 'A') {
    pushUndo(state);
    state.mode = 'INSERT';
    state.cursor.col = state.lines[state.cursor.row].length;
    state.recordingChange = ['A'];
    state.lastEvent = { type: 'mode', description: 'INSERT (fin línea)' };
    return true;
  }
  if (key === 'o') {
    pushUndo(state);
    const indentMatch = state.lines[state.cursor.row].match(/^\s*/);
    const indent = indentMatch ? indentMatch[0] : '';
    state.lines.splice(state.cursor.row + 1, 0, indent);
    state.cursor.row++;
    state.cursor.col = indent.length;
    state.mode = 'INSERT';
    state.recordingChange = ['o'];
    state.lastEvent = { type: 'mode', description: 'INSERT (nueva línea abajo)' };
    return true;
  }
  if (key === 'O') {
    pushUndo(state);
    const indentMatch = state.lines[state.cursor.row].match(/^\s*/);
    const indent = indentMatch ? indentMatch[0] : '';
    state.lines.splice(state.cursor.row, 0, indent);
    state.cursor.col = indent.length;
    state.mode = 'INSERT';
    state.recordingChange = ['O'];
    state.lastEvent = { type: 'mode', description: 'INSERT (nueva línea arriba)' };
    return true;
  }

  // Atajos de edición en NORMAL
  if (key === 'x') {
    const line = state.lines[state.cursor.row];
    if (line.length === 0) return true;
    pushUndo(state);
    const endCol = Math.min(line.length - 1, state.cursor.col + count - 1);
    const removed = line.slice(state.cursor.col, endCol + 1);
    state.register = { text: removed, linewise: false };
    state.lines[state.cursor.row] = line.slice(0, state.cursor.col) + line.slice(endCol + 1);
    normalizeBuffer(state);
    if (!state.replayingDot) state.lastChange = hasCount ? [...String(count).split(''), 'x'] : ['x'];
    state.lastEvent = { type: 'delete', description: `Borrado '${removed}'` };
    return true;
  }
  if (key === 'X') {
    const line = state.lines[state.cursor.row];
    if (state.cursor.col === 0 || line.length === 0) return true;
    pushUndo(state);
    const startCol = Math.max(0, state.cursor.col - count);
    const removed = line.slice(startCol, state.cursor.col);
    state.register = { text: removed, linewise: false };
    state.lines[state.cursor.row] = line.slice(0, startCol) + line.slice(state.cursor.col);
    state.cursor.col = startCol;
    if (!state.replayingDot) state.lastChange = hasCount ? [...String(count).split(''), 'X'] : ['X'];
    state.lastEvent = { type: 'delete', description: `Borrado '${removed}'` };
    return true;
  }
  if (key === 's') {
    const line = state.lines[state.cursor.row];
    pushUndo(state);
    if (line.length > 0) {
      const endCol = Math.min(line.length - 1, state.cursor.col + count - 1);
      state.register = { text: line.slice(state.cursor.col, endCol + 1), linewise: false };
      state.lines[state.cursor.row] = line.slice(0, state.cursor.col) + line.slice(endCol + 1);
    }
    state.mode = 'INSERT';
    state.recordingChange = hasCount ? [...String(count).split(''), 's'] : ['s'];
    state.lastEvent = { type: 'change', description: 'Sustituir carácter' };
    return true;
  }
  if (key === 'S') {
    executeOperatorOnRange(
      state,
      'c',
      {
        empty: false,
        linewise: true,
        start: { row: state.cursor.row, col: 0 },
        end: {
          row: clampRow(state.lines, state.cursor.row + count - 1),
          col: maxNormalCol(state.lines[clampRow(state.lines, state.cursor.row + count - 1)]),
        },
      },
      hasCount ? [...String(count).split(''), 'S'] : ['S']
    );
    return true;
  }
  if (key === 'D') {
    const line = state.lines[state.cursor.row];
    if (line.length === 0) return true;
    executeOperatorOnRange(
      state,
      'd',
      {
        empty: false,
        linewise: false,
        start: { ...state.cursor },
        end: { row: state.cursor.row, col: line.length - 1 },
      },
      ['D']
    );
    return true;
  }
  if (key === 'C') {
    const line = state.lines[state.cursor.row];
    executeOperatorOnRange(
      state,
      'c',
      {
        empty: line.length === 0,
        linewise: false,
        start: { ...state.cursor },
        end: { row: state.cursor.row, col: Math.max(0, line.length - 1) },
      },
      ['C']
    );
    return true;
  }
  if (key === 'Y') {
    const endRow = clampRow(state.lines, state.cursor.row + count - 1);
    executeOperatorOnRange(
      state,
      'y',
      {
        empty: false,
        linewise: true,
        start: { row: state.cursor.row, col: 0 },
        end: { row: endRow, col: maxNormalCol(state.lines[endRow]) },
      },
      null
    );
    return true;
  }
  if (key === 'J') {
    if (state.cursor.row + 1 >= state.lines.length) return true;
    pushUndo(state);
    const joins = Math.max(1, hasCount ? count - 1 : 1);
    for (let i = 0; i < joins && state.cursor.row + 1 < state.lines.length; i++) {
      const cur = state.lines[state.cursor.row];
      const next = state.lines[state.cursor.row + 1].trimStart();
      const needsSpace = cur.length > 0 && !cur.endsWith(' ') && next.length > 0;
      const newCol = cur.length;
      state.lines.splice(state.cursor.row, 2, cur + (needsSpace ? ' ' : '') + next);
      state.cursor.col = needsSpace ? newCol : Math.max(0, newCol - 1);
    }
    normalizeBuffer(state);
    if (!state.replayingDot) state.lastChange = hasCount ? [...String(count).split(''), 'J'] : ['J'];
    state.lastEvent = { type: 'edit', description: 'Unir líneas' };
    return true;
  }
  if (key === '~') {
    const line = state.lines[state.cursor.row];
    if (line.length === 0) return true;
    pushUndo(state);
    const endCol = Math.min(line.length - 1, state.cursor.col + count - 1);
    let out = line.slice(0, state.cursor.col);
    for (let c = state.cursor.col; c <= endCol; c++) {
      out += toggleCaseChar(line[c]);
    }
    out += line.slice(endCol + 1);
    state.lines[state.cursor.row] = out;
    state.cursor.col = clampCol(out, endCol + 1);
    if (!state.replayingDot) state.lastChange = hasCount ? [...String(count).split(''), '~'] : ['~'];
    state.lastEvent = { type: 'edit', description: 'Cambiar mayús/minús' };
    return true;
  }

  // Pegar p / P
  if (key === 'p' || key === 'P') {
    if (!state.register.text && !state.register.linewise) return true;
    pushUndo(state);
    if (state.register.linewise) {
      const regLines = state.register.text.split('\n');
      const insertAt = key === 'p' ? state.cursor.row + 1 : state.cursor.row;
      state.lines.splice(insertAt, 0, ...regLines);
      state.cursor = { row: insertAt, col: firstNonBlank(state.lines[insertAt]) };
    } else {
      const line = state.lines[state.cursor.row];
      const insertAt = key === 'p' ? Math.min(line.length, state.cursor.col + (line.length > 0 ? 1 : 0)) : state.cursor.col;
      const inserted = state.register.text.repeat(count);
      state.lines[state.cursor.row] = line.slice(0, insertAt) + inserted + line.slice(insertAt);
      state.cursor.col = clampCol(state.lines[state.cursor.row], insertAt + Math.max(0, inserted.length - 1));
    }
    if (!state.replayingDot) state.lastChange = hasCount ? [...String(count).split(''), key] : [key];
    state.lastEvent = { type: 'paste', description: key === 'p' ? 'Pegado después' : 'Pegado antes' };
    return true;
  }

  // Undo / Redo
  if (key === 'u') {
    if (state.undoStack.length === 0) {
      state.lastEvent = { type: 'noop', description: 'Nada que deshacer' };
      return true;
    }
    state.redoStack.push({
      lines: [...state.lines],
      cursor: { ...state.cursor },
    });
    const prev = state.undoStack.pop();
    state.lines = [...prev.lines];
    state.cursor = { ...prev.cursor };
    normalizeBuffer(state);
    state.lastEvent = { type: 'undo', description: 'Deshacer' };
    return true;
  }
  if (key === 'Ctrl+r') {
    if (state.redoStack.length === 0) {
      state.lastEvent = { type: 'noop', description: 'Nada que rehacer' };
      return true;
    }
    state.undoStack.push({
      lines: [...state.lines],
      cursor: { ...state.cursor },
    });
    const next = state.redoStack.pop();
    state.lines = [...next.lines];
    state.cursor = { ...next.cursor };
    normalizeBuffer(state);
    state.lastEvent = { type: 'redo', description: 'Rehacer' };
    return true;
  }

  // Dot repeat
  if (key === '.') {
    replayLastChange(state);
    return true;
  }

  // Modos Visuales
  if (key === 'v') {
    state.mode = 'VISUAL';
    state.visualAnchor = { ...state.cursor };
    state.lastEvent = { type: 'mode', description: 'VISUAL' };
    return true;
  }
  if (key === 'V') {
    state.mode = 'VISUAL_LINE';
    state.visualAnchor = { ...state.cursor };
    state.lastEvent = { type: 'mode', description: 'VISUAL LINE' };
    return true;
  }

  // Búsqueda
  if (key === '/' || key === '?') {
    state.mode = 'SEARCH';
    state.searchDir = key;
    state.searchBuffer = '';
    state.lastEvent = { type: 'search', description: key };
    return true;
  }
  if ((key === 'n' || key === 'N') && state.lastSearch) {
    const dir =
      key === 'n' ? state.lastSearch.dir : state.lastSearch.dir === '/' ? '?' : '/';
    const res = findSearchMatch(state.lines, state.cursor, state.lastSearch.query, dir, count);
    if (res.found) {
      state.cursor = res.pos;
      state.lastEvent = { type: 'search', description: `${key}: ${state.lastSearch.query}` };
    }
    return true;
  }
  if (key === '*' || key === '#') {
    const word = wordUnderCursor(state.lines, state.cursor);
    if (!word) return true;
    const dir = key === '*' ? '/' : '?';
    state.lastSearch = { query: word, dir };
    const res = findSearchMatch(state.lines, state.cursor, word, dir, count);
    if (res.found) {
      state.cursor = res.pos;
      state.lastEvent = { type: 'search', description: `${key} "${word}"` };
    }
    return true;
  }

  state.lastEvent = { type: 'noop', description: `Tecla no soportada: ${key}` };
  return false;
}

function stepKey(state, key, options = {}) {
  const strictMode = options.strictMode ?? true;

  if (IGNORED_KEYS.has(key)) {
    return;
  }

  // Bloqueo de flechas en modo estricto
  if (ARROW_KEYS.has(key)) {
    if (strictMode && state.mode !== 'INSERT') {
      logKey(state, key, state.mode, false, false, 'arrow_blocked');
      state.lastEvent = {
        type: 'arrow_blocked',
        description: 'Flechas bloqueadas: usa h, j, k, l',
        coachSignal: 'arrow_blocked',
      };
      return;
    }
    if (state.mode === 'INSERT') {
      const map = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
      const [dr, dc] = map[key];
      state.cursor.row = clampRow(state.lines, state.cursor.row + dr);
      state.cursor.col = clampCol(state.lines[state.cursor.row], state.cursor.col + dc, true);
      logKey(state, key, state.mode, true, true, 'arrow_move');
      return;
    }
    const arrowMap = { ArrowLeft: 'h', ArrowRight: 'l', ArrowUp: 'k', ArrowDown: 'j' };
    handleNormalKey(state, arrowMap[key]);
    logKey(state, key, state.mode, true, true, 'arrow_move');
    return;
  }

  const modeBefore = state.mode;
  let valid = false;

  if (state.mode === 'INSERT') {
    valid = handleInsertKey(state, key);
  } else if (state.mode === 'SEARCH') {
    valid = handleSearchKey(state, key);
  } else if (state.mode === 'VISUAL' || state.mode === 'VISUAL_LINE') {
    valid = handleVisualKey(state, key);
  } else {
    valid = handleNormalKey(state, key);
  }

  normalizeBuffer(state);
  logKey(state, key, modeBefore, valid, true, state.lastEvent.type);
}

/**
 * Aplica una sola tecla y devuelve el nuevo estado (inmutable).
 */
export function applyKey(state, key, options = {}) {
  const next = cloneState(state);
  stepKey(next, key, options);
  return next;
}

/**
 * Aplica una secuencia de teclas (array o string).
 */
export function applySequence(state, keys, options = {}) {
  const next = cloneState(state);
  const list = Array.isArray(keys) ? keys : Array.from(keys);
  for (const k of list) {
    stepKey(next, k, options);
  }
  return next;
}
