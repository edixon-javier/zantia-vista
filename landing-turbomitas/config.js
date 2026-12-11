/**
 * Turbomitas · "Arranca": la gomita con agua al despertar, antes del primer tinto
 * Datos de la página. Sin promesas en el cuerpo: solo momento, ingredientes, sabor y costo por día.
 * Lo que falta de Zantia se marca en el HTML con <span class="pendiente">.
 */

// Videos disponibles en video/. Con false no se pide el mp4 (sin 404) y se queda la portada en img/.
//   mano:     video/mano.mp4 (bucle).    Sin video, img/mano.webp.
//   montana:  video/montana.mp4 (bucle). Sin video, img/montana.webp.
export const MEDIA = {
  mano: true,
  montana: true,
};

// Packs: mismos índices que el carrito común (0 Inicio, 1 Dúo, 2 Total)
export const PACKS = [
  { id: 0, n: 'Inicio', f: 1, g: 5,  p: 99000,  save: 0 },
  { id: 1, n: 'Dúo',    f: 2, g: 10, p: 149000, save: 49000 },
  { id: 2, n: 'Total',  f: 3, g: 15, p: 199000, save: 98000 },
];

// Cielo fijo de la página, por sección
export const SKY_SECTIONS = {
  hero:         ['#140a05', '#1d110a'],
  tintos:       ['#120b07', '#2b1a10'],
  jornada:      ['#fdf3e3', '#f6dfbd'],
  ingredientes: ['#fbf4e9', '#f1ddbf'],
  gomita:       ['#f7e6c9', '#eec48d'],
  packs:        ['#fbf1e2', '#f6e2c4'],
  faq:          ['#7c2f14', '#2a120c'],
  remate:       ['#3a1730', '#e8521a'],
};
