/**
 * ZANTIA FRAME SCRUBBER
 * Canvas-based frame sequence player with multi-resolution, octal preloading & responsive scaling.
 */
import { clamp } from '../utils/math.js';

export class FrameScrubber {
  /**
   * @param {{
   *   name: string,
   *   canvas: HTMLCanvasElement,
   *   fit?: 'cover' | 'contain',
   *   basePath?: string,
   *   manifest: { [key: string]: { h: number, v: number } }
   * }} config
   */
  constructor(config) {
    this.name = config.name;
    this.c = config.canvas;
    if (!this.c) return;
    this.ctx = this.c.getContext('2d');
    this.fit = config.fit || 'cover';
    this.basePath = config.basePath || 'frames';
    this.manifest = config.manifest || {};
    this.frames = [];
    this.ori = null;
    this.loaded = 0;
    this.want = 0;
    this.last = -1;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
  }

  isPortrait() {
    return window.innerWidth < window.innerHeight;
  }

  load() {
    const o = this.isPortrait() ? 'v' : 'h';
    if (this.ori === o) return;
    this.ori = o;
    this.loaded = 0;
    this.last = -1;

    const count = (this.manifest[this.name] && this.manifest[this.name][o]) || 71;
    this.frames = new Array(count);

    // Carga primero cada 8vo fotograma para rápida interacción, luego el resto
    const order = [];
    for (let s = 8; s >= 1; s = Math.floor(s / 2)) {
      for (let i = 0; i < count; i += s) {
        if (!order.includes(i)) order.push(i);
      }
    }

    order.forEach(i => {
      const im = new Image();
      im.decoding = 'async';
      im.src = `${this.basePath}/${this.name}-${o}/${String(i).padStart(3, '0')}.webp`;
      im.onload = () => {
        this.loaded++;
        if (this.last < 0) this.draw(this.want, true);
      };
      this.frames[i] = im;
    });
  }

  size() {
    const r = this.c.getBoundingClientRect();
    const w = Math.round(r.width * this.dpr);
    const h = Math.round(r.height * this.dpr);
    if (w && h && (this.c.width !== w || this.c.height !== h)) {
      this.c.width = w;
      this.c.height = h;
      this.last = -1;
    }
  }

  draw(k, force = false) {
    this.want = k;
    const n = this.frames.length;
    if (!n) return;
    const i = Math.round(clamp(k, 0, 1) * (n - 1));

    let j = i;
    for (let d = 0; d < n; d++) {
      const a = this.frames[i - d], b = this.frames[i + d];
      if (a && a.complete && a.naturalWidth) { j = i - d; break; }
      if (b && b.complete && b.naturalWidth) { j = i + d; break; }
    }

    if (j === this.last && !force) return;
    const im = this.frames[j];
    if (!im || !im.naturalWidth) return;

    this.size();
    const W = this.c.width, H = this.c.height;
    const s = (this.fit === 'cover' ? Math.max : Math.min)(W / im.naturalWidth, H / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;

    this.ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    this.last = j;
  }
}
