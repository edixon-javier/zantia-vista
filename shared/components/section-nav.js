/* ZANTIA · section-nav.js
   Barra de secciones bajo el header (chips que marcan dónde vas), puntos laterales de progreso en computador
   y botón "Saltar la historia" mientras estás dentro de una escena larga.
   Estilos: shared/components/section-nav.css. Contrato: shared/CONTRATO-SHELL.md

   import { mountSectionNav } from '../shared/components/section-nav.js';
   mountSectionNav({
     sections: [{ id: 'plato', label: 'El problema', scene: true }, { id: 'packs', label: 'Packs' }],
     after: '#hero',          // la barra aparece cuando este bloque sale de la pantalla
     skipTo: '#packs',        // a dónde lleva "Saltar la historia"
   });

   - scene: true marca las escenas largas (sticky). Ahí aparece "Saltar la historia" y el salto cae justo en su inicio.
   - Las secciones que no estén en la página (por ejemplo en la versión corta) se omiten solas. */

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';

export function mountSectionNav({ sections = [], after = '', skipTo = '', skipLabel = 'Saltar la historia', dots = true } = {}) {
  const list = sections.map(s => ({ ...s, el: document.getElementById(s.id) })).filter(s => s.el && !s.el.hidden && s.el.offsetParent !== null);
  if (!list.length) return null;
  list.sort((a, b) => a.el.getBoundingClientRect().top - b.el.getBoundingClientRect().top); // orden visual, aunque el CSS reordene
  const afterEl = after ? document.querySelector(after) : null;
  const skipEl = skipTo ? document.querySelector(skipTo) : null;

  const nav = document.createElement('nav');
  nav.className = 'zt-secnav';
  nav.setAttribute('aria-label', 'Secciones de la página');
  nav.innerHTML = `
    <div class="zt-secnav__in">
      <ol class="zt-secnav__list">${list.map(s => `<li><a class="zt-chip" href="#${esc(s.id)}" data-id="${esc(s.id)}"><span>${esc(s.label)}</span></a></li>`).join('')}</ol>
      ${skipEl ? `<a class="zt-skipstory" href="${esc(skipTo)}" hidden><span>${esc(skipLabel)}</span>${ARROW}</a>` : ''}
    </div>
    <span class="zt-secnav__bar" aria-hidden="true"><i></i></span>`;
  document.body.appendChild(nav);
  const scroller = nav.querySelector('.zt-secnav__list');
  const chips = [...nav.querySelectorAll('.zt-chip')];
  const skipBtn = nav.querySelector('.zt-skipstory');
  const bar = nav.querySelector('.zt-secnav__bar i');

  let dotsEl = null, dotBtns = [];
  if (dots) {
    dotsEl = document.createElement('nav');
    dotsEl.className = 'zt-secdots';
    dotsEl.setAttribute('aria-label', 'Progreso de la página');
    dotsEl.innerHTML = `<ol>${list.map(s => `<li><a href="#${esc(s.id)}" data-id="${esc(s.id)}"><i aria-hidden="true"></i><span class="zt-secdots__lbl">${esc(s.label)}</span></a></li>`).join('')}</ol>`;
    document.body.appendChild(dotsEl);
    dotBtns = [...dotsEl.querySelectorAll('a')];
  }

  const navH = () => nav.getBoundingClientRect().height;
  const headerOffset = () => {
    const h = document.querySelector('.zt-header');
    return h && !h.classList.contains('is-hidden') ? h.getBoundingClientRect().height : 0;
  };
  function targetY(s) {
    const top = s.el.getBoundingClientRect().top + scrollY;
    // las escenas sticky arrancan en su borde; el resto deja ver su título bajo la barra.
    // Al bajar, el header se esconde (solo queda la barra); al subir, vuelve a aparecer.
    const header = top > scrollY ? 0 : headerOffset() || (document.querySelector('.zt-header')?.offsetHeight || 0);
    // en secciones de lectura se apunta al contenido (sin el relleno de arriba), con 24 px de aire
    const inner = s.scene ? null : s.el.firstElementChild;
    const y = inner ? inner.getBoundingClientRect().top + scrollY - 24 : top;
    return s.scene ? top : Math.max(0, Math.min(y, top + s.el.offsetHeight) - header - navH());
  }
  function go(s) {
    const y = targetY(s), far = Math.abs(y - scrollY) > innerHeight * 2.5;
    scrollTo({ top: y, behavior: reduce() || far ? 'instant' : 'smooth' });
    // el foco va a la sección para lectores de pantalla, sin mover el scroll
    if (!s.el.hasAttribute('tabindex')) s.el.setAttribute('tabindex', '-1');
    s.el.focus({ preventScroll: true });
  }
  const byId = id => list.find(s => s.id === id);
  [...chips, ...dotBtns].forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(byId(a.dataset.id)); }));
  if (skipBtn) skipBtn.addEventListener('click', e => {
    e.preventDefault();
    const s = byId(skipEl.id) || { el: skipEl, scene: false };
    go(s);
  });

  let active = '', shown = null, inScene = null, ticking = false;
  let peekTimer = null;
  function triggerPeek(id) {
    clearTimeout(peekTimer);
    dotBtns.forEach(c => {
      c.classList.toggle('is-peeking', c.dataset.id === id);
    });
    peekTimer = setTimeout(() => {
      dotBtns.forEach(c => c.classList.remove('is-peeking'));
    }, 2600);
  }

  function update() {
    ticking = false;
    const line = innerHeight * .42;
    let cur = list[0];
    for (const s of list) { if (s.el.getBoundingClientRect().top <= line) cur = s; }
    const before = list[0].el.getBoundingClientRect().top > line;
    const id = before ? '' : cur.id;
    const curIdx = before ? -1 : list.findIndex(s => s.id === cur.id);
    if (id !== active) {
      active = id;
      chips.forEach(c => { const on = c.dataset.id === id; c.classList.toggle('is-on', on); on ? c.setAttribute('aria-current', 'location') : c.removeAttribute('aria-current'); });
      dotBtns.forEach((c, idx) => {
        const on = c.dataset.id === id;
        const passed = curIdx > -1 && idx < curIdx;
        c.classList.toggle('is-on', on);
        c.classList.toggle('is-passed', passed);
        on ? c.setAttribute('aria-current', 'location') : c.removeAttribute('aria-current');
      });
      const chip = chips.find(c => c.dataset.id === id);
      if (chip) {
        const l = chip.offsetLeft - scroller.clientWidth / 2 + chip.offsetWidth / 2;
        scroller.scrollTo({ left: Math.max(0, l), behavior: reduce() ? 'instant' : 'smooth' });
      }
      if (shown && id) {
        triggerPeek(id);
      } else {
        clearTimeout(peekTimer);
        dotBtns.forEach(c => c.classList.remove('is-peeking'));
      }
    }
    // aparece cuando el bloque "after" sale de la pantalla
    const show = !afterEl || afterEl.getBoundingClientRect().bottom < innerHeight * .35;
    if (show !== shown) {
      shown = show;
      nav.classList.toggle('is-on', show);
      dotsEl && dotsEl.classList.toggle('is-on', show);
      nav.inert = !show;
      dotsEl && (dotsEl.inert = !show);
      if (show && active) triggerPeek(active);
    }
    // progreso total de la página
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0})`;
    // "Saltar la historia" solo dentro de una escena larga y antes del destino
    if (skipBtn) {
      const sc = list.find(s => s.scene && (() => { const r = s.el.getBoundingClientRect(); return r.top <= innerHeight * .5 && r.bottom > innerHeight * .5; })());
      const beforeTarget = skipEl.getBoundingClientRect().top > innerHeight;
      const want = sc && beforeTarget ? sc.id : null;
      if (want !== inScene) { inScene = want; skipBtn.hidden = !want; nav.classList.toggle('has-skip', !!want); }
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  update();
  return { nav, dots: dotsEl, update, go: id => { const s = byId(id); s && go(s); } };
}
