/**
 * ZANTIA PARTICLES ENGINE
 * Polymorphic Canvas Particle Engine for the 4 circadian experiences:
 * - stars (Dormitas)
 * - sparks (Turbomitas)
 * - petals (Armonitas / Dormitas floaters)
 * - bubbles (Spirubitas)
 */

export class ParticlesEngine {
  /**
   * @param {{
   *   canvas: HTMLCanvasElement,
   *   type: 'stars' | 'sparks' | 'petals' | 'bubbles',
   *   count?: number,
   *   spriteGenerators?: Array<(size: number) => HTMLCanvasElement>
   * }} config
   */
  constructor(config) {
    this.canvas = config.canvas;
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.type = config.type || 'stars';
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.particles = [];
    this.sprites = config.spriteGenerators ? config.spriteGenerators.map(fn => fn(140)) : [];
    if (this.type === 'petals' && this.sprites.length === 0 && typeof document !== 'undefined') {
      this.sprites = [this._createPetalSprite(140), this._createDewDropSprite(140)];
    }
    this.mouseX = 0;
    this.mouseY = 0;
    this.reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._bindPointer();
    this.resize();
  }

  _bindPointer() {
    window.addEventListener('pointermove', e => {
      this.mouseX = e.clientX / window.innerWidth - 0.5;
      this.mouseY = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
  }

  resize() {
    if (!this.canvas) return;
    const w = window.innerWidth, h = window.innerHeight;
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._initParticles();
  }

  _initParticles() {
    const w = window.innerWidth, h = window.innerHeight;
    if (this.type === 'stars') {
      const count = Math.round((w * h) / 5000);
      this.particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.85,
        r: Math.random() * 1.3 + 0.2,
        tw: Math.random() * 6.28
      }));
    } else if (this.type === 'sparks') { // Turbomitas: chispas solares incandescentes
      const count = w < 700 ? 16 : 30;
      this.particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 1.2,
        z: Math.random() * 0.8 + 0.3,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.03,
        vy: -(Math.random() * 0.65 + 0.35), // Deriva ascendente enérgica
        len: Math.random() * 9 + 4,
        sw: Math.random() * 6.28
      }));
    } else if (this.type === 'bubbles') { // Spirubitas: micro-burbujas efervescentes
      const count = w < 700 ? 16 : 32;
      this.particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 1.2,
        r: Math.random() * 2.5 + 0.8,
        vy: -(Math.random() * 0.45 + 0.2), // Flotabilidad positiva
        sw: Math.random() * 6.28
      }));
    } else { // 'petals' (Armonitas / Dormitas botanicals)
      if (this.sprites.length === 0 && typeof document !== 'undefined') {
        this.sprites = [this._createPetalSprite(140), this._createDewDropSprite(140)];
      }
      const count = w < 700 ? 12 : 22;
      this.particles = Array.from({ length: count }, (_, i) => ({
        spriteIndex: i % Math.max(1, this.sprites.length),
        x: Math.random() * w,
        y: Math.random() * h * 1.4,
        z: Math.random() * 0.8 + 0.3,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.008,
        vy: -(Math.random() * 0.16 + 0.05),
        sw: Math.random() * 6.28
      }));
    }
  }

  _createPetalSprite(size = 140) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2, cy = size / 2;
    // Translucent rose quartz petal
    const grad = ctx.createRadialGradient(cx, cy * 0.6, size * 0.1, cx, cy, size * 0.45);
    grad.addColorStop(0, 'rgba(255, 225, 242, 0.95)');
    grad.addColorStop(0.45, 'rgba(244, 114, 182, 0.78)');
    grad.addColorStop(0.8, 'rgba(217, 70, 239, 0.42)');
    grad.addColorStop(1, 'rgba(92, 40, 73, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx, cy * 0.15);
    ctx.bezierCurveTo(cx + size * 0.38, cy * 0.25, cx + size * 0.42, cy * 0.85, cx, cy * 1.05);
    ctx.bezierCurveTo(cx - size * 0.42, cy * 0.85, cx - size * 0.38, cy * 0.25, cx, cy * 0.15);
    ctx.closePath();
    ctx.fill();
    // Translucent petal vein
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx, cy * 0.25);
    ctx.quadraticCurveTo(cx + 2, cy * 0.65, cx, cy * 0.95);
    ctx.stroke();
    return c;
  }

  _createDewDropSprite(size = 140) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2, cy = size / 2, r = size * 0.28;
    // Translucent botanical dew drop
    const grad = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.08, cx, cy, r);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.3, 'rgba(254, 215, 226, 0.6)');
    grad.addColorStop(0.7, 'rgba(244, 114, 182, 0.28)');
    grad.addColorStop(0.9, 'rgba(92, 40, 73, 0.38)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Specular highlight glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }

  render(timestamp, scrollY, fadeAlpha = 1.0) {
    if (!this.canvas || !this.ctx) return;
    const w = window.innerWidth, h = window.innerHeight;
    this.ctx.clearRect(0, 0, w, h);
    if (fadeAlpha <= 0.01) return;

    if (this.type === 'stars') {
      for (const s of this.particles) {
        this.ctx.globalAlpha = fadeAlpha * (this.reduceMotion ? 0.8 : 0.45 + 0.55 * Math.sin(timestamp / 900 + s.tw));
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.r, 0, 6.28);
        this.ctx.fill();
      }
    } else if (this.type === 'sparks') {
      for (const s of this.particles) {
        if (!this.reduceMotion) {
          s.y += s.vy * s.z * 3;
          s.rot += s.vr;
          if (s.y < -50) { s.y = h + 50; s.x = Math.random() * w; }
        }
        const px = s.x + Math.sin(timestamp / 1200 + s.sw) * 14 * s.z - this.mouseX * 30 * s.z;
        const py = ((s.y - scrollY * 0.25 * s.z) % (h + 100) + (h + 100)) % (h + 100) - 50;
        this.ctx.save();
        this.ctx.globalAlpha = fadeAlpha * (0.45 + 0.55 * s.z);
        this.ctx.translate(px, py);
        this.ctx.rotate(s.rot);
        this.ctx.fillStyle = '#ffbe3b';
        this.ctx.shadowColor = '#ea580c';
        this.ctx.shadowBlur = 6 * s.z;
        this.ctx.fillRect(-1.5, -s.len / 2, 3, s.len);
        this.ctx.restore();
      }
    } else if (this.type === 'bubbles') {
      for (const b of this.particles) {
        if (!this.reduceMotion) {
          b.y += b.vy * 2;
          if (b.y < -30) { b.y = h + 30; b.x = Math.random() * w; }
        }
        const px = b.x + Math.sin(timestamp / 600 + b.sw) * 10 - this.mouseX * 25;
        const py = ((b.y - scrollY * 0.2) % (h + 100) + (h + 100)) % (h + 100) - 30;
        this.ctx.save();
        this.ctx.globalAlpha = fadeAlpha * 0.7;
        this.ctx.strokeStyle = '#34d399';
        this.ctx.lineWidth = 1.2;
        this.ctx.beginPath();
        this.ctx.arc(px, py, b.r, 0, 6.28);
        this.ctx.stroke();
        this.ctx.restore();
      }
    } else {
      for (const f of this.particles) {
        if (!this.reduceMotion) {
          f.y += f.vy * f.z * 2;
          f.rot += f.vr;
          if (f.y < -150) { f.y = h + 150; f.x = Math.random() * w; }
        }
        const px = f.x + Math.sin(timestamp / 2400 + f.sw) * 18 * f.z - this.mouseX * 40 * f.z;
        const py = ((f.y - scrollY * 0.35 * f.z) % (h + 300) + (h + 300)) % (h + 300) - 150 - this.mouseY * 30 * f.z;
        const s = 54 * f.z;
        const sprite = this.sprites[f.spriteIndex];
        if (!sprite) continue;
        this.ctx.save();
        this.ctx.globalAlpha = fadeAlpha * (0.35 + 0.55 * f.z);
        this.ctx.translate(px, py);
        this.ctx.rotate(f.rot);
        if (f.z < 0.55) this.ctx.filter = 'blur(2px)';
        this.ctx.drawImage(sprite, -s / 2, -s / 2, s, s);
        this.ctx.restore();
      }
    }
  }
}
