export * from './util.js';

const PAL = {
  dark: { mint: '#5ee6a8', cyan: '#5ccfe6', violet: '#a59bff', amber: '#f5b85c', red: '#ff6f6f', pink: '#ff8fc7', muted: '#7c9f9a' },
  light: { mint: '#0fa36a', cyan: '#138fb0', violet: '#6556ea', amber: '#c97d0c', red: '#dc3f3f', pink: '#cf3d8f', muted: '#5f7f7a' },
};
const theme = () => (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

// Getters resolve at render time so charts follow the active theme
export const ChartColors = Object.fromEntries(
  Object.keys(PAL.dark).map((k) => [k, undefined]),
);
Object.keys(PAL.dark).forEach((k) => Object.defineProperty(ChartColors, k, { get: () => PAL[theme()][k], enumerable: true }));
