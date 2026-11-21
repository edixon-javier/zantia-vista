/**
 * @typedef {[number, string, string, number]} SkyStop [progress, topColorHex, bottomColorHex, celestialAlpha]
 * @typedef {{ container?: HTMLElement, stops: SkyStop[], sectionAnchors?: Array<{ el: HTMLElement, progress: number }> }} SkyConfig
 */
import { mix, hex, toRgb, clamp } from '../utils/math.js';

export class SkyEngine {
  /**
   * @param {SkyConfig} config
   */
  constructor(config) {
    this.container = config.container || document.getElementById('sky');
    this.stops = config.stops;
    this.anchors = config.sectionAnchors || [];
    this.currentColors = [this.stops[0][1], this.stops[0][2]];
    this.celestialAlpha = this.stops[0][3];
  }

  /**
   * Calcula los colores interpolados para un progreso normalizado p ∈ [0, 1]
   * @param {number} p
   * @returns {[string, string, number]} [topColorRgb, botColorRgb, celestialAlpha]
   */
  evaluate(p) {
    const s = this.stops;
    for (let i = 0; i < s.length - 1; i++) {
      const [p0, t0, b0, a0] = s[i], [p1, t1, b1, a1] = s[i + 1];
      if (p <= p1) {
        const t = clamp((p - p0) / (p1 - p0));
        return [mix(t0, t1, t), mix(b0, b1, t), a0 + (a1 - a0) * t];
      }
    }
    const last = s[s.length - 1];
    return [toRgb(last[1]), toRgb(last[2]), last[3]];
  }

  /**
   * Calcula el progreso no lineal relativo a anclajes físicos del DOM.
   * Maneja explícitamente la zona Hero inicial (scrollY <= firstY) interpolando suavemente.
   * @param {number} scrollY
   * @param {number} maxScroll
   * @returns {number}
   */
  computeProgress(scrollY, maxScroll) {
    if (this.anchors.length === 0) return clamp(scrollY / Math.max(1, maxScroll));
    const firstY = this.anchors[0].el ? this.anchors[0].el.offsetTop : 0;
    if (scrollY <= firstY) {
      return Math.max(0, (scrollY / Math.max(1, firstY)) * this.anchors[0].progress);
    }
    if (this.anchors.length < 2) return this.anchors[0].progress;
    for (let i = 0; i < this.anchors.length - 1; i++) {
      const a0 = this.anchors[i], a1 = this.anchors[i + 1];
      if (!a0.el || !a1.el) continue;
      const y0 = a0.el.offsetTop, y1 = a1.el.offsetTop;
      if (scrollY <= y1) {
        const t = clamp((scrollY - y0) / Math.max(1, y1 - y0));
        return a0.progress + (a1.progress - a0.progress) * t;
      }
    }
    const lastA = this.anchors[this.anchors.length - 1];
    const lastY = lastA.el ? lastA.el.offsetTop : 0;
    const rem = scrollY - lastY;
    return clamp(lastA.progress + (1 - lastA.progress) * (rem / Math.max(1, maxScroll - lastY)));
  }

  /**
   * Aplica el degradado al contenedor CSS
   * @param {number} p
   * @returns {number} celestialAlpha
   */
  update(p) {
    if (!this.container) return 0;
    const [top, bot, alpha] = this.evaluate(p);
    this.container.style.background = `linear-gradient(${top}, ${bot})`;
    this.currentColors = [top, bot];
    this.celestialAlpha = alpha;
    return alpha;
  }
}
