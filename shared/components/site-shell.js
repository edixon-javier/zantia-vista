/* ZANTIA · site-shell.js
   Header común, menú de celular, carrito (localStorage) y checkout por WhatsApp con pago contraentrega.
   Contrato: shared/CONTRATO-SHELL.md

   import { mountShell, cart } from '../shared/components/site-shell.js';
   mountShell({ product: 'turbomitas', immersive: ['#hero'], actions: [miBoton] });
   cart.add({ sku: 'turbomitas', pack: 1 }); cart.open();

   Wompi no se carga aquí: queda en shared/integrations/wompi.js, apagado hasta tener llaves reales. */

import * as CFG from '../config.js';
import { startMedicion, getOrigen, origenTexto } from '../integrations/medicion.js';
const {
  WHATSAPP_VENTAS = '',
  PACKS = [],
  COMBO = {},
  PRODUCTOS = {},
  ORDEN_DIA = [],
  GOMITAS_POR_FRASCO = 30,
  REGISTRO = '',
  ORIGEN = null,
  REDES = null,
  esModoDemo = () => false
} = CFG;
const MODO_DEMO = typeof esModoDemo === 'function' ? esModoDemo() : false;

/* ---------- Rutas: todo se resuelve desde la raíz del sitio (dos niveles arriba de este archivo) ---------- */
export const ROOT = new URL('../../', import.meta.url);
export const href = (path = '') => new URL(path, ROOT).href;
export const ORDER = (ORDEN_DIA && ORDEN_DIA.length ? ORDEN_DIA : Object.keys(PRODUCTOS)).filter(k => PRODUCTOS[k]);

const cop = n => '$' + Math.round(n).toLocaleString('es-CO');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Íconos (SVG inline, sin emojis) ---------- */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ${extra}>${d}</svg>`;
const ICON = {
  bag: svg('<path d="M5 8h14l-1.15 11.1a2 2 0 0 1-2 1.9H8.15a2 2 0 0 1-2-1.9L5 8Z"/><path d="M9 10V6.8a3 3 0 0 1 6 0V10"/>'),
  menu: svg('<path d="M4 8.5h16M4 15.5h16"/>'),
  close: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  back: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  plus: svg('<path d="M12 6v12M6 12h12"/>'),
  minus: svg('<path d="M6 12h12"/>'),
  trash: svg('<path d="M4.5 7h15M10 11v5.5M14 11v5.5M6.5 7l.9 11.2a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8L17.5 7M9.5 7V4.5h5V7"/>'),
  copy: svg('<rect x="8.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M15.5 8.5V6.2a1.7 1.7 0 0 0-1.7-1.7H6.2a1.7 1.7 0 0 0-1.7 1.7v7.6a1.7 1.7 0 0 0 1.7 1.7h2.3"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  truck: svg('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  cash: svg('<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>'),
  alert: svg('<path d="M12 4 2.8 19.5h18.4L12 4Z"/><path d="M12 10v4.5M12 17.2v.01"/>'),
  card: svg('<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10.5h19M6.5 15h3"/>'),
  wa: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2.5a9.43 9.43 0 0 0-8.1 14.27L2.5 21.5l4.86-1.4a9.44 9.44 0 1 0 4.68-17.6Zm0 17.2a7.77 7.77 0 0 1-3.96-1.08l-.28-.17-2.88.83.85-2.8-.19-.3a7.78 7.78 0 1 1 6.46 3.52Zm4.27-5.82c-.23-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.52.12-.16.23-.6.76-.74.91-.13.16-.27.18-.5.06a6.37 6.37 0 0 1-3.16-2.76c-.24-.41.24-.38.68-1.27.08-.15.04-.29-.02-.4-.06-.12-.52-1.26-.72-1.73-.19-.45-.38-.39-.52-.4h-.45a.86.86 0 0 0-.62.3 2.6 2.6 0 0 0-.81 1.93 4.5 4.5 0 0 0 .95 2.4 10.33 10.33 0 0 0 3.95 3.49c1.47.63 2.04.69 2.78.58.45-.07 1.38-.56 1.58-1.11.2-.55.2-1.02.13-1.11-.05-.1-.21-.16-.44-.27Z"/></svg>`,
  mark: `<svg class="zt-logo__mark" viewBox="0 0 28 28" width="26" height="26" aria-hidden="true" focusable="false"><circle cx="14" cy="14" r="11.2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M14 2.8a11.2 11.2 0 0 1 0 22.4Z" fill="currentColor"/><circle cx="14" cy="14" r="3.1" fill="var(--zt-bg-solid,#0b0d1c)" stroke="currentColor" stroke-width="1.2"/></svg>`,
};

/* ---------- Carrito ---------- */
const KEY = 'zt-carrito-v1';
const listeners = new Set();
let items = loadItems();

export const isDuoMixto = it => !!(it && it.sku !== 'combo' && it.pack === 1 && it.segundo && it.segundo !== it.sku && PRODUCTOS[it.segundo]);

function validItem(it) {
  if (!it || typeof it !== 'object') return false;
  if (!Number.isInteger(it.qty) || it.qty < 1 || it.qty > 99) return false;
  if (it.sku === 'combo') return !it.gratis || !!PRODUCTOS[it.gratis];
  if (it.pack === 1 && it.segundo) {
    if (!PRODUCTOS[it.segundo]) return false;
  }
  return !!PRODUCTOS[it.sku] && !!PACKS[it.pack];
}
function loadItems() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v)
      ? v.filter(validItem).map(({ sku, pack, qty, gratis, segundo }) => ({
          sku,
          pack: sku === 'combo' ? null : pack,
          qty,
          gratis: gratis || '',
          segundo: segundo || ''
        }))
      : [];
  } catch (e) { return []; }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* modo privado o almacenamiento bloqueado: el carrito vive solo en esta página */ }
  emit();
}
const keyOf = it => {
  if (it.sku === 'combo') return 'combo';
  if (isDuoMixto(it)) {
    const [a, b] = [it.sku, it.segundo].sort();
    return `duo:${a}:${b}`;
  }
  return `${it.sku}:${it.pack}`;
};
const unitPrice = it => it.sku === 'combo' ? COMBO.precio : PACKS[it.pack].precio;
function packText(p) {
  const k = PACKS[p];
  return `Pack ${k.nombre} · ${k.frascos} frasco${k.frascos > 1 ? 's' : ''} · ${k.frascos * GOMITAS_POR_FRASCO + k.regalo} gomitas`;
}
function describe(it) {
  if (it.sku === 'combo') {
    return { titulo: COMBO.nombre, detalle: `Los 4 productos + 1 pack gratis${it.gratis ? ` de ${PRODUCTOS[it.gratis].nombre}` : ''}` };
  }
  if (isDuoMixto(it)) {
    const n1 = PRODUCTOS[it.sku].nombre;
    const n2 = PRODUCTOS[it.segundo].nombre;
    return {
      titulo: 'Pack Dúo Mixto',
      detalle: `1 ${n1} + 1 ${n2} · 2 frascos · 70 gomitas (35 de cada una)`
    };
  }
  return { titulo: PRODUCTOS[it.sku].nombre, detalle: packText(it.pack) };
}
function snapshot() {
  return items.map(it => {
    const d = describe(it);
    return {
      key: keyOf(it),
      sku: it.sku,
      pack: it.pack,
      qty: it.qty,
      gratis: it.gratis || '',
      segundo: it.segundo || '',
      isDuoMixto: isDuoMixto(it),
      nombre: d.titulo,
      detalle: d.detalle,
      precio: unitPrice(it),
      subtotal: unitPrice(it) * it.qty
    };
  });
}
const total = () => items.reduce((s, it) => s + unitPrice(it) * it.qty, 0);
const count = () => items.reduce((s, it) => s + it.qty, 0);
const distinct = () => new Set(items.filter(i => i.sku !== 'combo').flatMap(i => isDuoMixto(i) ? [i.sku, i.segundo] : [i.sku])).size;

function emit() {
  const detail = { items: snapshot(), total: total(), count: count() };
  try { window.dispatchEvent(new CustomEvent('zt:cart', { detail })); } catch (e) {}
  listeners.forEach(fn => { try { fn(detail); } catch (e) { console.error(e); } });
}

/* Agotados (shared/config.js). El combo lleva los 4: si falta uno, tampoco se puede pedir. */
export const agotado = sku => sku === 'combo'
  ? !!COMBO.agotado || ORDER.some(k => PRODUCTOS[k] && PRODUCTOS[k].agotado)
  : !!(PRODUCTOS[sku] && PRODUCTOS[sku].agotado);
export const lineaAgotada = it => {
  if (it.sku === 'combo') return agotado('combo') || (!!it.gratis && agotado(it.gratis));
  if (isDuoMixto(it)) return agotado(it.sku) || agotado(it.segundo);
  return agotado(it.sku);
};
function mensajeAgotadoLinea(it) {
  if (it.sku === 'combo') return agotado(it.sku) ? 'Agotado por ahora. Quítalo para seguir.' : `El pack gratis de ${esc(nombreDe(it.gratis))} está agotado. Elige otro.`;
  if (isDuoMixto(it)) {
    if (agotado(it.sku) && agotado(it.segundo)) return `${nombreDe(it.sku)} y ${nombreDe(it.segundo)} están agotados. Quita este pack para seguir.`;
    if (agotado(it.sku)) return `${nombreDe(it.sku)} está agotado por ahora. Quita este pack para seguir.`;
    if (agotado(it.segundo)) return `El segundo frasco (${nombreDe(it.segundo)}) está agotado por ahora. Cámbialo en el selector para seguir.`;
  }
  return `${nombreDe(it.sku)} está agotado por ahora. Quítalo para seguir.`;
}
const nombreDe = sku => sku === 'combo' ? COMBO.nombre : (PRODUCTOS[sku] ? PRODUCTOS[sku].nombre : sku);
let agotadoSku = '';
let holdAgotado = false; // las páginas llaman cart.add() y enseguida cart.open(): ese open no debe tapar el aviso
function showAgotado(sku) {
  agotadoSku = sku; ensureOverlays(); openLayer('cart', 'agotado');
  holdAgotado = true; setTimeout(() => { holdAgotado = false; }, 0);
}

export const cart = {
  /** Agrega un pack de un producto (pack: 0 Inicio, 1 Dúo, 2 Total) o el combo ({ sku: 'combo', gratis: 'dormitas' }).
      Para Pack Dúo, permite segundo: 'turbomitas' para combinar referencias. */
  add({ sku, pack = 0, qty = 1, gratis = '', segundo = '' } = {}) {
    if (agotado(sku)) { showAgotado(sku); return; }
    if (gratis && agotado(gratis)) gratis = '';
    if (segundo && agotado(segundo)) segundo = '';
    qty = Math.max(1, Math.min(99, parseInt(qty, 10) || 1));

    if (sku === 'combo') {
      const cur = items.find(i => i.sku === 'combo');
      if (cur) { cur.qty = Math.min(99, cur.qty + qty); if (gratis && PRODUCTOS[gratis]) cur.gratis = gratis; }
      else items.push({ sku: 'combo', pack: null, qty, gratis: PRODUCTOS[gratis] ? gratis : '', segundo: '' });
      lastAdded = 'combo';
    } else {
      if (!PRODUCTOS[sku]) { console.warn('[zantia] sku desconocido:', sku); return; }
      pack = PACKS[pack] ? Number(pack) : 0;

      if (pack === 1) {
        if (segundo && PRODUCTOS[segundo] && segundo !== sku) {
          const [s1, s2] = [sku, segundo].sort();
          const cur = items.find(i => isDuoMixto(i) && ((i.sku === s1 && i.segundo === s2) || (i.sku === s2 && i.segundo === s1)));
          if (cur) cur.qty = Math.min(99, cur.qty + qty);
          else items.push({ sku: s1, pack: 1, qty, gratis: '', segundo: s2 });
          lastAdded = `duo:${s1}:${s2}`;
        } else {
          const cur = items.find(i => i.sku === sku && i.pack === 1 && (!i.segundo || i.segundo === sku));
          if (cur) cur.qty = Math.min(99, cur.qty + qty);
          else items.push({ sku, pack: 1, qty, gratis: '', segundo: '' });
          lastAdded = `${sku}:1`;
        }
      } else if (pack === 0 && qty === 1) {
        // Auto-bundle: si ya hay un frasco individual (pack 0) en el carrito, se combinan en un Pack Dúo ($149.000)
        const candIdx = items.findIndex(i => i.pack === 0 && i.qty > 0 && i.sku !== 'combo');
        if (candIdx !== -1) {
          const cand = items[candIdx];
          if (cand.qty === 1) items.splice(candIdx, 1);
          else cand.qty -= 1;

          if (cand.sku === sku) {
            const cur = items.find(i => i.sku === sku && i.pack === 1 && (!i.segundo || i.segundo === sku));
            if (cur) cur.qty = Math.min(99, cur.qty + 1);
            else items.push({ sku, pack: 1, qty: 1, gratis: '', segundo: '' });
            lastAdded = `${sku}:1`;
          } else {
            const [s1, s2] = [cand.sku, sku].sort();
            const cur = items.find(i => isDuoMixto(i) && ((i.sku === s1 && i.segundo === s2) || (i.sku === s2 && i.segundo === s1)));
            if (cur) cur.qty = Math.min(99, cur.qty + 1);
            else items.push({ sku: s1, pack: 1, qty: 1, gratis: '', segundo: s2 });
            lastAdded = `duo:${s1}:${s2}`;
          }
        } else {
          const cur = items.find(i => i.sku === sku && i.pack === 0);
          if (cur) cur.qty = Math.min(99, cur.qty + qty);
          else items.push({ sku, pack: 0, qty, gratis: '', segundo: '' });
          lastAdded = `${sku}:0`;
        }
      } else {
        const cur = items.find(i => i.sku === sku && i.pack === pack);
        if (cur) cur.qty = Math.min(99, cur.qty + qty);
        else items.push({ sku, pack, qty, gratis: '', segundo: '' });
        lastAdded = `${sku}:${pack}`;
      }
    }
    persist(); bumpBadge();
    try { window.dispatchEvent(new CustomEvent('zt:add', { detail: { sku, pack: sku === 'combo' ? null : pack, qty, gratis, segundo } })); } catch (e) {}
  },
  remove(key) { items = items.filter(i => keyOf(i) !== key); persist(); },
  setQty(key, qty) {
    const it = items.find(i => keyOf(i) === key); if (!it) return;
    qty = parseInt(qty, 10) || 0;
    if (qty < 1) return cart.remove(key);
    it.qty = Math.min(99, qty); persist();
  },
  setPack(key, pack) {
    const it = items.find(i => keyOf(i) === key); if (!it || it.sku === 'combo' || !PACKS[pack]) return;
    pack = Number(pack);
    if (pack !== 1) it.segundo = '';
    const twin = items.find(i => i !== it && i.sku === it.sku && i.pack === pack && (!isDuoMixto(i) || i.segundo === it.segundo));
    if (twin) { twin.qty = Math.min(99, twin.qty + it.qty); items = items.filter(i => i !== it); } else it.pack = pack;
    persist();
  },
  setSegundo(key, segundo) {
    const it = items.find(i => keyOf(i) === key);
    if (!it || it.sku === 'combo' || it.pack !== 1) return;
    segundo = segundo && PRODUCTOS[segundo] && segundo !== it.sku && !agotado(segundo) ? segundo : '';
    if (!segundo) {
      it.segundo = '';
      const twin = items.find(i => i !== it && i.sku === it.sku && i.pack === 1 && !isDuoMixto(i));
      if (twin) {
        twin.qty = Math.min(99, twin.qty + it.qty);
        items = items.filter(i => i !== it);
      }
    } else {
      const [s1, s2] = [it.sku, segundo].sort();
      it.sku = s1;
      it.segundo = s2;
      const twin = items.find(i => i !== it && isDuoMixto(i) && ((i.sku === s1 && i.segundo === s2) || (i.sku === s2 && i.segundo === s1)));
      if (twin) {
        twin.qty = Math.min(99, twin.qty + it.qty);
        items = items.filter(i => i !== it);
      }
    }
    persist();
  },
  setGratis(sku) { const it = items.find(i => i.sku === 'combo'); if (it && ((PRODUCTOS[sku] && !agotado(sku)) || sku === '')) { it.gratis = sku; persist(); } },
  /** Cambia los productos sueltos por el Combo 4 + 1. */
  toCombo(gratis = '') {
    if (agotado('combo')) { showAgotado('combo'); return; }
    items = [{ sku: 'combo', pack: null, qty: 1, gratis: PRODUCTOS[gratis] && !agotado(gratis) ? gratis : '', segundo: '' }]; lastAdded = 'combo'; persist();
  },
  clear() { items = []; persist(); },
  get items() { return snapshot(); },
  get total() { return total(); },
  get count() { return count(); },
  open(view = 'cart') { if (holdAgotado) return; ensureOverlays(); openLayer('cart', view); },
  close() { closeLayer('cart'); },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

window.addEventListener('storage', e => { if (e.key === KEY) { items = loadItems(); emit(); } });
window.addEventListener('zt:open-cart', () => cart.open());

/* ---------- Estado de UI ---------- */
let mounted = false, overlaysReady = false, lastAdded = '', current = null, view = 'cart';
let headerEl, countEl, cartBtn, burgerBtn, menuLayer, cartLayer, panelBody, panelFoot, backBtn, titleEl, eyebrowEl, liveEl;
let opts = { product: '', immersive: [] };
let lastFocus = null;
const form = { nombre: '', cedula: '', celular: '', correo: '', departamento: '', ciudad: '', barrio: '', direccion: '', notas: '', autoriza: false };
let lastMessage = '', quickMode = false, orderRef = '';

/* Referencia del pedido: va en el mensaje de WhatsApp y, cuando exista, en el pedido de WooCommerce.
   Se conserva mientras el carrito no cambie, para que reenviar el mismo pedido no cree otro. */
const REF_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newRef() {
  let s = '';
  try { const b = crypto.getRandomValues(new Uint8Array(6)); b.forEach(n => { s += REF_ABC[n % REF_ABC.length]; }); }
  catch (e) { for (let i = 0; i < 6; i++) s += REF_ABC[Math.floor(Math.random() * REF_ABC.length)]; }
  return 'ZT-' + s;
}
let checkoutSent = false; // InitiateCheckout una vez por carrito, aunque vaya y vuelva entre vistas
listeners.add(() => { orderRef = ''; checkoutSent = false; });

export const DEPARTAMENTOS = ['Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá', 'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada'];

export const MOMENTOS = {
  turbomitas: 'Al despertar',
  armonitas: 'En el desayuno',
  spirubitas: 'A media mañana',
  dormitas: 'Antes de dormir',
};

/* ---------- Header ---------- */
function navLinks(active) {
  return ORDER.map(k => {
    const p = PRODUCTOS[k];
    const cur = k === active ? ' aria-current="page"' : '';
    const momento = MOMENTOS[k] || p.para || '';
    return `<li><a class="zt-nav__link" data-zt-nav="${k}" href="${href(p.url)}" style="--c:${p.color}"${cur}>` +
      `<i class="zt-dot" aria-hidden="true"></i>` +
      `<span class="zt-nav__name">${esc(p.nombre)}</span>` +
      `<small class="zt-nav__momento">${esc(momento)}</small>` +
      `<span class="zt-nav__bar" aria-hidden="true"></span>` +
    `</a></li>`;
  }).join('') + `<li><a class="zt-nav__link zt-nav__combo" data-zt-nav="combo" href="${href(COMBO.url)}"${active === 'combo' ? ' aria-current="page"' : ''}><span class="zt-combo-dots" aria-hidden="true">${ORDER.map(k => `<i style="--c:${PRODUCTOS[k].color}"></i>`).join('')}</span><span>Combo 4+1</span></a></li>`;
}

function buildHeader() {
  const main = document.querySelector('main');
  if (main && !main.id) main.id = 'zt-main';
  const skip = document.createElement('a');
  skip.className = 'zt-skip'; skip.href = '#' + (main ? main.id : 'zt-main'); skip.textContent = 'Saltar al contenido';

  headerEl = document.createElement('header');
  headerEl.className = 'zt-header';
  headerEl.innerHTML = `
    <div class="zt-header__in">
      <a class="zt-logo" href="${href('index.html')}" aria-label="Zantia, ir al inicio"><img src="${href('img/logo-zantia.webp')}" alt="Zantia" class="zt-logo__img"><span class="zt-logo__word">ZANTIA</span></a>
      <nav class="zt-nav" aria-label="Productos"><ul>${navLinks(opts.product)}</ul></nav>
      <div class="zt-actions">
        <div class="zt-extra" hidden></div>
        <button type="button" class="zt-iconbtn zt-cartbtn" aria-haspopup="dialog" aria-controls="zt-cart" aria-label="Abrir carrito">
          ${ICON.bag}<span class="zt-count" aria-hidden="true" hidden>0</span>
        </button>
        <button type="button" class="zt-iconbtn zt-burger" aria-haspopup="dialog" aria-controls="zt-menu" aria-expanded="false" aria-label="Abrir menú">${ICON.menu}</button>
      </div>
    </div>`;
  document.body.prepend(headerEl);
  document.body.prepend(skip);
  mountActions(opts.actions);
  countEl = headerEl.querySelector('.zt-count');
  cartBtn = headerEl.querySelector('.zt-cartbtn');
  burgerBtn = headerEl.querySelector('.zt-burger');
  cartBtn.addEventListener('click', () => cart.open());
  burgerBtn.addEventListener('click', () => { ensureOverlays(); openLayer('menu'); });
}

/* Controles propios de la página dentro del header, junto al carrito (opción actions).
   Acepta un elemento, una lista de elementos o un HTML. Los elementos se mueven (conservan sus eventos). */
function mountActions(a) {
  const box = headerEl.querySelector('.zt-extra');
  if (!box || a == null || a === '') return;
  if (typeof a === 'string') box.insertAdjacentHTML('beforeend', a);
  else (a instanceof Element ? [a] : [...a]).forEach(n => n instanceof Element && box.appendChild(n));
  box.hidden = !box.children.length;
}

function updateBadge() {
  if (!countEl) return;
  const n = count();
  countEl.textContent = n > 99 ? '99+' : String(n);
  countEl.hidden = n === 0;
  cartBtn.setAttribute('aria-label', n ? `Abrir carrito, ${n} ${n === 1 ? 'producto' : 'productos'}, total ${cop(total())}` : 'Abrir carrito, vacío');
}
function bumpBadge() {
  if (!cartBtn || reduceMotion()) return;
  cartBtn.classList.remove('is-bump'); void cartBtn.offsetWidth; cartBtn.classList.add('is-bump');
}

/* Header transparente sobre secciones inmersivas, se esconde al bajar y aparece al subir */
let immEls = [], lastY = 0, ticking = false;
function resolveImmersive() {
  immEls = (opts.immersive || []).flatMap(s => { try { return [...document.querySelectorAll(s)]; } catch (e) { return []; } });
}
function headerH() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zt-header-h')) || 64; }
function updateHeader() {
  ticking = false;
  if (!headerEl) return;
  const y = Math.max(0, window.scrollY), h = headerH();
  if (!immEls.length && opts.immersive && opts.immersive.length) resolveImmersive();
  const line = h * 0.6;
  const imm = immEls.some(el => { const r = el.getBoundingClientRect(); return r.top <= line && r.bottom > line && r.height > 0; });
  headerEl.classList.toggle('is-immersive', imm);
  headerEl.classList.toggle('is-top', y < 8);
  const dy = y - lastY;
  const locked = document.documentElement.classList.contains('zt-locked');
  if (!locked) {
    if (y < h * 1.5) setHidden(false);
    else if (dy > 6) setHidden(true);
    else if (dy < -6) setHidden(false);
    if (Math.abs(dy) > 6) lastY = y;
  }
}
function setHidden(v) {
  if (headerEl.classList.contains('is-hidden') === v) return;
  if (v && headerEl.contains(document.activeElement)) return; // no esconder lo que tiene el foco
  headerEl.classList.toggle('is-hidden', v);
  document.documentElement.style.setProperty('--zt-header-offset', v ? '0px' : 'var(--zt-header-h)');
  document.documentElement.toggleAttribute('data-zt-header-hidden', v);
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(updateHeader); } };

/* ---------- Capas (menú y carrito) ---------- */
function ensureOverlays() {
  if (overlaysReady) return;
  overlaysReady = true;
  // Menú (panel desde abajo en celular)
  menuLayer = document.createElement('div');
  menuLayer.className = 'zt-layer zt-menu';
  menuLayer.id = 'zt-menu';
  menuLayer.hidden = true;
  menuLayer.innerHTML = `
    <div class="zt-scrim" data-close></div>
    <div class="zt-sheet" role="dialog" aria-modal="true" aria-labelledby="zt-menu-title">
      <div class="zt-grab" aria-hidden="true"></div>
      <div class="zt-sheet__head">
        <div class="zt-menu__brand-wrap">
          <div class="zt-menu__brand">
            <img src="${href('img/logo-zantia.webp')}" alt="Zantia" class="zt-menu__logo">
            <span class="zt-menu__brand-name">ZANTIA</span>
          </div>
          <div><span class="zt-eyebrow">Un día completo</span><h2 id="zt-menu-title" class="zt-h2">¿Qué momento buscas?</h2></div>
        </div>
        <button type="button" class="zt-iconbtn zt-x" data-close aria-label="Cerrar menú">${ICON.close}</button>
      </div>
      <ul class="zt-menu__list">
        ${ORDER.map(k => { const p = PRODUCTOS[k]; const momento = MOMENTOS[k] || p.para || ''; return `
        <li><a class="zt-menu__item" data-zt-menu="${k}" href="${href(p.url)}" style="--c:${p.color}"${k === opts.product ? ' aria-current="page"' : ''}>
          <span class="zt-menu__hora">${esc(momento)}</span>
          <span class="zt-menu__txt"><b>${esc(p.nombre)}</b><small>${esc(p.para)}</small></span>
          <span class="zt-menu__go">${ICON.arrow}</span></a></li>`; }).join('')}
      </ul>
      <a class="zt-menu__combo" href="${href(COMBO.url)}">
        <span class="zt-combo-dots" aria-hidden="true">${ORDER.map(k => `<i style="--c:${PRODUCTOS[k].color}"></i>`).join('')}</span>
        <span class="zt-menu__txt"><b>${esc(COMBO.nombre)}</b><small>Los cuatro y uno más, el que elijas</small></span>
        <span class="zt-menu__price"><b>${cop(COMBO.precio)}</b><s>${cop(COMBO.tachado)}</s></span>
      </a>
      <a class="zt-menu__home" href="${href('index.html')}">Ir al inicio</a>
    </div>`;
  document.body.appendChild(menuLayer);
  menuLayer.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) closeLayer('menu');
    else if (e.target.closest('a')) closeLayer('menu', true);
  });

  // Carrito y checkout
  cartLayer = document.createElement('div');
  cartLayer.className = 'zt-layer zt-cart';
  cartLayer.id = 'zt-cart';
  cartLayer.hidden = true;
  cartLayer.innerHTML = `
    <div class="zt-scrim" data-close></div>
    <div class="zt-panel" role="dialog" aria-modal="true" aria-labelledby="zt-cart-title">
      <div class="zt-grab" aria-hidden="true"></div>
      <div class="zt-panel__head">
        <button type="button" class="zt-iconbtn zt-back" aria-label="Volver al carrito" hidden>${ICON.back}</button>
        <div class="zt-panel__titles"><span class="zt-eyebrow" id="zt-cart-eyebrow">Envío gratis · pagas al recibir</span><h2 id="zt-cart-title" class="zt-h2">Tu pedido</h2></div>
        <button type="button" class="zt-iconbtn zt-x" data-close aria-label="Cerrar carrito">${ICON.close}</button>
      </div>
      <div class="zt-panel__body"></div>
      <div class="zt-panel__foot"></div>
      <p class="zt-sr" aria-live="polite" id="zt-live"></p>
    </div>`;
  document.body.appendChild(cartLayer);
  panelBody = cartLayer.querySelector('.zt-panel__body');
  panelFoot = cartLayer.querySelector('.zt-panel__foot');
  backBtn = cartLayer.querySelector('.zt-back');
  titleEl = cartLayer.querySelector('#zt-cart-title');
  eyebrowEl = cartLayer.querySelector('#zt-cart-eyebrow');
  liveEl = cartLayer.querySelector('#zt-live');
  cartLayer.addEventListener('click', onCartClick);
  cartLayer.addEventListener('change', onCartChange);
  const onField = e => { const f = e.target.closest('[data-field]'); if (f) { form[f.dataset.field] = f.type === 'checkbox' ? f.checked : f.value; if (f.getAttribute('aria-invalid') === 'true') validateField(f); } };
  cartLayer.addEventListener('input', onField);
  cartLayer.addEventListener('change', onField);
  cartLayer.addEventListener('submit', onSubmit);
  backBtn.addEventListener('click', () => setView('cart', true));

  document.addEventListener('keydown', onKey);
  cart.onChange(() => { if (current === 'cart' && view === 'cart') renderCart(); });
}

const LAYERS = () => ({ menu: menuLayer, cart: cartLayer });
function openLayer(name, v) {
  const layer = LAYERS()[name]; if (!layer) return;
  if (current && current !== name) closeLayer(current, true, true);
  if (name === 'cart') setView(v || 'cart');
  if (current === name) return;
  lastFocus = document.activeElement;
  current = name;
  layer.hidden = false;
  document.documentElement.classList.add('zt-locked');
  if (name === 'menu') burgerBtn && burgerBtn.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('is-open')));
  setTimeout(() => { const f = firstFocusable(layer.querySelector('[role="dialog"]')); f && f.focus({ preventScroll: true }); }, reduceMotion() ? 0 : 60);
}
function closeLayer(name, keepFocus = false, swap = false) {
  const layer = LAYERS()[name]; if (!layer || layer.hidden) return;
  layer.classList.remove('is-open');
  if (current === name) current = null;
  if (name === 'menu') burgerBtn && burgerBtn.setAttribute('aria-expanded', 'false');
  if (!swap) document.documentElement.classList.remove('zt-locked');
  const done = () => { if (!layer.classList.contains('is-open')) layer.hidden = true; };
  if (reduceMotion()) done(); else setTimeout(done, 380);
  if (!keepFocus && lastFocus && document.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
}
function focusables(root) {
  return [...root.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')]
    .filter(el => !el.hidden && el.offsetParent !== null);
}
function firstFocusable(root) { return focusables(root).find(el => !el.classList.contains('zt-x')) || focusables(root)[0]; }
function onKey(e) {
  if (!current) return;
  const layer = LAYERS()[current];
  if (e.key === 'Escape') { e.preventDefault(); closeLayer(current); return; }
  if (e.key === 'Tab') {
    const f = focusables(layer.querySelector('[role="dialog"]')); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!layer.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  }
}

/* ---------- Vistas del panel ---------- */
function setView(v, focus = false) {
  view = v;
  cartLayer.dataset.view = v;
  if (v !== 'done') quickMode = false;
  backBtn.hidden = v === 'cart' || quickMode || (v === 'agotado' && !items.length);
  if (v === 'agotado') { titleEl.textContent = 'Agotado por ahora'; eyebrowEl.textContent = nombreDe(agotadoSku); renderAgotado(); }
  if (v === 'cart') { titleEl.textContent = 'Tu pedido'; eyebrowEl.textContent = 'Envío gratis · pagas al recibir'; renderCart(); }
  if (v === 'checkout') { titleEl.textContent = 'Tus datos de entrega'; eyebrowEl.textContent = 'Paso 2 de 2 · contraentrega'; renderCheckout();
    if (view === 'checkout' && !checkoutSent) { checkoutSent = true; try { window.dispatchEvent(new CustomEvent('zt:checkout', { detail: { items: snapshot(), total: total() } })); } catch (e) {} } }
  if (v === 'done') {
    if (MODO_DEMO) {
      titleEl.textContent = quickMode ? 'Mensaje de pedido (Demo)' : 'Pedido simulado';
      eyebrowEl.textContent = 'Modo portafolio · sin envío real';
    } else {
      titleEl.textContent = quickMode ? 'Tu pedido por WhatsApp' : WHATSAPP_VENTAS ? 'Ya casi' : 'Tu pedido está listo';
      eyebrowEl.textContent = 'Confirmación por WhatsApp';
    }
    renderDone();
  }
  panelBody.scrollTop = 0;
  if (focus) { const f = firstFocusable(panelBody) || backBtn; setTimeout(() => f && f.focus({ preventScroll: true }), 30); }
}

const jarImg = sku => `<span class="zt-jar" style="--c:${PRODUCTOS[sku].color}"><img src="${href(PRODUCTOS[sku].frasco)}" alt="" width="64" height="40" loading="lazy" decoding="async"></span>`;

function renderCart() {
  if (!panelBody) return;
  updateBadge();
  const list = snapshot();
  if (!list.length) {
    panelBody.innerHTML = `
      <div class="zt-empty">
        <p class="zt-empty__t">Tu carrito está vacío.</p>
        <p class="zt-muted">Elige el momento del día que quieres acompañar.</p>
        <ul class="zt-empty__list">${ORDER.map(k => { const p = PRODUCTOS[k]; return `<li><a href="${href(p.url)}" style="--c:${p.color}"><i class="zt-dot" aria-hidden="true"></i><span>${esc(p.nombre)}</span><small>${p.hora}</small></a></li>`; }).join('')}</ul>
      </div>`;
    panelFoot.innerHTML = `<a class="zt-btn zt-btn--ghost" href="${href(COMBO.url)}" data-close-link>Ver el Combo 4 + 1</a>`;
    return;
  }
  const rows = list.map(it => {
    const isCombo = it.sku === 'combo';
    const isMixto = it.isDuoMixto;
    const thumb = isCombo
      ? `<span class="zt-jar zt-jar--combo" aria-hidden="true">${ORDER.map(k => `<i style="--c:${PRODUCTOS[k].color}"></i>`).join('')}<b>+1</b></span>`
      : isMixto
      ? `<span class="zt-jar zt-jar--duo" style="--c:${PRODUCTOS[it.sku].color};--c2:${PRODUCTOS[it.segundo].color}" aria-hidden="true">
          <img src="${href(PRODUCTOS[it.sku].frasco)}" alt="" width="48" height="32" loading="lazy">
          <img src="${href(PRODUCTOS[it.segundo].frasco)}" alt="" width="48" height="32" loading="lazy">
         </span>`
      : jarImg(it.sku);

    let control = '';
    if (isCombo) {
      control = `<label class="zt-mini"><span>Pack gratis</span><select data-gratis aria-label="Elige cuál pack va gratis"><option value="">Elígelo aquí</option>${ORDER.map(k => `<option value="${k}"${it.gratis === k ? ' selected' : ''}${agotado(k) ? ' disabled' : ''}>${esc(PRODUCTOS[k].nombre)}${agotado(k) ? ' (agotado)' : ''}</option>`).join('')}</select></label>`;
    } else if (it.pack === 1) {
      control = `
        <div class="zt-duo-controls">
          <label class="zt-mini"><span>Pack</span><select data-pack aria-label="Pack de ${esc(it.nombre)}">${PACKS.map(p => `<option value="${p.id}"${p.id === it.pack ? ' selected' : ''}>${esc(p.nombre)} · ${cop(p.precio)}</option>`).join('')}</select></label>
          <label class="zt-mini"><span>Combinar</span><select data-segundo aria-label="Combinar referencias del Pack Dúo">
            <option value=""${!it.segundo || it.segundo === it.sku ? ' selected' : ''}>2 de ${esc(PRODUCTOS[it.sku].nombre)}</option>
            ${ORDER.filter(k => k !== it.sku).map(k => `<option value="${k}"${it.segundo === k ? ' selected' : ''}${agotado(k) ? ' disabled' : ''}>+ ${esc(PRODUCTOS[k].nombre)}${agotado(k) ? ' (agotado)' : ''}</option>`).join('')}
          </select></label>
        </div>`;
    } else {
      control = `<label class="zt-mini"><span>Pack</span><select data-pack aria-label="Pack de ${esc(it.nombre)}">${PACKS.map(p => `<option value="${p.id}"${p.id === it.pack ? ' selected' : ''}>${esc(p.nombre)} · ${cop(p.precio)}</option>`).join('')}</select></label>`;
    }

    const colorStyle = isCombo
      ? '#f4efe6'
      : isMixto
      ? `linear-gradient(135deg, ${PRODUCTOS[it.sku].color}, ${PRODUCTOS[it.segundo].color})`
      : PRODUCTOS[it.sku].color;

    return `
      <li class="zt-line${it.key === lastAdded ? ' is-new' : ''}${lineaAgotada(it) ? ' is-agotado' : ''}" data-key="${esc(it.key)}" style="--c:${colorStyle}">
        ${thumb}
        <div class="zt-line__main">
          <div class="zt-line__top"><b class="zt-line__name">${esc(it.nombre)}</b><span class="zt-line__sub">${cop(it.subtotal)}</span></div>
          <span class="zt-line__det">${esc(it.detalle)}</span>
          ${lineaAgotada(it) ? `<span class="zt-line__agotado" role="note">${esc(mensajeAgotadoLinea(it))}</span>` : ''}
          <div class="zt-line__ctl">
            ${control}
            <div class="zt-qty" role="group" aria-label="Cantidad de ${esc(it.nombre)}">
              <button type="button" class="zt-qbtn" data-dec aria-label="Quitar uno">${ICON.minus}</button>
              <output aria-live="polite">${it.qty}</output>
              <button type="button" class="zt-qbtn" data-inc aria-label="Agregar uno">${ICON.plus}</button>
            </div>
            <button type="button" class="zt-qbtn zt-del" data-del aria-label="Eliminar ${esc(it.nombre)} del carrito">${ICON.trash}</button>
          </div>
        </div>
      </li>`;
  }).join('');
  const hasCombo = list.some(i => i.sku === 'combo');
  const d = distinct();
  const sueltos = list.filter(i => i.sku !== 'combo').reduce((s, i) => s + i.subtotal, 0);
  const ahorro = sueltos - COMBO.precio;
  const suggest = !hasCombo && d >= 3 && !agotado('combo') ? `
    <aside class="zt-suggest" aria-labelledby="zt-sug-t">
      <span class="zt-combo-dots" aria-hidden="true">${ORDER.map(k => `<i style="--c:${PRODUCTOS[k].color}"></i>`).join('')}</span>
      <p id="zt-sug-t" class="zt-suggest__t">Llevas ${d} de los 4. ¿Te pasas al combo?</p>
      <p class="zt-muted">Con el <b>${esc(COMBO.nombre)}</b> te llevas las cuatro referencias y un pack más, el que elijas, por <b>${cop(COMBO.precio)}</b> <s>${cop(COMBO.tachado)}</s>.${ahorro > 0 ? ` Te sale ${cop(ahorro)} más barato que tu carrito.` : ''}</p>
      <button type="button" class="zt-btn zt-btn--light" data-to-combo>Cambiar al combo</button>
    </aside>` : '';
  panelBody.innerHTML = `${suggest}<ul class="zt-lines">${rows}</ul>
    <ul class="zt-perks">
      <li>${ICON.truck}<span>Envío gratis a toda Colombia, de 3 a 5 días hábiles.</span></li>
      <li>${ICON.cash}<span>Pagas en efectivo cuando recibes. Sin tarjeta.</span></li>
    </ul>`;
  panelFoot.innerHTML = `
    <div class="zt-total"><span>Total <small>· envío gratis</small></span><b>${cop(total())}</b></div>
    <button type="button" class="zt-btn" data-go-checkout>Continuar con mis datos ${ICON.arrow}</button>`;
  lastAdded = '';
}

function field(id, label, opts2 = {}) {
  const { type = 'text', auto = '', ph = '', req = true, mode = '', area = false, hint = '', options = null } = opts2;
  const common = `id="zt-f-${id}" name="${id}" data-field="${id}" ${req ? 'required aria-required="true"' : ''} ${auto ? `autocomplete="${auto}"` : ''} ${mode ? `inputmode="${mode}"` : ''} ${options ? '' : `placeholder="${esc(ph)}"`} aria-describedby="zt-e-${id}${hint ? ` zt-h-${id}` : ''}"`;
  const ctl = options
    ? `<select ${common}><option value="">${esc(ph || 'Elige una opción')}</option>${options.map(o => `<option${form[id] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`
    : area ? `<textarea ${common} rows="2">${esc(form[id])}</textarea>` : `<input type="${type}" ${common} value="${esc(form[id])}">`;
  return `<div class="zt-field"><label for="zt-f-${id}">${label}${req ? '' : ' <small>(opcional)</small>'}</label>${ctl}${hint ? `<small class="zt-hint" id="zt-h-${id}">${hint}</small>` : ''}<small class="zt-err" id="zt-e-${id}"></small></div>`;
}
function consent() {
  return `<div class="zt-consent">
    <label for="zt-f-autoriza"><input type="checkbox" id="zt-f-autoriza" name="autoriza" data-field="autoriza" required aria-required="true" aria-describedby="zt-e-autoriza"${form.autoriza ? ' checked' : ''}>
      <span>Autorizo a Green Weed Solutions S.A.S. (Zantia) a usar mis datos para despachar y confirmar este pedido, según la <a href="${href('legal/privacidad/index.html')}" target="_blank" rel="noopener">política de privacidad</a>.</span></label>
    <small class="zt-err" id="zt-e-autoriza"></small></div>`;
}
function renderAgotado() {
  const n = nombreDe(agotadoSku);
  const msg = `Hola, Zantia. Quiero que me avisen cuando vuelva ${n}.`;
  const disponibles = ORDER.filter(k => k !== agotadoSku && !agotado(k));
  panelBody.innerHTML = `
    <div class="zt-empty">
      <p class="zt-empty__t">${esc(n)} está agotado por ahora.</p>
      <p class="zt-muted">${agotadoSku === 'combo' && !COMBO.agotado ? 'Uno de los cuatro productos del combo se nos acabó. ' : ''}Escríbenos y te avisamos por WhatsApp apenas vuelva.</p>
      ${disponibles.length ? `<p class="zt-muted">Mientras tanto, estos sí están disponibles:</p>
      <ul class="zt-empty__list">${disponibles.map(k => { const p = PRODUCTOS[k]; return `<li><a href="${href(p.url)}" style="--c:${p.color}"><i class="zt-dot" aria-hidden="true"></i><span>${esc(p.nombre)}</span><small>${esc(MOMENTOS[k] || p.para || '')}</small></a></li>`; }).join('')}</ul>` : ''}
    </div>`;
  panelFoot.innerHTML = `
    ${WHATSAPP_VENTAS && !MODO_DEMO ? `<a class="zt-btn zt-btn--wa" href="https://wa.me/${WHATSAPP_VENTAS.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ICON.wa} Avísame cuando vuelva</a>` : ''}
    ${MODO_DEMO ? `<div class="zt-demo-note" role="status"><p><b>Modo portafolio:</b> en producción este botón abre WhatsApp para avisarte cuando vuelva el producto.</p></div>` : ''}
    <button type="button" class="zt-linkbtn" data-close>Seguir mirando</button>`;
}
function bloqueoAgotado() {
  const it = items.find(lineaAgotada);
  if (!it) return false;
  if (view !== 'cart') setView('cart');
  liveEl.textContent = agotado(it.sku) ? `${nombreDe(it.sku)} está agotado. Quítalo del carrito para seguir.` : 'El pack gratis que elegiste está agotado. Elige otro.';
  const line = panelBody.querySelector(`.zt-line[data-key="${CSS.escape(keyOf(it))}"]`);
  const f = line && line.querySelector(agotado(it.sku) ? '[data-del]' : '[data-gratis]');
  f && f.focus();
  return true;
}

function renderCheckout() {
  if (!items.length) return setView('cart');
  if (items.some(lineaAgotada)) return setView('cart');
  const list = snapshot();
  panelBody.innerHTML = `
    ${MODO_DEMO ? `<div class="zt-demo-note" role="status"><p><b>Modo portafolio:</b> puedes probar el formulario completo. Es una simulación — no se envían datos ni se abre el WhatsApp real de ventas.</p></div>` : ''}
    <div class="zt-recap">
      <div class="zt-recap__head">
        <span class="zt-recap__lbl">Resumen del pedido</span>
        <button type="button" class="zt-link-edit" data-edit-cart>Modificar pedido</button>
      </div>
      <ul>${list.map(i => `<li><span>${i.qty} × ${esc(i.nombre)} <small>${esc(i.detalle)}</small></span><b>${cop(i.subtotal)}</b></li>`).join('')}</ul>
    </div>
    <form class="zt-form" id="zt-form" novalidate>
      ${field('nombre', 'Nombre y apellido', { auto: 'name', ph: 'Ej. Camila Restrepo' })}
      ${field('cedula', 'Cédula', { mode: 'numeric', auto: 'off', ph: 'Ej. 1090123456', hint: 'La pide la transportadora para entregarte.' })}
      ${field('celular', 'Celular', { type: 'tel', auto: 'tel-national', mode: 'tel', ph: 'Ej. 310 123 4567', hint: 'Te escribimos a este número para confirmar.' })}
      ${field('correo', 'Correo', { type: 'email', auto: 'email', mode: 'email', req: false, ph: 'Ej. camila@correo.com', hint: 'Para enviarte la confirmación.' })}
      ${field('departamento', 'Departamento', { auto: 'address-level1', ph: 'Elige tu departamento', options: DEPARTAMENTOS })}
      ${field('ciudad', 'Ciudad o municipio', { auto: 'address-level2', ph: 'Ej. Bucaramanga' })}
      ${field('barrio', 'Barrio', { auto: 'address-line2', ph: 'Ej. Cabecera del Llano' })}
      ${field('direccion', 'Dirección', { auto: 'address-line1', ph: 'Calle, número, apto o casa' })}
      ${field('notas', 'Notas para la entrega', { req: false, area: true, ph: 'Ej. dejar en portería, llamar antes' })}

      <!-- Selector de método de pago: preparado para venta directa -->
      <div class="zt-paymethods" role="radiogroup" aria-label="Método de pago">
        <span class="zt-paymethods__title">Método de pago</span>
        <label class="zt-payopt is-selected" for="pay-cod">
          <input type="radio" id="pay-cod" name="metodo_pago" value="contraentrega" checked>
          <div class="zt-payopt__body">
            <div class="zt-payopt__head">
              ${ICON.cash}
              <b>Pago contraentrega en efectivo</b>
              <span class="zt-badge-pill">Predeterminado</span>
            </div>
            <p class="zt-payopt__desc">Pagas en efectivo al transportador al recibir tu paquete en casa. Envío gratis a toda Colombia.</p>
          </div>
        </label>
        <label class="zt-payopt is-disabled" for="pay-online" title="Próximamente disponible con Wompi">
          <input type="radio" id="pay-online" name="metodo_pago" value="online" disabled>
          <div class="zt-payopt__body">
            <div class="zt-payopt__head">
              ${ICON.card}
              <b>Pago en línea (Tarjetas / PSE / Nequi)</b>
              <span class="zt-badge-pill zt-badge-pill--ghost">Próximamente</span>
            </div>
            <p class="zt-payopt__desc">Pasarela segura Wompi (Bancolombia). Tarjetas de crédito/débito, PSE y billeteras digitales.</p>
          </div>
        </label>
      </div>

      ${consent()}
    </form>`;
  panelFoot.innerHTML = `
    <div class="zt-total"><span>Total a pagar al recibir</span><b>${cop(total())}</b></div>
    <button type="submit" form="zt-form" class="zt-btn zt-btn--primary">${MODO_DEMO ? 'Simular pedido contraentrega' : 'Confirmar pedido contraentrega'} · ${cop(total())}</button>
    ${WHATSAPP_VENTAS && !MODO_DEMO ? `<div class="zt-checkout-alt"><a class="zt-link-wa" href="https://wa.me/${WHATSAPP_VENTAS.replace(/\D/g, '')}?text=${encodeURIComponent(quickMessage({ sku: items[0]?.sku || 'dormitas', pack: items[0]?.pack ?? 1 }))}" target="_blank" rel="noopener">${ICON.wa} ¿Prefieres pedir directamente por WhatsApp?</a></div>` : ''}
    ${items.some(i => i.sku === 'combo' && !i.gratis) ? '<p class="zt-err zt-err--foot" id="zt-combo-err" role="alert"></p>' : ''}`;
}

const RULES = {
  nombre: v => v.trim().length >= 3 || 'Escribe tu nombre y apellido.',
  celular: v => /^3\d{9}$/.test(v.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '')) || 'Escribe un celular de 10 dígitos que empiece por 3.',
  cedula: v => /^\d{5,12}$/.test(v.replace(/[\s.\-]/g, '')) || 'Escribe tu número de cédula, solo números.',
  correo: v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Revisa el correo, o déjalo vacío.',
  departamento: v => !!v || 'Elige tu departamento.',
  ciudad: v => v.trim().length >= 3 || 'Escribe tu ciudad o municipio.',
  barrio: v => v.trim().length >= 3 || 'Escribe tu barrio.',
  direccion: v => v.trim().length >= 6 || 'Escribe la dirección completa.',
  notas: () => true,
  autoriza: v => v === true || 'Para enviar el pedido, marca la autorización de datos.',
};
const cedulaLimpia = () => form.cedula.replace(/\D/g, '');
const celularLimpio = () => form.celular.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '');
function validateField(el) {
  const r = RULES[el.dataset.field](el.type === 'checkbox' ? el.checked : el.value);
  const err = cartLayer.querySelector(`#zt-e-${el.dataset.field}`);
  if (r === true) { el.removeAttribute('aria-invalid'); if (err) err.textContent = ''; return true; }
  el.setAttribute('aria-invalid', 'true'); if (err) err.textContent = r; return false;
}
function buildMessage() {
  const list = snapshot();
  const cel = celularLimpio();
  const lines = [
    `Hola, Zantia. Quiero hacer este pedido (${orderRef}):`,
    '',
    ...list.map(i => `- ${i.qty} x ${i.nombre} (${i.detalle}): ${cop(i.subtotal)}`),
    '',
    `Total: ${cop(total())}`,
    'Pago contraentrega. Envío gratis, de 3 a 5 días hábiles.',
    '',
    'Mis datos de entrega:',
    `Nombre: ${form.nombre.trim()}`,
    `Cédula: ${cedulaLimpia()}`,
    `Celular: ${cel.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3')}`,
  ];
  if (form.correo.trim()) lines.push(`Correo: ${form.correo.trim()}`);
  lines.push(
    `Departamento: ${form.departamento}`,
    `Ciudad: ${form.ciudad.trim()}`,
    `Barrio: ${form.barrio.trim()}`,
    `Dirección: ${form.direccion.trim()}`,
  );
  if (form.notas.trim()) lines.push(`Notas: ${form.notas.trim()}`);
  const origen = origenTexto();
  if (origen) lines.push('', origen);
  return lines.join('\n');
}
/* El pedido como datos, para la medición y para registrarlo en WooCommerce (B1). */
function buildOrder() {
  return {
    referencia: orderRef,
    metodoPago: 'contraentrega',
    items: snapshot().map(({ sku, pack, qty, gratis, precio, subtotal }) => ({ sku, pack, qty, gratis, precio, subtotal })),
    total: total(),
    cliente: {
      nombre: form.nombre.trim(), cedula: cedulaLimpia(), celular: celularLimpio(), correo: form.correo.trim(),
      departamento: form.departamento, ciudad: form.ciudad.trim(), barrio: form.barrio.trim(), direccion: form.direccion.trim(), notas: form.notas.trim(),
    },
    autorizaDatos: form.autoriza === true,
    origen: getOrigen(),
  };
}
function onSubmit(e) {
  if (!e.target.matches('#zt-form')) return;
  e.preventDefault();
  const els = [...cartLayer.querySelectorAll('[data-field]')];
  const bad = els.filter(el => !validateField(el));
  const combo = items.find(i => i.sku === 'combo' && !i.gratis);
  const cerr = cartLayer.querySelector('#zt-combo-err');
  if (combo && cerr) cerr.textContent = 'Falta elegir cuál pack va gratis en el combo. Vuelve al carrito para elegirlo.';
  if (bad.length) { bad[0].focus(); liveEl.textContent = 'Revisa los datos marcados.'; return; }
  if (combo) { setView('cart', true); liveEl.textContent = 'Elige cuál pack va gratis en el combo.'; return; }
  if (bloqueoAgotado()) return;
  if (!orderRef) orderRef = newRef();
  lastMessage = buildMessage();
  const orderData = buildOrder();
  try {
    const past = JSON.parse(localStorage.getItem('zt_orders') || '[]');
    past.unshift({ ...orderData, fecha: new Date().toISOString() });
    localStorage.setItem('zt_orders', JSON.stringify(past.slice(0, 30)));
  } catch (err) {}
  try { window.dispatchEvent(new CustomEvent('zt:order', { detail: orderData })); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent('zt:order-placed', { detail: orderData })); } catch (e) {}
  setView('done', true);
}

function renderDone() {
  const url = WHATSAPP_VENTAS && !MODO_DEMO ? `https://wa.me/${WHATSAPP_VENTAS.replace(/\D/g, '')}?text=${encodeURIComponent(lastMessage)}` : '';
  const list = snapshot();
  if (MODO_DEMO) {
    panelBody.innerHTML = `
      <div class="zt-done">
        <div class="zt-done__head">
          <span class="zt-done__ic">${ICON.check}</span>
          <span class="zt-done__ref">${quickMode ? 'VISTA PREVIA · MODO DEMO' : `PEDIDO SIMULADO · ${orderRef || 'DEMO'}`}</span>
          <h3 class="zt-done__t">${quickMode ? 'Así se genera el pedido rápido' : '¡Flujo de pedido completado!'}</h3>
          <p class="zt-done__sub">Esta es una demostración interactiva de portafolio. En producción, este paso abre WhatsApp con el mensaje listo y la referencia del pedido.</p>
        </div>
        ${!quickMode && list.length ? `
        <div class="zt-done__card">
          <div class="zt-done__row zt-done__row--total">
            <span>Total simulado:</span>
            <b>${cop(total())}</b>
          </div>
          <div class="zt-done__row">
            <span>Destinatario:</span>
            <span>${esc(form.nombre)} · ${esc(form.celular)}</span>
          </div>
          <div class="zt-done__row">
            <span>Dirección:</span>
            <span>${esc(form.direccion)}${form.barrio ? `, Barrio ${esc(form.barrio)}` : ''}, ${esc(form.ciudad)} (${esc(form.departamento)})</span>
          </div>
          <div class="zt-done__items">
            <span class="zt-done__items-lbl">Productos en el pedido:</span>
            <ul>${list.map(i => `<li>${i.qty} × ${esc(i.nombre)} <small>(${esc(i.detalle)})</small></li>`).join('')}</ul>
          </div>
        </div>` : ''}
        <div class="zt-demo-note" role="status"><p><b>Sin envío real:</b> no se ha contactado al WhatsApp oficial de Zantia. Abajo puedes inspeccionar el mensaje exacto que recibiría el equipo de ventas.</p></div>
        <label class="zt-field" for="zt-msg"><span class="zt-label">Mensaje generado para WhatsApp</span>
          <textarea id="zt-msg" class="zt-msg" readonly rows="8"></textarea></label>
        <button type="button" class="zt-btn zt-btn--light" data-copy>${ICON.copy} <span>Copiar mensaje de prueba</span></button>
      </div>`;
    const ta = panelBody.querySelector('#zt-msg'); if (ta) ta.value = lastMessage;
    panelFoot.innerHTML = `
      ${!quickMode ? '<button type="button" class="zt-btn zt-btn--ghost" data-clear>Finalizar demo y vaciar carrito</button>' : ''}
      <button type="button" class="zt-linkbtn" data-close>Seguir explorando</button>`;
    return;
  }
  panelBody.innerHTML = `
    <div class="zt-done">
      <div class="zt-done__head">
        <span class="zt-done__ic">${ICON.check}</span>
        <span class="zt-done__ref">PEDIDO CONFIRMADO · ${orderRef}</span>
        <h3 class="zt-done__t">¡Recibimos tu pedido!</h3>
        <p class="zt-done__sub">Pagas en efectivo cuando recibas en tu puerta. Ya estamos alistando tus gomitas funcionales en Pamplona.</p>
      </div>

      <div class="zt-done__card">
        <div class="zt-done__row zt-done__row--total">
          <span>Total a pagar al recibir:</span>
          <b>${cop(total())}</b>
        </div>
        <div class="zt-done__row">
          <span>Método:</span>
          <span>Pago contraentrega en efectivo</span>
        </div>
        <div class="zt-done__row">
          <span>Envío:</span>
          <span style="color:#25d366;font-weight:600">Gratis (3 a 5 días hábiles)</span>
        </div>
        <div class="zt-done__row">
          <span>Destinatario:</span>
          <span>${esc(form.nombre)} · ${esc(form.celular)}</span>
        </div>
        <div class="zt-done__row">
          <span>Dirección:</span>
          <span>${esc(form.direccion)}${form.barrio ? `, Barrio ${esc(form.barrio)}` : ''}, ${esc(form.ciudad)} (${esc(form.departamento)})</span>
        </div>
        <div class="zt-done__items">
          <span class="zt-done__items-lbl">Productos en el pedido:</span>
          <ul>${list.map(i => `<li>${i.qty} × ${esc(i.nombre)} <small>(${esc(i.detalle)})</small></li>`).join('')}</ul>
        </div>
      </div>

      ${WHATSAPP_VENTAS ? `
      <div class="zt-done__wa-cta">
        <p class="zt-done__wa-hint"><b>¿Quieres seguimiento en tiempo real por WhatsApp?</b><br>Toca el botón para enviarnos el mensaje de confirmación y recibir tu guía de despacho.</p>
        <a class="zt-btn zt-btn--wa" href="${url}" target="_blank" rel="noopener">${ICON.wa} Enviar confirmación por WhatsApp</a>
      </div>` : `
      <div class="zt-pending" role="status">${ICON.alert}<p><b>Número de ventas pendiente.</b> Guarda este número de pedido <b>${orderRef}</b> para tu seguimiento.</p></div>
      <label class="zt-field" for="zt-msg"><span class="zt-label">Tu mensaje de pedido</span>
        <textarea id="zt-msg" class="zt-msg" readonly rows="8"></textarea></label>
      <button type="button" class="zt-btn zt-btn--light" data-copy>${ICON.copy} <span>Copiar mensaje</span></button>`}
    </div>`;
  const ta = panelBody.querySelector('#zt-msg'); if (ta) ta.value = lastMessage;
  panelFoot.innerHTML = `
    <button type="button" class="zt-btn zt-btn--ghost" data-clear>Finalizar y vaciar carrito</button>
    <button type="button" class="zt-linkbtn" data-close>Seguir mirando la tienda</button>`;
}

/* ---------- Compra Directa a Checkout ----------
   Agrega el pack seleccionado y abre inmediatamente el formulario de entrega en el Drawer. */
export function directCheckout({ sku, pack = 1, qty = 1, gratis = '', segundo = '' } = {}) {
  if (agotado(sku)) { showAgotado(sku); return; }
  if (sku === 'combo') {
    const gift = (gratis && PRODUCTOS[gratis]) ? gratis : 'turbomitas';
    cart.toCombo(gift);
  } else {
    cart.add({ sku, pack, qty, segundo });
  }
  ensureOverlays();
  openLayer('cart', 'checkout');
}
if (typeof window !== 'undefined') {
  window.directCheckout = directCheckout;
}

/* ---------- Compra en 1 clic ----------
   Abre WhatsApp con el pack elegido, sin pasar por el carrito ni por el formulario: los datos de entrega
   se piden en el chat. Mientras no haya número de ventas, muestra el mensaje listo para copiar. */
export function quickMessage({ sku, pack = 1, segundo = '' } = {}) {
  const p = PACKS[pack] || PACKS[1], prod = PRODUCTOS[sku];
  if (!prod) return '';
  const isMixto = pack === 1 && segundo && segundo !== sku && PRODUCTOS[segundo];
  const prod2 = isMixto ? PRODUCTOS[segundo] : null;
  const nombrePack = isMixto ? `Pack Dúo Mixto (1 ${prod.nombre} + 1 ${prod2.nombre})` : `${prod.nombre}, Pack ${p.nombre}`;
  return [
    `Hola, Zantia. Quiero pedir ${nombrePack} (${p.frascos} frasco${p.frascos > 1 ? 's' : ''}, ${p.frascos * GOMITAS_POR_FRASCO + p.regalo} gomitas): ${cop(p.precio)}.`,
    'Pago contraentrega, con envío gratis.',
    '¿Qué datos les paso para el envío?',
    ...(origenTexto() ? ['', origenTexto()] : []),
  ].join('\n');
}
export function quickOrder({ sku, pack = 1, segundo = '' } = {}) {
  const msg = quickMessage({ sku, pack, segundo });
  if (!msg) { console.warn('[zantia] sku desconocido:', sku); return; }
  if (agotado(sku)) { showAgotado(sku); return; }
  if (pack === 1 && segundo && segundo !== sku && agotado(segundo)) { showAgotado(segundo); return; }
  lastMessage = msg;
  try { window.dispatchEvent(new CustomEvent('zt:quick-order', { detail: { sku, pack, segundo } })); } catch (e) {}
  if (WHATSAPP_VENTAS && !MODO_DEMO) {
    window.open(`https://wa.me/${WHATSAPP_VENTAS.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    return;
  }
  quickMode = true;
  ensureOverlays(); openLayer('cart', 'done');
}

async function copyMessage(btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(lastMessage); ok = true; } catch (e) {
    const ta = panelBody.querySelector('#zt-msg');
    if (ta) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (_) {} }
  }
  const label = btn.querySelector('span');
  label.textContent = ok ? 'Copiado' : 'Selecciona el texto y cópialo';
  liveEl.textContent = ok ? 'Mensaje copiado.' : '';
  setTimeout(() => { label.textContent = 'Copiar mensaje'; }, 2400);
}

function onCartClick(e) {
  const t = e.target;
  if (t.closest('[data-close]')) return closeLayer('cart');
  if (t.closest('[data-close-link]')) return closeLayer('cart', true);
  if (t.closest('.zt-empty a')) return closeLayer('cart', true);
  if (t.closest('[data-edit-cart]')) return setView('cart', true);
  const line = t.closest('.zt-line'); const key = line && line.dataset.key;
  if (t.closest('[data-inc]')) { const it = items.find(i => keyOf(i) === key); it && cart.setQty(key, it.qty + 1); refocus(key, '[data-inc]'); return; }
  if (t.closest('[data-dec]')) { const it = items.find(i => keyOf(i) === key); it && cart.setQty(key, it.qty - 1); refocus(key, '[data-dec]'); return; }
  if (t.closest('[data-del]')) { cart.remove(key); liveEl.textContent = 'Producto eliminado.'; const f = firstFocusable(panelBody) || backBtn; f && f.focus(); return; }
  if (t.closest('[data-to-combo]')) { cart.toCombo(); liveEl.textContent = 'Cambiaste al combo. Elige cuál pack va gratis.'; const s = panelBody.querySelector('[data-gratis]'); s && s.focus(); return; }
  if (t.closest('[data-go-checkout]')) {
    if (bloqueoAgotado()) return;
    if (items.some(i => i.sku === 'combo' && !i.gratis)) { const s = panelBody.querySelector('[data-gratis]'); liveEl.textContent = 'Elige cuál pack va gratis en el combo.'; s && (s.setAttribute('aria-invalid', 'true'), s.focus()); return; }
    return setView('checkout', true);
  }
  if (t.closest('[data-copy]')) return copyMessage(t.closest('[data-copy]'));
  if (t.closest('[data-clear]')) { cart.clear(); closeLayer('cart'); return; }
}
function refocus(key, sel) {
  const line = panelBody.querySelector(`.zt-line[data-key="${CSS.escape(key)}"]`);
  const b = line && line.querySelector(sel); b && b.focus();
}
function onCartChange(e) {
  const line = e.target.closest('.zt-line'); if (!line) return;
  if (e.target.matches('[data-pack]')) {
    cart.setPack(line.dataset.key, +e.target.value);
  }
  if (e.target.matches('[data-gratis]')) { cart.setGratis(e.target.value); refocus('combo', '[data-gratis]'); }
  if (e.target.matches('[data-segundo]')) { cart.setSegundo(line.dataset.key, e.target.value); }
}

/* ---------- Pie estándar ---------- */
export function renderFooterLinks(el) {
  if (!el) return;
  el.classList.add('zt-footlinks');
  const redesHtml = REDES ? `
    <div class="zt-footlinks__social">
      <a href="${esc(REDES.tiktok.url)}" target="_blank" rel="noopener noreferrer" title="TikTok @zantia.nutricion">TikTok · <b>${esc(REDES.tiktok.seguidores)}</b></a>
      <a href="${esc(REDES.instagram.url)}" target="_blank" rel="noopener noreferrer" title="Instagram @zantia_bienestar">Instagram</a>
      <a href="${esc(REDES.facebook.url)}" target="_blank" rel="noopener noreferrer" title="Facebook Zantia">Facebook</a>
      ${!MODO_DEMO && WHATSAPP_VENTAS ? `<a href="https://wa.me/${esc(WHATSAPP_VENTAS)}" target="_blank" rel="noopener noreferrer" title="WhatsApp Oficial">WhatsApp</a>` : ''}
    </div>` : '';

  const origenHtml = ORIGEN ? `
    <div class="zt-footlinks__badge-origen">
      <span>🌱 Producido con orgullo en <b>${esc(ORIGEN.ciudad)}, ${esc(ORIGEN.departamento)}</b> · Casa Matriz: ${esc(ORIGEN.empresa)} (NIT ${esc(ORIGEN.nit)})</span>
    </div>` : '';

  el.innerHTML = `
    <div class="zt-footlinks__brand">
      <a class="zt-logo" href="${href('index.html')}" aria-label="Zantia, ir al inicio">
        <img src="${href('img/logo-zantia.webp')}" alt="Zantia" class="zt-logo__img">
        <span class="zt-logo__word">ZANTIA</span>
      </a>
    </div>
    <nav aria-label="Productos Zantia"><ul>
      ${ORDER.map(k => { const p = PRODUCTOS[k]; const momento = MOMENTOS[k] || p.para || ''; return `<li><a href="${href(p.url)}" style="--c:${p.color}"${k === opts.product ? ' aria-current="page"' : ''}><i class="zt-dot" aria-hidden="true"></i><span class="zt-footlinks__h">${esc(momento)}</span><span>${esc(p.nombre)}</span></a></li>`; }).join('')}
      <li><a href="${href(COMBO.url)}"><span class="zt-combo-dots" aria-hidden="true">${ORDER.map(k => `<i style="--c:${PRODUCTOS[k].color}"></i>`).join('')}</span><span>${esc(COMBO.nombre)}</span></a></li>
      <li><a href="${href('index.html')}"><span>Inicio</span></a></li>
    </ul></nav>
    ${origenHtml}
    ${redesHtml}
    <nav class="zt-footlinks__legalnav" aria-label="Información legal"><ul>
      <li><a href="${href('legal/terminos/index.html')}">Términos y condiciones</a></li>
      <li><a href="${href('legal/privacidad/index.html')}">Privacidad</a></li>
      <li><a href="${href('legal/cambios-y-retracto/index.html')}">Cambios y retracto</a></li>
      <li><a href="${href('legal/envios/index.html')}">Envíos</a></li>
    </ul></nav>
    <p class="zt-footlinks__legal">${esc(REGISTRO)} · ${ORIGEN ? `${esc(ORIGEN.direccion)} · ` : ''}${ORIGEN && ORIGEN.email ? `${esc(ORIGEN.email)} · ` : ''}Hecho en Colombia</p>`;
}

/* Aviso visible de agotado. Los botones siguen activos: al tocarlos se abre el panel "Agotado por ahora"
   (cart.add y quickOrder lo hacen solos), así ningún botón de ninguna página deja pedirlo. */
const BOTONES_COMPRA = '[data-quick],[data-zo-buy],[data-zo-cart],.zo-mp,#buy,#bbBuy,#buyEnd,#fBuy,#fCart';
function markAgotados() {
  document.querySelectorAll('[data-add]').forEach(b => {
    if (agotado(b.dataset.add)) { b.textContent = 'Agotado · avísame'; b.dataset.ztAgotado = ''; }
  });
  const combo = document.getElementById('addCombo');
  if (combo && agotado('combo')) { combo.textContent = 'Agotado · avísame'; combo.dataset.ztAgotado = ''; }
  const p = opts.product;
  if (!p || p === 'home' || !agotado(p)) return;
  document.documentElement.classList.add('zt-is-agotado');
  document.querySelectorAll(BOTONES_COMPRA).forEach(b => { b.dataset.ztAgotado = ''; });
  const bar = document.createElement('div');
  bar.className = 'zt-agotado-banner'; bar.setAttribute('role', 'status');
  bar.innerHTML = `<span><b>${esc(nombreDe(p))}</b> · agotado por ahora</span><button type="button" aria-label="Avísame cuando vuelva ${esc(nombreDe(p))}">Avísame</button>`;
  bar.querySelector('button').addEventListener('click', () => showAgotado(p));
  document.body.appendChild(bar);
}

/* ---------- Montaje ---------- */
export function mountShell(options = {}) {
  if (mounted) return { cart };
  mounted = true;
  opts = { product: options.product || document.body.dataset.product || '', immersive: options.immersive || [], tone: options.tone || 'dark', actions: options.actions };
  if (opts.product && !document.body.dataset.product) document.body.dataset.product = opts.product;
  document.documentElement.classList.add('zt-shell');
  if (opts.tone === 'light') document.documentElement.classList.add('zt-tone-light');
  document.documentElement.style.setProperty('--zt-header-offset', 'var(--zt-header-h)');
  const accent = PRODUCTOS[opts.product] && PRODUCTOS[opts.product].color;
  if (accent) document.documentElement.style.setProperty('--zt-accent', accent);
  buildHeader();
  startMedicion({ product: opts.product });
  resolveImmersive();
  lastY = window.scrollY;
  updateHeader();
  updateBadge();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('zt:cart', updateBadge);
  setTimeout(markAgotados, 0); // después de que la página pinte sus propios botones de compra
  window.addEventListener('zantia:product-change', e => {
    const key = e.detail && e.detail.key;
    if (!key) return;
    if (headerEl) {
      headerEl.querySelectorAll('.zt-nav__link').forEach(a => {
        if (a.dataset.ztNav === key) {
          a.setAttribute('aria-current', 'page');
          a.style.setProperty('--prog', '0');
        } else {
          a.removeAttribute('aria-current');
          a.style.removeProperty('--prog');
        }
      });
    }
    if (menuLayer) {
      menuLayer.querySelectorAll('.zt-menu__item').forEach(a => {
        if (a.dataset.ztMenu === key) {
          a.setAttribute('aria-current', 'page');
        } else {
          a.removeAttribute('aria-current');
        }
      });
    }
  });
  window.addEventListener('zantia:product-progress', e => {
    const { key, progress } = e.detail || {};
    if (!headerEl || !key) return;
    const activeLink = headerEl.querySelector(`.zt-nav__link[data-zt-nav="${key}"]`);
    if (activeLink) {
      activeLink.style.setProperty('--prog', (Math.min(1, Math.max(0, progress))).toFixed(4));
    }
  });
  document.querySelectorAll('[data-zt-footer]').forEach(renderFooterLinks);
  // abrir el carrito con ?carrito o #carrito (útil para compartir)
  if (/[?#&]carrito\b/.test(location.search + location.hash)) cart.open();
  return { cart, header: headerEl };
}

export { PACKS, COMBO, PRODUCTOS, ORDER as ORDEN_DIA, WHATSAPP_VENTAS, cop };
