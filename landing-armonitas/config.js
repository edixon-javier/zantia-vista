/**
 * Armonitas · "El hábito que sí se queda"
 * Datos de la landing: colores reales de las gomitas, packs y el cielo de la página.
 * Los precios coinciden con shared/config.js (PACKS). Nada de promesas: solo hábito, momento e ingredientes.
 */

// Videos de Flow: con false no se pide el mp4 (sin 404) y queda la portada. Pasar a true cuando exista video/<nombre>.mp4
// (tocador = tocador-h.mp4 + tocador-v.mp4).
export const MEDIA = { tocador: true, ingredientes: true, tarde: true };

export const ACENTO = '#8b5cf6'; // violeta oficial (etiqueta del frasco)

// Los cinco pastel de las gomitas reales (fotos de la web). El sabor de cada color está pendiente.
export const GOMITAS = [
  { id: 'rosa',     nombre: 'Rosa',     cara: 'rgba(247,166,198,.78)', luz: '#ffd6e6', sombra: '#e07ea5', hex: '#f7a6c6' },
  { id: 'menta',    nombre: 'Menta',    cara: 'rgba(146,224,198,.78)', luz: '#d6f7ea', sombra: '#56bf9a', hex: '#92e0c6' },
  { id: 'amarillo', nombre: 'Amarillo', cara: 'rgba(255,220,122,.80)', luz: '#fff2c4', sombra: '#ecb83f', hex: '#ffdc7a' },
  { id: 'blanco',   nombre: 'Blanco',   cara: 'rgba(247,242,236,.84)', luz: '#ffffff', sombra: '#cfc3b8', hex: '#f4eee7' },
  { id: 'naranja',  nombre: 'Naranja',  cara: 'rgba(255,184,124,.80)', luz: '#ffe1c4', sombra: '#ee924b', hex: '#ffb87c' },
];

// pack: índice que espera cart.add({ sku:'armonitas', pack }) · 0 Inicio · 1 Dúo · 2 Total
export const PACKS = [
  { pack: 0, nombre: 'Inicio', frascos: 1, regalo: 5,  precio: 99000,  ahorro: 0 },
  { pack: 1, nombre: 'Dúo',    frascos: 2, regalo: 10, precio: 149000, ahorro: 49000, destacado: true },
  { pack: 2, nombre: 'Total',  frascos: 3, regalo: 15, precio: 199000, ahorro: 98000 },
];

// Cielo (arriba, abajo) por momento de la historia
export const CIELO = {
  manana:  ['#fbeee6', '#efe3f6'], // 7:30, luz de ventana sobre el tocador
  cajon:   ['#231a2b', '#3a2b3d'], // el cajón en penumbra
  vaho:    ['#e9edf3', '#f3eef8'], // el baño después de la ducha
  lavanda: ['#f7f2ff', '#fff6ec'], // el calendario
  lila:    ['#f3ecff', '#fdf1f6'], // ingredientes
  suave:   ['#faf6ff', '#f1eaff'], // gomita, packs, preguntas
  tarde:   ['#f5c48c', '#e48f78'], // luz dorada de la tarde
};
