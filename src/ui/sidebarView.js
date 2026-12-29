/**
 * Barra lateral del Dojo: emblema pixel-art, rango/cinturón, pestañas y 7 mundos.
 */

import { WORLDS } from '../content/campaign.js';
import { beltIconSvg, pixelLogoSvg, starSvg } from './pixelArt.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderSidebar(container, {
  mode,
  levels,
  customLevels,
  activeLevelId,
  progress,
  rank,
  expandedWorlds,
  onSelectMode,
  onSelectLevel,
  onToggleWorld,
  onCloseDrawer,
}) {
  const worldsHtml = WORLDS.map((world) => {
    const worldLevels = levels.filter((l) => l.worldId === world.id);
    const earned = worldLevels.reduce(
      (sum, lvl) => sum + (progress.completedLevels[lvl.id]?.stars || 0),
      0
    );
    const max = worldLevels.length * 3;
    const isExpanded = expandedWorlds.has(world.id);

    const itemsHtml = worldLevels
      .map((lvl, idx) => {
        const rec = progress.completedLevels[lvl.id];
        const stars = rec?.stars || 0;
        const active = mode === 'campaign' && lvl.id === activeLevelId;
        const starsHtml = [1, 2, 3].map((n) => starSvg(n <= stars, 11)).join('');
        return `
          <button
            class="level-item ${active ? 'is-active' : ''} ${rec ? 'is-done' : ''}"
            data-level-id="${escapeHtml(lvl.id)}"
            type="button"
          >
            <span class="level-num">${idx + 1}</span>
            <span class="level-meta">
              <span class="level-name">${escapeHtml(lvl.title)}</span>
              <span class="level-par">PAR ${lvl.par}</span>
            </span>
            <span class="level-stars">${starsHtml}</span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="world-group ${isExpanded ? 'is-open' : ''}">
        <button class="world-header" data-world-id="${world.id}" type="button">
          <span class="world-belt">${beltIconSvg(world.beltColor, world.accentColor, 22)}</span>
          <span class="world-info">
            <span class="world-name">${escapeHtml(world.name)}</span>
            <span class="world-sub">${escapeHtml(world.subtitle)}</span>
          </span>
          <span class="world-score">${earned}/${max}</span>
          <span class="world-chevron">${isExpanded ? '▾' : '▸'}</span>
        </button>
        <div class="world-levels">${itemsHtml}</div>
      </div>
    `;
  }).join('');

  const customHtml =
    customLevels.length > 0
      ? `
        <div class="world-group is-open">
          <div class="world-header static-header">
            <span class="world-belt">${beltIconSvg('#e54b3c', '#7d2118', 22)}</span>
            <span class="world-info">
              <span class="world-name">Niveles Propios</span>
              <span class="world-sub">Importados en JSON</span>
            </span>
            <span class="world-score">${customLevels.length}</span>
          </div>
          <div class="world-levels">
            ${customLevels
              .map((lvl, idx) => {
                const rec = progress.completedLevels[lvl.id];
                const stars = rec?.stars || 0;
                const active = mode === 'campaign' && lvl.id === activeLevelId;
                return `
                  <button class="level-item ${active ? 'is-active' : ''}" data-level-id="${escapeHtml(lvl.id)}" type="button">
                    <span class="level-num">C${idx + 1}</span>
                    <span class="level-meta">
                      <span class="level-name">${escapeHtml(lvl.title)}</span>
                      <span class="level-par">PAR ${lvl.par}</span>
                    </span>
                    <span class="level-stars">${[1, 2, 3].map((n) => starSvg(n <= stars, 11)).join('')}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      : '';

  container.innerHTML = `
    <div class="brand-card">
      <div class="brand-row">
        ${pixelLogoSvg()}
        <div class="brand-text">
          <h1 class="brand-title">VIM<span>DOJO</span></h1>
          <span class="brand-tag">16-BIT NEO-DOJO</span>
        </div>
        <button class="mobile-close-btn" id="btn-close-drawer" type="button" aria-label="Cerrar menú">✕</button>
      </div>
      <div class="rank-box">
        <div class="rank-top">
          <span class="rank-belt">
            ${beltIconSvg(rank.world.beltColor, rank.world.accentColor, 20)}
            <strong>${escapeHtml(rank.world.name)}</strong>
          </span>
          <span class="rank-stars">${rank.totalStars}/${rank.maxStars} ${starSvg(true, 12)}</span>
        </div>
        <div class="xp-bar">
          <div class="xp-fill" style="width: ${rank.percent}%"></div>
        </div>
      </div>
    </div>

    <nav class="mode-tabs" aria-label="Modos de juego">
      <button class="mode-tab ${mode === 'campaign' ? 'is-active' : ''}" data-mode="campaign" type="button">Campaña</button>
      <button class="mode-tab ${mode === 'drills' ? 'is-active' : ''}" data-mode="drills" type="button">Drills</button>
      <button class="mode-tab ${mode === 'sandbox' ? 'is-active' : ''}" data-mode="sandbox" type="button">Sandbox</button>
    </nav>

    <div class="worlds-scroll">
      ${worldsHtml}
      ${customHtml}
    </div>
  `;

  container.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.addEventListener('click', () => onSelectMode(btn.dataset.mode));
  });

  container.querySelectorAll('.world-header[data-world-id]').forEach((btn) => {
    btn.addEventListener('click', () => onToggleWorld(btn.dataset.worldId));
  });

  container.querySelectorAll('.level-item[data-level-id]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectLevel(btn.dataset.levelId));
  });

  container.querySelector('#btn-close-drawer')?.addEventListener('click', () => {
    if (onCloseDrawer) onCloseDrawer();
  });
}
