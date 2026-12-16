/* ZANTIA · hero-gummy.js
   Gomitas interactivas ("inclínala · apriétala") para el Hero de la Home y los 4 Heroes de producto. */

import { PRODUCTOS, href } from './site-shell.js';

const reduceMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const GUMMY_IMG = {
  dormitas: 'img/gummy-dormitas.webp',
  turbomitas: 'img/gummy-turbomitas.webp',
  armonitas: 'img/gummy-armonitas.webp',
  spirubitas: 'img/gummy-spirubitas.webp',
};

/** Ráfaga ligera de cristales de azúcar desde un punto de la pantalla. */
export function burstSugarAt(x, y, color = '#ffffff', count = 18) {
  if (reduceMotion() || typeof document === 'undefined') return;
  const frag = document.createDocumentFragment();
  const grains = [];
  for (let i = 0; i < count; i++) {
    const g = document.createElement('span');
    g.className = 'zt-hg-grain';
    const size = (Math.random() * 3.4 + 2.2).toFixed(1);
    g.style.width = `${size}px`;
    g.style.height = `${size}px`;
    g.style.left = `${x}px`;
    g.style.top = `${y}px`;
    const isSugar = Math.random() > 0.42;
    g.style.background = isSugar ? '#ffffff' : color;
    g.style.boxShadow = `0 0 6px ${isSugar ? 'rgba(255,255,255,.7)' : color}`;
    const angle = Math.random() * Math.PI * 2;
    const dist = 28 + Math.random() * 58;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 14;
    const rot = Math.round((Math.random() - 0.5) * 260);
    const dur = Math.round(460 + Math.random() * 260);
    frag.appendChild(g);
    grains.push({ g, dx, dy, rot, dur });
  }
  document.body.appendChild(frag);
  grains.forEach(({ g, dx, dy, rot, dur }) => {
    const anim = g.animate(
      [
        { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${(dy + 26).toFixed(1)}px)) scale(0.25) rotate(${rot}deg)`, opacity: 0 },
      ],
      { duration: dur, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => g.remove();
  });
}

/**
 * Vuelve interactiva cualquier gomita de un Hero (tilt 3D, squish elástico, vibración, azúcar y pista sutil).
 * @param {HTMLElement} el
 * @param {{ getColor?: () => string, hint?: string, label?: string, onPop?: (x:number,y:number)=>void }} opts
 */
export function makeGummyInteractive(el, opts = {}) {
  if (!el || el.dataset.ztHgReady) return null;
  el.dataset.ztHgReady = '1';
  el.classList.add('zt-hg-interactive');
  if (!el.hasAttribute('tabindex') && el.tagName !== 'BUTTON') el.setAttribute('tabindex', '0');
  if (!el.hasAttribute('role') && el.tagName !== 'BUTTON') el.setAttribute('role', 'button');
  el.setAttribute('aria-label', opts.label || 'Gomita interactiva: inclínala o apriétala');

  // Envolver contenido en .zt-hg-inner para animar squish/tilt sin interferir con el float del contenedor padre
  let inner = el.querySelector(':scope > .zt-hg-inner');
  if (!inner) {
    inner = document.createElement('span');
    inner.className = 'zt-hg-inner';
    while (el.firstChild) inner.appendChild(el.firstChild);
    el.appendChild(inner);
  }

  let hintEl = null;
  if (opts.hint) {
    hintEl = document.createElement('span');
    hintEl.className = 'zt-hg-hint';
    hintEl.textContent = opts.hint;
    hintEl.setAttribute('aria-hidden', 'true');
    el.appendChild(hintEl);
  }

  const dismissHint = () => {
    if (hintEl && !hintEl.classList.contains('is-done')) {
      hintEl.classList.add('is-done');
    }
  };

  const pop = (cx, cy) => {
    dismissHint();
    el.classList.remove('is-squishing');
    void el.offsetWidth;
    el.classList.add('is-squishing');
    setTimeout(() => el.classList.remove('is-squishing'), 480);

    if (navigator.vibrate) {
      try { navigator.vibrate(14); } catch (_) {}
    }
    const r = el.getBoundingClientRect();
    const x = typeof cx === 'number' ? cx : r.left + r.width / 2;
    const y = typeof cy === 'number' ? cy : r.top + r.height / 2;
    const col = typeof opts.getColor === 'function' ? opts.getColor() : (opts.color || '#c9f59a');
    burstSugarAt(x, y, col, 18);
    if (typeof opts.onPop === 'function') opts.onPop(x, y);
  };

  el.addEventListener('pointermove', e => {
    if (reduceMotion() || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    inner.style.transform = `rotateX(${(-ny * 18).toFixed(1)}deg) rotateY(${(nx * 18).toFixed(1)}deg) scale(1.06)`;
  }, { passive: true });

  el.addEventListener('pointerleave', () => {
    inner.style.transform = '';
  }, { passive: true });

  el.addEventListener('click', e => {
    e.stopPropagation();
    pop(e.clientX || undefined, e.clientY || undefined);
  });

  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pop();
    }
  });

  return { pop, dismissHint };
}

/**
 * Monta una gomita fotográfica interactiva flotante dentro del Hero de una landing de producto.
 * @param {{ sku: string, heroSelector?: string }} opts
 */
export function mountLandingHeroGummy({ sku, heroSelector = '#hero' } = {}) {
  const hero = document.querySelector(heroSelector);
  const imgRel = GUMMY_IMG[sku];
  const prod = PRODUCTOS[sku];
  if (!hero || !imgRel || hero.querySelector('.zt-hero-gummy')) return null;

  // Asegurar que hero tenga posicionamiento para anclar la gomita
  if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';

  // Cargar estilos si no están ya presentes
  if (!document.querySelector('link[href*="hero-gummy.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href('shared/components/hero-gummy.css');
    document.head.appendChild(link);
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'zt-hero-gummy';
  btn.style.setProperty('--c', prod?.color || '#c9f59a');
  btn.innerHTML = `<img src="${href(imgRel)}" alt="Gomita ${prod?.nombre || sku}" width="120" height="120" decoding="async">`;
  hero.appendChild(btn);

  return makeGummyInteractive(btn, {
    color: prod?.color || '#c9f59a',
    hint: 'apriétala',
    label: `Gomita ${prod?.nombre || sku}: inclínala o apriétala`,
  });
}
