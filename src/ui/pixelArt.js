/**
 * Sprites SVG pixel-art artesanales con shape-rendering="crispEdges".
 * 100% offline, nítidos en pantallas HiDPI.
 */

export function pixelLogoSvg() {
  // Torii gate pixel-art + marca VIMDOJO
  return `
    <svg class="dojo-logo-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="1" y="2" width="14" height="2" fill="#e54b3c"/>
      <rect x="0" y="1" width="16" height="1" fill="#ff7f6e"/>
      <rect x="3" y="4" width="10" height="1" fill="#7d2118"/>
      <rect x="2" y="5" width="12" height="1" fill="#e54b3c"/>
      <rect x="7" y="4" width="2" height="2" fill="#f0b949"/>
      <rect x="4" y="6" width="2" height="9" fill="#e54b3c"/>
      <rect x="10" y="6" width="2" height="9" fill="#e54b3c"/>
      <rect x="4" y="13" width="2" height="2" fill="#27211c"/>
      <rect x="10" y="13" width="2" height="2" fill="#27211c"/>
      <rect x="3" y="14" width="4" height="1" fill="#463a31"/>
      <rect x="9" y="14" width="4" height="1" fill="#463a31"/>
    </svg>
  `;
}

/**
 * Mascota "Vim Sensei": gato-samurái pixel-art con cinta hachimaki roja.
 * Estados: 'idle' | 'thinking' | 'warning' | 'victory'
 */
export function senseiSvg(mood = 'idle') {
  const eyesIdle = `
    <rect x="6" y="7" width="2" height="2" fill="#14110f"/>
    <rect x="10" y="7" width="2" height="2" fill="#14110f"/>
    <rect x="6" y="7" width="1" height="1" fill="#f2e8d5"/>
    <rect x="10" y="7" width="1" height="1" fill="#f2e8d5"/>
  `;

  const eyesThinking = `
    <rect x="5" y="8" width="3" height="1" fill="#14110f"/>
    <rect x="10" y="8" width="3" height="1" fill="#14110f"/>
    <rect x="14" y="3" width="2" height="2" fill="#f0b949"/>
    <rect x="14" y="6" width="2" height="1" fill="#f0b949"/>
  `;

  const eyesWarning = `
    <rect x="5" y="7" width="3" height="1" fill="#14110f"/>
    <rect x="6" y="8" width="2" height="1" fill="#e54b3c"/>
    <rect x="10" y="7" width="3" height="1" fill="#14110f"/>
    <rect x="10" y="8" width="2" height="1" fill="#e54b3c"/>
    <rect x="15" y="2" width="2" height="4" fill="#e54b3c"/>
    <rect x="15" y="7" width="2" height="2" fill="#e54b3c"/>
    <rect x="3" y="8" width="1" height="2" fill="#4da3c4"/>
  `;

  const eyesVictory = `
    <rect x="5" y="8" width="1" height="1" fill="#14110f"/>
    <rect x="6" y="7" width="1" height="1" fill="#14110f"/>
    <rect x="7" y="8" width="1" height="1" fill="#14110f"/>
    <rect x="10" y="8" width="1" height="1" fill="#14110f"/>
    <rect x="11" y="7" width="1" height="1" fill="#14110f"/>
    <rect x="12" y="8" width="1" height="1" fill="#14110f"/>
    <rect x="14" y="2" width="3" height="1" fill="#f0b949"/>
    <rect x="15" y="1" width="1" height="3" fill="#f0b949"/>
  `;

  const mouth =
    mood === 'warning'
      ? `<rect x="7" y="10" width="4" height="1" fill="#14110f"/><rect x="8" y="11" width="2" height="1" fill="#e54b3c"/>`
      : mood === 'victory'
      ? `<rect x="7" y="10" width="1" height="1" fill="#14110f"/><rect x="8" y="11" width="2" height="1" fill="#14110f"/><rect x="10" y="10" width="1" height="1" fill="#14110f"/>`
      : `<rect x="8" y="10" width="2" height="1" fill="#14110f"/>`;

  const eyes =
    mood === 'thinking'
      ? eyesThinking
      : mood === 'warning'
      ? eyesWarning
      : mood === 'victory'
      ? eyesVictory
      : eyesIdle;

  return `
    <svg class="sensei-sprite mood-${mood}" viewBox="0 0 18 18" shape-rendering="crispEdges" aria-hidden="true">
      <!-- Orejas gato -->
      <rect x="4" y="2" width="2" height="2" fill="#f2e8d5"/>
      <rect x="12" y="2" width="2" height="2" fill="#f2e8d5"/>
      <rect x="5" y="3" width="1" height="1" fill="#e54b3c"/>
      <rect x="12" y="3" width="1" height="1" fill="#e54b3c"/>
      <!-- Cabeza -->
      <rect x="4" y="4" width="10" height="8" fill="#f2e8d5"/>
      <rect x="3" y="6" width="1" height="5" fill="#d8cbb3"/>
      <rect x="14" y="6" width="1" height="5" fill="#d8cbb3"/>
      <!-- Bigotes -->
      <rect x="2" y="9" width="2" height="1" fill="#7c6f64"/>
      <rect x="14" y="9" width="2" height="1" fill="#7c6f64"/>
      <!-- Cinta Hachimaki roja -->
      <rect x="3" y="5" width="12" height="2" fill="#e54b3c"/>
      <rect x="1" y="5" width="2" height="1" fill="#e54b3c"/>
      <rect x="0" y="6" width="2" height="1" fill="#7d2118"/>
      <rect x="8" y="5" width="2" height="2" fill="#f0b949"/>
      <!-- Ojos y boca -->
      ${eyes}
      ${mouth}
      <!-- Kimono / Túnica -->
      <rect x="4" y="12" width="10" height="5" fill="#27211c"/>
      <rect x="7" y="12" width="4" height="5" fill="#e54b3c"/>
      <rect x="8" y="12" width="2" height="5" fill="#14110f"/>
      <!-- Cinturón Obi -->
      <rect x="4" y="15" width="10" height="2" fill="#f0b949"/>
      <!-- Manos -->
      <rect x="3" y="13" width="1" height="3" fill="#f2e8d5"/>
      <rect x="14" y="13" width="1" height="3" fill="#f2e8d5"/>
    </svg>
  `;
}

/**
 * Icono pixel-art de Cinturón (Obi).
 */
export function beltIconSvg(color, accent = '#0a0807', size = 20) {
  return `
    <svg class="belt-icon" width="${size}" height="${Math.round(size * 0.75)}" viewBox="0 0 16 12" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="1" y="3" width="14" height="3" fill="${color}"/>
      <rect x="1" y="5" width="14" height="1" fill="${accent}" opacity="0.45"/>
      <rect x="6" y="2" width="4" height="5" fill="${color}"/>
      <rect x="6" y="2" width="4" height="1" fill="${accent}" opacity="0.5"/>
      <rect x="4" y="7" width="3" height="3" fill="${color}"/>
      <rect x="9" y="7" width="3" height="4" fill="${color}"/>
      <rect x="3" y="10" width="2" height="1" fill="${color}"/>
      <rect x="11" y="10" width="2" height="2" fill="${color}"/>
      <rect x="0" y="3" width="1" height="3" fill="#0a0807"/>
      <rect x="15" y="3" width="1" height="3" fill="#0a0807"/>
    </svg>
  `;
}

/**
 * Estrella pixel-art (llena o vacía).
 */
export function starSvg(filled = true, size = 14) {
  const main = filled ? '#f0b949' : '#3d332b';
  const hi = filled ? '#ffe399' : '#4d4137';
  const sh = filled ? '#9c6812' : '#26201b';
  return `
    <svg class="pixel-star ${filled ? 'filled' : 'empty'}" width="${size}" height="${size}" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="4" y="0" width="1" height="2" fill="${hi}"/>
      <rect x="3" y="2" width="3" height="1" fill="${main}"/>
      <rect x="0" y="3" width="9" height="1" fill="${hi}"/>
      <rect x="1" y="4" width="7" height="1" fill="${main}"/>
      <rect x="2" y="5" width="5" height="1" fill="${main}"/>
      <rect x="1" y="6" width="3" height="1" fill="${sh}"/>
      <rect x="5" y="6" width="3" height="1" fill="${sh}"/>
      <rect x="1" y="7" width="2" height="1" fill="${sh}"/>
      <rect x="6" y="7" width="2" height="1" fill="${sh}"/>
    </svg>
  `;
}

/**
 * Sello japonés Hanko pixel-art para victorias (sin depender de fuentes CJK).
 */
export function hankoStampSvg(kind = 'par', label = 'PAR!') {
  const glyph =
    kind === 'par' || kind === '極'
      ? `
        <svg class="hanko-svg" width="32" height="28" viewBox="0 0 11 9" shape-rendering="crispEdges" aria-hidden="true">
          <rect x="0" y="2" width="2" height="5" fill="#e54b3c"/>
          <rect x="2" y="4" width="2" height="3" fill="#e54b3c"/>
          <rect x="4" y="1" width="3" height="6" fill="#e54b3c"/>
          <rect x="7" y="4" width="2" height="3" fill="#e54b3c"/>
          <rect x="9" y="2" width="2" height="5" fill="#e54b3c"/>
          <rect x="1" y="7" width="9" height="2" fill="#e54b3c"/>
          <rect x="5" y="0" width="1" height="1" fill="#ff8273"/>
          <rect x="0" y="1" width="1" height="1" fill="#ff8273"/>
          <rect x="10" y="1" width="1" height="1" fill="#ff8273"/>
        </svg>
      `
      : kind === 'bien' || kind === '良'
      ? `
        <svg class="hanko-svg" width="32" height="28" viewBox="0 0 11 9" shape-rendering="crispEdges" aria-hidden="true">
          <rect x="1" y="1" width="9" height="2" fill="#e54b3c"/>
          <rect x="0" y="0" width="11" height="1" fill="#ff8273"/>
          <rect x="2" y="4" width="7" height="1" fill="#e54b3c"/>
          <rect x="3" y="3" width="1" height="6" fill="#e54b3c"/>
          <rect x="7" y="3" width="1" height="6" fill="#e54b3c"/>
        </svg>
      `
      : `
        <svg class="hanko-svg" width="30" height="28" viewBox="0 0 10 9" shape-rendering="crispEdges" aria-hidden="true">
          <rect x="1" y="4" width="2" height="2" fill="#e54b3c"/>
          <rect x="2" y="5" width="2" height="2" fill="#e54b3c"/>
          <rect x="3" y="6" width="2" height="2" fill="#e54b3c"/>
          <rect x="4" y="4" width="2" height="2" fill="#e54b3c"/>
          <rect x="6" y="2" width="2" height="2" fill="#e54b3c"/>
          <rect x="7" y="1" width="2" height="2" fill="#e54b3c"/>
        </svg>
      `;

  return `
    <div class="hanko-stamp" aria-hidden="true">
      ${glyph}
      <span class="hanko-label">${label}</span>
    </div>
  `;
}

/**
 * Mini shuriken decorativo.
 */
export function shurikenSvg(size = 12) {
  return `
    <svg class="pixel-shuriken" width="${size}" height="${size}" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="4" y="0" width="1" height="3" fill="#e54b3c"/>
      <rect x="4" y="6" width="1" height="3" fill="#e54b3c"/>
      <rect x="0" y="4" width="3" height="1" fill="#e54b3c"/>
      <rect x="6" y="4" width="3" height="1" fill="#e54b3c"/>
      <rect x="3" y="3" width="3" height="3" fill="#f2e8d5"/>
      <rect x="4" y="4" width="1" height="1" fill="#14110f"/>
    </svg>
  `;
}
