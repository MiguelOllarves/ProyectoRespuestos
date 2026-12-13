import { barberiaImperialDemo } from '../data/demos/barberiaImperial.ts';
import { brasaUrbanaDemo } from '../data/demos/brasaUrbana.ts';
import { coronaOdontologiaDemo } from '../data/demos/coronaOdontologia.ts';
import { frioExpressDemo } from '../data/demos/frioExpress.ts';
import { superShaiDemo } from '../data/demos/superShai.ts';
import type { DemoConfig, DemoTestimonial } from '../types/demo.ts';

export type PreviewNiche = 'salud' | 'automotriz' | 'barberia' | 'tecnico' | 'gastronomia';
export type PreviewRenderer = 'corona' | 'shai' | 'default';

export interface PreviewQueryParams {
  n: string;
  t: string;
  d: string;
  r: string;
  c: string;
  h: string;
  nicho: PreviewNiche;
}

export interface NormalizedPhone {
  display: string;
  tel: string;
  whatsapp: string;
  isMobile: boolean;
}

export const NICHE_TEMPLATES: Record<
  PreviewNiche,
  {
    label: string;
    shortLabel: string;
    renderer: PreviewRenderer;
    defaultBusinessName: string;
    defaultAddress: string;
    defaultHours: string;
    baseDemo: DemoConfig;
  }
> = {
  salud: {
    label: 'Salud / Odontología (Luminous Sky)',
    shortLabel: 'Salud / Odontología',
    renderer: 'corona',
    defaultBusinessName: 'Clínica Dental Sonrisa Caracas',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Lun a Sáb · 8:00 a.m. – 6:00 p.m.',
    baseDemo: coronaOdontologiaDemo,
  },
  automotriz: {
    label: 'Automotriz / Repuestos & Taller (Executive Gold)',
    shortLabel: 'Automotriz / Repuestos',
    renderer: 'shai',
    defaultBusinessName: 'Auto Repuestos Caracas Express',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Lun–Sáb 8:00 a.m. – 6:00 p.m.',
    baseDemo: superShaiDemo,
  },
  barberia: {
    label: 'Belleza y Barbería VIP (Gold Dark)',
    shortLabel: 'Barbería / Estética',
    renderer: 'default',
    defaultBusinessName: 'Barbería & Grooming VIP',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Mar a Dom · 9:00 a.m. – 9:00 p.m.',
    baseDemo: barberiaImperialDemo,
  },
  tecnico: {
    label: 'Servicios Técnicos / Refrigeración (Sky Tech)',
    shortLabel: 'Servicios Técnicos',
    renderer: 'default',
    defaultBusinessName: 'Servicios Técnicos Especializados',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Lun a Dom · 8:00 a.m. – 8:00 p.m.',
    baseDemo: frioExpressDemo,
  },
  gastronomia: {
    label: 'Gastronomía / Grill & Delivery (Ember)',
    shortLabel: 'Gastronomía / Delivery',
    renderer: 'default',
    defaultBusinessName: 'Restaurante & Delivery Express',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Todos los días · 11:30 a.m. – 11:00 p.m.',
    baseDemo: brasaUrbanaDemo,
  },
};

const MOBILE_PREFIXES = new Set(['412', '414', '416', '424', '426']);

export function normalizeVenezuelanPhone(raw: string): NormalizedPhone {
  const digits = raw.replace(/\D/g, '');
  if (!digits) {
    return {
      display: '0412-0000000',
      tel: '+584120000000',
      whatsapp: '584120000000',
      isMobile: false,
    };
  }

  let local10 = digits;
  if (digits.startsWith('58') && digits.length >= 12) {
    local10 = digits.slice(2, 12);
  } else if (digits.startsWith('0') && digits.length >= 11) {
    local10 = digits.slice(1, 11);
  } else if (digits.length > 10) {
    local10 = digits.slice(-10);
  }

  if (local10.length === 10) {
    const area = local10.slice(0, 3);
    const body = local10.slice(3);
    const isMobile = MOBILE_PREFIXES.has(area);
    return {
      display: `0${area}-${body}`,
      tel: `+58${local10}`,
      whatsapp: `58${local10}`,
      isMobile,
    };
  }

  return {
    display: raw.trim() || digits,
    tel: digits.startsWith('58') ? `+${digits}` : `+58${digits.replace(/^0/, '')}`,
    whatsapp: digits.startsWith('58') ? digits : `58${digits.replace(/^0/, '')}`,
    isMobile: false,
  };
}

export function normalizeNicheParam(raw: string | null): PreviewNiche {
  const val = (raw ?? '').trim().toLowerCase();
  if (val === 'salud' || val === 'odontologia' || val === 'clinica') return 'salud';
  if (val === 'automotriz' || val === 'repuestos' || val === 'taller' || val === 'auto') {
    return 'automotriz';
  }
  if (val === 'barberia' || val === 'belleza' || val === 'estetica') return 'barberia';
  if (val === 'tecnico' || val === 'servicios' || val === 'refrigeracion') return 'tecnico';
  if (val === 'gastronomia' || val === 'restaurante' || val === 'comida') return 'gastronomia';
  return 'salud';
}

export function parsePreviewSearchParams(search: string): PreviewQueryParams {
  const params = new URLSearchParams(search);
  const nicho = normalizeNicheParam(params.get('nicho'));
  const meta = NICHE_TEMPLATES[nicho];

  return {
    n: (params.get('n') ?? '').trim() || meta.defaultBusinessName,
    t: (params.get('t') ?? '').trim() || '0412-0000000',
    d: (params.get('d') ?? '').trim() || meta.defaultAddress,
    r: (params.get('r') ?? '').trim() || '5.0',
    c: (params.get('c') ?? '').trim() || '45',
    h: (params.get('h') ?? '').trim() || meta.defaultHours,
    nicho,
  };
}

function computeMonogram(name: string): string {
  const words = name
    .replace(/[^a-zA-ZÀ-ÿ0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 1 && !['de', 'la', 'el', 'los', 'las', 'ca', 'sa'].includes(w.toLowerCase()));

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return 'MP';
}

function splitBrandName(name: string): { shortName: string; suffix: string } {
  const words = name.trim().split(/\s+/);
  if (words.length <= 2) {
    return { shortName: name.toUpperCase(), suffix: '' };
  }
  const splitAt = Math.min(2, words.length - 1);
  return {
    shortName: words.slice(0, splitAt).join(' ').toUpperCase(),
    suffix: ` ${words.slice(splitAt).join(' ').toUpperCase()}`,
  };
}

function buildNeutralReviews(niche: PreviewNiche, businessName: string, address: string): DemoTestimonial[] {
  const zone = address.split(',')[0]?.trim() || 'la zona';

  if (niche === 'salud') {
    return [
      {
        id: 'preview-salud-1',
        author: 'Mariángel Benítez',
        role: 'Paciente verificada · Google Maps',
        rating: 5,
        featured: true,
        text: `Excelente atención en ${businessName}. Me explicaron todo con paciencia y sin dolor; desde la primera consulta sentí confianza total.`,
        tags: ['Sin Dolor', 'Trato Cálido', '100% Recomendado'],
      },
      {
        id: 'preview-salud-2',
        author: 'Alejandro Rodríguez',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        text: `Consultorio muy limpio y puntualidad impecable en ${zone}. Me agendaron súper rápido por WhatsApp.`,
        tags: ['Puntualidad', 'Higiene', 'WhatsApp Rápido'],
      },
      {
        id: 'preview-salud-3',
        author: 'Paulina Saavedra',
        role: 'Paciente verificada · Google Maps',
        rating: 5,
        text: `Excelente profesionalismo de todo el equipo de ${businessName}. Muy amables y claros con el presupuesto.`,
        tags: ['Profesionalismo', 'Precios Claros'],
      },
    ];
  }

  if (niche === 'automotriz') {
    return [
      {
        id: 'preview-auto-1',
        author: 'Carlos Mendoza',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        featured: true,
        text: `Excelente atención y gran variedad en ${businessName}. Me asesoraron con conocimiento real y conseguí la pieza exacta al primer intento.`,
        tags: ['Calidad', 'Asesoría', 'Variedad'],
      },
      {
        id: 'preview-auto-2',
        author: 'José Villarroel',
        role: 'Cliente verificado · Google Maps',
        rating: 5,
        text: `Muy buenos precios y respuesta rápida por WhatsApp. Súper recomendados en ${zone}.`,
        tags: ['Precios Competitivos', 'WhatsApp Rápido'],
      },
      {
        id: 'preview-auto-3',
        author: 'Luis Rangel',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        text: `Diligentes, responsables y repuestos garantizados. Siempre resuelven cuando uno los necesita.`,
        tags: ['Confianza', 'Garantía'],
      },
    ];
  }

  return [
    {
      id: 'preview-gen-1',
      author: 'Andrea González',
      role: 'Local Guide · Google Maps',
      isLocalGuide: true,
      rating: 5,
      featured: true,
      text: `Excelente servicio en ${businessName}. Atención amable, puntual y precios justos desde la primera consulta por WhatsApp.`,
      tags: ['Excelente Atención', 'Puntualidad', 'Precios Justos'],
    },
    {
      id: 'preview-gen-2',
      author: 'Ricardo Silva',
      role: 'Cliente verificado · Google Maps',
      rating: 5,
      text: `Muy buena ubicación en ${zone} y atención de primera calidad. Totalmente recomendados.`,
      tags: ['Calidad', 'Ubicación'],
    },
    {
      id: 'preview-gen-3',
      author: 'Sofía Martínez',
      role: 'Cliente verificada · Google Maps',
      rating: 5,
      text: `Resuelven súper rápido por WhatsApp y cumplen exactamente con lo que ofrecen.`,
      tags: ['Confianza', 'Rapidez'],
    },
  ];
}

export function buildDynamicDemoConfig(params: PreviewQueryParams): {
  demo: DemoConfig;
  niche: PreviewNiche;
  renderer: PreviewRenderer;
  reviewCount: string;
} {
  const meta = NICHE_TEMPLATES[params.nicho];
  const base = meta.baseDemo;
  const normalizedPhone = normalizeVenezuelanPhone(params.t);
  const { shortName, suffix } = splitBrandName(params.n);
  const monogram = computeMonogram(params.n);
  const cleanRating = params.r.replace(',', '.');
  const cleanReviewCount = params.c.replace(/[^\d.,]/g, '') || '25';
  const encodedQuery = encodeURIComponent(`${params.n} ${params.d}`);
  const encodedAddr = encodeURIComponent(params.d);
  const shortAddress =
    params.d.length > 42 ? `${params.d.slice(0, 42).trim()}…` : params.d;

  const customReviews = buildNeutralReviews(params.nicho, params.n, params.d);

  // Use text-free stock/clinical photos in preview mode (zero competitor logos!)
  const previewHeroImage =
    params.nicho === 'salud'
      ? '/images/corona-odontologia/atencion.jpg'
      : params.nicho === 'automotriz'
        ? '/images/hero-toyota.jpg'
        : base.hero.heroImage;

  const previewAboutImage =
    params.nicho === 'salud'
      ? '/images/corona-odontologia/consultorio.jpg'
      : params.nicho === 'automotriz'
        ? '/images/workshop-toyota.jpg'
        : base.about.workshopImage;

  const dynamicDemo: DemoConfig = {
    ...base,
    slug: 'preview',
    seo: {
      ...base.seo,
      title: `${params.n} | Propuesta Web de Alta Conversión`,
      description: `${params.n} en ${params.d}. Calificación ${cleanRating}★ (${cleanReviewCount} opiniones en Google). Atención directa por WhatsApp: ${normalizedPhone.display}.`,
      ogTitle: `${params.n} | Atención Directa por WhatsApp`,
      ogDescription: `${cleanRating}★ en Google (${cleanReviewCount} reseñas) · ${params.d} · ${params.h}`,
    },
    identity: {
      ...base.identity,
      brandName: params.n,
      shortName,
      shortNameAccentSuffix: suffix,
      monogram,
      address: params.d,
      shortAddress,
      postalAddress: params.d,
      regionNote: 'Propuesta personalizada lista para activar con dominio propio',
      phoneDisplay: normalizedPhone.display,
      phoneTel: normalizedPhone.tel,
      whatsappNumber: normalizedPhone.whatsapp,
      hoursBadge: params.h,
      hoursDetail: params.h,
      hoursNote: `Atención y cotizaciones directas al WhatsApp ${normalizedPhone.display}.`,
      googleRating: cleanRating,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`,
      wazeUrl: `https://waze.com/ul?q=${encodedAddr}&navigate=yes`,
      mapEmbedUrl: `https://maps.google.com/maps?q=${encodedAddr}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
      disclaimer: `${params.n} · Vista previa interactiva personalizada.`,
    },
    nav: {
      ...base.nav,
      quickWhatsAppMessage: `Hola ${params.n} 👋 Vi su página web y quisiera solicitar información / agendar atención.`,
    },
    hero: {
      ...base.hero,
      badgeExtra: `${cleanReviewCount} Reseñas en Google • ${shortAddress}`,
      subtitleLocation: shortAddress,
      primaryCtaWhatsAppMessage: `Hola ${params.n} 👋 Vi su página web y quisiera consultar disponibilidad hoy.`,
      microProof: `Calificación de ${cleanRating}★ en Google Maps con ${cleanReviewCount} opiniones verificadas de clientes reales.`,
      heroImage: previewHeroImage,
      heroImageAlt: `${params.n} — ${params.d}`,
      specCard: {
        ...base.hero.specCard,
        hoursValue: params.h,
        ratingHighlight: `★ ${cleanRating} · ${cleanReviewCount} reseñas`,
      },
    },
    services: {
      ...base.services,
      matrix: {
        ...base.services.matrix,
        whatsappMessage: `Hola ${params.n} 👋 Quiero consultar disponibilidad y precios.`,
      },
    },
    about: {
      ...base.about,
      eyebrow: `Sobre Nosotros · ${shortAddress}`,
      titleSuffix: `en ${shortAddress}.`,
      badgeTitle: `${cleanRating} ★`,
      badgeSubtitle: `${cleanReviewCount} Reseñas`,
      workshopImage: previewAboutImage,
      workshopImageAlt: `Instalaciones y servicio de ${params.n}`,
      paragraphs: [
        `En ${params.n} nos dedicamos a ofrecer atención cercana, asesoría transparente y soluciones rápidas para quienes nos visitan en ${params.d}.`,
        `Con una valoración de ${cleanRating}★ respaldada por ${cleanReviewCount} opiniones en Google Maps, facilitamos el contacto directo por WhatsApp para que reserves o cotices sin filas ni esperas.`,
      ],
    },
    quote: {
      ...base.quote,
      emergencyBox: {
        ...base.quote.emergencyBox,
        descriptionPrefix: 'Horario de atención:',
        descriptionHighlight: params.h,
        descriptionSuffix: `· Contacto directo: ${normalizedPhone.display}.`,
      },
    },
    testimonials: {
      ...base.testimonials,
      eyebrow: `Prueba Social · ${cleanRating}★ (${cleanReviewCount} Reseñas)`,
      reviews: customReviews,
    },
    location: {
      ...base.location,
      titlePrefix: 'Encuéntranos en',
      titleAccent: shortAddress,
      titleSuffix: '',
      subtitle: `${params.d} · Horario: ${params.h}. Escríbenos directo por WhatsApp para atención inmediata.`,
      finalCtaEyebrow: `${params.n} · ${cleanRating}★ en Google`,
      finalCtaWhatsAppMessage: `Hola ${params.n} 👋 Quiero comunicarme con ustedes desde su página web.`,
    },
    floating: {
      ...base.floating,
      desktopSublabel: `${cleanRating}★ · WhatsApp Directo`,
      whatsappMessage: `Hola ${params.n} 👋 Quisiera hacer una consulta desde su página web.`,
    },
  };

  return {
    demo: dynamicDemo,
    niche: params.nicho,
    renderer: meta.renderer,
    reviewCount: cleanReviewCount,
  };
}

export function buildPreviewUrl(origin: string, params: PreviewQueryParams): string {
  const qs = new URLSearchParams({
    n: params.n,
    t: params.t,
    d: params.d,
    r: params.r,
    c: params.c,
    h: params.h,
    nicho: params.nicho,
  });
  return `${origin.replace(/\/+$/, '')}/preview?${qs.toString()}`;
}
