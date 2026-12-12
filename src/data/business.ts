export const BUSINESS = {
  brandName: 'AUTO REPUESTOS TOYOTA - TOYOROOSELVELT, C.A.',
  shortName: 'TOYOROOSELVELT, C.A.',
  category: 'AUTO REPUESTOS TOYOTA',
  slogan: 'Tu mejor Alianza',
  yearsExperience: 20,
  address: 'Av. Roosevelt, Caracas 1040, Distrito Capital / Miranda, Venezuela',
  shortAddress: 'Av. Roosevelt, Caracas',
  postalAddress: 'Av. Roosevelt, Caracas 1040, Distrito Capital',
  phoneDisplay: '0412-2171534',
  phoneTel: '+584122171534',
  whatsappNumber: '584122171534',
  hoursBadge: 'Abierto hasta las 4:00 a.m.',
  hoursDetail: 'Abierto · Cierra a las 4:00 a.m.',
  googleRating: '5.0',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Auto+Repuestos+Toyota+Toyorooselvelt+Av+Roosevelt+Caracas+1040+Venezuela',
  wazeUrl:
    'https://waze.com/ul?q=Av.%20Roosevelt%2C%20Caracas%201040%2C%20Distrito%20Capital%2C%20Venezuela&navigate=yes',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Av.%20Roosevelt%2C%20Caracas%201040%2C%20Distrito%20Capital%2C%20Venezuela&t=&z=16&ie=UTF8&iwloc=&output=embed',
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const NAV_LINKS = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Repuestos y Taller', href: '#servicios' },
  { label: 'Nosotros (20 Años)', href: '#nosotros' },
  { label: 'Opiniones', href: '#opiniones' },
  { label: 'Ubicación', href: '#ubicacion' },
] as const;

export const TOYOTA_MODELS = [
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
] as const;

export interface ServiceItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
  ctaText: string;
  servicePreset: ServiceOption;
  iconName: 'shield' | 'wrench' | 'compass' | 'clock';
}

export type ServiceOption =
  | 'Solo Repuesto'
  | 'Repuesto + Instalación en Taller'
  | 'Revisión Mecánica';

export const SERVICES: ServiceItem[] = [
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
    highlights: ['Precios justos y transparentes', 'Abierto hasta las 4:00 a.m.', 'Respuesta rápida por WhatsApp'],
    ctaText: 'Cotizar emergencia hoy',
    servicePreset: 'Solo Repuesto',
    iconName: 'clock',
  },
];

export const PARTS_CATEGORIES = [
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
] as const;

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  isLocalGuide?: boolean;
  rating: number;
  text: string;
  tags: string[];
  featured?: boolean;
  ownerReply?: string;
}

export const TESTIMONIALS: Testimonial[] = [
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
    ownerReply: 'Tendrá siempre las puertas abiertas; recuerde que aquí tiene su alianza de confianza.',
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
];

export const ABOUT_STATS = [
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
] as const;
