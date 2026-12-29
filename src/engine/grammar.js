/**
 * Analizador de la gramática de Vim en tiempo real (ES/EN):
 * [CONTEO] + [OPERADOR] + [MODIFICADOR] + [MOVIMIENTO / OBJETO]
 */

import { comparePos, maxNormalCol } from './motions.js';

const LABELS = {
  es: {
    op: { d: 'Borrar', c: 'Cambiar', y: 'Copiar', '>': 'Indentar', '<': 'Desindentar' },
    mod: { i: 'dentro de', a: 'alrededor de' },
    char: {
      f: 'hasta incluir',
      F: 'atrás hasta incluir',
      t: 'antes de',
      T: 'atrás antes de',
    },
    write: 'Escribir',
    exit: 'Salir',
    searchFwd: 'Buscar adelante',
    searchBack: 'Buscar atrás',
    text: 'texto',
    confirm: 'Confirmar',
    selLine: 'Sel. líneas',
    selChar: 'Selección',
    pending: 'pendiente',
    hitG: 'pulsa g',
    replace: 'reemplazar',
    newChar: 'nuevo char',
    insertExp: 'Escribe texto normalmente. Pulsa Esc para volver a NORMAL.',
    insertExplain: 'Modo INSERT activo → cada tecla se escribe en el código.',
    searchExp: 'Escribe la palabra a buscar y pulsa Enter (Esc cancela).',
    visualExp: 'Amplía la selección (w, $, j, i") o aplica un operador (d, c, y, >, <).',
    visualExplain: (label) => `${label} activa → elige movimiento u operador para actuar sobre ella.`,
    idleExp: 'Listo: pulsa un movimiento, operador (d, c, y) o conteo (2-9).',
    idleExplain: 'Gramática: [conteo] + [operador] + [i/a] + [movimiento u objeto].',
    replaceLabel: 'Reemplazar',
    replaceExp: 'Pulsa el carácter que sustituirá al actual.',
    replaceExplain: (c) => `${c ? c + '× ' : ''}Reemplazar carácter → [¿qué letra?]`,
    charExp: (dir) => `Pulsa el carácter objetivo para saltar ${dir} él.`,
    charExplain: (opPrefix, c, dir) => `${opPrefix}${c ? c + '× ' : ''}Saltar ${dir} → [¿carácter?]`,
    gExp: 'Pulsa "g" otra vez para completar gg (inicio del archivo o línea N).',
    gExplain: (opPrefix) => `${opPrefix}Ir al inicio del archivo (gg).`,
    objExp: 'Elige un objeto: w (palabra), ", \', (, [, {, t (tag HTML).',
    objExplain: (op, mod) => `${op} → ${mod} → [¿comillas, paréntesis, palabra?]`,
    opExp: (dbl) => `Elige un movimiento (w, $, f…), un objeto (i", a() o repite ${dbl}.`,
    opExplain: (c, op) => `${c ? c + '× ' : ''}${op} → [¿hasta dónde?]`,
    countExp: (c) => `Elige qué repetir ${c} veces (j, k, w, dd, x…).`,
    countExplain: (c) => `Repetir ${c} veces → [¿qué comando?]`,
  },
  en: {
    op: { d: 'Delete', c: 'Change', y: 'Yank', '>': 'Indent', '<': 'Dedent' },
    mod: { i: 'inside', a: 'around' },
    char: {
      f: 'onto',
      F: 'back onto',
      t: 'before',
      T: 'back before',
    },
    write: 'Write',
    exit: 'Exit',
    searchFwd: 'Search fwd',
    searchBack: 'Search back',
    text: 'query',
    confirm: 'Confirm',
    selLine: 'Line sel.',
    selChar: 'Selection',
    pending: 'pending',
    hitG: 'press g',
    replace: 'replace',
    newChar: 'new char',
    insertExp: 'Type normally. Press Esc to return to NORMAL mode.',
    insertExplain: 'INSERT mode active → every key types directly into the buffer.',
    searchExp: 'Type the search query and press Enter (Esc cancels).',
    visualExp: 'Expand the selection (w, $, j, i") or apply an operator (d, c, y, >, <).',
    visualExplain: (label) => `${label} active → pick a motion or operator to act on it.`,
    idleExp: 'Ready: press a motion, operator (d, c, y), or count (2-9).',
    idleExplain: 'Grammar: [count] + [operator] + [i/a] + [motion or text object].',
    replaceLabel: 'Replace',
    replaceExp: 'Press the character that will replace the one under the cursor.',
    replaceExplain: (c) => `${c ? c + '× ' : ''}Replace character → [which char?]`,
    charExp: (dir) => `Press the target character to jump ${dir} it.`,
    charExplain: (opPrefix, c, dir) => `${opPrefix}${c ? c + '× ' : ''}Jump ${dir} → [which char?]`,
    gExp: 'Press "g" again to complete gg (top of file or line N).',
    gExplain: (opPrefix) => `${opPrefix}Jump to top of file (gg).`,
    objExp: 'Pick an object: w (word), ", \', (, [, {, t (HTML tag).',
    objExplain: (op, mod) => `${op} → ${mod} → [quotes, parens, word?]`,
    opExp: (dbl) => `Pick a motion (w, $, f…), an object (i", a(), or double it: ${dbl}.`,
    opExplain: (c, op) => `${c ? c + '× ' : ''}${op} → [how far?]`,
    countExp: (c) => `Pick what to repeat ${c} times (j, k, w, dd, x…).`,
    countExplain: (c) => `Repeat ${c} times → [which command?]`,
  },
};

function parsePendingBuffer(pending) {
  const m = pending.match(/^([1-9]\d*)?([dcy><])?([1-9]\d*)?([ia])?(.*)$/);
  if (!m) return { count: null, operator: null, modifier: null, motion: pending || null };
  const count = m[1] || m[3] || null;
  const operator = m[2] || null;
  const modifier = m[4] || null;
  const motion = m[5] || null;
  return { count, operator, modifier, motion };
}

function getVisualPreviewRange(state) {
  if (state.mode !== 'VISUAL' && state.mode !== 'VISUAL_LINE') return null;
  const anchor = state.visualAnchor || state.cursor;
  const cur = state.cursor;
  if (state.mode === 'VISUAL_LINE') {
    const sRow = Math.min(anchor.row, cur.row);
    const eRow = Math.max(anchor.row, cur.row);
    return {
      start: { row: sRow, col: 0 },
      end: { row: eRow, col: maxNormalCol(state.lines[eRow] ?? '') },
      linewise: true,
    };
  }
  const s = comparePos(anchor, cur) <= 0 ? anchor : cur;
  const e = comparePos(anchor, cur) <= 0 ? cur : anchor;
  return { start: { ...s }, end: { ...e }, linewise: false };
}

/**
 * Devuelve las ranuras de gramática, explicación en ES/EN, rango de previsualización
 * y sugerencias contextuales.
 */
export function parseGrammar(state, lang = 'es') {
  const L = LABELS[lang] || LABELS.es;
  const mode = state.mode || 'NORMAL';
  const pending = state.pending || '';
  const previewRange = getVisualPreviewRange(state);

  if (mode === 'INSERT') {
    return {
      slots: {
        count: null,
        operator: { key: 'INS', label: L.write },
        modifier: null,
        motion: { key: 'Esc', label: L.exit },
      },
      expecting: L.insertExp,
      explanation: L.insertExplain,
      previewRange: null,
      quickSuggestions: ['Esc'],
    };
  }

  if (mode === 'SEARCH') {
    const dirLabel = state.searchDir === '?' ? L.searchBack : L.searchFwd;
    return {
      slots: {
        count: null,
        operator: { key: state.searchDir || '/', label: dirLabel },
        modifier: null,
        motion: state.searchBuffer
          ? { key: state.searchBuffer, label: L.text }
          : { key: '↵', label: L.confirm },
      },
      expecting: L.searchExp,
      explanation: `${dirLabel}: "${state.searchBuffer || '…'}"`,
      previewRange: null,
      quickSuggestions: ['Enter', 'Esc'],
    };
  }

  if (mode === 'VISUAL' || mode === 'VISUAL_LINE') {
    const parsed = parsePendingBuffer(pending);
    const label = mode === 'VISUAL_LINE' ? L.selLine : L.selChar;
    return {
      slots: {
        count: parsed.count ? { key: parsed.count, label: `${parsed.count}×` } : null,
        operator: { key: mode === 'VISUAL_LINE' ? 'V' : 'v', label },
        modifier: parsed.modifier ? { key: parsed.modifier, label: L.mod[parsed.modifier] } : null,
        motion: parsed.motion ? { key: parsed.motion, label: L.pending } : null,
      },
      expecting: L.visualExp,
      explanation: L.visualExplain(label),
      previewRange,
      quickSuggestions: ['d', 'c', 'y', '>', 'Esc'],
    };
  }

  const parsed = parsePendingBuffer(pending);
  const countSlot = parsed.count ? { key: parsed.count, label: `${parsed.count}×` } : null;
  const opSlot = parsed.operator ? { key: parsed.operator, label: L.op[parsed.operator] } : null;
  const modSlot = parsed.modifier ? { key: parsed.modifier, label: L.mod[parsed.modifier] } : null;

  let motionSlot = null;
  if (parsed.motion) {
    if (L.char[parsed.motion]) {
      motionSlot = { key: parsed.motion, label: L.char[parsed.motion] };
    } else if (parsed.motion === 'g') {
      motionSlot = { key: 'g', label: L.hitG };
    } else if (parsed.motion === 'r') {
      motionSlot = { key: 'r', label: L.replace };
    } else {
      motionSlot = { key: parsed.motion, label: L.pending };
    }
  }

  if (!pending) {
    return {
      slots: { count: null, operator: null, modifier: null, motion: null },
      expecting: L.idleExp,
      explanation: L.idleExplain,
      previewRange: null,
      quickSuggestions: ['w', 'f', 'd', 'c', 'v'],
    };
  }

  if (parsed.motion === 'r' && !parsed.operator) {
    return {
      slots: {
        count: countSlot,
        operator: { key: 'r', label: L.replaceLabel },
        modifier: null,
        motion: { key: '?', label: L.newChar },
      },
      expecting: L.replaceExp,
      explanation: L.replaceExplain(countSlot?.key),
      previewRange: null,
      quickSuggestions: ['a', '0', '"', ';'],
    };
  }

  if (parsed.motion && L.char[parsed.motion]) {
    const dir = L.char[parsed.motion];
    const opPrefix = opSlot ? `${opSlot.label} → ` : '';
    return {
      slots: { count: countSlot, operator: opSlot, modifier: modSlot, motion: motionSlot },
      expecting: L.charExp(dir),
      explanation: L.charExplain(opPrefix, countSlot?.key, dir),
      previewRange: null,
      quickSuggestions: ['"', '(', ',', ';'],
    };
  }

  if (parsed.motion === 'g') {
    const opPrefix = opSlot ? `${opSlot.label} → ` : '';
    return {
      slots: { count: countSlot, operator: opSlot, modifier: modSlot, motion: motionSlot },
      expecting: L.gExp,
      explanation: L.gExplain(opPrefix),
      previewRange: null,
      quickSuggestions: ['gg', 'Esc'],
    };
  }

  if (opSlot && modSlot) {
    return {
      slots: { count: countSlot, operator: opSlot, modifier: modSlot, motion: null },
      expecting: L.objExp,
      explanation: L.objExplain(opSlot.label, modSlot.label),
      previewRange: null,
      quickSuggestions: [
        `${opSlot.key}${modSlot.key}"`,
        `${opSlot.key}${modSlot.key}(`,
        `${opSlot.key}${modSlot.key}{`,
        `${opSlot.key}${modSlot.key}w`,
      ],
    };
  }

  if (opSlot) {
    const opKey = opSlot.key;
    const dbl = `${opKey}${opKey}`;
    return {
      slots: { count: countSlot, operator: opSlot, modifier: null, motion: null },
      expecting: L.opExp(dbl),
      explanation: L.opExplain(countSlot?.key, opSlot.label),
      previewRange: null,
      quickSuggestions: [dbl, `${opKey}w`, `${opKey}$`, `${opKey}i"`, `${opKey}a(`],
    };
  }

  return {
    slots: { count: countSlot, operator: null, modifier: null, motion: null },
    expecting: L.countExp(countSlot.key),
    explanation: L.countExplain(countSlot.key),
    previewRange: null,
    quickSuggestions: [`${countSlot.key}j`, `${countSlot.key}k`, `${countSlot.key}w`, `${countSlot.key}dd`],
  };
}
