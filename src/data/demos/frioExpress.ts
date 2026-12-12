import type { DemoConfig } from '../../types/demo';

export const frioExpressDemo: DemoConfig = {
  slug: 'frio-express',
  niche: 'Servicios Técnicos',
  nicheTagline: 'Aire acondicionado, refrigeración y soporte técnico a domicilio con garantía',
  theme: {
    accent: '#0EA5E9',
    accentHover: '#0284C7',
    bg: '#0A1420',
    surface: '#132336',
    surfaceDeep: '#060D15',
  },
  seo: {
    title: 'FRÍO EXPRESS VENEZUELA | Técnico de Aire Acondicionado en Caracas',
    description:
      'Instalación, mantenimiento, carga de gas y reparación de aires acondicionados Split, Inverter y cavas en Caracas. Técnicos certificados a domicilio hoy mismo.',
    keywords:
      'tecnico aire acondicionado caracas, mantenimiento split inverter caracas, carga de gas aire acondicionado venezuela, reparacion neveras caracas, refrigeracion caracas',
    ogTitle: 'FRÍO EXPRESS VENEZUELA | Aire Acondicionado y Refrigeración Hoy',
    ogDescription:
      'Mantenimiento, reparación e instalación de Split, Inverter y cavas a domicilio en toda Caracas. Garantía escrita · Respuesta rápida por WhatsApp.',
    ogImage: '/og/frio-express.jpg',
    schemaType: 'HVACBusiness',
    openingHoursSchema: 'Mo-Su 07:00-22:00',
  },
  identity: {
    brandName: 'FRÍO EXPRESS VENEZUELA, C.A.',
    shortName: 'FRÍO EXPRESS',
    shortNameAccentSuffix: ' VZLA',
    category: 'Climatización y Refrigeración',
    slogan: 'Clima Perfecto el Mismo Día',
    monogram: 'FE',
    yearsExperience: 12,
    address: 'Boleíta Norte, Caracas 1071, Miranda · Cobertura en toda la Gran Caracas',
    shortAddress: 'Toda Caracas · A Domicilio',
    postalAddress: 'Boleíta Norte, Caracas 1071 (Servicio a Domicilio)',
    regionNote: 'Cobertura: Chacao, Baruta, El Hatillo, Sucre y Libertador',
    phoneDisplay: '0412-0005566',
    phoneTel: '+584120005566',
    whatsappNumber: '584120005566',
    hoursBadge: 'Técnicos en ruta hoy · 7:00 a.m. – 10:00 p.m.',
    hoursDetail: 'Abierto · Todos los días hasta las 10:00 p.m.',
    hoursNote: 'Atención a domicilio en hogares, oficinas, locales y cavas comerciales.',
    googleRating: '4.9',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Boleita+Norte+Caracas+Venezuela',
    wazeUrl:
      'https://waze.com/ul?q=Boleita%20Norte%2C%20Caracas%2C%20Venezuela&navigate=yes',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Boleita%20Norte%2C%20Caracas%2C%20Venezuela&t=&z=15&ie=UTF8&iwloc=&output=embed',
    disclaimer:
      'Plantilla demostrativa para técnicos de aire acondicionado, plomería, electricidad y servicios del hogar.',
  },
  nav: {
    servicesLabel: 'Servicios Técnicos',
    aboutLabel: 'Nosotros (12 Años)',
    ctaLabel: 'Pedir Técnico Hoy',
    quickWhatsAppMessage:
      'Hola Frío Express 👋 Necesito cotizar un servicio técnico / mantenimiento de aire acondicionado en Caracas.',
  },
  hero: {
    badgeExtra: '12 Años Resolviendo Fallas en Caracas',
    headlinePrefix: 'Técnicos de Aire Acondicionado y Refrigeración a Domicilio:',
    headlineAccent: 'Garantía el Mismo Día',
    subtitleBeforeBrand: 'No te quedes pasando calor ni arriesgues tus equipos Inverter. En',
    subtitleAfterBrand:
      'enviamos técnicos uniformados con herramientas calibradas, gas original y repuestos garantizados directo a tu casa u oficina en',
    subtitleLocation: 'toda Caracas',
    primaryCtaLabel: 'Solicitar Técnico por WhatsApp',
    primaryCtaWhatsAppMessage:
      'Hola Frío Express 👋 Vi su página web y necesito revisión/mantenimiento de aire acondicionado hoy.',
    secondaryCtaLabel: 'Cotizar Mantenimiento',
    secondaryCtaPresetService: 'Mantenimiento Preventivo',
    microProof: 'Más de 9.000 equipos Split, Inverter y cavas reparados con garantía escrita.',
    quickValuePills: [
      'Visita Hoy en Caracas',
      'Repuestos y Gas Original',
      'Garantía por Escrito',
    ],
    heroImageAlt: 'Servicio técnico especializado en aire acondicionado y refrigeración en Caracas',
    specCard: {
      eyebrow: 'Unidades Móviles Activas',
      statusLabel: 'En Ruta',
      hoursLabel: 'Atención continua',
      hoursValue: 'Lun – Dom · 7am a 10pm',
      ratingHighlight: '★ 4.9 · Puntuales y Honestos',
      ctaLabel: 'Cotizar visita técnica',
      ctaPresetService: 'Diagnóstico / Reparación',
    },
    quickChips: {
      eyebrow: 'Equipos y Marcas que Atendemos',
      prompt: 'Selecciona tu equipo o marca para cotizar en segundos:',
      items: [
        'Split Inverter',
        'Split Convencional',
        'Aire de Ventana',
        'Aire Central / Ducto',
        'Cava Cuarto',
        'Nevera Inverter',
        'LG / Samsung',
        'Frigilux / Midea / Gplus',
      ],
    },
  },
  services: {
    eyebrow: 'Soluciones de Climatización',
    titlePrefix: 'Todo para que tus equipos enfríen como',
    titleAccent: 'el primer día',
    subtitle:
      'Diagnóstico honesto con manómetros digitales, limpieza profunda con bolsa recolectora sin ensuciar tus paredes y garantía real en mano de obra.',
    cards: [
      {
        id: 'mantenimiento',
        badge: 'Sin Ensuciar',
        title: 'Mantenimiento Profundo',
        description:
          'Lavado a presión de evaporadora, condensadora, turbina y desagüe con bolsa protectora para reducir consumo eléctrico y malos olores.',
        highlights: ['Baja el consumo de luz', 'Cero agua en tus paredes', 'Revisión de amperaje incluida'],
        ctaText: 'Cotizar mantenimiento',
        servicePreset: 'Mantenimiento Preventivo',
        iconName: 'snowflake',
      },
      {
        id: 'reparacion',
        badge: 'Tarjetas Inverter',
        title: 'Reparación y Diagnóstico',
        description:
          'Solucionamos botes de agua, fugas de gas, códigos de error, fallas en tarjetas electrónicas Inverter, capacitores y compresores.',
        highlights: ['Detección precisa de fugas', 'Carga de gas R410A / R22', 'Repuestos originales'],
        ctaText: 'Reportar falla ahora',
        servicePreset: 'Diagnóstico / Reparación',
        iconName: 'wrench',
      },
      {
        id: 'instalacion',
        badge: 'Vacío Certificado',
        title: 'Instalación Profesional',
        description:
          'Montaje de equipos Split e Inverter de 12.000 a 36.000 BTU con bomba de vacío obligatoria para proteger la garantía de fábrica.',
        highlights: ['Tubería de cobre certificada', 'Prueba de hermeticidad', 'Acabado limpio'],
        ctaText: 'Cotizar instalación',
        servicePreset: 'Instalación de Equipo',
        iconName: 'zap',
      },
      {
        id: 'comercial',
        badge: 'Emergencias 7 Días',
        title: 'Oficinas, Locales y Cavas',
        description:
          'Planes de mantenimiento preventivo para restaurantes, farmacias, clínicas y oficinas con atención prioritaria fines de semana.',
        highlights: ['Facturación fiscal disponible', 'Atención emergencias cavas', 'Cobertura Gran Caracas'],
        ctaText: 'Solicitar plan comercial',
        servicePreset: 'Diagnóstico / Reparación',
        iconName: 'clock',
      },
    ],
    matrix: {
      badge: 'Fallas Frecuentes que Resolvemos Hoy',
      title: '¿Tu aire presenta alguno de estos síntomas?',
      subtitle:
        'Toca el problema que presenta tu equipo para pre-llenar el diagnóstico y recibir un estimado rápido por WhatsApp.',
      whatsappCtaLabel: 'Enviar foto del código de error por WhatsApp',
      whatsappMessage:
        'Hola Frío Express 👋 Mi aire acondicionado presenta una falla y quiero enviarles foto/video para diagnóstico.',
      defaultServicePreset: 'Diagnóstico / Reparación',
      detailPrefix: 'Problema reportado:',
      categories: [
        { title: 'No enfría / Bota aire tibio', items: 'Revisión de fuga, gas refrigerante, capacitor o compresor.' },
        { title: 'Bota agua por dentro', items: 'Destape de drenaje, nivelación y lavado profundo de bandeja.' },
        { title: 'Error en pantalla (E1/E4/F1)', items: 'Diagnóstico de sensores y reparación de tarjeta Inverter.' },
        { title: 'Hace ruido o vibra fuerte', items: 'Balanceo de turbina, cambio de rolineras y gomas antivibración.' },
        { title: 'Huele mal al encender', items: 'Desinfección antibacteriana completa del serpentín y filtros.' },
        { title: 'Se apaga solo / Dispara breaker', items: 'Medición de amperaje, protector de voltaje y cableado.' },
      ],
    },
  },
  about: {
    eyebrow: 'Sobre Nosotros · 12 Años en Caracas',
    titlePrefix: 'Técnicos puntuales, honestos y',
    titleAccent: 'con garantía escrita',
    titleSuffix: 'en cada visita.',
    badgeTitle: '12 Años',
    badgeSubtitle: 'En toda Caracas',
    workshopImageAlt: 'Equipo técnico certificado de Frío Express Venezuela',
    ownerQuote:
      'Un buen técnico no te inventa recargas de gas cada 3 meses: encuentra la fuga, la repara bien y deja tu equipo trabajando por años.',
    paragraphs: [
      'FRÍO EXPRESS VENEZUELA nació para terminar con las malas experiencias de técnicos informales que no llegan a la hora o dañan equipos Inverter costosos.',
      'Nuestro equipo llega uniformado, identifica la causa raíz frente a ti con instrumentos digitales y entrega garantía real por escrito en cada trabajo.',
    ],
    bulletPoints: [
      'Técnicos identificados y puntuales en toda Caracas',
      'Presupuesto aprobado antes de ejecutar cualquier reparación',
      'Gas refrigerante puro y repuestos de primera calidad',
      'Soporte los 7 días hasta las 10:00 p.m.',
    ],
    stats: [
      {
        value: '+12',
        numericTarget: 12,
        prefix: '+',
        suffix: '',
        label: 'Años de experiencia',
        sublabel: 'Climatización residencial y comercial',
      },
      {
        value: '100%',
        numericTarget: 100,
        prefix: '',
        suffix: '%',
        label: 'Trabajos garantizados',
        sublabel: 'Respaldo escrito en mano de obra',
      },
      {
        value: 'Hoy',
        numericTarget: null,
        prefix: '',
        suffix: '',
        label: 'Visitas el mismo día',
        sublabel: 'Unidades móviles en toda Caracas',
      },
    ],
  },
  quote: {
    eyebrow: 'Agendar Visita Técnica',
    titlePrefix: 'Pide tu técnico a domicilio y recibe respuesta',
    titleAccent: 'en minutos',
    subtitle:
      'Indícanos tu zona en Caracas, tipo de equipo y falla para coordinar al técnico más cercano.',
    steps: [
      {
        step: '01',
        title: 'Cuéntanos qué equipo tienes y en qué zona estás',
        desc: 'Split, Inverter, ventana o cava comercial en cualquier municipio de Caracas.',
      },
      {
        step: '02',
        title: 'Recibes precio estimado y hora de llegada',
        desc: 'Te confirmamos todo por WhatsApp antes de despachar la unidad técnica.',
      },
      {
        step: '03',
        title: 'Reparamos o hacemos mantenimiento con garantía',
        desc: 'Dejamos todo limpio, funcionando al 100% y con respaldo escrito.',
      },
    ],
    emergencyBox: {
      badge: 'Urgencias de Refrigeración',
      title: '¿Se dañó tu cava o el aire de tu oficina hoy?',
      descriptionPrefix: 'Atendemos emergencias todos los días hasta las',
      descriptionHighlight: '10:00 p.m.',
      descriptionSuffix: 'para proteger tu mercancía y tu comodidad.',
      trustNote: 'Unidades equipadas con repuestos comunes',
    },
    formTitle: 'Solicitar Técnico o Cotización',
    itemFieldLabel: 'Tipo de equipo y marca / BTU',
    itemFieldPlaceholder: 'Ej. Split Inverter 12.000 BTU LG, 2 equipos en Chacao...',
    serviceFieldLabel: '¿Qué servicio necesitas?',
    serviceOptions: [
      {
        value: 'Mantenimiento Preventivo',
        title: 'Mantenimiento',
        subtitle: 'Limpieza profunda sin ensuciar',
      },
      {
        value: 'Diagnóstico / Reparación',
        title: 'Reparación',
        subtitle: 'No enfría, bota agua o error',
      },
      {
        value: 'Instalación de Equipo',
        title: 'Instalación',
        subtitle: 'Montaje nuevo o reubicación',
      },
    ],
    defaultServiceOption: 'Diagnóstico / Reparación',
    detailsFieldLabel: 'Zona en Caracas y detalle de la falla',
    detailsFieldPlaceholder:
      'Ej. Los Palos Grandes, el equipo enciende pero no enfría y parpadea una luz verde...',
    submitLabel: 'Pedir Técnico por WhatsApp Ahora',
    itemMessageLabel: '❄️ *Equipo / Marca:*',
    detailsMessageLabel: '📍 *Zona y detalle:*',
    validationError: 'Por favor indica tu nombre, teléfono y el tipo de equipo a revisar.',
  },
  testimonials: {
    eyebrow: 'Opiniones Verificadas',
    title: 'Lo que dicen clientes y empresas en Caracas',
    subtitleLead: 'Reseñas reales que destacan nuestra',
    highlightOne: 'Honestidad técnica',
    highlightTwo: 'Limpieza y Puntualidad',
    subtitleEnd: 'en cada visita.',
    keywords: ['Puntuales', 'No Ensucian', 'Honestos', 'Inverter', 'Garantía Real'],
    reviews: [
      {
        id: 'marialaura-t',
        author: 'María Laura Torres',
        role: 'Cliente verificada · Google Maps',
        rating: 5,
        featured: true,
        text: 'Me habían dicho que tenía que cambiar el compresor completo y ellos descubrieron en 15 minutos que era una fuga pequeña y un sensor. Me ahorraron muchísimo dinero y dejaron todo impecable.',
        tags: ['Honestos', 'Inverter', 'Garantía Real'],
      },
      {
        id: 'carlos-e',
        author: 'Carlos Eduardo Ruiz',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        text: 'Hicieron mantenimiento a 3 splits en mi apartamento con bolsa protectora, cero reguero de agua y enfriando como nuevos.',
        tags: ['No Ensucian', 'Puntuales'],
        ownerReply: '¡Gracias Carlos! Cuidar su hogar como si fuera nuestro es nuestra norma.',
      },
      {
        id: 'rest-el-este',
        author: 'Inversiones Gastronómicas C.A.',
        role: 'Cliente comercial · Google Maps',
        rating: 5,
        text: 'Nos salvaron la cava cuarto un domingo en la noche. Súper recomendados para negocios.',
        tags: ['Garantía Real', 'Puntuales'],
      },
    ],
  },
  location: {
    eyebrow: 'Cobertura en la Gran Caracas',
    titlePrefix: 'Llegamos directo a tu',
    titleAccent: 'hogar u oficina',
    titleSuffix: 'en Caracas',
    subtitle:
      'Base operativa en Boleíta Norte con unidades móviles distribuidas para atender Chacao, Baruta, Sucre, El Hatillo y Libertador.',
    finalCtaEyebrow: 'Clima Perfecto el Mismo Día · Caracas',
    finalCtaHeadline: '¿Necesitas técnico de aire acondicionado hoy?',
    finalCtaSubtitle:
      'Escríbenos por WhatsApp y coordina tu visita con presupuesto transparente al instante.',
    finalCtaButtonLabel: 'Pedir Técnico por WhatsApp',
    finalCtaWhatsAppMessage:
      'Hola Frío Express 👋 Necesito agendar un técnico a domicilio en Caracas.',
  },
  floating: {
    desktopSublabel: 'Técnicos disponibles hoy',
    desktopLabel: 'Cotizar por WhatsApp',
    mobileWhatsAppLabel: 'Pedir Técnico',
    whatsappMessage:
      'Hola Frío Express 👋 Quiero cotizar un servicio de aire acondicionado en Caracas.',
  },
};
