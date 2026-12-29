/**
 * Coach anti-malos hábitos y evaluador de eficiencia (Par / Estrellas).
 */

const DIRECTION_TIPS = {
  h: 'Usa `b`/`B` para retroceder palabras, `0`/`^` para ir al inicio o `F<letra>` para saltar atrás.',
  l: 'Usa `w`/`e` para saltar palabras, `$` para el final o `f<letra>` para ir directo al carácter.',
  j: 'Usa un conteo como `4j`, `}` para saltar al siguiente bloque o `/` para buscar texto.',
  k: 'Usa un conteo como `4k`, `{` para subir un bloque o `gg` para ir al principio.',
};

/**
 * Analiza el historial de pulsaciones y devuelve un consejo si detecta un mal hábito.
 * @param {Array<{key:string, mode:string, valid:boolean, eventType?:string}>} history
 * @param {{key:string, mode:string, valid:boolean, eventType?:string}} latestEntry
 */
export function analyzeKeystroke(history, latestEntry) {
  if (!latestEntry) return null;

  if (latestEntry.eventType === 'arrow_blocked') {
    return {
      code: 'arrow_key',
      severity: 'warn',
      title: '¡Sin flechas en el dojo!',
      tip: 'Tus dedos deben vivir en la fila central: usa `h` (izq), `j` (abajo), `k` (arriba), `l` (der).',
      category: 'navigation',
    };
  }

  const key = latestEntry.key;
  const mode = latestEntry.mode;

  // 1. Spam de h/j/k/l (4 seguidas idénticas en NORMAL)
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
        title: `¡${streak}× "${key}" seguidas!`,
        tip: DIRECTION_TIPS[key],
        category: key === 'j' || key === 'k' ? 'navigation' : 'words',
      };
    }
  }

  // 2. Spam de x (4 seguidas en NORMAL)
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
        title: `¡${streak}× "x" seguidas!`,
        tip: 'Mejor borrar de un golpe: prueba `dw`, `d$`, `dt<letra>` o `dd` para la línea entera.',
        category: 'operators',
      };
    }
  }

  // 3. Spam de Backspace en INSERT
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
        title: 'Demasiado Backspace',
        tip: 'En lugar de borrar letra a letra, pulsa `Esc` y usa `cw`, `ci"` o `dd` para editar más rápido.',
        category: 'editing',
      };
    }
  }

  // 4. Alternar i/Esc sin escribir nada repetidamente (mode thrash)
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
        title: 'Entrando y saliendo de INSERT',
        tip: 'Planifica el movimiento en NORMAL antes de pulsar `i`/`a`. Ahí es donde ganas velocidad.',
        category: 'editing',
      };
    }
  }

  return null;
}

/**
 * Evalúa el resultado de un nivel completado comparando pulsaciones con el Par.
 */
export function evaluateAttempt({ keystrokes, par, warnings = [] }) {
  const safePar = Math.max(1, Number(par) || 1);
  const keys = Math.max(1, Number(keystrokes) || 0);
  const delta = keys - safePar;

  let stars = 1;
  let rankLabel = 'Completado';
  let rankBadge = 'OK';

  if (keys <= safePar) {
    stars = 3;
    rankLabel = 'Maestro del Par';
    rankBadge = 'PAR!';
  } else if (keys <= Math.ceil(safePar * 1.45) + 2) {
    stars = 2;
    rankLabel = 'Buen flujo';
    rankBadge = 'BIEN';
  }

  // Consejos únicos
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
