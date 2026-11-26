import { AS_OF } from '../data/constants.js';

export const fmt = (n, d = 0) =>
  Number(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
export const pct = (a, b, d = 1) => (b ? ((a / b) * 100).toFixed(d) : '0.0');
export const countBy = (arr, key) =>
  arr.reduce((m, x) => {
    const k = typeof key === 'function' ? key(x) : x[key];
    m[k] = (m[k] || 0) + 1;
    return m;
  }, {});
export const sum = (arr, f) => arr.reduce((s, x) => s + (typeof f === 'function' ? f(x) : x[f]), 0);
export const avg = (arr, f) => (arr.length ? sum(arr, f) / arr.length : 0);
export const median = (vals) => {
  if (!vals.length) return 0;
  const s = [...vals].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export const riskColor = (r) => (r >= 80 ? 'var(--c-red)' : r >= 60 ? 'var(--c-amber)' : r >= 35 ? 'var(--c-cyan)' : 'var(--c-mint)');
export const ageColor = (a) => (a > 60 ? 'var(--c-red)' : a > 30 ? 'var(--c-amber)' : a > 15 ? 'var(--c-cyan)' : 'var(--c-mint)');
export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
export const fmtShort = (t) => new Date(t).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
export const daysAgo = (t) => Math.round((AS_OF.getTime() - t) / 86400000);
export const lakh = (v) => `₹${fmt(v, 1)} L`;
