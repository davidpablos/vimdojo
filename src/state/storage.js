/**
 * Persistencia local en localStorage (100% privada y sin servidores externos).
 */

import { WORLDS } from '../content/campaign.js';

const STORAGE_KEY = 'vimdojo_v1';

const DEFAULT_PROGRESS = {
  completedLevels: {},
  drillStats: {
    totalSolved: 0,
    bestStreak: 0,
    currentStreak: 0,
    byCategory: {},
  },
  settings: {
    relativeNumbers: true,
    strictMode: true,
    showKeyboard: true,
    soundEnabled: true,
    lang: null,
  },
  customLevels: [],
};

function mergeDefaults(raw) {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_PROGRESS);
  return {
    completedLevels: raw.completedLevels && typeof raw.completedLevels === 'object' ? raw.completedLevels : {},
    drillStats: {
      totalSolved: Number(raw.drillStats?.totalSolved) || 0,
      bestStreak: Number(raw.drillStats?.bestStreak) || 0,
      currentStreak: Number(raw.drillStats?.currentStreak) || 0,
      byCategory:
        raw.drillStats?.byCategory && typeof raw.drillStats.byCategory === 'object'
          ? raw.drillStats.byCategory
          : {},
    },
    settings: {
      relativeNumbers: raw.settings?.relativeNumbers ?? true,
      strictMode: raw.settings?.strictMode ?? true,
      showKeyboard: raw.settings?.showKeyboard ?? true,
      soundEnabled: raw.settings?.soundEnabled ?? true,
      lang: raw.settings?.lang === 'es' || raw.settings?.lang === 'en' ? raw.settings.lang : null,
    },
    customLevels: Array.isArray(raw.customLevels) ? raw.customLevels : [],
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PROGRESS);
    return mergeDefaults(JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Silenciar errores si el almacenamiento está lleno o bloqueado
  }
}

export function recordLevelResult(progress, levelId, result) {
  const prev = progress.completedLevels[levelId];
  const updated = {
    stars: Math.max(prev?.stars || 0, result.stars),
    bestKeys: prev?.bestKeys ? Math.min(prev.bestKeys, result.keystrokes) : result.keystrokes,
    attempts: (prev?.attempts || 0) + 1,
    completedAt: new Date().toISOString(),
  };
  progress.completedLevels[levelId] = updated;
  saveProgress(progress);
  return progress;
}

export function recordDrillResult(progress, category, result) {
  progress.drillStats.totalSolved += 1;
  progress.drillStats.currentStreak += 1;
  if (progress.drillStats.currentStreak > progress.drillStats.bestStreak) {
    progress.drillStats.bestStreak = progress.drillStats.currentStreak;
  }

  const prev = progress.drillStats.byCategory[category] || {
    solved: 0,
    parHits: 0,
    warnings: 0,
  };
  prev.solved += 1;
  if (result.isPar) prev.parHits += 1;
  prev.warnings += result.uniqueWarnings?.length || 0;
  progress.drillStats.byCategory[category] = prev;

  saveProgress(progress);
  return progress;
}

export function exportProgressJson(progress) {
  return JSON.stringify(progress, null, 2);
}

export function importProgressJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  const merged = mergeDefaults(parsed);
  saveProgress(merged);
  return merged;
}

export function validateCustomLevel(obj) {
  if (!obj || typeof obj !== 'object') return 'Debe ser un objeto JSON.';
  if (!obj.title || typeof obj.title !== 'string') return 'Falta campo "title".';
  if (!Array.isArray(obj.initialLines) || obj.initialLines.length === 0) {
    return 'Falta "initialLines" (array no vacío).';
  }
  if (!obj.goal || (obj.goal.type !== 'text' && obj.goal.type !== 'checkpoints')) {
    return 'Campo "goal.type" debe ser "text" o "checkpoints".';
  }
  if (obj.goal.type === 'text' && !Array.isArray(obj.goal.expectedLines)) {
    return 'Los niveles tipo "text" necesitan "goal.expectedLines".';
  }
  if (obj.goal.type === 'checkpoints' && !Array.isArray(obj.goal.targets)) {
    return 'Los niveles tipo "checkpoints" necesitan "goal.targets".';
  }
  return null;
}

export function addCustomLevels(progress, rawJson) {
  const parsed = JSON.parse(rawJson);
  const items = Array.isArray(parsed) ? parsed : [parsed];
  const added = [];
  for (let i = 0; i < items.length; i++) {
    const err = validateCustomLevel(items[i]);
    if (err) throw new Error(`Nivel ${i + 1}: ${err}`);
    const item = items[i];
    const normalized = {
      id: item.id || `custom-${Date.now()}-${i}`,
      worldId: 'custom',
      title: item.title,
      category: item.category || 'editing',
      language: item.language || 'txt',
      filename: item.filename || 'custom.txt',
      teaches: Array.isArray(item.teaches) ? item.teaches : [],
      brief: item.brief || 'Nivel personalizado importado por el usuario.',
      hints: Array.isArray(item.hints) ? item.hints : [],
      initialLines: item.initialLines.map(String),
      initialCursor: item.initialCursor || { row: 0, col: 0 },
      goal: item.goal,
      optimalSolution: item.optimalSolution || {
        keys: [],
        display: 'Personalizado',
        explanation: 'Nivel creado por ti.',
      },
      par: Number(item.par) || (item.optimalSolution?.keys?.length || 10),
    };
    progress.customLevels.push(normalized);
    added.push(normalized);
  }
  saveProgress(progress);
  return added;
}

export function computeBeltRank(progress, totalLevels = 38) {
  const completed = progress.completedLevels || {};
  const totalStars = Object.values(completed).reduce((sum, item) => sum + (item?.stars || 0), 0);
  const maxStars = totalLevels * 3;
  const ratio = maxStars > 0 ? totalStars / maxStars : 0;

  let index = 0;
  if (ratio >= 0.9) index = 6;
  else if (ratio >= 0.72) index = 5;
  else if (ratio >= 0.54) index = 4;
  else if (ratio >= 0.36) index = 3;
  else if (ratio >= 0.2) index = 2;
  else if (ratio >= 0.08) index = 1;

  const world = WORLDS[index] || WORLDS[0];
  return {
    world,
    index,
    totalStars,
    maxStars,
    completedCount: Object.keys(completed).length,
    totalLevels,
    percent: Math.round(ratio * 100),
  };
}
