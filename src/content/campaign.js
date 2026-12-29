/**
 * Campaña completa de VimDojo: 7 cinturones (mundos) y 38 niveles progresivos.
 * Cada nivel incluye optimalSolution y par = optimalSolution.keys.length,
 * verificados automáticamente en tests/campaign.test.mjs.
 */

export const WORLDS = [
  {
    id: 'white',
    name: 'Cinturón Blanco',
    subtitle: 'Movimiento base',
    beltColor: '#f2e8d5',
    accentColor: '#c9beaa',
    kanji: '白',
  },
  {
    id: 'yellow',
    name: 'Cinturón Amarillo',
    subtitle: 'Palabras y conteos',
    beltColor: '#f0b949',
    accentColor: '#9c7119',
    kanji: '黄',
  },
  {
    id: 'orange',
    name: 'Cinturón Naranja',
    subtitle: 'Francotirador en línea',
    beltColor: '#e87d35',
    accentColor: '#8c4415',
    kanji: '橙',
  },
  {
    id: 'green',
    name: 'Cinturón Verde',
    subtitle: 'Modos y edición quirúrgica',
    beltColor: '#58c27d',
    accentColor: '#24693d',
    kanji: '緑',
  },
  {
    id: 'blue',
    name: 'Cinturón Azul',
    subtitle: 'Operadores y punto mágico',
    beltColor: '#4da3c4',
    accentColor: '#1f5368',
    kanji: '青',
  },
  {
    id: 'purple',
    name: 'Cinturón Morado',
    subtitle: 'Text Objects',
    beltColor: '#d96cb0',
    accentColor: '#752d5a',
    kanji: '紫',
  },
  {
    id: 'black',
    name: 'Cinturón Negro',
    subtitle: 'Visual, búsqueda y combos',
    beltColor: '#2b2520',
    accentColor: '#f0b949',
    kanji: '黒',
  },
];

function makeLevel(def) {
  return {
    ...def,
    par: def.optimalSolution.keys.length,
  };
}

export const LEVELS = [
  // =========================================================================
  // MUNDO 1: CINTURÓN BLANCO — MOVIMIENTO BASE (5 niveles)
  // =========================================================================
  makeLevel({
    id: 'w1-1-hjkl',
    worldId: 'white',
    title: 'Primeros pasos con h j k l',
    category: 'navigation',
    language: 'bash',
    filename: 'dojo.sh',
    teaches: ['h', 'j', 'k', 'l'],
    brief: 'Olvida las flechas. Visita los 3 sellos usando únicamente h (izq), j (abajo), k (arriba) y l (der).',
    hints: [
      'j baja una línea, l mueve a la derecha.',
      'Mantén los dedos en la fila central: h j k l.',
    ],
    initialLines: [
      '#!/usr/bin/env bash',
      'echo "Paso uno"',
      'echo "Dojo"',
      'exit 0',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 1, col: 0 },
        { row: 1, col: 2 },
        { row: 2, col: 2 },
      ],
    },
    optimalSolution: {
      keys: ['j', 'l', 'l', 'j'],
      display: 'j l l j',
      explanation: 'Una pulsación por paso: baja con j, avanza dos con l l y baja con j.',
    },
  }),

  makeLevel({
    id: 'w1-2-hjkl-up-left',
    worldId: 'white',
    title: 'Regreso al origen',
    category: 'navigation',
    language: 'js',
    filename: 'mapa.js',
    teaches: ['h', 'k'],
    brief: 'Sube con k y retrocede con h para tocar las marcas en orden.',
    hints: [
      'k sube una línea; h retrocede un carácter.',
    ],
    initialLines: [
      'const norte = 1;',
      'const oeste = 2;',
      'const centro = 3;',
    ],
    initialCursor: { row: 2, col: 4 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 1, col: 4 },
        { row: 0, col: 4 },
        { row: 0, col: 2 },
      ],
    },
    optimalSolution: {
      keys: ['k', 'k', 'h', 'h'],
      display: 'k k h h',
      explanation: 'Dos subidas con k y dos pasos atrás con h.',
    },
  }),

  makeLevel({
    id: 'w1-3-line-bounds',
    worldId: 'white',
    title: 'Extremos de la línea: 0 ^ $',
    category: 'navigation',
    language: 'js',
    filename: 'config.js',
    teaches: ['0', '^', '$'],
    brief: 'Salta al final ($), luego al primer carácter no vacío (^) y por último a la columna cero (0).',
    hints: [
      '$ salta al último carácter de la línea.',
      '^ (o _ en teclado español) salta al primer carácter real ignorando la sangría.',
      '0 salta siempre a la columna 0.',
    ],
    initialLines: [
      'function iniciar() {',
      '    const puerto = 8080;',
      '}',
    ],
    initialCursor: { row: 1, col: 10 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 1, col: 23 },
        { row: 1, col: 4 },
        { row: 1, col: 0 },
      ],
    },
    optimalSolution: {
      keys: ['$', '^', '0'],
      display: '$ ^ 0',
      explanation: 'Tres saltos instantáneos en lugar de caminar con h y l.',
    },
  }),

  makeLevel({
    id: 'w1-4-doc-bounds',
    worldId: 'white',
    title: 'Cima y abismo: gg y G',
    category: 'navigation',
    language: 'conf',
    filename: 'nginx.conf',
    teaches: ['G', 'gg'],
    brief: 'Ve al final del archivo con G y vuelve arriba con gg.',
    hints: [
      'G salta a la última línea (primer carácter no vacío).',
      'gg salta a la primera línea.',
    ],
    initialLines: [
      'server {',
      '  listen 80;',
      '  server_name dojo.local;',
      '  location / {',
      '    root /var/www/vimdojo;',
      '    index index.html;',
      '  }',
      '}',
    ],
    initialCursor: { row: 1, col: 2 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 7, col: 0 },
        { row: 0, col: 0 },
      ],
    },
    optimalSolution: {
      keys: ['G', 'g', 'g'],
      display: 'G gg',
      explanation: 'G baja hasta el final al instante; gg regresa a la línea 1.',
    },
  }),

  makeLevel({
    id: 'w1-5-white-exam',
    worldId: 'white',
    title: 'Prueba Blanca: las cuatro esquinas',
    category: 'navigation',
    language: 'py',
    filename: 'esquinas.py',
    teaches: ['G', '$', 'g', '0'],
    brief: 'Toca la esquina inferior derecha, luego la superior derecha y termina en la superior izquierda.',
    hints: [
      'Combina G, $, gg y 0.',
    ],
    initialLines: [
      'HOST = "127.0.0.1"',
      'PORT = 4173',
      'DEBUG = False',
      'MODO = "dojo"',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 3, col: 12 },
        { row: 0, col: 17 },
        { row: 0, col: 0 },
      ],
    },
    optimalSolution: {
      keys: ['G', '$', 'g', 'g', '$', '0'],
      display: 'G $ gg $ 0',
      explanation: 'Salta a las esquinas con movimientos de frontera sin tocar hjkl.',
    },
  }),

  // =========================================================================
  // MUNDO 2: CINTURÓN AMARILLO — PALABRAS Y CONTEOS (6 niveles)
  // =========================================================================
  makeLevel({
    id: 'w2-1-wb',
    worldId: 'yellow',
    title: 'Saltos por palabra: w y b',
    category: 'words',
    language: 'js',
    filename: 'saludo.js',
    teaches: ['w', 'b'],
    brief: 'Avanza al inicio de cada palabra con w y retrocede con b. Las minúsculas (w, b, e) se detienen en espacios y en cualquier signo de puntuación (=, ", (, /, etc.).',
    hints: [
      'w salta al principio de la siguiente palabra.',
      'b retrocede al principio de la palabra anterior.',
    ],
    initialLines: [
      'const mensaje = "hola mundo";',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 0, col: 14 },
        { row: 0, col: 17 },
        { row: 0, col: 6 },
      ],
    },
    optimalSolution: {
      keys: ['w', 'w', 'w', 'w', 'b', 'b', 'b'],
      display: 'w w w w b b b',
      explanation: 'En Vim la puntuación (= y ") también detiene a w/b. ¡Mira 2w/3b en breve!',
    },
  }),

  makeLevel({
    id: 'w2-2-e',
    worldId: 'yellow',
    title: 'Finales de palabra: e',
    category: 'words',
    language: 'py',
    filename: 'calc.py',
    teaches: ['e'],
    brief: 'Posiciona el cursor en la última letra de cada palabra usando e.',
    hints: [
      'e salta al final de la palabra actual o siguiente.',
    ],
    initialLines: [
      'def sumar(alfa, beta):',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 0, col: 2 },
        { row: 0, col: 8 },
        { row: 0, col: 13 },
      ],
    },
    optimalSolution: {
      keys: ['e', 'e', '2', 'e'],
      display: 'e e 2e',
      explanation: 'e cae en f, luego en r, y 2e salta el paréntesis hasta la a de alfa.',
    },
  }),

  makeLevel({
    id: 'w2-3-big-words',
    worldId: 'yellow',
    title: 'Palabras GRANDES: W B E',
    category: 'words',
    language: 'bash',
    filename: 'deploy.sh',
    teaches: ['W', 'B', 'E'],
    brief: 'Las mayúsculas (W, B, E = WORD) solo se detienen en espacios, tabulaciones o saltos de línea: ignoran la puntuación (puntos, barras, guiones), a diferencia de w, b, e.',
    hints: [
      'Usa W (mayúscula) para cruzar https://api.dojo.local/v2 de un salto.',
      'B y E hacen lo mismo hacia atrás y hacia el final.',
    ],
    initialLines: [
      'curl -fsSL https://dojo.local/api/v2 --timeout 5',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 0, col: 11 },
        { row: 0, col: 37 },
        { row: 0, col: 35 },
      ],
    },
    optimalSolution: {
      keys: ['2', 'W', 'W', 'B', 'E'],
      display: '2W W B E',
      explanation: 'Con mayúsculas cruzas URLs y flags enteros en una fracción de teclas.',
    },
  }),

  makeLevel({
    id: 'w2-4-counts',
    worldId: 'yellow',
    title: 'Multiplicadores: 5j y 2w',
    category: 'navigation',
    language: 'py',
    filename: 'tareas.py',
    teaches: ['5j', '2w', '3k'],
    brief: 'Nunca pulses j cinco veces seguidas. Usa números delante de los movimientos.',
    hints: [
      'Pulsa 5 luego j para bajar 5 líneas de golpe.',
      'Activa los números relativos (REL) en la barra superior para verlo al instante.',
    ],
    initialLines: [
      't0 = "inicio"',
      't1 = "arroz"',
      't2 = "te"',
      't3 = "tinta"',
      't4 = "katana"',
      't5 = "sello final"',
      't6 = "cierre"',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 5, col: 0 },
        { row: 5, col: 6 },
        { row: 2, col: 6 },
      ],
    },
    optimalSolution: {
      keys: ['5', 'j', '3', 'w', '3', 'k'],
      display: '5j 3w 3k',
      explanation: 'Tres combos con conteo sustituyen a 11 pulsaciones manuales.',
    },
  }),

  makeLevel({
    id: 'w2-5-paragraphs-percent',
    worldId: 'yellow',
    title: 'Bloques y llaves: } { %',
    category: 'navigation',
    language: 'js',
    filename: 'bloques.js',
    teaches: ['}', '%', '{'],
    brief: 'Salta entre bloques separados por líneas vacías con } y {, y teletranspórtate entre llaves emparejadas con %.',
    hints: [
      '} salta a la siguiente línea en blanco.',
      '% encuentra el paréntesis/corchete/llave que cierra o abre el actual.',
    ],
    initialLines: [
      'function saludar(nombre) {',
      '  const msg = `Hola ${nombre}`;',
      '  return msg;',
      '}',
      '',
      'function despedir() {',
      '  return "Hasta pronto";',
      '}',
    ],
    initialCursor: { row: 0, col: 25 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 3, col: 0 },
        { row: 4, col: 0 },
        { row: 5, col: 0 },
        { row: 7, col: 0 },
      ],
    },
    optimalSolution: {
      keys: ['%', '}', 'j', 'f', '{', '%'],
      display: '% } j f{ %',
      explanation: 'Emparejas la llave de cierre con %, saltas al hueco con }, bajas, vas a { y cierras con %.',
    },
  }),

  makeLevel({
    id: 'w2-6-yellow-exam',
    worldId: 'yellow',
    title: 'Prueba Amarilla: línea exacta',
    category: 'words',
    language: 'conf',
    filename: 'ssh_config',
    teaches: ['6G', 'W', '2G'],
    brief: 'Usa <línea>G para aterrizar exactamente en la línea 6, avanza con W y vuelve a la línea 2.',
    hints: [
      '6G te lleva directo a la línea 6.',
      '2G te regresa a la línea 2.',
    ],
    initialLines: [
      'Host prod',
      '  HostName 10.0.0.14',
      '  User deployer',
      '  Port 2222',
      '  IdentityFile ~/.ssh/id_ed25519',
      '  ForwardAgent no',
      '  ServerAliveInterval 60',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 5, col: 2 },
        { row: 5, col: 15 },
        { row: 1, col: 2 },
      ],
    },
    optimalSolution: {
      keys: ['6', 'G', 'W', '2', 'G'],
      display: '6G W 2G',
      explanation: 'Saltar por número de línea + W es infinitamente más rápido que caminar.',
    },
  }),

  // =========================================================================
  // MUNDO 3: CINTURÓN NARANJA — FRANCOTIRADOR EN LÍNEA (5 niveles)
  // =========================================================================
  makeLevel({
    id: 'w3-1-f',
    worldId: 'orange',
    title: 'Mira láser: f<letra>',
    category: 'find',
    language: 'js',
    filename: 'evento.js',
    teaches: ['f'],
    brief: 'f<char> salta hacia la derecha y cae ENCIMA del primer carácter <char> en la misma línea (t<char> se detiene una columna antes).',
    hints: [
      'f( aterriza en el primer paréntesis de apertura.',
      'Luego f, aterriza en la coma y f) en el cierre.',
    ],
    initialLines: [
      'registrarEvento("login", usuario.id, ahora);',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 0, col: 15 },
        { row: 0, col: 23 },
        { row: 0, col: 42 },
      ],
    },
    optimalSolution: {
      keys: ['f', '(', 'f', ',', 'f', ')'],
      display: 'f( f, f)',
      explanation: 'Tres saltos quirúrgicos cruzan toda la línea en 6 pulsaciones.',
    },
  }),

  makeLevel({
    id: 'w3-2-t',
    worldId: 'orange',
    title: 'Justo antes: t<letra>',
    category: 'find',
    language: 'json',
    filename: 'paquete.json',
    teaches: ['t'],
    brief: 't<char> salta hacia la derecha en la misma línea y se detiene UNA posición ANTES de <char> (muy útil con operadores como ct= o dt;).',
    hints: [
      't: para antes de los dos puntos.',
      't" para antes de la siguiente comilla.',
    ],
    initialLines: [
      '  "nombre": "vimdojo-arcade",',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 0, col: 9 },
        { row: 0, col: 11 },
        { row: 0, col: 26 },
      ],
    },
    optimalSolution: {
      keys: ['t', ':', 't', '"', '2', 't', '"'],
      display: 't: t" 2t"',
      explanation: 'También puedes anteponer un conteo a t y f: 2t" salta antes de la segunda comilla.',
    },
  }),

  makeLevel({
    id: 'w3-3-FT',
    worldId: 'orange',
    title: 'Marcha atrás: F y T',
    category: 'find',
    language: 'js',
    filename: 'ruta.js',
    teaches: ['F', 'T'],
    brief: 'Mayúsculas F y T buscan hacia la IZQUIERDA: F cae encima de <char>; T se detiene una columna antes de llegar a <char> (a su derecha).',
    hints: [
      'F/ retrocede hasta la barra anterior.',
      'T: retrocede hasta justo después de los dos puntos.',
    ],
    initialLines: [
      'const endpoint = "https://dojo.local:8443/v3/stats";',
    ],
    initialCursor: { row: 0, col: 51 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 0, col: 44 },
        { row: 0, col: 37 },
        { row: 0, col: 23 },
      ],
    },
    optimalSolution: {
      keys: ['F', '/', 'T', ':', '2', 'F', ':'],
      display: 'F/ T: 2F:',
      explanation: 'F cae encima hacia atrás; T se detiene uno después; 2F: salta al segundo ":" hacia atrás.',
    },
  }),

  makeLevel({
    id: 'w3-4-semicolon-comma',
    worldId: 'orange',
    title: 'Repetición de disparo: ; y ,',
    category: 'find',
    language: 'py',
    filename: 'lista.py',
    teaches: ['f', ';', ','],
    brief: 'Tras un f/t/F/T, pulsa ; para repetir en el mismo sentido y , para invertirlo.',
    hints: [
      'Empieza con f, para ir a la primera coma.',
      'Luego ; salta a la siguiente coma y , vuelve atrás.',
    ],
    initialLines: [
      'belts = ["blanco", "amarillo", "naranja", "verde", "azul"]',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 0, col: 17 },
        { row: 0, col: 29 },
        { row: 0, col: 40 },
        { row: 0, col: 29 },
      ],
    },
    optimalSolution: {
      keys: ['f', ',', ';', ';', ','],
      display: 'f, ; ; ,',
      explanation: 'Una sola letra de búsqueda + ; y , te da control total sobre los separadores.',
    },
  }),

  makeLevel({
    id: 'w3-5-orange-exam',
    worldId: 'orange',
    title: 'Prueba Naranja: argumentos JSON',
    category: 'find',
    language: 'json',
    filename: 'server.json',
    teaches: ['j', 'f', ';', 'F'],
    brief: 'Baja a la línea del array de puertos y recorre los valores con f, ; y F.',
    hints: [
      'Baja con 2j o j j.',
      'Usa f: y ; para ir directo a los puertos.',
    ],
    initialLines: [
      '{',
      '  "host": "localhost",',
      '  "ports": [80, 443, 4173, 8080],',
      '  "tls": true',
      '}',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 2, col: 14 },
        { row: 2, col: 19 },
        { row: 2, col: 25 },
        { row: 2, col: 11 },
      ],
    },
    optimalSolution: {
      keys: ['2', 'j', 'f', ',', ';', ';', 'F', '['],
      display: '2j f, ; ; F[',
      explanation: 'Combinas movimiento vertical exacto con francotirador horizontal.',
    },
  }),

  // =========================================================================
  // MUNDO 4: CINTURÓN VERDE — MODOS Y EDICIÓN QUIRÚRGICA (6 niveles)
  // =========================================================================
  makeLevel({
    id: 'w4-1-ia',
    worldId: 'green',
    title: 'Insertar antes y después: i y a',
    category: 'editing',
    language: 'js',
    filename: 'saludo.js',
    teaches: ['i', 'a', 'Esc'],
    brief: 'Corrige la errata y añade el punto y coma final. Recuerda pulsar Esc al terminar.',
    hints: [
      'Muévete a la o de "hla" y pulsa i para insertar antes.',
      'Luego ve al final ($) y pulsa a para añadir después del último carácter.',
    ],
    initialLines: [
      'const msg = "hla"',
    ],
    initialCursor: { row: 0, col: 14 },
    goal: {
      type: 'text',
      expectedLines: [
        'const msg = "hola";',
      ],
    },
    optimalSolution: {
      keys: ['i', 'o', 'Escape', '$', 'a', ';', 'Escape'],
      display: 'io<Esc>$a;<Esc>',
      explanation: 'i inserta antes del cursor; a añade después del cursor.',
    },
  }),

  makeLevel({
    id: 'w4-2-IA',
    worldId: 'green',
    title: 'Extremos en modo Insert: I y A',
    category: 'editing',
    language: 'js',
    filename: 'export.js',
    teaches: ['I', 'A', 'Esc'],
    brief: 'Convierte la línea en export y añade el punto y coma final sin caminar por la línea.',
    hints: [
      'I salta al inicio real de la línea y entra en INSERT.',
      'A salta al final de la línea y entra en INSERT.',
    ],
    initialLines: [
      '  const version = "1.0"',
    ],
    initialCursor: { row: 0, col: 12 },
    goal: {
      type: 'text',
      expectedLines: [
        '  export const version = "1.0";',
      ],
    },
    optimalSolution: {
      keys: ['I', 'e', 'x', 'p', 'o', 'r', 't', ' ', 'Escape', 'A', ';', 'Escape'],
      display: 'Iexport <Esc>A;<Esc>',
      explanation: 'I y A ahorran moverse primero con ^ o $ antes de editar.',
    },
  }),

  makeLevel({
    id: 'w4-3-oO',
    worldId: 'green',
    title: 'Abrir líneas: o y O',
    category: 'editing',
    language: 'py',
    filename: 'saludar.py',
    teaches: ['o', 'O', 'Esc'],
    brief: 'Añade una línea arriba con O (con comentario) y una abajo con o (return).',
    hints: [
      'O abre una línea nueva ENCIMA y entra en INSERT.',
      'o abre una línea nueva DEBAJO respetando la sangría.',
    ],
    initialLines: [
      'def dojo():',
      '  pass',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [
        '# ok',
        'def dojo():',
        '  x=1',
        '  pass',
      ],
    },
    optimalSolution: {
      keys: ['O', '#', ' ', 'o', 'k', 'Escape', 'j', 'o', ' ', ' ', 'x', '=', '1', 'Escape'],
      display: 'O# ok<Esc>jo  x=1<Esc>',
      explanation: 'O y o abren líneas directamente sin tener que pulsar A + Enter.',
    },
  }),

  makeLevel({
    id: 'w4-4-xr',
    worldId: 'green',
    title: 'Cirugía rápida: x y r',
    category: 'editing',
    language: 'js',
    filename: 'bug.js',
    teaches: ['x', 'r'],
    brief: 'Sin entrar en INSERT: borra la letra sobrante con x y corrige el número con r.',
    hints: [
      'x borra el carácter bajo el cursor.',
      'r<char> reemplaza un único carácter y te mantiene en NORMAL.',
    ],
    initialLines: [
      'const portt = 4170;',
    ],
    initialCursor: { row: 0, col: 10 },
    goal: {
      type: 'text',
      expectedLines: [
        'const port = 4173;',
      ],
    },
    optimalSolution: {
      keys: ['x', 'f', '0', 'r', '3'],
      display: 'xf0r3',
      explanation: 'x borra la t extra, f0 vuela al cero y r3 lo cambia sin entrar a INSERT.',
    },
  }),

  makeLevel({
    id: 'w4-5-J-tilde',
    worldId: 'green',
    title: 'Unir y voltear: J y ~',
    category: 'editing',
    language: 'conf',
    filename: 'env.ini',
    teaches: ['J', '~'],
    brief: 'Une las dos líneas en una con J y cambia la primera letra de "dojo" a mayúscula con ~.',
    hints: [
      'J une la línea actual con la siguiente añadiendo un espacio.',
      '~ invierte mayúscula/minúscula del carácter bajo el cursor.',
    ],
    initialLines: [
      'title =',
      'dojo',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [
        'title = Dojo',
      ],
    },
    optimalSolution: {
      keys: ['J', 'l', '~'],
      display: 'Jl~',
      explanation: 'J une las líneas y deja el cursor en el espacio; l + ~ capitaliza la d.',
    },
  }),

  makeLevel({
    id: 'w4-6-green-exam',
    worldId: 'green',
    title: 'Prueba Verde: arreglar el script',
    category: 'editing',
    language: 'py',
    filename: 'fix_me.py',
    teaches: ['r', 'x', 'A', 'Esc'],
    brief: 'Corrige la errata "pritn" -> cambia el puerto a 80 y añade ":" al final del if.',
    hints: [
      'Combina f, r, j y A.',
    ],
    initialLines: [
      'if ok',
      '  port = 81',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [
        'if ok:',
        '  port = 80',
      ],
    },
    optimalSolution: {
      keys: ['A', ':', 'Escape', 'j', '$', 'r', '0'],
      display: 'A:<Esc>j$r0',
      explanation: 'A añade los dos puntos, j baja, $ salta al final y r0 reemplaza el dígito.',
    },
  }),

  // =========================================================================
  // MUNDO 5: CINTURÓN AZUL — OPERADORES Y PUNTO MÁGICO (6 niveles)
  // =========================================================================
  makeLevel({
    id: 'w5-1-dw',
    worldId: 'blue',
    title: 'Operador + movimiento: dw y db',
    category: 'operators',
    language: 'js',
    filename: 'limpiar.js',
    teaches: ['d', 'w'],
    brief: 'Borra la palabra sobrante "viejo " y "muy " usando dw.',
    hints: [
      'dw borra desde el cursor hasta el inicio de la siguiente palabra.',
      '2dw borra dos palabras de golpe.',
    ],
    initialLines: [
      'const modo = viejo activo;',
      'const nivel = muy rapido;',
    ],
    initialCursor: { row: 0, col: 13 },
    goal: {
      type: 'text',
      expectedLines: [
        'const modo = activo;',
        'const nivel = rapido;',
      ],
    },
    optimalSolution: {
      keys: ['d', 'w', 'j', 'f', 'm', 'd', 'w'],
      display: 'dwjfmdw',
      explanation: 'Operador d + movimiento w = borrar palabra entera; fm vuela directo a la siguiente.',
    },
  }),

  makeLevel({
    id: 'w5-2-dd-yy-p',
    worldId: 'blue',
    title: 'Cortar, copiar y pegar: dd yy p',
    category: 'operators',
    language: 'bash',
    filename: 'orden.sh',
    teaches: ['d', 'p'],
    brief: 'Mueve la línea "paso 2" para que quede justo debajo de "paso 1" usando dd y p.',
    hints: [
      'dd borra la línea y la guarda en el registro.',
      'p pega la línea guardada DEBAJO de la línea actual.',
    ],
    initialLines: [
      'echo "paso 2"',
      'echo "paso 1"',
      'echo "paso 3"',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [
        'echo "paso 1"',
        'echo "paso 2"',
        'echo "paso 3"',
      ],
    },
    optimalSolution: {
      keys: ['d', 'd', 'p'],
      display: 'ddp',
      explanation: 'El legendario combo ddp intercambia dos líneas adyacentes al instante.',
    },
  }),

  makeLevel({
    id: 'w5-3-cw-C-D',
    worldId: 'blue',
    title: 'Cambiar y cortar: cw, C y D',
    category: 'operators',
    language: 'js',
    filename: 'api.js',
    teaches: ['c', 'w', 'D'],
    brief: 'Cambia "old" por "new" con cw (¡observa que NO borra el espacio!) y borra el comentario con D.',
    hints: [
      'cw borra la palabra y entra directo en INSERT.',
      'D equivale a d$ (borra hasta el final de la línea).',
    ],
    initialLines: [
      'const old api = 1; // tmp',
    ],
    initialCursor: { row: 0, col: 6 },
    goal: {
      type: 'text',
      expectedLines: [
        'const new api = 1;',
      ],
    },
    optimalSolution: {
      keys: ['c', 'w', 'n', 'e', 'w', 'Escape', 'f', ';', 'l', 'D'],
      display: 'cwnew<Esc>f;lD',
      explanation: 'cw reemplaza la palabra respetando el espacio y D limpia hasta el final.',
    },
  }),

  makeLevel({
    id: 'w5-4-df-dt-ct',
    worldId: 'blue',
    title: 'Operador + Francotirador: dt y ct',
    category: 'operators',
    language: 'js',
    filename: 'url.js',
    teaches: ['c', 't', 'd', 'f'],
    brief: 'Cambia el nombre de variable "largoNombre" por "id" usando ct= y borra hasta el punto y coma.',
    hints: [
      'ct= borra hasta justo antes del "=" y entra en INSERT.',
      'dt; borra hasta justo antes del ";".',
    ],
    initialLines: [
      'let largoNombre = 42 + extra;',
    ],
    initialCursor: { row: 0, col: 4 },
    goal: {
      type: 'text',
      expectedLines: [
        'let id= 42;',
      ],
    },
    optimalSolution: {
      keys: ['c', 't', '=', 'i', 'd', 'Escape', 'f', '2', 'l', 'd', 't', ';'],
      display: 'ct=id<Esc>f2ldt;',
      explanation: 'Combinar operadores con f/t te permite editar tramos exactos sin contar letras.',
    },
  }),

  makeLevel({
    id: 'w5-5-dot-repeat',
    worldId: 'blue',
    title: 'El punto mágico: .',
    category: 'operators',
    language: 'js',
    filename: 'items.js',
    teaches: ['.'],
    brief: 'Borra el comentario inicial "// TODO " de las tres líneas haciendo el cambio una vez y repitiendo con .',
    hints: [
      'En la primera línea usa 2dw o dfO… mejor d2w en la primera línea.',
      'Luego baja con j y pulsa . en cada una: ¡1 sola tecla!',
    ],
    initialLines: [
      '// TODO uno',
      '// TODO dos',
      '// TODO tres',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [
        'uno',
        'dos',
        'tres',
      ],
    },
    optimalSolution: {
      keys: ['d', '2', 'w', 'j', '.', 'j', '.'],
      display: 'd2wj.j.',
      explanation: 'El punto (.) repite el último cambio entero. Es el superpoder nº1 de Vim.',
    },
  }),

  makeLevel({
    id: 'w5-6-blue-exam',
    worldId: 'blue',
    title: 'Prueba Azul: duplicar y borrar',
    category: 'operators',
    language: 'py',
    filename: 'logs.py',
    teaches: ['y', 'p', 'd'],
    brief: 'Borra la línea de error obsoleta y duplica la línea info justo debajo.',
    hints: [
      'dd borra la línea; yy copia la línea y p la pega debajo.',
    ],
    initialLines: [
      'print("error")',
      'print("info")',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [
        'print("info")',
        'print("info")',
      ],
    },
    optimalSolution: {
      keys: ['d', 'd', 'y', 'y', 'p'],
      display: 'ddyyp',
      explanation: 'Cinco teclas para reestructurar líneas enteras sin ratón ni selección.',
    },
  }),

  // =========================================================================
  // MUNDO 6: CINTURÓN MORADO — TEXT OBJECTS (5 niveles)
  // =========================================================================
  makeLevel({
    id: 'w6-1-diw-ciw',
    worldId: 'purple',
    title: 'Palabra interna: diw y ciw',
    category: 'textObjects',
    language: 'js',
    filename: 'refactor.js',
    teaches: ['c', 'i', 'w', 'd'],
    brief: 'En Text Objects, i (inner) afecta solo el interior y a (around) incluye espacio/delimitadores. Cambia "antiguo" por "nuevo" con ciw y borra "tmp" con diw (estés en la letra que estés).',
    hints: [
      'diw = delete inner word (funciona en cualquier letra de la palabra).',
      'ciw = change inner word.',
    ],
    initialLines: [
      'const antiguo = "tmp";',
    ],
    initialCursor: { row: 0, col: 9 },
    goal: {
      type: 'text',
      expectedLines: [
        'const nuevo = "";',
      ],
    },
    optimalSolution: {
      keys: ['c', 'i', 'w', 'n', 'u', 'e', 'v', 'o', 'Escape', 'f', 'm', 'd', 'i', 'w'],
      display: 'ciwnuevo<Esc>fmdiw',
      explanation: 'Los text objects funcionan estés donde estés dentro de la palabra.',
    },
  }),

  makeLevel({
    id: 'w6-2-quotes',
    worldId: 'purple',
    title: 'Dentro y alrededor de comillas: ci" y da"',
    category: 'textObjects',
    language: 'json',
    filename: 'tema.json',
    teaches: ['c', 'i', '"', 'a'],
    brief: 'Reemplaza el valor de las comillas por "urushi" con ci", estés o no dentro de ellas.',
    hints: [
      'Vim busca el siguiente par de comillas en la línea automáticamente si estás fuera.',
      'ci" borra el contenido dentro de "..." y te mete en INSERT.',
    ],
    initialLines: [
      '{ "palette": "default_dark_template" }',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [
        '{ "palette": "default_dark_template" }'.replace('palette', 'urushi'),
      ],
    },
    optimalSolution: {
      keys: ['c', 'i', '"', 'u', 'r', 'u', 's', 'h', 'i', 'Escape'],
      display: 'ci"urushi<Esc>',
      explanation: 'Desde la columna 0, ci" salta directo a las primeras comillas y sustituye su interior.',
    },
  }),

  makeLevel({
    id: 'w6-3-parens-brackets',
    worldId: 'purple',
    title: 'Paréntesis y corchetes: ci( y da[',
    category: 'textObjects',
    language: 'js',
    filename: 'args.js',
    teaches: ['c', 'i', '(', 'd', 'a', '['],
    brief: 'Vacía y cambia los argumentos de la llamada a "x, y" con ci( y elimina los corchetes enteros con da[.',
    hints: [
      'ci( actúa dentro de (...).',
      'da[ borra tanto el contenido como los propios corchetes [ ].',
    ],
    initialLines: [
      'dibujar(a, b, c) + [1, 2];',
    ],
    initialCursor: { row: 0, col: 10 },
    goal: {
      type: 'text',
      expectedLines: [
        'dibujar(x) + ;',
      ],
    },
    optimalSolution: {
      keys: ['c', 'i', '(', 'x', 'Escape', 'f', '1', 'd', 'a', '['],
      display: 'ci(x<Esc>f1da[',
      explanation: 'i = inner (solo interior), a = around (incluye delimitadores).',
    },
  }),

  makeLevel({
    id: 'w6-4-braces',
    worldId: 'purple',
    title: 'Llaves multilínea: di{ y ci{',
    category: 'textObjects',
    language: 'js',
    filename: 'obj.js',
    teaches: ['c', 'i', '{'],
    brief: 'Reemplaza TODO el interior del objeto por " ok: 1 " con ci{ y une la llave final con J.',
    hints: [
      'di{ / ci{ entienden llaves anidadas en varias líneas.',
      'Luego pulsa Esc y J para unir la llave de cierre.',
    ],
    initialLines: [
      'const state = {',
      '  loading: true,',
      '  retries: 5',
      '};',
    ],
    initialCursor: { row: 1, col: 4 },
    goal: {
      type: 'text',
      expectedLines: [
        'const state = { ok: 1 };',
      ],
    },
    optimalSolution: {
      keys: ['c', 'i', '{', ' ', 'o', 'k', ':', ' ', '1', 'Escape', 'J'],
      display: 'ci{ ok: 1<Esc>J',
      explanation: 'Con ci{ colapsas un bloque entero multilínea y J sube la llave dejando un espacio limpio.',
    },
  }),

  makeLevel({
    id: 'w6-5-tags',
    worldId: 'purple',
    title: 'Prueba Morada: tags HTML (cit)',
    category: 'textObjects',
    language: 'html',
    filename: 'badge.html',
    teaches: ['c', 'i', 't'],
    brief: 'Cambia el texto dentro del <span> por "PAR!" usando cit.',
    hints: [
      'cit = change inner tag. Funciona dentro de cualquier etiqueta HTML.',
    ],
    initialLines: [
      '<div class="dojo"><span>viejo texto</span></div>',
    ],
    initialCursor: { row: 0, col: 25 },
    goal: {
      type: 'text',
      expectedLines: [
        '<div class="dojo"><span>PAR!</span></div>',
      ],
    },
    optimalSolution: {
      keys: ['c', 'i', 't', 'P', 'A', 'R', '!', 'Escape'],
      display: 'citPAR!<Esc>',
      explanation: 'Un solo cit selecciona todo el texto entre <span> y </span>.',
    },
  }),

  // =========================================================================
  // MUNDO 7: CINTURÓN NEGRO — VISUAL, BÚSQUEDA Y COMBOS (5 niveles)
  // =========================================================================
  makeLevel({
    id: 'w7-1-visual',
    worldId: 'black',
    title: 'Modo Visual: v y operadores',
    category: 'visual',
    language: 'js',
    filename: 'visual.js',
    teaches: ['v', 'e', 'd'],
    brief: 'Usa v para entrar en modo Visual, extiende con $ o f y borra el bloque con d.',
    hints: [
      'v activa la selección carácter a carácter.',
      'Mientras seleccionas, cualquier movimiento (w, e, $, %) amplía el rango.',
    ],
    initialLines: [
      'const clean = "mantener" + "borrar";',
    ],
    initialCursor: { row: 0, col: 24 },
    goal: {
      type: 'text',
      expectedLines: [
        'const clean = "mantener";',
      ],
    },
    optimalSolution: {
      keys: ['v', 't', ';', 'd'],
      display: 'vt;d',
      explanation: 'Visual te deja ver exactamente qué vas a operar antes de confirmar con d, c o y.',
    },
  }),

  makeLevel({
    id: 'w7-2-visual-line-indent',
    worldId: 'black',
    title: 'Visual Line + indentación: V y >',
    category: 'visual',
    language: 'py',
    filename: 'indent.py',
    teaches: ['V', 'j', '>'],
    brief: 'Las dos líneas bajo el if necesitan sangría. Selecciónalas con Vj y pulsa >.',
    hints: [
      'V selecciona la línea entera.',
      '> indenta las líneas seleccionadas; < desindenta.',
    ],
    initialLines: [
      'if ready:',
      'step_one()',
      'step_two()',
    ],
    initialCursor: { row: 1, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [
        'if ready:',
        '  step_one()',
        '  step_two()',
      ],
    },
    optimalSolution: {
      keys: ['V', 'j', '>'],
      display: 'Vj>',
      explanation: 'En solo 3 teclas indentas bloques completos de código.',
    },
  }),

  makeLevel({
    id: 'w7-3-search',
    worldId: 'black',
    title: 'Búsqueda en el código: / y n',
    category: 'search',
    language: 'conf',
    filename: 'app.conf',
    teaches: ['/', 'n'],
    brief: 'Busca "KEY" con /KEY<Enter>, salta a la segunda ocurrencia con n y cambia el valor a "ok".',
    hints: [
      '/KEY + Enter te lleva a la primera coincidencia.',
      'n salta a la siguiente; N vuelve a la anterior.',
    ],
    initialLines: [
      'alpha = 1',
      'KEY = "a"',
      'beta = 2',
      'gamma = 3',
      'KEY = "b"',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'checkpoints',
      targets: [
        { row: 1, col: 0 },
        { row: 4, col: 0 },
      ],
    },
    optimalSolution: {
      keys: ['/', 'K', 'E', 'Y', 'Enter', 'n'],
      display: '/KEY<Enter>n',
      explanation: 'La búsqueda con / y n vuela a través de archivos enormes en un instante.',
    },
  }),

  makeLevel({
    id: 'w7-4-star-dot',
    worldId: 'black',
    title: 'Combo maestro: * + cw + n + .',
    category: 'search',
    language: 'js',
    filename: 'rename.js',
    teaches: ['*', 'c', 'w', 'n', '.'],
    brief: 'Renombra las 2 apariciones de "foo" a "bar" usando cw, salta a la siguiente con n y repite con .',
    hints: [
      'Pulsa * sobre foo para guardarla como búsqueda y saltar a la siguiente.',
      'Usa cwbar<Esc>, luego n y . para renombrar el resto.',
    ],
    initialLines: [
      'let foo = 1;',
      'log(foo);',
    ],
    initialCursor: { row: 0, col: 4 },
    goal: {
      type: 'text',
      expectedLines: [
        'let bar = 1;',
        'log(bar);',
      ],
    },
    optimalSolution: {
      keys: ['*', 'c', 'w', 'b', 'a', 'r', 'Escape', 'n', '.'],
      display: '*cwbar<Esc>n.',
      explanation: 'El patrón favorito de los veteranos de Vim: * → cw → n → . → n → .',
    },
  }),

  makeLevel({
    id: 'w7-5-black-exam',
    worldId: 'black',
    title: 'Examen de Cinturón Negro',
    category: 'textObjects',
    language: 'js',
    filename: 'maestro.js',
    teaches: ['c', 'i', '"', 'j', '.'],
    brief: 'Actualiza el puerto a "4173", cambia el modo de "dev" a "pro" y repite el cambio en la última línea.',
    hints: [
      'Usa ci" en la primera línea para "pro".',
      'Baja con j y usa f" o r para ser ultra-eficiente.',
    ],
    initialLines: [
      'const mode = "dev";',
      'const env  = "dev";',
      'const port = 3000;',
    ],
    initialCursor: { row: 0, col: 0 },
    goal: {
      type: 'text',
      expectedLines: [
        'const mode = "pro";',
        'const env  = "pro";',
        'const port = 4173;',
      ],
    },
    optimalSolution: {
      keys: ['c', 'i', '"', 'p', 'r', 'o', 'Escape', 'j', '.', 'j', 'b', 'c', 't', ';', '4', '1', '7', '3', 'Escape'],
      display: 'ci"pro<Esc>j.jbct;4173<Esc>',
      explanation: '¡Gran maestro! Combinas text objects, punto mágico y movimientos exactos con cero desperdicio.',
    },
  }),
];

/**
 * Comprueba si el estado actual cumple el objetivo del nivel.
 * Para niveles tipo 'checkpoints', progress.checkpointIndex lleva el índice activo.
 */
export function checkGoal(level, state, progress = { checkpointIndex: 0 }) {
  const goal = level.goal;
  if (!goal) return { completed: false, almostDone: false, nextCheckpointIndex: 0 };

  if (goal.type === 'checkpoints') {
    const targets = goal.targets || [];
    let idx = progress.checkpointIndex || 0;
    const hitNew = [];
    while (idx < targets.length) {
      const t = targets[idx];
      if (state.cursor.row === t.row && state.cursor.col === t.col) {
        hitNew.push(idx);
        idx++;
      } else {
        break;
      }
    }
    return {
      completed: idx >= targets.length,
      almostDone: false,
      nextCheckpointIndex: idx,
      hitCheckpoint: hitNew.length > 0,
    };
  }

  if (goal.type === 'text') {
    const expected = goal.expectedLines || [''];
    const matches =
      state.lines.length === expected.length &&
      state.lines.every((line, i) => line === expected[i]);

    if (matches && state.mode === 'NORMAL') {
      return { completed: true, almostDone: false, nextCheckpointIndex: 0 };
    }
    if (matches && state.mode !== 'NORMAL') {
      return { completed: false, almostDone: true, nextCheckpointIndex: 0 };
    }
    return { completed: false, almostDone: false, nextCheckpointIndex: 0 };
  }

  return { completed: false, almostDone: false, nextCheckpointIndex: 0 };
}
