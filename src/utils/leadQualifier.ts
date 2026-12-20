import {
  BUSINESS_SIZE_META,
  classifyBusinessSize,
  type BusinessSize,
} from './businessSize.ts';
import type { ParsedProspect } from './googleMapsParser.ts';
import type { PreviewNiche } from './previewBuilder.ts';

export type LeadSegment =
  | 'sin_web_hot'
  | 'sin_web_social'
  | 'con_web_upsell'
  | 'solo_llamada';

export type AiPriorityTier = 'muy_alta' | 'alta' | 'media' | 'baja';

export type RecommendedContactChannel =
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'telegram'
  | 'email'
  | 'linkedin'
  | 'call';

export interface QualifiedLead {
  lead: ParsedProspect;
  segment: LeadSegment;
  segmentLabel: string;
  businessSize: BusinessSize;
  businessSizeLabel: string;
  aiScore: number;
  aiTier: AiPriorityTier;
  aiRecommended: boolean;
  aiReasons: string[];
  recommendedOffer: string;
  recommendedOfferDetail: string;
  bestChannel: RecommendedContactChannel;
  effectiveNiche: PreviewNiche;
  hasAnyContact: boolean;
}

export interface QualifiedSummary {
  all: QualifiedLead[];
  recommended: QualifiedLead[];
  sinWebHot: QualifiedLead[];
  sinWebSocial: QualifiedLead[];
  conWebUpsell: QualifiedLead[];
  soloLlamada: QualifiedLead[];
  withAnyContactCount: number;
  smallCount: number;
  mediumCount: number;
  bigCount: number;
}

export const SEGMENT_META: Record<
  LeadSegment,
  { label: string; shortLabel: string; badgeClass: string; desc: string }
> = {
  sin_web_hot: {
    label: 'Sin Web + WhatsApp',
    shortLabel: 'Sin Web + WA',
    badgeClass:
      'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300',
    desc: 'Máxima prioridad: no tienen web y sí tienen WhatsApp directo.',
  },
  sin_web_social: {
    label: 'Sin Web + Redes / Correo',
    shortLabel: 'Sin Web + Redes',
    badgeClass:
      'border-pink-300 bg-pink-50 text-pink-800 dark:border-pink-500/40 dark:bg-pink-500/15 dark:text-pink-300',
    desc: 'Sin web propia, pero contactables por IG, FB, TikTok, TG, Email o LinkedIn.',
  },
  con_web_upsell: {
    label: 'Con Web / Upsell',
    shortLabel: 'Con Web',
    badgeClass:
      'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300',
    desc: 'Ya tienen web: ideales para rediseño móvil, bot WhatsApp, PWA o sistema con BD.',
  },
  solo_llamada: {
    label: 'Solo Llamada / Otros',
    shortLabel: 'Solo Tel',
    badgeClass:
      'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300',
    desc: 'Teléfono fijo o sin canal digital visible aún.',
  },
};

export const AI_TIER_META: Record<
  AiPriorityTier,
  { label: string; badgeClass: string }
> = {
  muy_alta: {
    label: 'IA Muy Alta',
    badgeClass:
      'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/45 dark:bg-rose-500/20 dark:text-rose-200',
  },
  alta: {
    label: 'IA Alta',
    badgeClass:
      'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/45 dark:bg-amber-500/20 dark:text-amber-200',
  },
  media: {
    label: 'IA Media',
    badgeClass:
      'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-200',
  },
  baja: {
    label: 'Baja',
    badgeClass:
      'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-400',
  },
};

function resolveOfferForLead(
  lead: ParsedProspect,
  niche: PreviewNiche
): { offer: string; detail: string } {
  if (lead.hasWebsite) {
    if (lead.audit && !lead.audit.reachable) {
      return {
        offer: 'Rescate Web Rápida ($150)',
        detail: 'Su página no responde; ofrecer landing rápida online en 24-48h.',
      };
    }
    if (lead.audit && (!lead.audit.isHttps || !lead.audit.hasMobileViewport)) {
      return {
        offer: 'Rediseño Web Móvil + SSL ($150)',
        detail: 'Su web actual tiene fallas críticas de móvil o seguridad SSL.',
      };
    }
    if (lead.audit && !lead.audit.hasWhatsAppLink) {
      return {
        offer: 'Botón WhatsApp + App PWA',
        detail: 'Fuga de clientes: no tiene WhatsApp directo visible en su sitio.',
      };
    }
    if (niche === 'barberia') {
      return {
        offer: 'BARBER OFFICE PRO (SaaS)',
        detail: 'Software de caja, turnos por barbero, inventario y sucursales.',
      };
    }
    return {
      offer: 'Rediseño / Sistema con BD',
      detail: 'Ofrecer PWA moderna, automatización WhatsApp o sistema con login/BD.',
    };
  }

  switch (niche) {
    case 'barberia':
      return {
        offer: 'Web $150 + BARBER OFFICE PRO',
        detail: 'Landing para reservas hoy + upsell a software administrativo mensual.',
      };
    case 'fundacion':
      return {
        offer: 'Web Donaciones ONG ($150)',
        detail: 'Página transparente con métodos de pago, casos y WhatsApp.',
      };
    case 'futbol':
      return {
        offer: 'Web Academia / Club ($150)',
        detail: 'Inscripciones por WhatsApp, categorías, horarios y torneos.',
      };
    case 'gastronomia':
    case 'pasteleria':
    case 'reposteria':
      return {
        offer: 'Menú Digital $ + BCV ($150)',
        detail: 'Catálogo apetitoso con precios USD/Bs y pedidos directo a WhatsApp.',
      };
    case 'salud':
      return {
        offer: 'Landing Clínica + Citas ($150)',
        detail: 'Atrae pacientes desde Google con reservas en 1 clic.',
      };
    case 'automotriz':
      return {
        offer: 'Catálogo Repuestos + WA ($150)',
        detail: 'Cotización rápida de piezas y agenda de taller en WhatsApp.',
      };
    default:
      return {
        offer: 'Landing Page $150',
        detail: 'Pago único, sin mensualidades, adaptada a móvil + PWA + WhatsApp.',
      };
  }
}

function pickBestChannel(lead: ParsedProspect): RecommendedContactChannel {
  if (lead.hasMobileWhatsApp && lead.whatsappNumber) return 'whatsapp';
  if (lead.instagramHandle) return 'instagram';
  if (lead.facebookUrl || lead.facebookHandle) return 'facebook';
  if (lead.tiktokHandle) return 'tiktok';
  if (lead.telegramHandle) return 'telegram';
  if (lead.email) return 'email';
  if (lead.linkedinUrl) return 'linkedin';
  return 'call';
}

export function qualifyLead(
  lead: ParsedProspect,
  fallbackNiche: PreviewNiche,
  brandFrequency = 1
): QualifiedLead {
  const effectiveNiche = lead.detectedNiche ?? fallbackNiche;
  const businessSize = lead.businessSize ?? classifyBusinessSize(lead, brandFrequency);
  const businessSizeLabel = BUSINESS_SIZE_META[businessSize].shortLabel;
  const hasSocial = Boolean(
    lead.instagramHandle ||
      lead.facebookUrl ||
      lead.facebookHandle ||
      lead.tiktokHandle ||
      lead.telegramHandle ||
      lead.linkedinUrl ||
      lead.xHandle
  );
  const hasEmail = Boolean(lead.email);
  const hasPhone = Boolean(lead.phoneTel || lead.whatsappNumber);
  const hasAnyContact = hasSocial || hasEmail || hasPhone;

  let segment: LeadSegment;
  if (lead.hasWebsite) {
    segment = 'con_web_upsell';
  } else if (lead.hasMobileWhatsApp && lead.whatsappNumber) {
    segment = 'sin_web_hot';
  } else if (hasSocial || hasEmail) {
    segment = 'sin_web_social';
  } else {
    segment = 'solo_llamada';
  }

  let score = 20;
  const reasons: string[] = [];

  if (businessSize === 'grande') {
    score -= 55;
    reasons.push('Cadena / empresa grande (baja conversión para web local)');
  } else if (businessSize === 'pequeno') {
    score += 10;
    reasons.push('Negocio pequeño (decisión rápida del dueño)');
  } else {
    score += 8;
    reasons.push('Negocio mediano (presupuesto ideal para web / sistema)');
  }

  if (!lead.hasWebsite) {
    score += 34;
    reasons.push(lead.bioLinkUrl ? 'Usa Linktree/Red en lugar de web propia' : 'Sin página web propia');
  } else {
    score += 12;
    reasons.push('Ya tiene web (oportunidad de mejora / sistema)');
    if (lead.audit) {
      if (!lead.audit.reachable) {
        score += 30;
        reasons.push('Web caída o inaccesible');
      } else {
        if (!lead.audit.isHttps) {
          score += 18;
          reasons.push('Web sin HTTPS / insegura');
        }
        if (!lead.audit.hasMobileViewport) {
          score += 18;
          reasons.push('No adaptada a móvil');
        }
        if (!lead.audit.hasWhatsAppLink) {
          score += 14;
          reasons.push('Sin botón de WhatsApp');
        }
        if (lead.audit.loadMs > 2800) {
          score += 10;
          reasons.push(`Carga lenta (${(lead.audit.loadMs / 1000).toFixed(1)}s)`);
        }
        if (!lead.audit.hasSeoDescription) {
          score += 6;
          reasons.push('Falta SEO en Google');
        }
      }
    }
  }

  if (lead.hasMobileWhatsApp && lead.whatsappNumber) {
    score += 24;
    reasons.push('WhatsApp directo listo');
  } else if (lead.phoneTel) {
    score += 8;
    reasons.push('Tiene teléfono de llamada');
  }

  if (lead.instagramHandle) {
    score += 12;
    reasons.push(`Instagram @${lead.instagramHandle}`);
  } else if (hasSocial) {
    score += 8;
    reasons.push('Activo en redes sociales');
  }

  if (lead.email) {
    score += 8;
    reasons.push('Correo directo disponible');
  }

  const numericRating = Number.parseFloat((lead.rating || '0').replace(',', '.'));
  const numericReviews = Number.parseInt((lead.reviewsCount || '0').replace(/\D/g, ''), 10) || 0;
  if (Number.isFinite(numericRating) && numericRating >= 4.5 && numericReviews >= 10) {
    score += 12;
    reasons.push(`Excelente reputación (${lead.rating}★ · ${numericReviews} reseñas)`);
  } else if (numericReviews >= 3) {
    score += 5;
  }

  if (effectiveNiche === 'barberia' || effectiveNiche === 'salud' || effectiveNiche === 'automotriz') {
    score += 6;
    reasons.push('Nicho de alta rotación y ticket rápido');
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const aiTier: AiPriorityTier =
    clampedScore >= 78
      ? 'muy_alta'
      : clampedScore >= 62
        ? 'alta'
        : clampedScore >= 42
          ? 'media'
          : 'baja';

  const { offer, detail } = resolveOfferForLead(lead, effectiveNiche);

  return {
    lead,
    segment,
    segmentLabel: SEGMENT_META[segment].label,
    aiScore: clampedScore,
    aiTier,
    aiRecommended: clampedScore >= 62 && businessSize !== 'grande' && hasAnyContact,
    businessSize,
    businessSizeLabel,
    aiReasons: reasons.slice(0, 4),
    recommendedOffer: offer,
    recommendedOfferDetail: detail,
    bestChannel: pickBestChannel(lead),
    effectiveNiche,
    hasAnyContact,
  };
}

export function qualifyAndSegmentLeads(
  leads: ParsedProspect[],
  fallbackNiche: PreviewNiche
): QualifiedSummary {
  const freqMap = new Map<string, number>();
  for (const l of leads) {
    if (l.normalizedName) {
      freqMap.set(l.normalizedName, (freqMap.get(l.normalizedName) ?? 0) + 1);
    }
  }

  const all = leads
    .map((lead) => qualifyLead(lead, fallbackNiche, lead.normalizedName ? freqMap.get(lead.normalizedName) ?? 1 : 1))
    .sort((a, b) => b.aiScore - a.aiScore);

  const recommended = all.filter((q) => q.aiRecommended);
  const sinWebHot = all.filter((q) => q.segment === 'sin_web_hot');
  const sinWebSocial = all.filter((q) => q.segment === 'sin_web_social');
  const conWebUpsell = all.filter((q) => q.segment === 'con_web_upsell');
  const soloLlamada = all.filter((q) => q.segment === 'solo_llamada');
  const withAnyContactCount = all.filter((q) => q.hasAnyContact).length;
  const smallCount = all.filter((q) => q.businessSize === 'pequeno').length;
  const mediumCount = all.filter((q) => q.businessSize === 'mediano').length;
  const bigCount = all.filter((q) => q.businessSize === 'grande').length;

  return {
    all,
    recommended,
    sinWebHot,
    sinWebSocial,
    conWebUpsell,
    soloLlamada,
    withAnyContactCount,
    smallCount,
    mediumCount,
    bigCount,
  };
}

export function buildQualifiedSalesPitch(params: {
  qualified: QualifiedLead;
  previewUrl: string;
  priceUsd?: number;
  includePrice?: boolean;
  channel?: RecommendedContactChannel;
}): string {
  const {
    qualified,
    previewUrl,
    priceUsd = 150,
    includePrice = false,
    channel = qualified.bestChannel,
  } = params;
  const { lead } = qualified;
  const cityHint = lead.city || lead.country || '';
  const locText = cityHint ? ` en ${cityHint}` : '';
  const priceLine = includePrice
    ? ` (inversión única de $${priceUsd} USD, sin mensualidades)`
    : '';

  if (lead.hasWebsite) {
    const auditIssues = lead.audit?.issues ?? [];
    const issueLine =
      auditIssues.length > 0
        ? `Revisé su sitio actual (${lead.websiteUrl}) y noté detalles clave que pueden hacerles perder clientes: *${auditIssues.slice(0, 2).join(' y ')}*.`
        : `Vi que ya tienen sitio web (${lead.websiteUrl})${locText}, ¡excelente paso!`;

    const isBarber = qualified.effectiveNiche === 'barberia';
    const solution = isBarber
      ? `Además de renovar su presencia móvil, tenemos *BARBER OFFICE PRO* (agenda online, turnos por barbero, caja con múltiples pagos e inventario en un solo sistema).`
      : `Les armé una vista previa moderna lista para móvil con botón directo a WhatsApp${priceLine} — y si buscan automatización, bot o sistema con base de datos/login, también lo desarrollamos a medida:`;

    if (channel === 'email') {
      return (
        `Hola, equipo de ${lead.name}:\n\n` +
        `${issueLine}\n\n` +
        `${solution.replace(/\*/g, '')}\n${previewUrl}\n\n` +
        `¿Les gustaría que revisemos juntos cómo aumentar sus consultas y reservas desde internet?`
      );
    }

    return (
      `Hola, equipo de *${lead.name}* 👋\n\n` +
      `${issueLine}\n\n` +
      `${solution}\n👉 ${previewUrl}\n\n` +
      `¿Les interesa que les cuente cómo implementarlo en su negocio?`
    );
  }

  // No-website pitch (hot or social)
  const bioNote = lead.bioLinkUrl
    ? `Vi que actualmente usan un enlace externo (${lead.bioLinkUrl}) pero aún no cuentan con una página web propia${locText} para posicionarse en Google y convertir más clientes.`
    : `Noté su negocio${locText} y vi que aún no cuentan con una página web propia conectada directo a su WhatsApp.`;

  const demoIntro =
    channel === 'instagram' || channel === 'tiktok' || channel === 'linkedin'
      ? `Les preparé sin compromiso una vista previa personalizada lista para celular:`
      : `Sin compromiso, les diseñé esta vista previa funcional con sus datos, servicios y botón directo a WhatsApp${priceLine}:`;

  const cta = includePrice
    ? `Si les gusta, podemos activarla con sus fotos reales y dominio propio en 24-48h por *$${priceUsd} USD pago único*. ¿Qué les parece?`
    : `Si les gusta cómo quedó, podemos adaptarla con sus fotos reales, logo y dominio propio en 24-48h. ¿Les gustaría ver los detalles?`;

  if (channel === 'email') {
    return (
      `Hola, equipo de ${lead.name}:\n\n` +
      `${bioNote}\n\n` +
      `${demoIntro}\n${previewUrl}\n\n` +
      `${cta.replace(/\*/g, '')}`
    );
  }

  return [
    `Hola, equipo de *${lead.name}* 👋`,
    ``,
    bioNote,
    ``,
    demoIntro,
    `👉 ${previewUrl}`,
    ``,
    cta,
  ].join('\n');
}
