import type { NicheCategory } from '../types/demo.ts';

export type BrandEmblemKind =
  | 'football'
  | 'foundation'
  | 'chef'
  | 'automotive'
  | 'dental'
  | 'barber'
  | 'beauty'
  | 'technical'
  | 'bakery'
  | 'pastry'
  | 'monogram';

const FOUNDATION_CATEGORY_REGEX =
  /fundaci[oó]n|\bong\b|esperanza|solidari|caridad|beneficencia|asociaci[oó]n\s+civil|rescate\s+animal|humanitar/i;
const FOOTBALL_CATEGORY_REGEX =
  /f[uú]tbol|cantera|semilleros?|club\s+deportivo|escuela\s+deportiva|academia\s+deportiva|formaci[oó]n\s+juvenil|torneos?\s+juveniles/i;

const BEAUTY_CATEGORY_REGEX =
  /sal[oó]n|belleza|est[eé]tica|u[ñn]as|nail|spa|peluquer|manicur|cejas|pesta[ñn]as/i;
const CHEF_CATEGORY_REGEX =
  /gastronom|restaur|comida|parrill|grill|bistr[oó]|asador|cafe|caf[eé]|pizzer|hamburgues|sushi|cocina/i;
const PASTRY_CAKE_REGEX =
  /agridulce|pasteler[ií]a|tortas?|cakes?|cupcakes?|dulcer[ií]a/i;
const BAKERY_COOKIE_REGEX = /reposter|postre|gallet|cookie|pastel|tortas|panader|dulce|helad/i;
const AUTOMOTIVE_CATEGORY_REGEX =
  /automotriz|repuesto|taller|mec[aá]nic|toyota|frenos|motor|neum[aá]tico|caucho|lubric/i;
const DENTAL_CATEGORY_REGEX =
  /odontolog|dental|dentist|cl[ií]nica|salud|m[eé]dic|ortodon/i;
const BARBER_CATEGORY_REGEX = /barber|barber[ií]a|cortes/i;
const TECHNICAL_CATEGORY_REGEX =
  /t[eé]cnico|refrigeraci[oó]n|aire\s+acondicionado|climatiz|electro|plomer|cerrajer/i;

export function resolveBrandEmblemKind(
  niche?: NicheCategory,
  category?: string
): BrandEmblemKind {
  const cat = (category ?? '').trim();

  if (niche) {
    switch (niche) {
      case 'Fútbol y Academias':
        return 'football';
      case 'Fundaciones y ONG':
        return 'foundation';
      case 'Gastronomía':
        return 'chef';
      case 'Repostería y Postres':
        return PASTRY_CAKE_REGEX.test(cat) ? 'pastry' : 'bakery';
      case 'Automotriz':
        return 'automotive';
      case 'Salud y Clínicas':
        return 'dental';
      case 'Servicios Técnicos':
        return 'technical';
      case 'Belleza y Barbería':
        return BEAUTY_CATEGORY_REGEX.test(cat) ? 'beauty' : 'barber';
    }
  }

  if (!cat) return 'monogram';
  if (FOUNDATION_CATEGORY_REGEX.test(cat)) return 'foundation';
  if (FOOTBALL_CATEGORY_REGEX.test(cat)) return 'football';
  if (PASTRY_CAKE_REGEX.test(cat)) return 'pastry';
  if (CHEF_CATEGORY_REGEX.test(cat)) return 'chef';
  if (BAKERY_COOKIE_REGEX.test(cat)) return 'bakery';
  if (AUTOMOTIVE_CATEGORY_REGEX.test(cat)) return 'automotive';
  if (DENTAL_CATEGORY_REGEX.test(cat)) return 'dental';
  if (BEAUTY_CATEGORY_REGEX.test(cat)) return 'beauty';
  if (BARBER_CATEGORY_REGEX.test(cat)) return 'barber';
  if (TECHNICAL_CATEGORY_REGEX.test(cat)) return 'technical';

  return 'monogram';
}
