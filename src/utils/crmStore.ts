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

export type CrmChannel = 'whatsapp' | 'instagram' | 'tiktok' | 'facebook' | 'telegram' | 'call';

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

export interface PreviewStatsDto {
  slug: string;
  views: number;
  ctaClicks: number;
  lastViewedAt: string;
  lastCtaAt?: string;
  lastDevice?: 'mobile' | 'desktop';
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

    const statsChanged =
      nextViews !== prevViews ||
      nextCta !== prevCta ||
      nextStage !== lead.stage ||
      (stat.lastViewedAt && stat.lastViewedAt !== lead.lastViewedAt) ||
      (stat.lastCtaAt && stat.lastCtaAt !== lead.lastCtaAt) ||
      (stat.lastDevice && stat.lastDevice !== lead.lastDevice);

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
  const { lead, kind = 'auto', priceLabel = '$170 USD' } = params;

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
    `Para activar su página web definitiva (${lead.previewUrl}) con su dominio propio, sus fotos reales y cualquier ajuste a medida, la inversión única es de *${priceLabel}*.\n\n` +
    `Pueden abonar cómodamente por:\n` +
    `• Pago Móvil / Transferencia (tasa BCV)\n` +
    `• Binance USDT\n` +
    `• Zelle\n\n` +
    `Apenas me pasen su logo/fotos y el comprobante por aquí, en 24-48h queda 100% online 🚀`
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
  if (urgency === 'hot_cta') return '¡Tocó Activar Web!';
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
