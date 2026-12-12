import type { DemoConfig, NicheCategory } from '../../types/demo.ts';
import { barberiaImperialDemo } from './barberiaImperial.ts';
import { brasaUrbanaDemo } from './brasaUrbana.ts';
import { frioExpressDemo } from './frioExpress.ts';
import { sonrisaCaracasDemo } from './sonrisaCaracas.ts';
import { toyorooselveltDemo } from './toyorooselvelt.ts';

export const DEFAULT_DEMO_SLUG = 'toyorooselvelt';

export const DEMOS: DemoConfig[] = [
  toyorooselveltDemo,
  sonrisaCaracasDemo,
  barberiaImperialDemo,
  frioExpressDemo,
  brasaUrbanaDemo,
];

export const NICHE_CATEGORIES: NicheCategory[] = [
  'Automotriz',
  'Salud y Clínicas',
  'Belleza y Barbería',
  'Servicios Técnicos',
  'Gastronomía',
];

export function getDemoBySlug(slug: string): DemoConfig | undefined {
  return DEMOS.find((demo) => demo.slug === slug);
}
