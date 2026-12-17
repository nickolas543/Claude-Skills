// ===== Todo el contenido de la página en un solo lugar =====
// Textos, contacto, trabajos y opciones del formulario. Cambiá acá y no hace falta tocar los componentes.

export const CONTACTO = {
  whatsapp: '', // solo números, con código de país
  instagram: '', // usuario sin @
  direccion: '', // aparece en el pie. Vacío = "Turnos con cita previa"
};

export const MARCA = { nombre: 'Estudio', resaltado: 'Norte' };

export const IMAGENES = {
  s1: { bg: 's1-fondo.webp', near: 's1-flores.webp' },
  cortinas: 't1-cortinas.webp',
  s2: { bg: 's2-fondo.webp', mid: 's2-camilla.webp', near: 's2-lampara.webp' },
  s3: { bg: 's3-fondo.webp', near: 's3-tintas.webp' },
  s4: { bg: 's4-fondo.webp', near: 's4-maquina.webp' },
  s5: { bg: 's6a-fondo.webp', near: 's6a-libreta.webp' },
  s6: { bg: 's6-fondo.webp', near: 's6-marco.webp' },
  reserva: 's3-fondo.webp',
};

export const ESCENAS = {
  s1: {
    alt: 'Callejón de noche con la puerta del estudio iluminada',
    eyebrow: 'Estudio de tatuajes',
    sub: 'Tinta, oficio y paciencia. Piezas únicas dibujadas a mano.',
  },
  cortinas: 'Pasá, estás en casa',
  s2: {
    alt: 'Interior del estudio con estantes, plantas y láminas enmarcadas',
    eyebrow: 'El estudio',
    titulo: 'Un espacio',
    resaltado: 'para vos',
    texto: 'Un estudio chico y tranquilo, pensado para que estés a gusto desde que entrás. Una sola camilla, música baja y todo el tiempo que tu pieza necesite.',
  },
  s3: {
    alt: 'Mesa de dibujo con bocetos de una golondrina, una serpiente y flores',
    eyebrow: 'El diseño',
    titulo: 'Cada pieza empieza',
    resaltado: 'en papel',
    texto: 'Nada sale de un catálogo. Escuchamos tu idea, la dibujamos a mano y la ajustamos con vos hasta que sea exactamente tuya.',
  },
  s4: {
    alt: 'Mesa de trabajo cubierta con film y vasitos de tinta',
    eyebrow: 'La técnica',
    titulo: 'Precisión en',
    resaltado: 'cada línea',
    texto: 'Agujas descartables, superficies cubiertas y todo esterilizado en cada sesión. Técnica cuidada para que tu tatuaje cicatrice bien y dure.',
  },
  galeria: {
    eyebrow: 'Portfolio',
    titulo: 'Trabajos',
    texto: 'Algunas piezas recientes del estudio. Tocá cualquiera para verla grande.',
  },
  s5: {
    alt: 'Escritorio con lámpara de latón, tintero y láminas de tatuajes',
    eyebrow: 'Cómo reservar',
    titulo: 'Contanos',
    resaltado: 'tu idea',
    pasos: [
      ['Escribinos', ' con tu idea, la zona y el tamaño aproximado.'],
      ['Diseñamos juntos', ' el boceto y te pasamos el presupuesto.'],
      ['Reservás el turno', ' con una seña y listo.'],
    ],
  },
  s6: {
    alt: 'La puerta abierta del estudio hacia el callejón al amanecer',
    eyebrow: 'Te esperamos',
    titulo: 'Tu próxima pieza',
    resaltado: 'empieza acá',
    pie: ['Estudio Norte', null, 'Mayores de 18 años'], // null = dirección o "Turnos con cita previa"
  },
};

// Trabajos de la galería: "mini" es la miniatura liviana de la tarjeta, "full" la original del visor
export const TRABAJOS = [
  { id: 'g1', alt: 'Personaje anime en línea negra sobre el antebrazo', cap: 'Anime · línea negra' },
  { id: 'g2', alt: 'Símbolo en blackwork en la espalda alta', cap: 'Símbolo · blackwork' },
  { id: 'g3', alt: 'Daga ornamental en la pantorrilla', cap: 'Daga · negro y grises' },
  { id: 'g4', alt: 'Trompo girando en negro y grises', cap: 'Trompo · sombreado' },
  { id: 'g5', alt: 'Dos manos a punto de tocarse en línea fina', cap: 'Manos · línea fina' },
  { id: 'g6', alt: 'Daga, gato alado y luna en blackwork', cap: 'Daga, gato y luna · blackwork' },
].map((t) => ({ ...t, mini: `mini/${t.id}.jpg`, full: `${t.id}.webp` }));

export const RESERVA = {
  cita: ['Cada pieza empieza', 'en papel'],
  beneficios: ['Diseño propio, dibujado a mano', 'Presupuesto sin compromiso', 'Te respondemos por WhatsApp'],
  zonas: ['Antebrazo', 'Brazo', 'Hombro', 'Espalda', 'Pecho', 'Costillas', 'Pierna', 'Mano', 'Otra'],
  tamanos: [
    { value: 'Chico (hasta 7 cm)', dot: 's', b: 'Chico', small: 'hasta 7 cm' },
    { value: 'Mediano (7 a 15 cm)', dot: 'm', b: 'Mediano', small: '7 a 15 cm' },
    { value: 'Grande (más de 15 cm)', dot: 'l', b: 'Grande', small: 'más de 15 cm' },
    { value: 'No sé todavía', dot: 'q', b: 'No sé', small: 'lo vemos juntos', mark: '?' },
  ],
  mensaje: (d) => `Hola! Soy ${d.nombre}. Me quiero tatuar: ${d.idea}. Zona: ${d.zona}. Tamaño: ${d.tamano}.`,
};
