/**
 * Normalización pura de eventos de teclado para soportar teclados ES / Intl:
 * - Teclas muertas (Dead keys) para ^, ~ y ` en modo NORMAL / VISUAL
 * - AltGr (incluyendo emulación Ctrl+Alt en Windows/X11) para { } [ ] ~ @ # |
 * Sin dependencias del DOM para poder testearlo en Node.
 */

const MODIFIER_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'AltGraph',
]);

function isAltGrPressed(e) {
  return Boolean(e.getModifierState?.('AltGraph')) || Boolean(e.ctrlKey && e.altKey);
}

/**
 * Resuelve una tecla muerta (e.key === 'Dead') usando su código físico.
 */
export function resolveDeadKey(e) {
  if (!e || e.key !== 'Dead') return null;
  const altGr = isAltGrPressed(e);

  // ^ (circunflejo): ES Shift+BracketLeft (junto a P), US-Intl Shift+Digit6
  if ((e.code === 'BracketLeft' || e.code === 'Digit6') && e.shiftKey) {
    return '^';
  }

  // ~ (virgulilla): ES/LatAm AltGr+4 / ; / ], US-Intl Shift+Backquote
  if (
    (e.code === 'Digit4' || e.code === 'Semicolon' || e.code === 'BracketRight') &&
    (altGr || e.altKey)
  ) {
    return '~';
  }
  if (e.code === 'Backquote' && e.shiftKey) {
    return '~';
  }

  // ` (backtick): ES BracketLeft sin Shift/AltGr, US-Intl Backquote sin Shift
  if (e.code === 'BracketLeft' && !e.shiftKey && !altGr) {
    return '`';
  }
  if (e.code === 'Backquote' && !e.shiftKey) {
    return '`';
  }

  return null;
}

/**
 * Devuelve { key, fromDeadKey } o null si el evento debe ignorarse.
 */
export function normalizeKeyboardEvent(e, mode = 'NORMAL') {
  if (!e || MODIFIER_KEYS.has(e.key)) return null;

  const altGr = isAltGrPressed(e);

  if (e.ctrlKey && !e.altKey && e.key?.toLowerCase() === 'r') {
    return { key: 'Ctrl+r', fromDeadKey: false };
  }
  if (e.ctrlKey && !e.altKey && e.key === '[') {
    return { key: 'Escape', fromDeadKey: false };
  }

  // Dejar pasar atajos del navegador (Ctrl+T, Ctrl+L, Cmd+W), pero NO bloquear AltGr (Ctrl+Alt)
  if ((e.ctrlKey && !altGr) || e.metaKey) {
    return null;
  }

  if (e.key === 'Dead') {
    if (mode === 'NORMAL' || mode === 'VISUAL' || mode === 'VISUAL_LINE') {
      const resolved = resolveDeadKey(e);
      return resolved ? { key: resolved, fromDeadKey: true } : null;
    }
    return null;
  }

  if (e.isComposing) return null;

  return { key: e.key, fromDeadKey: false };
}
