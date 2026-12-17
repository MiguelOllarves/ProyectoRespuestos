import type { DemoConfig } from '../types/demo.ts';

export type PastryCategory = 'tortas' | 'vasos' | 'mousse' | 'especiales';

export interface PastryCatalogItem {
  id: string;
  name: string;
  category: PastryCategory;
  badge: string;
  priceUsd: number;
  serves: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface CustomCakeSizeOption {
  id: string;
  label: string;
  portions: string;
  priceUsd: number;
  badge?: string;
}

export const AGRIDULCE_BRAND = {
  logoImage: '/images/agridulce/logo.jpg',
  chefImage: '/images/agridulce/chef-selgris.jpg',
  chefName: 'Selgris Torres',
  chefTitle: 'Chef Pastelera Internacional',
  instagramHandle: '@agridulce_sabores',
  instagramUrl: 'https://www.instagram.com/agridulce_sabores/',
  postsAndFollowers: '623 publicaciones · 1.000+ seguidores',
  whatsappMessageUrl: 'https://wa.me/message/M74NBB2S6QBEL1',
  address: 'Res. Real Jardines del Valle, Av. Intercomunal del Valle con calle El Palmar, Caracas',
  shortAddress: 'Jardines del Valle, Caracas',
  slogan: 'Chocolates, Limones & Muchos Sabores · Creamos momentos',
} as const;

export const PASTRY_CATALOG_ITEMS: PastryCatalogItem[] = [
  {
    id: 'torta-corazones',
    name: 'Torta Rosada con Cerezas & Corazones',
    category: 'tortas',
    badge: '💖 Favorita',
    priceUsd: 25,
    serves: '15–20 porciones',
    description:
      'Bizcocho esponjoso cubierto en suave crema rosada con rosetas, cerezas frescas y corazoncitos dulces. Ideal para cumpleaños y aniversarios.',
    image: '/images/agridulce/torta-corazones.jpg',
    imageAlt: 'Torta rosada decorada con cerezas y corazones dulces',
  },
  {
    id: 'torta-arcoiris',
    name: 'Torta Personalizada Temática / Infantil',
    category: 'tortas',
    badge: '✨ Personalizada',
    priceUsd: 28,
    serves: '15–20 porciones',
    description:
      'Diseñada a tu gusto en rosado, lila, blanco o tus colores favoritos con topper temático y relleno artesanal a elección.',
    image: '/images/agridulce/torta-arcoiris.jpg',
    imageAlt: 'Torta personalizada pastel con crema rosada y topper feliz cumpleaños',
  },
  {
    id: 'torta-fresas',
    name: 'Torta Fresas con Crema & Melocotón',
    category: 'tortas',
    badge: '🍓 Fruta Fresca',
    priceUsd: 24,
    serves: '15–20 porciones',
    description:
      'Delicada cobertura blanca tipo chantilly coronada con fresas frescas y flor de melocotón en almíbar. Suave, ligera y fresca.',
    image: '/images/agridulce/torta-fresas.jpg',
    imageAlt: 'Torta blanca con crema batida, fresas frescas y melocotón',
  },
  {
    id: 'torta-blanca-dorada',
    name: 'Torta Elegante Blanca & Dorada',
    category: 'tortas',
    badge: '👑 Aniversario / Boda',
    priceUsd: 30,
    serves: '20 porciones',
    description:
      'Acabado liso blanco perlado con detalles en dorado y topper acrílico elegante para bodas íntimas, bautizos o fechas especiales.',
    image: '/images/agridulce/torta-blanca-dorada.jpg',
    imageAlt: 'Torta elegante blanca con topper dorado',
  },
  {
    id: 'torta-dos-pisos',
    name: 'Torta de 2 Pisos Pastel con Margaritas',
    category: 'tortas',
    badge: '🎂 2 Pisos',
    priceUsd: 48,
    serves: '35–40 porciones',
    description:
      'Torta alta de dos pisos en tonos rosado pastel y crema suave con flores y topper personalizado para celebraciones grandes.',
    image: '/images/agridulce/torta-dos-pisos.jpg',
    imageAlt: 'Torta de dos pisos rosada y crema con margaritas',
  },
  {
    id: 'mousse-parchita',
    name: 'Mousse de Parchita Artesanal',
    category: 'mousse',
    badge: '💛 Agridulce',
    priceUsd: 18,
    serves: '10–12 porciones',
    description:
      'Nuestro clásico balance perfecto entre dulce y ácido con pulpa natural de parchita fresca, crema fría y decoración de chocolate.',
    image: '/images/agridulce/mousse-parchita.jpg',
    imageAlt: 'Mousse de parchita con brillo natural y fresa fresca',
  },
  {
    id: 'vasos-postres',
    name: 'Vasos de Fresas con Crema / Oreo / Choco',
    category: 'vasos',
    badge: '🍓 Postre Frío',
    priceUsd: 3.5,
    serves: 'Vaso individual',
    description:
      'Capas irresistibles de bizcocho húmedo, crema chantilly fresca, trozos de fresa natural o chocolate, listos para disfrutar bien fríos.',
    image: '/images/agridulce/vasos-postres.jpg',
    imageAlt: 'Vasos individuales de fresas con crema chantilly',
  },
  {
    id: 'pan-artesanal',
    name: 'Pan de Jamón & Trenzado Artesanal',
    category: 'especiales',
    badge: '🥐 Recién Horneado',
    priceUsd: 14,
    serves: 'Familiar',
    description:
      'Masa suave horneada al momento con relleno generoso, aceitunas y pasas o trenzado dulce para compartir en familia.',
    image: '/images/agridulce/pan-artesanal.jpg',
    imageAlt: 'Panes artesanales trenzados y dorados recién horneados',
  },
];

export const PASTRY_CAKE_SIZES: CustomCakeSizeOption[] = [
  { id: 'mini', label: 'Mini Cake', portions: '6–8 porciones', priceUsd: 14 },
  {
    id: 'clasica',
    label: 'Torta Clásica',
    portions: '15–20 porciones',
    priceUsd: 25,
    badge: '★ Más Pedida',
  },
  { id: 'celebracion', label: 'Celebración XL', portions: '25–30 porciones', priceUsd: 38 },
  { id: 'vip-2-pisos', label: 'Torta 2 Pisos VIP', portions: '40–45 porciones', priceUsd: 58 },
];

export const PASTRY_SPONGES: readonly string[] = [
  'Vainilla Esponjosa',
  'Cacao Venezolano',
  'Red Velvet ❤️',
  'Marmoleado Clásico',
  'Limón / Parchita',
];

export const PASTRY_FILLINGS: readonly string[] = [
  'Fresas con Crema 🍓',
  'Arequipe Dorado',
  'Ganache de Chocolate',
  'Buttercream de Fresa',
  'Mousse de Parchita',
];

export function isAgridulceDemo(demo: Pick<DemoConfig, 'slug' | 'identity'>): boolean {
  return demo.slug === 'agridulce-sabores' || /agridulce/i.test(demo.identity.brandName);
}
