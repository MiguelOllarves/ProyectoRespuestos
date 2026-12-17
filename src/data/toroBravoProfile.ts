import type { DemoConfig } from '../types/demo.ts';

export type GastroDishCategory = 'combos' | 'burgers' | 'parrillas' | 'pepitos' | 'bebidas';

export interface GastroDish {
  id: string;
  name: string;
  category: GastroDishCategory;
  badge: string;
  priceUsd: number;
  description: string;
  includes: string;
  image: string;
  imageAlt: string;
}

export const GENERAL_GASTRO_DISHES: GastroDish[] = [
  {
    id: 'combo-clasico-5',
    name: 'Combo Burger Clásica + Papas + Refresco',
    category: 'combos',
    badge: '🔥 Combo $5',
    priceUsd: 5,
    description:
      'Carne smash sellada al carbón, queso cheddar fundido, vegetales frescos, pan brioche tostado, papas fritas crujientes y refresco frío.',
    includes: 'Burger + Papas + Bebida',
    image: '/images/gastronomia/combo-burger.jpg',
    imageAlt: 'Combo Burger Clásica de $5 con papas fritas y refresco',
  },
  {
    id: 'combo-doble-smash',
    name: 'Combo Doble Smash Cheddar & Bacon',
    category: 'burgers',
    badge: 'Top Ventas',
    priceUsd: 7.5,
    description:
      'Doble carne angus a la brasa (220g), doble cheddar, tocineta ahumada crocante, cebolla caramelizada y papas bañadas en cheddar.',
    includes: 'Doble Burger + Papas Cheddar',
    image: '/images/gastronomia/smash-doble.jpg',
    imageAlt: 'Combo Doble Smash Burger con tocineta y papas cheddar',
  },
  {
    id: 'parrilla-mixta-2',
    name: 'Parrilla Mixta Urbana (2 Personas)',
    category: 'parrillas',
    badge: 'Al Carbón',
    priceUsd: 15,
    description:
      'Punta trasera al carbón, pechuga a la brasa, chorizo ahumado, yuca dorada o papas y nuestra salsa guasacaca artesanal.',
    includes: 'Carne + Pollo + Chorizo + Yuca',
    image: '/images/gastronomia/parrilla-mixta.jpg',
    imageAlt: 'Parrilla Mixta Urbana para dos personas con guasacaca',
  },
  {
    id: 'parrilla-familiar-4',
    name: 'Parrilla Familiar del Chef (4 Personas)',
    category: 'parrillas',
    badge: 'Para Compartir',
    priceUsd: 26,
    description:
      'Tabla completa con cortes premium a la brasa, pollo, chorizos, morcilla, yuca frita, hallaquitas y doble porción de guasacaca.',
    includes: '4 Platos + Contornos + Salsas',
    image: '/images/gastronomia/parrilla-mixta.jpg',
    imageAlt: 'Parrilla Familiar al carbón para cuatro personas',
  },
  {
    id: 'pepito-gratinado-xl',
    name: 'Pepito Gratinado XL Mixto',
    category: 'pepitos',
    badge: 'XL Gratinado',
    priceUsd: 8.5,
    description:
      'Canilla crocante de 32 cm repleta de lomito picado, pollo a la brasa, queso fundido gratinado, papitas crujientes y salsa de ajo.',
    includes: '32 cm · Carne + Pollo + Gratinado',
    image: '/images/gastronomia/pepito-xl.jpg',
    imageAlt: 'Pepito Gratinado XL Mixto con queso derretido y salsa de ajo',
  },
  {
    id: 'alitas-bbq-combo',
    name: 'Alitas BBQ Ahumadas (8 pzas) + Papas',
    category: 'pepitos',
    badge: 'Ahumadas',
    priceUsd: 7,
    description:
      'Ocho alitas jugosas glaseadas en salsa BBQ artesanal de la casa con semillas de sésamo, dip de ajo y ración de papas.',
    includes: '8 Alitas + Dip + Papas',
    image: '/images/gastronomia/alitas-tequenos.jpg',
    imageAlt: 'Alitas BBQ ahumadas con dips artesanales',
  },
  {
    id: 'tequenos-artesanales',
    name: 'Tequeños Artesanales (8 pzas) + Salsa',
    category: 'combos',
    badge: 'Entrada Express',
    priceUsd: 4.5,
    description:
      'Masa dorada y crujiente rellena con generoso queso llanero semi-duro, acompañados de tártara o salsa de ajo cremosa.',
    includes: '8 Tequeños + Salsa de la casa',
    image: '/images/gastronomia/alitas-tequenos.jpg',
    imageAlt: 'Tequeños venezolanos dorados y crujientes con salsa',
  },
  {
    id: 'papelon-refresco',
    name: 'Papelón con Limón 1L o Refresco 1.5L',
    category: 'bebidas',
    badge: 'Bien Frío',
    priceUsd: 2.5,
    description:
      'Jarra térmica o botella bien fría de papelón artesanal con limón natural exprimido al momento o refresco familiar.',
    includes: '1 Litro / 1.5 Litros',
    image: '/images/gastronomia/papelon-bebidas.jpg',
    imageAlt: 'Papelón con limón bien frío con ruedas de limón fresco',
  },
];

export const TORO_BRAVO_BRAND = {
  logoImage: '/images/toro-bravo/logo.jpg',
  heroImage: '/images/toro-bravo/hero-terrace.jpg',
  grillImage: '/images/toro-bravo/cortes-parrilla.jpg',
  eventsImage: '/images/toro-bravo/eventos-bodas.jpg',
  terraceEventsImage: '/images/toro-bravo/salon-eventos.jpg',
  instagramHandle: '@torobravorest',
  instagramUrl: 'https://www.instagram.com/torobravorest/',
  followersLabel: '4.000+ seguidores',
  walinkUrl: 'https://walink.co/23cb9d',
  established: 'EST. 2020',
  address: 'Av. Las Escuelas, Terraza de la CAEJERB, Fuerte Tiuna, Caracas, Distrito Capital',
  shortAddress: 'Terraza CAEJERB · Fuerte Tiuna (Vista al Ávila)',
  scheduleLines: [
    'Martes y Miércoles: 12:00 p.m. a 7:00 p.m.',
    'Jueves, Viernes y Sábado: 12:00 p.m. a 8:00 p.m. / hasta las 3:00 a.m.',
  ],
  accentGold: '#D4963C',
  accentRed: '#DC2626',
} as const;

export const TORO_BRAVO_DISHES: GastroDish[] = [
  {
    id: 'toro-combo-5',
    name: 'Combo Burger Toro al Carbón + Papas + Refresco',
    category: 'combos',
    badge: '🔥 Combo $5',
    priceUsd: 5,
    description:
      'Hamburguesa artesanal a la parrilla con carne seleccionada, queso cheddar fundido, papas crujientes y refresco bien frío.',
    includes: 'Burger + Papas + Bebida',
    image: '/images/gastronomia/combo-burger.jpg',
    imageAlt: 'Combo Burger Toro Bravo al Carbón de $5 con papas y bebida',
  },
  {
    id: 'toro-tomahawk-steak',
    name: 'Tomahawk Steak a la Parrilla (Corte Premium)',
    category: 'parrillas',
    badge: 'Estrella de la Casa',
    priceUsd: 28,
    description:
      'Corte importado sellado a fuego vivo sobre brasas con sellado de diamante, mantequilla aromática, chimichurri y contornos.',
    includes: 'Corte Premium + Guarnición',
    image: '/images/toro-bravo/cortes-parrilla.jpg',
    imageAlt: 'Tomahawk Steak a la parrilla de Toro Bravo Steak House',
  },
  {
    id: 'toro-carne-ahumada',
    name: 'Carne Ahumada a la Leña + Contornos',
    category: 'parrillas',
    badge: 'Ahumado Lento',
    priceUsd: 16,
    description:
      'Trozos tiernos de res ahumados lentamente con maderas nobles, bañados en sus jugos y servidos con papas o yuca dorada.',
    includes: '350g Ahumado + Yuca / Papas',
    image: '/images/gastronomia/parrilla-mixta.jpg',
    imageAlt: 'Carne ahumada a la leña de Toro Bravo Steak House',
  },
  {
    id: 'toro-parrillada-2',
    name: 'Parrillada Toro Bravo Mixta (2 Personas)',
    category: 'parrillas',
    badge: 'Al Carbón',
    priceUsd: 22,
    description:
      'Punta trasera a la brasa, pechuga marinada, chorizo parrillero, hallaquita, yuca frita y guasacaca de la terraza.',
    includes: 'Carne + Pollo + Chorizo + Yuca',
    image: '/images/gastronomia/parrilla-mixta.jpg',
    imageAlt: 'Parrillada Toro Bravo Mixta para compartir entre dos',
  },
  {
    id: 'toro-doble-smash',
    name: 'Doble Smash Steakhouse Cheddar & Bacon',
    category: 'burgers',
    badge: 'Top Ventas',
    priceUsd: 8,
    description:
      'Doble carne smash a la brasa con queso cheddar derretido, tocineta ahumada, pan brioche sellado y papas trufadas o cheddar.',
    includes: 'Doble Carne + Papas Cheddar',
    image: '/images/gastronomia/smash-doble.jpg',
    imageAlt: 'Doble Smash Steakhouse con tocineta y queso cheddar',
  },
  {
    id: 'toro-pepito-xl',
    name: 'Pepito Gratinado XL de Lomito & Pollo',
    category: 'pepitos',
    badge: 'XL Gratinado',
    priceUsd: 9,
    description:
      'Pan canilla gigante de 32 cm relleno de lomito picado a la plancha, pollo, queso mozzarella gratinado y lluvia de papitas.',
    includes: '32 cm · Lomito + Pollo + Queso',
    image: '/images/gastronomia/pepito-xl.jpg',
    imageAlt: 'Pepito Gratinado XL de Toro Bravo',
  },
  {
    id: 'toro-alitas-tequenos',
    name: 'Alitas BBQ Ahumadas & Tequeños Gourmet',
    category: 'pepitos',
    badge: 'Para Picar',
    priceUsd: 7.5,
    description:
      'Alitas ahumadas con glaseado BBQ o tequeños artesanales dorados al instante con dips de la casa para compartir en terraza.',
    includes: 'Ración + Salsas Artesanales',
    image: '/images/gastronomia/alitas-tequenos.jpg',
    imageAlt: 'Alitas BBQ ahumadas y tequeños para compartir en terraza',
  },
  {
    id: 'toro-barra-cocteles',
    name: 'Cócteles de Barra, Tinto de Verano o Papelón',
    category: 'bebidas',
    badge: 'Barra & Terraza',
    priceUsd: 4,
    description:
      'Copa de tinto de verano, cócteles clásicos preparados por nuestro bartender o jarra bien fría de papelón con limón.',
    includes: 'Barra Toro Bravo · Bien Frío',
    image: '/images/gastronomia/papelon-bebidas.jpg',
    imageAlt: 'Bebidas frías y cócteles de la barra Toro Bravo',
  },
];

export const TORO_BRAVO_EVENT_FEATURES: readonly string[] = [
  'Salón principal con terraza y Vista al Ávila',
  'Salón VIP + Restaurant Privado + Barra completa',
  'Festejo completo y Decoración temática',
  'DJ Profesional y sonido ambiental',
  'Pasapalos tipo gourmet y Catering',
  'Bartender + Mesoneros + Chef en vivo',
  'Cócteles, Tinto de Verano y Refrescos',
];

export const TORO_BRAVO_EVENT_TYPES: readonly string[] = [
  'Bodas',
  'XV Años',
  'Graduaciones',
  'Cenas Corporativas',
  'Catering & Parrilladas',
];

export function isToroBravoDemo(demo: Pick<DemoConfig, 'slug' | 'identity'>): boolean {
  return demo.slug === 'toro-bravo-steak-house' || /toro\s*bravo/i.test(demo.identity.brandName);
}
