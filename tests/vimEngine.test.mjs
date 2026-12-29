import test from 'node:test';
import assert from 'node:assert/strict';
import { applyKey, applySequence, createState } from '../src/engine/vimEngine.js';
import { normalizeKeyboardEvent } from '../src/engine/keyboard.js';

test('movimientos básicos h j k l y fronteras 0 ^ $ gg G', () => {
  const s = createState({
    lines: ['  alpha beta', '    gamma delta', 'omega'],
    cursor: { row: 0, col: 0 },
  });

  const s1 = applySequence(s, ['j', '$']);
  assert.deepEqual(s1.cursor, { row: 1, col: 14 });

  const s2 = applySequence(s1, ['^']);
  assert.deepEqual(s2.cursor, { row: 1, col: 4 });

  const s3 = applySequence(s2, ['0']);
  assert.deepEqual(s3.cursor, { row: 1, col: 0 });

  const s4 = applySequence(s3, ['G']);
  assert.deepEqual(s4.cursor, { row: 2, col: 0 });

  const s5 = applySequence(s4, ['g', 'g']);
  assert.deepEqual(s5.cursor, { row: 0, col: 2 });
});

test('0 como movimiento vs 0 como parte de conteo 10l', () => {
  const s = createState({ lines: ['0123456789abcdef'], cursor: { row: 0, col: 0 } });
  const moved = applySequence(s, ['1', '0', 'l']);
  assert.deepEqual(moved.cursor, { row: 0, col: 10 });

  const zero = applyKey(moved, '0');
  assert.deepEqual(zero.cursor, { row: 0, col: 0 });
});

test('palabras w b e y palabras grandes W B E', () => {
  const s = createState({
    lines: ['curl https://example.com/a/b --ok'],
    cursor: { row: 0, col: 0 },
  });
  assert.deepEqual(applySequence(s, ['W']).cursor, { row: 0, col: 5 });
  assert.deepEqual(applySequence(s, ['2', 'W']).cursor, { row: 0, col: 29 });
  assert.deepEqual(applySequence(s, ['2', 'W', 'B']).cursor, { row: 0, col: 5 });
  assert.deepEqual(applySequence(s, ['e']).cursor, { row: 0, col: 3 });
  assert.deepEqual(applySequence(s, ['W', 'E']).cursor, { row: 0, col: 27 });
});

test('f F t T y repetición con ; y ,', () => {
  const s = createState({
    lines: ['a, b, c, d'],
    cursor: { row: 0, col: 0 },
  });
  assert.deepEqual(applySequence(s, ['f', ',']).cursor, { row: 0, col: 1 });
  assert.deepEqual(applySequence(s, ['f', ',', ';']).cursor, { row: 0, col: 4 });
  assert.deepEqual(applySequence(s, ['f', ',', ';', ';', ',']).cursor, { row: 0, col: 4 });
  assert.deepEqual(applySequence(s, ['t', ',']).cursor, { row: 0, col: 0 });
  assert.deepEqual(applySequence(s, ['$', 'F', ',']).cursor, { row: 0, col: 7 });
  assert.deepEqual(applySequence(s, ['$', 'T', ',']).cursor, { row: 0, col: 8 });
});

test('párrafos { } y emparejamiento multilínea %', () => {
  const s = createState({
    lines: ['fn() {', '  const x = (1 + 2);', '}', '', 'next() {}'],
    cursor: { row: 0, col: 5 },
  });
  assert.deepEqual(applyKey(s, '%').cursor, { row: 2, col: 0 });
  assert.deepEqual(applyKey(s, '}').cursor, { row: 3, col: 0 });
  assert.deepEqual(applySequence(s, ['G', '{']).cursor, { row: 3, col: 0 });
});

test('cw respeta el espacio posterior igual que Vim real', () => {
  const s = createState({
    lines: ['const old value = 1;'],
    cursor: { row: 0, col: 6 },
  });
  const res = applySequence(s, ['c', 'w', 'n', 'e', 'w', 'Escape']);
  assert.deepEqual(res.lines, ['const new value = 1;']);
  assert.equal(res.mode, 'NORMAL');
});

test('operadores doblados dd yy p P y D C', () => {
  const s = createState({
    lines: ['uno', 'dos', 'tres'],
    cursor: { row: 0, col: 0 },
  });
  assert.deepEqual(applySequence(s, ['d', 'd', 'p']).lines, ['dos', 'uno', 'tres']);
  assert.deepEqual(applySequence(s, ['y', 'y', 'p']).lines, ['uno', 'uno', 'dos', 'tres']);
  assert.deepEqual(applySequence(s, ['D']).lines, ['', 'dos', 'tres']);
  assert.deepEqual(applySequence(s, ['C', 'x', 'Escape']).lines, ['x', 'dos', 'tres']);
});

test('text objects iw aw i" a" i( a[ i{ it', () => {
  const q = createState({ lines: ['const a = "hello world";'], cursor: { row: 0, col: 0 } });
  assert.deepEqual(applySequence(q, ['c', 'i', '"', 'o', 'k', 'Escape']).lines, ['const a = "ok";']);
  assert.deepEqual(applySequence(q, ['d', 'a', '"']).lines, ['const a = ;']);

  const p = createState({ lines: ['fn(a, b) + [1, 2]'], cursor: { row: 0, col: 4 } });
  assert.deepEqual(applySequence(p, ['d', 'i', '(']).lines, ['fn() + [1, 2]']);
  assert.deepEqual(applySequence(p, ['f', '1', 'd', 'a', '[']).lines, ['fn(a, b) + ']);

  const b = createState({ lines: ['{', '  a: 1,', '  b: 2', '}'], cursor: { row: 1, col: 3 } });
  assert.deepEqual(applySequence(b, ['d', 'i', '{']).lines, ['{', '}']);

  const t = createState({ lines: ['<div><span>hola</span></div>'], cursor: { row: 0, col: 12 } });
  assert.deepEqual(applySequence(t, ['c', 'i', 't', 'o', 'k', 'Escape']).lines, ['<div><span>ok</span></div>']);

  const w = createState({ lines: ['uno dos tres'], cursor: { row: 0, col: 5 } });
  assert.deepEqual(applySequence(w, ['d', 'i', 'w']).lines, ['uno  tres']);
  assert.deepEqual(applySequence(w, ['d', 'a', 'w']).lines, ['uno tres']);
});

test('undo / redo (u / Ctrl+r) y dot repeat (.)', () => {
  const s = createState({
    lines: ['// a', '// b', '// c'],
    cursor: { row: 0, col: 0 },
  });
  const after = applySequence(s, ['d', 'w', 'j', '.', 'j', '.']);
  assert.deepEqual(after.lines, ['a', 'b', 'c']);
  assert.equal(after.countKeystrokes, 6); // d w j . j .

  const undone = applyKey(after, 'u');
  assert.deepEqual(undone.lines, ['a', 'b', '// c']);

  const redone = applyKey(undone, 'Ctrl+r');
  assert.deepEqual(redone.lines, ['a', 'b', 'c']);
});

test('búsqueda /, ?, n, N, * y #', () => {
  const s = createState({
    lines: ['foo = 1', 'bar = 2', 'foo = 3'],
    cursor: { row: 0, col: 0 },
  });
  const found = applySequence(s, ['/', 'f', 'o', 'o', 'Enter']);
  assert.deepEqual(found.cursor, { row: 2, col: 0 });
  assert.deepEqual(applyKey(found, 'n').cursor, { row: 0, col: 0 });
  assert.deepEqual(applyKey(found, 'N').cursor, { row: 0, col: 0 });

  const star = applyKey(s, '*');
  assert.deepEqual(star.cursor, { row: 2, col: 0 });
});

test('modo visual y visual line con indentación >', () => {
  const s = createState({
    lines: ['if x:', 'a()', 'b()'],
    cursor: { row: 1, col: 0 },
  });
  const indented = applySequence(s, ['V', 'j', '>']);
  assert.deepEqual(indented.lines, ['if x:', '  a()', '  b()']);

  const dedented = applySequence(indented, ['V', 'j', '<']);
  assert.deepEqual(dedented.lines, ['if x:', 'a()', 'b()']);
});

test('bloqueo de flechas en modo estricto', () => {
  const s = createState({ lines: ['hola'], cursor: { row: 0, col: 0 } });
  const blocked = applyKey(s, 'ArrowRight', { strictMode: true });
  assert.deepEqual(blocked.cursor, { row: 0, col: 0 });
  assert.equal(blocked.lastEvent.coachSignal, 'arrow_blocked');
  assert.equal(blocked.countKeystrokes, 0);

  const allowed = applyKey(s, 'ArrowRight', { strictMode: false });
  assert.deepEqual(allowed.cursor, { row: 0, col: 1 });
});

test('movimiento _ (igual que ^, con conteo y operador)', () => {
  const s = createState({
    lines: ['  uno', '    dos', '  tres'],
    cursor: { row: 0, col: 4 },
  });
  assert.deepEqual(applyKey(s, '_').cursor, { row: 0, col: 2 });
  assert.deepEqual(applySequence(s, ['2', '_']).cursor, { row: 1, col: 4 });
  assert.deepEqual(applySequence(s, ['d', '_']).lines, ['    dos', '  tres']);
});

test('normalizeKeyboardEvent resuelve dead keys ES/Intl y AltGr', () => {
  assert.deepEqual(
    normalizeKeyboardEvent({ key: 'Dead', code: 'BracketLeft', shiftKey: true }, 'NORMAL'),
    { key: '^', fromDeadKey: true }
  );
  assert.deepEqual(
    normalizeKeyboardEvent({ key: 'Dead', code: 'Digit6', shiftKey: true }, 'NORMAL'),
    { key: '^', fromDeadKey: true }
  );
  assert.deepEqual(
    normalizeKeyboardEvent({ key: 'Dead', code: 'Digit4', altKey: true, ctrlKey: true }, 'NORMAL'),
    { key: '~', fromDeadKey: true }
  );
  assert.deepEqual(
    normalizeKeyboardEvent({ key: 'Dead', code: 'Backquote', shiftKey: true }, 'NORMAL'),
    { key: '~', fromDeadKey: true }
  );
  // AltGr emulado como Ctrl+Alt para { en teclado español
  assert.deepEqual(
    normalizeKeyboardEvent({ key: '{', code: 'Quote', ctrlKey: true, altKey: true }, 'NORMAL'),
    { key: '{', fromDeadKey: false }
  );
  // En INSERT no intercepta teclas muertas (para poder escribir tildes á, é, etc.)
  assert.equal(
    normalizeKeyboardEvent({ key: 'Dead', code: 'BracketLeft', shiftKey: true }, 'INSERT'),
    null
  );
});
