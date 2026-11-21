/**
 * ZANTIA SCROLLYTELLING CONTROLLER
 * Normalized scroll orchestrator and dynamic edge mask controller
 */
import { clamp } from '../utils/math.js';

export class ScrollyController {
  constructor() {
    this.scenes = [];
    this.rafId = null;
    this.subscribers = [];
  }

  /**
   * Registra una escena inmersiva
   * @param {{
   *   id: string,
   *   section: HTMLElement,
   *   stage?: HTMLElement,
   *   onProgress?: (p: number, ctx: any) => void,
   *   onEnter?: () => void,
   *   onLeave?: () => void,
   *   maskTop?: boolean,
   *   maskBottom?: boolean
   * }} scene
   */
  registerScene(scene) {
    if (!scene.section) return this;
    this.scenes.push({
      ...scene,
      isActive: false,
      edgeKey: ''
    });
    return this;
  }

  /**
   * Suscribe un motor continuo (SkyEngine, ParticlesEngine) al tick global
   * @param {(timestamp: number, scrollY: number) => void} fn
   */
  onTick(fn) {
    this.subscribers.push(fn);
  }

  start() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    const loop = (t) => {
      const scrollY = window.scrollY;
      const innerH = window.innerHeight;

      for (const scene of this.scenes) {
        if (!scene.section) continue;
        const r = scene.section.getBoundingClientRect();
        const span = r.height - innerH;
        const rawProgress = span <= 0 ? (r.top <= 0 ? 1 : 0) : -r.top / Math.max(1, span);
        const progress = clamp(rawProgress, 0, 1);

        // Cálculo dinámico de Edge Masking
        if (scene.stage && (scene.maskTop || scene.maskBottom)) {
          const ft = scene.maskTop ? clamp(r.top / innerH) * 45 : 0;
          const fb = scene.maskBottom ? clamp((innerH - r.bottom) / innerH) * 45 : 0;
          const key = ft.toFixed(1) + '|' + fb.toFixed(1);
          if (scene.edgeKey !== key) {
            scene.edgeKey = key;
            scene.stage.style.setProperty('--ft', ft.toFixed(1) + '%');
            scene.stage.style.setProperty('--fb', fb.toFixed(1) + '%');
          }
        }

        // Despacho de progreso si está en proximidad
        const isNear = r.top < innerH * 2.5 && r.bottom > -innerH;
        if (isNear && scene.onProgress) {
          scene.onProgress(progress, { rect: r, timestamp: t, scrollY });
        }

        // Activación de estado dentro del viewport
        const isInside = r.top < innerH * 0.5 && r.bottom > innerH * 0.5;
        if (isInside && !scene.isActive) {
          scene.isActive = true;
          if (scene.onEnter) scene.onEnter();
        } else if (!isInside && scene.isActive) {
          scene.isActive = false;
          if (scene.onLeave) scene.onLeave();
        }
      }

      // Ejecución de motores continuos registrados
      for (const sub of this.subscribers) {
        sub(t, scrollY);
      }

      this.rafId = requestAnimationFrame(loop);
    };

    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  destroy() {
    this.stop();
    this.scenes = [];
    this.subscribers = [];
  }
}
