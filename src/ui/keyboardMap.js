/**
 * Mini-teclado QWERTY mecánico colapsable e interactivo (táctil en móvil)
 * con resaltado de teclas de la lección y capa Shift/símbolos Vim.
 */

const ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
];

const SHIFT_MAP = {
  '1': '!',
  '2': '@',
  '3': '#',
  '4': '$',
  '5': '%',
  '6': '^',
  '7': '&',
  '8': '*',
  '9': '(',
  '0': ')',
  '-': '_',
  '=': '+',
  '[': '{',
  ']': '}',
  ';': ':',
  "'": '"',
  ',': '<',
  '.': '>',
  '/': '?',
};

const SPECIAL_BOTTOM = [
  { key: '__SHIFT__', label: '⇧', wide: true, isShift: true },
  { key: 'Escape', label: 'ESC', wide: true },
  { key: ' ', label: 'SPACE', xwide: true },
  { key: 'Backspace', label: '⌫', wide: true },
  { key: 'Enter', label: '↵', wide: true },
];

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getShiftedChar(base) {
  if (SHIFT_MAP[base]) return SHIFT_MAP[base];
  if (base >= 'a' && base <= 'z') return base.toUpperCase();
  return base;
}

function extractTaughtChars(teaches = []) {
  const set = new Set();
  for (const item of teaches) {
    if (item === 'Esc') {
      set.add('Escape');
      continue;
    }
    for (const ch of item) {
      set.add(ch);
      set.add(ch.toLowerCase());
    }
  }
  return set;
}

export function renderKeyboardMap(container, {
  lang = 'es',
  mode = 'NORMAL',
  pending = '',
  teaches = [],
  visible = true,
  lastKey = '',
  shiftActive = false,
  onPressKey = null,
  onToggleShift = null,
  onCloseKeyboard = null,
}) {
  if (!visible) {
    container.innerHTML = '';
    container.classList.add('hidden');
    return;
  }
  container.classList.remove('hidden');

  const taught = extractTaughtChars(teaches);
  const pressedLower =
    lastKey === 'Escape' || lastKey === 'Backspace' || lastKey === 'Enter'
      ? lastKey
      : lastKey.length === 1
      ? lastKey.toLowerCase()
      : lastKey;

  const rowHtml = ROWS.map((row) => {
    const keys = row
      .map((base) => {
        const shifted = getShiftedChar(base);
        const sendKey = shiftActive ? shifted : base;
        const displayLabel = shiftActive ? shifted : base.toUpperCase();
        const isTaught = taught.has(base) || taught.has(shifted);
        const isPressed = pressedLower === base || (lastKey && lastKey === shifted);
        return `<button type="button" class="kb-key keycap ${isTaught ? 'is-taught' : ''} ${isPressed ? 'is-pressed' : ''}" data-key="${escapeAttr(base)}" data-send-key="${escapeAttr(sendKey)}" aria-label="${escapeAttr(displayLabel)}">${escapeAttr(displayLabel)}</button>`;
      })
      .join('');
    return `<div class="kb-row">${keys}</div>`;
  }).join('');

  const bottomHtml = SPECIAL_BOTTOM.map((b) => {
    const widthCls = b.xwide ? 'kb-xwide' : b.wide ? 'kb-wide' : '';
    if (b.isShift) {
      return `<button type="button" class="kb-key keycap ${widthCls} ${shiftActive ? 'is-shift-on' : ''}" data-shift-toggle="true" aria-pressed="${shiftActive ? 'true' : 'false'}" aria-label="Mayúsculas y símbolos Vim">${b.label}</button>`;
    }
    const isTaught = taught.has(b.key);
    const isPressed = pressedLower === b.key;
    return `<button type="button" class="kb-key keycap ${widthCls} ${isTaught ? 'is-taught' : ''} ${isPressed ? 'is-pressed' : ''}" data-key="${escapeAttr(b.key)}" data-send-key="${escapeAttr(b.key)}" aria-label="${escapeAttr(b.label)}">${b.label}</button>`;
  }).join('');

  const collapseLabel = lang === 'en' ? 'Hide Vim keyboard' : 'Plegar teclado Vim';
  const pendingHtml = pending
    ? `<span class="kb-pending-badge">${escapeAttr(pending)}</span>`
    : '';
  const modeClass = `kb-mode-${String(mode).toLowerCase()}`;

  container.innerHTML = `
    <div class="kb-chassis">
      <div class="kb-mobile-bar">
        <div class="kb-mobile-status">
          <span class="kb-mode-pill ${modeClass}">${escapeAttr(String(mode).replace('_', ' '))}</span>
          ${pendingHtml}
        </div>
        <button type="button" class="kb-collapse-btn" id="btn-kb-collapse" aria-label="${collapseLabel}">▾</button>
      </div>
      ${rowHtml}
      <div class="kb-row kb-row-bottom">${bottomHtml}</div>
    </div>
  `;

  container.querySelector('#btn-kb-collapse')?.addEventListener('click', () => {
    if (onCloseKeyboard) onCloseKeyboard();
  });

  container.querySelectorAll('.kb-key[data-shift-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.blur();
      if (onToggleShift) onToggleShift();
    });
  });

  container.querySelectorAll('.kb-key[data-send-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sendKey = btn.dataset.sendKey;
      btn.blur();
      if (onPressKey && sendKey !== undefined) onPressKey(sendKey);
    });
  });
}
