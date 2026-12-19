import { Redis } from '@upstash/redis';

export type PreviewNicheKey =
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
export type StorageProvider = 'redis' | 'none';

export interface StoredPreviewRecord {
  slug: string;
  n: string;
  t: string;
  d: string;
  r: string;
  c: string;
  h: string;
  nicho: PreviewNicheKey;
  s?: string;
  updatedAt: string;
}

export type PreviewStatsEvent = 'view' | 'cta';

export type PreviewDeviceKind = 'mobile' | 'desktop';

export type PreviewCtaIntent = 'activate_100' | 'activate_150' | 'customize';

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

export interface PreviewStatsRecord {
  slug: string;
  views: number;
  ctaClicks: number;
  lastViewedAt: string;
  lastCtaAt?: string;
  lastDevice?: PreviewDeviceKind;
  lastIntent?: PreviewCtaIntent;
  lastSource?: PreviewTrafficSource;
  sources?: PreviewSourcesMap;
}

export type StoredCrmStage = 'contactado' | 'vio_demo' | 'interesado' | 'cerrado' | 'descartado';

export type StoredCrmChannel =
  | 'whatsapp'
  | 'instagram'
  | 'tiktok'
  | 'facebook'
  | 'telegram'
  | 'x'
  | 'email'
  | 'sms'
  | 'call';

export interface StoredCrmLead {
  id: string;
  slug: string;
  name: string;
  nicho: PreviewNicheKey;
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
  channel: StoredCrmChannel;
  stage: StoredCrmStage;
  previewUrl: string;
  contactedAt: string;
  followUpStep: 0 | 1 | 2;
  nextFollowUpAt: string;
  lastFollowUpAt?: string;
  views: number;
  ctaClicks: number;
  lastViewedAt?: string;
  lastCtaAt?: string;
  lastDevice?: PreviewDeviceKind;
  lastIntent?: PreviewCtaIntent;
  lastSource?: PreviewTrafficSource;
  sources?: PreviewSourcesMap;
  dealUsd?: number;
  notes?: string;
  updatedAt: string;
}

export const PREVIEW_OG_IMAGES: Record<PreviewNicheKey, string> = {
  salud: '/og/preview-salud.jpg',
  automotriz: '/og/preview-automotriz.jpg',
  barberia: '/og/preview-barberia.jpg',
  salon: '/og/preview-salon.jpg',
  tecnico: '/og/preview-exclusiva.jpg',
  gastronomia: '/og/preview-exclusiva.jpg',
  pasteleria: '/og/preview-reposteria.jpg',
  reposteria: '/og/preview-reposteria.jpg',
  fundacion: '/og/fundacion.jpg',
  futbol: '/og/futbol-afem.jpg',
};

const VALID_NICHES = new Set<PreviewNicheKey>([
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

const SLUG_LEGAL_STOPWORDS = new Set(['ca', 'c', 'a', 'sa', 's', 'srl', 'ltda', 'inc', 'llc']);
const SLUG_GENERIC_STOPWORDS = new Set([
  'fundacion',
  'ong',
  'asociacion',
  'clinica',
  'consultorio',
  'centro',
  'instituto',
  'unidad',
  'odontologica',
  'odontologico',
  'odontologia',
  'dental',
  'auto',
  'repuestos',
  'autorepuestos',
  'taller',
  'mecanico',
  'barberia',
  'barber',
  'peluqueria',
  'salon',
  'estetica',
  'spa',
  'nails',
  'unas',
  'studio',
  'estudio',
  'restaurante',
  'restaurant',
  'servicios',
  'tecnicos',
  'integral',
  'de',
  'del',
  'la',
  'las',
  'el',
  'los',
  'y',
]);

function getRedisCredentials(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (url && token) {
    return { url, token };
  }
  return null;
}

export function detectStorageProvider(): StorageProvider {
  return getRedisCredentials() ? 'redis' : 'none';
}

export function sanitizePreviewSlug(raw: string): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
  return cleaned;
}

export function smartSlugifyBusinessName(name: string): string {
  const ascii = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();

  if (!ascii) return 'demo';

  const rawTokens = ascii.split(/\s+/).filter(Boolean);
  const withoutLegal = rawTokens.filter((tok) => !SLUG_LEGAL_STOPWORDS.has(tok));
  const baseTokens = withoutLegal.length > 0 ? withoutLegal : rawTokens;
  const brandTokens = baseTokens.filter((tok) => !SLUG_GENERIC_STOPWORDS.has(tok));
  const hasMeaningfulBrand = brandTokens.some((tok) => tok.length >= 2);
  const chosenTokens = hasMeaningfulBrand ? brandTokens : baseTokens;

  return (
    chosenTokens
      .join('-')
      .replace(/-{2,}/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36)
      .replace(/-+$/g, '') || 'demo'
  );
}

function asTrimmedString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function normalizeNicheKey(raw: unknown): PreviewNicheKey {
  const val = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (VALID_NICHES.has(val as PreviewNicheKey)) {
    return val as PreviewNicheKey;
  }
  if (val === 'odontologia' || val === 'clinica') return 'salud';
  if (val === 'repuestos' || val === 'taller' || val === 'auto') return 'automotriz';
  if (
    val === 'salon' ||
    val === 'peluqueria' ||
    val === 'belleza' ||
    val === 'estetica' ||
    val === 'unas' ||
    val === 'manicure' ||
    val === 'spa'
  ) {
    return 'salon';
  }
  if (val === 'barberia' || val === 'barber') return 'barberia';
  if (val === 'servicios' || val === 'refrigeracion') return 'tecnico';
  if (val === 'restaurante' || val === 'comida') return 'gastronomia';
  if (
    val === 'futbol' ||
    val === 'fútbol' ||
    val === 'academia' ||
    val === 'academia de futbol' ||
    val === 'academia de fútbol' ||
    val === 'escuela de futbol' ||
    val === 'escuela de fútbol' ||
    val === 'club de futbol' ||
    val === 'club de fútbol' ||
    val === 'cantera'
  ) {
    return 'futbol';
  }
  if (
    val === 'fundaciones' ||
    val === 'ong' ||
    val === 'ayuda social' ||
    val === 'ayuda-social' ||
    val === 'social' ||
    val === 'caridad' ||
    val === 'asociacion' ||
    val === 'asociacion civil'
  ) {
    return 'fundacion';
  }
  return 'salud';
}

export function sanitizePreviewPayload(
  input: Record<string, unknown>
): StoredPreviewRecord | null {
  const n = asTrimmedString(input.n, 120);
  if (!n) return null;

  const rawSlug = asTrimmedString(input.slug, 64);
  const slug = sanitizePreviewSlug(rawSlug) || smartSlugifyBusinessName(n);
  if (!slug) return null;

  const rawSeller = asTrimmedString(input.s, 20).replace(/\D/g, '');

  return {
    slug,
    n,
    t: asTrimmedString(input.t, 40) || '0412-0000000',
    d: asTrimmedString(input.d, 180) || 'Caracas, Venezuela',
    r: asTrimmedString(input.r, 10) || '5.0',
    c: asTrimmedString(input.c, 12) || '45',
    h: asTrimmedString(input.h, 100) || 'Lun a Sáb · Horario comercial',
    nicho: normalizeNicheKey(input.nicho),
    ...(rawSeller.length >= 10 ? { s: rawSeller } : {}),
    updatedAt: new Date().toISOString(),
  };
}

function createRedisClient(): Redis {
  const creds = getRedisCredentials();
  if (!creds) {
    throw new Error('REDIS_NOT_CONFIGURED');
  }
  return new Redis({ url: creds.url, token: creds.token });
}

export async function savePreviewRecord(
  record: StoredPreviewRecord
): Promise<{ provider: StorageProvider }> {
  const provider = detectStorageProvider();
  if (provider === 'none') {
    throw new Error('STORAGE_NOT_CONFIGURED');
  }

  const redis = createRedisClient();
  await redis.set(`preview:${record.slug}`, record, { ex: 60 * 60 * 24 * 180 });
  return { provider };
}

export async function getPreviewRecord(
  rawSlug: string
): Promise<{ record: StoredPreviewRecord | null; provider: StorageProvider }> {
  const slug = sanitizePreviewSlug(rawSlug);
  const provider = detectStorageProvider();
  if (!slug || provider === 'none') {
    return { record: null, provider };
  }

  const redis = createRedisClient();
  const record = await redis.get<StoredPreviewRecord>(`preview:${slug}`);
  return { record: record ?? null, provider };
}

const STATS_TTL_SECONDS = 60 * 60 * 24 * 180;
const CRM_TTL_SECONDS = 60 * 60 * 24 * 365;

const VALID_CTA_INTENTS = new Set<PreviewCtaIntent>([
  'activate_100',
  'activate_150',
  'customize',
]);

export function sanitizeCtaIntent(raw: unknown): PreviewCtaIntent | undefined {
  if (typeof raw !== 'string') return undefined;
  const clean = raw.trim().toLowerCase() as PreviewCtaIntent;
  return VALID_CTA_INTENTS.has(clean) ? clean : undefined;
}

const VALID_TRAFFIC_SOURCES = new Set<PreviewTrafficSource>([
  'whatsapp',
  'instagram',
  'facebook',
  'tiktok',
  'telegram',
  'x',
  'email',
  'sms',
  'direct',
]);

export function sanitizeTrafficSource(raw: unknown): PreviewTrafficSource {
  if (typeof raw !== 'string') return 'direct';
  const clean = raw.trim().toLowerCase();
  if (clean === 'wa' || clean === 'whatsapp') return 'whatsapp';
  if (clean === 'ig' || clean === 'instagram') return 'instagram';
  if (clean === 'fb' || clean === 'facebook' || clean === 'messenger') return 'facebook';
  if (clean === 'tt' || clean === 'tiktok') return 'tiktok';
  if (clean === 'tg' || clean === 'telegram') return 'telegram';
  if (clean === 'x' || clean === 'twitter') return 'x';
  if (clean === 'mail' || clean === 'email' || clean === 'gmail') return 'email';
  if (clean === 'sms') return 'sms';
  return VALID_TRAFFIC_SOURCES.has(clean as PreviewTrafficSource)
    ? (clean as PreviewTrafficSource)
    : 'direct';
}

function sanitizeSourcesMap(raw: unknown): PreviewSourcesMap | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const out: PreviewSourcesMap = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const src = sanitizeTrafficSource(k);
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
      out[src] = (out[src] ?? 0) + Math.floor(v);
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function mergeSourcesMaps(a?: PreviewSourcesMap, b?: PreviewSourcesMap): PreviewSourcesMap | undefined {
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

export async function recordPreviewEvent(
  rawSlug: string,
  event: PreviewStatsEvent,
  device?: PreviewDeviceKind,
  intent?: PreviewCtaIntent,
  source?: PreviewTrafficSource
): Promise<{ stats: PreviewStatsRecord | null; provider: StorageProvider }> {
  const slug = sanitizePreviewSlug(rawSlug);
  const provider = detectStorageProvider();
  if (!slug || provider === 'none') {
    return { stats: null, provider };
  }

  const redis = createRedisClient();
  const key = `stats:${slug}`;
  const existing = await redis.get<PreviewStatsRecord>(key);
  const nowIso = new Date().toISOString();
  const cleanIntent = sanitizeCtaIntent(intent);
  const cleanSource = source ? sanitizeTrafficSource(source) : undefined;
  const nextSources: PreviewSourcesMap = { ...(existing?.sources ?? {}) };

  if (event === 'view' && cleanSource) {
    nextSources[cleanSource] = (nextSources[cleanSource] ?? 0) + 1;
  } else if (event === 'cta' && cleanSource && !nextSources[cleanSource]) {
    nextSources[cleanSource] = 1;
  }

  const next: PreviewStatsRecord = {
    slug,
    views: (existing?.views ?? 0) + (event === 'view' ? 1 : 0),
    ctaClicks: (existing?.ctaClicks ?? 0) + (event === 'cta' ? 1 : 0),
    lastViewedAt: existing?.lastViewedAt || nowIso,
    lastCtaAt: existing?.lastCtaAt,
    lastDevice: device ?? existing?.lastDevice,
    lastIntent: existing?.lastIntent,
    lastSource: cleanSource && cleanSource !== 'direct' ? cleanSource : existing?.lastSource ?? cleanSource,
    sources: Object.keys(nextSources).length > 0 ? nextSources : existing?.sources,
  };

  if (event === 'view') {
    next.lastViewedAt = nowIso;
  } else if (event === 'cta') {
    next.lastCtaAt = nowIso;
    if (cleanIntent) {
      next.lastIntent = cleanIntent;
    }
    if (!existing?.lastViewedAt) {
      next.lastViewedAt = nowIso;
    }
  }

  await redis.set(key, next, { ex: STATS_TTL_SECONDS });
  return { stats: next, provider };
}

export async function getBatchPreviewStats(
  rawSlugs: string[]
): Promise<{ statsBySlug: Record<string, PreviewStatsRecord>; provider: StorageProvider }> {
  const provider = detectStorageProvider();
  if (provider === 'none') {
    return { statsBySlug: {}, provider };
  }

  const uniqueSlugs = Array.from(
    new Set(
      rawSlugs
        .map((s) => sanitizePreviewSlug(s))
        .filter((s) => s.length > 0)
    )
  ).slice(0, 100);

  if (uniqueSlugs.length === 0) {
    return { statsBySlug: {}, provider };
  }

  const redis = createRedisClient();
  const keys = uniqueSlugs.map((slug) => `stats:${slug}`);
  const rows = await redis.mget<Array<PreviewStatsRecord | null>>(...keys);

  const statsBySlug: Record<string, PreviewStatsRecord> = {};
  uniqueSlugs.forEach((slug, idx) => {
    const item = rows?.[idx];
    if (item && typeof item.views === 'number') {
      statsBySlug[slug] = item;
    }
  });

  return { statsBySlug, provider };
}

const VALID_CRM_STAGES = new Set<StoredCrmStage>([
  'contactado',
  'vio_demo',
  'interesado',
  'cerrado',
  'descartado',
]);

const VALID_CRM_CHANNELS = new Set<StoredCrmChannel>([
  'whatsapp',
  'instagram',
  'tiktok',
  'facebook',
  'telegram',
  'x',
  'email',
  'sms',
  'call',
]);

const STAGE_RANK: Record<StoredCrmStage, number> = {
  contactado: 0,
  vio_demo: 1,
  interesado: 2,
  cerrado: 3,
  descartado: 4,
};

export function sanitizeWorkspaceKey(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return 'maom';
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 40);
  return clean.length >= 2 ? clean : 'maom';
}

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function sanitizeStoredCrmLead(raw: unknown): StoredCrmLead | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const id = clampString(obj.id, 80);
  const slug = sanitizePreviewSlug(String(obj.slug ?? ''));
  const name = clampString(obj.name, 120);
  if (!id || !slug || !name) return null;

  const rawNicho = clampString(obj.nicho, 24) as PreviewNicheKey;
  const nicho: PreviewNicheKey = VALID_NICHES.has(rawNicho) ? rawNicho : 'automotriz';

  const rawChannel = clampString(obj.channel, 20) as StoredCrmChannel;
  const channel: StoredCrmChannel = VALID_CRM_CHANNELS.has(rawChannel) ? rawChannel : 'whatsapp';

  const rawStage = clampString(obj.stage, 20) as StoredCrmStage;
  const stage: StoredCrmStage = VALID_CRM_STAGES.has(rawStage) ? rawStage : 'contactado';

  const nowIso = new Date().toISOString();
  const followUpRaw = obj.followUpStep;
  const followUpStep: 0 | 1 | 2 = followUpRaw === 1 || followUpRaw === 2 ? followUpRaw : 0;

  const views =
    typeof obj.views === 'number' && Number.isFinite(obj.views) && obj.views > 0
      ? Math.floor(obj.views)
      : 0;
  const ctaClicks =
    typeof obj.ctaClicks === 'number' && Number.isFinite(obj.ctaClicks) && obj.ctaClicks > 0
      ? Math.floor(obj.ctaClicks)
      : 0;

  const dealRaw =
    typeof obj.dealUsd === 'number' && Number.isFinite(obj.dealUsd) && obj.dealUsd > 0
      ? Math.round(obj.dealUsd)
      : undefined;

  const lastDevice: PreviewDeviceKind | undefined =
    obj.lastDevice === 'mobile' || obj.lastDevice === 'desktop' ? obj.lastDevice : undefined;

  const lastIntent = sanitizeCtaIntent(obj.lastIntent);

  const sanitized: StoredCrmLead = {
    id,
    slug,
    name,
    nicho,
    address: clampString(obj.address, 200),
    rating: clampString(obj.rating, 10),
    reviewsCount: clampString(obj.reviewsCount, 20),
    hours: clampString(obj.hours, 120),
    phoneDisplay: clampString(obj.phoneDisplay, 40),
    whatsappNumber: clampString(obj.whatsappNumber, 25),
    channel,
    stage,
    previewUrl: clampString(obj.previewUrl, 500),
    contactedAt: clampString(obj.contactedAt, 40) || nowIso,
    followUpStep,
    nextFollowUpAt: clampString(obj.nextFollowUpAt, 40) || nowIso,
    views,
    ctaClicks,
    updatedAt: clampString(obj.updatedAt, 40) || nowIso,
  };

  const ig = clampString(obj.instagramHandle, 80);
  if (ig) sanitized.instagramHandle = ig;
  const tt = clampString(obj.tiktokHandle, 80);
  if (tt) sanitized.tiktokHandle = tt;
  const fb = clampString(obj.facebookHandle, 80);
  if (fb) sanitized.facebookHandle = fb;
  const fbUrl = clampString(obj.facebookUrl, 300);
  if (fbUrl) sanitized.facebookUrl = fbUrl;
  const tg = clampString(obj.telegramHandle, 80);
  if (tg) sanitized.telegramHandle = tg;
  const lastFu = clampString(obj.lastFollowUpAt, 40);
  if (lastFu) sanitized.lastFollowUpAt = lastFu;
  const lastView = clampString(obj.lastViewedAt, 40);
  if (lastView) sanitized.lastViewedAt = lastView;
  const lastCta = clampString(obj.lastCtaAt, 40);
  if (lastCta) sanitized.lastCtaAt = lastCta;
  if (lastDevice) sanitized.lastDevice = lastDevice;
  if (lastIntent) sanitized.lastIntent = lastIntent;
  if (typeof obj.lastSource === 'string' && obj.lastSource.trim()) {
    sanitized.lastSource = sanitizeTrafficSource(obj.lastSource);
  }
  const cleanSources = sanitizeSourcesMap(obj.sources);
  if (cleanSources) sanitized.sources = cleanSources;
  if (dealRaw !== undefined) sanitized.dealUsd = dealRaw;
  const notes = clampString(obj.notes, 400);
  if (notes) sanitized.notes = notes;

  return sanitized;
}

function pickLatestIso(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

function mergeTwoStoredCrmLeads(base: StoredCrmLead, incoming: StoredCrmLead): StoredCrmLead {
  const baseUpdated = Date.parse(base.updatedAt) || 0;
  const incUpdated = Date.parse(incoming.updatedAt) || 0;
  const primary = incUpdated >= baseUpdated ? incoming : base;
  const secondary = primary === incoming ? base : incoming;

  const lastViewedAt = pickLatestIso(base.lastViewedAt, incoming.lastViewedAt);
  const lastCtaAt = pickLatestIso(base.lastCtaAt, incoming.lastCtaAt);

  let stage: StoredCrmStage = primary.stage;
  if (primary.stage !== 'descartado' && secondary.stage !== 'descartado') {
    stage = STAGE_RANK[primary.stage] >= STAGE_RANK[secondary.stage] ? primary.stage : secondary.stage;
  }

  let lastIntent = primary.lastIntent ?? secondary.lastIntent;
  if (incoming.lastCtaAt && (!base.lastCtaAt || Date.parse(incoming.lastCtaAt) >= Date.parse(base.lastCtaAt))) {
    lastIntent = incoming.lastIntent ?? lastIntent;
  }

  return {
    ...secondary,
    ...primary,
    stage,
    followUpStep:
      primary.followUpStep >= secondary.followUpStep ? primary.followUpStep : secondary.followUpStep,
    views: Math.max(base.views, incoming.views),
    ctaClicks: Math.max(base.ctaClicks, incoming.ctaClicks),
    lastViewedAt,
    lastCtaAt,
    lastDevice: primary.lastDevice ?? secondary.lastDevice,
    lastIntent,
    lastSource:
      primary.lastSource && primary.lastSource !== 'direct'
        ? primary.lastSource
        : secondary.lastSource ?? primary.lastSource,
    sources: mergeSourcesMaps(base.sources, incoming.sources),
    notes: primary.notes || secondary.notes,
    phoneDisplay: primary.phoneDisplay || secondary.phoneDisplay,
    whatsappNumber: primary.whatsappNumber || secondary.whatsappNumber,
    dealUsd: primary.dealUsd ?? secondary.dealUsd,
    updatedAt: pickLatestIso(base.updatedAt, incoming.updatedAt) ?? primary.updatedAt,
  };
}

export async function getCloudCrmLeads(
  rawWorkspaceKey: string
): Promise<{ workspaceKey: string; leads: StoredCrmLead[]; provider: StorageProvider }> {
  const workspaceKey = sanitizeWorkspaceKey(rawWorkspaceKey);
  const provider = detectStorageProvider();
  if (provider === 'none') {
    return { workspaceKey, leads: [], provider };
  }

  const redis = createRedisClient();
  const raw = await redis.get<unknown>(`crm:${workspaceKey}`);
  const leads = Array.isArray(raw)
    ? raw.map((item) => sanitizeStoredCrmLead(item)).filter((x): x is StoredCrmLead => x !== null)
    : [];

  return { workspaceKey, leads: leads.slice(0, 500), provider };
}

export async function mergeAndSaveCloudCrmLeads(
  rawWorkspaceKey: string,
  incomingRaw: unknown[],
  deletedIdsRaw: string[] = []
): Promise<{ workspaceKey: string; leads: StoredCrmLead[]; provider: StorageProvider }> {
  const { workspaceKey, leads: existing, provider } = await getCloudCrmLeads(rawWorkspaceKey);
  if (provider === 'none') {
    throw new Error('STORAGE_NOT_CONFIGURED');
  }

  const deletedSet = new Set(
    deletedIdsRaw.filter((id) => typeof id === 'string' && id.trim().length > 0).map((id) => id.trim())
  );

  const byKey = new Map<string, StoredCrmLead>();
  for (const item of existing) {
    if (deletedSet.has(item.id) || deletedSet.has(item.slug)) continue;
    byKey.set(item.slug || item.id, item);
  }

  for (const rawItem of incomingRaw) {
    const clean = sanitizeStoredCrmLead(rawItem);
    if (!clean) continue;
    if (deletedSet.has(clean.id) || deletedSet.has(clean.slug)) continue;
    const mapKey = clean.slug || clean.id;
    const prev = byKey.get(mapKey);
    byKey.set(mapKey, prev ? mergeTwoStoredCrmLeads(prev, clean) : clean);
  }

  const merged = Array.from(byKey.values())
    .sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0))
    .slice(0, 500);

  const redis = createRedisClient();
  await redis.set(`crm:${workspaceKey}`, merged, { ex: CRM_TTL_SECONDS });

  return { workspaceKey, leads: merged, provider };
}
