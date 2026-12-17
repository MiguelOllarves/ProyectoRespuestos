import type { ParsedProspect } from './googleMapsParser';
import type { PreviewNiche } from './previewBuilder';

export type CrmStage = 'contactado' | 'vio_demo' | 'interesado' | 'cerrado' | 'descartado';

export type FollowUpUrgency =
  | 'hot_cta'
  | 'hot_viewer'
  | 'due_day2'
  | 'due_day5'
  | 'scheduled'
  | 'done';

export type CrmChannel =
  | 'whatsapp'
  | 'instagram'
  | 'tiktok'
  | 'facebook'
  | 'telegram'
  | 'x'
  | 'email'
  | 'sms'
  | 'call';

export type PreviewTrafficSource =
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'telegram'
  | 'x'
  | 'email'
  | 'sms'
  | 'direct';

export type PreviewSourcesMap = Partial<Record<PreviewTrafficSource, number>>;

export const SOCIAL_SOURCE_META: Record<
  PreviewTrafficSource,
  {
    code: string;
    emoji: string;
    label: string;
    shortLabel: string;
    badgeClass: string;
  }
> = {
  whatsapp: {
    code: 'wa',
    emoji: '💬',
    label: 'WhatsApp',
    shortLabel: 'WA',
    badgeClass:
      'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  instagram: {
    code: 'ig',
    emoji: '📸',
    label: 'Instagram',
    shortLabel: 'IG',
    badgeClass:
      'border-pink-300 bg-pink-50 text-pink-800 dark:border-pink-500/35 dark:bg-pink-500/15 dark:text-pink-300',
  },
  facebook: {
    code: 'fb',
    emoji: '📘',
    label: 'Facebook',
    shortLabel: 'FB',
    badgeClass:
      'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300',
  },
  tiktok: {
    code: 'tt',
    emoji: '🎵',
    label: 'TikTok',
    shortLabel: 'TikTok',
    badgeClass:
      'border-cyan-300 bg-cyan-50 text-cyan-800 dark:border-cyan-500/35 dark:bg-cyan-500/15 dark:text-cyan-300',
  },
  telegram: {
    code: 'tg',
    emoji: '✈️',
    label: 'Telegram',
    shortLabel: 'TG',
    badgeClass:
      'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-300',
  },
  x: {
    code: 'x',
    emoji: '✖️',
    label: 'X / Twitter',
    shortLabel: 'X',
    badgeClass:
      'border-slate-300 bg-slate-100 text-slate-800 dark:border-white/20 dark:bg-white/10 dark:text-slate-200',
  },
  email: {
    code: 'email',
    emoji: '📧',
    label: 'Correo',
    shortLabel: 'Email',
    badgeClass:
      'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300',
  },
  sms: {
    code: 'sms',
    emoji: '📱',
    label: 'SMS',
    shortLabel: 'SMS',
    badgeClass:
      'border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-500/35 dark:bg-violet-500/15 dark:text-violet-300',
  },
  direct: {
    code: 'direct',
    emoji: '🔗',
    label: 'Enlace Directo',
    shortLabel: 'Web',
    badgeClass:
      'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300',
  },
};

export function appendSourceParam(url: string, source: PreviewTrafficSource): string {
  if (!url || source === 'direct') return url;
  const code = SOCIAL_SOURCE_META[source]?.code ?? source;
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('src', code);
    return parsed.toString();
  } catch {
    if (/[?&]src=/.test(url)) {
      return url.replace(/([?&]src=)[^&]*/i, `$1${encodeURIComponent(code)}`);
    }
    return `${url}${url.includes('?') ? '&' : '?'}src=${encodeURIComponent(code)}`;
  }
}

export type WhatsAppLaunchMode = 'desktop' | 'web' | 'mobile';

export function buildWhatsAppDirectHref(
  phoneIntl: string,
  text: string,
  mode: WhatsAppLaunchMode
): string {
  const encoded = encodeURIComponent(text);
  if (mode === 'desktop') {
    return `whatsapp://send?phone=${phoneIntl}&text=${encoded}`;
  }
  if (mode === 'web') {
    return `https://web.whatsapp.com/send?phone=${phoneIntl}&text=${encoded}`;
  }
  return `https://api.whatsapp.com/send?phone=${phoneIntl}&text=${encoded}`;
}

export function appendOwnerParam(url: string): string {
  if (!url) return url;
  if (/[?&]owner=1(?:&|$)/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}owner=1`;
}

export type PreviewCtaIntent = 'activate_100' | 'activate_150' | 'customize';

export interface PreviewStatsDto {
  slug: string;
  views: number;
  ctaClicks: number;
  lastViewedAt: string;
  lastCtaAt?: string;
  lastDevice?: 'mobile' | 'desktop';
  lastIntent?: PreviewCtaIntent;
  lastSource?: PreviewTrafficSource;
  sources?: PreviewSourcesMap;
}

export interface CrmLeadRecord {
  id: string;
  slug: string;
  name: string;
  nicho: PreviewNiche;
  address: string;
  rating: string;
  reviewsCount: string;
  hours: string;
  phoneDisplay: string;
  whatsappNumber: string;
  instagramHandle?: string;
  tiktokHandle?: string;
  facebookHandle?: string;
  facebookUrl?: string;
  telegramHandle?: string;
  channel: CrmChannel;
  stage: CrmStage;
  previewUrl: string;
  contactedAt: string;
  followUpStep: 0 | 1 | 2;
  nextFollowUpAt: string;
  lastFollowUpAt?: string;
  views: number;
  ctaClicks: number;
  lastViewedAt?: string;
  lastCtaAt?: string;
  lastDevice?: 'mobile' | 'desktop';
  lastIntent?: PreviewCtaIntent;
  lastSource?: PreviewTrafficSource;
  sources?: PreviewSourcesMap;
  dealUsd?: number;
  notes?: string;
  updatedAt: string;
}

export const CRM_STORAGE_KEY = 'maom_crm_leads_v1';

const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_2_OFFSET_MS = 2 * DAY_MS;
const DAY_5_STEP_OFFSET_MS = 3 * DAY_MS;

export const CRM_STAGE_META: Record<
  CrmStage,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  contactado: {
    label: 'Contactado',
    shortLabel: 'Contactado',
    badgeClass:
      'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-200',
  },
  vio_demo: {
    label: 'Vio Demo',
    shortLabel: 'Vio Demo',
    badgeClass:
      'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300',
  },
  interesado: {
    label: 'Interesado',
    shortLabel: 'Interesado',
    badgeClass:
      'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-300',
  },
  cerrado: {
    label: 'Cerrado ($)',
    shortLabel: 'Cerrado',
    badgeClass:
      'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  descartado: {
    label: 'Descartado',
    shortLabel: 'Descartado',
    badgeClass:
      'border-slate-200 bg-slate-50 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500',
  },
};

export const URGENCY_PRIORITY: Record<FollowUpUrgency, number> = {
  hot_cta: 0,
  hot_viewer: 1,
  due_day2: 2,
  due_day5: 3,
  scheduled: 4,
  done: 5,
};

function isValidStage(value: unknown): value is CrmStage {
  return (
    value === 'contactado' ||
    value === 'vio_demo' ||
    value === 'interesado' ||
    value === 'cerrado' ||
    value === 'descartado'
  );
}

function getSafeStorage(explicit?: Storage | null): Storage | null {
  if (explicit !== undefined) return explicit;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadCrmLeads(storage?: Storage | null): CrmLeadRecord[] {
  const store = getSafeStorage(storage);
  if (!store) return [];
  try {
    const raw = store.getItem(CRM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is CrmLeadRecord => {
        if (!item || typeof item !== 'object') return false;
        const rec = item as Partial<CrmLeadRecord>;
        return typeof rec.id === 'string' && typeof rec.slug === 'string' && typeof rec.name === 'string';
      })
      .map((rec) => ({
        ...rec,
        stage: isValidStage(rec.stage) ? rec.stage : 'contactado',
        followUpStep: rec.followUpStep === 1 || rec.followUpStep === 2 ? rec.followUpStep : 0,
        views: typeof rec.views === 'number' && Number.isFinite(rec.views) ? rec.views : 0,
        ctaClicks:
          typeof rec.ctaClicks === 'number' && Number.isFinite(rec.ctaClicks) ? rec.ctaClicks : 0,
      }));
  } catch {
    return [];
  }
}

export function saveCrmLeads(leads: CrmLeadRecord[], storage?: Storage | null): void {
  const store = getSafeStorage(storage);
  if (!store) return;
  try {
    store.setItem(CRM_STORAGE_KEY, JSON.stringify(leads));
  } catch {
    // ignore storage quota errors
  }
}

export function upsertCrmLeadFromProspect(params: {
  lead: ParsedProspect;
  slug: string;
  nicho: PreviewNiche;
  previewUrl: string;
  channel: CrmChannel;
  existingLeads: CrmLeadRecord[];
  now?: number;
  dealUsd?: number;
}): CrmLeadRecord[] {
  const { lead, slug, nicho, previewUrl, channel, existingLeads, dealUsd } = params;
  const nowMs = params.now ?? Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const day2Iso = new Date(nowMs + DAY_2_OFFSET_MS).toISOString();

  const existingIndex = existingLeads.findIndex(
    (item) =>
      item.id === lead.id ||
      item.slug === slug ||
      (Boolean(lead.whatsappNumber) && item.whatsappNumber === lead.whatsappNumber)
  );

  if (existingIndex === -1) {
    const created: CrmLeadRecord = {
      id: lead.id,
      slug,
      name: lead.name,
      nicho,
      address: lead.address,
      rating: lead.rating,
      reviewsCount: lead.reviewsCount,
      hours: lead.hours,
      phoneDisplay: lead.phoneDisplay,
      whatsappNumber: lead.whatsappNumber,
      instagramHandle: lead.instagramHandle,
      tiktokHandle: lead.tiktokHandle,
      facebookHandle: lead.facebookHandle,
      facebookUrl: lead.facebookUrl,
      telegramHandle: lead.telegramHandle,
      channel,
      stage: 'contactado',
      previewUrl,
      contactedAt: nowIso,
      followUpStep: 0,
      nextFollowUpAt: day2Iso,
      views: 0,
      ctaClicks: 0,
      dealUsd,
      updatedAt: nowIso,
    };
    return [created, ...existingLeads];
  }

  const prev = existingLeads[existingIndex];
  const updated: CrmLeadRecord = {
    ...prev,
    slug,
    name: lead.name || prev.name,
    nicho,
    address: lead.address || prev.address,
    rating: lead.rating || prev.rating,
    reviewsCount: lead.reviewsCount || prev.reviewsCount,
    hours: lead.hours || prev.hours,
    phoneDisplay: lead.phoneDisplay || prev.phoneDisplay,
    whatsappNumber: lead.whatsappNumber || prev.whatsappNumber,
    instagramHandle: lead.instagramHandle ?? prev.instagramHandle,
    tiktokHandle: lead.tiktokHandle ?? prev.tiktokHandle,
    facebookHandle: lead.facebookHandle ?? prev.facebookHandle,
    facebookUrl: lead.facebookUrl ?? prev.facebookUrl,
    telegramHandle: lead.telegramHandle ?? prev.telegramHandle,
    channel,
    previewUrl,
    dealUsd: prev.dealUsd ?? dealUsd,
    updatedAt: nowIso,
  };

  const nextList = [...existingLeads];
  nextList[existingIndex] = updated;
  return nextList;
}

export function advanceCrmFollowUp(lead: CrmLeadRecord, now = Date.now()): CrmLeadRecord {
  const nowIso = new Date(now).toISOString();

  if (lead.followUpStep === 0) {
    return {
      ...lead,
      followUpStep: 1,
      lastFollowUpAt: nowIso,
      nextFollowUpAt: new Date(now + DAY_5_STEP_OFFSET_MS).toISOString(),
      updatedAt: nowIso,
    };
  }

  return {
    ...lead,
    followUpStep: 2,
    lastFollowUpAt: nowIso,
    nextFollowUpAt: nowIso,
    updatedAt: nowIso,
  };
}

function mergeSourcesMaps(
  a?: PreviewSourcesMap,
  b?: PreviewSourcesMap
): PreviewSourcesMap | undefined {
  if (!a && !b) return undefined;
  const out: PreviewSourcesMap = {};
  for (const map of [a, b]) {
    if (!map) continue;
    for (const [k, v] of Object.entries(map) as Array<[PreviewTrafficSource, number | undefined]>) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        out[k] = Math.max(out[k] ?? 0, Math.floor(v));
      }
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function mergeRedisStatsIntoCrm(
  leads: CrmLeadRecord[],
  statsBySlug: Record<string, PreviewStatsDto>,
  now = Date.now()
): { leads: CrmLeadRecord[]; changed: boolean; newlyHotSlugs: string[] } {
  const nowIso = new Date(now).toISOString();
  let changed = false;
  const newlyHotSlugs: string[] = [];

  const nextLeads = leads.map((lead) => {
    const stat = statsBySlug[lead.slug];
    if (!stat) return lead;

    const prevViews = lead.views;
    const prevCta = lead.ctaClicks;
    const nextViews = Math.max(prevViews, stat.views);
    const nextCta = Math.max(prevCta, stat.ctaClicks);

    let nextStage = lead.stage;
    if (nextCta > 0 && (lead.stage === 'contactado' || lead.stage === 'vio_demo')) {
      nextStage = 'interesado';
    } else if (nextViews > 0 && lead.stage === 'contactado') {
      nextStage = 'vio_demo';
    }

    const mergedSources = mergeSourcesMaps(lead.sources, stat.sources);
    const incomingSource =
      stat.lastSource && stat.lastSource !== 'direct' ? stat.lastSource : undefined;
    const nextLastSource = incomingSource ?? lead.lastSource ?? stat.lastSource;

    const statsChanged =
      nextViews !== prevViews ||
      nextCta !== prevCta ||
      nextStage !== lead.stage ||
      (stat.lastViewedAt && stat.lastViewedAt !== lead.lastViewedAt) ||
      (stat.lastCtaAt && stat.lastCtaAt !== lead.lastCtaAt) ||
      (stat.lastDevice && stat.lastDevice !== lead.lastDevice) ||
      (stat.lastIntent && stat.lastIntent !== lead.lastIntent) ||
      (nextLastSource && nextLastSource !== lead.lastSource) ||
      JSON.stringify(mergedSources ?? {}) !== JSON.stringify(lead.sources ?? {});

    if (!statsChanged) return lead;

    changed = true;
    if (nextViews > prevViews || nextCta > prevCta) {
      newlyHotSlugs.push(lead.slug);
    }

    return {
      ...lead,
      views: nextViews,
      ctaClicks: nextCta,
      lastViewedAt: stat.lastViewedAt || lead.lastViewedAt,
      lastCtaAt: stat.lastCtaAt || lead.lastCtaAt,
      lastDevice: stat.lastDevice || lead.lastDevice,
      lastIntent: stat.lastIntent || lead.lastIntent,
      lastSource: nextLastSource,
      sources: mergedSources,
      stage: nextStage,
      updatedAt: nowIso,
    };
  });

  return { leads: nextLeads, changed, newlyHotSlugs };
}

export function getLeadUrgency(lead: CrmLeadRecord, now = Date.now()): FollowUpUrgency {
  if (lead.stage === 'cerrado' || lead.stage === 'descartado') {
    return 'done';
  }
  if (lead.ctaClicks > 0) {
    return 'hot_cta';
  }
  if (lead.views > 0 && (lead.stage === 'vio_demo' || lead.stage === 'interesado')) {
    return 'hot_viewer';
  }
  if (lead.stage === 'interesado') {
    return 'hot_viewer';
  }

  const dueMs = Date.parse(lead.nextFollowUpAt);
  if (Number.isFinite(dueMs) && now >= dueMs) {
    if (lead.followUpStep === 0) return 'due_day2';
    if (lead.followUpStep === 1) return 'due_day5';
  }

  return 'scheduled';
}

export function sortCrmLeadsByUrgency(
  leads: CrmLeadRecord[],
  now = Date.now()
): CrmLeadRecord[] {
  return [...leads].sort((a, b) => {
    const urgA = URGENCY_PRIORITY[getLeadUrgency(a, now)];
    const urgB = URGENCY_PRIORITY[getLeadUrgency(b, now)];
    if (urgA !== urgB) return urgA - urgB;

    const viewA = a.lastViewedAt ? Date.parse(a.lastViewedAt) : 0;
    const viewB = b.lastViewedAt ? Date.parse(b.lastViewedAt) : 0;
    if (viewA !== viewB) return viewB - viewA;

    const dueA = Date.parse(a.nextFollowUpAt) || 0;
    const dueB = Date.parse(b.nextFollowUpAt) || 0;
    if (dueA !== dueB) return dueA - dueB;

    return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
  });
}

export function buildFollowUpPitch(params: {
  lead: Pick<CrmLeadRecord, 'name' | 'previewUrl' | 'followUpStep' | 'views' | 'ctaClicks' | 'stage'>;
  kind?: 'auto' | 'hot_viewer' | 'day2' | 'day5' | 'closing';
  priceLabel?: string;
}): string {
  const { lead, kind = 'auto', priceLabel = '$150 USD' } = params;

  let resolvedKind: 'hot_viewer' | 'day2' | 'day5' | 'closing';
  if (kind === 'auto') {
    if (lead.ctaClicks > 0 || lead.views > 0 || lead.stage === 'vio_demo' || lead.stage === 'interesado') {
      resolvedKind = 'hot_viewer';
    } else if (lead.followUpStep === 0) {
      resolvedKind = 'day2';
    } else if (lead.followUpStep === 1) {
      resolvedKind = 'day5';
    } else {
      resolvedKind = 'closing';
    }
  } else {
    resolvedKind = kind;
  }

  if (resolvedKind === 'hot_viewer') {
    return (
      `Hola, equipo de *${lead.name}* 👋\n\n` +
      `Vi que acaban de revisar la vista previa que les preparé (${lead.previewUrl}). ¿Qué les pareció?\n\n` +
      `Si desean cambiar algún texto, foto real del local o ajustar los servicios, díganme y lo editamos hoy mismo sin compromiso.`
    );
  }

  if (resolvedKind === 'day2') {
    return (
      `¡Hola! Paso por aquí para saber si pudieron abrir el demo web que diseñé para *${lead.name}*:\n` +
      `👉 ${lead.previewUrl}\n\n` +
      `Es una muestra funcional pensada para captar clientes directo a su WhatsApp. ¿Les gustaría que adaptemos algún detalle con sus fotos reales?`
    );
  }

  if (resolvedKind === 'day5') {
    return (
      `Hola nuevamente, equipo de *${lead.name}* 🙌\n\n` +
      `Les escribo por última vez esta semana para confirmar si desean activar su página web (${lead.previewUrl}) o si prefieren que libere el espacio en mi agenda.\n\n` +
      `Quedo atento por aquí 👍`
    );
  }

  return (
    `¡Excelente decisión, equipo de *${lead.name}*! 🙌\n\n` +
    `Para activar su landing page (${lead.previewUrl}) lista para trabajar en 24-48h, el valor es de *${priceLabel} (pago único · precio único, sin mensualidades)* e incluye:\n` +
    `• Diseño personalizado con su logo y fotos reales\n` +
    `• Botones directos a WhatsApp, Google Maps, reseñas y catálogo en $ y Bs (BCV)\n` +
    `• Adaptada a celulares (instalable como App) y lista para conectar su dominio\n` +
    `_(Si más adelante requieren base de datos, login o panel administrativo, se cotiza aparte según alcance)._\n\n` +
    `Pueden iniciar hoy con el *50% ($75 USD)* por:\n` +
    `• Pago Móvil / Transferencia (tasa BCV)\n` +
    `• Binance USDT\n` +
    `• Zelle\n\n` +
    `Solo pasen su logo y 3-4 fotos del negocio para arrancar hoy 🚀`
  );
}

export function formatRelativeTimeEs(isoDate?: string, now = Date.now()): string {
  if (!isoDate) return '';
  const ts = Date.parse(isoDate);
  if (!Number.isFinite(ts)) return '';

  const diffMs = Math.max(0, now - ts);
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'hace unos seg';
  if (mins < 60) return `hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `hace ${days} d`;
}

export function formatDueLabelEs(lead: CrmLeadRecord, now = Date.now()): string {
  const urgency = getLeadUrgency(lead, now);
  if (urgency === 'done') return lead.stage === 'cerrado' ? 'Cliente cerrado' : 'Descartado';
  if (urgency === 'hot_cta') {
    if (lead.lastIntent === 'activate_100') return '🔥 ¡Pidió Plan $100!';
    if (lead.lastIntent === 'activate_150') return '🔥 ¡Pidió Plan $150!';
    if (lead.lastIntent === 'customize') return '✏️ ¡Pidió personalizar web!';
    return '¡Tocó Activar Web!';
  }
  if (urgency === 'hot_viewer') {
    const rel = formatRelativeTimeEs(lead.lastViewedAt, now);
    return rel ? `Vio tu demo ${rel}` : 'Vio tu demo';
  }
  if (urgency === 'due_day2') return 'Toca seguimiento Día 2';
  if (urgency === 'due_day5') return 'Toca último toque Día 5';

  const dueMs = Date.parse(lead.nextFollowUpAt);
  if (!Number.isFinite(dueMs)) return 'Programado';
  const hoursLeft = Math.max(1, Math.ceil((dueMs - now) / (60 * 60 * 1000)));
  if (hoursLeft >= 24) {
    const daysLeft = Math.ceil(hoursLeft / 24);
    return `${lead.followUpStep === 0 ? 'Día 2' : 'Día 5'} en ${daysLeft} d`;
  }
  return `${lead.followUpStep === 0 ? 'Día 2' : 'Día 5'} en ${hoursLeft} h`;
}

export function exportCrmToCsv(leads: CrmLeadRecord[]): string {
  const escapeCsv = (value: string) => {
    const clean = (value || '').replaceAll('"', '""');
    return `"${clean}"`;
  };

  const headers = [
    'Nombre',
    'Nicho',
    'Estado',
    'Urgencia',
    'Vistas',
    'Clics Activar',
    'Ultima Vista',
    'Telefono',
    'WhatsApp',
    'Instagram',
    'Canal',
    'Proximo Seguimiento',
    'Monto USD',
    'Demo URL',
    'Notas',
  ];

  const now = Date.now();
  const rows = leads.map((lead) =>
    [
      lead.name,
      lead.nicho,
      CRM_STAGE_META[lead.stage].label,
      formatDueLabelEs(lead, now),
      String(lead.views),
      String(lead.ctaClicks),
      lead.lastViewedAt ?? '',
      lead.phoneDisplay,
      lead.whatsappNumber,
      lead.instagramHandle ? `@${lead.instagramHandle}` : '',
      lead.channel,
      lead.nextFollowUpAt,
      lead.dealUsd !== undefined ? String(lead.dealUsd) : '',
      lead.previewUrl,
      lead.notes ?? '',
    ]
      .map(escapeCsv)
      .join(',')
  );

  return `\uFEFF${[headers.join(','), ...rows].join('\n')}`;
}

const CRM_STAGE_RANK: Record<CrmStage, number> = {
  contactado: 0,
  vio_demo: 1,
  interesado: 2,
  cerrado: 3,
  descartado: 4,
};

function pickLatestDate(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

function mergeTwoLeads(base: CrmLeadRecord, incoming: CrmLeadRecord): CrmLeadRecord {
  const baseUpdated = Date.parse(base.updatedAt) || 0;
  const incUpdated = Date.parse(incoming.updatedAt) || 0;
  const primary = incUpdated >= baseUpdated ? incoming : base;
  const secondary = primary === incoming ? base : incoming;

  let stage: CrmStage = primary.stage;
  if (primary.stage !== 'descartado' && secondary.stage !== 'descartado') {
    stage =
      CRM_STAGE_RANK[primary.stage] >= CRM_STAGE_RANK[secondary.stage]
        ? primary.stage
        : secondary.stage;
  }

  return {
    ...secondary,
    ...primary,
    stage,
    followUpStep:
      primary.followUpStep >= secondary.followUpStep ? primary.followUpStep : secondary.followUpStep,
    views: Math.max(base.views, incoming.views),
    ctaClicks: Math.max(base.ctaClicks, incoming.ctaClicks),
    lastViewedAt: pickLatestDate(base.lastViewedAt, incoming.lastViewedAt),
    lastCtaAt: pickLatestDate(base.lastCtaAt, incoming.lastCtaAt),
    lastDevice: primary.lastDevice ?? secondary.lastDevice,
    lastIntent: primary.lastIntent ?? secondary.lastIntent,
    lastSource:
      primary.lastSource && primary.lastSource !== 'direct'
        ? primary.lastSource
        : secondary.lastSource ?? primary.lastSource,
    sources: mergeSourcesMaps(base.sources, incoming.sources),
    notes: primary.notes || secondary.notes,
    phoneDisplay: primary.phoneDisplay || secondary.phoneDisplay,
    whatsappNumber: primary.whatsappNumber || secondary.whatsappNumber,
    dealUsd: primary.dealUsd ?? secondary.dealUsd,
    updatedAt: pickLatestDate(base.updatedAt, incoming.updatedAt) ?? primary.updatedAt,
  };
}

export function mergeCrmLeadLists(
  localLeads: CrmLeadRecord[],
  remoteLeads: CrmLeadRecord[],
  deletedIds: string[] = []
): CrmLeadRecord[] {
  const deletedSet = new Set(deletedIds.filter(Boolean));
  const byKey = new Map<string, CrmLeadRecord>();

  for (const item of remoteLeads) {
    if (deletedSet.has(item.id) || deletedSet.has(item.slug)) continue;
    byKey.set(item.slug || item.id, item);
  }

  for (const item of localLeads) {
    if (deletedSet.has(item.id) || deletedSet.has(item.slug)) continue;
    const key = item.slug || item.id;
    const prev = byKey.get(key);
    byKey.set(key, prev ? mergeTwoLeads(prev, item) : item);
  }

  return Array.from(byKey.values()).sort(
    (a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0)
  );
}

export interface DailySalesProgress {
  closedTodayUsd: number;
  closedTotalUsd: number;
  contactedTodayCount: number;
  hotLeadsCount: number;
  totalViews: number;
  sourcesBreakdown: PreviewSourcesMap;
}

export function getDailySalesProgress(
  leads: CrmLeadRecord[],
  defaultPriceUsd: number,
  now = Date.now()
): DailySalesProgress {
  const todayKey = new Date(now).toISOString().slice(0, 10);
  let closedTodayUsd = 0;
  let closedTotalUsd = 0;
  let contactedTodayCount = 0;
  let hotLeadsCount = 0;
  let totalViews = 0;
  const sourcesBreakdown: PreviewSourcesMap = {};

  for (const lead of leads) {
    totalViews += lead.views;
    if (lead.sources) {
      for (const [src, cnt] of Object.entries(lead.sources) as Array<
        [PreviewTrafficSource, number | undefined]
      >) {
        if (typeof cnt === 'number' && cnt > 0) {
          sourcesBreakdown[src] = (sourcesBreakdown[src] ?? 0) + cnt;
        }
      }
    } else if (lead.views > 0) {
      const src = lead.lastSource ?? 'direct';
      sourcesBreakdown[src] = (sourcesBreakdown[src] ?? 0) + lead.views;
    }

    const amount = lead.dealUsd ?? defaultPriceUsd;

    if (lead.stage === 'cerrado') {
      closedTotalUsd += amount;
      if ((lead.updatedAt ?? '').slice(0, 10) === todayKey) {
        closedTodayUsd += amount;
      }
    } else if (lead.stage !== 'descartado') {
      if (lead.views > 0 || lead.ctaClicks > 0 || lead.stage === 'interesado') {
        hotLeadsCount += 1;
      }
    }

    if ((lead.contactedAt ?? '').slice(0, 10) === todayKey) {
      contactedTodayCount += 1;
    }
  }

  return {
    closedTodayUsd,
    closedTotalUsd,
    contactedTodayCount,
    hotLeadsCount,
    totalViews,
    sourcesBreakdown,
  };
}

export function buildQuickWhatsAppPitch(params: {
  businessName: string;
  previewUrl: string;
  nicheLabel?: string;
}): string {
  const { businessName, previewUrl, nicheLabel } = params;
  const nicheHint = nicheLabel ? ` (${nicheLabel})` : '';
  return (
    `Hola, equipo de *${businessName}*${nicheHint} 👋\n\n` +
    `Les diseñé una vista previa de página web con sus datos y botón directo a su WhatsApp para que los clientes de Google los consigan y escriban de una vez:\n\n` +
    `👉 ${previewUrl}\n\n` +
    `Si les gusta cómo quedó, podemos adaptarla con sus fotos reales hoy mismo sin compromiso. ¿La pudieron abrir?`
  );
}

export function buildOmnichannelPitch(params: {
  platform: Exclude<PreviewTrafficSource, 'direct'>;
  businessName: string;
  previewUrl: string;
  nicheLabel?: string;
  step?: 'hook' | 'demo';
}): string {
  const { platform, businessName, previewUrl, nicheLabel, step = 'demo' } = params;
  const trackedUrl = appendSourceParam(previewUrl, platform);
  const nicheHint = nicheLabel ? ` de ${nicheLabel}` : '';

  if (platform === 'whatsapp') {
    return buildQuickWhatsAppPitch({ businessName, previewUrl: trackedUrl, nicheLabel });
  }

  if (platform === 'instagram') {
    if (step === 'hook') {
      return `¡Hola, equipo de ${businessName}! 👋 Vi su perfil y me gustó su trabajo${nicheHint}. Les armé una muestra de página web lista con su botón directo a WhatsApp para que los clientes de Google les escriban sin perderse. ¿Se las paso por aquí para que la miren?`;
    }
    return `Aquí tienen la vista previa de ${businessName} lista para probar desde el teléfono 👇\n${trackedUrl}\n\nSi les gusta, se las activo con sus fotos reales y sin mensualidades. ¿Qué les parece?`;
  }

  if (platform === 'facebook') {
    return `Hola, equipo de ${businessName} 👋 Vi su página y les diseñé una muestra web con sus datos y botón directo a WhatsApp para captar más clientes de Google:\n\n👉 ${trackedUrl}\n\nSi quieren cambiar algún texto o foto me avisan y lo ajustamos sin compromiso. ¿Qué tal la ven?`;
  }

  if (platform === 'tiktok') {
    return `¡Hola! Vi su perfil de ${businessName} 🔥 Les armé una web de muestra con su botón directo a WhatsApp para que no pierdan clientes en el enlace del perfil:\n👉 ${trackedUrl}`;
  }

  if (platform === 'telegram') {
    return `Hola, equipo de ${businessName} 👋 Les dejo esta vista previa de página web con sus datos, servicios y botón directo a WhatsApp:\n👉 ${trackedUrl}\n\nSi les gusta, la personalizamos con sus fotos reales y queda online en 24-48h.`;
  }

  if (platform === 'x') {
    return `Hola ${businessName} 👋 Les preparé una vista previa de página web lista para recibir clientes directo a WhatsApp: ${trackedUrl} ¿Qué opinan?`;
  }

  if (platform === 'email') {
    return (
      `Hola, equipo de ${businessName}:\n\n` +
      `Les preparé sin compromiso una propuesta de página web profesional lista para móvil, con sus servicios y botón directo a su WhatsApp para captar clientes desde Google:\n\n` +
      `${trackedUrl}\n\n` +
      `Podemos adaptarla con su logo y fotos reales en 24 a 48 horas con pago único (sin mensualidades). Quedo atento por si desean hacer algún cambio.`
    );
  }

  return `Hola ${businessName}, les diseñé una muestra de su página web con botón directo a WhatsApp: ${trackedUrl} - Me cuentan qué tal!`;
}
