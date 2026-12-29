/**
 * Generador procedural de Drills (práctica infinita) ponderado por puntos débiles.
 * Todos los drills generados incluyen optimalSolution verificable contra VimEngine.
 */

export const DRILL_CATEGORIES = [
  { id: 'navigation', name: 'Navegación', keys: 'hjkl 0 $ G gg' },
  { id: 'words', name: 'Palabras', keys: 'w b e W B E' },
  { id: 'find', name: 'Francotirador', keys: 'f F t T ; ,' },
  { id: 'editing', name: 'Edición', keys: 'r x A I' },
  { id: 'operators', name: 'Operadores', keys: 'dw dd cw D' },
  { id: 'textObjects', name: 'Text Objects', keys: 'diw ci" ci(' },
];

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function randInt(min, max, rng) {
  return min + Math.floor(rng() * (max - min + 1));
}

/**
 * Elige una categoría dando más peso a las menos practicadas,
 * con menor tasa de Par o más avisos del Coach.
 */
export function pickSmartCategory(drillStats = {}, rng = Math.random) {
  const byCat = drillStats.byCategory || {};
  const weights = DRILL_CATEGORIES.map((cat) => {
    const stat = byCat[cat.id] || { solved: 0, parHits: 0, warnings: 0 };
    if (stat.solved === 0) return { id: cat.id, weight: 4 };
    const parRatio = stat.parHits / Math.max(1, stat.solved);
    const weakness = (1 - parRatio) * 3 + Math.min(3, stat.warnings * 0.5) + 1;
    return { id: cat.id, weight: weakness };
  });

  const total = weights.reduce((acc, item) => acc + item.weight, 0);
  let roll = rng() * total;
  for (const item of weights) {
    roll -= item.weight;
    if (roll <= 0) return item.id;
  }
  return weights[0].id;
}

function buildNavigationDrill(rng) {
  const totalLines = 7;
  const startRow = randInt(0, 2, rng);
  const delta = randInt(2, 4, rng);
  const targetRow = Math.min(totalLines - 1, startRow + delta);
  const words = ['nodo', 'puerto', 'token', 'ruta', 'clave', 'cache', 'sello'];
  const lines = Array.from({ length: totalLines }, (_, i) => `const ${words[i]} = ${10 + i * 7};`);
  const endCol = lines[targetRow].length - 1;
  const keys = [String(delta), 'j', '$'];

  return {
    id: `drill-nav-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'navigation',
    title: 'Drill: Salto vertical + frontera',
    language: 'js',
    filename: 'drill_nav.js',
    teaches: [`${delta}j`, '$'],
    brief: `Baja ${delta} líneas de un solo golpe con ${delta}j y salta al final con $.`,
    hints: [`Usa ${delta}j en lugar de pulsar j repetidamente.`],
    initialLines: lines,
    initialCursor: { row: startRow, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: targetRow, col: 0 },
        { row: targetRow, col: endCol },
      ],
    },
    optimalSolution: {
      keys,
      display: `${delta}j $`,
      explanation: `Un conteo ${delta}j seguido de $ cruza el archivo en solo ${keys.length} teclas.`,
    },
    par: keys.length,
  };
}

function buildWordsDrill(rng) {
  const pool = ['uno', 'dos', 'tres', 'dojo', 'vim', 'arco', 'sol', 'mar', 'luz', 'red'];
  const picked = [pick(pool, rng), pick(pool, rng), pick(pool, rng), pick(pool, rng)];
  const line = `${picked[0]} ${picked[1]} ${picked[2]} ${picked[3]}`;
  const targetWordIdx = randInt(2, 3, rng);
  let targetCol = 0;
  for (let i = 0; i < targetWordIdx; i++) {
    targetCol += picked[i].length + 1;
  }
  const keys = [String(targetWordIdx), 'w'];

  return {
    id: `drill-words-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'words',
    title: 'Drill: Conteo de palabras',
    language: 'txt',
    filename: 'drill_words.txt',
    teaches: [`${targetWordIdx}w`],
    brief: `Salta al inicio de "${picked[targetWordIdx]}" usando un solo conteo con w.`,
    hints: [`Pulsa ${targetWordIdx} y luego w.`],
    initialLines: [line],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [{ row: 0, col: targetCol }],
    },
    optimalSolution: {
      keys,
      display: `${targetWordIdx}w`,
      explanation: `${targetWordIdx}w salta exactamente ${targetWordIdx} palabras en 2 pulsaciones.`,
    },
    par: keys.length,
  };
}

function buildFindDrill(rng) {
  const chars = [':', '=', '@', '#', ';'];
  const ch = pick(chars, rng);
  const left = pick(['host', 'user', 'path', 'role'], rng);
  const right = pick(['dojo', 'ninja', 'root', 'dev'], rng);
  const line = `const cfg = "${left} ${ch} ${right}";`;
  const targetCol = line.indexOf(ch);
  const keys = ['f', ch];

  return {
    id: `drill-find-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'find',
    title: `Drill: Francotirador f${ch}`,
    language: 'js',
    filename: 'drill_find.js',
    teaches: ['f', ch],
    brief: `Aterriza directamente sobre "${ch}" usando f${ch}.`,
    hints: [`Pulsa f y luego ${ch}.`],
    initialLines: [line],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [{ row: 0, col: targetCol }],
    },
    optimalSolution: {
      keys,
      display: `f${ch}`,
      explanation: `f${ch} cruza toda la línea sin pulsar l.`,
    },
    par: keys.length,
  };
}

function buildEditingDrill(rng) {
  const oldDigit = String(randInt(1, 5, rng));
  const newDigit = String(randInt(6, 9, rng));
  const key = pick(['port', 'code', 'tier', 'lvl'], rng);
  const line = `${key} = ${oldDigit}`;
  const expected = `${key} = ${newDigit};`;
  const keys = ['$', 'r', newDigit, 'a', ';', 'Escape'];

  return {
    id: `drill-edit-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'editing',
    title: 'Drill: Reemplazar y cerrar línea',
    language: 'js',
    filename: 'drill_edit.js',
    teaches: ['$', 'r', 'a'],
    brief: `Cambia el dígito "${oldDigit}" por "${newDigit}" y añade ";" al final.`,
    hints: ['Usa $, r<dígito>, a; y Esc.'],
    initialLines: [line],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [expected],
    },
    optimalSolution: {
      keys,
      display: `$r${newDigit}a;<Esc>`,
      explanation: 'r reemplaza sin salir de NORMAL; a añade al final.',
    },
    par: keys.length,
  };
}

function buildOperatorsDrill(rng) {
  const junk = pick(['viejo', 'temp', 'debug', 'extra'], rng);
  const keep = pick(['activo', 'listo', 'final', 'prod'], rng);
  const line = `const estado = ${junk} ${keep};`;
  const expected = `const estado = ${keep};`;
  const startCol = line.indexOf(junk);
  const keys = ['d', 'w'];

  return {
    id: `drill-op-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'operators',
    title: 'Drill: Borrar palabra sobrante',
    language: 'js',
    filename: 'drill_op.js',
    teaches: ['d', 'w'],
    brief: `Elimina "${junk} " de un solo golpe.`,
    hints: ['Usa dw desde el inicio de la palabra.'],
    initialLines: [line],
    initialCursor: { row: 0, col: startCol },
    goal: {
      type: 'text',
      expectedLines: [expected],
    },
    optimalSolution: {
      keys,
      display: 'dw',
      explanation: 'dw borra la palabra y su espacio posterior en 2 teclas.',
    },
    par: keys.length,
  };
}

function buildTextObjectsDrill(rng) {
  const oldVal = pick(['antiguo', 'pendiente', 'temporal', 'sin_definir'], rng);
  const newVal = pick(['ok', 'go', 'on', 'up'], rng);
  const prop = pick(['modo', 'estado', 'tema', 'rango'], rng);
  const line = `{ "${prop}": "${oldVal}" }`;
  const expected = `{ "${prop}": "${newVal}" }`;
  const insideCol = line.lastIndexOf(oldVal) + Math.floor(oldVal.length / 2);
  const keys = ['c', 'i', '"', ...newVal.split(''), 'Escape'];

  return {
    id: `drill-to-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'textObjects',
    title: 'Drill: Cambiar dentro de comillas',
    language: 'json',
    filename: 'drill_obj.json',
    teaches: ['c', 'i', '"'],
    brief: `Reemplaza el valor entre comillas por "${newVal}" usando ci".`,
    hints: ['ci" borra el interior de las comillas y te deja listo para escribir.'],
    initialLines: [line],
    initialCursor: { row: 0, col: insideCol },
    goal: {
      type: 'text',
      expectedLines: [expected],
    },
    optimalSolution: {
      keys,
      display: `ci"${newVal}<Esc>`,
      explanation: 'Con ci" no importa en qué letra del string esté el cursor.',
    },
    par: keys.length,
  };
}

/**
 * Genera un reto aleatorio en la categoría solicitada.
 */
export function generateDrill(category = 'navigation', rng = Math.random) {
  switch (category) {
    case 'words':
      return buildWordsDrill(rng);
    case 'find':
      return buildFindDrill(rng);
    case 'editing':
      return buildEditingDrill(rng);
    case 'operators':
      return buildOperatorsDrill(rng);
    case 'textObjects':
      return buildTextObjectsDrill(rng);
    case 'navigation':
    default:
      return buildNavigationDrill(rng);
  }
}
