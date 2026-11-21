/**
 * ZANTIA CORE UTILS: Math & Formatting Primitives
 */

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const lerp = (a, b, t) => a + (b - a) * t;

export const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

export const toRgb = (h) => {
  if (typeof h === 'string' && h.startsWith('rgb')) return h;
  const c = hex(h);
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

export const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`;
};

export const cop = (n) => '$' + Math.round(n).toLocaleString('es-CO');

export const fmtTime = (min) => {
  const h = Math.floor(min / 60) % 24;
  const m = Math.floor(min % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
};
