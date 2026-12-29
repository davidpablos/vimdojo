/**
 * Mini-teclado QWERTY mecánico colapsable con resaltado de teclas de la lección.
 */

const ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
];

const SPECIAL_BOTTOM = [
  { key: 'Escape', label: 'ESC', wide: true },
  { key: ' ', label: 'SPACE', xwide: true },
  { key: 'Enter', label: 'ENTER', wide: true },
];

function extractBaseChars(teaches = []) {
  const set = new Set();
  for (const item of teaches) {
    if (item === 'Esc') {
      set.add('Escape');
      continue;
    }
    for (const ch of item) {
      set.add(ch.toLowerCase());
    }
  }
  return set;
}

export function renderKeyboardMap(container, { teaches = [], visible = true, lastKey = '' }) {
  if (!visible) {
    container.innerHTML = '';
    container.classList.add('hidden');
    return;
  }
  container.classList.remove('hidden');

  const taught = extractBaseChars(teaches);
  const pressedLower = lastKey === 'Escape' ? 'Escape' : lastKey.length === 1 ? lastKey.toLowerCase() : lastKey;

  const rowHtml = ROWS.map((row) => {
    const keys = row
      .map((k) => {
        const isTaught = taught.has(k);
        const isPressed = pressedLower === k;
        return `<span class="kb-key keycap ${isTaught ? 'is-taught' : ''} ${isPressed ? 'is-pressed' : ''}" data-key="${k}">${k.toUpperCase()}</span>`;
      })
      .join('');
    return `<div class="kb-row">${keys}</div>`;
  }).join('');

  const bottomHtml = SPECIAL_BOTTOM.map((b) => {
    const isTaught = taught.has(b.key);
    const isPressed = pressedLower === b.key;
    const widthCls = b.xwide ? 'kb-xwide' : b.wide ? 'kb-wide' : '';
    return `<span class="kb-key keycap ${widthCls} ${isTaught ? 'is-taught' : ''} ${isPressed ? 'is-pressed' : ''}" data-key="${b.key}">${b.label}</span>`;
  }).join('');

  container.innerHTML = `
    <div class="kb-chassis">
      ${rowHtml}
      <div class="kb-row kb-row-bottom">${bottomHtml}</div>
    </div>
  `;
}
