import { useMemo, useState } from 'react';
import {
  BarChart3,
  CreditCard,
  Gift,
  Lock,
  Scissors,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import {
  PAYMENT_METHOD_LABELS,
  computeBranchMetrics,
  type BarberBranch,
  type BarberStaff,
  type MetricsPeriod,
  type PaymentMethod,
} from '../../data/barberHqStore';

interface BarberAnalyticsPanelProps {
  branch: BarberBranch;
  referenceDateKey: string;
  bcvRate: number;
  isBarberOnly: boolean;
  loggedBarber?: BarberStaff;
}

const PERIOD_OPTIONS: Array<{ id: MetricsPeriod; label: string; hint: string }> = [
  { id: 'diario', label: 'Diario', hint: 'Solo hoy / fecha activa' },
  { id: 'semanal', label: 'Semanal', hint: 'Últimos 7 días' },
  { id: 'mensual', label: 'Mensual', hint: 'Últimos 30 días' },
];

const PAYMENT_ORDER: PaymentMethod[] = [
  'pago_movil',
  'efectivo_usd',
  'zelle_binance',
  'punto',
  'otros',
  'cortesia',
];

export function BarberAnalyticsPanel({
  branch,
  referenceDateKey,
  bcvRate,
  isBarberOnly,
  loggedBarber,
}: BarberAnalyticsPanelProps) {
  const [period, setPeriod] = useState<MetricsPeriod>('mensual');

  const daily = useMemo(
    () =>
      computeBranchMetrics(
        branch,
        'diario',
        referenceDateKey,
        isBarberOnly ? loggedBarber?.id : undefined
      ),
    [branch, isBarberOnly, loggedBarber?.id, referenceDateKey]
  );

  const weekly = useMemo(
    () =>
      computeBranchMetrics(
        branch,
        'semanal',
        referenceDateKey,
        isBarberOnly ? loggedBarber?.id : undefined
      ),
    [branch, isBarberOnly, loggedBarber?.id, referenceDateKey]
  );

  const monthly = useMemo(
    () =>
      computeBranchMetrics(
        branch,
        'mensual',
        referenceDateKey,
        isBarberOnly ? loggedBarber?.id : undefined
      ),
    [branch, isBarberOnly, loggedBarber?.id, referenceDateKey]
  );

  const activeMetrics = period === 'diario' ? daily : period === 'semanal' ? weekly : monthly;
  const maxPaymentUsd = Math.max(
    1,
    ...PAYMENT_ORDER.map((m) =>
      m === 'cortesia'
        ? activeMetrics.paymentBreakdown[m].nominalUsd
        : activeMetrics.paymentBreakdown[m].totalUsd
    )
  );

  if (isBarberOnly && loggedBarber) {
    return (
      <section className="mx-auto max-w-4xl space-y-4">
        {/* Individual Barber Privacy Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-blue-200 bg-blue-50/70 p-4 dark:border-[#4F7CF7]/30 dark:bg-[#4F7CF7]/10">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-black text-white ${loggedBarber.avatarBg}`}
            >
              {loggedBarber.initials}
            </span>
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wider text-[#3B68E8] uppercase dark:text-blue-300">
                <Lock className="h-3 w-3" />
                Vista Individual · {loggedBarber.name}
              </span>
              <h1 className="font-display text-lg font-black text-slate-900 dark:text-white">
                Tus Cortes y Comisiones Personales
              </h1>
            </div>
          </div>

          <div className="flex rounded-2xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#141820]">
            {PERIOD_OPTIONS.map((opt) => (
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
        </div>

        {/* Diario / Semanal / Mensual Cuts Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
            <p className="text-[11px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
              Cortes Hoy (Diario)
            </p>
            <p className="mt-1 font-display text-3xl font-black text-[#4F7CF7]">
              {daily.cutsTotal}
            </p>
            <p className="mt-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Comisión: +${daily.barberCommissionsUsd.toFixed(2)} USD
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
            <p className="text-[11px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
              Cortes Semana (7 días)
            </p>
            <p className="mt-1 font-display text-3xl font-black text-slate-900 dark:text-white">
              {weekly.cutsTotal}
            </p>
            <p className="mt-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Comisión: +${weekly.barberCommissionsUsd.toFixed(2)} USD
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
            <p className="text-[11px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
              Cortes Mes (30 días)
            </p>
            <p className="mt-1 font-display text-3xl font-black text-slate-900 dark:text-white">
              {monthly.cutsTotal}
            </p>
            <p className="mt-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Comisión: +${monthly.barberCommissionsUsd.toFixed(2)} USD
            </p>
          </div>
        </div>

        {/* Selected Period Detail for Barber */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10">
            <p className="text-[11px] font-extrabold text-emerald-800 uppercase dark:text-emerald-300">
              Tu Comisión ({PERIOD_OPTIONS.find((p) => p.id === period)?.label})
            </p>
            <p className="mt-1 font-display text-2xl font-black text-emerald-700 dark:text-emerald-300">
              +${activeMetrics.barberCommissionsUsd.toFixed(2)} USD
            </p>
            <p className="text-xs font-semibold text-emerald-800/80 dark:text-emerald-200/80">
              {Math.round(activeMetrics.barberCommissionsUsd * bcvRate).toLocaleString('es-VE')} Bs BCV
            </p>
          </div>

          <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-500/25 dark:bg-violet-500/10">
            <p className="text-[11px] font-extrabold text-violet-800 uppercase dark:text-violet-300">
              Cortesías Realizadas (50% com.)
            </p>
            <p className="mt-1 font-display text-2xl font-black text-violet-700 dark:text-violet-300">
              {activeMetrics.courtesyCount} tickets
            </p>
            <p className="text-xs font-semibold text-violet-800/80 dark:text-violet-200/80">
              Te aportaron +${activeMetrics.courtesyCommissionUsd.toFixed(2)} USD
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#141820]">
            <p className="text-[11px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
              Productos Recomendados
            </p>
            <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
              {activeMetrics.retailUnitsSold} uds
            </p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Procesado y cerrado únicamente en Caja
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-4">
      {/* Header + Period Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-white/10 dark:bg-[#141820]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#3B68E8] uppercase dark:bg-[#4F7CF7]/15 dark:text-blue-300">
            <BarChart3 className="h-3.5 w-3.5" />
            Métricas Generales y por Barbero · {branch.name}
          </span>
          <h1 className="mt-1.5 font-display text-lg font-black text-slate-900 sm:text-xl dark:text-white">
            Control de Cortes, Ingresos y Desglose de Pagos
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Rango activo: {activeMetrics.startDateKey} al {activeMetrics.endDateKey} · Solo Caja y
            Administrador acceden al consolidado.
          </p>
        </div>

        <div className="flex rounded-2xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-[#0E1219]">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPeriod(opt.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                period === opt.id
                  ? 'bg-[#4F7CF7] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Diario / Semanal / Mensual Global Cuts Comparison Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 uppercase dark:text-slate-400">
            <span>Diario (Hoy)</span>
            <Scissors className="h-4 w-4 text-[#4F7CF7]" />
          </div>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            {daily.cutsTotal} cortes · ${daily.revenueUsd.toFixed(2)}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {daily.ticketsCount} tickets · Comisiones ${daily.barberCommissionsUsd.toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 uppercase dark:text-slate-400">
            <span>Semanal (7 días)</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            {weekly.cutsTotal} cortes · ${weekly.revenueUsd.toFixed(2)}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {weekly.ticketsCount} tickets · Retail ${weekly.retailRevenueUsd.toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 uppercase dark:text-slate-400">
            <span>Mensual (30 días)</span>
            <BarChart3 className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            {monthly.cutsTotal} cortes · ${monthly.revenueUsd.toFixed(2)}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Ticket prom. ${monthly.avgTicketUsd.toFixed(2)} · Neto ${monthly.shopNetUsd.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Main KPI Row for Selected Period */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-[#4F7CF7]/30 dark:bg-[#4F7CF7]/10">
          <p className="text-[10px] font-extrabold text-[#3B68E8] uppercase dark:text-blue-300">
            Ingresos Reales ({period})
          </p>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            ${activeMetrics.revenueUsd.toFixed(2)}
          </p>
          <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
            {Math.round(activeMetrics.revenueUsd * bcvRate).toLocaleString('es-VE')} Bs
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10">
          <p className="text-[10px] font-extrabold text-emerald-700 uppercase dark:text-emerald-300">
            Comisiones Barberos
          </p>
          <p className="mt-1 font-display text-2xl font-black text-emerald-700 dark:text-emerald-300">
            ${activeMetrics.barberCommissionsUsd.toFixed(2)}
          </p>
          <p className="text-[11px] font-semibold text-emerald-800/80 dark:text-emerald-200/80">
            Incluye 50% en cortesías
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#141820]">
          <p className="text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
            Neto Libre Local
          </p>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            ${activeMetrics.shopNetUsd.toFixed(2)}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Descontadas comisiones
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/25 dark:bg-amber-500/10">
          <p className="flex items-center gap-1 text-[10px] font-extrabold text-amber-800 uppercase dark:text-amber-300">
            <ShoppingBag className="h-3.5 w-3.5" />
            Ventas Inventario
          </p>
          <p className="mt-1 font-display text-2xl font-black text-amber-900 dark:text-amber-200">
            ${activeMetrics.retailRevenueUsd.toFixed(2)}
          </p>
          <p className="text-[11px] font-semibold text-amber-800/80 dark:text-amber-300/80">
            {activeMetrics.retailUnitsSold} productos vendidos
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-violet-200 bg-violet-50/70 p-4 lg:col-span-1 dark:border-violet-500/25 dark:bg-violet-500/10">
          <p className="flex items-center gap-1 text-[10px] font-extrabold text-violet-800 uppercase dark:text-violet-300">
            <Gift className="h-3.5 w-3.5" />
            Tickets Cortesía
          </p>
          <p className="mt-1 font-display text-2xl font-black text-violet-800 dark:text-violet-200">
            {activeMetrics.courtesyCount} ($0 local)
          </p>
          <p className="text-[11px] font-semibold text-violet-700 dark:text-violet-300">
            Ref ${activeMetrics.courtesyNominalUsd.toFixed(2)} · Com. $
            {activeMetrics.courtesyCommissionUsd.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Two Columns: Payment Method Summary + Per-Barber Ranking */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Payment Method Breakdown */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#141820]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-sm font-black text-slate-900 dark:text-white">
                <CreditCard className="h-4 w-4 text-[#4F7CF7]" />
                Resumen por Tipo de Pago ({period})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Desglose exacto de ingresos recibidos y tickets de cortesía
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {PAYMENT_ORDER.map((method) => {
              const bucket = activeMetrics.paymentBreakdown[method];
              const isCourtesy = method === 'cortesia';
              const barValue = isCourtesy ? bucket.nominalUsd : bucket.totalUsd;
              const pctWidth = Math.min(100, Math.round((barValue / maxPaymentUsd) * 100));

              return (
                <div
                  key={method}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-[#0E1219]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 dark:text-white">
                        {PAYMENT_METHOD_LABELS[method]}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        {bucket.count} op.
                      </span>
                    </div>
                    <div className="text-right font-mono">
                      {isCourtesy ? (
                        <span className="font-black text-violet-700 dark:text-violet-300">
                          $0.00 (Ref ${bucket.nominalUsd.toFixed(2)})
                        </span>
                      ) : (
                        <span className="font-black text-slate-900 dark:text-white">
                          ${bucket.totalUsd.toFixed(2)} USD
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCourtesy ? 'bg-violet-500' : 'bg-[#4F7CF7]'
                      }`}
                      style={{ width: `${Math.max(bucket.count > 0 ? 6 : 0, pctWidth)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Per-Barber Performance Table */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#141820]">
          <h2 className="flex items-center gap-2 font-display text-sm font-black text-slate-900 dark:text-white">
            <Scissors className="h-4 w-4 text-[#4F7CF7]" />
            Rendimiento por Barbero ({period})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cortes totales, ventas facturadas, cortesías y comisión neta a liquidar
          </p>

          <div className="mt-4 space-y-2.5">
            {activeMetrics.perBarber.map((row) => (
              <div
                key={row.staff.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-[#0E1219]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-black text-white ${row.staff.avatarBg}`}
                  >
                    {row.staff.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-black text-slate-900 dark:text-white">
                      {row.staff.name}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {row.cutsCount} cortes · Retail ${row.retailUsd.toFixed(2)}
                      {row.courtesyCount > 0 ? ` · ${row.courtesyCount} cortesía` : ''}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-mono text-xs font-black text-slate-900 dark:text-white">
                    Cobrado: ${row.salesUsd.toFixed(2)}
                  </p>
                  <p className="font-mono text-xs font-black text-emerald-600 dark:text-emerald-400">
                    Comisión: +${row.commissionUsd.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
