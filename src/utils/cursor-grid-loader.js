import { CursorGridBackground } from '../cursor-grid';

export function initCursorGrid(container, options = {}) {
  return new CursorGridBackground({
    container,
    cellSize: options.cellSize || 22,
    color: options.color || '#1bbbc5',
    gridColor: options.gridColor || '#1bbbc5',
    radius: options.radius || 90,
    gridStyle: options.gridStyle || 'crosses',
    holdTime: options.holdTime || 180,
    fadeDuration: options.fadeDuration || 400,
    fillOpacity: options.fillOpacity || 0.12,
    gridOpacity: options.gridOpacity || 0.25,
    spotlight: options.spotlight || 0.9,
    clickPulse: options.clickPulse || true,
    pulseSpeed: options.pulseSpeed || 800,
  });
}
