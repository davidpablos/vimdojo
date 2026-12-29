/**
 * Resolución pura de movimientos, búsquedas y text objects estilo Vim.
 * Sin dependencias del DOM.
 */

export function isWordChar(ch) {
  return /[a-zA-Z0-9_]/.test(ch);
}

/**
 * 0 = espacio en blanco, 1 = carácter de palabra ([a-zA-Z0-9_]), 2 = puntuación
 */
export function charClass(ch) {
  if (!ch || /\s/.test(ch)) return 0;
  if (isWordChar(ch)) return 1;
  return 2;
}

export function clampRow(lines, row) {
  return Math.max(0, Math.min(lines.length - 1, row));
}

export function maxNormalCol(line) {
  return Math.max(0, line.length - 1);
}

export function clampCol(line, col, allowPastEnd = false) {
  const max = allowPastEnd ? line.length : maxNormalCol(line);
  return Math.max(0, Math.min(max, col));
}

export function firstNonBlank(line) {
  const idx = line.search(/\S/);
  return idx === -1 ? 0 : idx;
}

export function comparePos(a, b) {
  if (a.row !== b.row) return a.row - b.row;
  return a.col - b.col;
}

export function clonePos(pos) {
  return { row: pos.row, col: pos.col };
}

function advancePos(lines, pos) {
  const line = lines[pos.row] ?? '';
  if (pos.col + 1 < line.length) {
    return { row: pos.row, col: pos.col + 1 };
  }
  if (pos.row + 1 < lines.length) {
    return { row: pos.row + 1, col: 0 };
  }
  return null;
}

function retreatPos(lines, pos) {
  if (pos.col > 0) {
    return { row: pos.row, col: pos.col - 1 };
  }
  if (pos.row > 0) {
    const prevLine = lines[pos.row - 1];
    return { row: pos.row - 1, col: Math.max(0, prevLine.length - 1) };
  }
  return null;
}

function getCharAt(lines, pos) {
  const line = lines[pos.row];
  if (line === undefined) return '';
  return line[pos.col] ?? '';
}

function clsAt(lines, pos, bigWord) {
  const ch = getCharAt(lines, pos);
  if (!ch || /\s/.test(ch)) return 0;
  if (bigWord) return 1;
  return isWordChar(ch) ? 1 : 2;
}

function stepWordForward(lines, pos, bigWord) {
  let cur = clonePos(pos);
  const lastRow = lines.length - 1;
  const lastLine = lines[lastRow];
  const endPos = { row: lastRow, col: maxNormalCol(lastLine) };

  const startLine = lines[cur.row];
  if (startLine.length === 0) {
    if (cur.row < lastRow) {
      const nextRow = cur.row + 1;
      const nextLine = lines[nextRow];
      return { row: nextRow, col: firstNonBlank(nextLine) };
    }
    return cur;
  }

  const startCls = clsAt(lines, cur, bigWord);
  if (startCls !== 0) {
    // Avanzar mientras siga en la misma clase dentro de la línea
    while (cur.col < lines[cur.row].length) {
      const nextCol = cur.col + 1;
      if (nextCol >= lines[cur.row].length) {
        cur = { row: cur.row, col: lines[cur.row].length };
        break;
      }
      if (clsAt(lines, { row: cur.row, col: nextCol }, bigWord) !== startCls) {
        cur = { row: cur.row, col: nextCol };
        break;
      }
      cur = { row: cur.row, col: nextCol };
    }
  }

  // Saltar espacios (y líneas en blanco cuentan como parada de palabra si se cruzan)
  let crossedEmpty = false;
  while (true) {
    if (cur.row > lastRow) return endPos;
    const line = lines[cur.row];
    if (line.length === 0) {
      if (crossedEmpty) return { row: cur.row, col: 0 };
      if (cur.row < lastRow) {
        crossedEmpty = true;
        cur = { row: cur.row + 1, col: 0 };
        continue;
      }
      return { row: cur.row, col: 0 };
    }
    if (cur.col >= line.length) {
      if (cur.row < lastRow) {
        cur = { row: cur.row + 1, col: 0 };
        if (lines[cur.row].length === 0) {
          return { row: cur.row, col: 0 };
        }
        continue;
      }
      return endPos;
    }
    if (clsAt(lines, cur, bigWord) === 0) {
      cur = { row: cur.row, col: cur.col + 1 };
      continue;
    }
    return cur;
  }
}

function stepWordBackward(lines, pos, bigWord) {
  let cur = retreatPos(lines, pos);
  if (!cur) return { row: 0, col: 0 };

  while (cur) {
    const line = lines[cur.row];
    if (line.length === 0) {
      // Una línea vacía es una parada si venimos de más adelante
      return { row: cur.row, col: 0 };
    }
    if (clsAt(lines, cur, bigWord) !== 0) {
      break;
    }
    const prev = retreatPos(lines, cur);
    if (!prev) return { row: 0, col: 0 };
    cur = prev;
  }

  const targetCls = clsAt(lines, cur, bigWord);
  while (cur.col > 0) {
    const left = { row: cur.row, col: cur.col - 1 };
    if (clsAt(lines, left, bigWord) === targetCls) {
      cur = left;
    } else {
      break;
    }
  }
  return cur;
}

function stepWordEnd(lines, pos, bigWord) {
  let cur = advancePos(lines, pos);
  if (!cur) {
    const lastRow = lines.length - 1;
    return { row: lastRow, col: maxNormalCol(lines[lastRow]) };
  }

  while (cur) {
    const line = lines[cur.row];
    if (line.length > 0 && clsAt(lines, cur, bigWord) !== 0) {
      break;
    }
    const next = advancePos(lines, cur);
    if (!next) {
      const lastRow = lines.length - 1;
      return { row: lastRow, col: maxNormalCol(lines[lastRow]) };
    }
    cur = next;
  }

  const targetCls = clsAt(lines, cur, bigWord);
  const line = lines[cur.row];
  while (cur.col + 1 < line.length) {
    const right = { row: cur.row, col: cur.col + 1 };
    if (clsAt(lines, right, bigWord) === targetCls) {
      cur = right;
    } else {
      break;
    }
  }
  return cur;
}

const MATCH_PAIRS = {
  '(': { close: ')', dir: 1 },
  ')': { close: '(', dir: -1 },
  '[': { close: ']', dir: 1 },
  ']': { close: '[', dir: -1 },
  '{': { close: '}', dir: 1 },
  '}': { close: '{', dir: -1 },
};

function findMatchingBracket(lines, cursor) {
  const line = lines[cursor.row] ?? '';
  let startCol = -1;
  let openCh = '';

  if (MATCH_PAIRS[line[cursor.col]]) {
    startCol = cursor.col;
    openCh = line[cursor.col];
  } else {
    for (let c = cursor.col; c < line.length; c++) {
      if (MATCH_PAIRS[line[c]]) {
        startCol = c;
        openCh = line[c];
        break;
      }
    }
  }

  if (startCol === -1) return null;

  const { close: closeCh, dir } = MATCH_PAIRS[openCh];
  let depth = 0;
  let pos = { row: cursor.row, col: startCol };

  while (pos) {
    const ch = getCharAt(lines, pos);
    if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      if (depth === 0) return pos;
    }
    pos = dir === 1 ? advancePos(lines, pos) : retreatPos(lines, pos);
  }
  return null;
}

function paragraphForward(lines, row) {
  const lastRow = lines.length - 1;
  let r = row;
  // Saltar bloque vacío actual si ya estamos en uno
  while (r < lastRow && lines[r].trim() === '') r++;
  // Avanzar hasta la siguiente línea vacía
  while (r < lastRow && lines[r].trim() !== '') r++;
  return r;
}

function paragraphBackward(lines, row) {
  let r = row;
  while (r > 0 && lines[r].trim() === '') r--;
  while (r > 0 && lines[r].trim() !== '') r--;
  return r;
}

/**
 * Resuelve un movimiento Vim.
 * @param {string[]} lines
 * @param {{row:number, col:number}} cursor
 * @param {string} motionKey
 * @param {number} count
 * @param {{char?: string, forOperator?: boolean}} extra
 */
export function resolveMotion(lines, cursor, motionKey, count = 1, extra = {}) {
  const n = Math.max(1, Number(count) || 1);
  const forOperator = Boolean(extra.forOperator);
  const curRow = clampRow(lines, cursor.row);
  const curLine = lines[curRow] ?? '';
  const curCol = clampCol(curLine, cursor.col);
  const cur = { row: curRow, col: curCol };

  switch (motionKey) {
    case 'h': {
      const col = Math.max(0, cur.col - n);
      return { target: { row: cur.row, col }, inclusive: false, linewise: false, found: true };
    }
    case 'l': {
      const col = forOperator
        ? Math.min(curLine.length, cur.col + n)
        : clampCol(curLine, cur.col + n);
      return { target: { row: cur.row, col }, inclusive: false, linewise: false, found: true };
    }
    case 'j': {
      const row = clampRow(lines, cur.row + n);
      const col = clampCol(lines[row], cur.col);
      return { target: { row, col }, inclusive: true, linewise: forOperator, found: true };
    }
    case 'k': {
      const row = clampRow(lines, cur.row - n);
      const col = clampCol(lines[row], cur.col);
      return { target: { row, col }, inclusive: true, linewise: forOperator, found: true };
    }
    case '0':
      return { target: { row: cur.row, col: 0 }, inclusive: false, linewise: false, found: true };
    case '^':
      return {
        target: { row: cur.row, col: firstNonBlank(curLine) },
        inclusive: false,
        linewise: false,
        found: true,
      };
    case '_': {
      const row = clampRow(lines, cur.row + n - 1);
      return {
        target: { row, col: firstNonBlank(lines[row]) },
        inclusive: true,
        linewise: forOperator,
        found: true,
      };
    }
    case '$': {
      const col = maxNormalCol(curLine);
      return { target: { row: cur.row, col }, inclusive: true, linewise: false, found: true };
    }
    case 'gg': {
      const row = extra.hasCount ? clampRow(lines, n - 1) : 0;
      const col = firstNonBlank(lines[row]);
      return { target: { row, col }, inclusive: true, linewise: true, found: true };
    }
    case 'G': {
      const row = extra.hasCount ? clampRow(lines, n - 1) : lines.length - 1;
      const col = firstNonBlank(lines[row]);
      return { target: { row, col }, inclusive: true, linewise: true, found: true };
    }
    case 'w':
    case 'W': {
      const bigWord = motionKey === 'W';
      let pos = cur;
      // Para operador cw/cW sobre carácter no-espacio, actúa como ce/cE (comportamiento real de Vim)
      if (forOperator && extra.operator === 'c' && clsAt(lines, pos, bigWord) !== 0) {
        const startCls = clsAt(lines, pos, bigWord);
        const line = lines[pos.row];
        const nextIsSame =
          pos.col + 1 < line.length && clsAt(lines, { row: pos.row, col: pos.col + 1 }, bigWord) === startCls;
        if (!nextIsSame) {
          // Palabra de 1 solo carácter: cambiar solo ese carácter
          return { target: { row: pos.row, col: pos.col }, inclusive: true, linewise: false, found: true };
        }
        let target = pos;
        for (let i = 0; i < n; i++) {
          target = stepWordEnd(lines, target, bigWord);
        }
        return { target, inclusive: true, linewise: false, found: true };
      }

      for (let i = 0; i < n; i++) {
        // Para operadores (ej. dw en la última palabra de la línea), no saltar al inicio de la siguiente línea
        if (forOperator) {
          const line = lines[pos.row];
          if (i === n - 1 && line.length > 0) {
            const startCls = clsAt(lines, pos, bigWord);
            let scan = pos.col;
            if (startCls !== 0) {
              while (scan < line.length && clsAt(lines, { row: pos.row, col: scan }, bigWord) === startCls) {
                scan++;
              }
            }
            while (scan < line.length && /\s/.test(line[scan])) scan++;
            if (scan >= line.length) {
              return { target: { row: pos.row, col: line.length }, inclusive: false, linewise: false, found: true };
            }
            pos = { row: pos.row, col: scan };
            break;
          }
        }
        pos = stepWordForward(lines, pos, bigWord);
      }
      return { target: pos, inclusive: false, linewise: false, found: true };
    }
    case 'b':
    case 'B': {
      const bigWord = motionKey === 'B';
      let pos = cur;
      for (let i = 0; i < n; i++) {
        pos = stepWordBackward(lines, pos, bigWord);
      }
      return { target: pos, inclusive: false, linewise: false, found: true };
    }
    case 'e':
    case 'E': {
      const bigWord = motionKey === 'E';
      let pos = cur;
      for (let i = 0; i < n; i++) {
        pos = stepWordEnd(lines, pos, bigWord);
      }
      return { target: pos, inclusive: true, linewise: false, found: true };
    }
    case '}': {
      let row = cur.row;
      for (let i = 0; i < n; i++) row = paragraphForward(lines, row);
      return { target: { row, col: 0 }, inclusive: true, linewise: true, found: true };
    }
    case '{': {
      let row = cur.row;
      for (let i = 0; i < n; i++) row = paragraphBackward(lines, row);
      return { target: { row, col: 0 }, inclusive: true, linewise: true, found: true };
    }
    case '%': {
      const match = findMatchingBracket(lines, cur);
      if (!match) return { target: cur, inclusive: true, linewise: false, found: false };
      return { target: match, inclusive: true, linewise: false, found: true };
    }
    case 'f':
    case 't': {
      const ch = extra.char;
      if (!ch) return { target: cur, inclusive: true, linewise: false, found: false };
      let foundCol = -1;
      let remaining = n;
      for (let c = cur.col + 1; c < curLine.length; c++) {
        if (curLine[c] === ch) {
          remaining--;
          if (remaining === 0) {
            foundCol = c;
            break;
          }
        }
      }
      if (foundCol === -1) return { target: cur, inclusive: true, linewise: false, found: false };
      const targetCol = motionKey === 't' ? Math.max(cur.col, foundCol - 1) : foundCol;
      return { target: { row: cur.row, col: targetCol }, inclusive: true, linewise: false, found: true };
    }
    case 'F':
    case 'T': {
      const ch = extra.char;
      if (!ch) return { target: cur, inclusive: false, linewise: false, found: false };
      let foundCol = -1;
      let remaining = n;
      for (let c = cur.col - 1; c >= 0; c--) {
        if (curLine[c] === ch) {
          remaining--;
          if (remaining === 0) {
            foundCol = c;
            break;
          }
        }
      }
      if (foundCol === -1) return { target: cur, inclusive: false, linewise: false, found: false };
      const targetCol = motionKey === 'T' ? Math.min(cur.col, foundCol + 1) : foundCol;
      return { target: { row: cur.row, col: targetCol }, inclusive: false, linewise: false, found: true };
    }
    default:
      return { target: cur, inclusive: false, linewise: false, found: false };
  }
}

/**
 * Busca literal case-sensitive con wrap-around.
 */
export function findSearchMatch(lines, cursor, query, dir = '/', count = 1) {
  if (!query) return { found: false, pos: cursor };
  const matches = [];
  for (let r = 0; r < lines.length; r++) {
    const line = lines[r];
    let idx = 0;
    while (idx <= line.length - query.length) {
      const hit = line.indexOf(query, idx);
      if (hit === -1) break;
      matches.push({ row: r, col: hit });
      idx = hit + 1;
    }
  }
  if (matches.length === 0) return { found: false, pos: cursor };

  let startIdx;
  if (dir === '/') {
    const afterIdx = matches.findIndex((m) => comparePos(m, cursor) > 0);
    startIdx = afterIdx === -1 ? 0 : afterIdx;
    const finalIdx = (startIdx + (count - 1)) % matches.length;
    return { found: true, pos: matches[finalIdx] };
  } else {
    let beforeIdx = -1;
    for (let i = matches.length - 1; i >= 0; i--) {
      if (comparePos(matches[i], cursor) < 0) {
        beforeIdx = i;
        break;
      }
    }
    startIdx = beforeIdx === -1 ? matches.length - 1 : beforeIdx;
    const finalIdx = ((startIdx - (count - 1)) % matches.length + matches.length) % matches.length;
    return { found: true, pos: matches[finalIdx] };
  }
}

export function wordUnderCursor(lines, cursor) {
  const line = lines[cursor.row] ?? '';
  if (!line) return '';
  let col = clampCol(line, cursor.col);
  if (!isWordChar(line[col])) {
    // Buscar la siguiente palabra en la línea si está en espacio/puntuación
    while (col < line.length && !isWordChar(line[col])) col++;
    if (col >= line.length) return '';
  }
  let start = col;
  let end = col;
  while (start > 0 && isWordChar(line[start - 1])) start--;
  while (end + 1 < line.length && isWordChar(line[end + 1])) end++;
  return line.slice(start, end + 1);
}

function resolveWordObject(line, row, col, modifier, bigWord) {
  if (!line.length) return { found: false };
  const clamped = clampCol(line, col);
  const clsFn = (ch) => (bigWord ? (/\s/.test(ch) ? 0 : 1) : charClass(ch));
  const curCls = clsFn(line[clamped]);

  let start = clamped;
  let end = clamped;
  while (start > 0 && clsFn(line[start - 1]) === curCls) start--;
  while (end + 1 < line.length && clsFn(line[end + 1]) === curCls) end++;

  if (modifier === 'a') {
    if (curCls !== 0) {
      let trailing = end;
      while (trailing + 1 < line.length && /\s/.test(line[trailing + 1])) trailing++;
      if (trailing > end) {
        end = trailing;
      } else {
        while (start > 0 && /\s/.test(line[start - 1])) start--;
      }
    } else {
      const nextCls = end + 1 < line.length ? clsFn(line[end + 1]) : -1;
      if (nextCls > 0) {
        end++;
        while (end + 1 < line.length && clsFn(line[end + 1]) === nextCls) end++;
      }
    }
  }

  return {
    found: true,
    start: { row, col: start },
    end: { row, col: end },
  };
}

function resolveQuoteObject(line, row, col, quote, modifier) {
  const positions = [];
  for (let i = 0; i < line.length; i++) {
    if (line[i] === quote && line[i - 1] !== '\\') {
      positions.push(i);
    }
  }
  if (positions.length < 2) return { found: false };

  let openIdx = -1;
  let closeIdx = -1;

  // Buscar par que contenga el cursor
  for (let p = 0; p + 1 < positions.length; p += 2) {
    if (col >= positions[p] && col <= positions[p + 1]) {
      openIdx = positions[p];
      closeIdx = positions[p + 1];
      break;
    }
  }

  // Si no está dentro, buscar el siguiente par en la línea (igual que Vim real)
  if (openIdx === -1) {
    for (let p = 0; p + 1 < positions.length; p += 2) {
      if (positions[p] > col) {
        openIdx = positions[p];
        closeIdx = positions[p + 1];
        break;
      }
    }
  }

  if (openIdx === -1) return { found: false };

  if (modifier === 'i') {
    if (closeIdx === openIdx + 1) {
      return {
        found: true,
        empty: true,
        start: { row, col: openIdx + 1 },
        end: { row, col: openIdx + 1 },
      };
    }
    return {
      found: true,
      start: { row, col: openIdx + 1 },
      end: { row, col: closeIdx - 1 },
    };
  }

  return {
    found: true,
    start: { row, col: openIdx },
    end: { row, col: closeIdx },
  };
}

function resolveNestedPairObject(lines, cursor, openCh, closeCh, modifier) {
  const text = lines.join('\n');
  const lineOffsets = [];
  let offset = 0;
  for (let r = 0; r < lines.length; r++) {
    lineOffsets.push(offset);
    offset += lines[r].length + 1;
  }

  const cursorOffset = lineOffsets[cursor.row] + Math.min(cursor.col, lines[cursor.row].length);

  const offsetToPos = (off) => {
    let r = 0;
    while (r + 1 < lineOffsets.length && lineOffsets[r + 1] <= off) r++;
    return { row: r, col: off - lineOffsets[r] };
  };

  // Encontrar todos los pares balanceados
  const stack = [];
  const pairs = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === openCh) stack.push(i);
    else if (text[i] === closeCh && stack.length > 0) {
      pairs.push({ open: stack.pop(), close: i });
    }
  }

  // Preferir el par más interno que contenga el cursor
  const containing = pairs
    .filter((p) => p.open <= cursorOffset && cursorOffset <= p.close)
    .sort((a, b) => a.close - a.open - (b.close - b.open));

  let chosen = containing[0];
  if (!chosen) {
    // Si no contiene, buscar el primer par que abra más adelante en la misma línea
    const lineEnd = lineOffsets[cursor.row] + lines[cursor.row].length;
    const forward = pairs
      .filter((p) => p.open > cursorOffset && p.open <= lineEnd)
      .sort((a, b) => a.open - b.open);
    chosen = forward[0];
  }

  if (!chosen) return { found: false };

  if (modifier === 'i') {
    if (chosen.close === chosen.open + 1) {
      const pos = offsetToPos(chosen.open + 1);
      return { found: true, empty: true, start: pos, end: pos };
    }
    return {
      found: true,
      start: offsetToPos(chosen.open + 1),
      end: offsetToPos(chosen.close - 1),
    };
  }

  return {
    found: true,
    start: offsetToPos(chosen.open),
    end: offsetToPos(chosen.close),
  };
}

function resolveTagObject(lines, cursor, modifier) {
  const text = lines.join('\n');
  const lineOffsets = [];
  let offset = 0;
  for (let r = 0; r < lines.length; r++) {
    lineOffsets.push(offset);
    offset += lines[r].length + 1;
  }
  const cursorOffset = lineOffsets[cursor.row] + Math.min(cursor.col, lines[cursor.row].length);

  const offsetToPos = (off) => {
    let r = 0;
    while (r + 1 < lineOffsets.length && lineOffsets[r + 1] <= off) r++;
    return { row: r, col: off - lineOffsets[r] };
  };

  const tagRegex = /<\/?([a-zA-Z][\w:-]*)(?:\s[^>]*)?\/?>/g;
  const stack = [];
  const pairs = [];
  let match;

  while ((match = tagRegex.exec(text)) !== null) {
    const raw = match[0];
    const tagName = match[1].toLowerCase();
    const start = match.index;
    const end = match.index + raw.length - 1;
    if (raw.endsWith('/>')) continue;
    if (raw.startsWith('</')) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].name === tagName) {
          const openTag = stack.splice(i, 1)[0];
          pairs.push({
            openStart: openTag.start,
            openEnd: openTag.end,
            closeStart: start,
            closeEnd: end,
          });
          break;
        }
      }
    } else {
      stack.push({ name: tagName, start, end });
    }
  }

  const containing = pairs
    .filter((p) => p.openStart <= cursorOffset && cursorOffset <= p.closeEnd)
    .sort((a, b) => a.closeEnd - a.openStart - (b.closeEnd - b.openStart));

  const chosen = containing[0];
  if (!chosen) return { found: false };

  if (modifier === 'i') {
    if (chosen.closeStart === chosen.openEnd + 1) {
      const pos = offsetToPos(chosen.openEnd + 1);
      return { found: true, empty: true, start: pos, end: pos };
    }
    return {
      found: true,
      start: offsetToPos(chosen.openEnd + 1),
      end: offsetToPos(chosen.closeStart - 1),
    };
  }

  return {
    found: true,
    start: offsetToPos(chosen.openStart),
    end: offsetToPos(chosen.closeEnd),
  };
}

/**
 * Resuelve un objeto de texto Vim (ej. iw, aw, i", a(, i{, it).
 */
export function resolveTextObject(lines, cursor, modifier, targetChar) {
  const row = clampRow(lines, cursor.row);
  const line = lines[row] ?? '';
  const col = clampCol(line, cursor.col);

  switch (targetChar) {
    case 'w':
      return resolveWordObject(line, row, col, modifier, false);
    case 'W':
      return resolveWordObject(line, row, col, modifier, true);
    case '"':
    case "'":
    case '`':
      return resolveQuoteObject(line, row, col, targetChar, modifier);
    case '(':
    case ')':
    case 'b':
      return resolveNestedPairObject(lines, { row, col }, '(', ')', modifier);
    case '[':
    case ']':
      return resolveNestedPairObject(lines, { row, col }, '[', ']', modifier);
    case '{':
    case '}':
    case 'B':
      return resolveNestedPairObject(lines, { row, col }, '{', '}', modifier);
    case 't':
      return resolveTagObject(lines, { row, col }, modifier);
    default:
      return { found: false };
  }
}
