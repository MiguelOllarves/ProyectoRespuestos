import type { CrmLeadRecord, PreviewStatsDto } from './crmStore';

export const WORKSPACE_KEY_STORAGE = 'maom_crm_workspace_key_v1';
export const DELETED_IDS_STORAGE = 'maom_crm_deleted_ids_v1';

export function sanitizeWorkspaceKeyClient(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return 'maom';
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 40);
  return clean.length >= 2 ? clean : 'maom';
}

export function resolveInitialWorkspaceKey(): string {
  if (typeof window === 'undefined') return 'maom';
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('sync');
    if (fromUrl && fromUrl.trim().length >= 2) {
      const clean = sanitizeWorkspaceKeyClient(fromUrl);
      window.localStorage.setItem(WORKSPACE_KEY_STORAGE, clean);
      return clean;
    }
    const saved = window.localStorage.getItem(WORKSPACE_KEY_STORAGE);
    return sanitizeWorkspaceKeyClient(saved);
  } catch {
    return 'maom';
  }
}

export function saveWorkspaceKey(raw: string): string {
  const clean = sanitizeWorkspaceKeyClient(raw);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(WORKSPACE_KEY_STORAGE, clean);
    } catch {
      // ignore storage errors
    }
  }
  return clean;
}

export function loadDeletedCrmIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DELETED_IDS_STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string' && x.length > 0).slice(0, 500)
      : [];
  } catch {
    return [];
  }
}

export function addDeletedCrmIds(ids: string[]): string[] {
  const current = loadDeletedCrmIds();
  const next = Array.from(new Set([...current, ...ids.filter(Boolean)])).slice(-500);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DELETED_IDS_STORAGE, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function clearDeletedCrmIds(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(DELETED_IDS_STORAGE);
    } catch {
      // ignore storage errors
    }
  }
}

export interface CloudCrmResponse {
  ok: boolean;
  configured: boolean;
  workspaceKey: string;
  leads: CrmLeadRecord[];
  statsBySlug: Record<string, PreviewStatsDto>;
  updatedAt?: string;
}

export async function fetchCloudCrm(workspaceKey: string): Promise<CloudCrmResponse> {
  const cleanKey = sanitizeWorkspaceKeyClient(workspaceKey);
  const res = await fetch(`/api/crm?key=${encodeURIComponent(cleanKey)}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as CloudCrmResponse;
}

export async function pushCloudCrm(
  workspaceKey: string,
  leads: CrmLeadRecord[],
  deletedIds: string[] = []
): Promise<CloudCrmResponse> {
  const cleanKey = sanitizeWorkspaceKeyClient(workspaceKey);
  const res = await fetch('/api/crm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      key: cleanKey,
      leads,
      deletedIds,
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as CloudCrmResponse;
}

export function buildMobileSyncUrl(origin: string, workspaceKey: string): string {
  const cleanKey = sanitizeWorkspaceKeyClient(workspaceKey);
  return `${origin}/prospector?sync=${encodeURIComponent(cleanKey)}`;
}
