import { reducedMotion } from './transitions.js';
let lastType = performance.getEntriesByType('navigation')[0]?.type || 'document';
let lastStyle = 'none';
export function updateDiagnostics(type = lastType, style = lastStyle) {
  lastType = type;
  lastStyle = style;
  const values = {
    route: location.pathname,
    type,
    navigation: window.navigation?.addEventListener ? 'Supported' : 'Document fallback',
    transitions: document.startViewTransition ? 'Supported' : 'Instant fallback',
    motion: reducedMotion.matches ? 'Enabled' : 'Disabled',
    style: reducedMotion.matches ? 'none (reduced motion)' : style,
  };
  for (const [key, value] of Object.entries(values)) {
    document.querySelector(`[data-diag="${key}"]`).textContent = value;
  }
}
export function initDiagnostics() {
  document.querySelector('.diagnostics').hidden = false;
  updateDiagnostics();
  reducedMotion.addEventListener('change', () => updateDiagnostics());
}
