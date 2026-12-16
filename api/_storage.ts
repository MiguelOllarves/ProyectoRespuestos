import { Redis } from '@upstash/redis';

export type PreviewNicheKey =
  | 'salud'
  | 'automotriz'
  | 'barberia'
  | 'salon'
  | 'tecnico'
  | 'gastronomia';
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

export interface PreviewStatsRecord {
  slug: string;
  views: number;
  ctaClicks: number;
  lastViewedAt: string;
  lastCtaAt?: string;
  lastDevice?: PreviewDeviceKind;
}

export const PREVIEW_OG_IMAGES: Record<PreviewNicheKey, string> = {
  salud: '/og/preview-salud.jpg',
  automotriz: '/og/preview-automotriz.jpg',
  barberia: '/og/preview-barberia.jpg',
  salon: '/og/preview-salon.jpg',
  tecnico: '/og/preview-exclusiva.jpg',
  gastronomia: '/og/preview-exclusiva.jpg',
};

const VALID_NICHES = new Set<PreviewNicheKey>([
  'salud',
  'automotriz',
  'barberia',
  'salon',
  'tecnico',
  'gastronomia',
]);

const SLUG_LEGAL_STOPWORDS = new Set(['ca', 'c', 'a', 'sa', 's', 'srl', 'ltda', 'inc', 'llc']);
const SLUG_GENERIC_STOPWORDS = new Set([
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

export async function recordPreviewEvent(
  rawSlug: string,
  event: PreviewStatsEvent,
  device?: PreviewDeviceKind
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

  const next: PreviewStatsRecord = {
    slug,
    views: (existing?.views ?? 0) + (event === 'view' ? 1 : 0),
    ctaClicks: (existing?.ctaClicks ?? 0) + (event === 'cta' ? 1 : 0),
    lastViewedAt: existing?.lastViewedAt || nowIso,
    lastCtaAt: existing?.lastCtaAt,
    lastDevice: device ?? existing?.lastDevice,
  };

  if (event === 'view') {
    next.lastViewedAt = nowIso;
  } else if (event === 'cta') {
    next.lastCtaAt = nowIso;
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
