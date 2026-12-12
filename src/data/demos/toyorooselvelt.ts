import type { DemoConfig } from '../../types/demo';

export const toyorooselveltDemo: DemoConfig = {
  slug: 'toyorooselvelt',
  niche: 'Automotriz',
  nicheTagline: 'Repuestos originales + Taller mecánico integrado (2 en 1)',
  theme: {
    accent: '#EB0A1E',
    accentHover: '#cc081a',
    bg: '#111111',
    surface: '#1E2229',
    surfaceDeep: '#0A0A0C',
  },
  seo: {
    title: 'AUTO REPUESTOS TOYOTA - TOYOROOSELVELT, C.A. | Tu Mejor Alianza en Caracas',
    description:
      'Repuestos Toyota 100% originales y taller mecánico propio en la Av. Roosevelt, Caracas. 20 años de experiencia, precios competitivos y horario extendido hasta las 4:00 a.m. Cotiza por WhatsApp: 0412-2171534.',
    keywords:
      'repuestos toyota caracas, repuestos originales toyota venezuela, taller mecanico toyota caracas, av roosevelt repuestos, toyorooselvelt, repuestos corolla hilux fortuner yaris meru caracas',
    ogTitle: 'AUTO REPUESTOS TOYOTA - TOYOROOSELVELT, C.A. | Tu Mejor Alianza',
    ogDescription:
      'Repuestos Toyota 100% originales + taller mecánico propio en Av. Roosevelt, Caracas. 20 años · Abierto hasta las 4:00 a.m. · 0412-2171534',
    ogImage: '/og-preview.jpg',
    schemaType: 'AutoPartsStore',
    openingHoursSchema: 'Mo-Su 08:00-04:00',
  },
  identity: {
    brandName: 'AUTO REPUESTOS TOYOTA - TOYOROOSELVELT, C.A.',
    shortName: 'TOYOROOSELVELT',
    shortNameAccentSuffix: ', C.A.',
    category: 'Auto Repuestos Toyota',
    slogan: 'Tu mejor Alianza',
    monogram: 'TR',
    yearsExperience: 20,
    address: 'Av. Roosevelt, Caracas 1040, Distrito Capital / Miranda, Venezuela',
    shortAddress: 'Av. Roosevelt, Caracas',
    postalAddress: 'Av. Roosevelt, Caracas 1040, Distrito Capital',
    regionNote: 'Distrito Capital / Miranda, Venezuela',
    phoneDisplay: '0412-2171534',
    phoneTel: '+584122171534',
    whatsappNumber: '584122171534',
    hoursBadge: 'Abierto hasta las 4:00 a.m.',
    hoursDetail: 'Abierto · Cierra a las 4:00 a.m.',
    hoursNote: 'Disponibilidad nocturna ideal para emergencias automotrices en Caracas.',
    googleRating: '5.0',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Auto+Repuestos+Toyota+Toyorooselvelt+Av+Roosevelt+Caracas+1040+Venezuela',
    wazeUrl:
      'https://waze.com/ul?q=Av.%20Roosevelt%2C%20Caracas%201040%2C%20Distrito%20Capital%2C%20Venezuela&navigate=yes',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Av.%20Roosevelt%2C%20Caracas%201040%2C%20Distrito%20Capital%2C%20Venezuela&t=&z=16&ie=UTF8&iwloc=&output=embed',
    disclaimer:
      'Especialistas independientes en repuestos originales y mecánica Toyota en Caracas.',
  },
  nav: {
    servicesLabel: 'Repuestos y Taller',
    aboutLabel: 'Nosotros (20 Años)',
    ctaLabel: 'Cotizar por WhatsApp',
    quickWhatsAppMessage:
      'Hola TOYOROOSELVELT, C.A. 👋 Necesito cotizar un repuesto original Toyota / agendar servicio en taller.',
  },
  hero: {
    badgeExtra: '20 Años de Experiencia en Caracas',
    headlinePrefix: 'Repuestos Toyota 100% Originales y Taller Mecánico en Caracas:',
    headlineAccent: 'Tu Mejor Alianza',
    subtitleBeforeBrand: 'Olvídate de buscar pieza por pieza sin garantía. En',
    subtitleAfterBrand:
      'encuentras variedad inmediata, asesoría experta, precios competitivos e instalación mecánica en un solo lugar en la',
    subtitleLocation: 'Av. Roosevelt',
    primaryCtaLabel: 'Cotizar Repuesto por WhatsApp',
    primaryCtaWhatsAppMessage:
      'Hola TOYOROOSELVELT, C.A. 👋 Vi su página web y quiero cotizar un repuesto original para mi Toyota.',
    secondaryCtaLabel: 'Agendar Cita en Taller',
    secondaryCtaPresetService: 'Repuesto + Instalación en Taller',
    microProof: 'Más de 20 años manteniendo los Toyota de Caracas rodando seguros.',
    quickValuePills: [
      'Piezas 100% Originales',
      'Taller Propio en el Sitio',
      'Abierto hasta 4:00 a.m.',
    ],
    heroImage: '/images/hero-toyota.jpg',
    heroImageAlt:
      'Vehículo Toyota en estudio profesional de Auto Repuestos Toyota Toyorooselvelt en Caracas',
    specCard: {
      eyebrow: 'Disponibilidad Inmediata',
      statusLabel: 'Abierto',
      hoursLabel: 'Horario extendido',
      hoursValue: 'Hasta las 4:00 a.m.',
      ratingHighlight: '★ 5.0 · Calidad y Precios',
      ctaLabel: 'Verificar stock para tu modelo',
      ctaPresetService: 'Solo Repuesto',
    },
    quickChips: {
      eyebrow: 'Stock Especializado Toyota',
      prompt: 'Selecciona tu modelo para cotizar más rápido:',
      prefix: 'Toyota ',
      items: [
        'Corolla',
        'Hilux',
        'Fortuner',
        'Yaris',
        'Merú',
        '4Runner',
        'Prado',
        'Autana',
        'Machito',
        'RAV4',
      ],
    },
  },
  services: {
    eyebrow: 'Servicios y Diferenciales',
    titlePrefix: 'Todo lo que tu Toyota necesita,',
    titleAccent: 'en un solo lugar',
    subtitle:
      'Combinamos inventario genuino Toyota, conocimiento técnico real y taller mecánico propio para que salgas rodando seguro sin dar vueltas por Caracas.',
    cards: [
      {
        id: 'originales',
        badge: '100% Genuinos',
        title: 'Repuestos 100% Originales',
        description:
          'Amplio stock de piezas genuinas Toyota (motor, tren delantero, frenos, suspensión, electricidad y filtros) para evitar fallas prematuras y proteger tu inversión.',
        highlights: ['Motor y Empacaduras', 'Frenos y Suspensión', 'Filtros y Electricidad'],
        ctaText: 'Consultar disponibilidad',
        servicePreset: 'Solo Repuesto',
        iconName: 'shield',
      },
      {
        id: 'taller',
        badge: '2 en 1 con Garantía',
        title: 'Taller Mecánico Integrado',
        description:
          'No solo te vendemos el repuesto; nuestro equipo técnico especializado diagnostica tu vehículo e instala la pieza en el mismo sitio con total respaldo.',
        highlights: ['Diagnóstico preciso', 'Instalación inmediata', 'Garantía en un solo lugar'],
        ctaText: 'Agendar instalación',
        servicePreset: 'Repuesto + Instalación en Taller',
        iconName: 'wrench',
      },
      {
        id: 'asesoria',
        badge: 'Cero Errores',
        title: 'Asesoría con Conocimiento',
        description:
          'Te ayudamos a identificar exactamente el código y la pieza que necesita tu modelo y año Toyota, evitando compras equivocadas y pérdidas de tiempo.',
        highlights: ['Verificación por modelo/año', 'Recomendación honesta', 'Atención experta'],
        ctaText: 'Recibir asesoría ahora',
        servicePreset: 'Solo Repuesto',
        iconName: 'compass',
      },
      {
        id: 'horario',
        badge: 'Ventaja en Caracas',
        title: 'Precios Competitivos y Horario Extendido',
        description:
          'Excelente relación calidad-precio en Caracas, con horario extendido abierto hasta las 4:00 a.m. para resolver emergencias cuando otros ya cerraron.',
        highlights: [
          'Precios justos y transparentes',
          'Abierto hasta las 4:00 a.m.',
          'Respuesta rápida por WhatsApp',
        ],
        ctaText: 'Cotizar emergencia hoy',
        servicePreset: 'Solo Repuesto',
        iconName: 'clock',
      },
    ],
    matrix: {
      badge: 'Amplia Variedad en Stock',
      title: 'Líneas de repuestos originales disponibles hoy',
      subtitle:
        'Haz clic en la categoría que necesitas para pre-llenar tu cotización o escríbenos directo por WhatsApp con el número de parte o foto de la pieza.',
      whatsappCtaLabel: 'Enviar foto de pieza por WhatsApp',
      whatsappMessage:
        'Hola TOYOROOSELVELT, C.A. 👋 Quiero consultar disponibilidad y precio de un repuesto original Toyota.',
      defaultServicePreset: 'Solo Repuesto',
      detailPrefix: 'Consulta de',
      categories: [
        {
          title: 'Motor y Distribución',
          items: 'Kits de tiempo, bombas de agua, empacaduras, bujías y sensores OEM.',
        },
        {
          title: 'Tren Delantero y Suspensión',
          items: 'Amortiguadores, mesetas, terminales, muñones y bujes originales.',
        },
        {
          title: 'Sistema de Frenos',
          items: 'Pastillas cerámicas, discos ventilados, bandas y bombas de freno.',
        },
        {
          title: 'Filtros y Mantenimiento',
          items: 'Filtros de aceite, aire, gasolina, cabina y fluidos recomendados Toyota.',
        },
        {
          title: 'Electricidad y Encendido',
          items: 'Bobinas, alternadores, arrancadores, relés y conectores genuinos.',
        },
        {
          title: 'Refrigeración y Correas',
          items: 'Radiadores, termostatos, mangueras y correas únicas de alta durabilidad.',
        },
      ],
    },
  },
  about: {
    eyebrow: 'Sobre Nosotros · 20 Años de Trayectoria',
    titlePrefix: '20 años siendo',
    titleAccent: '“Tu mejor Alianza”',
    titleSuffix: 'en la Av. Roosevelt.',
    badgeTitle: '20 Años',
    badgeSubtitle: 'En Av. Roosevelt',
    workshopImage: '/images/workshop-toyota.jpg',
    workshopImageAlt:
      'Taller mecánico propio y mostrador de repuestos originales Toyota en TOYOROOSELVELT, C.A.',
    ownerQuote:
      'Tendrá siempre las puertas abiertas; recuerde que aquí tiene su alianza de confianza.',
    paragraphs: [
      'Durante dos décadas, AUTO REPUESTOS TOYOTA - TOYOROOSELVELT, C.A. se ha consolidado como el punto de referencia en Caracas para conductores y propietarios de vehículos Toyota que buscan honestidad, repuestos 100% originales y respaldo mecánico real.',
      'Sabemos lo difícil que es encontrar un lugar de total confianza para tu vehículo. Por eso nuestro equipo ofrece un trato cercano, directo y familiar — asesorándote con conocimiento real para que compres exactamente lo que tu Toyota necesita y puedas instalarlo de inmediato en nuestro propio taller mecánico.',
    ],
    bulletPoints: [
      'Asesoramiento técnico honesto y personalizado',
      'Garantía directa en repuesto e instalación',
      'Stock constante para modelos Toyota en Venezuela',
      'Atención cercana y horario extendido hasta las 4:00 a.m.',
    ],
    stats: [
      {
        value: '+20',
        numericTarget: 20,
        prefix: '+',
        suffix: '',
        label: 'Años de experiencia',
        sublabel: 'Respaldando a conductores Toyota en Caracas',
      },
      {
        value: '100%',
        numericTarget: 100,
        prefix: '',
        suffix: '%',
        label: 'Repuestos originales y garantizados',
        sublabel: 'Piezas genuinas para máxima vida útil',
      },
      {
        value: '2 en 1',
        numericTarget: null,
        prefix: '',
        suffix: '',
        label: 'Venta de repuestos + Taller mecánico',
        sublabel: 'Compra e instalación experta en el mismo lugar',
      },
    ],
  },
  quote: {
    eyebrow: 'Cotización Rápida y Reserva',
    titlePrefix: 'Verifica disponibilidad o reserva tu cupo en taller',
    titleAccent: 'sin hacer filas',
    subtitle:
      'Envíanos los datos de tu Toyota y nuestro equipo de asesores verifica el repuesto original exacto, te da precio competitivo y aparta tu puesto en el taller de la Av. Roosevelt.',
    steps: [
      {
        step: '01',
        title: 'Indícanos tu modelo Toyota y lo que necesitas',
        desc: 'Completa el formulario en menos de 45 segundos (repuesto, instalación o revisión).',
      },
      {
        step: '02',
        title: 'Validamos pieza original y precio por WhatsApp',
        desc: 'Confirmamos compatibilidad exacta según año y versión para cero compras equivocadas.',
      },
      {
        step: '03',
        title: 'Retiras en tienda o instalamos al momento',
        desc: 'Pasa por la Av. Roosevelt y sal con tu repuesto instalado y garantizado.',
      },
    ],
    emergencyBox: {
      badge: 'Horario Extendido en Caracas',
      title: '¿Urgencia nocturna o prefieres llamar ahora?',
      descriptionPrefix: 'Estamos abiertos hasta las',
      descriptionHighlight: '4:00 a.m.',
      descriptionSuffix: 'para ayudarte cuando más lo necesitas.',
      trustNote: 'Atención directa sin intermediarios',
    },
    formTitle: 'Solicitud de Cotización y Cita',
    itemFieldLabel: 'Modelo y año del Toyota',
    itemFieldPlaceholder: 'Ej. Corolla 2015, Hilux Kavak, Fortuner 2018, Yaris, Merú...',
    serviceFieldLabel: '¿Qué necesitas?',
    serviceOptions: [
      { value: 'Solo Repuesto', title: 'Solo Repuesto', subtitle: 'Cotizar precio y stock' },
      {
        value: 'Repuesto + Instalación en Taller',
        title: 'Repuesto + Taller',
        subtitle: 'Compra e instalación 2 en 1',
      },
      {
        value: 'Revisión Mecánica',
        title: 'Revisión Mecánica',
        subtitle: 'Diagnóstico en Av. Roosevelt',
      },
    ],
    defaultServiceOption: 'Repuesto + Instalación en Taller',
    detailsFieldLabel: 'Detalle del repuesto o falla',
    detailsFieldPlaceholder:
      'Ej. Juego de pastillas de freno delanteras originales y amortiguadores, o describe el ruido/falla que presenta tu vehículo...',
    submitLabel: 'Enviar Solicitud y Cotizar Ahora',
    itemMessageLabel: '🚘 *Vehículo Toyota:*',
    detailsMessageLabel: '📝 *Detalle del repuesto o falla:*',
    validationError: 'Por favor completa tu nombre, teléfono y el modelo/año de tu Toyota.',
  },
  testimonials: {
    eyebrow: 'Prueba Social Verificada',
    title: 'Lo que dicen los conductores de Caracas sobre nosotros',
    subtitleLead: 'Reseñas reales de clientes en Google Maps que destacan una y otra vez nuestra',
    highlightOne: 'Calidad',
    highlightTwo: 'Precios competitivos',
    subtitleEnd: 'y respaldo técnico en taller.',
    keywords: ['Calidad', 'Precios', 'Repuestos Originales', 'Asesoramiento', 'Taller Mecánico'],
    reviews: [
      {
        id: 'richell-gil',
        author: 'Richell Gil',
        role: 'Cliente verificado en Google',
        rating: 5,
        featured: true,
        text: 'Excelente atención y repuestos totalmente originales. Es difícil encontrar un lugar de confianza para adquirir repuestos Toyota, pero aquí te asesoran con conocimiento y tienen variedad en repuestos. Y para completar el excelente servicio, cuentan con taller mecánico. Totalmente recomendados!!',
        tags: ['Calidad', 'Repuestos Originales', 'Taller Mecánico'],
      },
      {
        id: 'mariano-ramirez',
        author: 'Mariano Ramírez',
        role: 'Cliente verificado en Google',
        rating: 5,
        text: 'Repuestos de muy buena calidad y precios bastante competitivos.',
        tags: ['Calidad', 'Precios'],
      },
      {
        id: 'raul-diaz',
        author: 'Raúl Díaz',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        text: 'Excelente atención y gran variedad de repuestos originales.',
        tags: ['Calidad', 'Variedad'],
        ownerReply:
          'Tendrá siempre las puertas abiertas; recuerde que aquí tiene su alianza de confianza.',
      },
      {
        id: 'pedro-de-sousa',
        author: 'Pedro De Sousa',
        role: 'Cliente verificado en Google',
        rating: 5,
        text: 'Buena atención, asesoramiento y repuestos de estupenda calidad.',
        tags: ['Calidad', 'Asesoría'],
      },
      {
        id: 'mario-lopez',
        author: 'Mario López',
        role: 'Cliente verificado en Google',
        rating: 5,
        text: 'Atención especial y buenos precios.',
        tags: ['Precios', 'Atención'],
      },
      {
        id: 'dave-jaspe',
        author: 'Dave Jaspe',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        text: 'Buenos repuestos y buena atención.',
        tags: ['Calidad', 'Atención'],
      },
    ],
  },
  location: {
    eyebrow: 'Ubicación y Contacto Directo',
    titlePrefix: 'Visítanos en la',
    titleAccent: 'Av. Roosevelt',
    titleSuffix: ', Caracas',
    subtitle:
      'Repuestos 100% originales y taller mecánico propio en un punto de fácil acceso en el Distrito Capital, con horario extendido para atender emergencias.',
    finalCtaEyebrow: 'Tu mejor Alianza · 20 Años en Caracas',
    finalCtaHeadline: '¿Necesitas un repuesto original Toyota hoy mismo?',
    finalCtaSubtitle:
      'Escríbenos por WhatsApp, confirma disponibilidad y si deseas lo instalamos en nuestro taller.',
    finalCtaButtonLabel: 'Cotizar por WhatsApp',
    finalCtaWhatsAppMessage:
      'Hola TOYOROOSELVELT, C.A. 👋 Quiero llegar a su sede en la Av. Roosevelt y cotizar un repuesto original para mi Toyota.',
  },
  floating: {
    desktopSublabel: 'Abierto hasta 4:00 a.m.',
    desktopLabel: 'Cotizar por WhatsApp',
    mobileWhatsAppLabel: 'WhatsApp Directo',
    whatsappMessage:
      'Hola TOYOROOSELVELT, C.A. 👋 Necesito cotizar un repuesto Toyota o agendar servicio en taller.',
  },
};
