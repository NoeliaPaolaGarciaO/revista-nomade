// =============================================
// NÓMADE · js/agencia.js (Parte 1 de 2) — Configuración Editorial y Ofertas
// =============================================

window.NOMADE_CONFIG = {
  // 1. Datos generales de la edición
  revista: {
    nombre: 'Nómade',
    descriptor: 'Revista digital de turismo',
    edicion: 'Enero 2027',
    logo: 'img/nomade-icono.svg',
    agenciaTapa: 'Tu Agencia de Viajes',
    destinoDelMes: {
      nombre: 'Estambul',
      foto: 'img/destinos/card-estambul.jpg'
    }
  },

  // 2. Tu marca editorial y comercial (Noelia García)
  agencia: {
    rotulo: 'Edición y comercialización',
    nombre: 'Noelia García',
    logo: 'img/logo.png',
    logoFondo: 'oscuro',
    lema: 'Travel Tech · Desarrollo Web & Turismo',
    sobreNosotros: '',
    telefono: '',
    whatsapp: '+54 9 291 432-7563',
    email: 'noeliapaolagraciao@gmail.com',
    web: 'https://noeliapaolagarciao.github.io/revista-nomade/',
    direccion: 'Bahía Blanca, Buenos Aires',
    horario: '',
    redes: [
      { nombre: 'Instagram', url: 'https://instagram.com/soynoelia.garcia' },
      { nombre: 'LinkedIn', url: 'https://www.linkedin.com/in/noeliapgarcia/' },
      { nombre: 'Substack', url: 'https://substack.com/@noepgarcia' }
    ]
  },

  // 3. Agencia minorista por defecto (se reemplaza con ?c=alias o ?demo=1)
  minorista: {
    rotulo: 'Tu agencia de viajes',
    nombre: 'Tu Agencia de Viajes',
    logo: '',
    lema: 'Asesoramiento personalizado para tu próximo destino.',
    whatsapp: '+54 9 291 432-7563',
    email: 'noeliapaolagraciao@gmail.com',
    direccion: 'Tu ciudad · Tu dirección'
  },

  // 4. Paleta de colores base (coincide con tu Style Original)
  tema: {
    '--color-primario': '#3D4D88',
    '--color-acento': '#9770CA',
    '--color-secundario': '#BCF7EC'
  },

  // 5. Operadores aliados (vacío muestra el aviso comercial B2B; sumar logos en img/operadores/)
  operadores: [],

  // 6. Ofertas destacadas de operadores mayoristas (Pág. 25)
  ofertasOperadores: [
    {
      foto: 'img/destinos/card-rio.jpg',
      pais: 'Brasil · OLA Mayorista · 08 Noches',
      titulo: 'Salvador de Bahía',
      texto: 'Aéreo confirmado desde Rosario + traslados + 8 noches con desayuno + asistencia al viajero.',
      fecha: '02 ENE 2027 · USD 619'
    },
    {
      foto: 'img/destinos/card-rio.jpg',
      pais: 'Brasil · OLA Mayorista · 07 Noches',
      titulo: 'Camboriú',
      texto: 'Aéreo confirmado desde Buenos Aires + traslados + 7 noches en hotel 3★ con desayuno + asistencia.',
      fecha: '05 ENE 2027 · USD 799'
    },
    {
      foto: 'img/destinos/card-rio.jpg',
      pais: 'Caribe · OLA Mayorista · All Inclusive',
      titulo: 'Cancún · Grand Oasis Palm 5★',
      texto: 'Aéreo confirmado desde Buenos Aires + traslados + 8 noches All Inclusive + asistencia al viajero.',
      fecha: '06 MAR 2027 · USD 1.202'
    }
  ],
  // 7. Próximas salidas seleccionadas (Pág. 26)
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

  // 8. Testimonios (vacío oculta la sección automáticamente)
  viajeros: [],

  // 9. Contratapa · Planes de suscripción (se oculta automáticamente en clientes activos)
  venta: {
    titulo: '¿Querés esta revista con la marca de tu agencia?',
    texto: 'Personalizamos portada, contratapa y consultas directas a tu WhatsApp.',
    planes: [
      {
        nombre: 'Plan Mensual · Lanzamiento',
        texto: 'Edición renovada cada mes con tu marca, sin permanencia',
        precio: 'USD 25 / mes'
      },
      {
        nombre: 'Plan Anual · Oferta Lanzamiento',
        texto: '12 ediciones personalizadas (equivale a USD 8,33/mes) + prioridad',
        precio: 'USD 100 / año'
      }
    ]
  }
};

// =============================================
// MOTOR DE PERSONALIZACIÓN POR URL (?demo=1 y ?c=cliente)
// =============================================
(() => {
  const params = new URLSearchParams(location.search);
  const cfg = window.NOMADE_CONFIG;
  if (!cfg) return;

  // A. MODO DEMO (?demo=1 o ?agencia=Nombre+Agencia&color=%230E9F6E&acento=%2310B981)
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

  // B. CLIENTES SUSCRIPTOS (?c=alias-agencia)
  const CLIENTES = {
    'horizonte': {
      nombre: 'Horizonte Viajes',
      rotulo: 'Tu agencia de viajes',
      lema: 'Asesoramiento personalizado para tu próximo destino.',
      logo: 'img/logo-horizonte.jpg',
      whatsapp: '+54 9 291 000-0000',
      email: 'consultas@horizonteviajes.com',
      direccion: 'Bahía Blanca, Buenos Aires',
      colorPrimario: '#3D4D88',
      colorAcento: '#9770CA'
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

  // Oculta los planes de suscripción en las revistas entregadas a clientes finales
  delete cfg.venta;
})();
