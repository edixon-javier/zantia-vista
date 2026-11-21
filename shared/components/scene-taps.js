/* ZANTIA · scene-taps.js
   Escenas por toque en celular, como historias: dentro de una escena larga (sticky, avanzada por scroll)
   tocar la mitad derecha o deslizar a la izquierda lleva al paso siguiente; tocar la mitad izquierda o deslizar
   a la derecha vuelve al anterior. Arriba se ven barras de progreso por paso. El scroll normal sigue funcionando.
   Estilos: shared/components/scene-taps.css. Contrato: shared/CONTRATO-SHELL.md

   import { mountSceneTaps } from '../shared/components/scene-taps.js';
   mountSceneTaps({ scene: '#plato', stage: '#platoStage', steps: [.05, .21, .39, .57, .75, .88] });

   - steps: posiciones (0–1 dentro del recorrido de la escena) donde cada paso ya se ve completo.
     Después del último, el siguiente toque sale de la escena.
   - Solo se activa en pantallas táctiles o de hasta 760 px de ancho. */

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const enabled = () => matchMedia('(hover: none), (max-width: 760px)').matches;
let hintSeen = false;
try { hintSeen = sessionStorage.getItem('zt-taps-hint') === '1'; } catch (e) { /* sin almacenamiento: se vuelve a mostrar */ }

export function mountSceneTaps({ scene, stage, steps = [], hint = 'Toca para seguir' } = {}) {
  const sec = typeof scene === 'string' ? document.querySelector(scene) : scene;
  const st = typeof stage === 'string' ? document.querySelector(stage) : stage;
  if (!sec || !st || !steps.length) return null;

  const ui = document.createElement('div');
  ui.className = 'zt-taps';
  ui.setAttribute('aria-hidden', 'true');
  ui.innerHTML = `<div class="zt-taps__bars">${steps.map(() => '<i><b></b></i>').join('')}</div><span class="zt-taps__hint">${hint}<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></span>`;
  st.appendChild(ui);
  const bars = [...ui.querySelectorAll('.zt-taps__bars b')];
  const hintEl = ui.querySelector('.zt-taps__hint');
  if (hintSeen) hintEl.hidden = true;

  const span = () => Math.max(1, sec.offsetHeight - innerHeight);
  const top = () => sec.getBoundingClientRect().top + scrollY;
  const progress = () => Math.min(1, Math.max(0, (scrollY - top()) / span()));
  const goTo = k => scrollTo({ top: top() + span() * k, behavior: reduce() ? 'instant' : 'smooth' });

  function step(dir) {
    const k = progress(), eps = .015;
    if (dir > 0) {
      const next = steps.find(s => s > k + eps);
      if (next == null) scrollTo({ top: top() + sec.offsetHeight - innerHeight * .35, behavior: reduce() ? 'instant' : 'smooth' }); // salir de la escena
      else goTo(next);
    } else {
      const prev = [...steps].reverse().find(s => s < k - eps);
      goTo(prev == null ? 0 : prev);
    }
    if (!hintSeen) { hintSeen = true; document.querySelectorAll('.zt-taps__hint').forEach(h => { h.hidden = true; }); try { sessionStorage.setItem('zt-taps-hint', '1'); } catch (e) {} }
  }

  // toque: mitad derecha avanza, mitad izquierda retrocede (no se cruza con botones ni enlaces)
  let sx = 0, sy = 0, st0 = 0, moved = false;
  st.addEventListener('touchstart', e => { if (!enabled()) return; const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st0 = Date.now(); moved = false; }, { passive: true });
  st.addEventListener('touchmove', e => { const t = e.touches[0]; if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) moved = true; }, { passive: true });
  st.addEventListener('touchend', e => {
    if (!enabled() || e.target.closest('a,button,input,select,textarea,video[controls]')) return;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { step(dx < 0 ? 1 : -1); return; }   // deslizar de lado
    if (!moved && Date.now() - st0 < 400) step(t.clientX > innerWidth * .4 ? 1 : -1);                  // toque
  }, { passive: true });
  // con mouse en pantallas angostas (y para probar): clic = toque
  st.addEventListener('click', e => {
    if (!enabled() || e.pointerType === 'touch' || e.sourceCapabilities?.firesTouchEvents || e.target.closest('a,button,input,select,textarea')) return;
    step(e.clientX > innerWidth * .4 ? 1 : -1);
  });

  let ticking = false;
  function update() {
    ticking = false;
    const on = enabled() && (() => { const r = sec.getBoundingClientRect(); return r.top <= innerHeight * .5 && r.bottom > innerHeight * .5; })();
    ui.classList.toggle('is-on', on);
    if (!on) return;
    const k = progress();
    bars.forEach((b, i) => { const a = i ? steps[i - 1] : 0, z = steps[i]; b.style.transform = `scaleX(${Math.min(1, Math.max(0, (k - a) / Math.max(.001, z - a))).toFixed(3)})`; });
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  update();
  return { step, update };
}
