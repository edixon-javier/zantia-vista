/**
 * Turbomitas · "La jornada" (6:00 → 18:00)
 * Datos de la página. Sin promesas en el cuerpo: solo momento, ingredientes, sabor y costo por día.
 * Lo que falta de Zantia se marca en el HTML con <span class="pendiente">.
 */

// Videos disponibles en video/. Con false no se pide el mp4 (sin 404) y se queda la portada en img/.
//   amanecer: video/amanecer-h.mp4 + amanecer-v.mp4 (scrub de la jornada). Sin video, img/hero-cocina-*.webp que se aclara.
//   meson:    video/meson.mp4 (bucle).   Sin video, img/meson.webp.
//   mano:     video/mano.mp4 (bucle).    Sin video, img/mano.webp.
//   montana:  video/montana.mp4 (bucle). Sin video, img/montana.webp.
export const MEDIA = {
  amanecer: true,
  meson: true,
  mano: true,
  montana: true,
};

// Packs: mismos índices que el carrito común (0 Inicio, 1 Dúo, 2 Total)
export const PACKS = [
  { id: 0, n: 'Inicio', f: 1, g: 5,  p: 99000,  save: 0 },
  { id: 1, n: 'Dúo',    f: 2, g: 10, p: 149000, save: 49000 },
  { id: 2, n: 'Total',  f: 3, g: 15, p: 199000, save: 98000 },
];

// La jornada: el scroll (p de 0 a 1) se reparte para que cada parada tenga su tiempo en pantalla
export const JORNADA = {
  knotsP: [0, .08, .32, .58, .84, 1],
  knotsH: [6, 6.5, 9, 14.5, 17.5, 18],
  stops:  [6.5, 9, 14.5, 17.5],
};

// Cielo de la jornada según la hora: [hora, arriba, abajo]
export const JSKY = [
  [5.5,  '#05070f', '#1a1530'],
  [6,    '#141a38', '#7a3426'],
  [6.6,  '#2f305a', '#e8521a'],
  [7.4,  '#6c84b6', '#ffbe7a'],
  [9,    '#79b4e6', '#fde7c4'],
  [12,   '#5ea8e6', '#eef4f6'],
  [14.5, '#78aee0', '#fbe3b8'],
  [16.3, '#c58a64', '#ffc070'],
  [17.5, '#6a3358', '#e8521a'],
  [18,   '#2c1838', '#b8401a'],
];

// Cielo fijo del resto de la página, por sección
export const SKY_SECTIONS = {
  hero:         ['#04060e', '#141b33'],
  tintos:       ['#120b07', '#2b1a10'],
  ingredientes: ['#fbf4e9', '#f1ddbf'],
  gomita:       ['#f7e6c9', '#eec48d'],
  packs:        ['#fbf1e2', '#f6e2c4'],
  faq:          ['#7c2f14', '#2a120c'],
  remate:       ['#3a1730', '#e8521a'],
};
