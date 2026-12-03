// =============================================
// NÓMADE · js/agencia.js
// =============================================

window.NOMADE_CONFIG = {
  revista: {
    nombre: 'Nómade',
    descriptor: 'Revista digital de turismo',
    edicion: 'Enero 2027',
    logo: 'img/nomade-icono.svg',
    agenciaTapa: 'Horizonte Viajes',
    destinoDelMes: {
      nombre: 'Estambul',
      foto: 'img/destinos/card-estambul.jpg'
    }
  },

  agencia: {
    rotulo: 'Edición y comercialización',
    nombre: 'Noelia García',
    logo: 'img/logo.png',
    logoFondo: 'oscuro',
    lema: 'Travel Tech · Agente de viajes',
    sobreNosotros: '',
    telefono: '',
    whatsapp: '+54 9 291 432-7563',
    email: 'noeliapaolagraciao@gmail.com',
    web: 'https://nomadeturismo.com',
    direccion: '',
    horario: '',
    redes: [
      { nombre: 'Instagram', url: 'https://instagram.com' },
      { nombre: 'LinkedIn', url: 'https://linkedin.com' },
      { nombre: 'Substack', url: 'https://substack.com' }
    ]
  },

  minorista: {
    rotulo: 'Tu agencia de viajes',
    nombre: 'Horizonte Viajes',
    logo: 'img/logo-horizonte.jpg',
    lema: 'Asesoramiento personalizado para tu próximo destino.',
    whatsapp: '+54 9 291 000-0000',
    email: 'consultas@horizonteviajes.com',
    direccion: 'Bahía Blanca, Buenos Aires'
  },

  tema: {
    '--color-primario': '#1b2349',
    '--color-acento': '#6366f1',
    '--color-secundario': '#9ae6d4'
  },

  // Operadores aliados (isologotipos en img/operadores/)
  operadores: [
    { nombre: 'Coris', logo: 'img/operadores/images.jpeg', web: 'https://sistemacoris.com/' }
  ],

  // Ofertas destacadas de operadores mayoristas (cupos confirmados OLA 2027)
  ofertasOperadores: [
    {
      foto: 'img/destinos/card-rio.jpg',
      pais: 'Brasil ·  · 08 Noches',
      titulo: 'Salvador de Bahía',
      texto: 'Aéreo confirmado desde Rosario + traslados + 8 noches con desayuno + asistencia al viajero.',
      fecha: '02 ENE 2027 · USD 619'
    },
    {
      foto: 'img/destinos/card-rio.jpg',
      pais: 'Brasil ·  · 07 Noches',
      titulo: 'Camboriú',
      texto: 'Aéreo confirmado desde Buenos Aires + traslados + 7 noches en hotel 3★ con desayuno + asistencia.',
      fecha: '05 ENE 2027 · USD 799'
    },
    {
      foto: 'img/destinos/card-rio.jpg',
      pais: 'Caribe ·  · All Inclusive',
      titulo: 'Cancún · Grand Oasis Palm 5★',
      texto: 'Aéreo confirmado desde Buenos Aires + traslados + 8 noches All Inclusive + asistencia al viajero.',
      fecha: '06 MAR 2027 · USD 1.202'
    }
  ],

  // Próximas salidas seleccionadas
  salidas: [
    {
      foto: 'img/destinos/card-rio.jpg',
      pais: 'Brasil · Salida Grupal',
      titulo: 'Río de Janeiro · Barra Olímpica',
      texto: 'Aéreo confirmado desde Buenos Aires + traslados + 8 noches con desayuno + asistencia.',
      fecha: '11 ENE 2027 · USD 685'
    },
    {
      foto: 'img/destinos/card-estambul.jpg',
      pais: 'Europa y Medio Oriente · Cupo',
      titulo: 'Turquía Clásica + Dubái',
      texto: 'Aéreo confirmado desde Buenos Aires + 12 noches con desayuno + visitas según itinerario.',
      fecha: '18 MAR 2027 · Consultar'
    }
  ],

  // Sin testimonios (se ocultan solos)
  viajeros: [],

  // Contratapa · Tus planes de suscripción para agencias minoristas
  venta: {
    titulo: '¿Querés esta revista con la marca de tu agencia?',
    texto: 'Personalizamos portada, contratapa y consultas directas a tu WhatsApp.',
    planes: [
      { nombre: 'Plan mensual', texto: 'Edición renovada cada mes con tu marca', precio: '' },
      { nombre: 'Plan anual', texto: '12 ediciones personalizadas + prioridad', precio: '' }
    ]
  }
};

/* ── Clientes Suscriptos (?c=alias) + Modo Demo (?demo=1) ── */
(() => {
  const params = new URLSearchParams(location.search);
  const cfg = window.NOMADE_CONFIG;
  if (!cfg) return;

  // 1. MODO DEMO (?demo=1 o ?agencia=Nombre+Agencia&color=%230E9F6E)
  if (params.has('demo') || params.has('agencia')) {
    const nombreDemo = params.get('agencia') || 'Tu Agencia de Viajes';
    const colorDemo = params.get('color');
    const acentoDemo = params.get('acento');

    cfg.minorista.nombre = nombreDemo;
    cfg.revista.agenciaTapa = nombreDemo;
    cfg.minorista.rotulo = 'Vista previa · Tu agencia';
    cfg.minorista.lema = 'Así verán tus pasajeros tu revista personalizada cada mes.';
    cfg.minorista.logo = '';
    cfg.minorista.whatsapp = cfg.agencia.whatsapp;
    cfg.minorista.email = cfg.agencia.email;
    cfg.minorista.direccion = 'Tu ciudad · Tu dirección';

if (colorDemo) {
      cfg.tema['--color-primario'] = colorDemo;
      cfg.tema['--color-acento-texto'] = colorDemo;
    }
    if (acentoDemo) {
      cfg.tema['--color-acento'] = acentoDemo;
      cfg.tema['--color-secundario'] = acentoDemo;
    }
    return;
  }

  // 2. CLIENTES SUSCRIPTOS (?c=alias-agencia)
  const CLIENTES = {
    'horizonte': {
      nombre: 'Horizonte Viajes',
      rotulo: 'Tu agencia de viajes',
      lema: 'Asesoramiento personalizado para tu próximo destino.',
      logo: 'img/logo-horizonte.jpg',
      whatsapp: '+54 9 291 000-0000',
      email: 'consultas@horizonteviajes.com',
      direccion: 'Bahía Blanca, Buenos Aires',
      colorPrimario: '#1B2349',
      colorAcento: '#6366F1'
    },
    'viajes-bahia': {
      nombre: 'Viajes Bahía',
      rotulo: 'Tu agencia de viajes',
      lema: 'Viajá con asesoramiento personalizado.',
      logo: 'img/clientes/viajes-bahia.png',
      whatsapp: '+54 9 291 400-0000',
      email: 'info@viajesbahia.com',
      direccion: 'Bahía Blanca, Buenos Aires',
      colorPrimario: '#0E9F6E',
      colorAcento: '#10B981'
    }
  };

  const id = params.get('c');
  const cliente = id && CLIENTES[id.toLowerCase()];
  if (!cliente) return;

  cfg.minorista.nombre = cliente.nombre;
  cfg.revista.agenciaTapa = cliente.nombre;
  cfg.minorista.rotulo = cliente.rotulo || 'Tu agencia de viajes';
  cfg.minorista.lema = cliente.lema || '';
  cfg.minorista.logo = cliente.logo || '';
  cfg.minorista.whatsapp = cliente.whatsapp || '';
  cfg.minorista.email = cliente.email || '';
  cfg.minorista.direccion = cliente.direccion || '';
  if (cliente.colorPrimario) cfg.tema['--color-primario'] = cliente.colorPrimario;
  if (cliente.colorAcento) cfg.tema['--color-acento'] = cliente.colorAcento;
  delete cfg.venta;
})();