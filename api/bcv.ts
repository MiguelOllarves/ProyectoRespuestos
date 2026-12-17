import { metric } from '@vercel/functions';

const FALLBACK_BCV_RATE = 939.76;
const UPSTREAM_URL = 'https://ve.dolarapi.com/v1/dolares/oficial';

interface DolarApiOfficialPayload {
  promedio?: unknown;
  fechaActualizacion?: unknown;
}

export async function GET(): Promise<Response> {
  const startedAt = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(UPSTREAM_URL, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'DemosParaTi-BCV/1.0',
      },
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status}`);
    }

    const payload = (await res.json()) as DolarApiOfficialPayload;
    const rawRate = typeof payload?.promedio === 'number' ? payload.promedio : Number(payload?.promedio);

    if (!Number.isFinite(rawRate) || rawRate <= 0) {
      throw new Error('Invalid BCV promedio');
    }

    const rate = Math.round(rawRate * 100) / 100;
    const updatedAt =
      typeof payload?.fechaActualizacion === 'string' && payload.fechaActualizacion.trim()
        ? payload.fechaActualizacion
        : new Date().toISOString();

    metric('api.bcv.get_ms', Math.round(performance.now() - startedAt), { live: 'true' });

    return Response.json(
      {
        ok: true,
        rate,
        updatedAt,
        source: 'BCV Oficial',
        live: true,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
        },
      }
    );
  } catch (error) {
    clearTimeout(timer);
    console.warn('BCV upstream fallback:', error);
    metric('api.bcv.get_ms', Math.round(performance.now() - startedAt), { live: 'false' });

    return Response.json(
      {
        ok: true,
        rate: FALLBACK_BCV_RATE,
        updatedAt: new Date().toISOString(),
        source: 'BCV Referencial',
        live: false,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=120',
        },
      }
    );
  }
}
