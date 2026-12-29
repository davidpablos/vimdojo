import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLDS } from '../src/content/campaign.js';
import { DRILL_CATEGORIES, generateDrill } from '../src/content/drills.js';
import { analyzeKeystroke, evaluateAttempt } from '../src/engine/coach.js';
import { parseGrammar } from '../src/engine/grammar.js';
import { applySequence, createState } from '../src/engine/vimEngine.js';
import { LEVELS_EN, WORLDS_EN } from '../src/i18n/campaignEn.js';
import { localizeLevel, localizeWorld } from '../src/i18n/i18n.js';

test('i18n: los 7 mundos tienen traducción completa al inglés', () => {
  for (const world of WORLDS) {
    assert.ok(WORLDS_EN[world.id], `Falta traducción EN para mundo ${world.id}`);
    const en = localizeWorld(world, 'en');
    assert.ok(en.name && en.name.length > 0);
    assert.ok(en.subtitle && en.subtitle.length > 0);
    assert.notEqual(en.name, world.name);
  }
});

test('i18n: los 38 niveles tienen traducción EN y no alteran la mecánica', () => {
  for (const lvl of LEVELS) {
    const tr = LEVELS_EN[lvl.id];
    assert.ok(tr, `Falta traducción EN para nivel ${lvl.id}`);
    assert.ok(tr.title && tr.brief && Array.isArray(tr.hints) && tr.hints.length > 0 && tr.explanation);

    const en = localizeLevel(lvl, 'en');
    assert.equal(en.title, tr.title);
    assert.deepEqual(en.initialLines, lvl.initialLines);
    assert.deepEqual(en.goal, lvl.goal);
    assert.deepEqual(en.optimalSolution.keys, lvl.optimalSolution.keys);
    assert.equal(en.par, lvl.par);
  }
});

test('i18n: grammar, coach y drills responden en inglés y español', () => {
  const s = applySequence(createState({ lines: ['const x = "hi";'] }), ['c', 'i']);
  const gEs = parseGrammar(s, 'es');
  const gEn = parseGrammar(s, 'en');
  assert.equal(gEs.slots.operator.label, 'Cambiar');
  assert.equal(gEn.slots.operator.label, 'Change');
  assert.equal(gEn.slots.modifier.label, 'inside');

  const arrow = [{ key: 'ArrowDown', mode: 'NORMAL', valid: false, eventType: 'arrow_blocked' }];
  assert.match(analyzeKeystroke(arrow, arrow[0], 'en').title, /No arrow keys/);
  assert.match(analyzeKeystroke(arrow, arrow[0], 'es').title, /Sin flechas/);

  assert.equal(evaluateAttempt({ keystrokes: 4, par: 4, warnings: [] }, 'en').rankLabel, 'Par Master');
  assert.equal(evaluateAttempt({ keystrokes: 4, par: 4, warnings: [] }, 'es').rankLabel, 'Maestro del Par');

  let seed = 7;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (const cat of DRILL_CATEGORIES) {
    const dEn = generateDrill(cat.id, rng, 'en');
    assert.ok(dEn.title && dEn.brief && dEn.optimalSolution.explanation);
    assert.equal(dEn.par, dEn.optimalSolution.keys.length);
  }
});
