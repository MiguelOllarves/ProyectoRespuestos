import type { DemoConfig } from '../../types/demo';

export const brasaUrbanaDemo: DemoConfig = {
  slug: 'brasa-urbana',
  niche: 'Gastronomía',
  nicheTagline: 'Restaurante grill, menú interactivo y pedidos express directo a WhatsApp',
  theme: {
    accent: '#EA580C',
    accentHover: '#C2410C',
    bg: '#140E0B',
    surface: '#231812',
    surfaceDeep: '#0B0705',
  },
  seo: {
    title: 'LA BRASA URBANA GRILL | Parrillas, Burgers y Delivery Express en Caracas',
    description:
      'Hamburguesas smash a la brasa, parrillas para compartir y combos nocturnos en Altamira, Caracas. Pide directo por WhatsApp sin comisiones y recibe caliente en 30 minutos.',
    keywords:
      'delivery hamburguesas caracas, parrilla delivery caracas, comida nocturna caracas, restaurantes altamira caracas, burger smash caracas',
    ogTitle: 'LA BRASA URBANA GRILL | Sabor Real al Carbón · Delivery Express',
    ogDescription:
      'Burgers a la brasa, parrillas y combos para compartir en Caracas. Pide directo por WhatsApp sin recargos · Abierto hasta la 1:00 a.m.',
    ogImage: '/og/brasa-urbana.jpg',
    schemaType: 'Restaurant',
    openingHoursSchema: 'Mo-Su 11:30-01:00',
  },
  identity: {
    brandName: 'LA BRASA URBANA — GRILL & DELIVERY',
    shortName: 'LA BRASA URBANA',
    shortNameAccentSuffix: ' GRILL',
    category: 'Parrillas & Smash Burgers',
    slogan: 'Sabor Real al Carbón',
    monogram: 'BU',
    yearsExperience: 7,
    address: 'Av. Luis Roche, Altamira, Caracas 1060, Miranda, Venezuela',
    shortAddress: 'Altamira · Delivery Caracas',
    postalAddress: 'Av. Luis Roche, Altamira, Caracas 1060',
    regionNote: 'Pickup sin fila + Delivery express en 30 min',
    phoneDisplay: '0412-0007788',
    phoneTel: '+584120007788',
    whatsappNumber: '584120007788',
    hoursBadge: 'Cocina abierta hoy hasta la 1:00 a.m.',
    hoursDetail: 'Abierto · Todos los días hasta la 1:00 a.m.',
    hoursNote: 'Pedidos directos por WhatsApp con precios de menú (sin recargos de apps).',
    googleRating: '4.9',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Altamira+Caracas+Venezuela',
    wazeUrl:
      'https://waze.com/ul?q=Altamira%2C%20Caracas%2C%20Venezuela&navigate=yes',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Altamira%2C%20Caracas%2C%20Venezuela&t=&z=15&ie=UTF8&iwloc=&output=embed',
    disclaimer:
      'Plantilla demostrativa para restaurantes, hamburgueserías, pizzerías y negocios de delivery por WhatsApp.',
  },
  nav: {
    servicesLabel: 'Menú y Combos',
    aboutLabel: 'Nuestra Cocina',
    ctaLabel: 'Pedir por WhatsApp',
    quickWhatsAppMessage:
      'Hola La Brasa Urbana 🔥 Quiero ver el menú de hoy y hacer un pedido.',
  },
  hero: {
    badgeExtra: '7 Años Encendiendo el Carbón en Caracas',
    headlinePrefix: 'Parrillas y Smash Burgers al Carbón en Caracas:',
    headlineAccent: 'Calientes en 30 Minutos',
    subtitleBeforeBrand: 'Olvídate de pagar 30% extra en apps de delivery. En',
    subtitleAfterBrand:
      'pides directo a nuestra cocina por WhatsApp, disfrutas carne 100% angus a la brasa y recibes en casa o retiras en',
    subtitleLocation: 'Altamira',
    primaryCtaLabel: 'Hacer Pedido por WhatsApp',
    primaryCtaWhatsAppMessage:
      'Hola La Brasa Urbana 🔥 Quiero hacer un pedido directo desde su página web.',
    secondaryCtaLabel: 'Armar Combo / Reserva',
    secondaryCtaPresetService: 'Delivery Express',
    microProof: 'Más de 25.000 pedidos entregados calientes y a tiempo en toda Caracas.',
    quickValuePills: [
      'Sin Comisiones de Apps',
      'Entrega en 30 Minutos',
      'Abierto hasta 1:00 a.m.',
    ],
    heroImageAlt: 'Parrillas y hamburguesas a la brasa de La Brasa Urbana en Caracas',
    specCard: {
      eyebrow: 'Cocina Encendida Ahora',
      statusLabel: 'Delivery Activo',
      hoursLabel: 'Horario nocturno',
      hoursValue: 'Todos los días · hasta 1:00 a.m.',
      ratingHighlight: '★ 4.9 · Sabor y Rapidez',
      ctaLabel: 'Armar pedido rápido',
      ctaPresetService: 'Delivery Express',
    },
    quickChips: {
      eyebrow: 'Favoritos de la Carta',
      prompt: 'Toca lo que se te antoja hoy para armar tu pedido al instante:',
      items: [
        'Combo Doble Smash',
        'Parrilla Urbana (2 pers.)',
        'Parrilla Familiar (4 pers.)',
        'Pepito Gratinado XL',
        'Alitas BBQ Ahumadas',
        'Tequeños Artesanales',
        'Papas Trufadas / Bacon',
        'Combo Almuerzo Ejecutivo',
      ],
    },
  },
  services: {
    eyebrow: 'Por Qué Pedir Directo Aquí',
    titlePrefix: 'Fuego real, ingredientes frescos y',
    titleAccent: 'entrega sin demoras',
    subtitle:
      'Cocinamos al momento sobre carbón natural, empacamos en cajas térmicas para mantener la textura crujiente y cobramos precio directo de restaurante.',
    cards: [
      {
        id: 'burgers',
        badge: 'Más Vendida',
        title: 'Smash Burgers al Carbón',
        description:
          'Pan brioche artesanal, doble carne jugosa sellada al fuego, queso cheddar fundido, tocineta ahumada y salsa secreta de la casa.',
        highlights: ['Pan brioche horneado diario', 'Carne fresca nunca congelada', 'Papas incluidas en combo'],
        ctaText: 'Pedir burger ahora',
        servicePreset: 'Delivery Express',
        iconName: 'flame',
      },
      {
        id: 'parrillas',
        badge: 'Para Compartir',
        title: 'Parrillas y Pepitos XL',
        description:
          'Punta trasera, pollo a la brasa, chorizo artesanal, guasacaca fresca, yuca crujiente y bollitos en porciones generosas.',
        highlights: ['Opciones para 2, 4 y 6 personas', 'Salsas artesanales incluidas', 'Empaque térmico sellado'],
        ctaText: 'Ordenar parrilla',
        servicePreset: 'Delivery Express',
        iconName: 'utensils',
      },
      {
        id: 'eventos',
        badge: 'Catering & Reservas',
        title: 'Mesas, Cumpleaños y Oficinas',
        description:
          'Reserva mesa en nuestra terraza de Altamira o solicita combos corporativos con entrega puntual para equipos de trabajo.',
        highlights: ['Terraza al aire libre', 'Descuentos para grupos', 'Factura fiscal disponible'],
        ctaText: 'Reservar mesa / evento',
        servicePreset: 'Reservar Mesa en Local',
        iconName: 'award',
      },
      {
        id: 'nocturno',
        badge: 'Hasta 1:00 a.m.',
        title: 'Delivery Propio Sin Recargos',
        description:
          'Flota motorizada propia para entregar rápido y caliente hasta la 1:00 a.m., aceptando Pago Móvil, Zelle, efectivo y punto.',
        highlights: ['Precio real sin comisión de app', 'Todos los métodos de pago', 'Abierto hasta la 1:00 a.m.'],
        ctaText: 'Pedir delivery hoy',
        servicePreset: 'Delivery Express',
        iconName: 'clock',
      },
    ],
    matrix: {
      badge: 'Menú Destacado de Hoy',
      title: 'Toca tu plato favorito para incluirlo en tu pedido',
      subtitle:
        'Pre-llena tu orden aquí o escríbenos por WhatsApp para recibir la carta completa con fotos y promos del día.',
      whatsappCtaLabel: 'Recibir menú completo con fotos',
      whatsappMessage:
        'Hola La Brasa Urbana 🔥 ¿Me envían el menú completo y las promos de hoy?',
      defaultServicePreset: 'Delivery Express',
      detailPrefix: 'Quiero ordenar:',
      categories: [
        { title: 'Combo Doble Smash', items: 'Doble carne, cheddar, tocineta, papas crujientes y refresco.' },
        { title: 'Parrilla Urbana (2p)', items: '450g de carne, pollo, chorizo, yuca, ensalada y guasacaca.' },
        { title: 'Pepito Gratinado XL', items: '40cm de lomo y pollo a la brasa con queso fundido y salsas.' },
        { title: 'Alitas BBQ / Picantes', items: '10 piezas glaseadas al fuego con aderezo ranch artesanal.' },
        { title: 'Ración de Tequeños', items: '8 tequeños artesanales extra queso con salsa tártara.' },
        { title: 'Combos Ejecutivos', items: 'Almuerzos listos de 11:30 a.m. a 3:00 p.m. con bebida.' },
      ],
    },
  },
  about: {
    eyebrow: 'Nuestra Cocina · 7 Años en Altamira',
    titlePrefix: 'Sabor genuino a la brasa con',
    titleAccent: 'entrega rápida y precio justo',
    titleSuffix: 'en Caracas.',
    badgeTitle: '7 Años',
    badgeSubtitle: 'En Altamira',
    workshopImageAlt: 'Cocina a la brasa y platos recién salidos en La Brasa Urbana',
    ownerQuote:
      'Si el pedido no sale caliente, abundante y con ese aroma irresistible a carbón, simplemente no sale de nuestra cocina.',
    paragraphs: [
      'LA BRASA URBANA nació en Altamira con una receta simple: carne seleccionada cada mañana, fuego de carbón real y un servicio de delivery propio que llega rápido sin inflar los precios.',
      'Ya sea un almuerzo ejecutivo, una cena en familia o un antojo de medianoche, nuestra cocina te atiende directo por WhatsApp en menos de 2 minutos.',
    ],
    bulletPoints: [
      'Carbón natural y cortes frescos todos los días',
      'Pago Móvil, Zelle, Binance, efectivo y punto de venta',
      'Empaques térmicos que conservan temperatura y frescura',
      'Pickup rápido en Altamira y delivery en toda Caracas',
    ],
    stats: [
      {
        value: '+7',
        numericTarget: 7,
        prefix: '+',
        suffix: '',
        label: 'Años en Altamira',
        sublabel: 'Cocina a la brasa con clientes fieles',
      },
      {
        value: '30m',
        numericTarget: null,
        prefix: '',
        suffix: '',
        label: 'Tiempo promedio de entrega',
        sublabel: 'Motorizados propios en Caracas',
      },
      {
        value: '0%',
        numericTarget: null,
        prefix: '',
        suffix: '',
        label: 'Recargos de apps',
        sublabel: 'Precio directo al pedir por WhatsApp',
      },
    ],
  },
  quote: {
    eyebrow: 'Pedido Express o Reserva',
    titlePrefix: 'Arma tu pedido en 30 segundos y recíbelo',
    titleAccent: 'recién salido de la brasa',
    subtitle:
      'Indícanos qué deseas comer y si es delivery, pickup o reserva de mesa. Confirmamos total y tiempo de entrega al instante.',
    steps: [
      {
        step: '01',
        title: 'Elige tus platos o combos favoritos',
        desc: 'Puedes agregar notas especiales (sin cebolla, término de carne, salsas extra).',
      },
      {
        step: '02',
        title: 'Confirmamos total y método de pago por WhatsApp',
        desc: 'Aceptamos Pago Móvil, Zelle, divisas y punto al entregar.',
      },
      {
        step: '03',
        title: 'Disfrutas tu comida caliente en casa o en terraza',
        desc: 'Seguimiento directo con nuestra cocina hasta que llega a tu puerta.',
      },
    ],
    emergencyBox: {
      badge: 'Antojo Nocturno en Caracas',
      title: '¿Hambre después de las 10:00 p.m.?',
      descriptionPrefix: 'Nuestra parrilla sigue encendida hasta la',
      descriptionHighlight: '1:00 a.m.',
      descriptionSuffix: 'con delivery propio todos los días.',
      trustNote: 'Pedido directo sin comisiones extra',
    },
    formTitle: 'Hacer Pedido o Reservar Mesa',
    itemFieldLabel: '¿Qué platos o combos deseas?',
    itemFieldPlaceholder: 'Ej. 2 Combos Doble Smash + 1 ración de tequeños...',
    serviceFieldLabel: 'Modalidad',
    serviceOptions: [
      { value: 'Delivery Express', title: 'Delivery', subtitle: 'Directo a tu puerta' },
      { value: 'Pickup en Altamira', title: 'Pickup', subtitle: 'Retiras listo sin fila' },
      { value: 'Reservar Mesa en Local', title: 'Reservar Mesa', subtitle: 'Terraza en Altamira' },
    ],
    defaultServiceOption: 'Delivery Express',
    detailsFieldLabel: 'Dirección de entrega / Notas especiales',
    detailsFieldPlaceholder:
      'Ej. Los Palos Grandes, pago por Pago Móvil, carne término medio, salsa extra...',
    submitLabel: 'Enviar Pedido por WhatsApp',
    itemMessageLabel: '🍔 *Pedido:*',
    detailsMessageLabel: '📍 *Dirección / Notas:*',
    validationError: 'Por favor escribe tu nombre, teléfono y lo que deseas pedir.',
  },
  testimonials: {
    eyebrow: 'Amantes de la Brasa',
    title: 'Lo que dicen quienes piden con nosotros',
    subtitleLead: 'Reseñas verificadas que destacan nuestro',
    highlightOne: 'Sabor al carbón',
    highlightTwo: 'Entrega rápida y Porciones',
    subtitleEnd: 'en cada pedido.',
    keywords: ['Sabor al Carbón', 'Llega Caliente', 'Porciones Generosas', 'Sin Recargos', 'Rápidos'],
    reviews: [
      {
        id: 'sofia-h',
        author: 'Sofía Hernández',
        role: 'Cliente frecuente · Google Maps',
        rating: 5,
        featured: true,
        text: 'Las mejores smash burgers de Caracas y llegan súper calientes. Pedir directo por su web hacia WhatsApp sale mucho más económico que las apps y tardaron apenas 25 minutos.',
        tags: ['Sabor al Carbón', 'Llega Caliente', 'Sin Recargos'],
      },
      {
        id: 'ricardo-m',
        author: 'Ricardo Mendoza',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        text: 'La parrilla para 2 fácilmente comen 3 personas. La guasacaca y el chorizo artesanal son espectaculares.',
        tags: ['Porciones Generosas', 'Sabor al Carbón'],
        ownerReply: '¡Gracias Ricardo! Te esperamos pronto con la brasa encendida.',
      },
      {
        id: 'paola-d',
        author: 'Paola Delgado',
        role: 'Cliente verificada · Google Maps',
        rating: 5,
        text: 'Me salvaron una cena de viernes a medianoche. Atención rapidísima por WhatsApp.',
        tags: ['Rápidos', 'Llega Caliente'],
      },
    ],
  },
  location: {
    eyebrow: 'Terraza Altamira & Delivery',
    titlePrefix: 'Visítanos en',
    titleAccent: 'Altamira',
    titleSuffix: 'o pide a domicilio',
    subtitle:
      'Cocina abierta y terraza en Av. Luis Roche con pickup inmediato y delivery propio en toda Caracas.',
    finalCtaEyebrow: 'Sabor Real al Carbón · Altamira',
    finalCtaHeadline: '¿Provoca una burger o parrilla caliente hoy?',
    finalCtaSubtitle:
      'Haz tu pedido directo por WhatsApp en 30 segundos y recíbelo recién salido del fuego.',
    finalCtaButtonLabel: 'Pedir por WhatsApp',
    finalCtaWhatsAppMessage:
      'Hola La Brasa Urbana 🔥 Quiero hacer un pedido ahora mismo.',
  },
  floating: {
    desktopSublabel: 'Abierto hasta 1:00 a.m.',
    desktopLabel: 'Pedir por WhatsApp',
    mobileWhatsAppLabel: 'Pedir Ahora',
    whatsappMessage:
      'Hola La Brasa Urbana 🔥 Quiero ver el menú y hacer un pedido.',
  },
};
