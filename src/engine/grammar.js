/**
 * Analizador de la gramática de Vim en tiempo real:
 * [CONTEO] + [OPERADOR] + [MODIFICADOR] + [MOVIMIENTO / OBJETO]
 */

import { comparePos, maxNormalCol } from './motions.js';

const OPERATOR_LABELS = {
  d: 'Borrar',
  c: 'Cambiar',
  y: 'Copiar',
  '>': 'Indentar',
  '<': 'Desindentar',
};

const MODIFIER_LABELS = {
  i: 'dentro de',
  a: 'alrededor de',
};

const CHAR_MOTION_LABELS = {
  f: 'hasta incluir',
  F: 'atrás hasta incluir',
  t: 'antes de',
  T: 'atrás antes de',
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
 * Devuelve las ranuras de gramática, explicación en español, rango de previsualización
 * y sugerencias contextuales.
 */
export function parseGrammar(state) {
  const mode = state.mode || 'NORMAL';
  const pending = state.pending || '';
  const previewRange = getVisualPreviewRange(state);

  if (mode === 'INSERT') {
    return {
      slots: {
        count: null,
        operator: { key: 'INS', label: 'Escribir' },
        modifier: null,
        motion: { key: 'Esc', label: 'Salir' },
      },
      expecting: 'Escribe texto normalmente. Pulsa Esc para volver a NORMAL.',
      explanation: 'Modo INSERT activo → cada tecla se escribe en el código.',
      previewRange: null,
      quickSuggestions: ['Esc'],
    };
  }

  if (mode === 'SEARCH') {
    const dirLabel = state.searchDir === '?' ? 'Buscar atrás' : 'Buscar adelante';
    return {
      slots: {
        count: null,
        operator: { key: state.searchDir || '/', label: dirLabel },
        modifier: null,
        motion: state.searchBuffer
          ? { key: state.searchBuffer, label: 'texto' }
          : { key: '↵', label: 'Confirmar' },
      },
      expecting: 'Escribe la palabra a buscar y pulsa Enter (Esc cancela).',
      explanation: `${dirLabel}: "${state.searchBuffer || '…'}"`,
      previewRange: null,
      quickSuggestions: ['Enter', 'Esc'],
    };
  }

  if (mode === 'VISUAL' || mode === 'VISUAL_LINE') {
    const parsed = parsePendingBuffer(pending);
    const label = mode === 'VISUAL_LINE' ? 'Sel. líneas' : 'Selección';
    return {
      slots: {
        count: parsed.count ? { key: parsed.count, label: `${parsed.count}×` } : null,
        operator: { key: mode === 'VISUAL_LINE' ? 'V' : 'v', label },
        modifier: parsed.modifier
          ? { key: parsed.modifier, label: MODIFIER_LABELS[parsed.modifier] }
          : null,
        motion: parsed.motion ? { key: parsed.motion, label: 'pendiente' } : null,
      },
      expecting: 'Amplía la selección (w, $, j, i") o aplica un operador (d, c, y, >, <).',
      explanation: `${label} activa → elige movimiento u operador para actuar sobre ella.`,
      previewRange,
      quickSuggestions: ['d', 'c', 'y', '>', 'Esc'],
    };
  }

  // Modo NORMAL
  const parsed = parsePendingBuffer(pending);
  const countSlot = parsed.count ? { key: parsed.count, label: `${parsed.count}×` } : null;
  const opSlot = parsed.operator
    ? { key: parsed.operator, label: OPERATOR_LABELS[parsed.operator] }
    : null;
  const modSlot = parsed.modifier
    ? { key: parsed.modifier, label: MODIFIER_LABELS[parsed.modifier] }
    : null;

  let motionSlot = null;
  if (parsed.motion) {
    if (CHAR_MOTION_LABELS[parsed.motion]) {
      motionSlot = { key: parsed.motion, label: CHAR_MOTION_LABELS[parsed.motion] };
    } else if (parsed.motion === 'g') {
      motionSlot = { key: 'g', label: 'pulsa g' };
    } else if (parsed.motion === 'r') {
      motionSlot = { key: 'r', label: 'reemplazar' };
    } else {
      motionSlot = { key: parsed.motion, label: 'pendiente' };
    }
  }

  // Sin comando pendiente
  if (!pending) {
    return {
      slots: { count: null, operator: null, modifier: null, motion: null },
      expecting: 'Listo: pulsa un movimiento, operador (d, c, y) o conteo (2-9).',
      explanation: 'Gramática: [conteo] + [operador] + [i/a] + [movimiento u objeto].',
      previewRange: null,
      quickSuggestions: ['w', 'f', 'd', 'c', 'v'],
    };
  }

  // Solo reemplazo r
  if (parsed.motion === 'r' && !parsed.operator) {
    return {
      slots: {
        count: countSlot,
        operator: { key: 'r', label: 'Reemplazar' },
        modifier: null,
        motion: { key: '?', label: 'nuevo char' },
      },
      expecting: 'Pulsa el carácter que sustituirá al actual.',
      explanation: `${countSlot ? countSlot.key + '× ' : ''}Reemplazar carácter → [¿qué letra?]`,
      previewRange: null,
      quickSuggestions: ['a', '0', '"', ';'],
    };
  }

  // Movimiento f/F/t/T pendiente
  if (parsed.motion && CHAR_MOTION_LABELS[parsed.motion]) {
    const dir = CHAR_MOTION_LABELS[parsed.motion];
    const opPrefix = opSlot ? `${opSlot.label} → ` : '';
    return {
      slots: { count: countSlot, operator: opSlot, modifier: modSlot, motion: motionSlot },
      expecting: `Pulsa el carácter objetivo para saltar ${dir} él.`,
      explanation: `${opPrefix}${countSlot ? countSlot.key + '× ' : ''}Saltar ${dir} → [¿carácter?]`,
      previewRange: null,
      quickSuggestions: ['"', '(', ',', ';'],
    };
  }

  // g pendiente
  if (parsed.motion === 'g') {
    const opPrefix = opSlot ? `${opSlot.label} → ` : '';
    return {
      slots: { count: countSlot, operator: opSlot, modifier: modSlot, motion: motionSlot },
      expecting: 'Pulsa "g" otra vez para completar gg (inicio del archivo o línea N).',
      explanation: `${opPrefix}Ir al inicio del archivo (gg).`,
      previewRange: null,
      quickSuggestions: ['gg', 'Esc'],
    };
  }

  // Operador + modificador (ej: ci, da, yi)
  if (opSlot && modSlot) {
    return {
      slots: { count: countSlot, operator: opSlot, modifier: modSlot, motion: null },
      expecting: 'Elige un objeto: w (palabra), ", \', (, [, {, t (tag HTML).',
      explanation: `${opSlot.label} → ${modSlot.label} → [¿comillas, paréntesis, palabra?]`,
      previewRange: null,
      quickSuggestions: [
        `${opSlot.key}${modSlot.key}"`,
        `${opSlot.key}${modSlot.key}(`,
        `${opSlot.key}${modSlot.key}{`,
        `${opSlot.key}${modSlot.key}w`,
      ],
    };
  }

  // Operador sin modificador (ej: d, c, 2d)
  if (opSlot) {
    const opKey = opSlot.key;
    const dbl = `${opKey}${opKey}`;
    return {
      slots: { count: countSlot, operator: opSlot, modifier: null, motion: null },
      expecting: `Elige un movimiento (w, $, f…), un objeto (i", a() o repite ${dbl}.`,
      explanation: `${countSlot ? countSlot.key + '× ' : ''}${opSlot.label} → [¿hasta dónde?]`,
      previewRange: null,
      quickSuggestions: [dbl, `${opKey}w`, `${opKey}$`, `${opKey}i"`, `${opKey}a(`],
    };
  }

  // Solo conteo (ej: 3, 12)
  return {
    slots: { count: countSlot, operator: null, modifier: null, motion: null },
    expecting: `Elige qué repetir ${countSlot.key} veces (j, k, w, dd, x…).`,
    explanation: `Repetir ${countSlot.key} veces → [¿qué comando?]`,
    previewRange: null,
    quickSuggestions: [`${countSlot.key}j`, `${countSlot.key}k`, `${countSlot.key}w`, `${countSlot.key}dd`],
  };
}
