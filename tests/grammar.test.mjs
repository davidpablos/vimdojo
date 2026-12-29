import test from 'node:test';
import assert from 'node:assert/strict';
import { applyKey, applySequence, createState } from '../src/engine/vimEngine.js';
import { parseGrammar } from '../src/engine/grammar.js';

test('parseGrammar detecta estados pendientes d, 2d, ci, f, g y VISUAL', () => {
  const base = createState({ lines: ['const x = "hola";'] });

  const gD = parseGrammar(applyKey(base, 'd'));
  assert.equal(gD.slots.operator.key, 'd');
  assert.ok(gD.quickSuggestions.includes('dd'));

  const g2D = parseGrammar(applySequence(base, ['2', 'd']));
  assert.equal(g2D.slots.count.key, '2');
  assert.equal(g2D.slots.operator.key, 'd');

  const gCi = parseGrammar(applySequence(base, ['c', 'i']));
  assert.equal(gCi.slots.operator.key, 'c');
  assert.equal(gCi.slots.modifier.key, 'i');
  assert.ok(gCi.quickSuggestions.includes('ci"'));

  const gF = parseGrammar(applyKey(base, 'f'));
  assert.equal(gF.slots.motion.key, 'f');

  const gG = parseGrammar(applyKey(base, 'g'));
  assert.equal(gG.slots.motion.key, 'g');

  const gVis = parseGrammar(applySequence(base, ['v', 'l', 'l']));
  assert.equal(gVis.slots.operator.key, 'v');
  assert.ok(gVis.previewRange);
  assert.deepEqual(gVis.previewRange.start, { row: 0, col: 0 });
  assert.deepEqual(gVis.previewRange.end, { row: 0, col: 2 });
});
