/**
 * ZANTIA GUMMY PHYSICS 3D
 * Parametric CSS 3D Cube with elastic deformation, specular tracking, sugar burst & haptic feedback.
 */

export class Gummy3D {
  /**
   * @param {{
   *   stage: HTMLElement,
   *   cube?: HTMLElement,
   *   squishWrapper?: HTMLElement,
   *   shadow?: HTMLElement,
   *   canvasFx?: HTMLCanvasElement,
   *   colorTheme?: {
   *     faceBg: string,
   *     coreGradient: string,
   *     specularColor: string,
   *     particleColor: string
   *   },
   *   hapticsPattern?: number | number[],
   *   sugarGrainCount?: number
   * }} config
   */
  constructor(config) {
    this.stage = config.stage;
    if (!this.stage) return;

    this.cube = config.cube || this.stage.querySelector('.cube') || this.stage.querySelector('.gummy-cube');
    this.squish = config.squishWrapper || this.stage.querySelector('.squish') || this.stage;
    this.shadow = config.shadow || this.stage.querySelector('.shadow3d') || this.stage.querySelector('.shadow');
    this.canvas = config.canvasFx || this.stage.querySelector('canvas') || document.createElement('canvas');
    if (!this.canvas.parentNode && this.stage) {
      this.canvas.className = 'canvas-fx';
      this.canvas.style.cssText = 'position: absolute; inset: 0; pointer-events: none; z-index: 10; width: 100%; height: 100%;';
      this.stage.appendChild(this.canvas);
    }
    this.ctx = this.canvas.getContext('2d');
    this.theme = config.colorTheme || {};
    this.haptics = config.hapticsPattern || 14;
    this.sugarCount = config.sugarGrainCount || 1100;
    this.buoyancy = config.buoyancy || false;
    this.particleType = config.particleType || 'grain';

    if (this.stage && this.stage.style) {
      this.stage.style.touchAction = 'pan-y';
    }

    this.rx = -18;
    this.ry = 32;
    this.vx = 0;
    this.vy = 0;
    this.dragging = false;
    this.moved = 0;
    this.lx = 0;
    this.ly = 0;
    this.idle = 0;
    this.grains = [];
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.lastTime = performance.now();
    this.rafId = null;

    this.reduceMotion = typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._generateSugarTexture();
    this._bindEvents();
    this._animate = this._animate.bind(this);
    this.rafId = requestAnimationFrame(this._animate);
  }

  _generateSugarTexture() {
    if (!this.cube) return;
    const tex = document.createElement('canvas');
    tex.width = tex.height = 220;
    const g = tex.getContext('2d');
    for (let i = 0; i < this.sugarCount; i++) {
      g.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.8 + 0.2})`;
      const s = Math.random() * 2.6 + 0.6;
      g.fillRect(Math.random() * 220, Math.random() * 220, s, s);
    }
    this.cube.style.setProperty('--sugar', `url(${tex.toDataURL()})`);
  }

  _bindEvents() {
    if (!this.stage) return;
    this._onPointerDown = (e) => {
      this.dragging = true;
      this.moved = 0;
      this.lx = e.clientX;
      this.ly = e.clientY;
      try { this.stage.setPointerCapture(e.pointerId); } catch (_) {}
    };

    this._onPointerMove = (e) => {
      const r = this.stage.getBoundingClientRect();
      if (this.cube) {
        this.cube.style.setProperty('--lx', `${((e.clientX - r.left) / r.width * 100).toFixed(0)}%`);
        this.cube.style.setProperty('--ly', `${((e.clientY - r.top) / r.height * 100).toFixed(0)}%`);
      }

      if (!this.dragging) return;
      this.vy = (e.clientX - this.lx) * 0.5;
      this.vx = -(e.clientY - this.ly) * 0.5;
      this.ry += this.vy;
      this.rx += this.vx;
      this.moved += Math.abs(e.clientX - this.lx) + Math.abs(e.clientY - this.ly);
      this.lx = e.clientX;
      this.ly = e.clientY;
      this.idle = 0;
    };

    this._onPointerUp = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      try { this.stage.releasePointerCapture(e.pointerId); } catch (_) {}
      if (this.moved < 6) this.squishAndPop();
    };

    this._onPointerCancel = (e) => {
      this.dragging = false;
      try { this.stage.releasePointerCapture(e.pointerId); } catch (_) {}
    };

    this.stage.addEventListener('pointerdown', this._onPointerDown);
    this.stage.addEventListener('pointermove', this._onPointerMove);
    this.stage.addEventListener('pointerup', this._onPointerUp);
    this.stage.addEventListener('pointercancel', this._onPointerCancel);
  }

  _unbindEvents() {
    if (!this.stage) return;
    if (this._onPointerDown) this.stage.removeEventListener('pointerdown', this._onPointerDown);
    if (this._onPointerMove) this.stage.removeEventListener('pointermove', this._onPointerMove);
    if (this._onPointerUp) this.stage.removeEventListener('pointerup', this._onPointerUp);
    if (this._onPointerCancel) this.stage.removeEventListener('pointercancel', this._onPointerCancel);
  }

  squishAndPop() {
    if (this.squish) {
      this.squish.classList.add('down');
      setTimeout(() => this.squish.classList.remove('down'), 130);
    }

    if ('vibrate' in navigator) {
      try { navigator.vibrate(this.haptics); } catch (_) {}
    }

    const r = this.stage.getBoundingClientRect();
    const cx = r.width / 2, cy = r.height / 2;

    if (this.particleType === 'bubble') {
      // Spirubitas: Efervescencia ascendente de micro-burbujas
      for (let i = 0; i < 36; i++) {
        const a = Math.random() * 6.28;
        const speed = Math.random() * 2.5 + 1.2;
        this.grains.push({
          x: cx + Math.cos(a) * 36,
          y: cy + Math.sin(a) * 36,
          vx: Math.cos(a) * speed * 0.6,
          vy: -(Math.random() * 3.2 + 1.2),
          life: 1.0,
          s: Math.random() * 5 + 3,
          type: 'bubble'
        });
      }
    } else if (this.particleType === 'shimmer') {
      // Armonitas: Halo y destellos nacarados
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * 6.28;
        const v = Math.random() * 4.5 + 2;
        this.grains.push({
          x: cx + Math.cos(a) * 30,
          y: cy + Math.sin(a) * 30,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1.2,
          life: 1.0,
          s: Math.random() * 3.5 + 1.5,
          type: 'shimmer'
        });
      }
    } else {
      // Granos de azúcar clásicos
      for (let i = 0; i < 48; i++) {
        const a = Math.random() * 6.28;
        const v = Math.random() * 4.2 + 2;
        this.grains.push({
          x: cx + Math.cos(a) * 40,
          y: cy + Math.sin(a) * 40,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 2,
          life: 1.0,
          s: Math.random() * 2.4 + 1,
          type: 'grain'
        });
      }
    }
  }

  _animate(timestamp) {
    const now = timestamp || performance.now();
    const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000);
    this.lastTime = now;
    const dtScale = dt * 60;

    if (!this.dragging) {
      this.vx *= Math.pow(0.94, dtScale);
      this.vy *= Math.pow(0.94, dtScale);
      this.rx += this.vx * dtScale;
      const autoRotate = (!this.reduceMotion && this.idle > 60) ? (0.25 * dtScale) : 0;
      this.ry += (this.vy * dtScale) + autoRotate;
      this.idle += dtScale;
    }

    // Ingrávida flotación para Spirubitas (buoyancy)
    const buoyancyY = (this.buoyancy && !this.dragging && !this.reduceMotion) ? Math.sin(now / 750) * 8 : 0;
    if (this.cube) this.cube.style.transform = `translateY(${buoyancyY.toFixed(2)}px) rotateX(${this.rx}deg) rotateY(${this.ry}deg)`;
    if (this.shadow) this.shadow.style.transform = `scale(${1 - buoyancyY * 0.015}) scaleX(${1 + Math.sin(this.ry / 40) * 0.08})`;

    const r = this.stage.getBoundingClientRect();
    const targetW = Math.round(r.width * this.dpr);
    const targetH = Math.round(r.height * this.dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    this.ctx.clearRect(0, 0, r.width, r.height);
    this.grains = this.grains.filter(g => g.life > 0);
    for (const g of this.grains) {
      g.x += g.vx * dtScale;
      g.y += g.vy * dtScale;
      if (g.type === 'bubble') {
        g.vy -= 0.04 * dtScale;
        g.x += Math.sin(now / 180 + g.y) * 0.35;
      } else {
        g.vy += 0.18 * dtScale;
      }
      g.life -= 0.02 * dtScale;
      this.ctx.globalAlpha = Math.max(0, g.life);

      if (g.type === 'bubble') {
        this.ctx.strokeStyle = this.theme.particleColor || '#34d399';
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.lineWidth = 1.2;
        this.ctx.beginPath();
        this.ctx.arc(g.x, g.y, g.s, 0, 6.28);
        this.ctx.fill();
        this.ctx.stroke();
      } else if (g.type === 'shimmer') {
        this.ctx.fillStyle = this.theme.particleColor || '#ffd6f0';
        this.ctx.beginPath();
        this.ctx.arc(g.x, g.y, g.s, 0, 6.28);
        this.ctx.fill();
      } else {
        this.ctx.fillStyle = this.theme.particleColor || '#ffffff';
        this.ctx.fillRect(g.x, g.y, g.s, g.s);
      }
    }

    this.rafId = requestAnimationFrame(this._animate);
  }

  destroy() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this._unbindEvents();
    this.grains = [];
  }
}
