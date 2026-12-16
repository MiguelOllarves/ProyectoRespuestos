import type { FormEvent } from 'react';
import { useState } from 'react';
import {
  CalendarCheck,
  Check,
  Mail,
  MessageCircle,
  MessageSquare,
  Percent,
  Scissors,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  PRODUCT_COMMISSION_KEY,
  formatDateHeaderEs,
  getBarberCommissionPct,
  getBarberLiveMetrics,
  minutesToTimeLabel,
  type BarberAppointment,
  type BarberService,
  type BarberStaff,
  type PosSale,
} from '../../data/barberHqStore';

interface TeamLiveMetricsStripProps {
  staff: BarberStaff[];
  dayAppointments: BarberAppointment[];
  daySales: PosSale[];
  staffFilter: string;
  onSelectStaff: (staffId: string) => void;
}

export function TeamLiveMetricsStrip({
  staff,
  dayAppointments,
  daySales,
  staffFilter,
  onSelectStaff,
}: TeamLiveMetricsStripProps) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
      {staff.map((st) => {
        const metrics = getBarberLiveMetrics(st, dayAppointments, daySales);
        const isSelected = staffFilter === st.id;
        const isBusy = metrics.status === 'en_silla';

        return (
          <button
            key={st.id}
            type="button"
            onClick={() => onSelectStaff(staffFilter === st.id ? 'all' : st.id)}
            className={`flex min-w-0 cursor-pointer items-center justify-between gap-2.5 rounded-2xl border p-3 text-left transition-all ${
              isSelected
                ? 'border-[#4F7CF7] bg-blue-50/70 shadow-sm dark:border-[#4F7CF7] dark:bg-[#4F7CF7]/15'
                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-[#141820] dark:hover:border-white/20'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="relative shrink-0">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-black text-white shadow-xs ${st.avatarBg}`}
                >
                  {st.initials}
                </span>
                <span
                  title={isBusy ? 'Atendiendo en silla' : 'Disponible ahora'}
                  className={`absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-[#141820] ${
                    isBusy ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-display text-sm font-black text-slate-900 dark:text-white">
                    {st.shortName}
                  </p>
                  <span className="shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-300">
                    {st.chair}
                  </span>
                </div>
                <p
                  className={`truncate text-[11px] font-bold ${
                    isBusy
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {isBusy
                    ? `En silla · ${metrics.activeClientName ?? 'Cliente'}`
                    : 'Disponible ahora'}
                </p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="font-mono text-xs font-black text-slate-900 dark:text-white">
                {metrics.cutsCount} cortes
              </p>
              <p className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                +${metrics.commissionUsd} com.
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

interface CommissionMatrixPanelProps {
  staff: BarberStaff[];
  services: BarberService[];
  onUpdateCommission: (staffId: string, key: string, pct: number) => void;
}

export function CommissionMatrixPanel({
  staff,
  services,
  onUpdateCommission,
}: CommissionMatrixPanelProps) {
  const [selectedStaffId, setSelectedStaffId] = useState<string>(() => staff[0]?.id ?? '');
  const activeBarber = staff.find((s) => s.id === selectedStaffId) ?? staff[0];

  if (!activeBarber) return null;

  const productPct = getBarberCommissionPct(activeBarber, undefined, true);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-white/10 dark:bg-[#141820]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#3B68E8] uppercase dark:bg-[#4F7CF7]/15 dark:text-blue-300">
            <Percent className="h-3 w-3" />
            Reglas de comisión por barbero y servicio
          </span>
          <h2 className="mt-1.5 font-display text-base font-black text-slate-900 dark:text-white">
            Configura cuánto gana cada barbero y cuánto queda a la barbería
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cada porcentaje se aplica en tiempo real en Caja POS y en el cierre de comisiones del día.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {staff.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelectedStaffId(st.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black transition-all ${
                activeBarber.id === st.id
                  ? 'bg-[#4F7CF7] text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] text-white ${st.avatarBg}`}
              >
                {st.initials}
              </span>
              <span>{st.shortName}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((srv) => {
          const pct = getBarberCommissionPct(activeBarber, srv.id, false);
          const barberCut = Math.round(((srv.priceUsd * pct) / 100) * 100) / 100;
          const shopNet = Math.round((srv.priceUsd - barberCut) * 100) / 100;

          return (
            <div
              key={srv.id}
              className="flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-[#0E1219]"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                  {srv.name}
                </p>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Tarifa ${srv.priceUsd} · {activeBarber.shortName}:{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">${barberCut}</strong>{' '}
                  · Casa: <strong>${shopNet}</strong>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={5}
                  aria-label={`Comisión de ${activeBarber.shortName} en ${srv.name}`}
                  value={pct}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    const safe = Number.isFinite(parsed)
                      ? Math.max(0, Math.min(100, Math.round(parsed)))
                      : 0;
                    onUpdateCommission(activeBarber.id, srv.id, safe);
                  }}
                  className="prospector-input w-14 rounded-xl px-2 py-1 text-center font-mono text-xs font-black"
                />
                <span className="text-xs font-black text-slate-400">%</span>
              </div>
            </div>
          );
        })}

        <div className="flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/60 p-3 dark:border-amber-500/25 dark:bg-amber-500/10">
          <div className="min-w-0">
            <p className="truncate text-xs font-black text-amber-900 dark:text-amber-200">
              Productos / Pomadas
            </p>
            <p className="text-[11px] font-semibold text-amber-800/80 dark:text-amber-300/80">
              Venta en barra o mostrador
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <input
              type="number"
              min={0}
              max={100}
              step={5}
              aria-label={`Comisión de ${activeBarber.shortName} en productos`}
              value={productPct}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                const safe = Number.isFinite(parsed)
                  ? Math.max(0, Math.min(100, Math.round(parsed)))
                  : 0;
                onUpdateCommission(activeBarber.id, PRODUCT_COMMISSION_KEY, safe);
              }}
              className="prospector-input w-14 rounded-xl px-2 py-1 text-center font-mono text-xs font-black"
            />
            <span className="text-xs font-black text-amber-700 dark:text-amber-300">%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ClientBookingPortalProps {
  shopName: string;
  shopLocation: string;
  dateKey: string;
  staff: BarberStaff[];
  services: BarberService[];
  dayAppointments: BarberAppointment[];
  daySales: PosSale[];
  selectedServiceId: string;
  onSelectServiceId: (id: string) => void;
  selectedStaffId: string;
  onSelectStaffId: (id: string) => void;
  selectedHourMin: number;
  onSelectHourMin: (min: number) => void;
  clientName: string;
  onClientNameChange: (v: string) => void;
  clientCedula: string;
  onClientCedulaChange: (v: string) => void;
  clientBirthDate: string;
  onClientBirthDateChange: (v: string) => void;
  clientPhone: string;
  onClientPhoneChange: (v: string) => void;
  clientEmail: string;
  onClientEmailChange: (v: string) => void;
  successSummary: {
    clientName: string;
    serviceName: string;
    staffName: string;
    timeLabel: string;
    waUrl: string;
    smsUrl: string;
    emailUrl: string;
  } | null;
  onClearSuccess: () => void;
  onSubmit: (e: FormEvent) => void;
}

const BOOKING_SLOTS = [540, 630, 720, 840, 930, 1020, 1110];

export function ClientBookingPortal({
  shopName,
  shopLocation,
  dateKey,
  staff,
  services,
  dayAppointments,
  daySales,
  selectedServiceId,
  onSelectServiceId,
  selectedStaffId,
  onSelectStaffId,
  selectedHourMin,
  onSelectHourMin,
  clientName,
  onClientNameChange,
  clientCedula,
  onClientCedulaChange,
  clientBirthDate,
  onClientBirthDateChange,
  clientPhone,
  onClientPhoneChange,
  clientEmail,
  onClientEmailChange,
  successSummary,
  onClearSuccess,
  onSubmit,
}: ClientBookingPortalProps) {
  return (
    <section className="mx-auto max-w-2xl space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-white/10 dark:bg-[#141820]">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-black text-[#3B68E8] dark:bg-[#4F7CF7]/15 dark:text-blue-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Portal Cliente · Reserva Online 24/7</span>
        </div>

        <h1 className="mt-3 font-display text-xl font-black text-slate-900 sm:text-2xl dark:text-white">
          Agenda tu cita en {shopName}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          📍 {shopLocation} · Mira en vivo qué barbero está libre, elige servicio y recibe tu
          confirmación por WhatsApp, SMS o Correo electrónico.
        </p>

        {/* Live Barber Availability for Client */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {staff.map((st) => {
            const metrics = getBarberLiveMetrics(st, dayAppointments, daySales);
            const isBusy = metrics.status === 'en_silla';
            return (
              <div
                key={st.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-white/10 dark:bg-[#0E1219]"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white ${st.avatarBg}`}
                  >
                    {st.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                      {st.shortName}
                    </p>
                    <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                      {metrics.cutsCount} turnos hoy
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    isBusy
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                  }`}
                >
                  {isBusy ? 'En silla' : 'Libre'}
                </span>
              </div>
            );
          })}
        </div>

        {successSummary ? (
          <div className="mt-5 rounded-3xl border border-emerald-200 bg-emerald-50/80 p-5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
              <Check className="h-5 w-5" />
              <h2 className="font-display text-base font-black">
                ¡Solicitud enviada al barbero!
              </h2>
            </div>
            <p className="mt-1.5 text-xs text-emerald-900/90 dark:text-emerald-200/90">
              <strong>{successSummary.clientName}</strong> solicitó{' '}
              <strong>{successSummary.serviceName}</strong> con{' '}
              <strong>{successSummary.staffName}</strong> a las{' '}
              <strong>{successSummary.timeLabel}</strong> ({formatDateHeaderEs(dateKey)}). Ya
              aparece en la bandeja de <strong>Avisos</strong> del administrador y del barbero.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={successSummary.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-emerald-700"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={successSummary.smsUrl}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4F7CF7] px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-[#3B68E8]"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>SMS</span>
              </a>
              <a
                href={successSummary.emailUrl}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-black text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:bg-[#141820] dark:text-white"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Correo</span>
              </a>
              <button
                type="button"
                onClick={onClearSuccess}
                className="cursor-pointer rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-transparent dark:text-emerald-200"
              >
                Nueva reserva
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            {/* 1. Service Picker */}
            <div>
              <span className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
                1. Elige tu servicio
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {services.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => onSelectServiceId(srv.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-3 text-left transition-all ${
                      selectedServiceId === srv.id
                        ? 'border-[#4F7CF7] bg-blue-50/70 shadow-sm dark:border-[#4F7CF7] dark:bg-[#4F7CF7]/15'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-white/10 dark:bg-[#0E1219]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                        {srv.name}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        <Scissors className="mr-1 inline h-3 w-3" />
                        {srv.durationMin} min
                      </p>
                    </div>
                    <span className="font-mono text-sm font-black text-[#4F7CF7] dark:text-blue-300">
                      ${srv.priceUsd}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Barber Picker */}
            <div>
              <span className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
                2. Elige tu barbero
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {staff.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStaffId(st.id)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border p-3 text-left transition-all ${
                      selectedStaffId === st.id
                        ? 'border-[#4F7CF7] bg-blue-50/70 shadow-sm dark:border-[#4F7CF7] dark:bg-[#4F7CF7]/15'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-white/10 dark:bg-[#0E1219]'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-black text-white ${st.avatarBg}`}
                    >
                      {st.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                        {st.shortName}
                      </p>
                      <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                        {st.chair}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Hour Picker */}
            <div>
              <span className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
                3. Horario preferido ({formatDateHeaderEs(dateKey)})
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BOOKING_SLOTS.map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => onSelectHourMin(min)}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                      selectedHourMin === min
                        ? 'border-[#4F7CF7] bg-[#4F7CF7] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-300'
                    }`}
                  >
                    {minutesToTimeLabel(min)}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Complete Client Registration (KYC) */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-[#0E1219]">
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                <UserCheck className="h-3.5 w-3.5 text-[#4F7CF7]" />
                <span>4. Tus datos de registro (ficha de cliente)</span>
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                    Nombre completo *
                  </span>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => onClientNameChange(e.target.value)}
                    placeholder="Ej: José Gregorio Pérez"
                    className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-semibold"
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                    Cédula de identidad
                  </span>
                  <input
                    type="text"
                    value={clientCedula}
                    onChange={(e) => onClientCedulaChange(e.target.value)}
                    placeholder="Ej: V-24.810.332"
                    className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-semibold"
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                    Teléfono / WhatsApp *
                  </span>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => onClientPhoneChange(e.target.value)}
                    placeholder="0412-0000000"
                    className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-semibold"
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                    Fecha de nacimiento
                  </span>
                  <input
                    type="date"
                    value={clientBirthDate}
                    onChange={(e) => onClientBirthDateChange(e.target.value)}
                    className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-semibold"
                  />
                </label>

                <label className="block text-xs sm:col-span-2">
                  <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                    Correo electrónico (para recibo y avisos)
                  </span>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => onClientEmailChange(e.target.value)}
                    placeholder="cliente@correo.com"
                    className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-semibold"
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#4F7CF7] px-5 py-3 text-sm font-black text-white shadow-md shadow-[#4F7CF7]/25 transition-colors hover:bg-[#3B68E8]"
            >
              <CalendarCheck className="h-4 w-4" />
              <span>Reservar mi cita en {shopName}</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
