export * from './util.js';

const PAL = {
  dark: { mint: '#5ee6a8', cyan: '#5ccfe6', violet: '#a59bff', amber: '#f5b85c', red: '#ff6f6f', pink: '#ff8fc7', muted: '#93b5af' },
  light: { mint: '#08794d', cyan: '#0d7593', violet: '#5a4ae0', amber: '#9a5c05', red: '#c13030', pink: '#b3307a', muted: '#6d8a85' },
};
const theme = () => (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

// Getters resolve at render time so charts follow the active theme
export const ChartColors = Object.fromEntries(
  Object.keys(PAL.dark).map((k) => [k, undefined]),
);
Object.keys(PAL.dark).forEach((k) => Object.defineProperty(ChartColors, k, { get: () => PAL[theme()][k], enumerable: true }));
