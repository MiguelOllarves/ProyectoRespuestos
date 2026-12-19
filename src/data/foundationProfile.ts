import type { DemoConfig } from '../types/demo.ts';

export type FoundationCauseCategory =
  | 'Todas'
  | 'Salud y Emergencias'
  | 'Alimentación'
  | 'Educación'
  | 'Rescate Animal'
  | 'Adultos Mayores';

export interface FoundationCampaign {
  id: string;
  category: Exclude<FoundationCauseCategory, 'Todas'>;
  title: string;
  organizerLabel: string;
  image: string;
  imageAlt: string;
  raisedUsd: number;
  goalUsd: number;
  donationsCount: number;
  donationsToday: number;
  urgentTag: string;
  summary: string;
}

export interface FoundationDonor {
  id: string;
  name: string;
  amountUsd: number;
  timeAgo: string;
  featured?: boolean;
  note?: string;
}

export interface FoundationImpactTier {
  amountUsd: number;
  label: string;
  impactText: string;
}

export interface FoundationDonationChannel {
  id: string;
  label: string;
  badge: string;
  holder: string;
  accountValue: string;
  extraNote: string;
  externalUrl?: string;
  externalCta?: string;
  accent: 'emerald' | 'blue' | 'amber' | 'sky' | 'violet' | 'slate';
}

export interface FoundationProfileData {
  rif: string;
  foundedLabel: string;
  organizerName: string;
  organizerRole: string;
  instagramHandle: string;
  instagramUrl: string;
  followersLabel: string;
  goFundMeUrl: string;
  payPalUrl: string;
  heroMotto: string;
  campaigns: FoundationCampaign[];
  donors: FoundationDonor[];
  impactTiers: FoundationImpactTier[];
  donationChannels: FoundationDonationChannel[];
  galleryImages: Array<{
    src: string;
    alt: string;
    caption: string;
  }>;
  participationPaths: Array<{
    id: string;
    title: string;
    description: string;
    presetOption: string;
  }>;
}

export const FOUNDATION_CAUSE_CATEGORIES: readonly FoundationCauseCategory[] = [
  'Todas',
  'Salud y Emergencias',
  'Alimentación',
  'Educación',
  'Rescate Animal',
  'Adultos Mayores',
];

export const DEFAULT_FOUNDATION_IMAGES = {
  hero: '/images/fundacion/hero-solidaridad.jpg',
  salud: '/images/fundacion/salud-esperanza.jpg',
  alimentacion: '/images/fundacion/alimentacion-comunidad.jpg',
  rescate: '/images/fundacion/rescate-animal.jpg',
  og: '/og/fundacion.jpg',
} as const;

export const GOTAS_ESPERANZA_PROFILE: FoundationProfileData = {
  rif: 'J-41096074-4',
  foundedLabel: 'ONG Registrada · Venezuela',
  organizerName: 'Gotas de Esperanza Vzla',
  organizerRole: 'Organización No Gubernamental verificada',
  instagramHandle: '@gotasevzla',
  instagramUrl: 'https://www.instagram.com/gotasevzla/',
  followersLabel: '1,3 M seguidores en Instagram',
  goFundMeUrl: 'https://gofund.me/828259d52',
  payPalUrl: 'https://paypal.me/Gotasevzla2020?locale.x=es_XC&country.x=VE',
  heroMotto: 'Que la solidaridad sea más grande que la necesidad que nos convoca',
  galleryImages: [
    {
      src: DEFAULT_FOUNDATION_IMAGES.hero,
      alt: 'Voluntarios entregando kits escolares y cajas de alimentos a familias',
      caption: 'Jornadas solidarias directas en comunidades vulnerables de Venezuela',
    },
    {
      src: DEFAULT_FOUNDATION_IMAGES.salud,
      alt: 'Médico pediatra conversando con un niño y su madre en consulta solidaria',
      caption: 'Apoyo a emergencias médicas, tratamientos y cirugías infantiles',
    },
    {
      src: DEFAULT_FOUNDATION_IMAGES.alimentacion,
      alt: 'Voluntarios empacando alimentos y latas para donación comunitaria',
      caption: 'Comedores comunitarios y entrega de alimentos nutritivos',
    },
    {
      src: DEFAULT_FOUNDATION_IMAGES.rescate,
      alt: 'Voluntaria acariciando y cuidando a un gatito rescatado',
      caption: 'Rescate, vacunación y cuidado veterinario de animalitos en situación de calle',
    },
  ],
  campaigns: [
    {
      id: 'camp-ninos',
      category: 'Salud y Emergencias',
      title: 'Los niños en Venezuela necesitan nuestra ayuda',
      organizerLabel: 'por Gotas de Esperanza para Salud Infantil',
      image: DEFAULT_FOUNDATION_IMAGES.salud,
      imageAlt: 'Niño acompañado por pediatra y su madre en consulta solidaria',
      raisedUsd: 2190,
      goalUsd: 10000,
      donationsCount: 84,
      donationsToday: 3,
      urgentTag: 'Campaña principal · Activa',
      summary:
        'Financiamos emergencias médicas hospitalarias, estudios especializados, medicamentos e intervenciones quirúrgicas urgentes para niños y recién nacidos sin recursos.',
    },
    {
      id: 'camp-comedor',
      category: 'Alimentación',
      title: 'Comedores comunitarios y platos de esperanza',
      organizerLabel: 'por Equipo Voluntario para Alimentación',
      image: DEFAULT_FOUNDATION_IMAGES.alimentacion,
      imageAlt: 'Voluntarios empacando alimentos para familias de la comunidad',
      raisedUsd: 3480,
      goalUsd: 6000,
      donationsCount: 142,
      donationsToday: 5,
      urgentTag: 'Jornada semanal',
      summary:
        'Cada semana preparamos y entregamos cientos de platos de comida caliente y combos de alimentos secos para familias y niños en Guanare y Caracas.',
    },
    {
      id: 'camp-educar',
      category: 'Educación',
      title: 'Educar y prevenir: útiles y morrales escolares',
      organizerLabel: 'por Gotas de Esperanza para Educación',
      image: DEFAULT_FOUNDATION_IMAGES.hero,
      imageAlt: 'Entrega de morrales y útiles escolares a niños sonrientes',
      raisedUsd: 1640,
      goalUsd: 4000,
      donationsCount: 61,
      donationsToday: 2,
      urgentTag: 'Programa Educar',
      summary:
        'Dotamos de uniformes, cuadernos, calzado y morrales escolares a niños y jóvenes para que continúen sus estudios con dignidad.',
    },
    {
      id: 'camp-rescate',
      category: 'Rescate Animal',
      title: 'Rescate, curaciones y jornadas veterinarias',
      organizerLabel: 'por Red Animalista Voluntaria',
      image: DEFAULT_FOUNDATION_IMAGES.rescate,
      imageAlt: 'Voluntaria cuidando a un gatito rescatado en jornada veterinaria',
      raisedUsd: 920,
      goalUsd: 2500,
      donationsCount: 47,
      donationsToday: 1,
      urgentTag: 'Salud animal',
      summary:
        'Atención veterinaria, esterilizaciones, medicamentos y alimentación para perritos y gatitos rescatados en situación de abandono.',
    },
    {
      id: 'camp-abuelos',
      category: 'Adultos Mayores',
      title: 'Acompañamiento, medicinas y nutrición para abuelos',
      organizerLabel: 'por Voluntariado Social para Adultos Mayores',
      image: DEFAULT_FOUNDATION_IMAGES.alimentacion,
      imageAlt: 'Apoyo comunitario y alimentos para personas mayores',
      raisedUsd: 1280,
      goalUsd: 3500,
      donationsCount: 53,
      donationsToday: 2,
      urgentTag: 'Apoyo continuo',
      summary:
        'Entregamos medicamentos para hipertensión, insumos de higiene y alimentación especial a adultos mayores que viven solos o sin sustento.',
    },
  ],
  donors: [
    {
      id: 'dn-1',
      name: 'Oriana Aldrey',
      amountUsd: 100,
      timeAgo: 'hace 2 días',
      featured: true,
      note: 'Dios los bendiga por tanta labor con los niños.',
    },
    {
      id: 'dn-2',
      name: 'Anónimo',
      amountUsd: 54,
      timeAgo: 'hace 4 días',
      featured: true,
    },
    {
      id: 'dn-3',
      name: 'Gloria Campos',
      amountUsd: 25,
      timeAgo: 'hace 6 días',
    },
    {
      id: 'dn-4',
      name: 'Anónimo',
      amountUsd: 23,
      timeAgo: 'hace 21 h',
    },
    {
      id: 'dn-5',
      name: 'Luis Torres',
      amountUsd: 20,
      timeAgo: 'hace 1 día',
    },
    {
      id: 'dn-6',
      name: 'María Fernanda R.',
      amountUsd: 35,
      timeAgo: 'hace 3 días',
      featured: true,
      note: 'Un granito de arena para el comedor comunitario.',
    },
  ],
  impactTiers: [
    { amountUsd: 5, label: '$5', impactText: 'Cubre insumos básicos o 2 platos nutritivos.' },
    { amountUsd: 10, label: '$10', impactText: 'Aporta medicamentos esenciales o alimento animal.' },
    { amountUsd: 25, label: '$25', impactText: 'Equipa un kit escolar o apoya estudios médicos.' },
    { amountUsd: 50, label: '$50', impactText: 'Alimenta a una familia completa durante la semana.' },
    { amountUsd: 100, label: '$100', impactText: 'Impulsa cirugías, tratamientos o grandes jornadas.' },
  ],
  donationChannels: [
    {
      id: 'pago-movil',
      label: 'Pago Móvil / Cuenta Bancaria',
      badge: 'Venezuela · Bs BCV',
      holder: 'Fundación Gotas de Esperanza (RIF J-41096074-4)',
      accountValue: 'Banco de Venezuela · J-41096074-4 · 0412-0000000',
      extraNote: 'Puedes consultar el equivalente exacto en Bs (tasa BCV) arriba.',
      accent: 'emerald',
    },
    {
      id: 'zelle',
      label: 'Zelle (USD)',
      badge: 'Transferencia directa USA',
      holder: 'Fundación Verificada — Solicitar correo oficial',
      accountValue: 'donaciones@gotasdeesperanza.org',
      extraNote: 'Confirma el titular por WhatsApp antes de enviar tu aporte.',
      accent: 'violet',
    },
    {
      id: 'binance',
      label: 'Binance Pay (USDT)',
      badge: 'Cripto · Sin comisión',
      holder: 'Gotas de Esperanza Oficial',
      accountValue: 'Binance Pay ID: 248-190-554',
      extraNote: 'Aceptamos aportes en USDT desde cualquier parte del mundo.',
      accent: 'amber',
    },
    {
      id: 'paypal',
      label: 'PayPal Internacional',
      badge: 'Tarjeta / Saldo USD',
      holder: 'Gotasevzla2020',
      accountValue: 'paypal.me/Gotasevzla2020',
      extraNote: 'Aporte rápido con tarjeta de crédito, débito o saldo PayPal.',
      externalUrl: 'https://paypal.me/Gotasevzla2020?locale.x=es_XC&country.x=VE',
      externalCta: 'Abrir PayPal',
      accent: 'sky',
    },
    {
      id: 'gofundme',
      label: 'Campaña GoFundMe',
      badge: 'Donación protegida',
      holder: 'Los niños en Venezuela necesitan nuestra ayuda',
      accountValue: 'gofund.me/828259d52',
      extraNote: 'Ideal para donantes en EE. UU., Europa y Latinoamérica con tarjeta.',
      externalUrl: 'https://gofund.me/828259d52',
      externalCta: 'Donar en GoFundMe',
      accent: 'emerald',
    },
    {
      id: 'especie',
      label: 'Donación en Especie',
      badge: 'Alimentos / Medicinas',
      holder: 'Centros de acopio Guanare y Caracas',
      accountValue: 'Medicinas · Pañales · Alimentos · Útiles · Ropa',
      extraNote: 'Coordinamos recolección y entrega documentada por WhatsApp.',
      accent: 'slate',
    },
  ],
  participationPaths: [
    {
      id: 'apadrina',
      title: 'Apadrina una vida',
      description: 'Acompaña mensualmente la nutrición, salud o educación de un niño o abuelo.',
      presetOption: 'Apadrinamiento mensual',
    },
    {
      id: 'voluntariado',
      title: 'Únete como voluntario',
      description: 'Participa en entregas de comida, jornadas médicas o rescate animal en campo.',
      presetOption: 'Voluntariado en jornadas',
    },
    {
      id: 'aliado',
      title: 'Empresa o aliado RSE',
      description: 'Suma tu empresa con donaciones en especie, logística o patrocinio de casos.',
      presetOption: 'Alianza empresarial / RSE',
    },
    {
      id: 'caso',
      title: 'Postular un caso de ayuda',
      description: '¿Conoces una emergencia médica o familia vulnerable? Envía los datos para revisión.',
      presetOption: 'Postular un caso de ayuda',
    },
  ],
};

export function getFoundationProfile(demo: DemoConfig, isPreview = false): FoundationProfileData {
  const isGotas =
    !isPreview && demo.slug === 'gotas-de-esperanza'
      ? true
      : /gotas\s*de\s*esperanza/i.test(demo.identity.brandName);

  if (isGotas) {
    return GOTAS_ESPERANZA_PROFILE;
  }

  return {
    ...GOTAS_ESPERANZA_PROFILE,
    rif: 'RIF Verificable · J-XXXXXXXX-X',
    foundedLabel: 'Fundación / ONG · Impacto Social',
    organizerName: demo.identity.brandName,
    organizerRole: 'Organización sin fines de lucro',
    instagramHandle: `@${demo.slug.replace(/[^a-z0-9]/g, '') || 'fundacion'}`,
    instagramUrl: `https://www.instagram.com/`,
    followersLabel: 'Comunidad solidaria activa',
    goFundMeUrl: '#donar',
    payPalUrl: '#donar',
    campaigns: GOTAS_ESPERANZA_PROFILE.campaigns.map((camp, idx) =>
      idx === 0
        ? {
            ...camp,
            organizerLabel: `por ${demo.identity.brandName}`,
          }
        : {
            ...camp,
            organizerLabel: `por ${demo.identity.brandName} · ${camp.category}`,
          }
    ),
    donationChannels: GOTAS_ESPERANZA_PROFILE.donationChannels.map((ch) => ({
      ...ch,
      holder: demo.identity.brandName,
      accountValue:
        ch.id === 'pago-movil'
          ? `Solicitar datos oficiales · ${demo.identity.phoneDisplay}`
          : ch.id === 'zelle'
            ? 'Solicitar correo oficial de Zelle'
            : ch.id === 'binance'
              ? 'Solicitar Binance Pay ID oficial'
              : ch.id === 'gofundme'
                ? 'Enlace GoFundMe oficial de la fundación'
                : ch.id === 'paypal'
                  ? 'Enlace PayPal oficial de la fundación'
                  : ch.accountValue,
      externalUrl: undefined,
    })),
  };
}
