/* Datos del negocio comunes a todo el sitio. Lo leen site-shell.js y las páginas.
   Ver shared/CONTRATO-SHELL.md. */

export const WHATSAPP_VENTAS = '573222602995'; // WhatsApp de soporte y ventas verificado en zantiacolombia.com
export const TELEFONO_CORPORATIVO = '573222602995';
export const CORREO_CORPORATIVO = 'greenweedsolutions@gmail.com';

export const ORIGEN = {
  ciudad: 'Pamplona',
  departamento: 'Norte de Santander',
  pais: 'Colombia',
  direccion: 'Calle 3 # 7-12, Plazuela Bolívar, Pamplona, Norte de Santander, Colombia',
  codigoPostal: '543050',
  empresa: 'Green Weed Solutions S.A.S.',
  nit: '901638019-7',
  telefono: '573222602995',
  email: 'greenweedsolutions@gmail.com',
  correo: 'greenweedsolutions@gmail.com',
  descripcion: 'Nos dedicamos a brindar soluciones integrales a la agroindustria rural y urbana',
  categoria: 'Belleza, cosmética y cuidado personal / Nutrición funcional',
  fundador: 'Arley Sepulveda Patiño',
  fundacion: 'Octubre 2023',
};

export const REDES = {
  tiktok: {
    handle: '@zantia.nutricion',
    nombre: 'zantia.bienestar',
    url: 'https://www.tiktok.com/@zantia.nutricion',
    seguidores: '38K',
  },
  instagram: {
    handle: '@zantia_bienestar',
    url: 'https://www.instagram.com/zantia_bienestar/',
    seguidores: '1.7K',
  },
  facebook: {
    nombre: 'Green Weed Solution / Zantia',
    url: 'https://www.facebook.com/GreenWSolution',
  },
};

export const PACKS = [
  { id: 0, nombre: 'Inicio', frascos: 1, regalo: 5,  precio: 99000 },
  { id: 1, nombre: 'Dúo',    frascos: 2, regalo: 10, precio: 149000, destacado: true },
  { id: 2, nombre: 'Total',  frascos: 3, regalo: 15, precio: 199000 },
];

/* agotado: true deshabilita la compra de ese producto en todo el sitio (carrito, 1 clic y combo) y muestra el aviso.
   El combo también queda agotado si cualquiera de los 4 lo está. Se cambia aquí y se sube este archivo. */
export const COMBO = { nombre: 'Combo 4 + 1', precio: 239900, tachado: 396000, url: 'combo/index.html', agotado: false };

export const PRODUCTOS = {
  dormitas:   { nombre: 'Dormitas',   hora: '21:30', para: 'Sueño',            color: '#40916c', url: 'landing-dormitas/index.html',   frasco: 'landing-dormitas/img/frasco.webp', agotado: false },
  turbomitas: { nombre: 'Turbomitas', hora: '06:30', para: 'Energía',          color: '#e8521a', url: 'landing-turbomitas/index.html', frasco: 'img/frasco-turbomitas.webp',      agotado: false },
  armonitas:  { nombre: 'Armonitas',  hora: '07:30', para: 'Belleza',          color: '#8b5cf6', url: 'landing-armonitas/index.html',  frasco: 'img/frasco-armonitas.webp',       agotado: false },
  spirubitas: { nombre: 'Spirubitas', hora: '10:30', para: 'Tu verde del día', color: '#e91e8c', url: 'landing-spirubitas/index.html', frasco: 'img/frasco-spirubitas.webp',      agotado: false },
};
/* url y frasco son relativos a la raíz del sitio: site-shell.js los resuelve desde cualquier página. */

/* Orden del día (el que usan el menú y el inicio). */
export const ORDEN_DIA = ['turbomitas', 'armonitas', 'spirubitas', 'dormitas'];

export const GOMITAS_POR_FRASCO = 30;
export const ENVIO = { texto: 'Envío gratis', dias: 'de 3 a 5 días hábiles', pago: 'Pago contraentrega' };
export const REGISTRO = 'Registro sanitario INVIMA NSA-0582-2025';

/* Píxeles de pauta (shared/integrations/medicion.js). Con el ID vacío, ese píxel no se carga.
   Solo se cargan en DOMINIOS_MEDICION: en local y en el artefacto los eventos van a la consola y a window.ztEventos. */
export const PIXELES = { meta: '885849945985291', tiktok: '' }; // tiktok: pendiente, lo entrega el cliente
export const DOMINIOS_MEDICION = ['zantiacolombia.com', 'www.zantiacolombia.com'];

/* Modo portafolio / demo: en cualquier dominio distinto a producción (zantiacolombia.com),
   el checkout simula la confirmación y muestra el mensaje generado sin abrir el WhatsApp real de ventas. */
export const DOMINIOS_PRODUCCION = ['zantiacolombia.com', 'www.zantiacolombia.com'];
export const esModoDemo = () =>
  typeof location !== 'undefined' && !DOMINIOS_PRODUCCION.includes(location.hostname);
