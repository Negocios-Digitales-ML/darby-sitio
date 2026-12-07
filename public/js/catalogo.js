// Paquetes, extras y precios (MXN, IVA incluido).
// Este archivo lo usan la página y también la función de cobro,
// así que el precio que paga el cliente siempre sale de aquí.

export const PAQUETES = {
  basico: {
    nombre: 'Básico',
    precio: 590,
    para: 'Bautizos, cumpleaños y baby showers',
    incluye: [
      'Diseño de plantilla con tus colores',
      'Nombres, fecha y una foto de portada',
      'Ubicación con Google Maps y Waze',
      'Cuenta regresiva',
      'Tu enlace en línea por 6 meses',
    ],
    entrega: '48 horas',
  },
  premium: {
    nombre: 'Premium',
    precio: 1190,
    para: 'Bodas y XV años',
    destacado: true,
    incluye: [
      'Todo lo del Básico',
      'Confirmación de asistencia por WhatsApp',
      'Música de fondo',
      'Itinerario y código de vestimenta',
      'Mesa de regalos y datos bancarios',
      'Galería de fotos',
      'Dos rondas de cambios',
      'Tu enlace en línea por 12 meses',
    ],
    entrega: '48 horas',
  },
  deluxe: {
    nombre: 'Deluxe',
    precio: 2290,
    para: 'Bodas grandes y bodas destino',
    incluye: [
      'Todo lo del Premium',
      'Enlace por familia con su número de pases',
      'Pase con código QR para la entrada',
      'Pase para Apple Wallet y Google Wallet',
      'Versión en español e inglés',
      'Diseño a la medida de tu evento',
      'Atención por WhatsApp hasta el día del evento',
    ],
    entrega: '72 horas',
  },
};

export const EXTRAS = {
  urgente: { nombre: 'Entrega en 24 horas', precio: 250 },
  dominio: { nombre: 'Dominio propio por un año (anayluis.com)', precio: 450 },
  video: { nombre: 'Video invitación para historias', precio: 350 },
  savethedate: { nombre: 'Save the date', precio: 290 },
  agradecimiento: { nombre: 'Agradecimiento después del evento', precio: 290 },
};

// Premium y Deluxe se pueden apartar con 50% de anticipo.
export const ANTICIPO = 0.5;
export const PERMITE_ANTICIPO = ['premium', 'deluxe'];

export function calcularTotal({ paquete, extras = [], modalidad = 'completo' }) {
  const p = PAQUETES[paquete];
  if (!p) throw new Error('Paquete no válido');
  const extrasValidos = [...new Set(extras)].filter((e) => EXTRAS[e]);
  const conceptos = [
    { nombre: `Paquete ${p.nombre}`, precio: p.precio },
    ...extrasValidos.map((e) => ({ nombre: EXTRAS[e].nombre, precio: EXTRAS[e].precio })),
  ];
  const total = conceptos.reduce((s, c) => s + c.precio, 0);
  const esAnticipo = modalidad === 'anticipo' && PERMITE_ANTICIPO.includes(paquete);
  const aPagar = esAnticipo ? Math.round(total * ANTICIPO) : total;
  return {
    conceptos,
    extras: extrasValidos,
    total,
    aPagar,
    esAnticipo,
    modalidad: esAnticipo ? 'anticipo' : 'completo',
  };
}

export const pesos = (n) =>
  '$' + n.toLocaleString('es-MX', { maximumFractionDigits: 0 });

// Diseños de la galería. "demo" es la carpeta de la invitación de ejemplo, si existe.
export const DISENOS = [
  { id: 'olivo', nombre: 'Olivo', evento: 'Boda', demo: '/anayluis/', etiqueta: 'Nos casamos', nombres: 'Ana & Luis',
    fecha: '14 · 02 · 2027', lugar: 'Hacienda Santa Cruz, Puebla', fondo: '#f3f1e8', tinta: '#2f3a25', acento: '#6b7b3a' },
  { id: 'terciopelo', nombre: 'Terciopelo', evento: 'Boda', etiqueta: 'Nuestra boda', nombres: 'Valeria & Diego',
    fecha: '25 · 09 · 2027', lugar: 'Ex Convento, Oaxaca', fondo: '#2a1420', tinta: '#f6e9ee', acento: '#d9a5b3' },
  { id: 'mariposa', nombre: 'Mariposa', evento: 'XV años', demo: '/sofiaxv/', etiqueta: 'Mis XV años', nombres: 'Sofía',
    fecha: '22 · 05 · 2027', lugar: 'Salón Los Arcos, Monterrey', fondo: '#f6ecf7', tinta: '#3d2147', acento: '#9b4fb0' },
  { id: 'cielo', nombre: 'Cielo', evento: 'Bautizo', demo: '/bautizoemi/', etiqueta: 'Mi bautizo', nombres: 'Emiliano',
    fecha: '06 · 03 · 2027', lugar: 'Parroquia San José, Querétaro', fondo: '#eaf2f7', tinta: '#1f3442', acento: '#3f7896' },
  { id: 'luz', nombre: 'Luz', evento: 'Primera comunión', etiqueta: 'Mi primera comunión', nombres: 'Regina',
    fecha: '30 · 05 · 2027', lugar: 'Templo del Carmen, San Luis Potosí', fondo: '#fbf6ea', tinta: '#3b3220', acento: '#b08a2e' },
  { id: 'salvia', nombre: 'Salvia', evento: 'Baby shower', etiqueta: 'Baby shower', nombres: 'Bebé Ramírez',
    fecha: '18 · 04 · 2027', lugar: 'Jardín Las Flores, León', fondo: '#edf3ec', tinta: '#26372a', acento: '#4f8158' },
  { id: 'brindis', nombre: 'Brindis', evento: 'Cumpleaños', etiqueta: 'Celebra conmigo', nombres: 'Los 50 de Rosa',
    fecha: '09 · 01 · 2027', lugar: 'Terraza Alameda, CDMX', fondo: '#fff1e2', tinta: '#3f2510', acento: '#d0611b' },
  { id: 'birrete', nombre: 'Birrete', evento: 'Graduación', etiqueta: 'Generación 2023–2027', nombres: 'Andrea',
    fecha: '02 · 07 · 2027', lugar: 'Club Campestre, Aguascalientes', fondo: '#1c2550', tinta: '#eef0fb', acento: '#f2b632' },
  { id: 'gala', nombre: 'Gala', evento: 'Empresa', etiqueta: 'Cena anual', nombres: 'Grupo Norte',
    fecha: '11 · 12 · 2027', lugar: 'Hotel Mirador, Guadalajara', fondo: '#151a1f', tinta: '#f1ede4', acento: '#c9a75b' },
];
