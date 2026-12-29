/**
 * Generador procedural de Drills (práctica infinita) ponderado por puntos débiles.
 * Bilingüe ES/EN. Todos los drills incluyen optimalSolution verificable contra VimEngine.
 */

export const DRILL_CATEGORIES = [
  { id: 'navigation', name: 'Navegación', nameEn: 'Navigation', keys: 'hjkl 0 $ G gg' },
  { id: 'words', name: 'Palabras', nameEn: 'Words', keys: 'w b e W B E' },
  { id: 'find', name: 'Francotirador', nameEn: 'Sniper', keys: 'f F t T ; ,' },
  { id: 'editing', name: 'Edición', nameEn: 'Editing', keys: 'r x A I' },
  { id: 'operators', name: 'Operadores', nameEn: 'Operators', keys: 'dw dd cw D' },
  { id: 'textObjects', name: 'Text Objects', nameEn: 'Text Objects', keys: 'diw ci" ci(' },
];

export function getDrillCategories(lang = 'es') {
  return DRILL_CATEGORIES.map((c) => ({
    ...c,
    label: lang === 'en' ? c.nameEn : c.name,
  }));
}

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function randInt(min, max, rng) {
  return min + Math.floor(rng() * (max - min + 1));
}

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

function buildNavigationDrill(rng, lang) {
  const totalLines = 7;
  const startRow = randInt(0, 2, rng);
  const delta = randInt(2, 4, rng);
  const targetRow = Math.min(totalLines - 1, startRow + delta);
  const words = ['nodo', 'puerto', 'token', 'ruta', 'clave', 'cache', 'sello'];
  const lines = Array.from({ length: totalLines }, (_, i) => `const ${words[i]} = ${10 + i * 7};`);
  const endCol = lines[targetRow].length - 1;
  const keys = [String(delta), 'j', '$'];
  const en = lang === 'en';

  return {
    id: `drill-nav-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'navigation',
    title: en ? 'Drill: Vertical jump + line end' : 'Drill: Salto vertical + frontera',
    language: 'js',
    filename: 'drill_nav.js',
    teaches: [`${delta}j`, '$'],
    brief: en
      ? `Drop ${delta} lines in one shot with ${delta}j and jump to the end with $.`
      : `Baja ${delta} líneas de un solo golpe con ${delta}j y salta al final con $.`,
    hints: [
      en
        ? `Use ${delta}j instead of hammering j repeatedly.`
        : `Usa ${delta}j en lugar de pulsar j repetidamente.`,
    ],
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
      explanation: en
        ? `A counted ${delta}j followed by $ crosses the file in just ${keys.length} keys.`
        : `Un conteo ${delta}j seguido de $ cruza el archivo en solo ${keys.length} teclas.`,
    },
    par: keys.length,
  };
}

function buildWordsDrill(rng, lang) {
  const pool = ['uno', 'dos', 'tres', 'dojo', 'vim', 'arco', 'sol', 'mar', 'luz', 'red'];
  const picked = [pick(pool, rng), pick(pool, rng), pick(pool, rng), pick(pool, rng)];
  const line = `${picked[0]} ${picked[1]} ${picked[2]} ${picked[3]}`;
  const targetWordIdx = randInt(2, 3, rng);
  let targetCol = 0;
  for (let i = 0; i < targetWordIdx; i++) {
    targetCol += picked[i].length + 1;
  }
  const keys = [String(targetWordIdx), 'w'];
  const en = lang === 'en';

  return {
    id: `drill-words-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'words',
    title: en ? 'Drill: Counted word jump' : 'Drill: Conteo de palabras',
    language: 'txt',
    filename: 'drill_words.txt',
    teaches: [`${targetWordIdx}w`],
    brief: en
      ? `Jump to the start of "${picked[targetWordIdx]}" using a single counted w motion.`
      : `Salta al inicio de "${picked[targetWordIdx]}" usando un solo conteo con w.`,
    hints: [en ? `Press ${targetWordIdx} then w.` : `Pulsa ${targetWordIdx} y luego w.`],
    initialLines: [line],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [{ row: 0, col: targetCol }],
    },
    optimalSolution: {
      keys,
      display: `${targetWordIdx}w`,
      explanation: en
        ? `${targetWordIdx}w leaps exactly ${targetWordIdx} words in 2 keystrokes.`
        : `${targetWordIdx}w salta exactamente ${targetWordIdx} palabras en 2 pulsaciones.`,
    },
    par: keys.length,
  };
}

function buildFindDrill(rng, lang) {
  const chars = [':', '=', '@', '#', ';'];
  const ch = pick(chars, rng);
  const left = pick(['host', 'user', 'path', 'role'], rng);
  const right = pick(['dojo', 'ninja', 'root', 'dev'], rng);
  const line = `const cfg = "${left} ${ch} ${right}";`;
  const targetCol = line.indexOf(ch);
  const keys = ['f', ch];
  const en = lang === 'en';

  return {
    id: `drill-find-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'find',
    title: en ? `Drill: Sniper f${ch}` : `Drill: Francotirador f${ch}`,
    language: 'js',
    filename: 'drill_find.js',
    teaches: ['f', ch],
    brief: en
      ? `Land straight on "${ch}" using f${ch}.`
      : `Aterriza directamente sobre "${ch}" usando f${ch}.`,
    hints: [en ? `Press f then ${ch}.` : `Pulsa f y luego ${ch}.`],
    initialLines: [line],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [{ row: 0, col: targetCol }],
    },
    optimalSolution: {
      keys,
      display: `f${ch}`,
      explanation: en
        ? `f${ch} crosses the whole line without touching l.`
        : `f${ch} cruza toda la línea sin pulsar l.`,
    },
    par: keys.length,
  };
}

function buildEditingDrill(rng, lang) {
  const oldDigit = String(randInt(1, 5, rng));
  const newDigit = String(randInt(6, 9, rng));
  const key = pick(['port', 'code', 'tier', 'lvl'], rng);
  const line = `${key} = ${oldDigit}`;
  const expected = `${key} = ${newDigit};`;
  const keys = ['$', 'r', newDigit, 'a', ';', 'Escape'];
  const en = lang === 'en';

  return {
    id: `drill-edit-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'editing',
    title: en ? 'Drill: Replace & close line' : 'Drill: Reemplazar y cerrar línea',
    language: 'js',
    filename: 'drill_edit.js',
    teaches: ['$', 'r', 'a'],
    brief: en
      ? `Change "${oldDigit}" to "${newDigit}" and append ";" at the end.`
      : `Cambia el dígito "${oldDigit}" por "${newDigit}" y añade ";" al final.`,
    hints: [en ? 'Use $, r<digit>, a;, and Esc.' : 'Usa $, r<dígito>, a; y Esc.'],
    initialLines: [line],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [expected],
    },
    optimalSolution: {
      keys,
      display: `$r${newDigit}a;<Esc>`,
      explanation: en
        ? 'r replaces without leaving NORMAL; a appends at the end.'
        : 'r reemplaza sin salir de NORMAL; a añade al final.',
    },
    par: keys.length,
  };
}

function buildOperatorsDrill(rng, lang) {
  const junk = pick(['viejo', 'temp', 'debug', 'extra'], rng);
  const keep = pick(['activo', 'listo', 'final', 'prod'], rng);
  const line = `const estado = ${junk} ${keep};`;
  const expected = `const estado = ${keep};`;
  const startCol = line.indexOf(junk);
  const keys = ['d', 'w'];
  const en = lang === 'en';

  return {
    id: `drill-op-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'operators',
    title: en ? 'Drill: Delete extra word' : 'Drill: Borrar palabra sobrante',
    language: 'js',
    filename: 'drill_op.js',
    teaches: ['d', 'w'],
    brief: en ? `Remove "${junk} " in one shot.` : `Elimina "${junk} " de un solo golpe.`,
    hints: [en ? 'Use dw from the start of the word.' : 'Usa dw desde el inicio de la palabra.'],
    initialLines: [line],
    initialCursor: { row: 0, col: startCol },
    goal: {
      type: 'text',
      expectedLines: [expected],
    },
    optimalSolution: {
      keys,
      display: 'dw',
      explanation: en
        ? 'dw deletes the word and its trailing space in 2 keystrokes.'
        : 'dw borra la palabra y su espacio posterior en 2 teclas.',
    },
    par: keys.length,
  };
}

function buildTextObjectsDrill(rng, lang) {
  const oldVal = pick(['antiguo', 'pendiente', 'temporal', 'sin_definir'], rng);
  const newVal = pick(['ok', 'go', 'on', 'up'], rng);
  const prop = pick(['modo', 'estado', 'tema', 'rango'], rng);
  const line = `{ "${prop}": "${oldVal}" }`;
  const expected = `{ "${prop}": "${newVal}" }`;
  const insideCol = line.lastIndexOf(oldVal) + Math.floor(oldVal.length / 2);
  const keys = ['c', 'i', '"', ...newVal.split(''), 'Escape'];
  const en = lang === 'en';

  return {
    id: `drill-to-${Math.floor(rng() * 1e6)}`,
    isDrill: true,
    category: 'textObjects',
    title: en ? 'Drill: Change inside quotes' : 'Drill: Cambiar dentro de comillas',
    language: 'json',
    filename: 'drill_obj.json',
    teaches: ['c', 'i', '"'],
    brief: en
      ? `Replace the quoted value with "${newVal}" using ci".`
      : `Reemplaza el valor entre comillas por "${newVal}" usando ci".`,
    hints: [
      en
        ? 'ci" wipes inside the quotes and puts you straight into INSERT.'
        : 'ci" borra el interior de las comillas y te deja listo para escribir.',
    ],
    initialLines: [line],
    initialCursor: { row: 0, col: insideCol },
    goal: {
      type: 'text',
      expectedLines: [expected],
    },
    optimalSolution: {
      keys,
      display: `ci"${newVal}<Esc>`,
      explanation: en
        ? 'With ci", it does not matter which character inside the string your cursor sits on.'
        : 'Con ci" no importa en qué letra del string esté el cursor.',
    },
    par: keys.length,
  };
}

export function generateDrill(category = 'navigation', rng = Math.random, lang = 'es') {
  switch (category) {
    case 'words':
      return buildWordsDrill(rng, lang);
    case 'find':
      return buildFindDrill(rng, lang);
    case 'editing':
      return buildEditingDrill(rng, lang);
    case 'operators':
      return buildOperatorsDrill(rng, lang);
    case 'textObjects':
      return buildTextObjectsDrill(rng, lang);
    case 'navigation':
    default:
      return buildNavigationDrill(rng, lang);
  }
}
