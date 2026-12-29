/**
 * Coach anti-malos hábitos y evaluador de eficiencia (Par / Estrellas) en ES/EN.
 */

const DIRECTION_TIPS = {
  es: {
    h: 'Usa `b`/`B` para retroceder palabras, `0`/`^` para ir al inicio o `F<letra>` para saltar atrás.',
    l: 'Usa `w`/`e` para saltar palabras, `$` para el final o `f<letra>` para ir directo al carácter.',
    j: 'Usa un conteo como `4j`, `}` para saltar al siguiente bloque o `/` para buscar texto.',
    k: 'Usa un conteo como `4k`, `{` para subir un bloque o `gg` para ir al principio.',
  },
  en: {
    h: 'Use `b`/`B` to move back by word, `0`/`^` for line start, or `F<char>` to jump backward.',
    l: 'Use `w`/`e` to jump by word, `$` for line end, or `f<char>` to land straight on a character.',
    j: 'Use a count like `4j`, `}` to jump to the next block, or `/` to search.',
    k: 'Use a count like `4k`, `{` to jump up a block, or `gg` for top of file.',
  },
};

const COACH_TEXT = {
  es: {
    arrowTitle: '¡Sin flechas en el dojo!',
    arrowTip: 'Tus dedos deben vivir en la fila central: usa `h` (izq), `j` (abajo), `k` (arriba), `l` (der).',
    spamTitle: (n, k) => `¡${n}× "${k}" seguidas!`,
    xTip: 'Mejor borrar de un golpe: prueba `dw`, `d$`, `dt<letra>` o `dd` para la línea entera.',
    bsTitle: 'Demasiado Backspace',
    bsTip: 'En lugar de borrar letra a letra, pulsa `Esc` y usa `cw`, `ci"` o `dd` para editar más rápido.',
    thrashTitle: 'Entrando y saliendo de INSERT',
    thrashTip: 'Planifica el movimiento en NORMAL antes de pulsar `i`/`a`. Ahí es donde ganas velocidad.',
    rankPar: 'Maestro del Par',
    rankGood: 'Buen flujo',
    rankOk: 'Completado',
    badgeGood: 'BIEN',
  },
  en: {
    arrowTitle: 'No arrow keys in the dojo!',
    arrowTip: 'Keep your fingers on the home row: `h` (left), `j` (down), `k` (up), `l` (right).',
    spamTitle: (n, k) => `${n}× "${k}" in a row!`,
    xTip: 'Delete in one shot instead: try `dw`, `d$`, `dt<char>`, or `dd` for the whole line.',
    bsTitle: 'Too much Backspace',
    bsTip: 'Instead of deleting letter by letter, hit `Esc` and use `cw`, `ci"`, or `dd`.',
    thrashTitle: 'Bouncing in & out of INSERT',
    thrashTip: 'Plan your move in NORMAL mode before hitting `i`/`a`. That is where speed comes from.',
    rankPar: 'Par Master',
    rankGood: 'Great flow',
    rankOk: 'Completed',
    badgeGood: 'GOOD',
  },
};

/**
 * Analiza el historial de pulsaciones y devuelve un consejo si detecta un mal hábito.
 */
export function analyzeKeystroke(history, latestEntry, lang = 'es') {
  if (!latestEntry) return null;
  const C = COACH_TEXT[lang] || COACH_TEXT.es;
  const tips = DIRECTION_TIPS[lang] || DIRECTION_TIPS.es;

  if (latestEntry.eventType === 'arrow_blocked') {
    return {
      code: 'arrow_key',
      severity: 'warn',
      title: C.arrowTitle,
      tip: C.arrowTip,
      category: 'navigation',
    };
  }

  const key = latestEntry.key;
  const mode = latestEntry.mode;

  if (mode === 'NORMAL' && ['h', 'j', 'k', 'l'].includes(key)) {
    let streak = 0;
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].mode === 'NORMAL' && history[i].key === key) streak++;
      else break;
    }
    if (streak === 4 || (streak > 4 && streak % 4 === 0)) {
      return {
        code: 'hjkl_spam',
        severity: 'warn',
        title: C.spamTitle(streak, key),
        tip: tips[key],
        category: key === 'j' || key === 'k' ? 'navigation' : 'words',
      };
    }
  }

  if (mode === 'NORMAL' && key === 'x') {
    let streak = 0;
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].mode === 'NORMAL' && history[i].key === 'x') streak++;
      else break;
    }
    if (streak >= 4 && streak % 4 === 0) {
      return {
        code: 'x_spam',
        severity: 'warn',
        title: C.spamTitle(streak, 'x'),
        tip: C.xTip,
        category: 'operators',
      };
    }
  }

  if (mode === 'INSERT' && key === 'Backspace') {
    let streak = 0;
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].mode === 'INSERT' && history[i].key === 'Backspace') streak++;
      else break;
    }
    if (streak >= 4 && streak % 4 === 0) {
      return {
        code: 'backspace_spam',
        severity: 'info',
        title: C.bsTitle,
        tip: C.bsTip,
        category: 'editing',
      };
    }
  }

  if (key === 'Escape' && history.length >= 6) {
    const tail = history.slice(-6);
    const enterKeys = new Set(['i', 'a', 'I', 'A', 'o', 'O']);
    let emptyTrips = 0;
    for (let i = 0; i + 1 < tail.length; i += 2) {
      if (
        tail[i].mode === 'NORMAL' &&
        enterKeys.has(tail[i].key) &&
        tail[i + 1].key === 'Escape'
      ) {
        emptyTrips++;
      }
    }
    if (emptyTrips >= 3) {
      return {
        code: 'mode_thrash',
        severity: 'info',
        title: C.thrashTitle,
        tip: C.thrashTip,
        category: 'editing',
      };
    }
  }

  return null;
}

/**
 * Evalúa el resultado de un nivel completado comparando pulsaciones con el Par.
 */
export function evaluateAttempt({ keystrokes, par, warnings = [] }, lang = 'es') {
  const C = COACH_TEXT[lang] || COACH_TEXT.es;
  const safePar = Math.max(1, Number(par) || 1);
  const keys = Math.max(1, Number(keystrokes) || 0);
  const delta = keys - safePar;

  let stars = 1;
  let rankLabel = C.rankOk;
  let rankBadge = 'OK';

  if (keys <= safePar) {
    stars = 3;
    rankLabel = C.rankPar;
    rankBadge = 'PAR!';
  } else if (keys <= Math.ceil(safePar * 1.45) + 2) {
    stars = 2;
    rankLabel = C.rankGood;
    rankBadge = C.badgeGood;
  }

  const seen = new Set();
  const uniqueWarnings = [];
  for (const w of warnings) {
    if (!w || seen.has(w.code)) continue;
    seen.add(w.code);
    uniqueWarnings.push(w);
  }

  return {
    stars,
    keystrokes: keys,
    par: safePar,
    delta,
    rankLabel,
    rankBadge,
    isPar: keys <= safePar,
    uniqueWarnings,
  };
}
