import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeKeystroke, evaluateAttempt } from '../src/engine/coach.js';

test('analyzeKeystroke detecta spam de hjkl, x, backspace y flecha bloqueada', () => {
  const hjkl = Array.from({ length: 4 }, () => ({ key: 'j', mode: 'NORMAL', valid: true }));
  const warnJ = analyzeKeystroke(hjkl, hjkl[3]);
  assert.equal(warnJ.code, 'hjkl_spam');

  const xs = Array.from({ length: 4 }, () => ({ key: 'x', mode: 'NORMAL', valid: true }));
  assert.equal(analyzeKeystroke(xs, xs[3]).code, 'x_spam');

  const bs = Array.from({ length: 4 }, () => ({ key: 'Backspace', mode: 'INSERT', valid: true }));
  assert.equal(analyzeKeystroke(bs, bs[3]).code, 'backspace_spam');

  const arrow = [{ key: 'ArrowDown', mode: 'NORMAL', valid: false, eventType: 'arrow_blocked' }];
  assert.equal(analyzeKeystroke(arrow, arrow[0]).code, 'arrow_key');
});

test('evaluateAttempt calcula 3, 2 y 1 estrellas correctamente', () => {
  const three = evaluateAttempt({ keystrokes: 5, par: 5, warnings: [] });
  assert.equal(three.stars, 3);
  assert.equal(three.isPar, true);

  const two = evaluateAttempt({ keystrokes: 7, par: 5, warnings: [] });
  assert.equal(two.stars, 2);

  const one = evaluateAttempt({ keystrokes: 20, par: 5, warnings: [] });
  assert.equal(one.stars, 1);
});
