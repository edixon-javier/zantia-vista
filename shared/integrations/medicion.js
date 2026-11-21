/* ZANTIA · medicion.js
   Píxeles de Meta y TikTok y origen del pedido (utm). Lo carga site-shell.js; las páginas no lo llaman.
   Contrato: shared/CONTRATO-SHELL.md

   Escucha los eventos que ya emite el shell y los traduce:
     página de producto o combo → ViewContent       zt:add          → AddToCart
     zt:checkout (paso de datos) → InitiateCheckout   zt:order        → Lead (Meta) / SubmitForm (TikTok)
     zt:quick-order (1 clic)    → Contact
   No hay Purchase: en contraentrega el pago no se confirma en la web.

   Los píxeles solo se cargan en DOMINIOS_MEDICION. En cualquier otro lugar (local, artefacto) cada evento
   queda en window.ztEventos y, con ?debug-medicion, también en la consola. */

import * as CFG from '../config.js';
const { PIXELES = {}, DOMINIOS_MEDICION = [], PACKS = [], COMBO = {}, PRODUCTOS = {} } = CFG;

const KEY = 'zt-origen-v1';
const CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ttclid', 'fbclid'];
let started = false, live = false;
const debug = /[?&]debug-medicion\b/.test(location.search);
window.ztEventos = window.ztEventos || [];

/* ---------- Origen ----------
   Se guarda la primera visita con utm (o con ttclid/fbclid) de la sesión. Si después llega otra con utm, la reemplaza:
   manda la última campaña que trajo al cliente. Sin utm, queda la página de entrada y el sitio que lo refirió. */
function readStore() { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
function writeStore(v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
function captureOrigen() {
  const q = new URLSearchParams(location.search);
  const found = {};
  CAMPOS.forEach(k => { const v = (q.get(k) || '').trim().slice(0, 120); if (v) found[k] = v; });
  const prev = readStore();
  const entrada = location.pathname.replace(/index\.html$/, '') + (q.get('v') ? `?v=${q.get('v')}` : '');
  if (Object.keys(found).length) writeStore({ ...found, entrada, referido: refHost(), fecha: new Date().toISOString() });
  else if (!prev) writeStore({ entrada, referido: refHost(), fecha: new Date().toISOString() });
}
function refHost() {
  try { const h = new URL(document.referrer).hostname; return h && h !== location.hostname ? h : ''; } catch (e) { return ''; }
}
export function getOrigen() { return readStore() || {}; }
/** Línea corta para el mensaje de WhatsApp. Vacía si no hay campaña ni clic de anuncio. */
export function origenTexto() {
  const o = getOrigen();
  const partes = [o.utm_source, o.utm_campaign, o.utm_content].filter(Boolean);
  if (!partes.length && o.ttclid) partes.push('tiktok (anuncio)');
  if (!partes.length && o.fbclid) partes.push('meta (anuncio)');
  return partes.length ? `Origen: ${partes.join(' / ')}` : '';
}

/* ---------- Píxeles ---------- */
function loadMeta(id) {
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq('init', id);
  window.fbq('track', 'PageView');
}
function loadTikTok(id) {
  /* eslint-disable */
  !function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=d.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=d.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};ttq.load(id);ttq.page()}(window,document,'ttq');
  /* eslint-enable */
}

/* Un evento con su nombre en cada plataforma. contents: [{ id, nombre, cantidad, precio }] */
function track(meta, tiktok, { value = 0, contents = [], eventID = '' } = {}) {
  const ev = { meta, tiktok, value, contents, eventID, t: Date.now() };
  window.ztEventos.push(ev);
  if (debug) console.info('[zantia medición]', ev);
  if (!live) return;
  try {
    if (window.fbq && PIXELES.meta) {
      const data = { currency: 'COP', value, content_type: 'product', content_ids: contents.map(c => c.id), contents: contents.map(c => ({ id: c.id, quantity: c.cantidad, item_price: c.precio })) };
      if (meta === 'Contact') window.fbq('track', meta, data);
      else window.fbq('track', meta, data, eventID ? { eventID } : undefined);
    }
    if (window.ttq && PIXELES.tiktok) {
      window.ttq.track(tiktok, { currency: 'COP', value, contents: contents.map(c => ({ content_id: c.id, content_type: 'product', content_name: c.nombre, quantity: c.cantidad, price: c.precio })) }, eventID ? { event_id: eventID } : undefined);
    }
  } catch (e) { /* un píxel caído no frena la compra */ }
}

const nombreDe = sku => sku === 'combo' ? COMBO.nombre : (PRODUCTOS[sku] ? PRODUCTOS[sku].nombre : sku);
const precioDe = (sku, pack) => sku === 'combo' ? COMBO.precio : (PACKS[pack] ? PACKS[pack].precio : 0);
const contentId = (sku, pack) => sku === 'combo' ? 'combo' : `${sku}-${PACKS[pack] ? PACKS[pack].nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') : 'pack'}`;
const fromItems = list => list.map(i => ({ id: contentId(i.sku, i.pack), nombre: nombreDe(i.sku), cantidad: i.qty, precio: i.precio }));

export function startMedicion({ product = '' } = {}) {
  if (started) return;
  started = true;
  captureOrigen();
  live = DOMINIOS_MEDICION.includes(location.hostname);
  if (live) {
    try { if (PIXELES.meta) loadMeta(PIXELES.meta); } catch (e) {}
    try { if (PIXELES.tiktok) loadTikTok(PIXELES.tiktok); } catch (e) {}
  }
  if (PRODUCTOS[product] || product === 'combo') {
    const pack = product === 'combo' ? null : 1; // la oferta que se muestra primero es el Dúo
    track('ViewContent', 'ViewContent', { value: precioDe(product, pack), contents: [{ id: contentId(product, pack), nombre: nombreDe(product), cantidad: 1, precio: precioDe(product, pack) }] });
  }
  window.addEventListener('zt:add', e => {
    const { sku, pack, qty } = e.detail || {};
    const precio = precioDe(sku, pack);
    track('AddToCart', 'AddToCart', { value: precio * qty, contents: [{ id: contentId(sku, pack), nombre: nombreDe(sku), cantidad: qty, precio }] });
  });
  window.addEventListener('zt:checkout', e => {
    const d = e.detail || {};
    track('InitiateCheckout', 'InitiateCheckout', { value: d.total || 0, contents: fromItems(d.items || []) });
  });
  window.addEventListener('zt:order', e => {
    const d = e.detail || {};
    track('Lead', 'SubmitForm', { value: d.total || 0, contents: fromItems(d.items || []), eventID: d.referencia || '' });
  });
  window.addEventListener('zt:quick-order', e => {
    const { sku, pack } = e.detail || {};
    const precio = precioDe(sku, pack);
    track('Contact', 'Contact', { value: precio, contents: [{ id: contentId(sku, pack), nombre: nombreDe(sku), cantidad: 1, precio }] });
  });
}
