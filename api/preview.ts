import { metric } from '@vercel/functions';
import {
  detectStorageProvider,
  getBatchPreviewStats,
  getPreviewRecord,
  recordPreviewEvent,
  sanitizeCtaIntent,
  sanitizePreviewPayload,
  sanitizePreviewSlug,
  sanitizeTrafficSource,
  savePreviewRecord,
  type PreviewDeviceKind,
  type PreviewStatsEvent,
  type StoredPreviewRecord,
} from './_storage.js';

interface BatchItemInput {
  id?: unknown;
  record: StoredPreviewRecord;
  explicitSlug: boolean;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const provider = detectStorageProvider();

  if (url.searchParams.get('health') === '1') {
    return Response.json(
      {
        ok: true,
        configured: provider !== 'none',
        provider,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const rawStatsParam = url.searchParams.get('stats');
  if (rawStatsParam !== null) {
    if (provider === 'none') {
      return Response.json(
        {
          ok: true,
          configured: false,
          provider,
          statsBySlug: {},
        },
        { headers: { 'Cache-Control': 'no-store, max-age=0, must-revalidate' } }
      );
    }

    try {
      const slugList = rawStatsParam
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      const { statsBySlug } = await getBatchPreviewStats(slugList);
      return Response.json(
        {
          ok: true,
          configured: true,
          provider,
          statsBySlug,
        },
        { headers: { 'Cache-Control': 'no-store, max-age=0, must-revalidate' } }
      );
    } catch (error) {
      console.error('Error reading batch preview stats:', error);
      return Response.json(
        { ok: false, configured: true, provider, error: 'STATS_READ_ERROR', statsBySlug: {} },
        { status: 500, headers: { 'Cache-Control': 'no-store, max-age=0, must-revalidate' } }
      );
    }
  }

  const rawSlug = url.searchParams.get('slug') ?? '';
  const slug = sanitizePreviewSlug(rawSlug);
  if (!slug) {
    return Response.json({ ok: false, error: 'INVALID_SLUG' }, { status: 400 });
  }

  if (provider === 'none') {
    return Response.json(
      { ok: false, configured: false, error: 'STORAGE_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  const startedAt = performance.now();
  try {
    const { record } = await getPreviewRecord(slug);
    metric('preview.fetched', 1, {
      outcome: record ? 'hit' : 'miss',
      provider,
    });
    metric('preview.storage_latency_ms', Math.round(performance.now() - startedAt), {
      op: 'get',
      provider,
    });

    if (!record) {
      return Response.json({ ok: false, error: 'NOT_FOUND' }, { status: 404 });
    }

    return Response.json(
      { ok: true, slug, data: record },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0, must-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching preview record:', error);
    metric('preview.fetched', 1, { outcome: 'error', provider });
    return Response.json({ ok: false, error: 'STORAGE_ERROR' }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<Response> {
  const provider = detectStorageProvider();
  if (provider === 'none') {
    return Response.json(
      { ok: false, configured: false, error: 'STORAGE_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  const startedAt = performance.now();
  const url = new URL(request.url);
  try {
    const body = (await request.json()) as Record<string, unknown>;

    if (url.searchParams.get('track') === '1') {
      const slug = sanitizePreviewSlug(String(body?.slug ?? ''));
      const rawEvent = String(body?.event ?? 'view').toLowerCase();
      const event: PreviewStatsEvent = rawEvent === 'cta' ? 'cta' : 'view';
      const rawDevice = String(body?.device ?? '').toLowerCase();
      const device: PreviewDeviceKind | undefined =
        rawDevice === 'mobile' || rawDevice === 'desktop' ? rawDevice : undefined;
      const intent = sanitizeCtaIntent(body?.intent);
      const source = body?.source !== undefined ? sanitizeTrafficSource(body.source) : undefined;

      if (!slug) {
        return Response.json(
          { ok: false, error: 'INVALID_SLUG' },
          { status: 400, headers: { 'Cache-Control': 'no-store' } }
        );
      }

      const { stats } = await recordPreviewEvent(slug, event, device, intent, source);
      metric('api.preview.track_ms', Math.round(performance.now() - startedAt), {
        event,
      });
      return Response.json(
        { ok: true, stats },
        { headers: { 'Cache-Control': 'no-store, max-age=0, must-revalidate' } }
      );
    }

    const rawItems = Array.isArray(body?.items) ? body.items.slice(0, 100) : [body];

    const prepared: BatchItemInput[] = [];
    const seenBatchSlugs = new Set<string>();

    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const itemObj = rawItem as Record<string, unknown>;
      const sanitized = sanitizePreviewPayload(itemObj);
      if (!sanitized) continue;

      const explicitSlug = typeof itemObj.slug === 'string' && itemObj.slug.trim().length > 0;
      let uniqueSlug = sanitized.slug;
      if (!explicitSlug && seenBatchSlugs.has(uniqueSlug)) {
        let suffix = 2;
        while (seenBatchSlugs.has(`${uniqueSlug}-${suffix}`)) {
          suffix += 1;
        }
        uniqueSlug = `${uniqueSlug}-${suffix}`;
      }
      seenBatchSlugs.add(uniqueSlug);

      prepared.push({
        id: itemObj.id,
        record: { ...sanitized, slug: uniqueSlug },
        explicitSlug,
      });
    }

    if (prepared.length === 0) {
      return Response.json({ ok: false, error: 'NO_VALID_ITEMS' }, { status: 400 });
    }

    const chunkSize = 25;
    const savedResults: Array<{ id?: unknown; slug: string; path: string }> = [];

    for (let i = 0; i < prepared.length; i += chunkSize) {
      const chunk = prepared.slice(i, i + chunkSize);
      const chunkResults = await Promise.all(
        chunk.map(async (entry) => {
          await savePreviewRecord(entry.record);
          return {
            id: entry.id,
            slug: entry.record.slug,
            path: `/preview/${entry.record.slug}`,
          };
        })
      );
      savedResults.push(...chunkResults);
    }

    metric('preview.saved', savedResults.length, {
      outcome: 'success',
      provider,
    });
    metric('preview.storage_latency_ms', Math.round(performance.now() - startedAt), {
      op: 'post',
      provider,
    });

    return Response.json({
      ok: true,
      provider,
      results: savedResults,
    });
  } catch (error) {
    console.error('Error saving preview records:', error);
    metric('preview.saved', 1, { outcome: 'error', provider });
    return Response.json({ ok: false, error: 'STORAGE_SAVE_FAILED' }, { status: 500 });
  }
}
