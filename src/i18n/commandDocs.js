/**
 * Bilingual (ES/EN) command reference catalog for VimDojo.
 * Single source of truth for the folded lesson guide, keycap tooltips/popovers,
 * and the tabbed Cheat Sheet modal.
 */

export const DOC_CATEGORIES = [
  { id: 'movement', labelEs: 'Movimiento', labelEn: 'Movement' },
  { id: 'words', labelEs: 'Palabras y conteos', labelEn: 'Words & counts' },
  { id: 'search', labelEs: 'Francotirador y búsqueda', labelEn: 'Sniper & search' },
  { id: 'editing', labelEs: 'Modos y edición', labelEn: 'Modes & editing' },
  { id: 'operators', labelEs: 'Operadores y punto', labelEn: 'Operators & dot' },
  { id: 'objects', labelEs: 'Text Objects', labelEn: 'Text Objects' },
  { id: 'visual', labelEs: 'Visual y utilidades', labelEn: 'Visual & extras' },
];

export const COMMAND_DOCS = [
  // =========================================================================
  // MOVEMENT
  // =========================================================================
  {
    id: 'hjkl',
    category: 'movement',
    keys: ['h', 'j', 'k', 'l'],
    display: 'h j k l',
    es: {
      title: 'Movimiento básico (fila central)',
      summary: 'h = izquierda · j = abajo · k = arriba · l = derecha. Sustituyen a las flechas para no levantar la mano.',
      contrast: 'Truco: la "j" parece una flecha hacia abajo y "l" está en el extremo derecho.',
      example: '[h]←  [j]↓  [k]↑  [l]→',
    },
    en: {
      title: 'Basic movement (home row)',
      summary: 'h = left · j = down · k = up · l = right. Replaces arrow keys so your fingers stay on the home row.',
      contrast: 'Tip: "j" looks like a downward hook and "l" sits on the far right.',
      example: '[h]←  [j]↓  [k]↑  [l]→',
    },
  },
  {
    id: '0',
    category: 'movement',
    keys: ['0'],
    display: '0',
    es: {
      title: 'Columna 0 absoluta',
      summary: 'Salta al primer carácter físico de la línea (columna 0), aunque haya espacios o sangría delante.',
      contrast: 'vs ^ / _: 0 incluye la sangría; ^ y _ la saltan y caen en el primer carácter real.',
      example: '    const x = 1;  →  [ ]   const x = 1;',
    },
    en: {
      title: 'Absolute column 0',
      summary: 'Jumps to the very first column of the line (column 0), even if there is leading indentation.',
      contrast: 'vs ^ / _: 0 stops on whitespace; ^ and _ skip indentation to the first real character.',
      example: '    const x = 1;  →  [ ]   const x = 1;',
    },
  },
  {
    id: 'caret',
    category: 'movement',
    keys: ['^', '_'],
    display: '^  (o _)',
    es: {
      title: 'Primer carácter no vacío',
      summary: 'Salta al primer carácter real de la línea ignorando espacios y tabulaciones iniciales.',
      contrast: 'En teclado español, _ (Shift + -) hace lo mismo que ^ sin ser tecla muerta. 0 va a la columna 0; I además entra en INSERT.',
      example: '    const x = 1;  →      [c]onst x = 1;',
    },
    en: {
      title: 'First non-blank character',
      summary: 'Jumps to the first real character on the line, skipping leading spaces and tabs.',
      contrast: 'vs 0: 0 goes to column 0. _ behaves like ^ on the current line (handy on non-US keyboards). I also enters INSERT.',
      example: '    const x = 1;  →      [c]onst x = 1;',
    },
  },
  {
    id: '$',
    category: 'movement',
    keys: ['$'],
    display: '$',
    es: {
      title: 'Final de línea',
      summary: 'Salta al último carácter de la línea actual.',
      contrast: 'Con operadores es inclusivo: d$ (o D) borra hasta el final incluyendo el último carácter.',
      example: 'const x = 1[;]  ← aterriza en ";"',
    },
    en: {
      title: 'End of line',
      summary: 'Jumps to the last character on the current line.',
      contrast: 'Inclusive with operators: d$ (or D) deletes through the final character.',
      example: 'const x = 1[;]  ← lands on ";"',
    },
  },
  {
    id: 'gg',
    category: 'movement',
    keys: ['gg', 'g'],
    display: 'gg  /  <n>gg',
    es: {
      title: 'Inicio del archivo (o línea N)',
      summary: 'gg te lleva a la primera línea (primer carácter no vacío). Con número delante (ej. 3gg) va a la línea 3.',
      contrast: 'vs G: gg sube al principio; G baja al final (y ambos aceptan número de línea).',
      example: 'Línea 40  →  gg  →  Línea [1]',
    },
    en: {
      title: 'Top of file (or line N)',
      summary: 'gg jumps to line 1 (first non-blank char). With a count (e.g. 3gg) it jumps directly to line 3.',
      contrast: 'vs G: gg goes to the top; G goes to the bottom (both accept a line number).',
      example: 'Line 40  →  gg  →  Line [1]',
    },
  },
  {
    id: 'G',
    category: 'movement',
    keys: ['G'],
    display: 'G  /  <n>G',
    es: {
      title: 'Final del archivo (o línea N)',
      summary: 'G sin número salta a la última línea. Con número (ej. 6G, 2G) salta exactamente a esa línea.',
      contrast: 'En código largo evita bajar con j: mira el número de línea y pulsa <n>G.',
      example: 'Línea 1  →  6G  →  Línea [6]',
    },
    en: {
      title: 'Bottom of file (or line N)',
      summary: 'G alone jumps to the last line. With a count (e.g. 6G, 2G) it leaps straight to that exact line.',
      contrast: 'On long files, skip hammering j: read the line number and press <n>G.',
      example: 'Line 1  →  6G  →  Line [6]',
    },
  },
  {
    id: 'paragraphs',
    category: 'movement',
    keys: ['{', '}'],
    display: '{  }',
    es: {
      title: 'Saltar por bloques / párrafos',
      summary: '} salta a la siguiente línea en blanco; { sube a la línea en blanco anterior.',
      contrast: 'Muy rápido para desplazarte entre funciones o bloques de configuración.',
      example: 'fn1() {...}  →  }  →  [línea vacía]  →  fn2()',
    },
    en: {
      title: 'Jump by blocks / paragraphs',
      summary: '} jumps down to the next blank line; { jumps up to the previous blank line.',
      contrast: 'Great for leaping across functions or config blocks.',
      example: 'fn1() {...}  →  }  →  [blank line]  →  fn2()',
    },
  },
  {
    id: 'percent',
    category: 'movement',
    keys: ['%'],
    display: '%',
    es: {
      title: 'Delimitador emparejado',
      summary: 'Salta entre (), [] o {} que se abren y cierran entre sí, incluso a través de varias líneas.',
      contrast: 'Si el cursor no está sobre un delimitador, busca el primero hacia adelante en la línea actual (por eso en "fn(a) {" desde col 0 casa "(" con ")").',
      example: 'if (ok) [{] ... [}]  ← % alterna entre ambos',
    },
    en: {
      title: 'Matching delimiter',
      summary: 'Jumps between paired (), [], or {}, even across multiple lines.',
      contrast: 'If the cursor is not on a bracket, Vim scans forward on the current line for the first one (so on "fn(a) {" from col 0 it matches "(" with ")").',
      example: 'if (ok) [{] ... [}]  ← % toggles between them',
    },
  },

  // =========================================================================
  // WORDS & COUNTS
  // =========================================================================
  {
    id: 'wbe',
    category: 'words',
    keys: ['w', 'b', 'e'],
    display: 'w  b  e  (word)',
    es: {
      title: 'Palabras pequeñas (word)',
      summary: 'w = inicio de la siguiente palabra · b = inicio hacia atrás · e = final de palabra. SE DETIENEN en espacios y en cualquier signo de puntuación (puntos, comas, guiones, paréntesis, barras, comillas, =, etc.).',
      contrast: 'vs W / B / E (mayúsculas): las minúsculas consideran "https://api.local" como varias palabras separadas por puntuación; las mayúsculas lo cruzan entero.',
      example: '[c]onst a [=] ["]hola["]  (cada [ ] es una parada de w)',
    },
    en: {
      title: 'Small words (word)',
      summary: 'w = next word start · b = previous word start · e = word end. They STOP at whitespace AND any punctuation (dots, commas, hyphens, parens, slashes, quotes, =, etc.).',
      contrast: 'vs W / B / E (uppercase): lowercase treats "https://api.local" as several words split by punctuation; uppercase jumps straight over it.',
      example: '[c]onst a [=] ["]hi["]  (each [ ] is a w stop)',
    },
  },
  {
    id: 'WBE',
    category: 'words',
    keys: ['W', 'B', 'E'],
    display: 'W  B  E  (WORD)',
    es: {
      title: 'Palabras GRANDES (WORD)',
      summary: 'W = inicio siguiente · B = inicio anterior · E = final. SOLO se detienen en espacios, tabulaciones o saltos de línea. Ignoran por completo la puntuación.',
      contrast: 'vs w / b / e (minúsculas): imprescindibles en URLs, rutas (/etc/nginx/conf), flags (--timeout) o nombres con puntos.',
      example: '[c]url [-f]sSL [h]ttps://a.b/v2 [--]ok  (4 paradas)',
    },
    en: {
      title: 'BIG words (WORD)',
      summary: 'W = next WORD start · B = previous WORD start · E = WORD end. They ONLY stop at spaces, tabs, or newlines — punctuation is ignored.',
      contrast: 'vs w / b / e (lowercase): ideal for URLs, paths (/etc/nginx/conf), flags (--timeout), and dotted names.',
      example: '[c]url [-f]sSL [h]ttps://a.b/v2 [--]ok  (4 stops)',
    },
  },
  {
    id: 'counts',
    category: 'words',
    keys: ['counts', '5j', '2w', '3k', '6G', '2G'],
    display: '<n> + movimiento',
    es: {
      title: 'Conteos / multiplicadores',
      summary: 'Escribe un número delante de cualquier movimiento u operador para repetirlo N veces de un golpe (ej. 5j baja 5 líneas, 3w salta 3 palabras, 2dw borra 2 palabras).',
      contrast: 'Consejo: activa REL (números relativos) para ver al instante si debes pulsar 4j o 6k. Ojo: el 0 solo es dígito detrás de otro número (10l); solo, va a columna 0.',
      example: 'j j j j j (5 teclas)  →  5j (2 teclas)',
    },
    en: {
      title: 'Counts / multipliers',
      summary: 'Prefix any motion or operator with a number to repeat it N times in one go (e.g. 5j moves down 5 lines, 3w jumps 3 words, 2dw deletes 2 words).',
      contrast: 'Tip: turn on REL (relative numbers) to read jump distances immediately. Note: 0 is only a digit after another number (10l); alone, it jumps to column 0.',
      example: 'j j j j j (5 keys)  →  5j (2 keys)',
    },
  },

  // =========================================================================
  // SNIPER & SEARCH
  // =========================================================================
  {
    id: 'f',
    category: 'search',
    keys: ['f'],
    display: 'f<char>',
    es: {
      title: 'Buscar carácter en la línea (find)',
      summary: 'Salta hacia la derecha hasta aterrizar ENCIMA del primer carácter <char> que encuentre en la misma línea.',
      contrast: 'vs t: f cae SOBRE el carácter; t se detiene UNA columna ANTES. Con operador, df, borra hasta la coma inclusive.',
      example: 'foo(a, b)  →  f,  →  foo(a[,] b)',
    },
    en: {
      title: 'Find character on line (onto)',
      summary: 'Jumps right on the current line and lands ON the first matching <char>.',
      contrast: 'vs t: f lands ON the character; t stops ONE column BEFORE it. With operators, df, deletes through the comma.',
      example: 'foo(a, b)  →  f,  →  foo(a[,] b)',
    },
  },
  {
    id: 't',
    category: 'search',
    keys: ['t'],
    display: 't<char>',
    es: {
      title: 'Ir justo antes del carácter (till)',
      summary: 'Salta hacia la derecha en la misma línea y se detiene UNA posición ANTES de <char>.',
      contrast: 'vs f: ideal con operadores (ct= o dt;) porque conserva intacto el "=" o el ";".',
      example: 'port = 80;  →  t=  →  port[ ]= 80;',
    },
    en: {
      title: 'Jump right before character (till)',
      summary: 'Jumps right on the current line and stops ONE character BEFORE <char>.',
      contrast: 'vs f: shines with operators (ct= or dt;) because it leaves the "=" or ";" untouched.',
      example: 'port = 80;  →  t=  →  port[ ]= 80;',
    },
  },
  {
    id: 'FT',
    category: 'search',
    keys: ['F', 'T'],
    display: 'F<char>  T<char>',
    es: {
      title: 'Francotirador hacia atrás (mayúsculas)',
      summary: 'F busca hacia la IZQUIERDA y cae encima de <char>. T busca hacia la IZQUIERDA y se detiene una columna DESPUÉS de <char> (justo antes de llegar).',
      contrast: 'Regla fácil: minúsculas (f/t) → derecha; mayúsculas (F/T) → izquierda. Ambos aceptan conteos como 2F:.',
      example: 'a:b:c  ←  T: desde "c"  →  a:b[:][c] (antes de ":")',
    },
    en: {
      title: 'Backward sniper (uppercase)',
      summary: 'F searches LEFT and lands ON <char>. T searches LEFT and stops one column to the RIGHT of <char> (just shy of it).',
      contrast: 'Easy rule: lowercase (f/t) → right; uppercase (F/T) → left. Both accept counts like 2F:.',
      example: 'a:b:c  ←  T: from "c"  →  a:b:[c] (stops before ":")',
    },
  },
  {
    id: 'semicolon-comma',
    category: 'search',
    keys: [';', ','],
    display: ';  ,',
    es: {
      title: 'Repetir / invertir el último f, t, F o T',
      summary: '; repite la última búsqueda de carácter en la misma dirección. , la repite en la dirección opuesta.',
      contrast: 'Te ahorra volver a escribir f, o F: una y otra vez al saltar entre argumentos o comillas.',
      example: 'f,  →  ; (sig. coma)  →  ; (sig.)  →  , (anterior)',
    },
    en: {
      title: 'Repeat / reverse last f, t, F, or T',
      summary: '; repeats your last single-char find in the same direction. , repeats it in the opposite direction.',
      contrast: 'Saves you from re-typing f, or F: while hopping across arguments or quotes.',
      example: 'f,  →  ; (next comma)  →  ; (next)  →  , (previous)',
    },
  },
  {
    id: 'slash',
    category: 'search',
    keys: ['/', '?'],
    display: '/texto  ?texto',
    es: {
      title: 'Búsqueda en todo el archivo',
      summary: '/texto + Enter busca hacia ADELANTE (da la vuelta al llegar al final). ?texto + Enter busca hacia ATRÁS.',
      contrast: 'Pulsa Esc antes de Enter para cancelar. Luego usa n / N para recorrer todas las coincidencias.',
      example: '/KEY<Enter>  →  salta al primer "KEY"',
    },
    en: {
      title: 'File-wide search',
      summary: '/query + Enter searches FORWARD (wraps around at EOF). ?query + Enter searches BACKWARD.',
      contrast: 'Press Esc to cancel before hitting Enter. Then step through hits with n / N.',
      example: '/KEY<Enter>  →  jumps to first "KEY"',
    },
  },
  {
    id: 'nN',
    category: 'search',
    keys: ['n', 'N'],
    display: 'n  N',
    es: {
      title: 'Siguiente / anterior coincidencia',
      summary: 'n salta a la siguiente coincidencia en la misma dirección de la última búsqueda (/ ? * #). N invierte la dirección.',
      contrast: 'Combinado con . (punto) te permite aplicar el mismo cambio a múltiples coincidencias sin usar regex.',
      example: '/foo<Enter>  →  n (sig.)  →  N (anterior)',
    },
    en: {
      title: 'Next / previous match',
      summary: 'n jumps to the next match in the same direction as the last search (/ ? * #). N reverses direction.',
      contrast: 'Pair with . (dot) to apply the same edit across multiple occurrences in seconds.',
      example: '/foo<Enter>  →  n (next)  →  N (previous)',
    },
  },
  {
    id: 'star-hash',
    category: 'search',
    keys: ['*', '#'],
    display: '*  #',
    es: {
      title: 'Buscar la palabra bajo el cursor',
      summary: '* busca la palabra actual hacia ADELANTE y salta a la siguiente aparición. # hace lo mismo hacia ATRÁS.',
      contrast: 'Combo estrella para renombrar: coloca el cursor en "foo" → * → cwbar<Esc> → n → . → n → .',
      example: 'let [f]oo = 1;  →  *  →  log([f]oo);',
    },
    en: {
      title: 'Search word under cursor',
      summary: '* searches the word under the cursor FORWARD and jumps to its next occurrence. # searches BACKWARD.',
      contrast: 'Killer rename combo: park on "foo" → * → cwbar<Esc> → n → . → n → .',
      example: 'let [f]oo = 1;  →  *  →  log([f]oo);',
    },
  },

  // =========================================================================
  // MODES & EDITING
  // =========================================================================
  {
    id: 'Esc',
    category: 'editing',
    keys: ['Esc'],
    display: 'Esc  (o Ctrl+[)',
    es: {
      title: 'Volver a modo NORMAL',
      summary: 'Sale de INSERT, VISUAL o SEARCH y cancela cualquier comando pendiente. En Vim, NORMAL es tu base de operaciones.',
      contrast: 'Si el texto ya coincide pero sigues en INSERT, pulsa Esc para terminar el reto y sellar la edición.',
      example: 'INSERT  →  Esc  →  NORMAL (retrocede 1 col)',
    },
    en: {
      title: 'Return to NORMAL mode',
      summary: 'Exits INSERT, VISUAL, or SEARCH and cancels any pending command. NORMAL mode is home base in Vim.',
      contrast: 'If your text already matches while in INSERT, press Esc to seal the stage.',
      example: 'INSERT  →  Esc  →  NORMAL (cursor steps left 1)',
    },
  },
  {
    id: 'ia',
    category: 'editing',
    keys: ['i', 'a'],
    display: 'i  a',
    es: {
      title: 'Insertar antes (i) o después (a)',
      summary: 'i (insert) entra en modo escritura ANTES del cursor. a (append) entra DESPUÉS del cursor.',
      contrast: 'Cuando quieras añadir al final de una palabra o línea (p. ej. ";"), usa a (o A) en vez de i.',
      example: '"h[l]a" + i + o → "hola"  |  "ok["] + a + ; → "ok";',
    },
    en: {
      title: 'Insert before (i) or after (a)',
      summary: 'i (insert) starts typing BEFORE the cursor. a (append) starts typing AFTER the cursor.',
      contrast: 'When appending at the end of a word or line (e.g. ";"), use a (or A) instead of i.',
      example: '"h[l]a" + i + o → "hola"  |  "ok["] + a + ; → "ok";',
    },
  },
  {
    id: 'IA',
    category: 'editing',
    keys: ['I', 'A'],
    display: 'I  A',
    es: {
      title: 'Insertar en los extremos de la línea',
      summary: 'I (mayúscula) salta al primer carácter real y entra en INSERT. A salta al final absoluto y entra en INSERT.',
      contrast: 'I equivale a ^ + i; A equivale a $ + a. Ahorran una tecla en cada edición de borde.',
      example: '  const a = 1  →  I: "  [|]const"  |  A: "1[|]"',
    },
    en: {
      title: 'Insert at line extremes',
      summary: 'I (uppercase) jumps to the first non-blank char and enters INSERT. A jumps to the end of the line and enters INSERT.',
      contrast: 'I equals ^ + i; A equals $ + a. Saves a keystroke every time you edit a line edge.',
      example: '  const a = 1  →  I: "  [|]const"  |  A: "1[|]"',
    },
  },
  {
    id: 'oO',
    category: 'editing',
    keys: ['o', 'O'],
    display: 'o  O',
    es: {
      title: 'Abrir línea nueva (abajo / arriba)',
      summary: 'o abre una línea vacía DEBAJO de la actual y entra en INSERT. O abre una línea vacía ENCIMA y entra en INSERT.',
      contrast: 'Respetan automáticamente la sangría de la línea actual — mucho más rápido que pulsar A + Enter.',
      example: 'def f():  →  o  →  nueva línea abajo en INSERT',
    },
    en: {
      title: 'Open a new line (below / above)',
      summary: 'o inserts a blank line BELOW the current line and enters INSERT. O opens one ABOVE and enters INSERT.',
      contrast: 'Both preserve indentation automatically — much faster than A + Enter.',
      example: 'def f():  →  o  →  new line below in INSERT',
    },
  },
  {
    id: 'xr',
    category: 'editing',
    keys: ['x', 'X', 'r'],
    display: 'x  X  r<char>',
    es: {
      title: 'Edición puntual sin entrar en INSERT',
      summary: 'x borra el carácter bajo el cursor (X borra el anterior). r<char> reemplaza ese único carácter por <char> y te mantiene en NORMAL.',
      contrast: 'Evita usar x 5 veces seguidas: para palabras usa dw, y para tramos largos d$ o dt<char>.',
      example: 'port[t] + x → port  |  8[1] + r0 → 80',
    },
    en: {
      title: 'Single-char surgery (stays in NORMAL)',
      summary: 'x deletes the char under the cursor (X deletes the one before it). r<char> replaces that single char with <char> without entering INSERT.',
      contrast: 'Avoid hammering x in a row: use dw for words, or d$ / dt<char> for longer spans.',
      example: 'port[t] + x → port  |  8[1] + r0 → 80',
    },
  },
  {
    id: 'J-tilde',
    category: 'editing',
    keys: ['J', '~'],
    display: 'J  ~',
    es: {
      title: 'Unir líneas (J) e invertir mayús/minús (~)',
      summary: 'J une la línea actual con la siguiente dejando un espacio limpio entre ambas. ~ cambia minúscula ↔ mayúscula bajo el cursor.',
      contrast: 'Con Visual (Vj~) inviertes el caso de todo un bloque. En teclado español, ~ se saca con AltGr + 4.',
      example: 'a =\\nb  + J → a = b  |  [d]ojo + ~ → Dojo',
    },
    en: {
      title: 'Join lines (J) & toggle case (~)',
      summary: 'J joins the current line with the next using a clean single space. ~ flips lowercase ↔ uppercase under the cursor.',
      contrast: 'In Visual mode (v/~), you can toggle case across an entire selection.',
      example: 'a =\\nb  + J → a = b  |  [d]ojo + ~ → Dojo',
    },
  },

  // =========================================================================
  // OPERATORS & DOT
  // =========================================================================
  {
    id: 'operators',
    category: 'operators',
    keys: ['d', 'c', 'y'],
    display: 'd  c  y  (+ destino)',
    es: {
      title: 'Los 3 operadores clave',
      summary: 'd (delete) borra y guarda en el registro · c (change) borra y entra en INSERT · y (yank) copia sin borrar. Se combinan con cualquier movimiento u objeto (dw, d$, ci", yiw).',
      contrast: 'Doblándolos actúan sobre la línea entera: dd (borrar línea), cc (cambiar línea), yy (copiar línea). Regla especial: cw respeta el espacio posterior (equivale a ce sobre palabras).',
      example: 'd + w = borrar palabra  |  c + w = cambiar palabra',
    },
    en: {
      title: 'The 3 core operators',
      summary: 'd (delete) removes and stores in the register · c (change) deletes and enters INSERT · y (yank) copies without deleting. Pair them with any motion or text object (dw, d$, ci", yiw).',
      contrast: 'Double them for whole lines: dd (delete line), cc (change line), yy (yank line). Special Vim rule: cw keeps trailing whitespace (acts like ce on words).',
      example: 'd + w = delete word  |  c + w = change word',
    },
  },
  {
    id: 'DCpP',
    category: 'operators',
    keys: ['D', 'C', 'p', 'P'],
    display: 'D  C  p  P',
    es: {
      title: 'Atajos hasta el fin y pegar',
      summary: 'D equivale a d$ (borra hasta el final de línea). C equivale a c$ (cambia hasta el final). p pega DESPUÉS del cursor (o línea abajo); P pega ANTES (o línea arriba).',
      contrast: 'Combo mítico ddp: corta la línea actual (dd) y la pega debajo (p), intercambiando dos líneas en 3 teclas.',
      example: 'x = 1[;] // old  + l + D  →  x = 1;',
    },
    en: {
      title: 'End-of-line shortcuts & paste',
      summary: 'D equals d$ (delete to end of line). C equals c$ (change to end of line). p pastes AFTER the cursor (or line below); P pastes BEFORE (or line above).',
      contrast: 'Classic ddp combo: cuts current line (dd) and pastes below (p) to swap two lines in 3 keys.',
      example: 'x = 1[;] // old  + l + D  →  x = 1;',
    },
  },
  {
    id: 'dot',
    category: 'operators',
    keys: ['.'],
    display: '.',
    es: {
      title: 'El punto mágico (repetir cambio)',
      summary: 'Repite íntegramente tu último cambio (incluyendo el texto que escribiste en INSERT hasta pulsar Esc).',
      contrast: 'No repite movimientos sueltos (como j o w): úsalo como patrón movimiento + . (ej. d2w → j → . → j → .).',
      example: 'cwbar<Esc>  →  n  →  .  (renombra en 1 tecla)',
    },
    en: {
      title: 'The magic dot (repeat last change)',
      summary: 'Replays your entire last edit (including whatever you typed in INSERT before pressing Esc).',
      contrast: 'It does not repeat pure motions (like j or w). Pair motion + . (e.g. d2w → j → . → j → .).',
      example: 'cwbar<Esc>  →  n  →  .  (rename in 1 key)',
    },
  },

  // =========================================================================
  // TEXT OBJECTS
  // =========================================================================
  {
    id: 'text-object-ia',
    category: 'objects',
    keys: ['i-obj', 'a-obj'],
    display: 'i (inner)  vs  a (around)',
    es: {
      title: 'Diferencia clave: i vs a en Text Objects',
      summary: 'i (inner) selecciona SOLO el interior (sin comillas, paréntesis ni espacio sobrante). a (around) incluye los delimitadores o el espacio de alrededor.',
      contrast: 'Ojo: fuera de INSERT, i/a tras un operador (d, c, y, v) significan inner/around, no "insertar". Ej: ci" conserva las comillas; da" también borra las comillas.',
      example: '"hola" → di" deja ""  |  da" borra todo',
    },
    en: {
      title: 'Key difference: i vs a in Text Objects',
      summary: 'i (inner) targets ONLY the contents (keeping quotes/parens). a (around) includes the delimiters or surrounding space.',
      contrast: 'After an operator (d, c, y, v), i/a mean inner/around — not "insert". Example: ci" keeps quotes; da" deletes them too.',
      example: '"hello" → di" leaves ""  |  da" deletes it all',
    },
  },
  {
    id: 'obj-word',
    category: 'objects',
    keys: ['diw', 'ciw'],
    display: 'iw  aw  (diw / ciw)',
    es: {
      title: 'Objeto palabra (inner/around word)',
      summary: 'diw borra la palabra entera estés en la letra que estés (sin tener que ir antes con b). ciw la cambia. daw también borra el espacio contiguo.',
      contrast: 'vs dw: dw borra desde el cursor hacia adelante; diw borra toda la palabra aunque el cursor esté en medio.',
      example: 'co[n]st  →  ciw + let<Esc>  →  let',
    },
    en: {
      title: 'Word text object (inner/around)',
      summary: 'diw deletes the whole word from anywhere inside it (no need to press b first). ciw changes it. daw also removes an adjacent space.',
      contrast: 'vs dw: dw deletes from the cursor forward; diw grabs the entire word even from the middle.',
      example: 'co[n]st  →  ciw + let<Esc>  →  let',
    },
  },
  {
    id: 'obj-quotes',
    category: 'objects',
    keys: ['"', "'", '`'],
    display: 'i" a"  i\' a\'  i` a`',
    es: {
      title: 'Objeto comillas',
      summary: 'Actúa dentro (i) o incluyendo (a) el par de comillas más cercano en la línea. Si el cursor está fuera, Vim salta automáticamente al siguiente par.',
      contrast: 'Por eso ci" funciona incluso desde la columna 0 sin moverte primero hasta las comillas.',
      example: 'k = "vi[e]jo"  →  ci"nuevo<Esc>  →  k = "nuevo"',
    },
    en: {
      title: 'Quote text objects',
      summary: 'Targets inside (i) or around (a) the quote pair on the line. If outside, Vim automatically jumps forward to the next quote pair on that line.',
      contrast: 'That is why ci" works even from column 0 without pressing f" first.',
      example: 'k = "ol[d]"  →  ci"new<Esc>  →  k = "new"',
    },
  },
  {
    id: 'obj-brackets',
    category: 'objects',
    keys: ['(', '[', '{', ')', ']', '}'],
    display: 'i( a(  i[ a[  i{ a{',
    es: {
      title: 'Paréntesis, corchetes y llaves',
      summary: 'Funcionan incluso anidados y en varias líneas (ci{ colapsa un objeto entero desde cualquier línea interior).',
      contrast: 'i( conserva los paréntesis (útil para editar argumentos); da[ elimina también los corchetes [ ].',
      example: 'fn(a, [b]) + [1, 2]  →  ci(x<Esc>  →  fn(x) + [1, 2]',
    },
    en: {
      title: 'Parens, brackets & braces',
      summary: 'Work nested and across multiple lines (ci{ collapses an entire object body from any line inside it).',
      contrast: 'i( keeps parentheses (great for arguments); da[ removes the [ ] brackets too.',
      example: 'fn(a, [b]) + [1, 2]  →  ci(x<Esc>  →  fn(x) + [1, 2]',
    },
  },
  {
    id: 'obj-tag',
    category: 'objects',
    keys: ['it', 'at'],
    display: 'it  at  (cit / dat)',
    es: {
      title: 'Objeto etiqueta HTML (tag)',
      summary: 'cit cambia todo el contenido entre <etiqueta> y </etiqueta>. at (dat/cat) incluye también las propias etiquetas de apertura y cierre.',
      contrast: 'Funciona con etiquetas anidadas tomando siempre el par más interno que envuelva al cursor.',
      example: '<span>vi[e]jo</span>  →  citOK<Esc>  →  <span>OK</span>',
    },
    en: {
      title: 'HTML tag text object',
      summary: 'cit changes everything between <tag> and </tag>. at (dat/cat) includes the opening and closing tags themselves.',
      contrast: 'Handles nested tags by targeting the innermost tag wrapping the cursor.',
      example: '<span>o[l]d</span>  →  citOK<Esc>  →  <span>OK</span>',
    },
  },

  // =========================================================================
  // VISUAL & EXTRAS
  // =========================================================================
  {
    id: 'visual',
    category: 'visual',
    keys: ['v', 'V'],
    display: 'v  V',
    es: {
      title: 'Modo Visual (carácter / línea)',
      summary: 'v selecciona carácter a carácter; V (mayúscula) selecciona líneas completas. Amplía con cualquier movimiento (w, j, $, t;) y aplica d, c, y, > o <.',
      contrast: 'Ideal cuando quieres ver resaltado exactamente qué vas a operar antes de pulsar el operador.',
      example: 'V + j + >  →  indenta 2 líneas de golpe',
    },
    en: {
      title: 'Visual mode (char / line)',
      summary: 'v selects character-by-character; V (uppercase) selects whole lines. Extend with any motion (w, j, $, t;), then press d, c, y, >, or <.',
      contrast: 'Great whenever you want to preview the exact range before applying an operator.',
      example: 'V + j + >  →  indents 2 lines at once',
    },
  },
  {
    id: 'indent',
    category: 'visual',
    keys: ['>', '<'],
    display: '>  <  (>>  <<)',
    es: {
      title: 'Indentar / desindentar',
      summary: '> añade sangría (2 espacios); < la quita. Se usa sobre una selección Visual (Vj>) o doblado en NORMAL (>> / <<).',
      contrast: 'Muy cómodo en Python o YAML cuando mueves bloques enteros.',
      example: 'Vj>  →  indenta la línea actual y la siguiente',
    },
    en: {
      title: 'Indent / dedent',
      summary: '> adds indentation (2 spaces); < removes it. Use on a Visual selection (Vj>) or doubled in NORMAL (>> / <<).',
      contrast: 'Super handy in Python or YAML when shifting blocks.',
      example: 'Vj>  →  indents current line and the next',
    },
  },
  {
    id: 'undo-redo',
    category: 'visual',
    keys: ['u', 'Ctrl+r'],
    display: 'u  Ctrl+r',
    es: {
      title: 'Deshacer y rehacer',
      summary: 'u deshace el último cambio (incluida una repetición de . completa). Ctrl+r rehace lo deshecho.',
      contrast: 'En NORMAL no tengas miedo a experimentar: siempre puedes volver atrás con u.',
      example: 'dd  →  u (restaura la línea)  →  Ctrl+r (vuelve a borrar)',
    },
    en: {
      title: 'Undo & redo',
      summary: 'u undoes the last change (including an entire . replay). Ctrl+r redoes what you undid.',
      contrast: 'Never hesitate to experiment in NORMAL mode — u always brings you back.',
      example: 'dd  →  u (restores line)  →  Ctrl+r (deletes again)',
    },
  },
];

// Explicit per-level mappings so compound lessons (ci", diw, cit, etc.) explain the exact combo.
const LEVEL_GUIDE_IDS = {
  'w1-1-hjkl': ['hjkl'],
  'w1-2-hjkl-up-left': ['hjkl'],
  'w1-3-line-bounds': ['0', 'caret', '$'],
  'w1-4-doc-bounds': ['G', 'gg'],
  'w1-5-white-exam': ['G', '$', 'gg', '0'],
  'w2-1-wb': ['wbe'],
  'w2-2-e': ['wbe'],
  'w2-3-big-words': ['WBE', 'wbe'],
  'w2-4-counts': ['counts'],
  'w2-5-paragraphs-percent': ['paragraphs', 'percent'],
  'w2-6-yellow-exam': ['G', 'WBE'],
  'w3-1-f': ['f'],
  'w3-2-t': ['t', 'f'],
  'w3-3-FT': ['FT'],
  'w3-4-semicolon-comma': ['f', 'semicolon-comma'],
  'w3-5-orange-exam': ['counts', 'f', 'semicolon-comma', 'FT'],
  'w4-1-ia': ['ia', 'Esc'],
  'w4-2-IA': ['IA', 'Esc'],
  'w4-3-oO': ['oO', 'Esc'],
  'w4-4-xr': ['xr'],
  'w4-5-J-tilde': ['J-tilde'],
  'w4-6-green-exam': ['xr', 'IA', 'Esc'],
  'w5-1-dw': ['operators', 'wbe'],
  'w5-2-dd-yy-p': ['operators', 'DCpP'],
  'w5-3-cw-C-D': ['operators', 'DCpP'],
  'w5-4-df-dt-ct': ['operators', 'f', 't'],
  'w5-5-dot-repeat': ['dot', 'counts'],
  'w5-6-blue-exam': ['operators', 'DCpP'],
  'w6-1-diw-ciw': ['text-object-ia', 'obj-word'],
  'w6-2-quotes': ['text-object-ia', 'obj-quotes'],
  'w6-3-parens-brackets': ['text-object-ia', 'obj-brackets'],
  'w6-4-braces': ['text-object-ia', 'obj-brackets', 'J-tilde'],
  'w6-5-tags': ['text-object-ia', 'obj-tag'],
  'w7-1-visual': ['visual', 't', 'operators'],
  'w7-2-visual-line-indent': ['visual', 'indent'],
  'w7-3-search': ['slash', 'nN'],
  'w7-4-star-dot': ['star-hash', 'operators', 'nN', 'dot'],
  'w7-5-black-exam': ['obj-quotes', 'dot', 't'],
};

const DOC_BY_ID = new Map(COMMAND_DOCS.map((doc) => [doc.id, doc]));

function findDocByKey(rawKey) {
  if (!rawKey) return null;
  for (const doc of COMMAND_DOCS) {
    if (doc.keys.includes(rawKey)) return doc;
  }
  // Fallback for compound tokens like "3w", "10j", "4G"
  if (/^[1-9]\d*[hjkllwbeWBEG]$/.test(rawKey)) {
    return DOC_BY_ID.get('counts') || null;
  }
  return null;
}

export function getCommandDocForKey(rawKey, levelId = null, lang = 'es') {
  const L = lang === 'en' ? 'en' : 'es';
  // Prefer context-specific doc when inside a text-object lesson
  if (levelId && LEVEL_GUIDE_IDS[levelId]) {
    for (const id of LEVEL_GUIDE_IDS[levelId]) {
      const doc = DOC_BY_ID.get(id);
      if (!doc) continue;
      if (doc.keys.includes(rawKey)) return { id: doc.id, display: doc.display, ...doc[L] };
    }
    if (rawKey === 'i' || rawKey === 'a') {
      if (LEVEL_GUIDE_IDS[levelId].includes('text-object-ia')) {
        const doc = DOC_BY_ID.get('text-object-ia');
        return { id: doc.id, display: doc.display, ...doc[L] };
      }
    }
    if (rawKey === 't' && LEVEL_GUIDE_IDS[levelId].includes('obj-tag')) {
      const doc = DOC_BY_ID.get('obj-tag');
      return { id: doc.id, display: doc.display, ...doc[L] };
    }
  }
  const found = findDocByKey(rawKey);
  if (!found) return null;
  return { id: found.id, display: found.display, ...found[L] };
}

export function getLevelGuideEntries(level, lang = 'es') {
  if (!level) return [];
  const L = lang === 'en' ? 'en' : 'es';
  const mappedIds = LEVEL_GUIDE_IDS[level.id];
  if (mappedIds) {
    return mappedIds
      .map((id) => DOC_BY_ID.get(id))
      .filter(Boolean)
      .map((doc) => ({ id: doc.id, display: doc.display, ...doc[L] }));
  }

  // Fallback for drills / custom levels
  const seen = new Set();
  const out = [];
  for (const key of level.teaches || []) {
    const doc = findDocByKey(key);
    if (doc && !seen.has(doc.id)) {
      seen.add(doc.id);
      out.push({ id: doc.id, display: doc.display, ...doc[L] });
    }
  }
  return out;
}

export function getDocsByCategory(categoryId = 'all', lang = 'es') {
  const L = lang === 'en' ? 'en' : 'es';
  const list =
    categoryId === 'all'
      ? COMMAND_DOCS
      : COMMAND_DOCS.filter((d) => d.category === categoryId);
  return list.map((doc) => ({
    id: doc.id,
    category: doc.category,
    display: doc.display,
    ...doc[L],
  }));
}
