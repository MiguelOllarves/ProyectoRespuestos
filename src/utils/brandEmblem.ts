import type { NicheCategory } from '../types/demo.ts';

export type BrandEmblemKind =
  | 'chef'
  | 'automotive'
  | 'dental'
  | 'barber'
  | 'beauty'
  | 'technical'
  | 'bakery'
  | 'monogram';

const BEAUTY_CATEGORY_REGEX =
  /sal[oó]n|belleza|est[eé]tica|u[ñn]as|nail|spa|peluquer|manicur|cejas|pesta[ñn]as/i;
const CHEF_CATEGORY_REGEX =
  /gastronom|restaur|comida|parrill|grill|bistr[oó]|asador|cafe|caf[eé]|pizzer|hamburgues|sushi|cocina/i;
const BAKERY_CATEGORY_REGEX =
  /reposter|postre|gallet|cookie|pastel|tortas|panader|dulce|helad/i;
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
      case 'Gastronomía':
        return 'chef';
      case 'Repostería y Postres':
        return 'bakery';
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
  if (CHEF_CATEGORY_REGEX.test(cat)) return 'chef';
  if (BAKERY_CATEGORY_REGEX.test(cat)) return 'bakery';
  if (AUTOMOTIVE_CATEGORY_REGEX.test(cat)) return 'automotive';
  if (DENTAL_CATEGORY_REGEX.test(cat)) return 'dental';
  if (BEAUTY_CATEGORY_REGEX.test(cat)) return 'beauty';
  if (BARBER_CATEGORY_REGEX.test(cat)) return 'barber';
  if (TECHNICAL_CATEGORY_REGEX.test(cat)) return 'technical';

  return 'monogram';
}
