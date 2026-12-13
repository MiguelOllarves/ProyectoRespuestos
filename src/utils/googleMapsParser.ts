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
  hasWebsite: boolean;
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
  /^(patrocinado|resultados?|ordenar|todas|guardar|compartir|cerca|enviar al tel[eé]fono|indicaciones|c[oó]mo llegar|sitio web|agregar|descripci[oó]n general|opiniones|acerca de|fotos|videos|todo|interior|del propietario|llamada|reservar|en la tienda|compras en tienda|retiros? en (?:la puerta|tienda)|entrega a domicilio|no hay opiniones|sin opiniones|no hay m[aá]s resultados\.?|·|\u00b7|\s*)$/i;

const WEBSITE_BLOCK_RE =
  /\bsitio\s+web\b|https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com\.ve|com|net|org|ve|io)\b/i;

const MAPS_OR_SOCIAL_URL_RE =
  /https?:\/\/(?:www\.)?(?:maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.[^\s]+|maps\b[^\s]*|instagram\.com[^\s]*|facebook\.com[^\s]*|tiktok\.com[^\s]*|wa\.me[^\s]*|api\.whatsapp\.com[^\s]*)|\bapp\.goo\.gl\/[^\s]+/gi;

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
  /^(?:cl[ií]nica\s+dental|consultorio\s+dental|dentista|odont[oó]logo|centro\s+odontol[oó]gico|proveedor\s+de\s+repuestos[^·•]*|tienda\s+de\s+(?:piezas|repuestos)[^·•]*|taller\s+de\s+reparaci[oó]n[^·•]*|taller\s+mec[aá]nico|mercado\s+de\s+autom[oó]viles|automoci[oó]n|importador|tienda\s+de\s+electr[oó]nica|barber[ií]a|peluquer[ií]a|restaurante)$/i;
const ADDRESS_HINT_RE =
  /(?:av\.?|avenida|calle|\bc\.\s*\d|\bc\.\s+[a-záéíóú]|carrera|vereda|cc\.?|c\.c\.|centro\s+comercial|torre|edif\.?|edificio|local|piso|pb|planta\s+baja|urb\.?|urbanizaci[oó]n|sector|zona|pl\.|plaza|chacao|las\s+mercedes|altamira|caracas|miranda|distrito\s+capital|maracay|valencia|barquisimeto|maracaibo|lecher[ií]a|puerto\s+la\s+cruz|fuerte\s+tiuna|los\s+palos\s+grandes|sabana\s+grande|la\s+candelaria|el\s+rosal|bole[ií]ta)/i;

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
  if (/\bsitio\s+web\b/i.test(block)) return true;

  const normalizedTitle = normalizeBusinessName(businessName);
  const rawLines = block.split(/\r?\n/).map(cleanLine).filter(Boolean);

  for (const line of rawLines) {
    if (/^"/.test(line)) continue;
    if (normalizedTitle && normalizeBusinessName(line) === normalizedTitle) continue;
    const withoutMapsOrSocial = line.replace(MAPS_OR_SOCIAL_URL_RE, ' ');
    if (WEBSITE_BLOCK_RE.test(withoutMapsOrSocial)) {
      return true;
    }
  }

  return false;
}

function findCardStartIndex(rawLines: string[], ratingIdx: number, minIndex: number): number {
  let startIdx = Math.max(minIndex, ratingIdx - 1);
  if (ratingIdx >= 2 && ratingIdx - 2 >= minIndex) {
    const normPrev = normalizeBusinessName(rawLines[ratingIdx - 2]);
    const normCurr = normalizeBusinessName(rawLines[ratingIdx - 1]);
    if (normPrev && normPrev === normCurr) {
      startIdx = ratingIdx - 2;
    }
  }
  return startIdx;
}

function splitIntoBusinessBlocks(rawText: string): string[] {
  const initialChunks = rawText
    .split(/\bIndicaciones\b/i)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 6);

  const subBlocks: string[] = [];

  for (const chunk of initialChunks) {
    const rawLines = chunk
      .split(/\r?\n/)
      .map(cleanLine)
      .filter((l) => l.length > 0);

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
      subBlocks.push(chunk);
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

  const rawChunks = splitIntoBusinessBlocks(trimmed);

  const whatsappLeads: ParsedProspect[] = [];
  const otherLeads: ParsedProspect[] = [];
  const websiteLeads: ParsedProspect[] = [];
  const seenNames = new Set<string>();
  const seenPhones = new Set<string>();
  const seenSlugs = new Set<string>();

  let duplicatesRemoved = 0;

  for (const block of rawChunks) {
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
      const normalized = normalizeVenezuelanPhone(
        `${mobileMatch[1]}${mobileMatch[2]}${mobileMatch[3]}${mobileMatch[4]}`
      );
      phoneDisplay = normalized.display;
      phoneTel = normalized.tel;
      whatsappNumber = normalized.whatsapp;
      hasMobileWhatsApp = normalized.isMobile;
    } else if (landlineMatch) {
      phoneDisplay = `0${landlineMatch[1]}-${landlineMatch[2]}${landlineMatch[3]}${landlineMatch[4]}`;
      phoneTel = `+58${landlineMatch[1]}${landlineMatch[2]}${landlineMatch[3]}${landlineMatch[4]}`;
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

  const reputationLines = [
    `Vi su excelente reputación en Google Maps (${prospect.rating}⭐ con ${prospect.reviewsCount} opiniones), pero noté que aún no cuentan con una página web propia para captar más clientes directos desde el teléfono.`,
    `Estaba revisando negocios destacados en Google Maps (${prospect.rating}⭐ y ${prospect.reviewsCount} reseñas) y vi que todavía no tienen una página web propia conectada directo a su WhatsApp.`,
    `Noté que tienen muy buenas referencias en Google Maps (${prospect.rating}⭐ con ${prospect.reviewsCount} opiniones), pero aún les falta su propia página web para convertir esas búsquedas en clientes diarios.`,
    `Me encontré con su ficha en Google Maps (${prospect.rating}⭐ · ${prospect.reviewsCount} reseñas) y quise hacerles una muestra visual para que aprovechen mejor todo ese tráfico hacia su WhatsApp.`,
    `Vi las excelentes reseñas que tienen en Google Maps (${prospect.rating}⭐ con ${prospect.reviewsCount} comentarios) y preparé una muestra rápida de cómo se vería su propia página web profesional.`,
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
