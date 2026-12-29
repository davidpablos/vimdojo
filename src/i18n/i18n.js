/**
 * Lightweight ES/EN internationalization helpers (zero dependencies).
 */

import { LEVELS_EN, WORLDS_EN } from './campaignEn.js';

export function detectDefaultLang() {
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
  }
  return 'es';
}

export const UI_STRINGS = {
  es: {
    pageTitle: 'VimDojo — 16-Bit Neo-Dojo para aprender Vim',
    brandTag: '16-BIT NEO-DOJO',
    tabCampaign: 'Campaña',
    tabDrills: 'Drills',
    tabSandbox: 'Sandbox',
    customLevelsName: 'Niveles Propios',
    customLevelsSub: 'Importados en JSON',
    closeMenu: 'Cerrar menú',
    openLevels: 'Abrir niveles',
    drawerBtn: '☰ DOJO',

    modeSandbox: 'SANDBOX LIBRE',
    modeDrills: 'DRILL · RACHA {streak}',
    modeCampaign: 'CAMPAÑA',
    drillSmart: 'Inteligente',

    btnRel: 'REL',
    btnRelTitle: 'Números de línea relativos',
    btnStrict: 'SIN ←↑↓→',
    btnStrictTitle: 'Bloquear flechas en NORMAL',
    btnKb: 'TECLADO',
    btnKbTitle: 'Mostrar teclado mecánico',
    btnSfxOn: 'SFX ON',
    btnSfxOff: 'SFX OFF',
    btnSfxTitle: 'Sonido chiptune',
    btnCheat: 'CHULETA',
    btnStats: 'STATS',
    btnRestartTitle: 'Reiniciar reto',
    btnLangTitle: 'Switch to English',
    btnLangLabel: 'EN',

    mobileBanner:
      '<strong>VimDojo brilla en PC</strong> con teclado físico — pero puedes probarlo ahora tocando las teclas abajo.',
    mobileBannerClose: 'Ocultar aviso',

    goalSeals: 'SELLOS ({done}/{total})',
    goalEdit: 'EDITAR CÓDIGO',
    goalFree: 'PRÁCTICA LIBRE',
    showHint: 'Ver pista',
    hideHint: 'Ocultar pista',

    statusSeals: 'SELLOS {done}/{total}',
    statusEscPill: '¡TEXTO LISTO! PULSA Esc',
    editorHeaderLabel: 'ZONA DE JUEGO',
    editorHintSeals: 'Lleva el cursor al sello rojo parpadeante',
    editorHintEdit: 'Edita este código para igualar el objetivo',
    editorHintFree: 'Escribe libremente · Esc vuelve a NORMAL',
    goalHeaderTitle: 'OBJETIVO FINAL',
    goalHeaderSub: 'Iguala cada línea en modo NORMAL',
    goalHeaderAlert: '¡EXACTO! Pulsa <kbd class="keycap mini">Esc</kbd> para completar',
    emptyLine: '(línea vacía)',
    extraLines: 'Sobran {count} línea(s) al final',

    slotCount: 'CONTEO',
    slotOperator: 'OPERADOR',
    slotModifier: 'MOD',
    slotTarget: 'DESTINO',
    keysPar: 'TECLAS / PAR',
    tapeLabel: 'CINTA',
    tapeEmpty: 'Pulsa una tecla para empezar el combo…',
    senseiDefault: 'SENSEI',
    senseiThink: 'COMBO EN CURSO',
    senseiAlmost: '¡CASI!',
    senseiAlmostText: 'El código ya coincide. Pulsa Esc para volver a NORMAL y sellar el reto.',

    victoryDrill: 'DRILL COMPLETADO',
    victoryStage: 'RETO SUPERADO',
    stampPar: 'PAR!',
    stampGood: 'BIEN',
    stampOk: 'OK',
    deltaUnder: '{n} bajo par',
    deltaExact: '¡Exactamente al par!',
    deltaOver: '+{n} sobre par',
    statYourKeys: 'TUS TECLAS',
    statParTarget: 'PAR OBJETIVO',
    statRank: 'RANGO',
    yourSeq: 'Tu secuencia:',
    optimalSeq: 'Óptima ({par}):',
    senseiTipsHeading: 'Consejos del Sensei',
    btnRetry: 'Reintentar (r)',
    btnNextDrill: 'Otro Drill (Enter)',
    btnNextLevel: 'Siguiente nivel (Enter)',
    btnClose: 'Cerrar',

    cheatTitle: 'Chuleta de Gramática Vim',
    cheatFormulaCount: '[CONTEO]',
    cheatFormulaOp: '[OPERADOR]',
    cheatFormulaMod: '[i / a]',
    cheatFormulaTarget: '[MOVIMIENTO / OBJETO]',
    cheatMoveTitle: 'Movimiento',
    cheatMove1: 'izq, abajo, arriba, der',
    cheatMove2: 'col 0, inicio real, fin',
    cheatMove3: 'palabras (inicio / atrás / fin)',
    cheatMove4: 'palabras grandes (espacios)',
    cheatMove5: 'inicio, fin, línea N',
    cheatMove6: 'párrafos y llave pareja',
    cheatSearchTitle: 'Francotirador & Búsqueda',
    cheatSearch1: 'ir sobre / antes de c',
    cheatSearch2: 'igual hacia atrás',
    cheatSearch3: 'repetir / invertir f,t,F,T',
    cheatSearch4: 'buscar adelante',
    cheatSearch5: 'buscar atrás',
    cheatSearch6: 'sig., ant., palabra actual',
    cheatEditTitle: 'Modos & Edición',
    cheatEdit1: 'insertar (antes/después/extremos)',
    cheatEdit2: 'nueva línea abajo / arriba',
    cheatEdit3: 'borrar char / reemplazar char',
    cheatEdit4: 'unir líneas / cambiar mayús.',
    cheatEdit5: 'deshacer / rehacer',
    cheatEdit6: 'repetir último cambio',
    cheatOpTitle: 'Operadores & Text Objects',
    cheatOp1: 'borrar / cambiar / copiar',
    cheatOp2: 'línea entera y pegar',
    cheatOp3: 'hasta fin / indentar',
    cheatOp4: 'dentro / alrededor palabra',
    cheatOp5: 'comillas y delimitadores',
    cheatOp6: 'dentro / alrededor tag HTML',

    statsTitle: 'Estadísticas y Niveles JSON',
    statCampaign: 'CAMPAÑA',
    statDrills: 'DRILLS',
    statStreak: 'MEJOR RACHA',
    statsByCat: 'Drills por categoría',
    catNums: '{solved} hechos · {ratio}% PAR · {warnings}⚠',
    customTitle: 'Importar niveles propios (JSON)',
    customPlaceholder: 'Pega aquí un objeto JSON o array de niveles...',
    btnAddLevels: 'Añadir niveles',
    btnExportProgress: 'Copiar progreso JSON',
    btnImportProgress: 'Restaurar desde textarea',
    btnResetProgress: 'Reiniciar progreso',
    msgAddedLevels: '✓ Añadido(s) {count} nivel(es) personalizado(s).',
    msgExported: 'Progreso exportado al cuadro de texto. Cópialo para guardarlo.',
    msgImported: '✓ Progreso restaurado.',
    confirmReset: '¿Seguro que quieres borrar todo tu progreso local?',

    sandboxTitle: 'Sandbox Libre',
    sandboxBrief: 'Practica sin límites ni puntuación. Prueba combos como ci", dd, yy, p, ., Vj> o *cw…',
    sandboxHint: 'Pulsa el botón CHULETA para ver todos los comandos soportados.',
  },
  en: {
    pageTitle: 'VimDojo — 16-Bit Neo-Dojo to Master Vim',
    brandTag: '16-BIT NEO-DOJO',
    tabCampaign: 'Campaign',
    tabDrills: 'Drills',
    tabSandbox: 'Sandbox',
    customLevelsName: 'Custom Levels',
    customLevelsSub: 'Imported JSON',
    closeMenu: 'Close menu',
    openLevels: 'Open levels',
    drawerBtn: '☰ DOJO',

    modeSandbox: 'FREE SANDBOX',
    modeDrills: 'DRILL · STREAK {streak}',
    modeCampaign: 'CAMPAIGN',
    drillSmart: 'Smart',

    btnRel: 'REL',
    btnRelTitle: 'Relative line numbers',
    btnStrict: 'NO ←↑↓→',
    btnStrictTitle: 'Block arrow keys in NORMAL mode',
    btnKb: 'KEYBOARD',
    btnKbTitle: 'Toggle mechanical keyboard',
    btnSfxOn: 'SFX ON',
    btnSfxOff: 'SFX OFF',
    btnSfxTitle: 'Chiptune sound effects',
    btnCheat: 'CHEATSHEET',
    btnStats: 'STATS',
    btnRestartTitle: 'Restart stage',
    btnLangTitle: 'Cambiar a Español',
    btnLangLabel: 'ES',

    mobileBanner:
      '<strong>VimDojo shines on PC</strong> with a physical keyboard — but you can try it now by tapping the keys below.',
    mobileBannerClose: 'Dismiss notice',

    goalSeals: 'SEALS ({done}/{total})',
    goalEdit: 'EDIT CODE',
    goalFree: 'FREE PRACTICE',
    showHint: 'Show hint',
    hideHint: 'Hide hint',

    statusSeals: 'SEALS {done}/{total}',
    statusEscPill: 'TEXT READY! PRESS Esc',
    editorHeaderLabel: 'PLAYABLE EDITOR',
    editorHintSeals: 'Move cursor to the blinking red seal',
    editorHintEdit: 'Edit this code to match the goal',
    editorHintFree: 'Type freely · Esc returns to NORMAL',
    goalHeaderTitle: 'TARGET GOAL',
    goalHeaderSub: 'Match every line in NORMAL mode',
    goalHeaderAlert: 'EXACT MATCH! Press <kbd class="keycap mini">Esc</kbd> to finish',
    emptyLine: '(empty line)',
    extraLines: '{count} extra line(s) at the bottom',

    slotCount: 'COUNT',
    slotOperator: 'OPERATOR',
    slotModifier: 'MOD',
    slotTarget: 'TARGET',
    keysPar: 'KEYS / PAR',
    tapeLabel: 'TAPE',
    tapeEmpty: 'Press any key to start the combo…',
    senseiDefault: 'SENSEI',
    senseiThink: 'COMBO ACTIVE',
    senseiAlmost: 'ALMOST!',
    senseiAlmostText: 'Code matches! Press Esc to return to NORMAL and seal the stage.',

    victoryDrill: 'DRILL COMPLETE',
    victoryStage: 'STAGE CLEAR',
    stampPar: 'PAR!',
    stampGood: 'GOOD',
    stampOk: 'OK',
    deltaUnder: '{n} under par',
    deltaExact: 'Right on par!',
    deltaOver: '+{n} over par',
    statYourKeys: 'YOUR KEYS',
    statParTarget: 'PAR TARGET',
    statRank: 'RANK',
    yourSeq: 'Your sequence:',
    optimalSeq: 'Optimal ({par}):',
    senseiTipsHeading: 'Sensei Tips',
    btnRetry: 'Retry (r)',
    btnNextDrill: 'Next Drill (Enter)',
    btnNextLevel: 'Next Level (Enter)',
    btnClose: 'Close',

    cheatTitle: 'Vim Grammar Cheatsheet',
    cheatFormulaCount: '[COUNT]',
    cheatFormulaOp: '[OPERATOR]',
    cheatFormulaMod: '[i / a]',
    cheatFormulaTarget: '[MOTION / OBJECT]',
    cheatMoveTitle: 'Movement',
    cheatMove1: 'left, down, up, right',
    cheatMove2: 'col 0, first char, end',
    cheatMove3: 'words (start / back / end)',
    cheatMove4: 'BIG words (whitespace)',
    cheatMove5: 'top, bottom, line N',
    cheatMove6: 'paragraphs & matching brace',
    cheatSearchTitle: 'Sniper & Search',
    cheatSearch1: 'jump onto / before c',
    cheatSearch2: 'same backward',
    cheatSearch3: 'repeat / reverse f,t,F,T',
    cheatSearch4: 'search forward',
    cheatSearch5: 'search backward',
    cheatSearch6: 'next, prev, word under cursor',
    cheatEditTitle: 'Modes & Editing',
    cheatEdit1: 'insert (before/after/bounds)',
    cheatEdit2: 'open line below / above',
    cheatEdit3: 'delete char / replace char',
    cheatEdit4: 'join lines / toggle case',
    cheatEdit5: 'undo / redo',
    cheatEdit6: 'repeat last change',
    cheatOpTitle: 'Operators & Text Objects',
    cheatOp1: 'delete / change / yank',
    cheatOp2: 'whole line & paste',
    cheatOp3: 'to end of line / indent',
    cheatOp4: 'inner / around word',
    cheatOp5: 'quotes & delimiters',
    cheatOp6: 'inner / around HTML tag',

    statsTitle: 'Stats & Custom JSON Levels',
    statCampaign: 'CAMPAIGN',
    statDrills: 'DRILLS',
    statStreak: 'BEST STREAK',
    statsByCat: 'Drills by category',
    catNums: '{solved} done · {ratio}% PAR · {warnings}⚠',
    customTitle: 'Import custom levels (JSON)',
    customPlaceholder: 'Paste a JSON level object or array here...',
    btnAddLevels: 'Add levels',
    btnExportProgress: 'Copy progress JSON',
    btnImportProgress: 'Restore from textarea',
    btnResetProgress: 'Reset progress',
    msgAddedLevels: '✓ Added {count} custom level(s).',
    msgExported: 'Progress exported to the text box. Copy it to back it up.',
    msgImported: '✓ Progress restored.',
    confirmReset: 'Are you sure you want to wipe all local progress?',

    sandboxTitle: 'Free Sandbox',
    sandboxBrief: 'Practice freely with no limits or scoring. Try combos like ci", dd, yy, p, ., Vj>, or *cw…',
    sandboxHint: 'Click CHEATSHEET to browse every supported command.',
  },
};

export function t(lang, key, vars = {}) {
  const dict = UI_STRINGS[lang] || UI_STRINGS.es;
  let str = dict[key] ?? UI_STRINGS.es[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

export function localizeWorld(world, lang = 'es') {
  if (lang !== 'en') return world;
  const tr = WORLDS_EN[world.id];
  if (!tr) return world;
  return {
    ...world,
    name: tr.name,
    subtitle: tr.subtitle,
  };
}

export function localizeLevel(level, lang = 'es') {
  if (!level || lang !== 'en') return level;
  if (level.id === 'sandbox') {
    return {
      ...level,
      title: t('en', 'sandboxTitle'),
      brief: t('en', 'sandboxBrief'),
      hints: [t('en', 'sandboxHint')],
    };
  }
  const tr = LEVELS_EN[level.id];
  if (!tr) return level;
  return {
    ...level,
    title: tr.title,
    brief: tr.brief,
    hints: tr.hints,
    optimalSolution: {
      ...level.optimalSolution,
      explanation: tr.explanation,
    },
  };
}
