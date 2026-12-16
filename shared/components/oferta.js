/* ZANTIA · oferta.js
   Piezas de compra del modelo Spirubitas para cualquier landing. Estilos: shared/components/oferta.css.
   Contrato: shared/CONTRATO-SHELL.md

   import { mountOferta } from '../shared/components/oferta.js';
   const oferta = mountOferta({ sku: 'dormitas', unidad: ['noche', 'noches'], onSelect: i => setPack(i) });
   // y en el setPack de la página: oferta.set(i)

   Lo que busca en la página (todo es opcional):
   - [data-quick]        botón de compra en 1 clic. "hero" y "duo" piden el Dúo; "bar" pide el pack elegido; data-pack="0|1|2" fuerza uno.
   - [data-zo-packs]     caja donde se pintan los 3 packs de la oferta corta (1 clic cada uno).
   - [data-zo-perday]    texto con el precio por día del Dúo.
   - #zoFinal            el final con oferta: [data-zo-seg] [data-zo-price] [data-zo-per] [data-zo-save] [data-zo-gift]
                         [data-zo-buy] [data-zo-buytxt] [data-zo-cart].
   - #zoBar              la barra de compra: [data-zo-name] [data-quick="bar"]. Se ve cuando #zoHeroCta no está en pantalla.
   Usa los packs de shared/config.js y quickOrder del shell (WhatsApp, o el mensaje para copiar mientras no haya número). */

import { PACKS, cop, quickOrder, directCheckout, cart, PRODUCTOS, ORDER, MOMENTOS, agotado, href } from './site-shell.js';
import { mountLandingHeroGummy } from './hero-gummy.js';

export const WA_ICON = '<svg class="zo-wa" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2.5a9.43 9.43 0 0 0-8.1 14.27L2.5 21.5l4.86-1.4a9.44 9.44 0 1 0 4.68-17.6Zm0 17.2a7.77 7.77 0 0 1-3.96-1.08l-.28-.17-2.88.83.85-2.8-.19-.3a7.78 7.78 0 1 1 6.46 3.52Zm4.27-5.82c-.23-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.52.12-.16.23-.6.76-.74.91-.13.16-.27.18-.5.06a6.37 6.37 0 0 1-3.16-2.76c-.24-.41.24-.38.68-1.27.08-.15.04-.29-.02-.4-.06-.12-.52-1.26-.72-1.73-.19-.45-.38-.39-.52-.4h-.45a.86.86 0 0 0-.62.3 2.6 2.6 0 0 0-.81 1.93 4.5 4.5 0 0 0 .95 2.4 10.33 10.33 0 0 0 3.95 3.49c1.47.63 2.04.69 2.78.58.45-.07 1.38-.56 1.58-1.11.2-.55.2-1.02.13-1.11-.05-.1-.21-.16-.44-.27Z"/></svg>';

const dias = p => p.frascos * 30 + p.regalo;
const ahorro = p => PACKS[0].precio * p.frascos - p.precio;
const frascos = n => `${n} ${n > 1 ? 'frascos' : 'frasco'}`;

export function mountOferta({ sku, unidad = ['día', 'días'], inicial = 1, onSelect, onMixChange } = {}) {
  const [u1, uN] = unidad;
  const nombre = PRODUCTOS[sku]?.nombre || '';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  let sel = inicial;
  let selectedSegundo = '';
  const isCorta = typeof document !== 'undefined' && document.documentElement.dataset.version === 'corta';
  const getSegundo = () => (sel === 1 ? selectedSegundo : '');

  // Gomita interactiva ("inclínala · apriétala") en el Hero de cada landing de producto
  mountLandingHeroGummy({ sku });

  // íconos de WhatsApp en los botones o enlaces que lo piden explícitamente
  $$('[data-zo-wa]').forEach(el => {
    if (!el.querySelector('.zo-wa')) el.insertAdjacentHTML('afterbegin', WA_ICON);
  });

  // compra directa a formulario contraentrega
  $$('[data-quick]').forEach(b => b.addEventListener('click', () => {
    const pack = b.dataset.pack != null ? +b.dataset.pack : b.dataset.quick === 'bar' ? sel : 1;
    const segundo = pack === 1 ? getSegundo() : '';
    if (b.dataset.quickMode === 'wa') {
      quickOrder({ sku, pack, segundo });
    } else {
      directCheckout({ sku, pack, segundo });
    }
  }));

  // selector de packs en el Hero (para ?v=corta)
  const heroPacksBox = $('[data-zo-hero-packs]');
  const heroPackBtns = heroPacksBox ? PACKS.map((p, i) => {
    const d = dias(p), btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zo-hp' + (i === sel ? ' is-active' : '') + (p.destacado ? ' top' : '');
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', i === sel);
    btn.innerHTML = `${p.destacado ? '<span class="zo-hp__tag">MÁS PEDIDO</span>' : ''}
      <span class="zo-hp__name">${p.nombre}</span>
      <b class="zo-hp__price">${cop(p.precio)}</b>
      <small class="zo-hp__meta">${d} ${uN} · +${p.regalo} gratis</small>`;
    btn.addEventListener('click', () => choose(i));
    heroPacksBox.appendChild(btn);
    return btn;
  }) : [];

  $$('[data-zo-hero-buy]').forEach(b => b.addEventListener('click', () => directCheckout({ sku, pack: sel, segundo: getSegundo() })));
  $$('[data-zo-hero-wa]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    quickOrder({ sku, pack: sel, segundo: getSegundo() });
  }));

  // Botón discreto para alternar entre versión corta (default) y experiencia completa (?v=larga)
  const buildVersionUrl = toLong => {
    const u = new URL(location.href);
    if (toLong) u.searchParams.set('v', 'larga');
    else u.searchParams.delete('v');
    u.hash = '';
    return u.pathname + (u.search ? u.search : '');
  };
  if (isCorta) {
    const heroActs = $('#zoHeroCtaCorta .zo-hero-actions');
    if (heroActs && !heroActs.querySelector('.zo-version-link')) {
      const a = document.createElement('a');
      a.className = 'zo-version-link';
      a.href = buildVersionUrl(true);
      a.innerHTML = '<span>Ver experiencia completa</span><span aria-hidden="true">→</span>';
      heroActs.appendChild(a);
    }
    const finBuy = $('#zoFinal .zo-buy');
    if (finBuy && !finBuy.querySelector('.zo-version-link')) {
      const a = document.createElement('a');
      a.className = 'zo-version-link zo-version-link--pill';
      a.href = buildVersionUrl(true);
      a.innerHTML = '<span>Ver experiencia completa</span><span aria-hidden="true">→</span>';
      finBuy.appendChild(a);
    }
  } else {
    const heroLarga = $('#zoHeroCta')?.parentElement;
    if (heroLarga && !heroLarga.querySelector('.zo-version-link')) {
      const a = document.createElement('a');
      a.className = 'zo-version-link zo-version-link--back';
      a.href = buildVersionUrl(false);
      a.innerHTML = '<span aria-hidden="true">←</span><span>Ver versión rápida</span>';
      heroLarga.appendChild(a);
    }
  }

  // oferta corta intermedia: 3 packs
  $$('[data-zo-packs]').forEach(box => PACKS.forEach((p, i) => {
    const d = dias(p), b = document.createElement('button');
    b.type = 'button'; b.className = 'zo-mp' + (p.destacado ? ' top' : '');
    b.setAttribute('aria-label', `Pedir Pack ${p.nombre} de ${nombre}: ${frascos(p.frascos)} y ${p.regalo} gomitas de regalo, ${cop(p.precio)}`);
    b.innerHTML = `${p.destacado ? '<span class="tag">EL MÁS PEDIDO</span>' : ''}<b>${p.nombre}</b><strong>${cop(p.precio)}</strong><small>${d} ${uN} · ${cop(p.precio / d)}/${u1}</small><span class="go">Pedir contraentrega</span>`;
    b.addEventListener('click', () => directCheckout({ sku, pack: i }));
    box.appendChild(b);
  }));
  const duo = PACKS[1];
  $$('[data-zo-perday]').forEach(el => { el.textContent = cop(duo.precio / dias(duo)); });

  // final con oferta
  const fin = $('#zoFinal');
  const q = s => fin?.querySelector(s);
  const seg = q('[data-zo-seg]');
  const segBtns = seg ? PACKS.map((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = p.nombre;
    b.addEventListener('click', () => choose(i)); seg.appendChild(b); return b;
  }) : [];
  seg?.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return; e.preventDefault();
    const n = (sel + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 2)) % 3; choose(n); segBtns[n].focus();
  });
  q('[data-zo-buy]')?.addEventListener('click', () => directCheckout({ sku, pack: sel, segundo: getSegundo() }));
  q('[data-zo-cart]')?.addEventListener('click', () => { cart.add({ sku, pack: sel, segundo: getSegundo() }); cart.open(); });
  q('[data-zo-final-wa]')?.addEventListener('click', e => {
    e.preventDefault();
    quickOrder({ sku, pack: sel, segundo: getSegundo() });
  });

  // barra de compra
  const bar = $('#zoBar'), heroCta = $('#zoHeroCta');
  if (bar && heroCta) new IntersectionObserver(([e]) => bar.classList.toggle('show', !e.isIntersecting), { threshold: 0 }).observe(heroCta);
  else bar?.classList.add('show');

  // Integración de chips de combinación para Pack Dúo (solo en historia larga)
  let duoMixEl = null;
  const packsSelector = document.querySelector('#packs .selector');
  const jars = document.querySelectorAll('#jars img');
  const originalJar2Src = jars.length >= 2 ? (jars[1].getAttribute('src') || '') : '';

  function updateDuoDisplay() {
    const p = PACKS[sel];
    const duoMixtoActivo = sel === 1 && selectedSegundo && PRODUCTOS[selectedSegundo];
    const buyBtn = document.querySelector('#buy');
    const bbName = document.querySelector('#bbName');

    if (duoMixtoActivo) {
      const prod2 = PRODUCTOS[selectedSegundo];
      if (buyBtn) {
        buyBtn.textContent = `Pedir Dúo Mixto (${nombre} + ${prod2.nombre}) · ${cop(p.precio)}`;
      }
      if (bbName) {
        bbName.innerHTML = `<span class="wide">${nombre} + ${prod2.nombre} · </span>Pack Dúo · ${cop(p.precio)}`;
      }
      if (bar) {
        const n = bar.querySelector('[data-zo-name]');
        if (n) n.innerHTML = `<span class="wide">${nombre} + ${prod2.nombre} · </span>Pack Dúo · ${cop(p.precio)}`;
      }
      if (jars.length >= 2 && prod2.frasco) {
        jars[1].src = href(prod2.frasco);
      }
    } else {
      if (buyBtn) {
        buyBtn.textContent = `Pedir Pack ${p.nombre} · ${cop(p.precio)}`;
      }
      if (bbName) {
        bbName.innerHTML = `<span class="wide">${nombre} · </span>Pack ${p.nombre} · ${cop(p.precio)}`;
      }
      if (bar) {
        const n = bar.querySelector('[data-zo-name]');
        if (n) n.innerHTML = `<span class="wide">${nombre} · </span>Pack ${p.nombre} · ${cop(p.precio)}`;
      }
      if (jars.length >= 2 && originalJar2Src) {
        jars[1].src = originalJar2Src;
      }
    }
  }

  if (!isCorta && packsSelector && !packsSelector.querySelector('[data-zo-duo-mix]')) {
    duoMixEl = document.createElement('div');
    duoMixEl.className = 'zt-duo-mix';
    duoMixEl.setAttribute('data-zo-duo-mix', '');
    duoMixEl.setAttribute('role', 'region');
    duoMixEl.setAttribute('aria-label', 'Personalización del Pack Dúo');
    duoMixEl.hidden = sel !== 1;

    const orderList = (ORDER && ORDER.length ? ORDER : Object.keys(PRODUCTOS)).filter(k => PRODUCTOS[k]);
    const otras = orderList.filter(k => k !== sku);

    duoMixEl.innerHTML = `
      <span class="zt-duo-mix__lbl">¿Quieres combinar con otra referencia?</span>
      <div class="zt-duo-mix__chips" role="radiogroup" aria-label="Elige la combinación del Pack Dúo">
        <button type="button" class="zt-mix-chip is-active" data-segundo="" role="radio" aria-checked="true" style="--c:${PRODUCTOS[sku]?.color || '#fff'}">
          <i class="zt-mix-dot" aria-hidden="true"></i>
          <span class="zt-mix-name">2 de ${nombre}</span>
          <small class="zt-mix-para">Mismo</small>
        </button>
        ${otras.map(k => `
        <button type="button" class="zt-mix-chip" data-segundo="${k}" role="radio" aria-checked="false" style="--c:${PRODUCTOS[k].color}"${agotado(k) ? ' disabled' : ''}>
          <i class="zt-mix-dot" aria-hidden="true"></i>
          <span class="zt-mix-name">+ ${PRODUCTOS[k].nombre}</span>
          <small class="zt-mix-para">${MOMENTOS?.[k] || PRODUCTOS[k].para}</small>
        </button>`).join('')}
      </div>`;

    const buyBtn = packsSelector.querySelector('#buy');
    if (buyBtn) packsSelector.insertBefore(duoMixEl, buyBtn);
    else packsSelector.appendChild(duoMixEl);

    duoMixEl.querySelectorAll('.zt-mix-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        if (chip.disabled) return;
        selectedSegundo = chip.dataset.segundo || '';
        duoMixEl.querySelectorAll('.zt-mix-chip').forEach(c => {
          const act = c === chip;
          c.classList.toggle('is-active', act);
          c.setAttribute('aria-checked', String(act));
        });
        updateDuoDisplay();
        if (onMixChange) onMixChange(selectedSegundo);
      });
    });
  }

  function set(i) {
    sel = i; const p = PACKS[i], d = dias(p), s = ahorro(p);
    if (duoMixEl) {
      duoMixEl.hidden = i !== 1;
      if (i !== 1) {
        selectedSegundo = '';
        duoMixEl.querySelectorAll('.zt-mix-chip').forEach((c, idx) => {
          c.classList.toggle('is-active', idx === 0);
          c.setAttribute('aria-checked', String(idx === 0));
        });
      }
    }
    updateDuoDisplay();

    segBtns.forEach((b, j) => { b.setAttribute('aria-checked', j === i); b.tabIndex = j === i ? 0 : -1; });
    heroPackBtns.forEach((b, j) => {
      b.classList.toggle('is-active', j === i);
      b.setAttribute('aria-checked', j === i);
    });
    const put = (sel, txt) => { const el = q(sel); if (el) el.textContent = txt; };
    put('[data-zo-price]', cop(p.precio));
    put('[data-zo-per]', `${cop(p.precio / d)} por ${u1} · ${d} ${uN}`);
    put('[data-zo-save]', s ? `Ahorras ${cop(s)} frente a ${p.frascos === 2 ? 'dos' : 'tres'} packs Inicio` : `${PACKS[0].frascos * 30} gomitas más ${p.regalo} de regalo, para empezar`);
    put('[data-zo-gift]', `${frascos(p.frascos)} + ${p.regalo} de regalo`);
    put('[data-zo-buytxt]', `Pedir Pack ${p.nombre} contraentrega · ${cop(p.precio)}`);

    $$('[data-zo-hero-buy]').forEach(btn => {
      btn.textContent = `Pedir Pack ${p.nombre} contraentrega · ${cop(p.precio)}`;
    });

    if (bar && !selectedSegundo) {
      const n = bar.querySelector('[data-zo-name]');
      if (n) n.innerHTML = `<span class="wide">${nombre} · </span>Pack ${p.nombre} · ${cop(p.precio)}`;
      const barBtn = bar.querySelector('[data-quick="bar"]');
      if (barBtn) {
        barBtn.setAttribute('aria-label', `Pedir Pack ${p.nombre} de ${nombre} contraentrega, ${cop(p.precio)}`);
        barBtn.textContent = 'Pedir contraentrega';
      }
    }
  }
  function choose(i) { if (onSelect) onSelect(i); else set(i); }
  set(sel);
  return {
    set,
    get: () => sel,
    getSegundo,
    setSegundo: (s) => {
      selectedSegundo = s;
      if (duoMixEl) {
        duoMixEl.querySelectorAll('.zt-mix-chip').forEach(c => {
          const act = c.dataset.segundo === s;
          c.classList.toggle('is-active', act);
          c.setAttribute('aria-checked', String(act));
        });
      }
      updateDuoDisplay();
    }
  };
}
