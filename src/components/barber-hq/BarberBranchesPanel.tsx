import { type FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  Phone,
  Plus,
  Scissors,
  Users,
} from 'lucide-react';
import {
  computeBranchMetrics,
  createNewBranch,
  type BarberBranch,
  type MetricsPeriod,
} from '../../data/barberHqStore';

interface BarberBranchesPanelProps {
  branches: BarberBranch[];
  activeBranchId: string;
  referenceDateKey: string;
  companyBrand?: {
    brandName: string;
    rif?: string;
    slogan: string;
    phone?: string;
    email?: string;
    logoUrl?: string;
    primaryColor?: string;
  };
  onUpdateCompanyBrand?: (patch: {
    brandName: string;
    rif: string;
    slogan: string;
    phone: string;
    email: string;
    logoUrl: string;
    primaryColor: string;
  }) => void;
  onSelectBranch: (branchId: string) => void;
  onCreateBranch: (newBranch: BarberBranch) => void;
}

const PERIOD_LABELS: Array<{ id: MetricsPeriod; label: string }> = [
  { id: 'diario', label: 'Diario' },
  { id: 'semanal', label: 'Semanal' },
  { id: 'mensual', label: 'Mensual' },
];

export function BarberBranchesPanel({
  branches,
  activeBranchId,
  referenceDateKey,
  companyBrand,
  onUpdateCompanyBrand,
  onSelectBranch,
  onCreateBranch,
}: BarberBranchesPanelProps) {
  const [period, setPeriod] = useState<MetricsPeriod>('mensual');
  const [showCreate, setShowCreate] = useState(false);
  const [showBrandEdit, setShowBrandEdit] = useState(false);
  const [brandNameDraft, setBrandNameDraft] = useState(companyBrand?.brandName ?? 'BARBER OFFICE PRO');
  const [rifDraft, setRifDraft] = useState(companyBrand?.rif ?? '');
  const [sloganDraft, setSloganDraft] = useState(companyBrand?.slogan ?? '');
  const [brandPhoneDraft, setBrandPhoneDraft] = useState(companyBrand?.phone ?? '');
  const [brandEmailDraft, setBrandEmailDraft] = useState(companyBrand?.email ?? '');
  const [logoUrlDraft, setLogoUrlDraft] = useState(companyBrand?.logoUrl ?? '');
  const [colorDraft, setColorDraft] = useState(companyBrand?.primaryColor ?? '#D4AF37');
  const [name, setName] = useState('');
  const [zone, setZone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Caracas');
  const [stateName, setStateName] = useState('Miranda');
  const [openingHours, setOpeningHours] = useState('Lun a Dom · 9:00 a.m. – 8:00 p.m.');
  const [phone, setPhone] = useState('');
  const [managerName, setManagerName] = useState('');
  const [barbersCsv, setBarbersCsv] = useState('Mateo Vargas, Kevin Rojas');

  const branchRows = useMemo(() => {
    return branches.map((br) => {
      const metrics = computeBranchMetrics(br, period, referenceDateKey);
      const busyChairs = br.appointments.filter(
        (a) => a.dateKey === referenceDateKey && a.status === 'en_silla'
      ).length;
      const inventoryUsd =
        Math.round(br.products.reduce((s, p) => s + p.stock * p.priceUsd, 0) * 100) / 100;
      return {
        branch: br,
        metrics,
        busyChairs,
        inventoryUsd,
      };
    });
  }, [branches, period, referenceDateKey]);

  const consolidated = useMemo(() => {
    const totalRevenue = branchRows.reduce((s, r) => s + r.metrics.revenueUsd, 0);
    const totalCuts = branchRows.reduce((s, r) => s + r.metrics.cutsTotal, 0);
    const totalClients = branchRows.reduce((s, r) => s + r.branch.clients.length, 0);
    const totalCommissions = branchRows.reduce((s, r) => s + r.metrics.barberCommissionsUsd, 0);
    const maxRevenue = Math.max(1, ...branchRows.map((r) => r.metrics.revenueUsd));
    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalCuts,
      totalClients,
      totalCommissions: Math.round(totalCommissions * 100) / 100,
      maxRevenue,
    };
  }, [branchRows]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const created = createNewBranch({
      name,
      zone,
      address: address || zone,
      city,
      state: stateName,
      openingHours,
      phone,
      managerName,
      barberNames: barbersCsv.split(','),
    });
    onCreateBranch(created);
    setShowCreate(false);
    setName('');
    setZone('');
    setAddress('');
    setPhone('');
    setManagerName('');
  };

  const handleSaveBrand = (e: FormEvent) => {
    e.preventDefault();
    if (!onUpdateCompanyBrand || !brandNameDraft.trim()) return;
    onUpdateCompanyBrand({
      brandName: brandNameDraft.trim(),
      rif: rifDraft.trim(),
      slogan: sloganDraft.trim(),
      phone: brandPhoneDraft.trim(),
      email: brandEmailDraft.trim(),
      logoUrl: logoUrlDraft.trim(),
      primaryColor: colorDraft.trim() || '#D4AF37',
    });
    setShowBrandEdit(false);
  };

  return (
    <section className="mx-auto max-w-6xl space-y-4">
      {/* Global Multi-Branch Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-white/10 dark:bg-[#141820]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-[10px] font-extrabold tracking-wider text-violet-800 uppercase dark:bg-violet-500/15 dark:text-violet-300">
            <Building2 className="h-3.5 w-3.5" />
            Consolidado Multi-Sucursal · Vista Dueño
          </span>
          <h1 className="mt-1.5 font-display text-lg font-black text-slate-900 sm:text-xl dark:text-white">
            Comparativo de Ventas, Servicios y Clientes por Barbería
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Supervisa todas tus sedes desde un único panel y crea nuevas sucursales en segundos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-2xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-[#0E1219]">
            {PERIOD_LABELS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                  period === opt.id
                    ? 'bg-[#4F7CF7] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowBrandEdit((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-black text-amber-900 hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200"
          >
            <span>🏢 Empresa / RIF</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#4F7CF7] px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-[#3B68E8]"
          >
            <Plus className="h-4 w-4" />
            <span>Crear sucursal</span>
          </button>
        </div>
      </div>

      {/* Company Brand / RIF Editor (White-Label per Tenant) */}
      {showBrandEdit && onUpdateCompanyBrand && (
        <form
          onSubmit={handleSaveBrand}
          className="rounded-3xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 dark:border-amber-500/30 dark:bg-[#141820]"
        >
          <h2 className="font-display text-sm font-black text-slate-900 dark:text-white">
            Identidad de tu Barbería / Empresa (White-Label)
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
            Personaliza el nombre comercial, RIF y datos fiscales para que el sistema lleve 100% tu propia marca en tickets, pantalla y enlace de reservas.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Nombre comercial *
              </span>
              <input
                type="text"
                required
                value={brandNameDraft}
                onChange={(e) => setBrandNameDraft(e.target.value)}
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                RIF / ID Fiscal
              </span>
              <input
                type="text"
                value={rifDraft}
                onChange={(e) => setRifDraft(e.target.value)}
                placeholder="J-50123456-7"
                className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-bold"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Teléfono principal
              </span>
              <input
                type="tel"
                value={brandPhoneDraft}
                onChange={(e) => setBrandPhoneDraft(e.target.value)}
                placeholder="0412-5550199"
                className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-bold"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Correo corporativo
              </span>
              <input
                type="email"
                value={brandEmailDraft}
                onChange={(e) => setBrandEmailDraft(e.target.value)}
                placeholder="contacto@mibarberia.com"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                URL de Logo (opcional)
              </span>
              <input
                type="url"
                value={logoUrlDraft}
                onChange={(e) => setLogoUrlDraft(e.target.value)}
                placeholder="https://.../logo.png"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Color de marca
              </span>
              <input
                type="color"
                value={colorDraft}
                onChange={(e) => setColorDraft(e.target.value)}
                className="h-9 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-1"
              />
            </label>
            <label className="block text-xs sm:col-span-2 lg:col-span-3">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Eslogan
              </span>
              <input
                type="text"
                value={sloganDraft}
                onChange={(e) => setSloganDraft(e.target.value)}
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowBrandEdit(false)}
              className="cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-amber-500 px-5 py-1.5 text-xs font-black text-[#0B0D11] hover:bg-amber-400"
            >
              Guardar Empresa
            </button>
          </div>
        </form>
      )}

      {/* Create New Branch Drawer */}
      {showCreate && (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-blue-200 bg-blue-50/70 p-4 sm:p-5 dark:border-[#4F7CF7]/30 dark:bg-[#141820]"
        >
          <h2 className="font-display text-sm font-black text-slate-900 dark:text-white">
            Nueva Sucursal de Barbería
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Nombre de la sucursal *
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Sucursal Altamira Plaza"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Zona / Dirección *
              </span>
              <input
                type="text"
                required
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                placeholder="Ej: Av. San Juan Bosco, Altamira"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Teléfono / WhatsApp sede
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0414-0009988"
                className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-bold"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Encargado / Cajera
              </span>
              <input
                type="text"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                placeholder="Ej: Sofía Méndez"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
            <label className="block text-xs sm:col-span-2">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Dirección exacta (para mapa y comprobantes)
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej: C.C. Altamira Plaza, Nivel PB, Local 5"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Ciudad / Estado
              </span>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ciudad"
                  className="prospector-input w-1/2 rounded-xl px-2.5 py-2 text-xs font-bold"
                />
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Estado"
                  className="prospector-input w-1/2 rounded-xl px-2.5 py-2 text-xs font-bold"
                />
              </div>
            </label>
            <label className="block text-xs sm:col-span-2">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Horario de atención
              </span>
              <input
                type="text"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
            <label className="block text-xs sm:col-span-2 lg:col-span-3">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Barberos iniciales (separados por coma)
              </span>
              <input
                type="text"
                value={barbersCsv}
                onChange={(e) => setBarbersCsv(e.target.value)}
                placeholder="Mateo Vargas, Kevin Rojas"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-[#4F7CF7] px-5 py-2 text-xs font-black text-white shadow-sm hover:bg-[#3B68E8]"
            >
              Crear y activar sucursal
            </button>
          </div>
        </form>
      )}

      {/* Consolidated Totals */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-[#4F7CF7]/30 dark:bg-[#4F7CF7]/10">
          <p className="text-[10px] font-extrabold text-[#3B68E8] uppercase dark:text-blue-300">
            Ventas Totales ({period})
          </p>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            ${consolidated.totalRevenue.toFixed(2)} USD
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Entre {branches.length} sucursales activas
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#141820]">
          <p className="text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
            Servicios / Cortes Totales
          </p>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            {consolidated.totalCuts} cortes
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#141820]">
          <p className="text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
            Cartera de Clientes
          </p>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            {consolidated.totalClients} clientes
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10">
          <p className="text-[10px] font-extrabold text-emerald-700 uppercase dark:text-emerald-300">
            Comisiones Equipo
          </p>
          <p className="mt-1 font-display text-2xl font-black text-emerald-700 dark:text-emerald-300">
            ${consolidated.totalCommissions.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Comparative Branch Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {branchRows.map(({ branch, metrics, busyChairs, inventoryUsd }) => {
          const isCurrent = branch.id === activeBranchId;
          const pctBar = Math.min(
            100,
            Math.round((metrics.revenueUsd / consolidated.maxRevenue) * 100)
          );

          return (
            <article
              key={branch.id}
              className={`rounded-3xl border p-5 transition-all ${
                isCurrent
                  ? 'border-[#4F7CF7] bg-white shadow-md dark:border-[#4F7CF7] dark:bg-[#141820]'
                  : 'border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#141820]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-black text-slate-900 dark:text-white">
                      {branch.name}
                    </h3>
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Activa
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#4F7CF7]" />
                      {branch.zone}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Phone className="h-3 w-3" />
                      {branch.phone}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectBranch(branch.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-black transition-colors ${
                    isCurrent
                      ? 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200'
                      : 'bg-[#4F7CF7] text-white hover:bg-[#3B68E8]'
                  }`}
                >
                  <span>{isCurrent ? 'Viéndola ahora' : 'Entrar a esta sede'}</span>
                  {!isCurrent && <ArrowRight className="h-3.5 w-3.5" />}
                </button>
              </div>

              {/* Revenue Bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-600 dark:text-slate-300">
                    Facturación comparativa ({period})
                  </span>
                  <span className="font-mono font-black text-[#4F7CF7]">
                    ${metrics.revenueUsd.toFixed(2)} USD
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-[#4F7CF7] to-emerald-500 transition-all duration-300"
                    style={{ width: `${Math.max(metrics.revenueUsd > 0 ? 8 : 2, pctBar)}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-white/10 dark:bg-[#0E1219]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Cortes</p>
                  <p className="mt-0.5 font-mono text-sm font-black text-slate-900 dark:text-white">
                    {metrics.cutsTotal}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-white/10 dark:bg-[#0E1219]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Clientes</p>
                  <p className="mt-0.5 font-mono text-sm font-black text-slate-900 dark:text-white">
                    {branch.clients.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-white/10 dark:bg-[#0E1219]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Sillas</p>
                  <p className="mt-0.5 font-mono text-sm font-black text-emerald-600 dark:text-emerald-400">
                    {busyChairs}/{branch.staff.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-white/10 dark:bg-[#0E1219]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Stock $</p>
                  <p className="mt-0.5 font-mono text-sm font-black text-slate-900 dark:text-white">
                    ${inventoryUsd}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  Encargado: <strong className="text-slate-700 dark:text-slate-200">{branch.managerName}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Scissors className="h-3.5 w-3.5" />
                  {branch.staff.map((s) => s.shortName).join(' · ')}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
