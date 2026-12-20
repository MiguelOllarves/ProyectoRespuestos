import { type FormEvent, useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Cloud,
  Database,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  fetchPublicBookingPortal,
  isSupabaseConfigured,
  supabase,
  supabaseProjectHost,
  type DbAuditLog,
  type DbOrganization,
  type DbUserProfile,
  type PublicPortalPayload,
} from '../../lib/supabaseClient';

interface BarberSupabasePanelProps {
  onClose: () => void;
}

export function BarberSupabasePanel({ onClose }: BarberSupabasePanelProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profile, setProfile] = useState<DbUserProfile | null>(null);
  const [organizations, setOrganizations] = useState<DbOrganization[]>([]);
  const [auditLogs, setAuditLogs] = useState<DbAuditLog[]>([]);
  const [portalTest, setPortalTest] = useState<PublicPortalPayload | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);

  // Create new tenant form (superadmin only)
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newRif, setNewRif] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newFee, setNewFee] = useState('35');
  const [creatingOrg, setCreatingOrg] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadSessionAndData = async () => {
    if (!supabase) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setProfile(null);
      setOrganizations([]);
      setAuditLogs([]);
      return;
    }

    const { data: profData } = await supabase
      .from('user_profiles')
      .select('id, organization_id, branch_id, role, full_name, email, phone, is_active')
      .eq('id', user.id)
      .maybeSingle();

    const typedProfile = (profData as DbUserProfile | null) ?? null;
    setProfile(typedProfile);

    if (typedProfile?.role === 'superadmin') {
      const [{ data: orgs }, { data: logs }] = await Promise.all([
        supabase
          .from('organizations')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
      ]);
      setOrganizations((orgs as DbOrganization[]) ?? []);
      setAuditLogs((logs as DbAuditLog[]) ?? []);
    } else if (typedProfile?.organization_id) {
      const { data: orgs } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', typedProfile.organization_id);
      setOrganizations((orgs as DbOrganization[]) ?? []);
    }
  };

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    const client = supabase;

    const init = async () => {
      const {
        data: { user },
      } = await client.auth.getUser();
      if (cancelled || !user) return;
      const { data: profData } = await client
        .from('user_profiles')
        .select('id, organization_id, branch_id, role, full_name, email, phone, is_active')
        .eq('id', user.id)
        .maybeSingle();
      if (cancelled) return;
      const typedProfile = (profData as DbUserProfile | null) ?? null;
      setProfile(typedProfile);

      if (typedProfile?.role === 'superadmin') {
        const [{ data: orgs }, { data: logs }] = await Promise.all([
          client.from('organizations').select('*').order('created_at', { ascending: false }),
          client.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(20),
        ]);
        if (!cancelled) {
          setOrganizations((orgs as DbOrganization[]) ?? []);
          setAuditLogs((logs as DbAuditLog[]) ?? []);
        }
      } else if (typedProfile?.organization_id) {
        const { data: orgs } = await client
          .from('organizations')
          .select('*')
          .eq('id', typedProfile.organization_id);
        if (!cancelled) {
          setOrganizations((orgs as DbOrganization[]) ?? []);
        }
      }
    };

    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleTestLivePortal = async () => {
    setPortalLoading(true);
    setAuthError(null);
    try {
      const payload = await fetchPublicBookingPortal('barberia-imperial');
      setPortalTest(payload);
      if (!payload) {
        setAuthError('No se pudo leer el portal público en Supabase.');
      }
    } finally {
      setPortalLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      await loadSessionAndData();
      setPassword('');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
    setOrganizations([]);
    setAuditLogs([]);
  };

  const handleCreateOrg = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !newName.trim()) return;
    setCreatingOrg(true);
    setFeedback(null);
    setAuthError(null);
    try {
      const slug = (newSlug.trim() || newName.trim())
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const { error } = await supabase.from('organizations').insert({
        name: newName.trim(),
        slug,
        rif: newRif.trim(),
        phone: newPhone.trim(),
        monthly_fee_usd: Number(newFee) || 0,
        plan_status: 'active',
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      setFeedback(`Empresa "${newName.trim()}" creada en Supabase (/reservar/${slug}).`);
      setNewName('');
      setNewSlug('');
      setNewRif('');
      setNewPhone('');
      await loadSessionAndData();
    } finally {
      setCreatingOrg(false);
    }
  };

  const handleTogglePlan = async (org: DbOrganization) => {
    if (!supabase) return;
    const nextStatus = org.plan_status === 'suspended' ? 'active' : 'suspended';
    await supabase.from('organizations').update({ plan_status: nextStatus }).eq('id', org.id);
    await loadSessionAndData();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Consola Multi-Tenant Supabase y Superadmin"
      onClick={onClose}
      className="fixed inset-0 z-90 flex items-end justify-center bg-slate-950/65 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-3xl dark:border-white/15 dark:bg-[#141820]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <Database className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-black text-slate-900 sm:text-lg dark:text-white">
                Supabase Multi-Tenant · Superadmin Universal
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isSupabaseConfigured
                  ? `Conectado a ${supabaseProjectHost} (ProyectoBarberia)`
                  : 'Variables VITE_SUPABASE_URL / KEY no configuradas'}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar consola Supabase"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Connection Status & Public Portal Live Test */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                <Cloud className="h-4 w-4" />
                <span>
                  Base de datos PostgreSQL 17 · 12 tablas + RLS estricto + Realtime activos
                </span>
              </div>
              <button
                type="button"
                disabled={portalLoading}
                onClick={() => void handleTestLivePortal()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-black text-white hover:bg-emerald-500 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${portalLoading ? 'animate-spin' : ''}`} />
                <span>Probar lectura en vivo</span>
              </button>
            </div>

            {portalTest && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-white p-3 text-xs dark:border-white/10 dark:bg-[#0E1219]">
                <p className="flex items-center gap-1.5 font-extrabold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    RPC OK: {portalTest.organization.name} ({portalTest.branches.length} sucursales cargadas desde Supabase)
                  </span>
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {portalTest.branches.map((br) => (
                    <div
                      key={br.id}
                      className="rounded-lg bg-slate-50 p-2 text-[11px] dark:bg-white/5"
                    >
                      <p className="font-black text-slate-900 dark:text-white">{br.name}</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {br.staff.length} barberos · {br.services.length} servicios · {br.city}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {authError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200">
              {authError}
            </p>
          )}
          {feedback && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200">
              {feedback}
            </p>
          )}

          {/* Auth Session or Login Form */}
          {!profile ? (
            <form
              onSubmit={handleLogin}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0E1219]"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <h3 className="font-display text-sm font-black text-slate-900 dark:text-white">
                  Iniciar sesión (Superadmin / Admin / Cajero / Barbero)
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Correo de tu cuenta Supabase"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-black text-white hover:bg-slate-700 disabled:opacity-60 dark:bg-white dark:text-[#0B0D11]"
              >
                {authLoading ? 'Ingresando...' : 'Entrar con cuenta real'}
              </button>
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Crea tu primer usuario en <strong>Supabase → Authentication → Users</strong> y asígnale el rol <code>superadmin</code> en <code>public.user_profiles</code> para controlar todas las barberías del sistema.
              </p>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#0E1219]">
                <div>
                  <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                    {profile.full_name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Rol: <strong className="uppercase">{profile.role}</strong> · {profile.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-white/15 dark:bg-[#141820] dark:text-slate-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Salir</span>
                </button>
              </div>

              {/* Superadmin: Create new tenant / barbershop */}
              {profile.role === 'superadmin' && (
                <form
                  onSubmit={handleCreateOrg}
                  className="space-y-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/15"
                >
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />
                    <h3 className="font-display text-sm font-black text-slate-900 dark:text-white">
                      Registrar nueva Barbería / Cliente (White-Label)
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Nombre (ej. VIP Studio, C.A.)"
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                    />
                    <input
                      type="text"
                      value={newSlug}
                      onChange={(e) => setNewSlug(e.target.value)}
                      placeholder="Slug (ej. vip-studio)"
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                    />
                    <input
                      type="text"
                      value={newRif}
                      onChange={(e) => setNewRif(e.target.value)}
                      placeholder="RIF (ej. J-12345678-9)"
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                    />
                    <input
                      type="text"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="Teléfono WhatsApp"
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                    />
                    <input
                      type="number"
                      min={0}
                      value={newFee}
                      onChange={(e) => setNewFee(e.target.value)}
                      placeholder="Mensualidad USD"
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={creatingOrg}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-black text-white hover:bg-indigo-500 disabled:opacity-60"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{creatingOrg ? 'Creando...' : 'Crear Empresa'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Tenant list */}
              <div className="space-y-2">
                <h3 className="font-display text-xs font-black tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Barberías registradas ({organizations.length})
                </h3>
                {organizations.map((org) => (
                  <div
                    key={org.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs dark:border-white/10 dark:bg-[#0E1219]"
                  >
                    <div>
                      <p className="font-black text-slate-900 dark:text-white">
                        {org.name}{' '}
                        <span className="font-mono text-[11px] text-slate-500">
                          {org.rif || 'Sin RIF'}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        slug: <code>{org.slug}</code> · ${org.monthly_fee_usd}/mes · {org.phone}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                          org.plan_status === 'active'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : org.plan_status === 'suspended'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        }`}
                      >
                        {org.plan_status}
                      </span>
                      {profile.role === 'superadmin' && (
                        <button
                          type="button"
                          onClick={() => void handleTogglePlan(org)}
                          className="cursor-pointer rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:border-white/15 dark:text-slate-200"
                        >
                          {org.plan_status === 'suspended' ? 'Activar' : 'Suspender'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {profile.role === 'superadmin' && auditLogs.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="font-display text-xs font-black tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    Auditoría reciente ({auditLogs.length})
                  </h3>
                  <div className="max-h-44 space-y-1 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-[11px] dark:border-white/10 dark:bg-[#0E1219]">
                    {auditLogs.map((log) => (
                      <div key={log.id} className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          [{log.actor_role}] {log.action} → {log.entity_type}
                        </span>
                        <span className="text-slate-400">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
