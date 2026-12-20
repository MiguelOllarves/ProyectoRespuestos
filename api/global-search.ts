import { metric } from '@vercel/functions';

type SearchNiche =
  | 'all'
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

interface OverpassElement {
  type?: string;
  id?: number;
  lat?: number;
  lon?: number;
  center?: { lat?: number; lon?: number };
  tags?: Record<string, string>;
}

interface NominatimItem {
  osm_type?: string;
  osm_id?: number;
  name?: string;
  display_name?: string;
  lat?: string;
  lon?: string;
  type?: string;
  class?: string;
  boundingbox?: [string, string, string, string];
  address?: Record<string, string>;
  extratags?: Record<string, string>;
}

export interface GlobalSearchLeadItem {
  id: string;
  name: string;
  niche: Exclude<SearchNiche, 'all'>;
  categoryLabel: string;
  address: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  mapsUrl: string;
  phoneRaw: string;
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
  hasMobileWhatsApp: boolean;
  email?: string;
  websiteUrl?: string;
  bioLinkUrl?: string;
  hasRealWebsite: boolean;
  instagramHandle?: string;
  tiktokHandle?: string;
  facebookUrl?: string;
  facebookHandle?: string;
  telegramHandle?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  xHandle?: string;
  hours: string;
  source: 'osm' | 'nominatim';
  isChain?: boolean;
  businessSize?: 'pequeno' | 'mediano' | 'grande';
}

export interface WebAuditResult {
  url: string;
  reachable: boolean;
  status: number;
  isHttps: boolean;
  loadMs: number;
  hasMobileViewport: boolean;
  hasWhatsAppLink: boolean;
  hasContactForm: boolean;
  hasSocialLinks: boolean;
  hasSeoDescription: boolean;
  title?: string;
  issues: string[];
  upsellAngle: string;
}

const USER_AGENT = 'DemosParaTi-LeadFinder/1.0 (+https://demos-para-ti.vercel.app)';

const OVERPASS_MIRRORS = [
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

const KNOWN_CITY_COORDS: Record<string, { lat: number; lon: number; country: string; code: string; span?: number }> = {
  caracas: { lat: 10.488, lon: -66.879, country: 'Venezuela', code: 'VE', span: 0.08 },
  valencia: { lat: 10.162, lon: -68.007, country: 'Venezuela', code: 'VE', span: 0.07 },
  maracay: { lat: 10.246, lon: -67.595, country: 'Venezuela', code: 'VE', span: 0.06 },
  maracaibo: { lat: 10.642, lon: -71.612, country: 'Venezuela', code: 'VE', span: 0.08 },
  barquisimeto: { lat: 10.067, lon: -69.347, country: 'Venezuela', code: 'VE', span: 0.07 },
  barinas: { lat: 8.622, lon: -70.207, country: 'Venezuela', code: 'VE', span: 0.06 },
  lecheria: { lat: 10.193, lon: -64.696, country: 'Venezuela', code: 'VE', span: 0.05 },
  guacara: { lat: 10.226, lon: -67.877, country: 'Venezuela', code: 'VE', span: 0.05 },
  miami: { lat: 25.774, lon: -80.193, country: 'Estados Unidos', code: 'US', span: 0.09 },
  orlando: { lat: 28.538, lon: -81.379, country: 'Estados Unidos', code: 'US', span: 0.09 },
  houston: { lat: 29.76, lon: -95.369, country: 'Estados Unidos', code: 'US', span: 0.1 },
  madrid: { lat: 40.416, lon: -3.703, country: 'España', code: 'ES', span: 0.06 },
  barcelona: { lat: 41.387, lon: 2.168, country: 'España', code: 'ES', span: 0.06 },
  bogota: { lat: 4.653, lon: -74.083, country: 'Colombia', code: 'CO', span: 0.08 },
  medellin: { lat: 6.244, lon: -75.581, country: 'Colombia', code: 'CO', span: 0.07 },
  cdmx: { lat: 19.432, lon: -99.133, country: 'México', code: 'MX', span: 0.08 },
  'ciudad de mexico': { lat: 19.432, lon: -99.133, country: 'México', code: 'MX', span: 0.08 },
  'buenos aires': { lat: -34.603, lon: -58.381, country: 'Argentina', code: 'AR', span: 0.07 },
  santiago: { lat: -33.448, lon: -70.669, country: 'Chile', code: 'CL', span: 0.07 },
  lima: { lat: -12.046, lon: -77.042, country: 'Perú', code: 'PE', span: 0.07 },
  panama: { lat: 8.982, lon: -79.519, country: 'Panamá', code: 'PA', span: 0.07 },
  quito: { lat: -0.18, lon: -78.467, country: 'Ecuador', code: 'EC', span: 0.07 },
  'santo domingo': { lat: 18.486, lon: -69.931, country: 'República Dominicana', code: 'DO', span: 0.07 },
  'sao paulo': { lat: -23.55, lon: -46.633, country: 'Brasil', code: 'BR', span: 0.08 },
  londres: { lat: 51.507, lon: -0.127, country: 'Reino Unido', code: 'GB', span: 0.06 },
  london: { lat: 51.507, lon: -0.127, country: 'Reino Unido', code: 'GB', span: 0.06 },
  lisboa: { lat: 38.722, lon: -9.139, country: 'Portugal', code: 'PT', span: 0.06 },
  roma: { lat: 41.902, lon: 12.496, country: 'Italia', code: 'IT', span: 0.06 },
  paris: { lat: 48.856, lon: 2.352, country: 'Francia', code: 'FR', span: 0.05 },
  dubai: { lat: 25.204, lon: 55.27, country: 'Emiratos Árabes', code: 'AE', span: 0.08 },
  toronto: { lat: 43.653, lon: -79.383, country: 'Canadá', code: 'CA', span: 0.07 },
};

const COUNTRY_DIAL_MAP: Record<string, string> = {
  VE: '58',
  US: '1',
  CA: '1',
  DO: '1',
  PR: '1',
  ES: '34',
  CO: '57',
  MX: '52',
  AR: '54',
  CL: '56',
  PE: '51',
  PA: '507',
  EC: '593',
  UY: '598',
  PY: '595',
  BO: '591',
  CR: '506',
  GT: '502',
  HN: '504',
  SV: '503',
  NI: '505',
  BR: '55',
  GB: '44',
  PT: '351',
  IT: '39',
  FR: '33',
  DE: '49',
  AE: '971',
};

const SOCIAL_OR_BIO_HOSTS = [
  'instagram.com',
  'facebook.com',
  'fb.com',
  'fb.me',
  'm.me',
  'tiktok.com',
  'linktr.ee',
  'bio.site',
  'beacons.ai',
  'taplink.cc',
  'wa.me',
  'api.whatsapp.com',
  'wa.link',
  't.me',
  'telegram.me',
  'youtube.com',
  'youtu.be',
  'twitter.com',
  'x.com',
  'linkedin.com',
  'bit.ly',
  'tinyurl.com',
  'goo.gl',
];

const MEGA_CHAIN_RE =
  /\b(?:mcdonald'?s|burger king|kfc|subway|starbucks|pizza hut|domino'?s|wendy'?s|taco bell|dunkin'?|baskin[- ]robbins|cinnabon|chili'?s|applebee'?s|hard rock|popeyes|five guys|chipotle|panera|walmart|costco|target|home depot|best buy|carrefour|lidl|aldi|alcampo|mercadona|el corte ingl[eé]s|ikea|leroy merlin|mediamarkt|decathlon|zara|h&m|bershka|pull\s*&\s*bear|stradivarius|mango|nike|adidas|puma|apple store|samsung store|xiaomi|huawei|multimax|daka|ivoo|traki|beco|canguro|epa\b|ferreter[ií]a epa|excelsior gama|gama\b|central madeirense|plaza'?s|plan su[aá]rez|farmatodo|locatel|farmavalue|cruz verde|farmacia san pablo|walgreens|cvs\b|arturo'?s|church'?s chicken|banesco|mercantil|provincial|bbva|santander|caixabank|bancamiga|bnc\b|banco de venezuela|bdv\b|bicentenario|bancaribe|exterior|scotiabank|citibank|bank of america|chase\b|wells fargo|digitel|movistar|movilnet|cantv|telef[oó]nica|claro\b|tigo\b|vodafone|orange\b|pdvsa|shell\b|chevron|repsol|dhl\b|fedex|ups\b|mrw\b|zoom\b|tealca|liverpool|coppel|elektra|falabella|ripley|[eé]xito\b|jumbo\b|oxxo|7[- ]?eleven|coca[- ]?cola|pepsi|empresas polar|sambil|mall\b|hipermercado|universidad|ministerio|alcald[ií]a|gobernaci[oó]n|embajada|hospital universitario|seguro social|ivss|seniat|saime|inss|polic[ií]a)\b/i;

const MEDIUM_NAME_RE =
  /\b(?:cl[ií]nica|centro m[eé]dico|centro odontol[oó]gico|centro automotriz|instituto|academia|colegio|grupo|corporaci[oó]n|distribuidora|importadora|exportadora|comercializadora|constructora|inmobiliaria|hotel|posada|resort|supermercado|automercado|mayorista|concesionario|laboratorio|seguros|bufete|despacho|consultora|agencia|inversiones|c\.?\s?a\.?|s\.?\s?a\.?|s\.?\s?r\.?\s?l\.?|llc\b|inc\b|corp\b|s\.?\s?l\.?\b)\b/i;

type BusinessSize = 'pequeno' | 'mediano' | 'grande';
type SizeFilter = 'pyme' | 'pequeno' | 'mediano' | 'grande' | 'all';

function classifyOsmBusinessSize(
  item: { name: string; isChain?: boolean; hasRealWebsite: boolean; email?: string; linkedinUrl?: string },
  tags: Record<string, string>
): BusinessSize {
  if (
    item.isChain ||
    MEGA_CHAIN_RE.test(item.name) ||
    Boolean(tags['brand:wikidata']) ||
    tags['operator:type'] === 'government'
  ) {
    return 'grande';
  }
  let mediumSignals = 0;
  if (MEDIUM_NAME_RE.test(item.name)) mediumSignals += 2;
  if (item.hasRealWebsite) mediumSignals += 1;
  if (item.email) mediumSignals += 1;
  if (item.linkedinUrl) mediumSignals += 1;
  return mediumSignals >= 2 ? 'mediano' : 'pequeno';
}

const NICHE_OSM_FILTERS: Record<Exclude<SearchNiche, 'all'>, string[]> = {
  salud: ['"amenity"~"dentist|clinic|doctors|veterinary|pharmacy"'],
  automotriz: ['"shop"~"car_parts|car_repair|car|tyres|motorcycle"', '"amenity"="car_wash"'],
  barberia: ['"shop"="hairdresser"'],
  salon: ['"shop"~"beauty|cosmetics|hairdresser|massage"', '"leisure"="spa"'],
  tecnico: [
    '"craft"~"hvac|electrician|plumber|electronics_repair|appliance_repair"',
    '"shop"~"electronics|mobile_phone|computer"',
  ],
  gastronomia: ['"amenity"~"restaurant|cafe|fast_food|bar|pub"'],
  pasteleria: ['"shop"~"bakery|pastry|confectionery"'],
  reposteria: ['"shop"~"bakery|pastry|confectionery|chocolate|ice_cream"'],
  fundacion: ['"office"~"ngo|charity|association|foundation"', '"amenity"~"social_facility|animal_shelter"'],
  futbol: ['"leisure"~"sports_centre|pitch|fitness_centre"', '"club"~"sport|football"'],
};

const NICHE_NOMINATIM_TERMS: Record<Exclude<SearchNiche, 'all'>, string[]> = {
  salud: ['dentist', 'clinica dental'],
  automotriz: ['auto parts', 'taller mecanico'],
  barberia: ['barber shop', 'barberia'],
  salon: ['beauty salon', 'salon de belleza'],
  tecnico: ['air conditioning', 'computer repair'],
  gastronomia: ['restaurant', 'cafe'],
  pasteleria: ['bakery', 'pasteleria'],
  reposteria: ['pastry', 'cookies'],
  fundacion: ['foundation ngo', 'fundacion'],
  futbol: ['football academy', 'gym fitness'],
};

const ALLOWED_NICHES = new Set<SearchNiche>([
  'all',
  'salud',
  'automotriz',
  'barberia',
  'salon',
  'tecnico',
  'gastronomia',
  'pasteleria',
  'reposteria',
  'fundacion',
  'futbol',
]);

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizeNameKey(name: string): string {
  return normalizeText(name)
    .replace(/\b(c\.?a\.?|s\.?a\.?|s\.?r\.?l\.?|llc|inc|ltd|sl)\b/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function isSocialOrBioUrl(rawUrl: string): boolean {
  try {
    const withProto = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    const host = new URL(withProto).hostname.toLowerCase().replace(/^www\.|^m\./, '');
    return SOCIAL_OR_BIO_HOSTS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`));
  } catch {
    return false;
  }
}

function extractInstagramHandle(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  const urlMatch = trimmed.match(/instagram\.com\/([a-zA-Z0-9._]{2,30})/i);
  if (urlMatch && !['p', 'reel', 'reels', 'explore', 'stories'].includes(urlMatch[1].toLowerCase())) {
    return urlMatch[1].replace(/\.$/, '').toLowerCase();
  }
  const clean = trimmed.replace(/^@+/, '').split(/[/?#\s]/)[0]?.replace(/\.$/, '').toLowerCase();
  if (clean && /^[a-z0-9._]{2,30}$/.test(clean) && !clean.includes('http')) {
    return clean;
  }
  return undefined;
}

function extractFacebookInfo(raw?: string): { url?: string; handle?: string } {
  if (!raw) return {};
  const trimmed = raw.trim();
  const urlMatch = trimmed.match(/https?:\/\/(?:www\.|m\.)?facebook\.com\/[^\s)]+/i);
  if (urlMatch) {
    const cleanUrl = urlMatch[0].replace(/[.,;]+$/, '');
    const slugMatch = cleanUrl.match(/facebook\.com\/([a-zA-Z0-9._-]{2,60})/i);
    const handle =
      slugMatch && !['pages', 'groups', 'watch', 'share', 'profile.php'].includes(slugMatch[1].toLowerCase())
        ? slugMatch[1]
        : undefined;
    return { url: cleanUrl, handle };
  }
  const clean = trimmed.replace(/^@+/, '').split(/[/?#\s]/)[0];
  if (clean && /^[a-zA-Z0-9._-]{2,60}$/.test(clean) && !clean.includes('http')) {
    return { url: `https://www.facebook.com/${clean}`, handle: clean };
  }
  return {};
}

function extractTiktokHandle(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  const urlMatch = trimmed.match(/tiktok\.com\/@?([a-zA-Z0-9._]{2,30})/i);
  if (urlMatch) return urlMatch[1].replace(/\.$/, '').toLowerCase();
  const clean = trimmed.replace(/^@+/, '').split(/[/?#\s]/)[0]?.replace(/\.$/, '').toLowerCase();
  if (clean && /^[a-z0-9._]{2,30}$/.test(clean)) return clean;
  return undefined;
}

function extractTelegramHandle(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  const urlMatch = trimmed.match(/(?:t\.me|telegram\.me)\/([a-zA-Z0-9_]{3,32})/i);
  if (urlMatch && !['s', 'share', 'joinchat'].includes(urlMatch[1].toLowerCase())) {
    return urlMatch[1];
  }
  const clean = trimmed.replace(/^@+/, '').split(/[/?#\s]/)[0];
  if (clean && /^[a-zA-Z0-9_]{3,32}$/.test(clean)) return clean;
  return undefined;
}

function extractXHandle(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  const urlMatch = trimmed.match(/(?:twitter\.com|x\.com)\/([a-zA-Z0-9_]{1,20})/i);
  if (urlMatch && !['home', 'explore', 'search', 'share'].includes(urlMatch[1].toLowerCase())) {
    return urlMatch[1];
  }
  const clean = trimmed.replace(/^@+/, '').split(/[/?#\s]/)[0];
  if (clean && /^[a-zA-Z0-9_]{1,20}$/.test(clean)) return clean;
  return undefined;
}

function normalizeInternationalPhone(
  rawPhone: string,
  countryCode: string
): {
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
  hasMobileWhatsApp: boolean;
} {
  const firstCandidate = rawPhone.split(/[;|,/]/)[0]?.trim() ?? '';
  if (!firstCandidate) {
    return { phoneDisplay: 'Sin teléfono', phoneTel: '', whatsappNumber: '', hasMobileWhatsApp: false };
  }

  const digits = firstCandidate.replace(/\D/g, '');
  if (digits.length < 7) {
    return { phoneDisplay: 'Sin teléfono', phoneTel: '', whatsappNumber: '', hasMobileWhatsApp: false };
  }

  const cc = countryCode.toUpperCase();
  const dial = COUNTRY_DIAL_MAP[cc] ?? '';

  // Explicit international format (+XX...)
  if (firstCandidate.startsWith('+') || firstCandidate.startsWith('00')) {
    const intlDigits = firstCandidate.startsWith('00') ? digits.slice(2) : digits;
    if (intlDigits.startsWith('58')) {
      const local = intlDigits.slice(2).replace(/^0/, '');
      if (/^4(12|14|16|22|24|26)\d{7}$/.test(local)) {
        return {
          phoneDisplay: `0${local.slice(0, 3)}-${local.slice(3)}`,
          phoneTel: `+58${local}`,
          whatsappNumber: `58${local}`,
          hasMobileWhatsApp: true,
        };
      }
      if (/^2\d{9}$/.test(local)) {
        return {
          phoneDisplay: `0${local.slice(0, 3)}-${local.slice(3)}`,
          phoneTel: `+58${local}`,
          whatsappNumber: '',
          hasMobileWhatsApp: false,
        };
      }
    }

    // Spain landline starts with 8 or 9 (mobile 6 or 7)
    const isSpanishLandline = intlDigits.startsWith('34') && intlDigits.length === 11 && /^[89]/.test(intlDigits.slice(2));
    // Colombia landline 60X...
    const isColombiaLandline = intlDigits.startsWith('57') && intlDigits.length === 12 && intlDigits.slice(2).startsWith('60');

    const likelyWa = intlDigits.length >= 10 && intlDigits.length <= 15 && !isSpanishLandline && !isColombiaLandline;
    return {
      phoneDisplay: firstCandidate.replace(/\s{2,}/g, ' '),
      phoneTel: `+${intlDigits}`,
      whatsappNumber: likelyWa ? intlDigits : '',
      hasMobileWhatsApp: likelyWa,
    };
  }

  // Venezuela local
  if (cc === 'VE') {
    const noZero = digits.replace(/^0/, '');
    if (/^4(12|14|16|22|24|26)\d{7}$/.test(noZero)) {
      return {
        phoneDisplay: `0${noZero.slice(0, 3)}-${noZero.slice(3)}`,
        phoneTel: `+58${noZero}`,
        whatsappNumber: `58${noZero}`,
        hasMobileWhatsApp: true,
      };
    }
    if (/^2\d{9}$/.test(noZero)) {
      return {
        phoneDisplay: `0${noZero.slice(0, 3)}-${noZero.slice(3)}`,
        phoneTel: `+58${noZero}`,
        whatsappNumber: '',
        hasMobileWhatsApp: false,
      };
    }
  }

  if (dial) {
    const cleanLocal = digits.startsWith('0') ? digits.slice(1) : digits;
    const combined = cleanLocal.startsWith(dial) && cleanLocal.length > 10 ? cleanLocal : `${dial}${cleanLocal}`;
    const isSpanishLandline = dial === '34' && cleanLocal.length === 9 && /^[89]/.test(cleanLocal);
    const likelyWa = combined.length >= 10 && combined.length <= 15 && !isSpanishLandline;
    return {
      phoneDisplay: firstCandidate,
      phoneTel: `+${combined}`,
      whatsappNumber: likelyWa ? combined : '',
      hasMobileWhatsApp: likelyWa,
    };
  }

  return {
    phoneDisplay: firstCandidate,
    phoneTel: `+${digits}`,
    whatsappNumber: digits.length >= 10 ? digits : '',
    hasMobileWhatsApp: digits.length >= 10,
  };
}

function classifyOsmNiche(tags: Record<string, string>, name: string): {
  niche: Exclude<SearchNiche, 'all'>;
  categoryLabel: string;
} {
  const amenity = (tags.amenity ?? '').toLowerCase();
  const shop = (tags.shop ?? '').toLowerCase();
  const craft = (tags.craft ?? '').toLowerCase();
  const office = (tags.office ?? '').toLowerCase();
  const leisure = (tags.leisure ?? '').toLowerCase();
  const club = (tags.club ?? '').toLowerCase();
  const lowName = normalizeText(name);

  if (shop === 'hairdresser' && /barber/.test(lowName)) {
    return { niche: 'barberia', categoryLabel: 'Barbería' };
  }
  if (/barber/.test(lowName)) {
    return { niche: 'barberia', categoryLabel: 'Barbería' };
  }
  if (shop === 'hairdresser') {
    return { niche: 'salon', categoryLabel: 'Peluquería / Salón' };
  }
  if (['beauty', 'cosmetics', 'massage'].includes(shop) || leisure === 'spa') {
    return { niche: 'salon', categoryLabel: 'Estética / Spa / Uñas' };
  }
  if (['dentist', 'clinic', 'doctors', 'pharmacy', 'veterinary'].includes(amenity)) {
    return {
      niche: 'salud',
      categoryLabel:
        amenity === 'dentist'
          ? 'Odontología'
          : amenity === 'veterinary'
            ? 'Veterinaria'
            : amenity === 'pharmacy'
              ? 'Farmacia'
              : 'Clínica / Salud',
    };
  }
  if (['car_parts', 'car_repair', 'car', 'tyres', 'motorcycle'].includes(shop) || amenity === 'car_wash') {
    return {
      niche: 'automotriz',
      categoryLabel:
        shop === 'car_parts'
          ? 'Repuestos'
          : shop === 'car_repair'
            ? 'Taller Mecánico'
            : shop === 'tyres'
              ? 'Cauchos / Llantas'
              : amenity === 'car_wash'
                ? 'Autolavado'
                : 'Automotriz',
    };
  }
  if (['hvac', 'electrician', 'plumber', 'electronics_repair', 'appliance_repair'].includes(craft) || ['electronics', 'mobile_phone', 'computer'].includes(shop)) {
    return {
      niche: 'tecnico',
      categoryLabel: craft === 'hvac' ? 'Aires / Climatización' : 'Servicio Técnico',
    };
  }
  if (['bakery', 'pastry', 'confectionery', 'chocolate', 'ice_cream'].includes(shop)) {
    if (/cookie|galleta|brownie|repost/.test(lowName)) {
      return { niche: 'reposteria', categoryLabel: 'Repostería / Cookies' };
    }
    return { niche: 'pasteleria', categoryLabel: 'Pastelería / Panadería' };
  }
  if (['ngo', 'charity', 'association', 'foundation'].includes(office) || ['social_facility', 'animal_shelter'].includes(amenity)) {
    return { niche: 'fundacion', categoryLabel: 'Fundación / ONG' };
  }
  if (club === 'football' || /futbol|soccer|fc\b|academia/.test(lowName)) {
    return { niche: 'futbol', categoryLabel: 'Club / Academia Deportiva' };
  }
  if (['sports_centre', 'fitness_centre', 'pitch'].includes(leisure)) {
    return { niche: 'futbol', categoryLabel: 'Gimnasio / Deportes' };
  }
  if (['restaurant', 'cafe', 'fast_food', 'bar', 'pub'].includes(amenity)) {
    return {
      niche: 'gastronomia',
      categoryLabel:
        amenity === 'cafe' ? 'Café / Bistro' : amenity === 'fast_food' ? 'Comida Rápida' : 'Restaurante',
    };
  }

  return {
    niche: 'gastronomia',
    categoryLabel: shop || amenity || office || craft || 'Comercio Local',
  };
}

function buildAddressFromTags(tags: Record<string, string>, fallbackCity: string, fallbackCountry: string): string {
  const street = tags['addr:street'] ?? '';
  const house = tags['addr:housenumber'] ?? '';
  const suburb = tags['addr:suburb'] ?? tags['addr:neighbourhood'] ?? '';
  const city = tags['addr:city'] ?? fallbackCity;
  const parts = [
    street ? `${street}${house ? ` ${house}` : ''}` : '',
    suburb,
    city,
    fallbackCountry,
  ].filter(Boolean);
  return parts.join(', ') || `${fallbackCity}, ${fallbackCountry}`;
}

function buildElementToLead(
  el: OverpassElement,
  cityFallback: string,
  countryFallback: string,
  countryCode: string
): GlobalSearchLeadItem | null {
  const tags = el.tags ?? {};
  const name = (tags.name ?? tags['name:es'] ?? tags['name:en'] ?? '').trim();
  if (!name || name.length < 2) return null;

  const lat = typeof el.lat === 'number' ? el.lat : el.center?.lat ?? 0;
  const lon = typeof el.lon === 'number' ? el.lon : el.center?.lon ?? 0;

  const rawWebsite = (tags.website ?? tags['contact:website'] ?? tags.url ?? '').trim();
  const normalizedWebsite = rawWebsite
    ? /^https?:\/\//i.test(rawWebsite)
      ? rawWebsite
      : `https://${rawWebsite}`
    : undefined;

  let websiteUrl: string | undefined;
  let bioLinkUrl: string | undefined;
  let instagramHandle = extractInstagramHandle(tags['contact:instagram'] ?? tags.instagram);
  let facebookInfo = extractFacebookInfo(tags['contact:facebook'] ?? tags.facebook);
  let tiktokHandle = extractTiktokHandle(tags['contact:tiktok'] ?? tags.tiktok);
  let telegramHandle = extractTelegramHandle(tags['contact:telegram'] ?? tags.telegram);
  let xHandle = extractXHandle(tags['contact:twitter'] ?? tags.twitter ?? tags['contact:x']);
  const linkedinRaw = (tags['contact:linkedin'] ?? tags.linkedin ?? '').trim();
  const linkedinUrl = linkedinRaw
    ? /^https?:\/\//i.test(linkedinRaw)
      ? linkedinRaw
      : `https://www.linkedin.com/company/${linkedinRaw}`
    : undefined;
  const youtubeRaw = (tags['contact:youtube'] ?? tags.youtube ?? '').trim();
  const youtubeUrl = youtubeRaw
    ? /^https?:\/\//i.test(youtubeRaw)
      ? youtubeRaw
      : `https://www.youtube.com/${youtubeRaw}`
    : undefined;

  if (normalizedWebsite) {
    if (isSocialOrBioUrl(normalizedWebsite)) {
      bioLinkUrl = normalizedWebsite;
      if (!instagramHandle && /instagram\.com/i.test(normalizedWebsite)) {
        instagramHandle = extractInstagramHandle(normalizedWebsite);
      }
      if (!facebookInfo.url && /facebook\.com|fb\.com/i.test(normalizedWebsite)) {
        facebookInfo = extractFacebookInfo(normalizedWebsite);
      }
      if (!tiktokHandle && /tiktok\.com/i.test(normalizedWebsite)) {
        tiktokHandle = extractTiktokHandle(normalizedWebsite);
      }
      if (!telegramHandle && /t\.me|telegram\.me/i.test(normalizedWebsite)) {
        telegramHandle = extractTelegramHandle(normalizedWebsite);
      }
      if (!xHandle && /twitter\.com|x\.com/i.test(normalizedWebsite)) {
        xHandle = extractXHandle(normalizedWebsite);
      }
    } else {
      websiteUrl = normalizedWebsite;
    }
  }

  const rawWaTag = (tags['contact:whatsapp'] ?? tags.whatsapp ?? '').trim();
  const rawPhoneTag = (
    tags['contact:mobile'] ??
    tags.mobile ??
    tags.phone ??
    tags['contact:phone'] ??
    rawWaTag
  ).trim();

  const phoneNorm = normalizeInternationalPhone(rawPhoneTag, countryCode);
  let whatsappNumber = phoneNorm.whatsappNumber;
  let hasMobileWhatsApp = phoneNorm.hasMobileWhatsApp;
  let phoneDisplay = phoneNorm.phoneDisplay;
  let phoneTel = phoneNorm.phoneTel;

  if (rawWaTag) {
    const waDigits = rawWaTag.replace(/\D/g, '');
    if (waDigits.length >= 10 && waDigits.length <= 15) {
      whatsappNumber = waDigits;
      hasMobileWhatsApp = true;
      if (phoneDisplay === 'Sin teléfono') {
        phoneDisplay = `+${waDigits}`;
        phoneTel = `+${waDigits}`;
      }
    } else {
      const waNorm = normalizeInternationalPhone(rawWaTag, countryCode);
      if (waNorm.whatsappNumber) {
        whatsappNumber = waNorm.whatsappNumber;
        hasMobileWhatsApp = true;
      }
    }
  }

  const email = (tags['contact:email'] ?? tags.email ?? '').trim() || undefined;
  const classified = classifyOsmNiche(tags, name);
  const address = buildAddressFromTags(tags, cityFallback, countryFallback);
  const hours = (tags.opening_hours ?? '').trim() || 'Horario por confirmar';
  const mapsUrl =
    lat && lon
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${cityFallback}`)}&center=${lat},${lon}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`;

  return {
    id: `osm-${el.type ?? 'n'}-${el.id ?? Math.random().toString(36).slice(2, 9)}`,
    name,
    niche: classified.niche,
    categoryLabel: classified.categoryLabel,
    address,
    city: tags['addr:city'] ?? cityFallback,
    country: countryFallback,
    countryCode,
    lat,
    lon,
    mapsUrl,
    phoneRaw: rawPhoneTag,
    phoneDisplay,
    phoneTel,
    whatsappNumber,
    hasMobileWhatsApp,
    email,
    websiteUrl,
    bioLinkUrl,
    hasRealWebsite: Boolean(websiteUrl),
    instagramHandle,
    tiktokHandle,
    facebookUrl: facebookInfo.url,
    facebookHandle: facebookInfo.handle,
    telegramHandle,
    linkedinUrl,
    youtubeUrl,
    xHandle,
    hours,
    source: 'osm',
    isChain: MEGA_CHAIN_RE.test(name) || Boolean(tags['brand:wikidata']),
    businessSize: classifyOsmBusinessSize(
      {
        name,
        isChain: MEGA_CHAIN_RE.test(name),
        hasRealWebsite: Boolean(websiteUrl),
        email,
        linkedinUrl,
      },
      tags
    ),
  };
}

function buildOverpassQuery(
  niche: SearchNiche,
  bbox: { south: number; west: number; north: number; east: number },
  customQuery: string
): string {
  const b = `(${bbox.south.toFixed(4)},${bbox.west.toFixed(4)},${bbox.north.toFixed(4)},${bbox.east.toFixed(4)})`;
  const contactKeys = ['"phone"', '"contact:phone"', '"contact:mobile"', '"contact:whatsapp"', '"contact:instagram"', '"website"', '"contact:website"', '"email"', '"contact:email"'];
  const lines: string[] = [];

  if (customQuery.trim()) {
    const safeTerm = customQuery.trim().replace(/["\\]/g, '').slice(0, 48);
    lines.push(`nwr["name"~"${safeTerm}",i]${b};`);
    lines.push(`nwr["amenity"~"${safeTerm}",i]${b};`);
    lines.push(`nwr["shop"~"${safeTerm}",i]${b};`);
    return `[out:json][timeout:14];(${lines.join('')});out center tags 180;`;
  }

  if (niche === 'all') {
    const allFilters = [
      'nwr["amenity"~"dentist|clinic|doctors|veterinary|restaurant|cafe|fast_food|bar|social_facility|animal_shelter"]',
      'nwr["shop"~"hairdresser|beauty|cosmetics|car_parts|car_repair|car|bakery|pastry|confectionery|electronics|mobile_phone"]',
      'nwr["craft"~"hvac|electrician|plumber|electronics_repair|appliance_repair"]',
      'nwr["office"~"ngo|charity|foundation|lawyer|accountant|estate_agent|insurance"]',
      'nwr["leisure"~"fitness_centre|sports_centre|spa"]',
    ];
    for (const f of allFilters) {
      for (const ck of ['"phone"', '"contact:phone"', '"contact:instagram"', '"contact:whatsapp"', '"website"']) {
        lines.push(`${f}[${ck}]${b};`);
      }
    }
    return `[out:json][timeout:16];(${lines.join('')});out center tags 260;`;
  }

  const nicheFilters = NICHE_OSM_FILTERS[niche] ?? NICHE_OSM_FILTERS.gastronomia;
  for (const nf of nicheFilters) {
    for (const ck of contactKeys.slice(0, 6)) {
      lines.push(`nwr[${nf}][${ck}]${b};`);
    }
    // Also fetch POIs without contact filter so smaller OSM regions still return results
    lines.push(`nwr[${nf}]${b};`);
  }

  return `[out:json][timeout:14];(${lines.join('')});out center tags 220;`;
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function resolveCityBbox(
  city: string,
  country: string,
  latParam?: number,
  lonParam?: number
): Promise<{
  south: number;
  west: number;
  north: number;
  east: number;
  cityLabel: string;
  countryLabel: string;
  countryCode: string;
}> {
  if (Number.isFinite(latParam) && Number.isFinite(lonParam)) {
    const lat = Number(latParam);
    const lon = Number(lonParam);
    return {
      south: lat - 0.06,
      west: lon - 0.07,
      north: lat + 0.06,
      east: lon + 0.07,
      cityLabel: city || 'Zona GPS',
      countryLabel: country || 'Global',
      countryCode: country.length === 2 ? country.toUpperCase() : '',
    };
  }

  const cleanCity = city.trim() || 'Caracas';
  const normKey = normalizeText(cleanCity);
  const preset = KNOWN_CITY_COORDS[normKey];

  try {
    const q = [cleanCity, country.trim()].filter(Boolean).join(', ');
    const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&addressdetails=1&limit=1`;
    const res = await fetchWithTimeout(
      nomUrl,
      { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } },
      6000
    );
    if (res.ok) {
      const data = (await res.json()) as NominatimItem[];
      const hit = data[0];
      if (hit?.lat && hit?.lon) {
        const lat = Number(hit.lat);
        const lon = Number(hit.lon);
        const span = preset?.span ?? 0.065;
        return {
          south: lat - span,
          west: lon - span * 1.15,
          north: lat + span,
          east: lon + span * 1.15,
          cityLabel: hit.address?.city ?? hit.address?.town ?? hit.address?.state ?? cleanCity,
          countryLabel: hit.address?.country ?? country ?? preset?.country ?? 'Global',
          countryCode: (hit.address?.country_code ?? preset?.code ?? '').toUpperCase(),
        };
      }
    }
  } catch {
    // Fall back to known preset coordinates below
  }

  if (preset) {
    const span = preset.span ?? 0.07;
    return {
      south: preset.lat - span,
      west: preset.lon - span * 1.15,
      north: preset.lat + span,
      east: preset.lon + span * 1.15,
      cityLabel: cleanCity,
      countryLabel: preset.country,
      countryCode: preset.code,
    };
  }

  throw new Error(`No se pudo ubicar la ciudad "${cleanCity}".`);
}

async function queryOverpassMirrors(overpassQl: string): Promise<{
  elements: OverpassElement[];
  mirrorUsed: string;
}> {
  const encoded = encodeURIComponent(overpassQl);
  for (const mirror of OVERPASS_MIRRORS) {
    try {
      const res = await fetchWithTimeout(
        `${mirror}?data=${encoded}`,
        {
          headers: {
            'User-Agent': USER_AGENT,
            Accept: 'application/json',
          },
        },
        9500
      );
      if (!res.ok) continue;
      const text = await res.text();
      if (!text.trimStart().startsWith('{')) continue;
      const parsed = JSON.parse(text) as { elements?: OverpassElement[] };
      if (Array.isArray(parsed.elements)) {
        return { elements: parsed.elements, mirrorUsed: new URL(mirror).hostname };
      }
    } catch {
      // Try next Overpass mirror
    }
  }
  return { elements: [], mirrorUsed: 'none' };
}

async function queryNominatimFallback(
  niche: SearchNiche,
  customQuery: string,
  cityLabel: string,
  countryLabel: string,
  countryCode: string
): Promise<GlobalSearchLeadItem[]> {
  const term = customQuery.trim()
    ? customQuery.trim()
    : niche === 'all'
      ? 'clinica'
      : NICHE_NOMINATIM_TERMS[niche][0];

  try {
    const q = `${term} ${cityLabel} ${countryLabel}`.trim();
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&extratags=1&addressdetails=1&limit=25`;
    const res = await fetchWithTimeout(
      url,
      { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } },
      7000
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as NominatimItem[];
    const items: GlobalSearchLeadItem[] = [];
    for (const row of rows) {
      const tags: Record<string, string> = {
        ...(row.extratags ?? {}),
        name: row.name || (row.display_name?.split(',')[0] ?? ''),
        'addr:city': row.address?.city ?? row.address?.town ?? cityLabel,
        'addr:street': row.address?.road ?? '',
        'addr:suburb': row.address?.suburb ?? row.address?.neighbourhood ?? '',
      };
      if (row.class === 'amenity' && row.type) tags.amenity = row.type;
      if (row.class === 'shop' && row.type) tags.shop = row.type;
      if (row.class === 'office' && row.type) tags.office = row.type;
      const mapped = buildElementToLead(
        {
          type: row.osm_type ?? 'n',
          id: row.osm_id ?? 0,
          lat: row.lat ? Number(row.lat) : 0,
          lon: row.lon ? Number(row.lon) : 0,
          tags,
        },
        cityLabel,
        countryLabel,
        countryCode
      );
      if (mapped) {
        mapped.source = 'nominatim';
        items.push(mapped);
      }
    }
    return items;
  } catch {
    return [];
  }
}

function scoreContactRichness(item: GlobalSearchLeadItem): number {
  let score = 0;
  if (item.isChain) score -= 50;
  if (!item.hasRealWebsite) score += 20;
  if (item.hasMobileWhatsApp) score += 45;
  else if (item.phoneTel) score += 18;
  if (item.instagramHandle) score += 24;
  if (item.facebookUrl) score += 14;
  if (item.tiktokHandle) score += 14;
  if (item.telegramHandle) score += 12;
  if (item.email) score += 18;
  if (item.linkedinUrl) score += 10;
  if (item.bioLinkUrl) score += 15;
  if (item.hasRealWebsite) score += 10;
  return score;
}

function isBlockedPrivateHost(hostname: string): boolean {
  const low = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (low === 'localhost' || low.endsWith('.local') || low.endsWith('.internal')) return true;
  if (low === '::1' || low === '::' || low.startsWith('fe80:') || low.startsWith('fc') || low.startsWith('fd') || low.startsWith('::ffff:')) {
    return true;
  }
  const ipv4Match = low.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  return false;
}

async function fetchSafePublicHtml(startUrl: URL): Promise<{ res: Response; finalUrl: string }> {
  let current = startUrl;
  for (let hop = 0; hop <= 2; hop += 1) {
    if (current.protocol !== 'http:' && current.protocol !== 'https:') {
      throw new Error('Solo se permiten URLs http/https.');
    }
    if (isBlockedPrivateHost(current.hostname)) {
      throw new Error('Host no permitido.');
    }
    const res = await fetchWithTimeout(
      current.toString(),
      {
        redirect: 'manual',
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml',
        },
      },
      4500
    );
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) return { res, finalUrl: current.toString() };
      current = new URL(loc, current);
      continue;
    }
    return { res, finalUrl: current.toString() };
  }
  throw new Error('Demasiadas redirecciones.');
}

async function runSafeWebsiteAudit(rawUrl: string): Promise<WebAuditResult> {
  let normalized: URL;
  try {
    normalized = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
  } catch {
    throw new Error('URL inválida para auditar.');
  }

  if (normalized.protocol !== 'http:' && normalized.protocol !== 'https:') {
    throw new Error('Solo se permiten URLs http/https.');
  }
  if (isBlockedPrivateHost(normalized.hostname)) {
    throw new Error('Host no permitido.');
  }

  const startedAt = performance.now();
  const isHttps = normalized.protocol === 'https:';

  try {
    const { res, finalUrl } = await fetchSafePublicHtml(normalized);
    const loadMs = Math.round(performance.now() - startedAt);
    const finalIsHttps = finalUrl.startsWith('https://');
    const htmlChunk = (await res.text()).slice(0, 180_000);

    const hasMobileViewport = /<meta[^>]+name=["']viewport["']/i.test(htmlChunk);
    const hasWhatsAppLink = /(?:wa\.me\/|api\.whatsapp\.com|whatsapp:\/\/|whatsapp)/i.test(htmlChunk);
    const hasContactForm = /<form[\s>]/i.test(htmlChunk);
    const hasSocialLinks = /(?:instagram\.com|facebook\.com|tiktok\.com|linkedin\.com)/i.test(htmlChunk);
    const hasSeoDescription = /<meta[^>]+name=["']description["'][^>]+content=["'][^"']{15,}/i.test(htmlChunk);
    const titleMatch = htmlChunk.match(/<title[^>]*>([^<]{1,120})<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : undefined;

    const issues: string[] = [];
    if (!res.ok) issues.push(`Responde HTTP ${res.status}`);
    if (!finalIsHttps) issues.push('Sin candado SSL (HTTP inseguro)');
    if (loadMs > 2800) issues.push(`Carga lenta (${(loadMs / 1000).toFixed(1)}s)`);
    if (!hasMobileViewport) issues.push('No adaptada a móvil');
    if (!hasWhatsAppLink) issues.push('Sin botón directo de WhatsApp');
    if (!hasSeoDescription) issues.push('Sin descripción SEO en Google');
    if (!hasContactForm) issues.push('Sin formulario de reservas/cotización');

    let upsellAngle = 'Automatización WhatsApp / Sistema con BD + Login';
    if (!res.ok || !finalIsHttps || !hasMobileViewport) {
      upsellAngle = 'Rediseño Web Moderno + SSL + Móvil ($150)';
    } else if (!hasWhatsAppLink) {
      upsellAngle = 'Botón WhatsApp + Embudo de Citas / PWA';
    } else if (loadMs > 2800 || !hasSeoDescription) {
      upsellAngle = 'Optimización Velocidad + SEO Local';
    }

    return {
      url: finalUrl || normalized.toString(),
      reachable: res.ok,
      status: res.status,
      isHttps: finalIsHttps,
      loadMs,
      hasMobileViewport,
      hasWhatsAppLink,
      hasContactForm,
      hasSocialLinks,
      hasSeoDescription,
      title,
      issues,
      upsellAngle,
    };
  } catch {
    const loadMs = Math.round(performance.now() - startedAt);
    return {
      url: normalized.toString(),
      reachable: false,
      status: 0,
      isHttps,
      loadMs,
      hasMobileViewport: false,
      hasWhatsAppLink: false,
      hasContactForm: false,
      hasSocialLinks: false,
      hasSeoDescription: false,
      issues: ['Web caída o no responde rápido'],
      upsellAngle: 'Reemplazo urgente con Landing Rápida ($150)',
    };
  }
}

export async function GET(request: Request): Promise<Response> {
  const startedAt = performance.now();
  const url = new URL(request.url);

  // Mode 1: Safe live website audit for upsell qualification
  const auditTarget = url.searchParams.get('audit');
  if (auditTarget) {
    try {
      const audit = await runSafeWebsiteAudit(auditTarget.trim());
      metric('api.global_search.audit_ms', Math.round(performance.now() - startedAt), {
        reachable: String(audit.reachable),
      });
      return Response.json(
        { ok: true, audit },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
          },
        }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error auditando sitio';
      return Response.json({ ok: false, error: message }, { status: 400 });
    }
  }

  // Mode 2: Worldwide massive multi-niche lead discovery
  const city = (url.searchParams.get('city') ?? 'Caracas').trim().slice(0, 80);
  const country = (url.searchParams.get('country') ?? '').trim().slice(0, 60);
  const rawNiche = (url.searchParams.get('niche') ?? 'all').trim().toLowerCase() as SearchNiche;
  const niche: SearchNiche = ALLOWED_NICHES.has(rawNiche) ? rawNiche : 'all';
  const customQuery = (url.searchParams.get('query') ?? '').trim().slice(0, 60);
  const rawLimit = Number(url.searchParams.get('limit') ?? '90');
  const limit = Number.isFinite(rawLimit) ? Math.min(160, Math.max(10, Math.floor(rawLimit))) : 90;
  const rawSize = (url.searchParams.get('size') ?? 'pyme').trim().toLowerCase() as SizeFilter;
  const sizeFilter: SizeFilter = ['pyme', 'pequeno', 'mediano', 'grande', 'all'].includes(rawSize)
    ? rawSize
    : 'pyme';
  const latParam = url.searchParams.has('lat') ? Number(url.searchParams.get('lat')) : undefined;
  const lonParam = url.searchParams.has('lon') ? Number(url.searchParams.get('lon')) : undefined;

  try {
    const geo = await resolveCityBbox(city, country, latParam, lonParam);
    const overpassQl = buildOverpassQuery(niche, geo, customQuery);

    const [{ elements, mirrorUsed }, nominatimLeads] = await Promise.all([
      queryOverpassMirrors(overpassQl),
      queryNominatimFallback(niche, customQuery, geo.cityLabel, geo.countryLabel, geo.countryCode),
    ]);

    const mappedOsm: GlobalSearchLeadItem[] = [];
    for (const el of elements) {
      const item = buildElementToLead(el, geo.cityLabel, geo.countryLabel, geo.countryCode);
      if (item) mappedOsm.push(item);
    }

    // Detect repeated brand names across branches (>= 3 occurrences = chain/grande)
    const brandFreq = new Map<string, number>();
    for (const item of [...mappedOsm, ...nominatimLeads]) {
      const k = normalizeNameKey(item.name);
      if (k) brandFreq.set(k, (brandFreq.get(k) ?? 0) + 1);
    }

    // Merge & deduplicate by normalized name + phone / website / ig
    const seenKeys = new Set<string>();
    const deduped: GlobalSearchLeadItem[] = [];

    for (const item of [...mappedOsm, ...nominatimLeads]) {
      const nameKey = normalizeNameKey(item.name);
      const freq = nameKey ? brandFreq.get(nameKey) ?? 1 : 1;
      if (freq >= 3) {
        item.isChain = true;
        item.businessSize = 'grande';
      }
      const phoneKey = item.whatsappNumber || item.phoneTel.replace(/\D/g, '');
      const igKey = item.instagramHandle ?? '';
      const comboKey = nameKey ? `${nameKey}:${item.city.toLowerCase()}` : '';
      const altPhoneKey = phoneKey && phoneKey.length >= 9 ? `ph:${phoneKey}` : '';

      if (comboKey && seenKeys.has(comboKey)) continue;
      if (altPhoneKey && !item.isChain && seenKeys.has(altPhoneKey)) continue;
      if (igKey && seenKeys.has(`ig:${igKey}`)) continue;

      if (comboKey) seenKeys.add(comboKey);
      if (altPhoneKey) seenKeys.add(altPhoneKey);
      if (igKey) seenKeys.add(`ig:${igKey}`);
      deduped.push(item);
    }

    const excludedBigChains = deduped.filter((item) => item.businessSize === 'grande').length;
    const sizeFiltered = deduped.filter((item) => {
      const bSize = item.businessSize ?? (item.isChain ? 'grande' : 'pequeno');
      if (sizeFilter === 'all') return true;
      if (sizeFilter === 'pyme') return bSize === 'pequeno' || bSize === 'mediano';
      return bSize === sizeFilter;
    });

    // Sort: contact-rich independent businesses first
    sizeFiltered.sort((a, b) => scoreContactRichness(b) - scoreContactRichness(a));

    const results = sizeFiltered.slice(0, limit);
    const withoutWeb = results.filter((r) => !r.hasRealWebsite).length;
    const withWeb = results.filter((r) => r.hasRealWebsite).length;
    const smallCount = results.filter((r) => r.businessSize === 'pequeno').length;
    const mediumCount = results.filter((r) => r.businessSize === 'mediano').length;
    const withContact = results.filter(
      (r) =>
        r.hasMobileWhatsApp ||
        Boolean(r.phoneTel) ||
        Boolean(r.email) ||
        Boolean(r.instagramHandle) ||
        Boolean(r.facebookUrl) ||
        Boolean(r.tiktokHandle) ||
        Boolean(r.telegramHandle) ||
        Boolean(r.linkedinUrl)
    ).length;

    metric('api.global_search.duration_ms', Math.round(performance.now() - startedAt), {
      niche,
      outcome: results.length > 0 ? 'hit' : 'empty',
    });
    metric('api.global_search.leads_found', results.length, { niche });

    return Response.json(
      {
        ok: true,
        location: {
          city: geo.cityLabel,
          country: geo.countryLabel,
          countryCode: geo.countryCode,
        },
        niche,
        size: sizeFilter,
        customQuery,
        stats: {
          rawScanned: elements.length + nominatimLeads.length,
          totalReturned: results.length,
          withContact,
          withoutWeb,
          withWeb,
          smallCount,
          mediumCount,
          excludedBigChains: sizeFilter === 'all' ? 0 : excludedBigChains,
          mirrorUsed,
        },
        leads: results,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (error) {
    metric('api.global_search.duration_ms', Math.round(performance.now() - startedAt), {
      niche,
      outcome: 'error',
    });
    const message = error instanceof Error ? error.message : 'Error consultando fuentes globales';
    return Response.json({ ok: false, error: message, leads: [] }, { status: 500 });
  }
}
