import { agridulceSaboresDemo } from '../data/demos/agridulceSabores.ts';
import { afemMeridaDemo } from '../data/demos/afemMerida.ts';
import { barberiaImperialDemo } from '../data/demos/barberiaImperial.ts';
import { brasaUrbanaDemo } from '../data/demos/brasaUrbana.ts';
import { coronaOdontologiaDemo } from '../data/demos/coronaOdontologia.ts';
import { dulceIlusionDemo } from '../data/demos/dulceIlusion.ts';
import { frioExpressDemo } from '../data/demos/frioExpress.ts';
import { gotasDeEsperanzaDemo } from '../data/demos/gotasDeEsperanza.ts';
import { salonBellezaDemo } from '../data/demos/salonBelleza.ts';
import { superShaiDemo } from '../data/demos/superShai.ts';
import { AGRIDULCE_BRAND } from '../data/pastryProfile.ts';
import { TORO_BRAVO_BRAND } from '../data/toroBravoProfile.ts';
import type { DemoConfig, DemoTestimonial } from '../types/demo.ts';

export type PreviewNiche =
  | 'salud'
  | 'automotriz'
  | 'barberia'
  | 'salon'
  | 'tecnico'
  | 'gastronomia'
  | 'pasteleria'
  | 'reposteria'
  | 'fundacion'
  | 'futbol';
export type PreviewRenderer =
  | 'corona'
  | 'shai'
  | 'salon'
  | 'dulce'
  | 'gastro'
  | 'pastry'
  | 'foundation'
  | 'football'
  | 'default';

export interface SellerLineConfig {
  id: string;
  label: string;
  display: string;
  whatsapp: string;
}

export const DEFAULT_SELLER_LINES: readonly SellerLineConfig[] = [
  { id: 'linea-1', label: 'Línea 1', display: '0416-0695955', whatsapp: '584160695955' },
  { id: 'linea-2', label: 'Línea 2', display: '0414-5176772', whatsapp: '584145176772' },
];

export interface PreviewQueryParams {
  n: string;
  t: string;
  d: string;
  r: string;
  c: string;
  h: string;
  nicho: PreviewNiche;
  s?: string;
}

export interface PreviewRecord extends PreviewQueryParams {
  slug: string;
  updatedAt?: string;
}

const SLUG_LEGAL_STOPWORDS = new Set(['ca', 'c', 'a', 'sa', 's', 'srl', 'ltda', 'inc', 'llc']);
const SLUG_GENERIC_STOPWORDS = new Set([
  'clinica',
  'consultorio',
  'centro',
  'instituto',
  'unidad',
  'odontologica',
  'odontologico',
  'odontologia',
  'dental',
  'auto',
  'repuestos',
  'autorepuestos',
  'taller',
  'mecanico',
  'barberia',
  'barber',
  'peluqueria',
  'salon',
  'estetica',
  'spa',
  'nails',
  'unas',
  'studio',
  'estudio',
  'restaurante',
  'restaurant',
  'servicios',
  'tecnicos',
  'integral',
  'de',
  'del',
  'la',
  'las',
  'el',
  'los',
  'y',
]);
const LOCAL_PREVIEW_CACHE_KEY = 'maom_preview_cache_v1';

export function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
  return cleaned || 'demo';
}

export function slugifyBusinessName(name: string): string {
  const ascii = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();

  if (!ascii) return 'demo';

  const rawTokens = ascii.split(/\s+/).filter(Boolean);
  const withoutLegal = rawTokens.filter((tok) => !SLUG_LEGAL_STOPWORDS.has(tok));
  const baseTokens = withoutLegal.length > 0 ? withoutLegal : rawTokens;

  const brandTokens = baseTokens.filter((tok) => !SLUG_GENERIC_STOPWORDS.has(tok));
  const hasMeaningfulBrand = brandTokens.some((tok) => tok.length >= 2);
  const chosenTokens = hasMeaningfulBrand ? brandTokens : baseTokens;

  const joined = chosenTokens
    .join('-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36)
    .replace(/-+$/g, '');

  return joined || 'demo';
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
    label: 'Barbería VIP & Grooming (Gold Dark)',
    shortLabel: 'Barbería VIP',
    renderer: 'default',
    defaultBusinessName: 'Barbería & Grooming VIP',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Mar a Dom · 9:00 a.m. – 9:00 p.m.',
    baseDemo: barberiaImperialDemo,
  },
  salon: {
    label: 'Salón de Belleza & Uñas (Rose Luxury)',
    shortLabel: 'Salón de Belleza',
    renderer: 'salon',
    defaultBusinessName: 'Salón de Belleza & Estética',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Mar a Dom · 9:00 a.m. – 7:00 p.m.',
    baseDemo: salonBellezaDemo,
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
    renderer: 'gastro',
    defaultBusinessName: 'Restaurante & Delivery Express',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Todos los días · 11:30 a.m. – 11:00 p.m.',
    baseDemo: brasaUrbanaDemo,
  },
  pasteleria: {
    label: 'Pastelería / Tortas & Postres (Rosado Boutique)',
    shortLabel: 'Pastelería & Tortas',
    renderer: 'pastry',
    defaultBusinessName: 'Pastelería & Tortas Dulces',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Lun a Sáb · 9:30 a.m. – 7:00 p.m.',
    baseDemo: agridulceSaboresDemo,
  },
  reposteria: {
    label: 'Repostería / Galletas NY & Postres (Dulce Ilusión)',
    shortLabel: 'Repostería & Postres',
    renderer: 'dulce',
    defaultBusinessName: 'Repostería & Cookies Artesanales',
    defaultAddress: 'Guacara, Carabobo, Venezuela',
    defaultHours: 'Lun a Dom · 9:00 a.m. – 8:00 p.m.',
    baseDemo: dulceIlusionDemo,
  },
  fundacion: {
    label: 'Fundaciones / ONG (Solidaridad Verde)',
    shortLabel: 'Fundaciones / ONG',
    renderer: 'foundation',
    defaultBusinessName: 'Fundación Ayuda y Esperanza',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Atención solidaria · Todos los días',
    baseDemo: gotasDeEsperanzaDemo,
  },
  futbol: {
    label: 'Fútbol / Academias (Cantera Verde)',
    shortLabel: 'Fútbol / Academias',
    renderer: 'football',
    defaultBusinessName: 'Academia de Fútbol Formación Juvenil',
    defaultAddress: 'Caracas, Venezuela',
    defaultHours: 'Entrenamientos y atención · Todos los días',
    baseDemo: afemMeridaDemo,
  },
};

const MOBILE_PREFIXES = new Set(['412', '414', '416', '422', '424', '426']);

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
  if (
    val === 'salon' ||
    val === 'peluqueria' ||
    val === 'belleza' ||
    val === 'estetica' ||
    val === 'unas' ||
    val === 'manicure' ||
    val === 'spa'
  ) {
    return 'salon';
  }
  if (val === 'barberia' || val === 'barber') return 'barberia';
  if (val === 'tecnico' || val === 'servicios' || val === 'refrigeracion') return 'tecnico';
  if (val === 'gastronomia' || val === 'restaurante' || val === 'comida') return 'gastronomia';
  if (
    val === 'pasteleria' ||
    val === 'tortas' ||
    val === 'cakes' ||
    val === 'cupcakes' ||
    val === 'pastel' ||
    val === 'dulceria'
  ) {
    return 'pasteleria';
  }
  if (
    val === 'reposteria' ||
    val === 'galletas' ||
    val === 'cookies' ||
    val === 'brownies' ||
    val === 'postres' ||
    val === 'dulces'
  ) {
    return 'reposteria';
  }
  if (
    val === 'futbol' ||
    val === 'fútbol' ||
    val === 'academia' ||
    val === 'academia-de-futbol' ||
    val === 'academia de futbol' ||
    val === 'escuela-de-futbol' ||
    val === 'escuela de futbol' ||
    val === 'club-de-futbol' ||
    val === 'club de futbol' ||
    val === 'cantera' ||
    val === 'torneos-juveniles'
  ) {
    return 'futbol';
  }
  if (
    val === 'fundacion' ||
    val === 'fundaciones' ||
    val === 'ong' ||
    val === 'ayuda-social' ||
    val === 'ayuda social' ||
    val === 'social' ||
    val === 'caridad' ||
    val === 'asociacion' ||
    val === 'asociacion-civil'
  ) {
    return 'fundacion';
  }
  return 'salud';
}

export function normalizePreviewRecord(
  input: Omit<Partial<PreviewQueryParams>, 'nicho'> & { nicho?: string | null }
): PreviewQueryParams {
  const nicho = normalizeNicheParam(input.nicho ?? null);
  const meta = NICHE_TEMPLATES[nicho];
  const cleanSeller = (input.s ?? '').replace(/\D/g, '').slice(0, 20);

  return {
    n: (input.n ?? '').trim() || meta.defaultBusinessName,
    t: (input.t ?? '').trim() || '0412-0000000',
    d: (input.d ?? '').trim() || meta.defaultAddress,
    r: (input.r ?? '').trim() || '5.0',
    c: (input.c ?? '').trim() || '45',
    h: (input.h ?? '').trim() || meta.defaultHours,
    nicho,
    ...(cleanSeller.length >= 10 ? { s: cleanSeller } : {}),
  };
}

export function parsePreviewSearchParams(search: string): PreviewQueryParams {
  const params = new URLSearchParams(search);
  return normalizePreviewRecord({
    n: params.get('n') ?? undefined,
    t: params.get('t') ?? undefined,
    d: params.get('d') ?? undefined,
    r: params.get('r') ?? undefined,
    c: params.get('c') ?? undefined,
    h: params.get('h') ?? undefined,
    nicho: params.get('nicho'),
    s: params.get('s') ?? undefined,
  });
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

  if (niche === 'barberia') {
    return [
      {
        id: 'preview-barber-1',
        author: 'Daniel Gómez',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        featured: true,
        text: `Excelente trabajo en ${businessName}. El degradado queda súper limpio, la toalla caliente en la barba es otro nivel y te pasan puntual cuando apartas por WhatsApp.`,
        tags: ['Skin Fade', 'Puntualidad', 'Toalla Caliente'],
      },
      {
        id: 'preview-barber-2',
        author: 'José Villarroel',
        role: 'Cliente verificado · Google Maps',
        rating: 5,
        text: `Buen ambiente, sillas cómodas e higiene impecable en ${zone}. Siempre salgo satisfecho con el corte y perfilado.`,
        tags: ['Higiene', 'Ambiente VIP'],
      },
      {
        id: 'preview-barber-3',
        author: 'Carlos Vera',
        role: 'Cliente verificado · Google Maps',
        rating: 5,
        text: `Súper atentos desde que escribes por WhatsApp para reservar tu silla. Recomendados al 100%.`,
        tags: ['Atención', 'Precisión'],
      },
    ];
  }

  if (niche === 'salon') {
    return [
      {
        id: 'preview-salon-1',
        author: 'Valeria Rojas',
        role: 'Clienta verificada · Google Maps',
        rating: 5,
        featured: true,
        text: `Excelente atención en ${businessName}. Me hice hidratación y manicure semipermanente y el resultado quedó hermoso y súper duradero.`,
        tags: ['Brillo Espejo', 'Uñas Impecables', 'Atención Cálida'],
      },
      {
        id: 'preview-salon-2',
        author: 'Camila Mendoza',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        text: `Muy limpio, asesoría honesta y súper puntuales en ${zone}. Reservar por WhatsApp fue comodísimo.`,
        tags: ['Puntualidad', 'Higiene', 'WhatsApp Rápido'],
      },
      {
        id: 'preview-salon-3',
        author: 'Daniela Pérez',
        role: 'Clienta verificada · Google Maps',
        rating: 5,
        text: `Excelente equipo y productos de calidad en ${businessName}. Mi lugar favorito para consentirme.`,
        tags: ['Calidad', 'Trato Amable'],
      },
    ];
  }

  if (niche === 'reposteria' || niche === 'pasteleria') {
    return [
      {
        id: 'preview-dulce-1',
        author: 'Valeria Mendoza',
        role: 'Clienta verificada · Google Maps',
        rating: 5,
        featured: true,
        text: `Las galletas y postres de ${businessName} son espectaculares. Súper frescas, suaves por dentro y con una presentación impecable en ${zone}.`,
        tags: ['Centro Suave', 'Súper Frescas', 'Empaque Hermoso'],
      },
      {
        id: 'preview-dulce-2',
        author: 'Oriana Castillo',
        role: 'Local Guide · Google Maps',
        isLocalGuide: true,
        rating: 5,
        text: `Excelente atención por WhatsApp y puntualidad con el delivery. Ideal para regalar cajas personalizadas.`,
        tags: ['Delivery Puntual', 'Regalo Perfecto'],
      },
      {
        id: 'preview-dulce-3',
        author: 'Gabriel Rojas',
        role: 'Cliente verificado · Google Maps',
        rating: 5,
        text: `Sabor artesanal real en ${businessName}. Siempre repetimos cada fin de semana.`,
        tags: ['100% Artesanal', 'Recomendado'],
      },
    ];
  }

  if (niche === 'futbol') {
    return [
      {
        id: 'preview-futbol-1',
        author: 'María Fernanda Rivas',
        role: 'Representante · Categoría Sub-12',
        rating: 5,
        featured: true,
        text: `Mi hijo encontró en ${businessName} un espacio para crecer: disciplina, amigos y entrenadores que explican con paciencia. La comunicación por WhatsApp para las inscripciones fue muy clara.`,
        tags: ['Formación integral', 'Comunicación clara'],
      },
      {
        id: 'preview-futbol-2',
        author: 'Andreína Molina',
        role: 'Jugadora · Programa Féminas',
        rating: 5,
        text: `Entrenar, competir y compartir con otras jugadoras en ${businessName} me ayudó a ganar confianza dentro y fuera de la cancha.`,
        tags: ['Fútbol femenino', 'Confianza'],
      },
      {
        id: 'preview-futbol-3',
        author: 'Jesús Peña',
        role: 'Entrenador de academia aliada',
        rating: 5,
        text: `Los torneos juveniles están bien organizados y la atención a los delegados es cercana. Es un espacio real para que los muchachos sumen minutos y experiencia.`,
        tags: ['Torneos', 'Trabajo en equipo'],
      },
    ];
  }

  if (niche === 'fundacion') {
    return [
      {
        id: 'preview-fundacion-1',
        author: 'Mariana Suárez',
        role: 'Donante verificada · Comunidad solidaria',
        rating: 5,
        featured: true,
        text: `Dono con total tranquilidad a ${businessName} porque publican cada entrega y muestran con transparencia qué se hace con cada aporte.`,
        tags: ['Transparencia', 'Confianza', 'Impacto Real'],
      },
      {
        id: 'preview-fundacion-2',
        author: 'Carlos Villarroel',
        role: 'Padrino mensual · Caracas',
        rating: 5,
        text: `Apoyar desde ${zone} es muy fácil: te atienden directo por WhatsApp y te explican con claridad cómo ayuda tu aporte.`,
        tags: ['Atención Cercana', 'WhatsApp Rápido'],
      },
      {
        id: 'preview-fundacion-3',
        author: 'Daniela Pérez',
        role: 'Voluntaria · Jornadas solidarias',
        rating: 5,
        text: `Ver el impacto real de ${businessName} en las comunidades motiva a seguir sumando voluntarios y donaciones cada semana.`,
        tags: ['Voluntariado', 'Solidaridad'],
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
  const isPastryByName =
    /agridulce|pasteler[ií]a|tortas?|cakes?|cupcakes?|dulcer[ií]a|reposter[ií]a/i.test(
      params.n
    );
  const effectiveNiche: PreviewNiche =
    params.nicho === 'gastronomia' && isPastryByName ? 'pasteleria' : params.nicho;
  const meta = NICHE_TEMPLATES[effectiveNiche];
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

  const customReviews = buildNeutralReviews(effectiveNiche, params.n, params.d);

  const isToroBravo = effectiveNiche === 'gastronomia' && /toro\s*bravo/i.test(params.n);
  const isAgridulce = /agridulce/i.test(params.n);
  const isFundacion = effectiveNiche === 'fundacion';
  const isFutbol = effectiveNiche === 'futbol';

  // Use text-free stock/clinical photos in preview mode (zero competitor logos!)
  const previewHeroImage = isAgridulce
    ? '/images/agridulce/torta-corazones.jpg'
    : isToroBravo
      ? TORO_BRAVO_BRAND.heroImage
      : effectiveNiche === 'salud'
        ? '/images/corona-odontologia/atencion.jpg'
        : effectiveNiche === 'automotriz'
          ? '/images/hero-toyota.jpg'
          : base.hero.heroImage;

  const previewAboutImage = isAgridulce
    ? AGRIDULCE_BRAND.chefImage
    : isToroBravo
      ? TORO_BRAVO_BRAND.grillImage
      : effectiveNiche === 'salud'
        ? '/images/corona-odontologia/consultorio.jpg'
        : effectiveNiche === 'automotriz'
          ? '/images/workshop-toyota.jpg'
          : base.about.workshopImage;

  const effectiveAddress = isAgridulce
    ? AGRIDULCE_BRAND.address
    : isToroBravo
      ? TORO_BRAVO_BRAND.address
      : params.d;
  const effectiveHoursBadge = isAgridulce
    ? 'Lun a Sáb · 9:30 a.m. – 7:00 p.m.'
    : isToroBravo
      ? 'Mar–Mié 12pm–7pm · Jue–Sáb hasta 3:00 a.m.'
      : params.h;
  const effectiveHoursDetail = isAgridulce
    ? 'Abierto · Lunes a Sábado de 9:30 a.m. a 7:00 p.m.'
    : isToroBravo
      ? 'Mar–Mié 12:00 p.m.–7:00 p.m. · Jue–Sáb 12:00 p.m.–3:00 a.m.'
      : params.h;

  const dynamicDemo: DemoConfig = {
    ...base,
    slug: isAgridulce
      ? 'agridulce-sabores'
      : isToroBravo
        ? 'toro-bravo-steak-house'
        : isFundacion || isFutbol
          ? slugifyBusinessName(params.n)
          : 'preview',
    theme: isToroBravo
      ? {
          accent: '#D4963C',
          accentHover: '#B87B24',
          bg: '#110B08',
          surface: '#1D140F',
          surfaceDeep: '#090604',
        }
      : base.theme,
    seo: {
      ...base.seo,
      title: `${params.n} | ${
        isAgridulce
          ? 'Pastelería & Tortas Personalizadas en Caracas'
          : isToroBravo
            ? 'Steak House, Parrillas y Eventos en Fuerte Tiuna'
            : isFundacion
              ? 'Fundación, Donaciones y Ayuda Solidaria'
              : isFutbol
                ? 'Fútbol Formativo, Torneos y Academia Juvenil'
                : 'Propuesta Web de Alta Conversión'
      }`,
      description: isFundacion
        ? `${params.n} en ${effectiveAddress}. Campañas verificadas, donaciones seguras y apoyo directo a causas sociales por WhatsApp.`
        : isFutbol
          ? `${params.n} en ${effectiveAddress}. Semilleros, torneos juveniles, fútbol femenino y formación integral. Inscripciones por WhatsApp.`
          : `${params.n} en ${effectiveAddress}. Calificación ${cleanRating}★ (${cleanReviewCount} opiniones en Google).`,
      ogTitle: `${params.n} | ${
        isAgridulce
          ? 'Tortas Personalizadas & Postres'
          : isToroBravo
            ? 'Cortes a la Parrilla & Eventos'
            : isFundacion
              ? 'Dona y Apadrina con Transparencia'
              : isFutbol
                ? 'Formamos talento. Jugamos en equipo.'
                : 'Atención Directa por WhatsApp'
      }`,
      ogDescription: isFundacion
        ? `Causas activas, donaciones en USD o Bs BCV y reportes transparentes · ${effectiveAddress}`
        : isFutbol
          ? `Fútbol formativo, torneos por categoría y fútbol femenino · ${effectiveAddress}`
          : `${cleanRating}★ en Google (${cleanReviewCount} reseñas) · ${effectiveAddress} · ${effectiveHoursBadge}`,
    },
    identity: {
      ...base.identity,
      brandName: params.n,
      shortName,
      shortNameAccentSuffix: suffix,
      category: isAgridulce
        ? 'Pastelería & Tortas Personalizadas'
        : isToroBravo
          ? 'Steakhouse, Grill & Eventos · Est. 2020'
          : isFutbol
            ? 'Academia de Fútbol · Formación Juvenil'
            : base.identity.category,
      slogan: isAgridulce
        ? AGRIDULCE_BRAND.slogan
        : isToroBravo
          ? 'Cortes a la Parrilla, Carne Ahumada & Vista al Ávila'
          : base.identity.slogan,
      monogram,
      address: effectiveAddress,
      shortAddress: isAgridulce
        ? AGRIDULCE_BRAND.shortAddress
        : isToroBravo
          ? TORO_BRAVO_BRAND.shortAddress
          : shortAddress,
      postalAddress: effectiveAddress,
      regionNote: 'Propuesta personalizada lista para activar con dominio propio',
      phoneDisplay: normalizedPhone.display,
      phoneTel: normalizedPhone.tel,
      whatsappNumber: normalizedPhone.whatsapp,
      hoursBadge: effectiveHoursBadge,
      hoursDetail: effectiveHoursDetail,
      hoursNote: isAgridulce
        ? 'Tortas rosadas, temáticas, mousse de parchita y vasos de fresas con crema por encargo.'
        : isToroBravo
          ? 'Terraza de la CAEJERB, Fuerte Tiuna · Eventos XV Años, Bodas, Graduación y Catering.'
          : isFutbol
            ? `Inscripciones y consultas directas al WhatsApp ${normalizedPhone.display}.`
            : `Atención y cotizaciones directas al WhatsApp ${normalizedPhone.display}.`,
      googleRating: cleanRating,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`,
      wazeUrl: `https://waze.com/ul?q=${encodedAddr}&navigate=yes`,
      mapEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(
        effectiveAddress
      )}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
      disclaimer: `${params.n} · Vista previa interactiva personalizada.`,
    },
    nav: {
      ...base.nav,
      quickWhatsAppMessage: isFutbol
        ? `Hola ${params.n} ⚽ Quisiera información sobre los programas, torneos juveniles e inscripciones.`
        : `Hola ${params.n} 👋 Vi su página web y quisiera solicitar información / agendar atención.`,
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
      workshopImageAlt: isFutbol
        ? 'Equipo juvenil de fútbol celebrando un campeonato'
        : `Instalaciones y servicio de ${params.n}`,
      paragraphs: [
        `En ${params.n} nos dedicamos a ofrecer atención cercana, asesoría transparente y soluciones rápidas para quienes nos visitan en ${params.d}.`,
        `Con una valoración de ${cleanRating}★ respaldada por ${cleanReviewCount} opiniones en Google Maps, facilitamos el contacto directo por WhatsApp para que reserves o cotices sin filas ni esperas.`,
      ],
    },
    quote: {
      ...base.quote,
      ...(isFutbol
        ? {
            itemFieldPlaceholder: `Ej: ${shortAddress}`,
            detailsFieldPlaceholder: `Ej: Tiene 11 años, vive en ${shortAddress} y quiere probar en Sub-12...`,
          }
        : {}),
      emergencyBox: {
        ...base.quote.emergencyBox,
        ...(isFutbol
          ? {
              descriptionPrefix: 'Atención por WhatsApp:',
              descriptionHighlight: normalizedPhone.display,
              descriptionSuffix: ' · Respuesta directa del equipo.',
            }
          : {
              descriptionPrefix: 'Horario de atención:',
              descriptionHighlight: params.h,
              descriptionSuffix: `· Contacto directo: ${normalizedPhone.display}.`,
            }),
      },
    },
    testimonials: {
      ...base.testimonials,
      eyebrow: isFutbol
        ? `Voces de la cantera · ${cleanRating}★ (${cleanReviewCount} reseñas)`
        : `Prueba Social · ${cleanRating}★ (${cleanReviewCount} Reseñas)`,
      reviews: customReviews,
    },
    location: {
      ...base.location,
      titlePrefix: 'Encuéntranos en',
      titleAccent: shortAddress,
      titleSuffix: '',
      subtitle: `${params.d} · Horario: ${params.h}. Escríbenos directo por WhatsApp para atención inmediata.`,
      finalCtaEyebrow: isFutbol
        ? `Fútbol formativo · ${shortAddress}`
        : `${params.n} · ${cleanRating}★ en Google`,
      finalCtaWhatsAppMessage: isFutbol
        ? `Hola ${params.n} ⚽ Quiero información sobre semilleros, torneos y próximos pasos.`
        : `Hola ${params.n} 👋 Quiero comunicarme con ustedes desde su página web.`,
    },
    floating: {
      ...base.floating,
      desktopSublabel: isFutbol
        ? `Fútbol formativo · ${shortAddress}`
        : `${cleanRating}★ · WhatsApp Directo`,
      whatsappMessage: isFutbol
        ? `Hola ${params.n} ⚽ Quisiera información sobre la academia y las inscripciones.`
        : `Hola ${params.n} 👋 Quisiera hacer una consulta desde su página web.`,
    },
  };

  return {
    demo: dynamicDemo,
    niche: effectiveNiche,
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
  const cleanSeller = (params.s ?? '').replace(/\D/g, '');
  if (cleanSeller.length >= 10) {
    qs.set('s', cleanSeller);
  }
  return `${origin.replace(/\/+$/, '')}/preview?${qs.toString()}`;
}

export function buildShortPreviewUrl(origin: string, slug: string): string {
  return `${origin.replace(/\/+$/, '')}/preview/${encodeURIComponent(sanitizeSlug(slug))}`;
}

export function saveLocalPreviewCache(slug: string, data: PreviewQueryParams): void {
  if (typeof window === 'undefined') return;
  const cleanSlug = sanitizeSlug(slug);
  try {
    const raw = window.localStorage.getItem(LOCAL_PREVIEW_CACHE_KEY);
    const parsed: Record<string, PreviewRecord> =
      raw && typeof JSON.parse(raw) === 'object' ? (JSON.parse(raw) as Record<string, PreviewRecord>) : {};

    parsed[cleanSlug] = {
      ...normalizePreviewRecord(data),
      slug: cleanSlug,
      updatedAt: new Date().toISOString(),
    };

    const keys = Object.keys(parsed);
    if (keys.length > 200) {
      keys.sort((a, b) => (parsed[b].updatedAt ?? '').localeCompare(parsed[a].updatedAt ?? ''));
      const trimmed: Record<string, PreviewRecord> = {};
      for (const k of keys.slice(0, 200)) {
        trimmed[k] = parsed[k];
      }
      window.localStorage.setItem(LOCAL_PREVIEW_CACHE_KEY, JSON.stringify(trimmed));
      return;
    }

    window.localStorage.setItem(LOCAL_PREVIEW_CACHE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore storage quota errors
  }
}

export function loadLocalPreviewCache(slug: string): PreviewRecord | null {
  if (typeof window === 'undefined') return null;
  const cleanSlug = sanitizeSlug(slug);
  try {
    const raw = window.localStorage.getItem(LOCAL_PREVIEW_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, PreviewRecord>;
    return parsed && typeof parsed === 'object' ? (parsed[cleanSlug] ?? null) : null;
  } catch {
    return null;
  }
}
