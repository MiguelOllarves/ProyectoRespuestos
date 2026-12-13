import { get, put } from '@vercel/blob';
import { Redis } from '@upstash/redis';

export type PreviewNicheKey = 'salud' | 'automotriz' | 'barberia' | 'tecnico' | 'gastronomia';
export type StorageProvider = 'redis' | 'blob' | 'none';

export interface StoredPreviewRecord {
  slug: string;
  n: string;
  t: string;
  d: string;
  r: string;
  c: string;
  h: string;
  nicho: PreviewNicheKey;
  updatedAt: string;
}

export const NICHE_OG_IMAGES: Record<PreviewNicheKey, string> = {
  salud: '/og/corona-odontologia.jpg',
  automotriz: '/og/super-shai.jpg',
  barberia: '/og/barberia-imperial.jpg',
  tecnico: '/og/frio-express.jpg',
  gastronomia: '/og/brasa-urbana.jpg',
};

const VALID_NICHES = new Set<PreviewNicheKey>([
  'salud',
  'automotriz',
  'barberia',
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
  if (getRedisCredentials()) return 'redis';
  if (process.env.BLOB_READ_WRITE_TOKEN) return 'blob';
  return 'none';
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
  if (val === 'belleza' || val === 'estetica') return 'barberia';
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

  return {
    slug,
    n,
    t: asTrimmedString(input.t, 40) || '0412-0000000',
    d: asTrimmedString(input.d, 180) || 'Caracas, Venezuela',
    r: asTrimmedString(input.r, 10) || '5.0',
    c: asTrimmedString(input.c, 12) || '45',
    h: asTrimmedString(input.h, 100) || 'Lun a Sáb · Horario comercial',
    nicho: normalizeNicheKey(input.nicho),
    updatedAt: new Date().toISOString(),
  };
}

function getPreferredBlobAccess(): 'public' | 'private' {
  return process.env.BLOB_ACCESS === 'private' ? 'private' : 'public';
}

function isBlobAccessMismatchError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return msg.includes('private') || msg.includes('public') || msg.includes('access');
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

  if (provider === 'redis') {
    const redis = createRedisClient();
    await redis.set(`preview:${record.slug}`, record, { ex: 60 * 60 * 24 * 180 });
    return { provider };
  }

  const pathname = `previews/${record.slug}.json`;
  const payload = JSON.stringify(record);
  const primaryAccess = getPreferredBlobAccess();
  const secondaryAccess: 'public' | 'private' = primaryAccess === 'public' ? 'private' : 'public';

  try {
    await put(pathname, payload, {
      access: primaryAccess,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    });
  } catch (err) {
    if (!isBlobAccessMismatchError(err)) throw err;
    await put(pathname, payload, {
      access: secondaryAccess,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    });
  }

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

  if (provider === 'redis') {
    const redis = createRedisClient();
    const record = await redis.get<StoredPreviewRecord>(`preview:${slug}`);
    return { record: record ?? null, provider };
  }

  const pathname = `previews/${slug}.json`;
  const primaryAccess = getPreferredBlobAccess();
  const secondaryAccess: 'public' | 'private' = primaryAccess === 'public' ? 'private' : 'public';

  let result = null;
  try {
    result = await get(pathname, { access: primaryAccess });
  } catch (err) {
    if (err instanceof Error && err.name === 'BlobNotFoundError') {
      return { record: null, provider };
    }
    if (!isBlobAccessMismatchError(err)) throw err;
    try {
      result = await get(pathname, { access: secondaryAccess });
    } catch (retryErr) {
      if (retryErr instanceof Error && retryErr.name === 'BlobNotFoundError') {
        return { record: null, provider };
      }
      throw retryErr;
    }
  }

  if (!result || result.statusCode !== 200) {
    return { record: null, provider };
  }

  const record = (await new Response(result.stream).json()) as StoredPreviewRecord;
  return { record, provider };
}
