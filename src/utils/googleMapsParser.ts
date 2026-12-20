import {
  buildPreviewUrl,
  buildShortPreviewUrl,
  normalizeVenezuelanPhone,
  slugifyBusinessName,
  type PreviewNiche,
} from './previewBuilder.ts';

export type ProspectSource =
  | 'maps'
  | 'instagram'
  | 'tiktok'
  | 'facebook'
  | 'telegram'
  | 'osm'
  | 'nominatim'
  | 'web';

export interface LeadWebAudit {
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

export interface ParsedProspect {
  id: string;
  slug: string;
  normalizedName: string;
  name: string;
  rating: string;
  reviewsCount: string;
  address: string;
  hours: string;
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
  hasMobileWhatsApp: boolean;
  hasWebsite: boolean;
  source?: ProspectSource;
  mapsUrl?: string;
  email?: string;
  websiteUrl?: string;
  bioLinkUrl?: string;
  instagramHandle?: string;
  tiktokHandle?: string;
  facebookUrl?: string;
  facebookHandle?: string;
  telegramHandle?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  xHandle?: string;
  country?: string;
  countryCode?: string;
  city?: string;
  categoryLabel?: string;
  detectedNiche?: PreviewNiche;
  isChain?: boolean;
  businessSize?: 'pequeno' | 'mediano' | 'grande';
  audit?: LeadWebAudit;
  rawBlock: string;
}

export interface ParseResult {
  whatsappLeads: ParsedProspect[];
  otherLeads: ParsedProspect[];
  websiteLeads: ParsedProspect[];
  totalBlocks: number;
  discardedWithWebsite: number;
  duplicatesRemoved: number;
}

const NOISE_LINE_RE =
  /^(patrocinado|resultados?|ordenar|todas|guardar|compartir|cerca|enviar al tel[eé]fono|indicaciones|c[oó]mo llegar|sitio web|agregar|descripci[oó]n general|opiniones|acerca de|fotos|fotos y videos|videos|todo|exterior|interior|peinado|del propietario|agregar fotos y videos|resumen de opiniones|escribir una opini[oó]n|m[aá]s opiniones(?:\s*\(\d+\))?|me gusta|llamada|reservar|en la tienda|compras en tienda|retiros? en (?:la puerta|tienda)|entrega a domicilio|servicios en el lugar|no hay opiniones|sin opiniones|no hay m[aá]s resultados\.?|tu historial de google maps|agregar una etiqueta|sugerir una edici[oó]n|agregar la informaci[oó]n que falta|(?:agregar|a[ñn]adir|add)\s+(?:un\s+)?(?:sitio\s+web|website)|ver m[aá]s horas|horarios de mayor concurrencia|en tiempo real.*|poco concurrido|menos concurrido.*|m[aá]s concurrido.*|servicios|local guide.*|\d+\s+opiniones?(?:\s*[·•]\s*\d+\s+fotos?)?|\d+\s+fotos?|(?:editado\s+)?hace\s+.*|\+\d+|m[aá]s|\d+|·|\u00b7|\s*)$/i;

const WEBSITE_BLOCK_RE =
  /\bsitio\s+web\b|https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com\.ve|com|net|org|ve|io)\b/i;

const MISSING_WEBSITE_CTA_RE =
  /\b(?:agregar|a[ñn]adir|add)\s+(?:un\s+)?(?:sitio\s+web|website)\b/gi;

const MARKDOWN_LINK_LINE_RE = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/;
const GOOGLE_MAPS_URL_RE =
  /^https?:\/\/(?:www\.)?(?:google\.com\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps)/i;

const MAPS_OR_SOCIAL_URL_RE =
  /https?:\/\/(?:www\.|m\.)?(?:google\.com\/maps[^\s)]*|maps\.app\.goo\.gl[^\s)]*|goo\.gl\/maps[^\s)]*|maps\.google\.[^\s)]*|maps\b[^\s)]*|instagram\.com[^\s)]*|facebook\.com[^\s)]*|fb\.com[^\s)]*|fb\.me[^\s)]*|m\.me[^\s)]*|tiktok\.com[^\s)]*|t\.me[^\s)]*|telegram\.me[^\s)]*|wa\.me[^\s)]*|wa\.link[^\s)]*|api\.whatsapp\.com[^\s)]*|linktr\.ee[^\s)]*|bio\.site[^\s)]*|beacons\.ai[^\s)]*|bit\.ly[^\s)]*|taplink\.cc[^\s)]*)|\bapp\.goo\.gl\/[^\s)]+/gi;

const INTL_PHONE_RE =
  /(?:\+|00)(1|3[0-9]|4[0-9]|5[1-8]|6[0-6]|8[1246]|9[0-8]|50[2-7]|59[1-8]|971)[\s.-]?\(?(\d{1,4})\)?[\s.-]?(\d{3,4})[\s.-]?(\d{3,4})(?:[\s.-]?(\d{1,3}))?\b/;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,10}/i;
const URL_ANY_RE = /https?:\/\/[^\s)>"']+/gi;
const SOCIAL_ONLY_HOST_RE =
  /(?:^|\.)(?:instagram\.com|facebook\.com|fb\.com|fb\.me|m\.me|tiktok\.com|linktr\.ee|bio\.site|beacons\.ai|taplink\.cc|wa\.me|api\.whatsapp\.com|wa\.link|t\.me|telegram\.me|youtube\.com|youtu\.be|twitter\.com|x\.com|linkedin\.com|bit\.ly|tinyurl\.com|google\.com|maps\.google\.|maps\.app\.goo\.gl|goo\.gl)$/i;

const WA_LINK_PHONE_RE =
  /(?:wa\.me\/|api\.whatsapp\.com\/send\?[^)\s]*phone=)\+?(\d{10,15})\b/i;

const IG_RESERVED_PATHS = new Set([
  'p',
  'reel',
  'reels',
  'explore',
  'stories',
  'tv',
  'accounts',
  'direct',
  'tags',
  'locations',
]);
const FB_RESERVED_PATHS = new Set([
  'p',
  'pages',
  'groups',
  'watch',
  'posts',
  'videos',
  'share',
  'profile.php',
  'sharer',
  'photo',
  'events',
  'reel',
]);
const TG_RESERVED_PATHS = new Set(['s', 'joinchat', 'share']);

const SOCIAL_URL_ANY_RE =
  /https?:\/\/(?:www\.|m\.)?(?:instagram\.com|tiktok\.com|facebook\.com|t\.me|telegram\.me)\/[^\s)]+/i;
const SOCIAL_BREADCRUMB_RE =
  /^(?:instagram|tiktok|facebook|telegram)\s*(?:·|›|>)\s*\S+/i;
const SOCIAL_SEARCH_NOISE_RE =
  /^(?:saltar al contenido principal|ayuda sobre accesibilidad|accesibilidad|comentarios sobre accesibilidad|idioma|configuraci[oó]n|todos|im[aá]genes|videos|noticias|shopping|maps|m[aá]s|herramientas|resultados de b[uú]squeda|resultados principales|otras personas tambi[eé]n buscan|traducir esta p[aá]gina|ver foto del perfil|seguidores|seguidos|publicaciones|\d+(?:[.,]\d+)?\s*(?:mil|k|m)?\s*seguidores.*|\d+\s+seguidos.*|\d+\s+publicaciones.*)$/i;

const MOBILE_PHONE_RE =
  /(?:\+?58[\s.-]?)?\(?0?(4(?:12|14|16|22|24|26))\)?[\s.-]?(\d{3})[\s.-]?(\d{2})[\s.-]?(\d{2})\b/;
const LANDLINE_PHONE_RE =
  /(?:\+?58[\s.-]?)?\(?0?(2\d{2})\)?[\s.-]?(\d{3})[\s.-]?(\d{2})[\s.-]?(\d{2})\b/;
const RATING_AND_REVIEWS_RE = /\b([1-5][.,]\d)\s*\(([\d.,]+)\)/;
const RATING_ONLY_RE = /^([1-5][.,]\d)$/;
const REVIEWS_ONLY_RE = /^\(([\d.,]+)\)$/;
const RATING_SPLIT_MARKER_RE =
  /^(?:[1-5][.,]\d(?:\s*\([\d.,]+\))?|no hay opiniones|sin opiniones|no reviews)$/i;
const HOURS_RE = /(?:abierto|cerrado|abre\s+a\s+las|cierra\s+a\s+las|\b(?:lun|mar|mi[eé]|jue|vie|s[aá]b|dom)\b|\d{1,2}\s*(?:a\.?m\.?|p\.?m\.?))/i;
const PURE_CATEGORY_RE =
  /^(?:cl[ií]nica\s+dental|consultorio\s+dental|dentista|odont[oó]logo|centro\s+odontol[oó]gico|proveedor\s+de\s+repuestos[^·•]*|tienda\s+de\s+(?:piezas|repuestos)[^·•]*|taller\s+de\s+reparaci[oó]n[^·•]*|taller\s+mec[aá]nico|mercado\s+de\s+autom[oó]viles|automoci[oó]n|importador|tienda\s+de\s+electr[oó]nica|barber[ií]a(?:\s+y\s+peluquer[ií]a)?|barber\s*shop|peluquer[ií]a|sal[oó]n\s+de\s+belleza|sal[oó]n\s+de\s+(?:manicura|u[ñn]as)[^·•]*|centro\s+de\s+est[eé]tica|spa(?:\s+y\s+gimnasio)?|cuidado\s+del\s+cabello|estilista|escuela\s+de\s+peluquer[ií]a|alojamiento|complejo\s+de\s+viviendas|centro\s+comercial|venezolana|nail\s*(?:salon|bar)|beauty\s+salon|tienda\s+de\s+belleza|restaurante)$/i;
const ADDRESS_HINT_RE =
  /(?:av\.?|avenida|calle|\bc\.\s*\d|\bc\.\s+[a-záéíóú]|carrera|vereda|cc\.?|c\.c\.|centro\s+comercial|torre|edif\.?|edificio|local|piso|pb|planta\s+baja|urb\.?|urbanizaci[oó]n|sector|zona|pl\.|plaza|chacao|las\s+mercedes|altamira|caracas|miranda|distrito\s+capital|maracay|valencia|barquisimeto|maracaibo|lecher[ií]a|puerto\s+la\s+cruz|fuerte\s+tiuna|los\s+palos\s+grandes|sabana\s+grande|la\s+candelaria|el\s+rosal|bole[ií]ta)/i;
const PLUS_CODE_RE = /^[A-Z0-9]{4}\+[A-Z0-9]{2,4}\b/i;
const DETAIL_TAIL_CUTOFF_RE =
  /^(?:fotos\s+y\s+videos|horarios\s+de\s+mayor\s+concurrencia|resumen\s+de\s+opiniones|escribir\s+una\s+opini[oó]n|m[aá]s\s+opiniones(?:\s*\(\d+\))?|local\s+guide\s*·)/i;

export function normalizeBusinessName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b(c\.?a\.?|s\.?a\.?|s\.?r\.?l\.?)\b/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function cleanLine(line: string): string {
  return line
    .replace(/[\uE000-\uF8FF\u{F0000}-\u{10FFFF}♿]/gu, ' ')
    .replace(/\s*[·•]\s*(?:v[ií]nculo\s+visitado|visited\s+link)\s*$/i, '')
    .replace(/[\u00b7•]\s*[\u00b7•]/g, '·')
    .replace(/^[\u00b7•\-–—\s]+|[\u00b7•\-–—\s]+$/g, '')
    .trim();
}

function extractSocialContacts(block: string): {
  source?: ProspectSource;
  email?: string;
  websiteUrl?: string;
  bioLinkUrl?: string;
  instagramHandle?: string;
  tiktokHandle?: string;
  facebookUrl?: string;
  facebookHandle?: string;
  telegramHandle?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  xHandle?: string;
} {
  let email: string | undefined;
  let websiteUrl: string | undefined;
  let bioLinkUrl: string | undefined;
  let instagramHandle: string | undefined;
  let tiktokHandle: string | undefined;
  let facebookUrl: string | undefined;
  let facebookHandle: string | undefined;
  let telegramHandle: string | undefined;
  let linkedinUrl: string | undefined;
  let youtubeUrl: string | undefined;
  let xHandle: string | undefined;

  const emailMatch = block.match(EMAIL_RE);
  if (emailMatch && !/\.(png|jpg|jpeg|webp|svg)$/i.test(emailMatch[0])) {
    email = emailMatch[0].toLowerCase();
  }

  const allUrls = block.match(URL_ANY_RE) ?? [];
  for (const rawUrl of allUrls) {
    const cleaned = rawUrl.replace(/[.,;)]+$/, '');
    try {
      const host = new URL(cleaned).hostname.toLowerCase().replace(/^www\.|^m\./, '');
      if (SOCIAL_ONLY_HOST_RE.test(host)) {
        if (/linktr\.ee|bio\.site|beacons\.ai|taplink\.cc/i.test(host)) {
          bioLinkUrl = bioLinkUrl ?? cleaned;
        }
        if (/linkedin\.com/i.test(host) && !linkedinUrl) {
          linkedinUrl = cleaned;
        }
        if (/(?:youtube\.com|youtu\.be)/i.test(host) && !youtubeUrl) {
          youtubeUrl = cleaned;
        }
        if (/(?:twitter\.com|x\.com)/i.test(host) && !xHandle) {
          const xMatch = cleaned.match(/(?:twitter\.com|x\.com)\/([a-zA-Z0-9_]{1,20})/i);
          if (xMatch && !['home', 'explore', 'search', 'share'].includes(xMatch[1].toLowerCase())) {
            xHandle = xMatch[1];
          }
        }
      } else if (!websiteUrl) {
        websiteUrl = cleaned;
      }
    } catch {
      // ignore malformed URL
    }
  }

  const igUrlMatch = block.match(/instagram\.com\/([a-zA-Z0-9._]{2,30})(?:\/|\?|$|\s|\))/i);
  if (igUrlMatch && !IG_RESERVED_PATHS.has(igUrlMatch[1].toLowerCase())) {
    instagramHandle = igUrlMatch[1].replace(/\.$/, '').toLowerCase();
  } else {
    const igCrumb = block.match(/instagram\s*(?:·|›|>)\s*@?([a-zA-Z0-9._]{2,30})/i);
    if (igCrumb && !IG_RESERVED_PATHS.has(igCrumb[1].toLowerCase())) {
      instagramHandle = igCrumb[1].replace(/\.$/, '').toLowerCase();
    } else if (/instagram|seguidores/i.test(block)) {
      const atMatch = block.match(/(?:^|[\s(])@([a-zA-Z0-9._]{2,30})\b/);
      if (atMatch) {
        instagramHandle = atMatch[1].replace(/\.$/, '').toLowerCase();
      }
    }
  }

  const ttUrlMatch = block.match(/tiktok\.com\/@([a-zA-Z0-9._]{2,30})/i);
  if (ttUrlMatch) {
    tiktokHandle = ttUrlMatch[1].replace(/\.$/, '').toLowerCase();
  } else {
    const ttCrumb = block.match(/tiktok\s*(?:·|›|>)\s*@?([a-zA-Z0-9._]{2,30})/i);
    if (ttCrumb) {
      tiktokHandle = ttCrumb[1].replace(/\.$/, '').toLowerCase();
    }
  }

  const fbUrlMatch = block.match(/(https?:\/\/(?:www\.|m\.)?facebook\.com\/[^\s)]+)/i);
  if (fbUrlMatch) {
    facebookUrl = fbUrlMatch[1].replace(/[.,;]+$/, '');
    const slugMatch = facebookUrl.match(/facebook\.com\/([a-zA-Z0-9._-]{2,60})/i);
    if (slugMatch && !FB_RESERVED_PATHS.has(slugMatch[1].toLowerCase())) {
      facebookHandle = slugMatch[1];
    }
  } else {
    const fbCrumb = block.match(/facebook\s*(?:·|›|>)\s*([a-zA-Z0-9._-]{2,60})/i);
    if (fbCrumb && !FB_RESERVED_PATHS.has(fbCrumb[1].toLowerCase())) {
      facebookHandle = fbCrumb[1];
      facebookUrl = `https://www.facebook.com/${fbCrumb[1]}`;
    }
  }

  const tgUrlMatch = block.match(/(?:t\.me|telegram\.me)\/([a-zA-Z0-9_]{3,32})/i);
  if (tgUrlMatch && !TG_RESERVED_PATHS.has(tgUrlMatch[1].toLowerCase())) {
    telegramHandle = tgUrlMatch[1];
  } else {
    const tgCrumb = block.match(/telegram\s*(?:·|›|>)\s*@?([a-zA-Z0-9_]{3,32})/i);
    if (tgCrumb && !TG_RESERVED_PATHS.has(tgCrumb[1].toLowerCase())) {
      telegramHandle = tgCrumb[1];
    }
  }

  let source: ProspectSource | undefined;
  if (instagramHandle) source = 'instagram';
  else if (tiktokHandle) source = 'tiktok';
  else if (facebookUrl || facebookHandle) source = 'facebook';
  else if (telegramHandle) source = 'telegram';

  return {
    ...(source ? { source } : {}),
    ...(email ? { email } : {}),
    ...(websiteUrl ? { websiteUrl } : {}),
    ...(bioLinkUrl ? { bioLinkUrl } : {}),
    ...(instagramHandle ? { instagramHandle } : {}),
    ...(tiktokHandle ? { tiktokHandle } : {}),
    ...(facebookUrl ? { facebookUrl } : {}),
    ...(facebookHandle ? { facebookHandle } : {}),
    ...(telegramHandle ? { telegramHandle } : {}),
    ...(linkedinUrl ? { linkedinUrl } : {}),
    ...(youtubeUrl ? { youtubeUrl } : {}),
    ...(xHandle ? { xHandle } : {}),
  };
}

function cleanSocialSearchTitle(rawTitle: string): string {
  return rawTitle
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\(@[a-zA-Z0-9._]{2,30}\)/g, '')
    .replace(/\s*[•·|–-]\s*(?:fotos y videos de instagram|instagram photos and videos|instagram|tiktok|facebook|telegram|reels).*$/i, '')
    .replace(/\s*-\s*p[aá]gina\s+oficial\b.*$/i, '')
    .replace(/\s*\.\.\.\s*$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function extractPhoneFromBlock(block: string): {
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
  hasMobileWhatsApp: boolean;
} {
  const mobileMatch = block.match(MOBILE_PHONE_RE);
  if (mobileMatch) {
    const normalized = normalizeVenezuelanPhone(
      `${mobileMatch[1]}${mobileMatch[2]}${mobileMatch[3]}${mobileMatch[4]}`
    );
    return {
      phoneDisplay: normalized.display,
      phoneTel: normalized.tel,
      whatsappNumber: normalized.whatsapp,
      hasMobileWhatsApp: normalized.isMobile,
    };
  }

  const waLinkMatch = block.match(WA_LINK_PHONE_RE);
  if (waLinkMatch) {
    const waDigits = waLinkMatch[1];
    if (waDigits.startsWith('58')) {
      const normalized = normalizeVenezuelanPhone(waDigits.slice(2));
      return {
        phoneDisplay: normalized.display,
        phoneTel: normalized.tel,
        whatsappNumber: normalized.whatsapp,
        hasMobileWhatsApp: normalized.isMobile,
      };
    }
    return {
      phoneDisplay: `+${waDigits}`,
      phoneTel: `+${waDigits}`,
      whatsappNumber: waDigits,
      hasMobileWhatsApp: waDigits.length >= 10,
    };
  }

  const intlMatch = block.match(INTL_PHONE_RE);
  if (intlMatch) {
    const rawMatched = intlMatch[0].trim();
    const digits = rawMatched.replace(/^00/, '').replace(/\D/g, '');
    if (digits.length >= 10 && digits.length <= 15) {
      if (digits.startsWith('58')) {
        const local = digits.slice(2).replace(/^0/, '');
        if (/^4(12|14|16|22|24|26)\d{7}$/.test(local)) {
          const normalized = normalizeVenezuelanPhone(local);
          return {
            phoneDisplay: normalized.display,
            phoneTel: normalized.tel,
            whatsappNumber: normalized.whatsapp,
            hasMobileWhatsApp: true,
          };
        }
      }
      const isSpainLandline =
        digits.startsWith('34') && digits.length === 11 && /^[89]/.test(digits.slice(2));
      const isColombiaLandline =
        digits.startsWith('57') && digits.length === 12 && digits.slice(2).startsWith('60');
      const likelyMobile = !isSpainLandline && !isColombiaLandline;
      return {
        phoneDisplay: rawMatched.replace(/\s{2,}/g, ' '),
        phoneTel: `+${digits}`,
        whatsappNumber: likelyMobile ? digits : '',
        hasMobileWhatsApp: likelyMobile,
      };
    }
  }

  const landlineMatch = block.match(LANDLINE_PHONE_RE);
  if (landlineMatch) {
    return {
      phoneDisplay: `0${landlineMatch[1]}-${landlineMatch[2]}${landlineMatch[3]}${landlineMatch[4]}`,
      phoneTel: `+58${landlineMatch[1]}${landlineMatch[2]}${landlineMatch[3]}${landlineMatch[4]}`,
      whatsappNumber: '',
      hasMobileWhatsApp: false,
    };
  }

  return {
    phoneDisplay: 'Sin teléfono',
    phoneTel: '',
    whatsappNumber: '',
    hasMobileWhatsApp: false,
  };
}

function isSocialSearchOrBioText(rawText: string): boolean {
  if (isDetailPanelText(rawText)) return false;
  if (/\bIndicaciones\b/i.test(rawText)) return false;
  if (/^[1-5][.,]\d\s*\(\d+\)\s*$/m.test(rawText)) return false;

  if (SOCIAL_URL_ANY_RE.test(rawText)) return true;
  if (/^(?:instagram|tiktok|facebook|telegram)\s*(?:·|›|>)/im.test(rawText)) return true;
  if (/seguidores/i.test(rawText) && /seguidos/i.test(rawText)) return true;
  return false;
}

function splitSocialBlocks(rawText: string): string[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !SOCIAL_SEARCH_NOISE_RE.test(l));

  if (lines.length === 0) return [];

  const starts: number[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const isAnchor =
      SOCIAL_URL_ANY_RE.test(line) ||
      SOCIAL_BREADCRUMB_RE.test(line) ||
      /^\[[^\]]+\]\(https?:\/\/(?:www\.|m\.)?(?:instagram\.com|tiktok\.com|facebook\.com|t\.me)/i.test(
        line
      );

    if (!isAnchor) continue;

    // Avoid double-splitting inside the same search snippet (URL line right above breadcrumb line)
    if (starts.length > 0) {
      const prevStart = starts[starts.length - 1];
      if (i - prevStart <= 2) continue;
    }

    let candidateStart = i;
    if (
      i > 0 &&
      !SOCIAL_URL_ANY_RE.test(lines[i - 1]) &&
      !SOCIAL_BREADCRUMB_RE.test(lines[i - 1]) &&
      !/^https?:\/\//i.test(lines[i - 1]) &&
      lines[i - 1].length <= 120
    ) {
      candidateStart = i - 1;
    }

    if (starts.length === 0 || candidateStart > starts[starts.length - 1]) {
      starts.push(candidateStart);
    }
  }

  if (starts.length === 0) {
    return [lines.join('\n')];
  }

  const blocks: string[] = [];
  for (let s = 0; s < starts.length; s += 1) {
    const from = starts[s];
    const to = s + 1 < starts.length ? starts[s + 1] : lines.length;
    const slice = lines.slice(from, to).join('\n').trim();
    if (slice.length > 5) {
      blocks.push(slice);
    }
  }

  return blocks;
}

function parseSocialProspectBlocks(rawText: string): ParseResult {
  const rawChunks = splitSocialBlocks(rawText);
  const whatsappLeads: ParsedProspect[] = [];
  const otherLeads: ParsedProspect[] = [];
  const websiteLeads: ParsedProspect[] = [];

  const seenNames = new Set<string>();
  const seenPhones = new Set<string>();
  const seenHandles = new Set<string>();
  const seenSlugs = new Set<string>();
  let duplicatesRemoved = 0;

  for (const block of rawChunks) {
    const social = extractSocialContacts(block);
    const lines = block
      .split(/\r?\n/)
      .map(cleanLine)
      .filter(
        (l) =>
          l.length > 0 &&
          !SOCIAL_SEARCH_NOISE_RE.test(l) &&
          !SOCIAL_BREADCRUMB_RE.test(l)
      );

    if (lines.length === 0) continue;

    let name = '';
    for (const line of lines) {
      if (/^https?:\/\//i.test(line)) continue;
      if (/^\[[^\]]+\]\(https?:\/\//.test(line)) {
        const mdLabel = line.replace(/^\[([^\]]+)\].*$/, '$1');
        const cleaned = cleanSocialSearchTitle(mdLabel);
        if (cleaned.length >= 2) {
          name = cleaned;
          break;
        }
      }
      const cleaned = cleanSocialSearchTitle(line);
      if (cleaned.length >= 2 && /[a-zA-ZÀ-ÿ]{2,}/.test(cleaned)) {
        name = cleaned;
        break;
      }
    }

    if (!name) {
      const handleFallback =
        social.instagramHandle || social.tiktokHandle || social.telegramHandle || social.facebookHandle;
      if (!handleFallback) continue;
      name = handleFallback.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    }

    const phone = extractPhoneFromBlock(block);
    const addressLine = lines.find(
      (l) => !/^https?:\/\//i.test(l) && l !== name && (ADDRESS_HINT_RE.test(l) || /📍/.test(l))
    );
    let address = 'Caracas, Venezuela';
    if (addressLine) {
      const pinMatch = addressLine.match(/📍\s*([^|\n·]+)/);
      address = (pinMatch ? pinMatch[1] : addressLine).slice(0, 90).trim() || 'Caracas, Venezuela';
    }

    const hoursLine = lines.find((l) => !/^https?:\/\//i.test(l) && HOURS_RE.test(l));
    const hours = hoursLine ? hoursLine.slice(0, 70).trim() : 'Lun a Sáb · Horario comercial';

    const handleKey =
      social.instagramHandle || social.tiktokHandle || social.telegramHandle || social.facebookHandle || '';
    const normalizedName = normalizeBusinessName(name);
    const phoneKey = phone.whatsappNumber || (phone.phoneTel ? phone.phoneTel.replace(/\D/g, '') : '');

    if (
      (normalizedName && seenNames.has(normalizedName)) ||
      (phoneKey && seenPhones.has(phoneKey)) ||
      (handleKey && seenHandles.has(handleKey))
    ) {
      duplicatesRemoved += 1;
      continue;
    }

    if (normalizedName) seenNames.add(normalizedName);
    if (phoneKey) seenPhones.add(phoneKey);
    if (handleKey) seenHandles.add(handleKey);

    const baseSlug = slugifyBusinessName(name);
    let slug = baseSlug;
    if (seenSlugs.has(slug)) {
      let suffix = 2;
      while (seenSlugs.has(`${baseSlug}-${suffix}`)) {
        suffix += 1;
      }
      slug = `${baseSlug}-${suffix}`;
    }
    seenSlugs.add(slug);

    const hasWebsite = blockHasRealWebsite(block, name);
    const id = `${normalizedName || 'social'}-${handleKey || phoneKey || whatsappLeads.length + otherLeads.length}`;
    const prospect: ParsedProspect = {
      id,
      slug,
      normalizedName: normalizedName || id,
      name,
      rating: '5.0',
      reviewsCount: '0',
      address,
      hours,
      phoneDisplay: phone.phoneDisplay,
      phoneTel: phone.phoneTel,
      whatsappNumber: phone.whatsappNumber,
      hasMobileWhatsApp: phone.hasMobileWhatsApp,
      hasWebsite,
      ...social,
      source: social.source ?? 'instagram',
      rawBlock: block,
    };

    if (hasWebsite) {
      websiteLeads.push(prospect);
    } else if (phone.hasMobileWhatsApp) {
      whatsappLeads.push(prospect);
    } else {
      otherLeads.push(prospect);
    }
  }

  return {
    whatsappLeads,
    otherLeads,
    websiteLeads,
    totalBlocks: rawChunks.length,
    discardedWithWebsite: websiteLeads.length,
    duplicatesRemoved,
  };
}

function unwrapMarkdownLine(line: string): { text: string; mapsUrl?: string } {
  const match = MARKDOWN_LINK_LINE_RE.exec(line.trim());
  if (!match) {
    return { text: line };
  }
  const cleanLabel = cleanLine(match[1]);
  if (GOOGLE_MAPS_URL_RE.test(match[2])) {
    return { text: cleanLabel, mapsUrl: match[2] };
  }
  return { text: line };
}

function isLikelyCategoryOrNoise(line: string): boolean {
  if (NOISE_LINE_RE.test(line)) return true;
  if (PURE_CATEGORY_RE.test(line)) return true;
  if (RATING_AND_REVIEWS_RE.test(line) || RATING_ONLY_RE.test(line) || REVIEWS_ONLY_RE.test(line)) {
    return true;
  }
  if (/^\$/.test(line) || /^de\s+1\s+a\s+5/i.test(line)) return true;
  if (/^"[^"]+"$/.test(line)) return true; // quoted review snippet
  return false;
}

function blockHasRealWebsite(block: string, businessName: string): boolean {
  const withoutAddWebsiteCta = block.replace(MISSING_WEBSITE_CTA_RE, ' ');
  if (/\bsitio\s+web\b/i.test(withoutAddWebsiteCta)) return true;

  const normalizedTitle = normalizeBusinessName(businessName);
  const rawLines = withoutAddWebsiteCta.split(/\r?\n/).map(cleanLine).filter(Boolean);

  for (const line of rawLines) {
    if (DETAIL_TAIL_CUTOFF_RE.test(line)) break;
    if (/^"/.test(line)) continue;
    if (SOCIAL_BREADCRUMB_RE.test(line)) continue;
    if (normalizedTitle && normalizeBusinessName(line) === normalizedTitle) continue;
    const withoutMapsOrSocial = line
      .replace(MAPS_OR_SOCIAL_URL_RE, ' ')
      .replace(new RegExp(EMAIL_RE.source, 'gi'), ' ')
      .replace(/@[a-zA-Z0-9._]{2,40}/g, ' ');
    if (WEBSITE_BLOCK_RE.test(withoutMapsOrSocial)) {
      return true;
    }
  }

  return false;
}

function isDetailPanelText(rawText: string): boolean {
  return (
    /descripci[oó]n\s+general[\s\S]{0,220}(?:indicaciones|guardar|enviar\s+al\s+tel[eé]fono)/i.test(
      rawText
    ) ||
    /indicaciones\s*\r?\n+[\s\S]{0,120}guardar\s*\r?\n+[\s\S]{0,120}(?:cerca|enviar\s+al\s+tel[eé]fono|compartir)/i.test(
      rawText
    )
  );
}

function stripDetailReviewsTail(rawLines: string[]): string[] {
  let passedShareOrSaveBar = false;
  const out: string[] = [];

  for (const line of rawLines) {
    if (/^(?:guardar|enviar\s+al\s+tel[eé]fono|compartir)$/i.test(line)) {
      passedShareOrSaveBar = true;
    }

    if (DETAIL_TAIL_CUTOFF_RE.test(line)) {
      break;
    }
    if (passedShareOrSaveBar && /^opiniones$/i.test(line)) {
      break;
    }

    out.push(line);
  }

  return out;
}

function isInvalidBusinessName(line: string): boolean {
  if (!/[a-zA-ZÀ-ÿ]{2,}/.test(line)) return true;
  if (PLUS_CODE_RE.test(line)) return true;
  if (/^\d{4}\s*,\s*[a-zA-ZÀ-ÿ]/i.test(line)) return true;
  if (
    /^(?:local\s+guide|hace\s+|editado\s+hace|me\s+gusta|compartir|servicios|opiniones|m[aá]s\s+opiniones|resumen\s+de|agregar\s+|sugerir\s+|tu\s+historial|fotos\s+y\s+videos|descripci[oó]n\s+general|horario)/i.test(
      line
    )
  ) {
    return true;
  }
  if (line.length > 110) return true;
  return false;
}

function findCardStartIndex(rawLines: string[], ratingIdx: number, minIndex: number): number {
  let startIdx = Math.max(minIndex, ratingIdx - 1);
  if (ratingIdx >= 2 && ratingIdx - 2 >= minIndex) {
    const normPrev = normalizeBusinessName(unwrapMarkdownLine(rawLines[ratingIdx - 2]).text);
    const normCurr = normalizeBusinessName(unwrapMarkdownLine(rawLines[ratingIdx - 1]).text);
    if (normPrev && normPrev === normCurr) {
      startIdx = ratingIdx - 2;
    }
  }
  return startIdx;
}

function splitDetailPanels(rawText: string): string[] {
  const allLines = rawText
    .split(/\r?\n/)
    .map(cleanLine)
    .filter((l) => l.length > 0);

  if (allLines.length === 0) return [];

  const panelAnchors: number[] = [];
  for (let i = 0; i < allLines.length; i += 1) {
    const line = allLines[i];
    if (/^descripci[oó]n\s+general$/i.test(line)) {
      panelAnchors.push(i);
      continue;
    }
    if (/^indicaciones$/i.test(line)) {
      const prevAnchor = panelAnchors[panelAnchors.length - 1];
      if (prevAnchor !== undefined && i - prevAnchor <= 12) continue;
      const nearby = allLines.slice(i + 1, i + 7).join('\n');
      if (/\bguardar\b/i.test(nearby) && /\b(?:cerca|compartir|enviar\s+al\s+tel[eé]fono)\b/i.test(nearby)) {
        panelAnchors.push(i);
      }
    }
  }

  if (panelAnchors.length === 0) {
    const trimmed = stripDetailReviewsTail(allLines).join('\n').trim();
    return trimmed ? [trimmed] : [];
  }

  const starts: number[] = [];
  for (let k = 0; k < panelAnchors.length; k += 1) {
    const anchor = panelAnchors[k];
    const minSearch = k === 0 ? 0 : panelAnchors[k - 1] + 5;
    let start = Math.max(minSearch, anchor - 5);

    for (let j = anchor - 1; j >= Math.max(minSearch, anchor - 6); j -= 1) {
      const candidate = allLines[j];
      if (
        DETAIL_TAIL_CUTOFF_RE.test(candidate) ||
        /^(?:compartir|me\s+gusta|agregar\s+|sugerir\s+|tu\s+historial)$/i.test(candidate)
      ) {
        start = j + 1;
        break;
      }
      if (
        !isLikelyCategoryOrNoise(candidate) &&
        !isInvalidBusinessName(candidate) &&
        !HOURS_RE.test(candidate) &&
        !MOBILE_PHONE_RE.test(candidate) &&
        !LANDLINE_PHONE_RE.test(candidate)
      ) {
        start = j;
      }
    }

    if (starts.length === 0 || start > starts[starts.length - 1]) {
      starts.push(start);
    }
  }

  const blocks: string[] = [];
  for (let s = 0; s < starts.length; s += 1) {
    const from = starts[s];
    const to = s + 1 < starts.length ? starts[s + 1] : allLines.length;
    const stripped = stripDetailReviewsTail(allLines.slice(from, to)).join('\n').trim();
    if (stripped.length > 6) {
      blocks.push(stripped);
    }
  }

  return blocks;
}

function splitIntoBusinessBlocks(rawText: string): string[] {
  if (isDetailPanelText(rawText)) {
    return splitDetailPanels(rawText);
  }

  const initialChunks = rawText
    .split(/\bIndicaciones\b/i)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 6);

  const subBlocks: string[] = [];

  for (const chunk of initialChunks) {
    const rawLines = stripDetailReviewsTail(
      chunk
        .split(/\r?\n/)
        .map(cleanLine)
        .filter((l) => l.length > 0)
    );

    if (rawLines.length === 0) continue;

    const ratingAnchors: number[] = [];
    for (let i = 0; i < rawLines.length; i += 1) {
      if (RATING_SPLIT_MARKER_RE.test(rawLines[i])) {
        const lastAnchor = ratingAnchors[ratingAnchors.length - 1];
        if (lastAnchor === undefined || i - lastAnchor >= 2) {
          ratingAnchors.push(i);
        }
      }
    }

    if (ratingAnchors.length === 0) {
      subBlocks.push(rawLines.join('\n'));
      continue;
    }

    if (ratingAnchors.length === 1) {
      const startIdx = findCardStartIndex(rawLines, ratingAnchors[0], 0);
      const trimmedSlice = rawLines.slice(startIdx).join('\n').trim();
      if (trimmedSlice.length > 6) {
        subBlocks.push(trimmedSlice);
      }
      continue;
    }

    const firstStart = findCardStartIndex(rawLines, ratingAnchors[0], 0);
    const starts: number[] = [firstStart];
    for (let k = 1; k < ratingAnchors.length; k += 1) {
      const startIdx = findCardStartIndex(
        rawLines,
        ratingAnchors[k],
        ratingAnchors[k - 1] + 1
      );
      if (startIdx > starts[starts.length - 1]) {
        starts.push(startIdx);
      }
    }

    for (let s = 0; s < starts.length; s += 1) {
      const from = starts[s];
      const to = s + 1 < starts.length ? starts[s + 1] : rawLines.length;
      const slice = rawLines.slice(from, to).join('\n').trim();
      if (slice.length > 6) {
        subBlocks.push(slice);
      }
    }
  }

  return subBlocks;
}

export function parseGoogleMapsText(rawText: string): ParseResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      whatsappLeads: [],
      otherLeads: [],
      websiteLeads: [],
      totalBlocks: 0,
      discardedWithWebsite: 0,
      duplicatesRemoved: 0,
    };
  }

  if (isSocialSearchOrBioText(trimmed)) {
    return parseSocialProspectBlocks(trimmed);
  }

  const rawChunks = splitIntoBusinessBlocks(trimmed);

  const whatsappLeads: ParsedProspect[] = [];
  const otherLeads: ParsedProspect[] = [];
  const websiteLeads: ParsedProspect[] = [];
  const seenNames = new Set<string>();
  const seenPhones = new Set<string>();
  const seenSlugs = new Set<string>();

  let duplicatesRemoved = 0;

  for (const block of rawChunks) {
    let mapsUrl: string | undefined;
    const lines = block
      .split(/\r?\n/)
      .map(cleanLine)
      .map((l) => {
        const unwrapped = unwrapMarkdownLine(l);
        if (unwrapped.mapsUrl && !mapsUrl) {
          mapsUrl = unwrapped.mapsUrl;
        }
        return unwrapped.text;
      })
      .filter((l) => l.length > 0 && !NOISE_LINE_RE.test(l));

    if (lines.length === 0) continue;

    // Extract rating & review count (capture FIRST valid rating & count)
    let rating = '5.0';
    let reviewsCount = /\b(?:no\s+hay\s+opiniones|sin\s+opiniones|no\s+reviews)\b/i.test(block)
      ? '0'
      : '12';
    let hasRating = false;
    let hasCount = false;
    const combinedRatingMatch = block.match(RATING_AND_REVIEWS_RE);
    if (combinedRatingMatch) {
      rating = combinedRatingMatch[1].replace(',', '.');
      reviewsCount = combinedRatingMatch[2];
    } else {
      for (const l of lines) {
        if (!hasRating) {
          const rOnly = l.match(RATING_ONLY_RE);
          if (rOnly) {
            rating = rOnly[1].replace(',', '.');
            hasRating = true;
          }
        }
        if (!hasCount) {
          const cOnly = l.match(REVIEWS_ONLY_RE);
          if (cOnly) {
            reviewsCount = cOnly[1];
            hasCount = true;
          }
        }
      }
    }

    // Extract phone (prioritize Venezuelan mobile numbers & wa.me links for WhatsApp)
    const { phoneDisplay, phoneTel, whatsappNumber, hasMobileWhatsApp } = extractPhoneFromBlock(block);
    const socialContacts = extractSocialContacts(block);

    // Extract name (first clean candidate line that isn't an address, rating, phone or hours)
    let name = '';
    let address = '';
    let fallbackPlusCodeAddress = '';
    let hours = '';

    for (const line of lines) {
      if (isLikelyCategoryOrNoise(line)) continue;
      if (MOBILE_PHONE_RE.test(line) || LANDLINE_PHONE_RE.test(line) || INTL_PHONE_RE.test(line)) {
        // Check if address or hours share the same line separated by ·
        const parts = line.split(/[·|•]/).map((p) => p.trim());
        const hourParts: string[] = [];
        for (const p of parts) {
          if (MOBILE_PHONE_RE.test(p) || LANDLINE_PHONE_RE.test(p) || INTL_PHONE_RE.test(p)) continue;
          if (!address && ADDRESS_HINT_RE.test(p) && !PLUS_CODE_RE.test(p)) {
            address = p;
          } else if (HOURS_RE.test(p)) {
            hourParts.push(p);
          }
        }
        if (!hours && hourParts.length > 0) {
          hours = hourParts.join(' · ');
        }
        continue;
      }

      if (!name) {
        // If first line doesn't look like hours or non-business noise, take it as business name
        if (!HOURS_RE.test(line) && !/^\d{1,3}\s*m$/.test(line) && !isInvalidBusinessName(line)) {
          name = line;
          continue;
        }
      } else if (normalizeBusinessName(line) === normalizeBusinessName(name)) {
        // Skip duplicate title lines pasted from Google Maps
        continue;
      }

      if (!hours && HOURS_RE.test(line)) {
        hours = line.replace(/\s*·\s*$/, '').trim();
        continue;
      }

      if (PLUS_CODE_RE.test(line)) {
        if (!fallbackPlusCodeAddress) {
          fallbackPlusCodeAddress = line;
        }
        continue;
      }

      if (!address && (ADDRESS_HINT_RE.test(line) || /,\s*[A-Za-zÁÉÍÓÚáéíóú]/.test(line))) {
        const parts = line
          .split(/[·|•]/)
          .map((p) => p.trim())
          .filter((p) => p.length > 0 && !PURE_CATEGORY_RE.test(p));
        const addrPart =
          parts.find((p) => ADDRESS_HINT_RE.test(p) && !PLUS_CODE_RE.test(p)) ??
          parts.find((p) => !PLUS_CODE_RE.test(p)) ??
          parts[parts.length - 1];
        if (addrPart && !PURE_CATEGORY_RE.test(addrPart)) {
          address = addrPart.replace(/[·•]\s*$/, '').trim();
        }
      }
    }

    // Fallback name / address / hours
    if (!name || isInvalidBusinessName(name)) continue;
    const hasWebsite = blockHasRealWebsite(block, name);
    const normalizedTargetName = normalizeBusinessName(name);
    if (!address) {
      const fallbackLine = lines.find(
        (l) =>
          l !== name &&
          normalizeBusinessName(l) !== normalizedTargetName &&
          l !== hours &&
          !isLikelyCategoryOrNoise(l) &&
          !MOBILE_PHONE_RE.test(l) &&
          !LANDLINE_PHONE_RE.test(l) &&
          !PLUS_CODE_RE.test(l) &&
          l.length > 6
      );
      address = fallbackLine ?? fallbackPlusCodeAddress ?? 'Caracas, Venezuela';
    }
    if (!hours) {
      hours = 'Lun a Sáb · Horario comercial';
    }

    // Rule 2: Deduplicate by normalized business name OR WhatsApp phone
    const normalizedName = normalizeBusinessName(name);
    const phoneKey = whatsappNumber || (phoneTel ? phoneTel.replace(/\D/g, '') : '');

    if ((normalizedName && seenNames.has(normalizedName)) || (phoneKey && seenPhones.has(phoneKey))) {
      duplicatesRemoved += 1;
      continue;
    }

    if (normalizedName) seenNames.add(normalizedName);
    if (phoneKey) seenPhones.add(phoneKey);

    const baseSlug = slugifyBusinessName(name);
    let slug = baseSlug;
    if (seenSlugs.has(slug)) {
      let suffix = 2;
      while (seenSlugs.has(`${baseSlug}-${suffix}`)) {
        suffix += 1;
      }
      slug = `${baseSlug}-${suffix}`;
    }
    seenSlugs.add(slug);

    const id = `${normalizedName || 'lead'}-${phoneKey || whatsappLeads.length + otherLeads.length + websiteLeads.length}`;
    const prospect: ParsedProspect = {
      id,
      slug,
      normalizedName: normalizedName || id,
      name,
      rating,
      reviewsCount,
      address,
      hours,
      phoneDisplay,
      phoneTel,
      whatsappNumber,
      hasMobileWhatsApp,
      hasWebsite,
      detectedNiche: detectNicheFromGoogleMaps(block) ?? undefined,
      source: socialContacts.source ?? 'maps',
      ...socialContacts,
      ...(mapsUrl ? { mapsUrl } : {}),
      rawBlock: block,
    };

    if (hasWebsite) {
      websiteLeads.push(prospect);
    } else if (hasMobileWhatsApp) {
      whatsappLeads.push(prospect);
    } else {
      otherLeads.push(prospect);
    }
  }

  return {
    whatsappLeads,
    otherLeads,
    websiteLeads,
    totalBlocks: rawChunks.length,
    discardedWithWebsite: websiteLeads.length,
    duplicatesRemoved,
  };
}

export function detectNicheFromGoogleMaps(rawText: string): PreviewNiche | null {
  const sample = rawText.slice(0, 4500);
  if (!sample.trim()) return null;

  if (/\b(?:barber[ií]a|barber\s*shop)\b/i.test(sample)) {
    return 'barberia';
  }
  if (
    /\b(?:sal[oó]n\s+de\s+belleza|sal[oó]n\s+de\s+(?:manicura|u[ñn]as)|nail\s*(?:bar|salon)|u[ñn]as\s+acr[ií]licas|cirug[ií]a\s+capilar|keratina|peluquer[ií]a|centro\s+de\s+est[eé]tica)\b/i.test(
      sample
    )
  ) {
    return 'salon';
  }
  if (
    /\b(?:cl[ií]nica\s+dental|odontolog[ií]a|odont[oó]logo|dentista|consultorio\s+dental|ortodoncia)\b/i.test(
      sample
    )
  ) {
    return 'salud';
  }
  if (
    /\b(?:repuestos\s+para\s+autom[oó]viles|piezas\s+de\s+autom[oó]vil|taller\s+mec[aá]nico|taller\s+de\s+reparaci[oó]n\s+de\s+autom[oó]viles|autopartes|autorepuestos|auto\s+repuestos)\b/i.test(
      sample
    )
  ) {
    return 'automotriz';
  }
  if (
    /\b(?:aire\s+acondicionado|refrigeraci[oó]n|servicio\s+t[eé]cnico|reparaci[oó]n\s+de\s+electrodom[eé]sticos)\b/i.test(
      sample
    )
  ) {
    return 'tecnico';
  }
  if (
    /\b(?:pasteler[ií]a|tortas?|cakes?|cupcakes?|dulcer[ií]a|postres?|agridulce)\b/i.test(
      sample
    )
  ) {
    return 'pasteleria';
  }
  if (/\b(?:reposter[ií]a|galletas?|cookies?|brownies?|brookies?)\b/i.test(sample)) {
    return 'reposteria';
  }
  if (
    /\b(?:academia\s+de\s+f[uú]tbol|escuela\s+de\s+f[uú]tbol|club\s+de\s+f[uú]tbol|f[uú]tbol\s+(?:juvenil|formativo|femenino|infantil|base)|torneos?\s+(?:de\s+)?f[uú]tbol|semilleros?(?:\s+de\s+f[uú]tbol)?|asociaci[oó]n\s+de\s+f[uú]tbol|liga\s+de\s+f[uú]tbol)\b/i.test(
      sample
    )
  ) {
    return 'futbol';
  }
  if (
    /\b(?:fundaci[oó]n|organizaci[oó]n\s+no\s+gubernamental|\bong\b|asociaci[oó]n\s+civil|beneficencia|refugio\s+de\s+animales|ayuda\s+humanitaria)\b/i.test(
      sample
    )
  ) {
    return 'fundacion';
  }
  if (
    /\b(?:restaurante|restaurant|pizzer[ií]a|hamburgueser[ií]a|parrilla|cafeter[ií]a|comida\s+r[aá]pida)\b/i.test(
      sample
    )
  ) {
    return 'gastronomia';
  }

  return null;
}

export function computeLeadVariantIndex(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % 5;
}

export function buildProspectWhatsAppPitch(opts: {
  prospect: ParsedProspect;
  previewUrl: string;
  priceUsd?: number;
  includePrice?: boolean;
  includeClosingHook: boolean;
  closingHookText: string;
  variantIndex?: number;
}): string {
  const {
    prospect,
    previewUrl,
    priceUsd = 150,
    includePrice = false,
    includeClosingHook,
    closingHookText,
    variantIndex = 0,
  } = opts;

  const idx = Math.abs(variantIndex) % 5;
  const greetings = [
    `Buenas tardes, equipo de *${prospect.name}* 👋`,
    `Saludos cordiales, equipo de *${prospect.name}* 👋`,
    `Hola, ¿cómo están? Equipo de *${prospect.name}* 👋`,
    `Qué tal, amigos de *${prospect.name}* 👋`,
    `Un saludo al equipo de *${prospect.name}* 👋`,
  ];

  const hasReviews = prospect.reviewsCount !== '0' && prospect.reviewsCount.trim().length > 0;
  const reputationLines = hasReviews
    ? [
        `Vi su excelente reputación en Google Maps (${prospect.rating}⭐ con ${prospect.reviewsCount} opiniones), pero noté que aún no cuentan con una página web propia para captar más clientes directos desde el teléfono.`,
        `Estaba revisando negocios destacados en Google Maps (${prospect.rating}⭐ y ${prospect.reviewsCount} reseñas) y vi que todavía no tienen una página web propia conectada directo a su WhatsApp.`,
        `Noté que tienen muy buenas referencias en Google Maps (${prospect.rating}⭐ con ${prospect.reviewsCount} opiniones), pero aún les falta su propia página web para convertir esas búsquedas en clientes diarios.`,
        `Me encontré con su ficha en Google Maps (${prospect.rating}⭐ · ${prospect.reviewsCount} reseñas) y quise hacerles una muestra visual para que aprovechen mejor todo ese tráfico hacia su WhatsApp.`,
        `Vi las excelentes reseñas que tienen en Google Maps (${prospect.rating}⭐ con ${prospect.reviewsCount} comentarios) y preparé una muestra rápida de cómo se vería su propia página web profesional.`,
      ]
    : [
        `Vi su ficha en Google Maps y noté que aún no cuentan con una página web propia para captar más clientes directos desde el teléfono.`,
        `Estaba revisando negocios locales en Google Maps y vi que todavía no tienen una página web propia conectada directo a su WhatsApp.`,
        `Noté su ubicación en Google Maps y quise prepararles una muestra de página web profesional para convertir esas búsquedas en citas directas por WhatsApp.`,
        `Me encontré con su perfil en Google Maps y armé una muestra visual para que reciban reservas y consultas directo en su WhatsApp.`,
        `Preparé una muestra rápida de cómo se vería la página web profesional de su negocio conectada directo a su WhatsApp.`,
      ];

  const introLines = [
    `Les diseñé sin compromiso esta vista previa funcional ya personalizada con su nombre, dirección y botón directo a su WhatsApp:`,
    `Sin compromiso alguno, les armé esta vista previa funcional lista para móvil con su nombre, dirección y contacto directo:`,
    `Les dejo sin compromiso esta propuesta funcional pensada para su negocio y lista para abrir en cualquier teléfono:`,
    `Aquí pueden ver cómo quedaría su página web funcional con su nombre, ubicación y contacto directo por WhatsApp:`,
    `Les comparto esta vista previa ya adaptada a su negocio para que la prueben desde su propio teléfono:`,
  ];

  let hookLine: string;
  if (includePrice) {
    hookLine = includeClosingHook
      ? `Si les gusta cómo quedó, podemos activarla con ${closingHookText.trim()} por una inversión única de *$${priceUsd} USD*.\n¿Qué les parece?`
      : `Si les gusta cómo quedó, podemos activarla lista para recibir clientes por una inversión única de *$${priceUsd} USD*.\n¿Qué les parece?`;
  } else {
    const softCtas = [
      includeClosingHook
        ? `Si les gusta cómo quedó, podemos activarla con ${closingHookText.trim()}. ¿Les gustaría que les pase los detalles?`
        : `Si les gusta cómo quedó, podemos activarla lista para recibir clientes directo en su WhatsApp. ¿Les gustaría que les pase los detalles?`,
      includeClosingHook
        ? `Si les gusta la idea, podemos activarla con ${closingHookText.trim()}. Con gusto les explico cómo funciona.`
        : `Si les gusta la idea, con gusto les explico cómo activarla para que empiecen a recibir consultas por aquí.`,
      includeClosingHook
        ? `Podemos dejarla lista con ${closingHookText.trim()}. ¿Me avisan qué les pareció?`
        : `Podemos adaptarla al 100% para su negocio. ¿Me avisan qué les pareció?`,
      includeClosingHook
        ? `Si desean ajustarle algo o activarla con ${closingHookText.trim()}, me escriben por aquí sin problema.`
        : `Si quieren ajustarle cualquier detalle o ver cómo activarla, me escriben por aquí con confianza.`,
      includeClosingHook
        ? `¿Les interesa ver cómo quedaría ya con ${closingHookText.trim()}?`
        : `¿Les gustaría ver cómo quedaría personalizada con sus fotos reales y su dominio propio?`,
    ];
    hookLine = softCtas[idx];
  }

  return [
    greetings[idx],
    ``,
    reputationLines[idx],
    ``,
    introLines[idx],
    `👉 ${previewUrl}`,
    ``,
    hookLine,
  ].join('\n');
}

export function buildSocialDmPitch(opts: {
  prospect: ParsedProspect;
  previewUrl: string;
  step: 'hook' | 'demo';
  platform?: 'instagram' | 'tiktok' | 'facebook' | 'telegram';
  includeClosingHook: boolean;
  closingHookText: string;
  priceUsd?: number;
  includePrice?: boolean;
  variantIndex?: number;
}): string {
  const {
    prospect,
    previewUrl,
    step,
    platform = 'instagram',
    includeClosingHook,
    closingHookText,
    priceUsd = 150,
    includePrice = false,
    variantIndex = 0,
  } = opts;

  const idx = Math.abs(variantIndex) % 5;
  const platformLabel =
    platform === 'tiktok'
      ? 'TikTok'
      : platform === 'facebook'
        ? 'Facebook'
        : platform === 'telegram'
          ? 'Telegram'
          : 'Instagram';

  if (step === 'hook') {
    const hookVariants = [
      `Hola, equipo de ${prospect.name} 👋 Vi su perfil en ${platformLabel} y me encantó su trabajo. Les diseñé sin compromiso una vista previa de cómo se vería su propia página web con reservas directo a su WhatsApp. ¿Se las puedo pasar por aquí para que la vean?`,
      `Saludos, amigos de ${prospect.name} 👋 Estaba viendo su cuenta en ${platformLabel} y noté que aún no tienen web propia para captar clientes desde Google. Les armé una muestra personalizada lista para teléfono. ¿Les gustaría ver el enlace?`,
      `Hola ${prospect.name} ✨ Vi lo bien que trabajan por ${platformLabel}. Como desarrollador web, preparé sin costo ni compromiso una propuesta funcional con sus servicios y botón directo a WhatsApp. ¿Me confirman si se las paso?`,
      `Qué tal, equipo de ${prospect.name} 👋 Les escribo rápido porque ya dejé armada una muestra web con el nombre y ubicación de su negocio para que reciban más citas por WhatsApp. ¿Les interesa echarle un vistazo?`,
      `Buenas tardes, gente de ${prospect.name} 👋 Vi su perfil aquí en ${platformLabel} y les diseñé un prototipo de página web optimizada para móvil. ¿Se los envío por aquí para que me den su opinión?`,
    ];
    return hookVariants[idx];
  }

  const deliveryIntros = [
    `¡Genial! Aquí tienen la vista previa personalizada de ${prospect.name}:`,
    `Perfecto, aquí está el enlace de la propuesta web para ${prospect.name}:`,
    `Aquí la tienen lista para probar desde el teléfono:`,
    `Con gusto, este es el demo funcional de ${prospect.name}:`,
    `Aquí les dejo la muestra que armé para ${prospect.name}:`,
  ];

  const hookLine = includePrice
    ? includeClosingHook
      ? `Si les gusta, la activamos con ${closingHookText.trim()} por una inversión única de $${priceUsd} USD. ¿Qué les pareció?`
      : `Si les gusta, podemos activarla lista para recibir clientes por $${priceUsd} USD pago único. ¿Qué les pareció?`
    : includeClosingHook
      ? `Si les gusta cómo quedó, podemos activarla con ${closingHookText.trim()}. ¿Qué les pareció?`
      : `Pueden probar todos los botones y avisarme si desean activarla con sus fotos reales y dominio propio.`;

  return [deliveryIntros[idx], `👉 ${previewUrl}`, ``, hookLine].join('\n');
}

export const VENEZUELA_ZONES: readonly string[] = [
  'Caracas',
  'Las Mercedes Caracas',
  'Chacao Caracas',
  'Altamira Caracas',
  'Sabana Grande Caracas',
  'Valencia',
  'Maracay',
  'Lechería',
  'Barquisimeto',
  'Maracaibo',
];

export const NICHE_DISCOVERY_KEYWORDS: Record<
  PreviewNiche,
  { label: string; queryTerm: string }
> = {
  barberia: { label: 'Barberías', queryTerm: 'barberia' },
  salon: { label: 'Salones / Uñas / Keratina', queryTerm: '"salon de belleza" OR "manicure" OR "peluqueria"' },
  salud: { label: 'Odontología / Clínicas', queryTerm: '"clinica dental" OR odontologia' },
  automotriz: { label: 'Repuestos / Talleres', queryTerm: '"repuestos" OR "taller mecanico"' },
  tecnico: { label: 'Aires / Servicio Técnico', queryTerm: '"aire acondicionado" OR "refrigeracion"' },
  gastronomia: { label: 'Restaurantes / Comida', queryTerm: 'restaurante OR hamburguesas OR pizza' },
  pasteleria: { label: 'Pastelería / Tortas / Postres', queryTerm: '"pasteleria" OR "tortas personalizadas" OR "postres"' },
  reposteria: { label: 'Repostería / Galletas NY', queryTerm: '"reposteria" OR "galletas" OR "cookies" OR "brownies"' },
  fundacion: { label: 'Fundaciones / ONG / Rescate', queryTerm: '"fundacion" OR "ong" OR "asociacion civil" OR "rescate animal"' },
  futbol: { label: 'Fútbol / Academias / Clubes', queryTerm: '"academia de futbol" OR "escuela de futbol" OR "club de futbol" OR "futbol juvenil"' },
};

export type DiscoveryPlatform =
  | 'ig-wa'
  | 'ig'
  | 'tiktok'
  | 'facebook'
  | 'telegram'
  | 'linkedin'
  | 'email'
  | 'google-local';

export function buildSocialDiscoveryUrl(
  platform: DiscoveryPlatform,
  niche: PreviewNiche | 'all',
  zone: string,
  options?: { countryCode?: string; customKeyword?: string }
): string {
  const cleanZone = zone.trim() || 'Caracas';
  const cc = (options?.countryCode ?? '').toUpperCase();
  const isVenezuela = !cc || cc === 'VE' || /venezuela|caracas|valencia|maracay|maracaibo|barquisimeto|barinas|lecher[ií]a|guacara/i.test(cleanZone);
  const custom = (options?.customKeyword ?? '').trim();
  const term = custom
    ? `"${custom}"`
    : niche === 'all'
      ? '("clinica" OR "taller" OR "barberia" OR "restaurante" OR "inmobiliaria" OR "abogados")'
      : `(${NICHE_DISCOVERY_KEYWORDS[niche]?.queryTerm || 'negocio'})`;

  const phoneFilter = isVenezuela
    ? '("0412" OR "0414" OR "0424" OR "0416" OR "0426" OR "wa.me")'
    : '("whatsapp" OR "wa.me" OR "citas" OR "contacto" OR "tel")';

  switch (platform) {
    case 'ig-wa': {
      const q = `site:instagram.com ${term} "${cleanZone}" ${phoneFilter} -inurl:/p/ -inurl:/reel/`;
      return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
    }
    case 'ig': {
      const q = `site:instagram.com ${term} "${cleanZone}" -inurl:/p/ -inurl:/reel/ -inurl:/explore/`;
      return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
    }
    case 'tiktok': {
      const q = `site:tiktok.com/@ ${term} "${cleanZone}"`;
      return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
    }
    case 'facebook': {
      const q = `site:facebook.com ${term} "${cleanZone}" ${phoneFilter} -inurl:/posts/ -inurl:/videos/`;
      return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
    }
    case 'telegram': {
      const q = `site:t.me ${term} "${cleanZone}"`;
      return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
    }
    case 'linkedin': {
      const q = `site:linkedin.com/company ${term} "${cleanZone}"`;
      return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
    }
    case 'email': {
      const q = `${term} "${cleanZone}" ("@gmail.com" OR "contacto@" OR "info@")`;
      return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
    }
    case 'google-local': {
      const cleanPlainTerm = term.replace(/[()"]/g, '').replace(/\s+OR\s+/g, ' ');
      return `https://www.google.com/search?tbm=lcl&q=${encodeURIComponent(
        `${cleanPlainTerm} ${cleanZone}`
      )}`;
    }
  }
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export interface CsvLeadExtraMeta {
  aiScore?: number;
  segmentLabel?: string;
  businessSize?: string;
  recommendedOffer?: string;
  aiReasons?: string;
}

export function exportLeadsToCsv(
  leads: ParsedProspect[],
  niche: PreviewNiche,
  origin: string,
  priceUsd: number,
  contactedMap: Record<string, boolean>,
  includeClosingHook: boolean,
  closingHookText: string,
  shortSlugsMap?: Record<string, string>,
  includePrice = false,
  extraMetaMap?: Record<string, CsvLeadExtraMeta>
): string {
  const headers = [
    'Nombre',
    'Tamaño',
    'Score IA',
    'Segmento',
    'Oferta Recomendada',
    'Por qué contactar',
    'Estado',
    'Origen',
    'Tiene Web',
    'Sitio Web',
    'Email',
    'Rating',
    'Reseñas',
    'Teléfono',
    'WhatsApp',
    'Instagram',
    'TikTok',
    'Facebook',
    'Telegram',
    'LinkedIn',
    'Dirección',
    'País',
    'Horario',
    'Nicho',
    'Link Demo',
    'Link WhatsApp Listo',
  ];

  const rows = leads.map((lead) => {
    const effectiveNiche = lead.detectedNiche ?? niche;
    const publishedSlug = shortSlugsMap?.[lead.id];
    const previewUrl = publishedSlug
      ? buildShortPreviewUrl(origin, publishedSlug)
      : buildPreviewUrl(origin, {
          n: lead.name,
          t: lead.phoneDisplay,
          d: lead.address,
          r: lead.rating,
          c: lead.reviewsCount,
          h: lead.hours,
          nicho: effectiveNiche,
        });
    const pitch = buildProspectWhatsAppPitch({
      prospect: lead,
      previewUrl,
      priceUsd,
      includePrice,
      includeClosingHook,
      closingHookText,
    });
    const waUrl = lead.whatsappNumber
      ? `https://api.whatsapp.com/send?phone=${lead.whatsappNumber}&text=${encodeURIComponent(pitch)}`
      : '';
    const status = contactedMap[lead.id] ? 'Contactado' : 'Pendiente';
    const meta = extraMetaMap?.[lead.id];

    return [
      lead.name,
      meta?.businessSize ?? lead.businessSize ?? '',
      meta?.aiScore !== undefined ? String(meta.aiScore) : '',
      meta?.segmentLabel ?? (lead.hasWebsite ? 'Con Web / Upsell' : lead.hasMobileWhatsApp ? 'Sin Web + WhatsApp' : 'Sin Web / Otros'),
      meta?.recommendedOffer ?? '',
      meta?.aiReasons ?? '',
      status,
      lead.source ?? 'maps',
      lead.hasWebsite ? 'Sí' : 'No',
      lead.websiteUrl ?? lead.bioLinkUrl ?? '',
      lead.email ?? '',
      lead.rating,
      lead.reviewsCount,
      lead.phoneDisplay,
      lead.whatsappNumber,
      lead.instagramHandle ? `@${lead.instagramHandle}` : '',
      lead.tiktokHandle ? `@${lead.tiktokHandle}` : '',
      lead.facebookUrl ?? '',
      lead.telegramHandle ? `@${lead.telegramHandle}` : '',
      lead.linkedinUrl ?? '',
      lead.address,
      lead.country ?? '',
      lead.hours,
      effectiveNiche,
      previewUrl,
      waUrl,
    ]
      .map((cell) => escapeCsvCell(cell))
      .join(',');
  });

  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}

export const SAMPLE_GOOGLE_MAPS_DUMP = `Centro Odontológico Altamira Smile
4,9 (86)
Clínica dental · Av. Luis Roche, Torre Altamira, Chacao, Caracas
Abierto · Cierra a las 6:00 p.m. · 0414-2289911
"Excelente atención y sin dolor"
Indicaciones

Clínica Dental Sonrisa Perfecta (Con Web)
4,8 (120)
Clínica dental · Las Mercedes, Caracas
Abierto · 0412-5551122
Sitio web
Indicaciones

Odontología Integral Chacao Care
5,0 (42)
Consultorio dental · Av. Francisco de Miranda, Edif. Galipán, Chacao, Caracas
Lun a Sáb 8:00 a.m. a 5:30 p.m. · +58 424-1843309
Indicaciones

Centro Odontológico Altamira Smile
4,9 (86)
Clínica dental · Av. Luis Roche, Chacao, Caracas
0414-2289911
Indicaciones

Clínica Dental Los Palos Grandes
4,7 (31)
Dentista · 3ra Transversal de Los Palos Grandes, Caracas
Abierto · Cierra a las 5:00 p.m. · 0212-2854410
Indicaciones

Estética Dental El Rosal Plus
4,9 (64)
Clínica dental · Calle Guaicaipuro, El Rosal, Caracas
Abierto de Lun a Sáb · 0412-9017745
Indicaciones`;
