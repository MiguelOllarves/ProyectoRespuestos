import type { DemoConfig } from '../../types/demo';

export const sonrisaCaracasDemo: DemoConfig = {
  slug: 'sonrisa-caracas',
  niche: 'Salud y Clínicas',
  nicheTagline: 'Odontología estética, ortodoncia e implantes con citas por WhatsApp',
  theme: {
    accent: '#0284C7',
    accentHover: '#0369A1',
    bg: '#0B1320',
    surface: '#142033',
    surfaceDeep: '#070D17',
  },
  seo: {
    title: 'CLÍNICA DENTAL SONRISA CARACAS | Odontología Especializada en Chacao',
    description:
      'Clínica odontológica en Chacao, Caracas: diseño de sonrisa, ortodoncia, implantes dentales y emergencias el mismo día. Agenda tu valoración por WhatsApp.',
    keywords:
      'odontologo caracas, clinica dental chacao, diseno de sonrisa caracas, ortodoncia venezuela, implantes dentales caracas, emergencia dental caracas',
    ogTitle: 'CLÍNICA DENTAL SONRISA CARACAS | Tu Sonrisa en Manos Expertas',
    ogDescription:
      'Odontología estética, implantes, ortodoncia y urgencias dentales en Chacao, Caracas. Tecnología digital 3D · Agenda hoy por WhatsApp.',
    ogImage: '/og/sonrisa-caracas.jpg',
    schemaType: 'Dentist',
    openingHoursSchema: 'Mo-Sa 08:00-19:00',
  },
  identity: {
    brandName: 'CLÍNICA DENTAL SONRISA CARACAS',
    shortName: 'SONRISA CARACAS',
    shortNameAccentSuffix: ' DENTAL',
    category: 'Odontología Especializada',
    slogan: 'Tu Sonrisa en Manos Expertas',
    monogram: 'SC',
    yearsExperience: 14,
    address: 'Av. Francisco de Miranda, Chacao, Caracas 1060, Miranda, Venezuela',
    shortAddress: 'Chacao, Caracas',
    postalAddress: 'Av. Francisco de Miranda, Chacao, Caracas 1060',
    regionNote: 'Municipio Chacao · Estacionamiento disponible',
    phoneDisplay: '0412-0001122',
    phoneTel: '+584120001122',
    whatsappNumber: '584120001122',
    hoursBadge: 'Citas hoy · Lun a Sáb 8:00 a.m. – 7:00 p.m.',
    hoursDetail: 'Abierto · Lun a Sáb hasta las 7:00 p.m.',
    hoursNote: 'Atención de urgencias odontológicas el mismo día previa confirmación por WhatsApp.',
    googleRating: '4.9',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Av+Francisco+de+Miranda+Chacao+Caracas+Venezuela',
    wazeUrl:
      'https://waze.com/ul?q=Av.%20Francisco%20de%20Miranda%2C%20Chacao%2C%20Caracas&navigate=yes',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Chacao%2C%20Caracas%2C%20Venezuela&t=&z=15&ie=UTF8&iwloc=&output=embed',
    disclaimer:
      'Plantilla demostrativa del sector salud/odontología lista para personalizar con los datos reales de tu clínica.',
  },
  nav: {
    servicesLabel: 'Tratamientos',
    aboutLabel: 'Nuestra Clínica',
    ctaLabel: 'Agendar por WhatsApp',
    quickWhatsAppMessage:
      'Hola Clínica Dental Sonrisa Caracas 👋 Quiero agendar una consulta de valoración odontológica.',
  },
  hero: {
    badgeExtra: '14 Años Transformando Sonrisas en Caracas',
    headlinePrefix: 'Odontología Estética, Ortodoncia e Implantes en Chacao:',
    headlineAccent: 'Sin Dolor y Sin Esperas',
    subtitleBeforeBrand: 'Recupera la confianza al sonreír con diagnóstico digital 3D. En',
    subtitleAfterBrand:
      'reunimos especialistas en rehabilitación, estética dental y urgencias en un consultorio moderno ubicado en',
    subtitleLocation: 'Chacao, Caracas',
    primaryCtaLabel: 'Agendar Valoración por WhatsApp',
    primaryCtaWhatsAppMessage:
      'Hola Clínica Dental Sonrisa Caracas 👋 Vi su página web y deseo agendar mi cita de valoración.',
    secondaryCtaLabel: 'Ver Planes y Presupuesto',
    secondaryCtaPresetService: 'Consulta + Diagnóstico Digital',
    microProof: 'Más de 6.500 pacientes atendidos con protocolos sin dolor y garantía clínica.',
    quickValuePills: [
      'Diagnóstico Digital 3D',
      'Atención Sin Dolor',
      'Planes por Etapas',
    ],
    heroImageAlt: 'Clínica dental moderna en Chacao, Caracas',
    specCard: {
      eyebrow: 'Agenda Abierta Hoy',
      statusLabel: 'Cupos Hoy',
      hoursLabel: 'Horario continuo',
      hoursValue: 'Lun – Sáb · 8am a 7pm',
      ratingHighlight: '★ 4.9 · Trato Humano y Precisión',
      ctaLabel: 'Solicitar cita en 1 minuto',
      ctaPresetService: 'Consulta + Diagnóstico Digital',
    },
    quickChips: {
      eyebrow: 'Especialidades Más Solicitadas',
      prompt: 'Elige el tratamiento que te interesa para cotizar más rápido:',
      items: [
        'Diseño de Sonrisa',
        'Blanqueamiento LED',
        'Ortodoncia Invisible',
        'Implantes Dentales',
        'Limpieza Ultrasónica',
        'Endodoncia',
        'Urgencia / Dolor',
        'Odontopediatría',
      ],
    },
  },
  services: {
    eyebrow: 'Especialidades Odontológicas',
    titlePrefix: 'Todas las especialidades dentales,',
    titleAccent: 'en la misma clínica',
    subtitle:
      'Desde una limpieza profunda hasta rehabilitación con implantes: evita traslados entre consultorios con un equipo multidisciplinario y presupuestos claros desde el primer día.',
    cards: [
      {
        id: 'estetica',
        badge: 'Resultados Naturales',
        title: 'Estética y Diseño de Sonrisa',
        description:
          'Carillas en resina de alta estética o porcelana y blanqueamiento clínico LED con tonos naturales adaptados a tu rostro.',
        highlights: ['Simulación digital previa', 'Blanqueamiento sin sensibilidad', 'Materiales certificados'],
        ctaText: 'Cotizar diseño de sonrisa',
        servicePreset: 'Estética / Blanqueamiento',
        iconName: 'sparkles',
      },
      {
        id: 'implantes',
        badge: 'Alta Precisión',
        title: 'Implantes y Rehabilitación Oral',
        description:
          'Recupera piezas perdidas con implantes de titanio biocompatibles y coronas libres de metal de máxima durabilidad.',
        highlights: ['Planificación guiada 3D', 'Seguimiento post-operatorio', 'Garantía clínica escrita'],
        ctaText: 'Agendar evaluación',
        servicePreset: 'Consulta + Diagnóstico Digital',
        iconName: 'shield',
      },
      {
        id: 'ortodoncia',
        badge: 'Alineación Segura',
        title: 'Ortodoncia y Alineadores',
        description:
          'Brackets estéticos, autoligados y alineadores transparentes removibles con controles mensuales puntuales y sin esperas.',
        highlights: ['Alineadores invisibles', 'Cuotas mensuales accesibles', 'Controles rápidos'],
        ctaText: 'Consultar planes',
        servicePreset: 'Consulta + Diagnóstico Digital',
        iconName: 'heart',
      },
      {
        id: 'urgencias',
        badge: 'Atención Prioritaria',
        title: 'Urgencias Dentales el Mismo Día',
        description:
          'Alivio inmediato ante dolor agudo, fracturas dentales, coronas desprendidas o inflamaciones sin esperar semanas.',
        highlights: ['Cupos de emergencia diarios', 'Anestesia confortable', 'Confirmación directa por WhatsApp'],
        ctaText: 'Pedir cupo urgente',
        servicePreset: 'Urgencia Dental Hoy',
        iconName: 'clock',
      },
    ],
    matrix: {
      badge: 'Servicios Clínicos Integrales',
      title: 'Selecciona el área que necesitas consultar hoy',
      subtitle:
        'Haz clic en cualquier tratamiento para pre-llenar tu solicitud y recibir disponibilidad y rango de inversión por WhatsApp.',
      whatsappCtaLabel: 'Consultar con la coordinadora clínica',
      whatsappMessage:
        'Hola Clínica Dental Sonrisa Caracas 👋 Necesito información sobre tratamientos y disponibilidad de citas.',
      defaultServicePreset: 'Consulta + Diagnóstico Digital',
      detailPrefix: 'Interés en',
      categories: [
        {
          title: 'Limpieza y Profilaxis',
          items: 'Ultrasonido, pulido dental, eliminación de manchas y control preventivo.',
        },
        {
          title: 'Blanqueamiento LED',
          items: 'Aclaramiento seguro en consultorio con gel desensibilizante incluido.',
        },
        {
          title: 'Carillas Estéticas',
          items: 'Resina inyectada de alta estética y porcelana ultrafina personalizada.',
        },
        {
          title: 'Ortodoncia Moderna',
          items: 'Brackets metálicos, zafiro estético y alineadores invisibles.',
        },
        {
          title: 'Implantes y Coronas',
          items: 'Implantes de titanio, coronas de zirconio y rehabilitación completa.',
        },
        {
          title: 'Endodoncia y Cirugía',
          items: 'Tratamiento de conducto mecanizado y extracción de cordales sin trauma.',
        },
      ],
    },
  },
  about: {
    eyebrow: 'Sobre Nuestra Clínica · 14 Años en Chacao',
    titlePrefix: 'Odontología moderna con',
    titleAccent: 'trato cercano y transparente',
    titleSuffix: 'en Caracas.',
    badgeTitle: '14 Años',
    badgeSubtitle: 'En Chacao, Caracas',
    workshopImageAlt: 'Equipo clínico y consultorio odontológico moderno en Chacao',
    ownerQuote:
      'Cada paciente merece entender su diagnóstico con claridad, sentirse tranquilo en el sillón y salir sonriendo sin miedo.',
    paragraphs: [
      'En CLÍNICA DENTAL SONRISA CARACAS hemos construido durante 14 años un espacio diseñado para eliminar el estrés de ir al odontólogo, combinando bioseguridad hospitalaria, escáner intraoral y especialistas formados en estética, implantología y ortodoncia.',
      'Antes de iniciar cualquier procedimiento te explicamos paso a paso las opciones, tiempos y costos cerrados — sin sorpresas ni tratamientos innecesarios.',
    ],
    bulletPoints: [
      'Esterilización certificada en autoclave por paciente',
      'Presupuestos claros por escrito antes de comenzar',
      'Fácil acceso en Chacao con estacionamiento seguro',
      'Recordatorios automáticos y atención directa por WhatsApp',
    ],
    stats: [
      {
        value: '+14',
        numericTarget: 14,
        prefix: '+',
        suffix: '',
        label: 'Años de trayectoria clínica',
        sublabel: 'Especialistas colegiados en Caracas',
      },
      {
        value: '100%',
        numericTarget: 100,
        prefix: '',
        suffix: '%',
        label: 'Protocolos sin dolor',
        sublabel: 'Tecnología digital y anestesia suave',
      },
      {
        value: '+6.5K',
        numericTarget: null,
        prefix: '',
        suffix: '',
        label: 'Sonrisas atendidas',
        sublabel: 'Pacientes locales y del exterior',
      },
    ],
  },
  quote: {
    eyebrow: 'Reserva de Cita y Presupuesto',
    titlePrefix: 'Agenda tu cita odontológica en 1 minuto',
    titleAccent: 'sin llamadas eternas',
    subtitle:
      'Completa estos datos y nuestra coordinadora te confirma horario disponible hoy o esta semana directamente en tu WhatsApp.',
    steps: [
      {
        step: '01',
        title: 'Elige el tratamiento o motivo de consulta',
        desc: 'Indícanos si buscas estética, control preventivo, ortodoncia o atención de urgencia.',
      },
      {
        step: '02',
        title: 'Confirmamos horario y especialista por WhatsApp',
        desc: 'Te proponemos las horas libres más cercanas según tu disponibilidad.',
      },
      {
        step: '03',
        title: 'Asistes a tu cita puntual en Chacao',
        desc: 'Recibes tu diagnóstico claro y plan personalizado sin esperas innecesarias.',
      },
    ],
    emergencyBox: {
      badge: 'Urgencias Odontológicas',
      title: '¿Tienes dolor dental o una fractura hoy?',
      descriptionPrefix: 'Reservamos bloques diarios de emergencia hasta las',
      descriptionHighlight: '7:00 p.m.',
      descriptionSuffix: 'para atenderte con prioridad.',
      trustNote: 'Confirmación rápida directa con recepción',
    },
    formTitle: 'Agendar Cita de Valoración',
    itemFieldLabel: 'Tratamiento o motivo de consulta',
    itemFieldPlaceholder: 'Ej. Limpieza + blanqueamiento, brackets, dolor de muela...',
    serviceFieldLabel: 'Tipo de cita',
    serviceOptions: [
      {
        value: 'Consulta + Diagnóstico Digital',
        title: 'Valoración',
        subtitle: 'Diagnóstico y presupuesto',
      },
      {
        value: 'Estética / Blanqueamiento',
        title: 'Estética Dental',
        subtitle: 'Blanqueamiento o carillas',
      },
      {
        value: 'Urgencia Dental Hoy',
        title: 'Urgencia Hoy',
        subtitle: 'Dolor o fractura prioritaria',
      },
    ],
    defaultServiceOption: 'Consulta + Diagnóstico Digital',
    detailsFieldLabel: 'Horario preferido o comentarios',
    detailsFieldPlaceholder:
      'Ej. Prefiero en la tarde después de las 3:00 p.m., o cuéntanos brevemente tu molestia...',
    submitLabel: 'Confirmar Cita por WhatsApp',
    itemMessageLabel: '🦷 *Tratamiento / Motivo:*',
    detailsMessageLabel: '📝 *Horario preferido / Detalles:*',
    validationError: 'Por favor completa tu nombre, teléfono y el tratamiento que deseas consultar.',
  },
  testimonials: {
    eyebrow: 'Experiencias de Pacientes',
    title: 'Lo que dicen nuestros pacientes en Caracas',
    subtitleLead: 'Reseñas verificadas que destacan nuestra',
    highlightOne: 'Atención sin dolor',
    highlightTwo: 'Puntualidad y Estética',
    subtitleEnd: 'en cada consulta.',
    keywords: ['Sin Dolor', 'Puntualidad', 'Higiene Impecable', 'Estética Natural', 'Precios Claros'],
    reviews: [
      {
        id: 'valeria-m',
        author: 'Valeria Morales',
        role: 'Paciente verificada · Google Maps',
        rating: 5,
        featured: true,
        text: 'Le tenía pánico al odontólogo desde niña y aquí fue otra historia. Me hicieron limpieza, blanqueamiento y cambio de resinas sin sentir molestia. Explican todo con mucha paciencia y el consultorio es impecable.',
        tags: ['Sin Dolor', 'Estética Natural', 'Higiene Impecable'],
      },
      {
        id: 'andres-r',
        author: 'Andrés Rangel',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        text: 'Me atendieron de urgencia el mismo día por una muela fracturada. Cero esperas y presupuesto totalmente transparente desde el inicio.',
        tags: ['Puntualidad', 'Precios Claros'],
        ownerReply: '¡Gracias por confiar en nuestro equipo, Andrés! Aquí siempre tienes tu clínica aliada.',
      },
      {
        id: 'camila-p',
        author: 'Camila Padrón',
        role: 'Paciente verificada · Google Maps',
        rating: 5,
        text: 'Empecé mi ortodoncia con alineadores hace 6 meses y el cambio ya es increíble. Siempre responden rápido por WhatsApp para coordinar controles.',
        tags: ['Ortodoncia', 'Atención'],
      },
    ],
  },
  location: {
    eyebrow: 'Ubicación y Consultorio',
    titlePrefix: 'Encuéntranos en',
    titleAccent: 'Chacao',
    titleSuffix: ', Caracas',
    subtitle:
      'Consultorio moderno de fácil acceso sobre la Av. Francisco de Miranda, a minutos del metro y con estacionamiento privado.',
    finalCtaEyebrow: 'Tu Sonrisa en Manos Expertas · Chacao',
    finalCtaHeadline: '¿Listo para agendar tu valoración odontológica?',
    finalCtaSubtitle:
      'Escríbenos ahora por WhatsApp y elige el horario más cómodo para ti esta semana.',
    finalCtaButtonLabel: 'Agendar por WhatsApp',
    finalCtaWhatsAppMessage:
      'Hola Clínica Dental Sonrisa Caracas 👋 Quiero agendar mi cita en Chacao esta semana.',
  },
  floating: {
    desktopSublabel: 'Citas disponibles hoy',
    desktopLabel: 'Agendar por WhatsApp',
    mobileWhatsAppLabel: 'Agendar Cita',
    whatsappMessage:
      'Hola Clínica Dental Sonrisa Caracas 👋 Quisiera consultar disponibilidad para una cita odontológica.',
  },
};
