/**
 * Spirubitas · "Lo verde que no te comes"
 * Datos de la landing. El copy largo vive en index.html; aquí van los datos que cambian.
 */

export const SKU = 'spirubitas';

/* Videos de Google Flow. Ponlo en true cuando el mp4 exista en video/.
   Mientras esté en false la página no lo pide (cero 404 en consola) y usa la portada:
   Con movimiento reducido o sin video, queda la foto de portada. */
export const MEDIA = {
  batido: true,        // video/batido-licuar.mp4: la licuadora en bucle durante el paso "Licuar"
  origenes: true,      // video/origen-<ingrediente>.mp4: uno por tarjeta, solo mientras se ve (espirulina en bucle)
};

/* Iguales a shared/config.js (contrato). Costo por día con 1 goma al día. */
export const PACKS = [
  { id: 0, nombre: 'Inicio', frascos: 1, regalo: 5,  precio: 99000 },
  { id: 1, nombre: 'Dúo',    frascos: 2, regalo: 10, precio: 149000, destacado: true },
  { id: 2, nombre: 'Total',  frascos: 3, regalo: 15, precio: 199000 },
];

/* Fondo vivo: cada ancla es [selector, posición dentro de la sección (0-1), color arriba, color abajo, luz de sol 0-1].
   Verde de espirulina todo el camino; el final abre a luz de mediodía. */
export const SKY = [
  ['#hero',         0,   '#0f3a28', '#1d5c3c', .55],
  ['#plato',        .2,  '#0b2a1f', '#123f2b', .25],
  ['#batido',       .1,  '#04120c', '#0a2419', 0],
  ['#batido',       .9,  '#06170f', '#0b2a1f', 0],
  ['#ingredientes', .3,  '#0b2a1f', '#14532d', .2],
  ['#gomita',       .5,  '#071d14', '#0f3a26', 0],
  ['#packs',        .4,  '#0b2a1f', '#14532d', .15],
  ['#faq',          .5,  '#0a2219', '#103826', .1],
  ['#final',        .5,  '#0b2a1f', '#14532d', .35],
];
