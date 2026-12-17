import { useMemo, useState } from 'react';
import {
  Bell,
  Cake,
  CalendarPlus,
  Check,
  Clock,
  MessageCircle,
  Move,
  Sparkles,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatDateHeaderEs,
  getAppointmentQueueInfo,
  isBirthdayInCurrentMonth,
  minutesToTimeLabel,
  shiftDateKey,
  type BarberAppointment,
  type BarberClient,
  type BarberNotification,
  type BarberStaff,
} from '../../data/barberHqStore';
import { WhatsAppIcon } from '../Icons';

interface BarberRemindersPanelProps {
  branchName: string;
  todayKey: string;
  staff: BarberStaff[];
  appointments: BarberAppointment[];
  notifications: BarberNotification[];
  clients: BarberClient[];
  isBarberOnly: boolean;
  loggedBarberId?: string;
  onMarkReminderSent: (appointmentId: string) => void;
  onAcceptNotification: (ntf: BarberNotification) => void;
  onHideNotification: (id: string) => void;
  onOpenMessageModal: (target: { name: string; phone: string; email?: string }) => void;
  onSimulateRequest: () => void;
}

const REMINDER_PRESETS = [
  {
    id: '2h',
    label: 'Recordatorio cita hoy',
    buildText: (p: {
      clientName: string;
      branchName: string;
      barberName: string;
      timeLabel: string;
      turnLabel: string;
    }) =>
      `¡Hola ${p.clientName}! 💈 Te recordamos tu cita hoy en *${p.branchName}* con *${p.barberName}* a las *${p.timeLabel}* (${p.turnLabel}). Confírmanos si vas en camino para tener tu silla lista.`,
  },
  {
    id: 'queue',
    label: 'Tu turno está próximo',
    buildText: (p: {
      clientName: string;
      branchName: string;
      barberName: string;
      timeLabel: string;
      turnLabel: string;
    }) =>
      `¡Hola ${p.clientName}! 👋 En *${p.branchName}* ya vas avanzando en la cola de *${p.barberName}* (${p.turnLabel}). Te esperamos para tu corte a las *${p.timeLabel}*.`,
  },
  {
    id: 'tomorrow',
    label: 'Confirmar cita mañana',
    buildText: (p: {
      clientName: string;
      branchName: string;
      barberName: string;
      timeLabel: string;
      turnLabel: string;
    }) =>
      `¡Buenas tardes ${p.clientName}! 📅 Recordatorio de tu reserva para mañana con *${p.barberName}* en *${p.branchName}* a las *${p.timeLabel}*. ¿Confirmamos tu asistencia?`,
  },
];

export function BarberRemindersPanel({
  branchName,
  todayKey,
  staff,
  appointments,
  notifications,
  clients,
  isBarberOnly,
  loggedBarberId,
  onMarkReminderSent,
  onAcceptNotification,
  onHideNotification,
  onOpenMessageModal,
  onSimulateRequest,
}: BarberRemindersPanelProps) {
  const [subTab, setSubTab] = useState<'reminders' | 'requests'>('reminders');
  const [presetId, setPresetId] = useState<string>('2h');

  const tomorrowKey = shiftDateKey(todayKey, 1);

  const upcomingAppointments = useMemo(() => {
    return appointments
      .filter((a) => {
        if (a.type === 'Bloqueo') return false;
        if (a.status === 'completada' || a.status === 'no_asistio') return false;
        if (a.dateKey !== todayKey && a.dateKey !== tomorrowKey) return false;
        if (isBarberOnly && loggedBarberId && a.staffId !== loggedBarberId) return false;
        return true;
      })
      .sort((a, b) =>
        a.dateKey === b.dateKey
          ? a.startMinutes - b.startMinutes
          : a.dateKey.localeCompare(b.dateKey)
      );
  }, [appointments, isBarberOnly, loggedBarberId, todayKey, tomorrowKey]);

  const maintenanceClients = useMemo(() => {
    return clients
      .filter((cl) => !isBarberOnly || !loggedBarberId || cl.preferredStaffId === loggedBarberId)
      .slice(0, 6);
  }, [clients, isBarberOnly, loggedBarberId]);

  const activePreset = REMINDER_PRESETS.find((p) => p.id === presetId) ?? REMINDER_PRESETS[0];

  return (
    <section className="mx-auto max-w-4xl space-y-4">
      {/* Header + Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-extrabold tracking-wider text-emerald-700 uppercase dark:bg-emerald-500/15 dark:text-emerald-300">
            <MessageCircle className="h-3.5 w-3.5" />
            Centro de Avisos y Recordatorios WhatsApp
          </span>
          <h1 className="mt-1 font-display text-lg font-black text-slate-900 dark:text-white">
            Recordatorios de Corte y Solicitudes Online
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Envía el recordatorio directo al WhatsApp del cliente con su turno exacto (listo para
            automatizar con Firebase + Chatbot WhatsApp Cloud).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-2xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-[#0E1219]">
            <button
              type="button"
              onClick={() => setSubTab('reminders')}
              className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                subTab === 'reminders'
                  ? 'bg-[#25D366] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              📲 Recordatorios ({upcomingAppointments.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('requests')}
              className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                subTab === 'requests'
                  ? 'bg-[#4F7CF7] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              🔔 Solicitudes ({notifications.length})
            </button>
          </div>
        </div>
      </div>

      {subTab === 'reminders' ? (
        <div className="space-y-4">
          {/* Template Selector */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#141820]">
            <p className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
              Plantilla rápida del recordatorio WhatsApp
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {REMINDER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setPresetId(preset.id)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-extrabold transition-all ${
                    presetId === preset.id
                      ? 'bg-[#4F7CF7] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Upcoming Appointments Queue Reminders */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#141820]">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-[#0E1219]">
              <h2 className="font-display text-xs font-black text-slate-800 uppercase dark:text-slate-200">
                Próximos Cortes (Hoy y Mañana) · Con Turno en Cola
              </h2>
              <span className="text-[11px] font-bold text-slate-500">
                {upcomingAppointments.filter((a) => a.reminderSent).length} avisados
              </span>
            </div>

            {upcomingAppointments.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No hay citas pendientes por recordar hoy o mañana.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-white/5">
                {upcomingAppointments.map((apt) => {
                  const barber = staff.find((s) => s.id === apt.staffId);
                  const queueInfo = getAppointmentQueueInfo(apt, appointments);
                  const turnLabel = queueInfo
                    ? `Turno #${queueInfo.turnNumber}${
                        queueInfo.inChairNow
                          ? ' · En silla'
                          : ` · Espera ~${queueInfo.estimatedWaitMin} min`
                      }`
                    : 'Confirmado';
                  const timeLabel = minutesToTimeLabel(apt.startMinutes);
                  const msg = activePreset.buildText({
                    clientName: apt.clientName,
                    branchName,
                    barberName: barber?.shortName ?? 'tu barbero',
                    timeLabel,
                    turnLabel,
                  });
                  const waHref = buildWhatsAppUrl(apt.clientPhone, msg);

                  return (
                    <li
                      key={apt.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-black text-slate-900 dark:text-white">
                            {apt.clientName}
                          </span>
                          {queueInfo && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-black text-[#3B68E8] dark:bg-[#4F7CF7]/20 dark:text-blue-300">
                              {turnLabel}
                            </span>
                          )}
                          {apt.reminderSent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                              <Check className="h-3 w-3" />
                              Recordatorio enviado
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-700 dark:text-slate-200">
                            <Clock className="h-3 w-3" />
                            {apt.dateKey === todayKey ? 'Hoy' : formatDateHeaderEs(apt.dateKey)} ·{' '}
                            {timeLabel}
                          </span>
                          <span>· {apt.serviceName}</span>
                          <span>· Barbero: {barber?.shortName}</span>
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenMessageModal({
                              name: apt.clientName,
                              phone: apt.clientPhone,
                              email: apt.clientEmail,
                            })
                          }
                          className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                        >
                          Personalizar
                        </button>
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onMarkReminderSent(apt.id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-2 text-[11px] font-black text-white shadow-sm hover:bg-[#1ebe5b]"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>Enviar Recordatorio</span>
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Regular / Maintenance 15-day & Birthday Reminders */}
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-1.5 font-display text-sm font-black text-slate-900 dark:text-white">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Clientes Habituales · Invitar a Nuevo Corte o Cumpleaños
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Reactiva clientes regulares con 1 clic por WhatsApp
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {maintenanceClients.map((cl) => {
                const preferred = staff.find((s) => s.id === cl.preferredStaffId);
                const isBday = isBirthdayInCurrentMonth(cl.birthDate, todayKey);
                const inviteText = isBday
                  ? `¡Feliz mes de cumpleaños ${cl.name}! 🎂 En ${branchName} te consentimos con tu barbero ${preferred?.shortName ?? ''} para que estrenes corte VIP. ¿Te apartamos turno esta semana?`
                  : `¡Hola ${cl.name}! 💈 Ya toca mantener tu corte impecable con ${preferred?.shortName ?? 'nosotros'} en ${branchName}. ¿Quieres que te apartemos hora esta semana?`;

                return (
                  <div
                    key={cl.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-[#0E1219]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                          {cl.name}
                        </p>
                        {isBday && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-black text-amber-800">
                            <Cake className="h-2.5 w-2.5" />
                            Cumple
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[10px] text-slate-500">
                        {cl.phone} · Barbero: {preferred?.shortName ?? 'Equipo'}
                      </p>
                    </div>
                    <a
                      href={buildWhatsAppUrl(cl.phone, inviteText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[10px] font-black text-white hover:bg-emerald-700"
                    >
                      <WhatsAppIcon className="h-3 w-3" />
                      <span>Invitar</span>
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onSimulateRequest}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#4F7CF7] px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-[#3B68E8]"
            >
              <Bell className="h-3.5 w-3.5" />
              <span>⚡ Simular reserva online</span>
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500 dark:border-white/15 dark:bg-[#141820]">
              No tienes solicitudes online pendientes.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:divide-white/5 dark:border-white/10 dark:bg-[#141820]">
              {notifications.map((ntf) => {
                const barberName = staff.find((s) => s.id === ntf.staffId)?.shortName ?? 'Equipo';
                return (
                  <article
                    key={ntf.id}
                    className={`p-4 transition-colors ${
                      ntf.unread ? 'bg-blue-50/35 dark:bg-[#4F7CF7]/5' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#4F7CF7] dark:bg-[#4F7CF7]/15 dark:text-blue-300">
                          {ntf.kind === 'solicitud' ? (
                            <CalendarPlus className="h-4 w-4" />
                          ) : (
                            <Move className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                            {ntf.clientName}
                          </p>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            @{ntf.chair} · {barberName} · {ntf.serviceName} (${ntf.priceUsd})
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                        <p>{ntf.dateKey}</p>
                        <p className="text-[11px] text-slate-500">
                          {minutesToTimeLabel(ntf.startMinutes)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenMessageModal({
                            name: ntf.clientName,
                            phone: ntf.clientPhone,
                            email: ntf.clientEmail,
                          })
                        }
                        className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                      >
                        💬 Avisar
                      </button>
                      <button
                        type="button"
                        onClick={() => onHideNotification(ntf.id)}
                        className="cursor-pointer px-2.5 py-1.5 text-[11px] font-bold text-slate-500 underline hover:text-rose-600 dark:text-slate-400"
                      >
                        Ocultar
                      </button>
                      <button
                        type="button"
                        onClick={() => onAcceptNotification(ntf)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#4F7CF7] px-3.5 py-1.5 text-[11px] font-black text-white shadow-xs hover:bg-[#3B68E8]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Aceptar y agendar</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
