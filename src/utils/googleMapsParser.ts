import {
  buildPreviewUrl,
  buildShortPreviewUrl,
  normalizeVenezuelanPhone,
  slugifyBusinessName,
  type PreviewNiche,
} from './previewBuilder.ts';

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
  rawBlock: string;
}

export interface ParseResult {
  whatsappLeads: ParsedProspect[];
  otherLeads: ParsedProspect[];
  totalBlocks: number;
  discardedWithWebsite: number;
  duplicatesRemoved: number;
}

const NOISE_LINE_RE =
  /^(patrocinado|resultados?|ordenar|todas|guardar|compartir|cerca|enviar al tel[eé]fono|indicaciones|c[oó]mo llegar|sitio web|agregar|descripci[oó]n general|opiniones|acerca de|fotos|videos|todo|interior|del propietario|llamada|reservar|en la tienda|retiros en la puerta|entrega a domicilio|·|\u00b7|\s*)$/i;

const WEBSITE_BLOCK_RE =
  /\bsitio\s+web\b|https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com\.ve|com|net|org|ve|io|co)\b/i;

const MOBILE_PHONE_RE = /(?:\+?58[\s.-]?)?0?(4(?:12|14|16|24|26))[\s.-]?(\d{3})[\s.-]?(\d{4})\b/;
const LANDLINE_PHONE_RE = /(?:\+?58[\s.-]?)?0?(2\d{2})[\s.-]?(\d{3})[\s.-]?(\d{4})\b/;
const RATING_AND_REVIEWS_RE = /\b([1-5][.,]\d)\s*\(([\d.,]+)\)/;
const RATING_ONLY_RE = /^([1-5][.,]\d)$/;
const REVIEWS_ONLY_RE = /^\(([\d.,]+)\)$/;
const HOURS_RE = /(?:abierto|cerrado|abre\s+a\s+las|cierra\s+a\s+las|\b(?:lun|mar|mi[eé]|jue|vie|s[aá]b|dom)\b|\d{1,2}\s*(?:a\.?m\.?|p\.?m\.?))/i;
const PURE_CATEGORY_RE = /^(?:cl[ií]nica\s+dental|consultorio\s+dental|dentista|odont[oó]logo|centro\s+odontol[oó]gico|tienda\s+de\s+repuestos(?:\s+para\s+autom[oó]viles)?|taller\s+mec[aá]nico|barber[ií]a|peluquer[ií]a|restaurante)$/i;
const ADDRESS_HINT_RE =
  /(?:av\.?|avenida|calle|carrera|vereda|cc\.?|c\.c\.|centro\s+comercial|torre|edif\.?|edificio|local|piso|pb|planta\s+baja|urb\.?|urbanizaci[oó]n|sector|zona|pl\.|plaza|chacao|las\s+mercedes|altamira|caracas|miranda|distrito\s+capital|maracay|valencia|barquisimeto|maracaibo|lecher[ií]a|puerto\s+la\s+cruz|fuerte\s+tiuna|los\s+palos\s+grandes|sabana\s+grande|la\s+candelaria|el\s+rosal|bole[ií]ta)/i;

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
    .replace(/[\uE000-\uF8FF♿]/g, ' ')
    .replace(/[\u00b7•]\s*[\u00b7•]/g, '·')
    .replace(/^[\u00b7•\-–—\s]+|[\u00b7•\-–—\s]+$/g, '')
    .trim();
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

export function parseGoogleMapsText(rawText: string): ParseResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      whatsappLeads: [],
      otherLeads: [],
      totalBlocks: 0,
      discardedWithWebsite: 0,
      duplicatesRemoved: 0,
    };
  }

  // Split primarily on "Indicaciones" (Google Maps result delimiter)
  const rawChunks = trimmed
    .split(/\bIndicaciones\b/i)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 10);

  const whatsappLeads: ParsedProspect[] = [];
  const otherLeads: ParsedProspect[] = [];
  const seenNames = new Set<string>();
  const seenPhones = new Set<string>();
  const seenSlugs = new Set<string>();

  let discardedWithWebsite = 0;
  let duplicatesRemoved = 0;

  for (const block of rawChunks) {
    // Rule 1: Discard any business that already has a website
    if (WEBSITE_BLOCK_RE.test(block)) {
      discardedWithWebsite += 1;
      continue;
    }

    const lines = block
      .split(/\r?\n/)
      .map(cleanLine)
      .filter((l) => l.length > 0 && !NOISE_LINE_RE.test(l));

    if (lines.length === 0) continue;

    // Extract rating & review count
    let rating = '5.0';
    let reviewsCount = '12';
    const combinedRatingMatch = block.match(RATING_AND_REVIEWS_RE);
    if (combinedRatingMatch) {
      rating = combinedRatingMatch[1].replace(',', '.');
      reviewsCount = combinedRatingMatch[2];
    } else {
      for (const l of lines) {
        const rOnly = l.match(RATING_ONLY_RE);
        if (rOnly) rating = rOnly[1].replace(',', '.');
        const cOnly = l.match(REVIEWS_ONLY_RE);
        if (cOnly) reviewsCount = cOnly[1];
      }
    }

    // Extract phone (prioritize Venezuelan mobile numbers for WhatsApp)
    const mobileMatch = block.match(MOBILE_PHONE_RE);
    const landlineMatch = block.match(LANDLINE_PHONE_RE);

    let phoneDisplay = 'Sin teléfono';
    let phoneTel = '';
    let whatsappNumber = '';
    let hasMobileWhatsApp = false;

    if (mobileMatch) {
      const normalized = normalizeVenezuelanPhone(`${mobileMatch[1]}${mobileMatch[2]}${mobileMatch[3]}`);
      phoneDisplay = normalized.display;
      phoneTel = normalized.tel;
      whatsappNumber = normalized.whatsapp;
      hasMobileWhatsApp = normalized.isMobile;
    } else if (landlineMatch) {
      phoneDisplay = `0${landlineMatch[1]}-${landlineMatch[2]}${landlineMatch[3]}`;
      phoneTel = `+58${landlineMatch[1]}${landlineMatch[2]}${landlineMatch[3]}`;
    }

    // Extract name (first clean candidate line that isn't an address, rating, phone or hours)
    let name = '';
    let address = '';
    let hours = '';

    for (const line of lines) {
      if (isLikelyCategoryOrNoise(line)) continue;
      if (MOBILE_PHONE_RE.test(line) || LANDLINE_PHONE_RE.test(line)) {
        // Check if address or hours share the same line separated by ·
        const parts = line.split(/[·|•]/).map((p) => p.trim());
        const hourParts: string[] = [];
        for (const p of parts) {
          if (MOBILE_PHONE_RE.test(p) || LANDLINE_PHONE_RE.test(p)) continue;
          if (!address && ADDRESS_HINT_RE.test(p)) {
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
        // If first line doesn't look like hours or pure address, take it as business name
        if (!HOURS_RE.test(line) && !/^\d{1,3}\s*m$/.test(line)) {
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

      if (!address && (ADDRESS_HINT_RE.test(line) || /,\s*[A-Za-zÁÉÍÓÚáéíóú]/.test(line))) {
        const parts = line
          .split(/[·|•]/)
          .map((p) => p.trim())
          .filter((p) => p.length > 0 && !PURE_CATEGORY_RE.test(p));
        const addrPart = parts.find((p) => ADDRESS_HINT_RE.test(p)) ?? parts[parts.length - 1];
        if (addrPart && !PURE_CATEGORY_RE.test(addrPart)) {
          address = addrPart.replace(/[·•]\s*$/, '').trim();
        }
      }
    }

    // Fallback name / address / hours
    if (!name) continue;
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
          l.length > 6
      );
      address = fallbackLine ?? 'Caracas, Venezuela';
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

    const id = `${normalizedName || 'lead'}-${phoneKey || whatsappLeads.length + otherLeads.length}`;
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
      rawBlock: block,
    };

    if (hasMobileWhatsApp) {
      whatsappLeads.push(prospect);
    } else {
      otherLeads.push(prospect);
    }
  }

  return {
    whatsappLeads,
    otherLeads,
    totalBlocks: rawChunks.length,
    discardedWithWebsite,
    duplicatesRemoved,
  };
}

export function buildProspectWhatsAppPitch(opts: {
  prospect: ParsedProspect;
  previewUrl: string;
  priceUsd?: number;
  includePrice?: boolean;
  includeClosingHook: boolean;
  closingHookText: string;
}): string {
  const {
    prospect,
    previewUrl,
    priceUsd = 170,
    includePrice = false,
    includeClosingHook,
    closingHookText,
  } = opts;

  let hookLine: string;
  if (includePrice) {
    hookLine = includeClosingHook
      ? `Si les gusta cómo quedó, podemos activarla con ${closingHookText.trim()} por una inversión única de *$${priceUsd} USD*.\n¿Qué les parece?`
      : `Si les gusta cómo quedó, podemos activarla lista para recibir clientes por una inversión única de *$${priceUsd} USD*.\n¿Qué les parece?`;
  } else {
    hookLine = includeClosingHook
      ? `Si les gusta cómo quedó, podemos activarla con ${closingHookText.trim()}. ¿Les gustaría que les pase los detalles?`
      : `Si les gusta cómo quedó, podemos activarla lista para recibir clientes directo en su WhatsApp. ¿Les gustaría que les pase los detalles?`;
  }

  return [
    `Buenas tardes, equipo de *${prospect.name}* 👋`,
    ``,
    `Vi su excelente reputación en Google Maps (${prospect.rating}⭐ con ${prospect.reviewsCount} opiniones), pero noté que aún no cuentan con una página web propia para captar más clientes directos desde el teléfono.`,
    ``,
    `Les diseñé sin compromiso esta vista previa funcional ya personalizada con su nombre, dirección y botón directo a su WhatsApp:`,
    `👉 ${previewUrl}`,
    ``,
    hookLine,
  ].join('\n');
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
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
  includePrice = false
): string {
  const headers = [
    'Nombre',
    'Estado',
    'Rating',
    'Reseñas',
    'Teléfono',
    'WhatsApp',
    'Dirección',
    'Horario',
    'Nicho',
    'Link Demo',
    'Link WhatsApp Listo',
  ];

  const rows = leads.map((lead) => {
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
          nicho: niche,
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

    return [
      lead.name,
      status,
      lead.rating,
      lead.reviewsCount,
      lead.phoneDisplay,
      lead.whatsappNumber,
      lead.address,
      lead.hours,
      niche,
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
