import test from 'node:test';
import assert from 'node:assert/strict';
import { applyKey, createState } from '../src/engine/vimEngine.js';
import { checkGoal, LEVELS, WORLDS } from '../src/content/campaign.js';
import { DRILL_CATEGORIES, generateDrill, pickSmartCategory } from '../src/content/drills.js';

function runSolution(level) {
  let state = createState({
    lines: level.initialLines,
    cursor: level.initialCursor || { row: 0, col: 0 },
  });

  // Asegurar que el estado inicial NO resuelve ya el reto
  const initCheck = checkGoal(level, state, { checkpointIndex: 0 });
  assert.equal(
    initCheck.completed,
    false,
    `El nivel "${level.id}" ya empieza resuelto.`
  );

  let checkpointIndex = 0;
  let completed = false;

  for (const key of level.optimalSolution.keys) {
    state = applyKey(state, key, { strictMode: true });
    const res = checkGoal(level, state, { checkpointIndex });
    checkpointIndex = res.nextCheckpointIndex;
    if (res.completed) {
      completed = true;
      break;
    }
  }

  return { state, completed, checkpointIndex };
}

test('campaña tiene 7 mundos, 38 niveles con IDs únicos y par exacto', () => {
  assert.equal(WORLDS.length, 7);
  assert.equal(LEVELS.length, 38);

  const ids = new Set();
  for (const lvl of LEVELS) {
    assert.ok(!ids.has(lvl.id), `ID duplicado: ${lvl.id}`);
    ids.add(lvl.id);
    assert.ok(lvl.optimalSolution?.keys?.length > 0, `Sin optimalSolution: ${lvl.id}`);
    assert.equal(lvl.par, lvl.optimalSolution.keys.length, `Par desalineado en ${lvl.id}`);
  }
});

test('cada uno de los 38 niveles es resoluble por su optimalSolution dentro del Par', () => {
  const failures = [];
  for (const level of LEVELS) {
    const { state, completed } = runSolution(level);
    if (!completed) {
      failures.push(
        `${level.id} (${level.title}) con [${level.optimalSolution.keys.join(' ')}]: cursor=${JSON.stringify(state.cursor)}, mode=${state.mode}, lines=${JSON.stringify(state.lines)}`
      );
    } else if (state.countKeystrokes > level.par) {
      failures.push(`${level.id}: pulsaciones ${state.countKeystrokes} > par ${level.par}`);
    }
  }
  assert.equal(failures.length, 0, `Niveles fallidos (${failures.length}):\n- ${failures.join('\n- ')}`);
});

test('generador procedural: 30 drills aleatorios (5 por categoría) son resolubles en Par', () => {
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (const cat of DRILL_CATEGORIES) {
    for (let i = 0; i < 5; i++) {
      const drill = generateDrill(cat.id, rng);
      const { state, completed } = runSolution(drill);
      assert.equal(
        completed,
        true,
        `Drill ${cat.id} #${i} falló con [${drill.optimalSolution.keys.join(' ')}]. Cursor: ${JSON.stringify(state.cursor)}, líneas: ${JSON.stringify(state.lines)}`
      );
      assert.ok(state.countKeystrokes <= drill.par);
    }
  }

  const smart = pickSmartCategory(
    {
      byCategory: {
        navigation: { solved: 10, parHits: 10, warnings: 0 },
        find: { solved: 5, parHits: 0, warnings: 8 },
      },
    },
    () => 0.99
  );
  assert.ok(DRILL_CATEGORIES.some((c) => c.id === smart));
});
