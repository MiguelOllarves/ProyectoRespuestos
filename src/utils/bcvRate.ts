export const DEFAULT_BCV_RATE = 939.76;

const STORAGE_KEY = 'maom_bcv_rate_v1';
const CACHE_TTL_MS = 30 * 60 * 1000;
const DIRECT_UPSTREAM_URL = 'https://ve.dolarapi.com/v1/dolares/oficial';

export interface BcvRateSnapshot {
  rate: number;
  updatedAt: string;
  source: string;
  live: boolean;
  fetchedAtMs: number;
}

const DEFAULT_SNAPSHOT: BcvRateSnapshot = {
  rate: DEFAULT_BCV_RATE,
  updatedAt: '2026-12-16T00:00:00-04:00',
  source: 'BCV Oficial',
  live: false,
  fetchedAtMs: 0,
};

let memorySnapshot: BcvRateSnapshot | null = null;
let inflightRequest: Promise<BcvRateSnapshot> | null = null;
const listeners = new Set<(snapshot: BcvRateSnapshot) => void>();

export function formatUsd(amountUsd: number): string {
  const safe = Number.isFinite(amountUsd) ? amountUsd : 0;
  return `$${safe.toFixed(2)}`;
}

export function formatBs(amountUsd: number, rate: number): string {
  const safeUsd = Number.isFinite(amountUsd) ? amountUsd : 0;
  const safeRate = Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_BCV_RATE;
  const bs = Math.round(safeUsd * safeRate * 100) / 100;
  return `Bs. ${bs.toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatBcvRate(rate: number): string {
  const safeRate = Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_BCV_RATE;
  return `Bs. ${safeRate.toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDualPrice(amountUsd: number, rate: number): string {
  return `${formatUsd(amountUsd)} · ${formatBs(amountUsd, rate)}`;
}

export function loadCachedBcvRate(): BcvRateSnapshot {
  if (memorySnapshot) return memorySnapshot;
  if (typeof window === 'undefined') return DEFAULT_SNAPSHOT;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SNAPSHOT;
    const parsed = JSON.parse(raw) as Partial<BcvRateSnapshot>;
    if (typeof parsed.rate === 'number' && Number.isFinite(parsed.rate) && parsed.rate > 0) {
      const normalized: BcvRateSnapshot = {
        rate: Math.round(parsed.rate * 100) / 100,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : DEFAULT_SNAPSHOT.updatedAt,
        source: typeof parsed.source === 'string' ? parsed.source : 'BCV Oficial',
        live: Boolean(parsed.live),
        fetchedAtMs: typeof parsed.fetchedAtMs === 'number' ? parsed.fetchedAtMs : 0,
      };
      memorySnapshot = normalized;
      return normalized;
    }
  } catch {
    // Ignore storage read errors
  }

  return DEFAULT_SNAPSHOT;
}

export function saveCachedBcvRate(snapshot: BcvRateSnapshot): void {
  memorySnapshot = snapshot;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage write errors
    }
  }
  for (const listener of listeners) {
    listener(snapshot);
  }
}

export function subscribeBcvRate(listener: (snapshot: BcvRateSnapshot) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function fetchFromApiEndpoint(): Promise<BcvRateSnapshot | null> {
  if (typeof window === 'undefined') return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch('/api/bcv', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      rate?: unknown;
      updatedAt?: unknown;
      source?: unknown;
      live?: unknown;
    };
    const rate = typeof data.rate === 'number' ? data.rate : Number(data.rate);
    if (!Number.isFinite(rate) || rate <= 0) return null;
    return {
      rate: Math.round(rate * 100) / 100,
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
      source: typeof data.source === 'string' ? data.source : 'BCV Oficial',
      live: Boolean(data.live),
      fetchedAtMs: Date.now(),
    };
  } catch {
    window.clearTimeout(timer);
    return null;
  }
}

async function fetchDirectFromDolarApi(): Promise<BcvRateSnapshot | null> {
  if (typeof window === 'undefined') return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(DIRECT_UPSTREAM_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      promedio?: unknown;
      fechaActualizacion?: unknown;
    };
    const rawRate = typeof data.promedio === 'number' ? data.promedio : Number(data.promedio);
    if (!Number.isFinite(rawRate) || rawRate <= 0) return null;
    return {
      rate: Math.round(rawRate * 100) / 100,
      updatedAt:
        typeof data.fechaActualizacion === 'string' && data.fechaActualizacion.trim()
          ? data.fechaActualizacion
          : new Date().toISOString(),
      source: 'BCV Oficial',
      live: true,
      fetchedAtMs: Date.now(),
    };
  } catch {
    window.clearTimeout(timer);
    return null;
  }
}

export async function fetchLiveBcvRate(forceRefresh = false): Promise<BcvRateSnapshot> {
  const current = loadCachedBcvRate();
  if (!forceRefresh && current.fetchedAtMs > 0 && Date.now() - current.fetchedAtMs < CACHE_TTL_MS) {
    return current;
  }

  if (inflightRequest && !forceRefresh) {
    return inflightRequest;
  }

  inflightRequest = (async () => {
    try {
      const apiSnap = await fetchFromApiEndpoint();
      if (apiSnap && apiSnap.live) {
        saveCachedBcvRate(apiSnap);
        return apiSnap;
      }

      const directSnap = await fetchDirectFromDolarApi();
      if (directSnap) {
        saveCachedBcvRate(directSnap);
        return directSnap;
      }

      if (apiSnap) {
        saveCachedBcvRate(apiSnap);
        return apiSnap;
      }

      return current;
    } finally {
      inflightRequest = null;
    }
  })();

  return inflightRequest;
}
