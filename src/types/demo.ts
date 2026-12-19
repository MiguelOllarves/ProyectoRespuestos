export type NicheCategory =
  | 'Fundaciones y ONG'
  | 'Fútbol y Academias'
  | 'Automotriz'
  | 'Salud y Clínicas'
  | 'Belleza y Barbería'
  | 'Servicios Técnicos'
  | 'Gastronomía'
  | 'Repostería y Postres';

export type ServiceIconName =
  | 'shield'
  | 'wrench'
  | 'compass'
  | 'clock'
  | 'sparkles'
  | 'heart'
  | 'zap'
  | 'award'
  | 'flame'
  | 'scissors'
  | 'snowflake'
  | 'utensils';

export interface DemoTheme {
  accent: string;
  accentHover: string;
  bg: string;
  surface: string;
  surfaceDeep: string;
}

export interface DemoServiceCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
  ctaText: string;
  servicePreset: string;
  iconName: ServiceIconName;
  image?: string;
  imageAlt?: string;
}

export interface DemoGalleryItem {
  id: string;
  image: string;
  alt: string;
  tag: string;
  title: string;
  caption: string;
  servicePreset?: string;
}

export interface DemoCategoryItem {
  title: string;
  items: string;
}

export interface DemoAboutStat {
  value: string;
  numericTarget: number | null;
  prefix: string;
  suffix: string;
  label: string;
  sublabel: string;
}

export interface DemoServiceOption {
  value: string;
  title: string;
  subtitle: string;
}

export interface DemoTestimonial {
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

export interface DemoConfig {
  slug: string;
  niche: NicheCategory;
  nicheTagline: string;
  theme: DemoTheme;
  seo: {
    title: string;
    description: string;
    keywords: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    schemaType: string;
    openingHoursSchema: string;
  };
  identity: {
    brandName: string;
    shortName: string;
    shortNameAccentSuffix?: string;
    category: string;
    slogan: string;
    monogram: string;
    yearsExperience: number;
    address: string;
    shortAddress: string;
    postalAddress: string;
    regionNote: string;
    phoneDisplay: string;
    phoneTel: string;
    whatsappNumber: string;
    hoursBadge: string;
    hoursDetail: string;
    hoursNote: string;
    googleRating: string;
    googleMapsUrl: string;
    wazeUrl: string;
    mapEmbedUrl: string;
    disclaimer: string;
  };
  nav: {
    servicesLabel: string;
    aboutLabel: string;
    ctaLabel: string;
    quickWhatsAppMessage: string;
  };
  hero: {
    badgeExtra: string;
    headlinePrefix: string;
    headlineAccent: string;
    subtitleBeforeBrand: string;
    subtitleAfterBrand: string;
    subtitleLocation: string;
    primaryCtaLabel: string;
    primaryCtaWhatsAppMessage: string;
    secondaryCtaLabel: string;
    secondaryCtaPresetService: string;
    microProof: string;
    quickValuePills: [string, string, string];
    heroImage?: string;
    heroImageAlt: string;
    specCard: {
      eyebrow: string;
      statusLabel: string;
      hoursLabel: string;
      hoursValue: string;
      ratingHighlight: string;
      ctaLabel: string;
      ctaPresetService: string;
    };
    quickChips: {
      eyebrow: string;
      prompt: string;
      prefix?: string;
      items: string[];
    };
  };
  services: {
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    cards: DemoServiceCard[];
    matrix: {
      badge: string;
      title: string;
      subtitle: string;
      whatsappCtaLabel: string;
      whatsappMessage: string;
      defaultServicePreset: string;
      detailPrefix: string;
      categories: DemoCategoryItem[];
    };
  };
  about: {
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    titleSuffix: string;
    badgeTitle: string;
    badgeSubtitle: string;
    workshopImage?: string;
    workshopImageAlt: string;
    ownerQuote: string;
    paragraphs: [string, string];
    bulletPoints: string[];
    stats: DemoAboutStat[];
  };
  quote: {
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    steps: { step: string; title: string; desc: string }[];
    emergencyBox: {
      badge: string;
      title: string;
      descriptionPrefix: string;
      descriptionHighlight: string;
      descriptionSuffix: string;
      trustNote: string;
    };
    formTitle: string;
    itemFieldLabel: string;
    itemFieldPlaceholder: string;
    serviceFieldLabel: string;
    serviceOptions: DemoServiceOption[];
    defaultServiceOption: string;
    detailsFieldLabel: string;
    detailsFieldPlaceholder: string;
    submitLabel: string;
    itemMessageLabel: string;
    detailsMessageLabel: string;
    validationError: string;
  };
  testimonials: {
    eyebrow: string;
    title: string;
    subtitleLead: string;
    highlightOne: string;
    highlightTwo: string;
    subtitleEnd: string;
    keywords: string[];
    reviews: DemoTestimonial[];
  };
  location: {
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    titleSuffix: string;
    subtitle: string;
    finalCtaEyebrow: string;
    finalCtaHeadline: string;
    finalCtaSubtitle: string;
    finalCtaButtonLabel: string;
    finalCtaWhatsAppMessage: string;
  };
  floating: {
    desktopSublabel: string;
    desktopLabel: string;
    mobileWhatsAppLabel: string;
    whatsappMessage: string;
  };
  gallery?: {
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    items: DemoGalleryItem[];
  };
}

export function buildDemoWhatsAppUrl(whatsappNumber: string, message: string): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
