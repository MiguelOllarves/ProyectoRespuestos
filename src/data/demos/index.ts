import type { DemoConfig, NicheCategory } from '../../types/demo.ts';
import { afemMeridaDemo } from './afemMerida.ts';
import { agridulceSaboresDemo } from './agridulceSabores.ts';
import { barberiaImperialDemo } from './barberiaImperial.ts';
import { brasaUrbanaDemo } from './brasaUrbana.ts';
import { coronaOdontologiaDemo } from './coronaOdontologia.ts';
import { dulceIlusionDemo } from './dulceIlusion.ts';
import { frioExpressDemo } from './frioExpress.ts';
import { gotasDeEsperanzaDemo } from './gotasDeEsperanza.ts';
import { salonBellezaDemo } from './salonBelleza.ts';
import { sonrisaCaracasDemo } from './sonrisaCaracas.ts';
import { superJunin1212Demo } from './superJunin1212.ts';
import { superShaiDemo } from './superShai.ts';
import { toyorooselveltDemo } from './toyorooselvelt.ts';

export const DEFAULT_DEMO_SLUG = 'toyorooselvelt';

export const DEMOS: DemoConfig[] = [
  gotasDeEsperanzaDemo,
  afemMeridaDemo,
  agridulceSaboresDemo,
  dulceIlusionDemo,
  toyorooselveltDemo,
  superJunin1212Demo,
  superShaiDemo,
  coronaOdontologiaDemo,
  sonrisaCaracasDemo,
  barberiaImperialDemo,
  salonBellezaDemo,
  frioExpressDemo,
  brasaUrbanaDemo,
];

export const NICHE_CATEGORIES: NicheCategory[] = [
  'Fundaciones y ONG',
  'Fútbol y Academias',
  'Repostería y Postres',
  'Automotriz',
  'Salud y Clínicas',
  'Belleza y Barbería',
  'Servicios Técnicos',
  'Gastronomía',
];

export function getDemoBySlug(slug: string): DemoConfig | undefined {
  return DEMOS.find((demo) => demo.slug === slug);
}
