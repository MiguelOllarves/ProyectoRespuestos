import { metric } from '@vercel/functions';
import {
  detectStorageProvider,
  getPreviewRecord,
  sanitizePreviewPayload,
  sanitizePreviewSlug,
  savePreviewRecord,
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
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=300',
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
  try {
    const body = (await request.json()) as Record<string, unknown>;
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

    const chunkSize = provider === 'redis' ? 25 : 10;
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
