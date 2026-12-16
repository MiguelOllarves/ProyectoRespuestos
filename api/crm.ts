import { metric } from '@vercel/functions';
import {
  detectStorageProvider,
  getBatchPreviewStats,
  getCloudCrmLeads,
  mergeAndSaveCloudCrmLeads,
  sanitizeWorkspaceKey,
  type PreviewStatsRecord,
} from './_storage.js';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0, must-revalidate',
};

async function collectBatchStats(
  slugs: string[]
): Promise<Record<string, PreviewStatsRecord>> {
  const unique = Array.from(new Set(slugs.filter(Boolean)));
  if (unique.length === 0) return {};

  const merged: Record<string, PreviewStatsRecord> = {};
  for (let i = 0; i < unique.length; i += 100) {
    const chunk = unique.slice(i, i + 100);
    const { statsBySlug } = await getBatchPreviewStats(chunk);
    Object.assign(merged, statsBySlug);
  }
  return merged;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const workspaceKey = sanitizeWorkspaceKey(url.searchParams.get('key'));
  const provider = detectStorageProvider();

  if (provider === 'none') {
    return Response.json(
      {
        ok: true,
        configured: false,
        provider,
        workspaceKey,
        leads: [],
        statsBySlug: {},
        updatedAt: new Date().toISOString(),
      },
      { headers: NO_STORE_HEADERS }
    );
  }

  const startedAt = performance.now();
  try {
    const { leads } = await getCloudCrmLeads(workspaceKey);
    const statsBySlug = await collectBatchStats(leads.map((l) => l.slug));

    metric('api.crm.get_ms', Math.round(performance.now() - startedAt), { provider });

    return Response.json(
      {
        ok: true,
        configured: true,
        provider,
        workspaceKey,
        leads,
        statsBySlug,
        updatedAt: new Date().toISOString(),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('Error reading cloud CRM:', error);
    return Response.json(
      {
        ok: false,
        configured: true,
        provider,
        workspaceKey,
        leads: [],
        statsBySlug: {},
        error: 'CRM_READ_ERROR',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const provider = detectStorageProvider();
  if (provider === 'none') {
    return Response.json(
      {
        ok: false,
        configured: false,
        provider,
        error: 'STORAGE_NOT_CONFIGURED',
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const startedAt = performance.now();
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const workspaceKey = sanitizeWorkspaceKey(
      typeof body?.key === 'string' ? body.key : 'maom'
    );
    const incoming = Array.isArray(body?.leads) ? body.leads.slice(0, 500) : [];
    const deletedIds = Array.isArray(body?.deletedIds)
      ? body.deletedIds.filter((item): item is string => typeof item === 'string').slice(0, 500)
      : [];

    const { leads: merged } = await mergeAndSaveCloudCrmLeads(
      workspaceKey,
      incoming,
      deletedIds
    );
    const statsBySlug = await collectBatchStats(merged.map((l) => l.slug));

    metric('api.crm.post_ms', Math.round(performance.now() - startedAt), { provider });

    return Response.json(
      {
        ok: true,
        configured: true,
        provider,
        workspaceKey,
        leads: merged,
        statsBySlug,
        updatedAt: new Date().toISOString(),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('Error saving cloud CRM:', error);
    return Response.json(
      {
        ok: false,
        configured: true,
        provider,
        error: 'CRM_SAVE_ERROR',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
