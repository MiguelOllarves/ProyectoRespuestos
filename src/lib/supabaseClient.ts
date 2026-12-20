import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const supabaseProjectHost = (() => {
  try {
    return supabaseUrl ? new URL(supabaseUrl).hostname : '';
  } catch {
    return '';
  }
})();

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export type DbUserRole = 'superadmin' | 'org_admin' | 'branch_admin' | 'cashier' | 'barber';

export interface DbOrganization {
  id: string;
  slug: string;
  name: string;
  rif: string;
  slogan: string;
  logo_url: string | null;
  primary_color: string;
  phone: string;
  email: string;
  address: string;
  plan_status: 'trial' | 'active' | 'suspended';
  monthly_fee_usd: number;
  bcv_rate: number;
  created_at: string;
}

export interface DbBranch {
  id: string;
  organization_id: string;
  name: string;
  zone: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  opening_hours: string;
  manager_name: string;
  is_active: boolean;
}

export interface DbUserProfile {
  id: string;
  organization_id: string | null;
  branch_id: string | null;
  role: DbUserRole;
  full_name: string;
  email: string;
  phone: string;
  is_active: boolean;
}

export interface DbAuditLog {
  id: string;
  organization_id: string | null;
  branch_id: string | null;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface PublicPortalPayload {
  organization: {
    id: string;
    slug: string;
    name: string;
    slogan: string;
    logo_url: string | null;
    primary_color: string;
    phone: string;
  };
  branches: Array<{
    id: string;
    name: string;
    zone: string;
    address: string;
    city: string;
    phone: string;
    opening_hours: string;
    services: Array<{ id: string; name: string; duration_min: number; price_usd: number }>;
    staff: Array<{ id: string; name: string; short_name: string; chair: string; initials: string }>;
  }>;
}

export async function fetchPublicBookingPortal(orgSlug: string): Promise<PublicPortalPayload | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('get_public_booking_portal', {
    p_org_slug: orgSlug,
  });
  if (error || !data) return null;
  return data as PublicPortalPayload;
}
