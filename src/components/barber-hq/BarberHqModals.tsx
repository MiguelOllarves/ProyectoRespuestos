import { useState } from 'react';
import {
  Bookmark,
  Cake,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  FileText,
  Gift,
  Lock,
  Mail,
  MessageSquare,
  Minus,
  Move,
  Plus,
  Printer,
  ShoppingCart,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  COLOR_META,
  PAYMENT_METHOD_LABELS,
  STATUS_META,
  buildEmailUrl,
  buildSmsUrl,
  buildWhatsAppUrl,
  computeSaleCommissionSplit,
  computeSaleItemTotalUsd,
  formatDateHeaderEs,
  formatDateKey,
  getBarberCommissionPct,
  isBirthdayInCurrentMonth,
  minutesToTimeLabel,
  timeLabelToMinutes,
  type AppointmentColor,
  type AppointmentStatus,
  type AppointmentType,
  type BarberAppointment,
  type BarberBranch,
  type BarberClient,
  type BarberService,
  type BarberStaff,
  type PaymentMethod,
  type PosSale,
  type PosSaleItem,
} from '../../data/barberHqStore';
import { WhatsAppIcon } from '../Icons';
import { printBarberDocument } from './BarberPrintDocument';

const ADMIN_STATUS_SEQUENCE: AppointmentStatus[] = [
  'confirmada',
  'en_silla',
  'completada',
  'no_asistio',
];

const BARBER_STATUS_SEQUENCE: AppointmentStatus[] = [
  'confirmada',
  'en_silla',
  'no_asistio',
];

const COLOR_KEYS: AppointmentColor[] = ['blue', 'amber', 'teal', 'slate', 'violet'];

interface AppointmentDetailModalProps {
  shopName: string;
  appointment: BarberAppointment;
  isNew: boolean;
  staff: BarberStaff[];
  services: BarberService[];
  clients: BarberClient[];
  canCloseService: boolean;
  lockedStaffId?: string;
  queueBadge?: string;
  onClose: () => void;
  onSave: (updated: BarberAppointment) => void;
  onDelete: (id: string) => void;
  onDuplicate: (apt: BarberAppointment) => void;
  onOpenMessage: (name: string, phone: string, email?: string) => void;
  onOpenCheckout: (apt: BarberAppointment) => void;
  onMarkReminderSent?: (aptId: string) => void;
}

export function AppointmentDetailModal({
  shopName,
  appointment,
  isNew,
  staff,
  services,
  clients,
  canCloseService,
  lockedStaffId,
  queueBadge,
  onClose,
  onSave,
  onDelete,
  onDuplicate,
  onOpenMessage,
  onOpenCheckout,
  onMarkReminderSent,
}: AppointmentDetailModalProps) {
  const [draft, setDraft] = useState<BarberAppointment>(() => ({ ...appointment }));
  const [showMoveTools, setShowMoveTools] = useState(false);

  const selectedStaff = staff.find((s) => s.id === draft.staffId) ?? staff[0];
  const allowedStatuses = canCloseService ? ADMIN_STATUS_SEQUENCE : BARBER_STATUS_SEQUENCE;

  const handleSelectService = (serviceId: string) => {
    const srv = services.find((s) => s.id === serviceId);
    if (!srv) return;
    setDraft((prev) => ({
      ...prev,
      serviceId: srv.id,
      serviceName: srv.name,
      durationMin: srv.durationMin,
      priceUsd: srv.priceUsd,
      color: srv.defaultColor,
    }));
  };

  const handleSelectClient = (clientId: string) => {
    const cl = clients.find((c) => c.id === clientId);
    if (!cl) return;
    setDraft((prev) => ({
      ...prev,
      clientId: cl.id,
      clientName: cl.name,
      clientPhone: cl.phone,
      clientCedula: cl.cedula,
      clientEmail: cl.email,
    }));
  };

  const handleCycleStatus = () => {
    const idx = allowedStatuses.indexOf(draft.status);
    const next = allowedStatuses[(idx + 1) % allowedStatuses.length];
    setDraft((prev) => ({ ...prev, status: next }));
  };

  const reminderMessage = `¡Hola ${draft.clientName || 'cliente'}! 💈 Te recordamos tu cita en *${shopName}* con *${selectedStaff?.shortName ?? 'tu barbero'}* el ${formatDateHeaderEs(draft.dateKey)} a las *${minutesToTimeLabel(draft.startMinutes)}*${queueBadge ? ` (${queueBadge})` : ''}. Confírmanos tu asistencia.`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apt-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-80 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:border dark:border-white/15 dark:bg-[#141820]"
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#141820]/95">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="apt-modal-title"
                className="font-display text-base font-black text-slate-900 dark:text-white"
              >
                {isNew ? 'Nueva cita en agenda' : 'Detalles de la cita'}
              </h2>
              {queueBadge && (
                <span className="rounded-full bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-black text-[#3B68E8] dark:bg-[#4F7CF7]/20 dark:text-blue-300">
                  {queueBadge}
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {formatDateHeaderEs(draft.dateKey)} · {minutesToTimeLabel(draft.startMinutes)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalles"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs">
          {/* Quick Action Grid */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCycleStatus}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left font-bold text-slate-700 transition-colors hover:border-[#4F7CF7] hover:bg-blue-50/50 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-200"
            >
              <Bookmark className="h-4 w-4 shrink-0 text-[#4F7CF7]" />
              <span className="truncate">{STATUS_META[draft.status].label}</span>
            </button>

            <a
              href={buildWhatsAppUrl(draft.clientPhone, reminderMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setDraft((prev) => ({ ...prev, reminderSent: true }));
                onMarkReminderSent?.(draft.id);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-left font-bold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {draft.reminderSent ? 'Recordado ✅' : 'Recordatorio WA'}
              </span>
            </a>

            <button
              type="button"
              onClick={() =>
                onOpenMessage(draft.clientName || 'Cliente', draft.clientPhone, draft.clientEmail)
              }
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left font-bold text-slate-700 transition-colors hover:border-[#4F7CF7] hover:bg-blue-50/50 dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-200"
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-[#4F7CF7]" />
              <span className="truncate">SMS / Correo / WA</span>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setShowMoveTools((prev) => !prev)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 py-2.5 font-bold transition-colors ${
                  showMoveTools
                    ? 'border-[#4F7CF7] bg-blue-50 text-[#3B68E8] dark:bg-[#4F7CF7]/15 dark:text-blue-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#4F7CF7] dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-200'
                }`}
              >
                <Move className="h-3.5 w-3.5 shrink-0 text-[#4F7CF7]" />
                <span>Mover</span>
              </button>
              <button
                type="button"
                onClick={() => onDuplicate(draft)}
                className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 font-bold text-slate-700 transition-colors hover:border-[#4F7CF7] dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-200"
              >
                <Copy className="h-3.5 w-3.5 shrink-0 text-[#4F7CF7]" />
                <span>Duplicar</span>
              </button>
            </div>
          </div>

          {!canCloseService && (
            <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-[11px] font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Solo <strong>Caja</strong> o <strong>Administrador</strong> puede cerrar el servicio
                como completado/satisfactorio y procesar el cobro.
              </span>
            </div>
          )}

          {/* Inline Move / Reschedule Drawer */}
          {(showMoveTools || isNew) && (
            <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-blue-200 bg-blue-50/60 p-3 dark:border-blue-500/30 dark:bg-blue-500/10">
              <div>
                <label
                  htmlFor="apt-move-date"
                  className="mb-1 block text-[10px] font-extrabold text-slate-600 uppercase dark:text-slate-300"
                >
                  Fecha
                </label>
                <input
                  id="apt-move-date"
                  type="date"
                  value={draft.dateKey}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, dateKey: e.target.value || prev.dateKey }))
                  }
                  className="prospector-input w-full rounded-xl px-2.5 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label
                  htmlFor="apt-move-time"
                  className="mb-1 block text-[10px] font-extrabold text-slate-600 uppercase dark:text-slate-300"
                >
                  Hora inicio
                </label>
                <input
                  id="apt-move-time"
                  type="time"
                  step={900}
                  value={minutesToTimeLabel(draft.startMinutes)}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      startMinutes: timeLabelToMinutes(e.target.value),
                    }))
                  }
                  className="prospector-input w-full rounded-xl px-2.5 py-2 text-xs font-bold"
                />
              </div>
            </div>
          )}

          {/* Client Picker + Identity */}
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-[#0E1219]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Cliente
              </span>
              <select
                aria-label="Seleccionar cliente existente"
                value={draft.clientId}
                onChange={(e) => handleSelectClient(e.target.value)}
                className="max-w-[60%] rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 dark:border-white/15 dark:bg-[#141820] dark:text-slate-200"
              >
                <option value="">Elegir de lista...</option>
                {clients.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                aria-label="Nombre del cliente"
                value={draft.clientName}
                onChange={(e) => setDraft((prev) => ({ ...prev, clientName: e.target.value }))}
                placeholder="Nombre completo"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
              <input
                type="tel"
                aria-label="Teléfono del cliente"
                value={draft.clientPhone}
                onChange={(e) => setDraft((prev) => ({ ...prev, clientPhone: e.target.value }))}
                placeholder="0412-0000000"
                className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-bold"
              />
              <input
                type="text"
                aria-label="Cédula del cliente"
                value={draft.clientCedula ?? ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, clientCedula: e.target.value }))}
                placeholder="Cédula (ej. V-24.815.320)"
                className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-bold"
              />
              <input
                type="email"
                aria-label="Correo del cliente"
                value={draft.clientEmail ?? ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, clientEmail: e.target.value }))}
                placeholder="Correo electrónico"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>
          </div>

          {/* Service Chip + Stepper */}
          <div>
            <p className="mb-1.5 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Servicio
            </p>
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 dark:border-white/10 dark:bg-[#0E1219]">
              <span
                className={`inline-flex flex-1 items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-extrabold ${COLOR_META[draft.color].blockCls}`}
              >
                <span className="truncate">
                  {draft.serviceName} ({draft.durationMin} min) · ${draft.priceUsd}
                </span>
              </span>
              <button
                type="button"
                aria-label="Restar 15 minutos"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    durationMin: Math.max(15, prev.durationMin - 15),
                  }))
                }
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#141820] dark:text-white"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Sumar 15 minutos"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    durationMin: Math.min(180, prev.durationMin + 15),
                  }))
                }
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#141820] dark:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <select
              aria-label="Cambiar servicio"
              value={draft.serviceId}
              onChange={(e) => handleSelectService(e.target.value)}
              className="prospector-input mt-2 w-full rounded-xl px-3 py-2.5 text-xs font-bold"
            >
              {services.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.name} ({srv.durationMin} min · ${srv.priceUsd})
                </option>
              ))}
            </select>
          </div>

          {/* Type, Duration & Color */}
          <div className="grid grid-cols-12 items-end gap-2">
            <div className="col-span-5">
              <label
                htmlFor="apt-type"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Tipo
              </label>
              <select
                id="apt-type"
                value={draft.type}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, type: e.target.value as AppointmentType }))
                }
                className="prospector-input w-full rounded-xl px-2.5 py-2 text-xs font-bold"
              >
                <option value="Normal">Normal</option>
                <option value="VIP">VIP</option>
                <option value="Bloqueo">Bloqueo</option>
              </select>
            </div>

            <div className="col-span-4">
              <label
                htmlFor="apt-duration"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Duración (min)
              </label>
              <input
                id="apt-duration"
                type="number"
                min={15}
                max={240}
                step={15}
                value={draft.durationMin}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    durationMin: Math.max(15, Number(e.target.value) || 30),
                  }))
                }
                className="prospector-input w-full rounded-xl px-2.5 py-2 text-xs font-bold"
              />
            </div>

            <div className="col-span-3 flex items-center justify-end gap-1 pb-1.5">
              {COLOR_KEYS.map((colorKey) => (
                <button
                  key={colorKey}
                  type="button"
                  aria-label={`Color ${COLOR_META[colorKey].label}`}
                  onClick={() => setDraft((prev) => ({ ...prev, color: colorKey }))}
                  className={`h-5 w-5 cursor-pointer rounded-full transition-transform ${COLOR_META[colorKey].dotCls} ${
                    draft.color === colorKey
                      ? 'scale-115 ring-2 ring-slate-900 ring-offset-1 dark:ring-white'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Staff & Chair */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="apt-staff"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Barbero
              </label>
              <select
                id="apt-staff"
                disabled={Boolean(lockedStaffId)}
                value={lockedStaffId || selectedStaff.id}
                onChange={(e) => {
                  const st = staff.find((s) => s.id === e.target.value);
                  if (!st) return;
                  setDraft((prev) => ({ ...prev, staffId: st.id, chair: st.chair }));
                }}
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold disabled:opacity-70"
              >
                {staff.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.shortName} · {st.role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="apt-chair"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Silla / Recurso
              </label>
              <input
                id="apt-chair"
                type="text"
                value={draft.chair}
                onChange={(e) => setDraft((prev) => ({ ...prev, chair: e.target.value }))}
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>
          </div>

          {/* Notes */}
          <textarea
            rows={2}
            aria-label="Notas de la cita"
            value={draft.notes}
            onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="Notas sobre la cita (ej. fade alto, navaja suave...)"
            className="prospector-input w-full rounded-xl p-3 text-xs font-medium"
          />
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="sticky bottom-0 flex items-center gap-2.5 border-t border-slate-200 bg-white/95 px-5 py-3.5 backdrop-blur-md dark:border-white/10 dark:bg-[#141820]/95">
          {!isNew && (
            <button
              type="button"
              aria-label="Eliminar cita"
              onClick={() => onDelete(draft.id)}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-rose-500 text-white shadow-sm transition-colors hover:bg-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}

          {canCloseService && (
            <button
              type="button"
              aria-label="Ir a cobrar en Caja POS"
              onClick={() => onOpenCheckout(draft)}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:border-[#4F7CF7] hover:text-[#4F7CF7] dark:border-white/15 dark:bg-white/10 dark:text-white"
              title="Cobrar en Caja POS"
            >
              <ShoppingCart className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              onSave({
                ...draft,
                clientName: draft.clientName.trim() || 'Cliente Walk-in',
              })
            }
            className="flex-1 cursor-pointer rounded-full bg-[#4F7CF7] py-3 font-display text-sm font-black text-white shadow-lg shadow-[#4F7CF7]/25 transition-colors hover:bg-[#3B68E8]"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

interface SendMessageModalProps {
  shopName: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  onClose: () => void;
}

export function SendMessageModal({
  shopName,
  clientName,
  clientPhone,
  clientEmail = '',
  onClose,
}: SendMessageModalProps) {
  const [senderName, setSenderName] = useState(shopName);
  const [phone, setPhone] = useState(clientPhone);
  const [email, setEmail] = useState(clientEmail);
  const [messageText, setMessageText] = useState(
    `¡Hola ${clientName}! Te esperamos hoy en ${shopName}. Confírmanos si vas llegando para tener tu silla lista 💈`
  );

  const presets = [
    {
      label: 'Recordatorio hoy',
      text: `¡Hola ${clientName}! Recordatorio amigable de tu cita en ${senderName}. Confírmanos si vas llegando para respetar tu turno 💈`,
    },
    {
      label: 'Silla lista',
      text: `¡Hola ${clientName}! Tu barbero ya tiene la silla lista en ${senderName}. Puedes pasar adelante 💈`,
    },
    {
      label: 'Objeto olvidado',
      text: `¡Hola ${clientName}! Dejaste tus pertenencias en ${senderName}. Pasa cuando gustes a retirarlas 👍`,
    },
  ];

  const waHref = buildWhatsAppUrl(phone, messageText);
  const smsHref = buildSmsUrl(phone, messageText);
  const emailHref = buildEmailUrl(email, `Mensaje de ${senderName} 💈`, messageText);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="msg-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-90 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl dark:border dark:border-white/15 dark:bg-[#141820]"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
          <h2 id="msg-modal-title" className="font-display text-base font-black text-slate-900 dark:text-white">
            Enviar aviso al cliente
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mensaje"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5 text-xs">
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#0E1219]">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Nombre</p>
                <p className="mt-0.5 truncate font-display text-sm font-black text-slate-900 dark:text-white">
                  {clientName}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Teléfono</p>
                <input
                  type="tel"
                  aria-label="Teléfono destino"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-0.5 w-32 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right font-mono text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                />
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Correo electrónico</p>
              <input
                type="email"
                aria-label="Correo destino"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cliente@correo.com"
                className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#141820] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="msg-sender"
              className="mb-1 block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400"
            >
              Enviar mensaje desde
            </label>
            <input
              id="msg-sender"
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-xs font-bold"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setMessageText(p.text)}
                className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-[#4F7CF7] hover:text-[#4F7CF7] dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              >
                {p.label}
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            aria-label="Contenido del mensaje"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className="prospector-input w-full rounded-2xl p-3.5 text-xs leading-relaxed font-medium"
          />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-3 py-3 font-display text-xs font-black text-white shadow-md hover:bg-[#1ebe5b]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href={smsHref}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#4F7CF7] px-3 py-3 font-display text-xs font-black text-white shadow-md hover:bg-[#3B68E8]"
            >
              <MessageSquare className="h-4 w-4 shrink-0" />
              <span>SMS</span>
            </a>

            <a
              href={emailHref}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-amber-500 px-3 py-3 font-display text-xs font-black text-white shadow-md hover:bg-amber-600"
            >
              <Mail className="h-4 w-4 shrink-0" />
              <span>Correo</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ClientDetailModalProps {
  client: BarberClient;
  isNew: boolean;
  staff: BarberStaff[];
  canDelete?: boolean;
  onClose: () => void;
  onSave: (updated: BarberClient) => void;
  onDelete: (id: string) => void;
  onBookForClient: (client: BarberClient) => void;
  onMessageClient: (client: BarberClient) => void;
}

export function ClientDetailModal({
  client,
  isNew,
  staff,
  canDelete = true,
  onClose,
  onSave,
  onDelete,
  onBookForClient,
  onMessageClient,
}: ClientDetailModalProps) {
  const [draft, setDraft] = useState<BarberClient>(() => ({ ...client }));
  const totalSpent = draft.pastVisits.reduce((sum, v) => sum + v.priceUsd, 0);
  const birthdayThisMonth = isBirthdayInCurrentMonth(draft.birthDate, formatDateKey());

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-80 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:border dark:border-white/15 dark:bg-[#141820]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#141820]/95">
          <div className="flex items-center gap-2">
            <h2
              id="client-modal-title"
              className="font-display text-base font-black text-slate-900 dark:text-white"
            >
              {isNew ? 'Nuevo cliente' : 'Información del cliente'}
            </h2>
            {birthdayThisMonth && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                <Cake className="h-3 w-3" />
                <span>Cumple este mes</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha de cliente"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="cl-name"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Nombre completo
              </label>
              <input
                id="cl-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Ej. Luis Martínez"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>

            <div>
              <label
                htmlFor="cl-cedula"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Cédula de identidad
              </label>
              <input
                id="cl-cedula"
                type="text"
                value={draft.cedula}
                onChange={(e) => setDraft((prev) => ({ ...prev, cedula: e.target.value }))}
                placeholder="Ej. V-24.815.320"
                className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-bold"
              />
            </div>

            <div>
              <label
                htmlFor="cl-birthdate"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Fecha de nacimiento
              </label>
              <input
                id="cl-birthdate"
                type="date"
                value={draft.birthDate}
                onChange={(e) => setDraft((prev) => ({ ...prev, birthDate: e.target.value }))}
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>

            <div>
              <label
                htmlFor="cl-phone"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Teléfono / WhatsApp
              </label>
              <input
                id="cl-phone"
                type="tel"
                value={draft.phone}
                onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="0412-5551234"
                className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-bold"
              />
            </div>

            <div>
              <label
                htmlFor="cl-email"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Correo electrónico
              </label>
              <input
                id="cl-email"
                type="email"
                value={draft.email}
                onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="cliente@correo.com"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="cl-staff"
                className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
              >
                Barbero preferido
              </label>
              <select
                id="cl-staff"
                value={draft.preferredStaffId}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, preferredStaffId: e.target.value }))
                }
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              >
                {staff.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-1.5">
              <button
                type="button"
                onClick={() => onBookForClient(draft)}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-2 text-[11px] font-extrabold text-[#3B68E8] hover:bg-blue-100 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                <span>Agendar</span>
              </button>
              <button
                type="button"
                onClick={() => onMessageClient(draft)}
                aria-label="Enviar mensaje"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                <MessageSquare className="h-4 w-4" />
              </button>
            </div>
          </div>

          <textarea
            rows={2}
            aria-label="Preferencias de corte"
            value={draft.notes}
            onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="Estilo preferido, peine #0.5, barba sin irritar..."
            className="prospector-input w-full rounded-xl p-2.5 text-xs font-medium"
          />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-xs font-black text-slate-700 dark:text-slate-200">
                Visitas anteriores ({draft.pastVisits.length})
              </p>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                Total: ${totalSpent}
              </span>
            </div>

            {draft.pastVisits.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-white/10">
                Sin visitas registradas todavía.
              </p>
            ) : (
              <div className="space-y-2">
                {draft.pastVisits.map((visit) => (
                  <div
                    key={visit.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/75 px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0E1219]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900 dark:text-white">
                        {visit.serviceName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        barbero:{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {visit.staffName}
                        </strong>
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        {visit.dateLabel}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        @{visit.timeLabel} · {visit.isCourtesy ? 'Cortesía ($0)' : `$${visit.priceUsd}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 flex items-center gap-2.5 border-t border-slate-200 bg-white/95 px-5 py-3.5 backdrop-blur-md dark:border-white/10 dark:bg-[#141820]/95">
          {!isNew && canDelete && (
            <button
              type="button"
              aria-label="Eliminar cliente"
              onClick={() => onDelete(draft.id)}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-rose-500 text-white shadow-sm hover:bg-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          {!isNew && !canDelete && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-200">
              Barbero: solo editar (no eliminar)
            </span>
          )}
          <button
            type="button"
            onClick={() =>
              onSave({
                ...draft,
                name: draft.name.trim() || 'Cliente Nuevo',
              })
            }
            className="flex-1 cursor-pointer rounded-full bg-[#4F7CF7] py-3 font-display text-sm font-black text-white shadow-lg shadow-[#4F7CF7]/25 hover:bg-[#3B68E8]"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

interface PosCheckoutModalProps {
  branch: BarberBranch;
  bcvRate: number;
  dateKey: string;
  cashierLabel: string;
  initialAppointment?: BarberAppointment | null;
  initialProductId?: string;
  onClose: () => void;
  onCompleteSale: (sale: PosSale) => void;
}

export function PosCheckoutModal({
  branch,
  bcvRate,
  dateKey,
  cashierLabel,
  initialAppointment,
  initialProductId,
  onClose,
  onCompleteSale,
}: PosCheckoutModalProps) {
  const { staff, services, products } = branch;
  const defaultStaff = staff.find((s) => s.id === initialAppointment?.staffId) ?? staff[0];

  const [clientName, setClientName] = useState(
    initialAppointment?.clientName || 'Cliente Walk-in'
  );
  const [clientPhone, setClientPhone] = useState(initialAppointment?.clientPhone || '');
  const [clientCedula, setClientCedula] = useState(initialAppointment?.clientCedula || '');
  const [clientEmail, setClientEmail] = useState(initialAppointment?.clientEmail || '');
  const [staffId, setStaffId] = useState(defaultStaff.id);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pago_movil');
  const [courtesyReason, setCourtesyReason] = useState(
    initialAppointment?.courtesyReason || 'Cortesía autorizada por Dirección'
  );
  const [items, setItems] = useState<PosSaleItem[]>(() => {
    if (initialAppointment) {
      const pendingChairItems: PosSaleItem[] = (branch.pendingConsumptions ?? [])
        .filter(
          (ci) =>
            ci.appointmentId === initialAppointment.id && ci.status === 'pendiente_caja'
        )
        .map((ci) => ({
          id: `chair-${ci.id}`,
          name: `${ci.productName} (en silla)`,
          qty: ci.qty,
          priceUsd: ci.unitPriceUsd,
          discountPct: 0,
          productId: ci.productId,
          isProduct: true,
          commissionPct: getBarberCommissionPct(defaultStaff, undefined, true),
        }));

      return [
        {
          id: `item-${initialAppointment.id}`,
          name: initialAppointment.serviceName,
          qty: 1,
          priceUsd: initialAppointment.priceUsd,
          discountPct: 0,
          serviceId: initialAppointment.serviceId,
          commissionPct: getBarberCommissionPct(defaultStaff, initialAppointment.serviceId, false),
        },
        ...pendingChairItems,
      ];
    }
    if (initialProductId) {
      const prod = products.find((p) => p.id === initialProductId);
      if (prod) {
        return [
          {
            id: `item-${prod.id}`,
            name: prod.name,
            qty: 1,
            priceUsd: prod.priceUsd,
            discountPct: 0,
            productId: prod.id,
            isProduct: true,
            commissionPct: getBarberCommissionPct(defaultStaff, undefined, true),
          },
        ];
      }
    }
    return [
      {
        id: `item-${services[0].id}`,
        name: services[0].name,
        qty: 1,
        priceUsd: services[0].priceUsd,
        discountPct: 0,
        serviceId: services[0].id,
        commissionPct: getBarberCommissionPct(defaultStaff, services[0].id, false),
      },
    ];
  });
  const [completedSale, setCompletedSale] = useState<PosSale | null>(null);
  const [printBlockedHint, setPrintBlockedHint] = useState(false);

  const selectedStaff = staff.find((s) => s.id === staffId) ?? staff[0];
  const split = computeSaleCommissionSplit(items, selectedStaff, paymentMethod);
  const isCourtesy = paymentMethod === 'cortesia';
  const totalBs = Math.round(split.totalUsd * bcvRate * 100) / 100;
  const nominalBs = Math.round(split.nominalUsd * bcvRate * 100) / 100;

  const handleStaffSelectChange = (nextStaffId: string) => {
    const nextStaff = staff.find((s) => s.id === nextStaffId) ?? staff[0];
    setStaffId(nextStaff.id);
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        commissionPct: getBarberCommissionPct(nextStaff, it.serviceId, it.isProduct),
      }))
    );
  };

  const addLineItem = (
    name: string,
    priceUsd: number,
    options?: { serviceId?: string; productId?: string; isProduct?: boolean }
  ) => {
    const commPct = getBarberCommissionPct(
      selectedStaff,
      options?.serviceId,
      options?.isProduct
    );
    setItems((prev) => {
      const existing = prev.find((i) => i.name === name);
      if (existing) {
        return prev.map((i) => (i.name === name ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          id: `pos-${Date.now()}-${Math.random()}`,
          name,
          qty: 1,
          priceUsd,
          discountPct: 0,
          serviceId: options?.serviceId,
          productId: options?.productId,
          isProduct: options?.isProduct,
          commissionPct: commPct,
        },
      ];
    });
  };

  const handlePrintQuote = () => {
    if (items.length === 0) return;
    const ok = printBarberDocument({
      kind: 'presupuesto',
      docNumber: `PRE-${String(Date.now()).slice(-4)}`,
      branchName: branch.name,
      branchZone: branch.zone,
      branchPhone: branch.phone,
      dateLabel: formatDateHeaderEs(dateKey),
      cashierLabel,
      barberName: selectedStaff.shortName,
      clientName: clientName.trim() || 'Cliente Walk-in',
      clientPhone,
      clientCedula,
      items,
      nominalUsd: split.nominalUsd,
      totalUsd: split.nominalUsd,
      bcvRate,
      totalBs: nominalBs,
    });
    if (!ok) setPrintBlockedHint(true);
  };

  const handleFinishSale = () => {
    if (items.length === 0) return;
    const suffixNum = String(1000 + branch.sales.length + 1);
    const docType = isCourtesy ? 'cortesia' : 'nota_servicio';
    const docNumber = `${isCourtesy ? 'COR' : 'NS'}-${suffixNum}`;

    const newSale: PosSale = {
      id: `sale-${Date.now()}`,
      docNumber,
      docType,
      createdAt: new Date().toISOString(),
      dateKey,
      clientName: clientName.trim() || 'Cliente Walk-in',
      clientPhone: clientPhone.trim(),
      staffId: selectedStaff.id,
      staffName: selectedStaff.shortName,
      items,
      nominalUsd: split.nominalUsd,
      totalUsd: split.totalUsd,
      barberCommissionUsd: split.barberCommissionUsd,
      shopNetUsd: split.shopNetUsd,
      bcvRate,
      totalBs,
      paymentMethod,
      appointmentId: initialAppointment?.id,
      courtesyReason: isCourtesy ? courtesyReason.trim() || 'Cortesía autorizada' : undefined,
      cashierRole: cashierLabel,
    };
    onCompleteSale(newSale);
    setCompletedSale(newSale);
  };

  const handlePrintCompletedSale = () => {
    if (!completedSale) return;
    const ok = printBarberDocument({
      kind: completedSale.docType,
      docNumber: completedSale.docNumber,
      branchName: branch.name,
      branchZone: branch.zone,
      branchPhone: branch.phone,
      dateLabel: formatDateHeaderEs(completedSale.dateKey),
      cashierLabel: completedSale.cashierRole ?? cashierLabel,
      barberName: completedSale.staffName,
      clientName: completedSale.clientName,
      clientPhone: completedSale.clientPhone,
      clientCedula,
      paymentMethod: completedSale.paymentMethod,
      items: completedSale.items,
      nominalUsd: completedSale.nominalUsd,
      totalUsd: completedSale.totalUsd,
      bcvRate: completedSale.bcvRate,
      totalBs: completedSale.totalBs,
      barberCommissionUsd: completedSale.barberCommissionUsd,
      courtesyReason: completedSale.courtesyReason,
    });
    if (!ok) setPrintBlockedHint(true);
  };

  const quoteWaText = [
    `*PRESUPUESTO · ${branch.name}*`,
    `Cliente: ${clientName.trim() || 'Cliente'}`,
    `Barbero: ${selectedStaff.shortName}`,
    ...items.map((it) => `• ${it.qty}x ${it.name} — $${computeSaleItemTotalUsd(it)}`),
    `*Total estimado:* $${split.nominalUsd.toFixed(2)} USD (${nominalBs.toLocaleString('es-VE')} Bs BCV)`,
    `_Válido por 48 horas · BARBER OFFICE PRO_`,
  ].join('\n');

  const receiptBodyText = completedSale
    ? [
        `${completedSale.docType === 'cortesia' ? 'Ticket de Cortesía' : 'Nota de Servicio'} ${completedSale.docNumber} · ${branch.name}`,
        `Cliente: ${completedSale.clientName}`,
        `Barbero: ${completedSale.staffName}`,
        ...completedSale.items.map(
          (it) => `• ${it.qty}x ${it.name} — $${computeSaleItemTotalUsd(it)}`
        ),
        completedSale.paymentMethod === 'cortesia'
          ? `Total cliente: $0.00 USD (CORTESÍA AUTORIZADA · Ref $${completedSale.nominalUsd.toFixed(2)})`
          : `Total pagado: $${completedSale.totalUsd.toFixed(2)} USD (${completedSale.totalBs.toLocaleString('es-VE')} Bs · ${PAYMENT_METHOD_LABELS[completedSale.paymentMethod]})`,
        `¡Gracias por preferir ${branch.name}!`,
      ].join('\n')
    : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pos-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-90 flex items-end justify-center bg-slate-950/65 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:border dark:border-white/15 dark:bg-[#141820]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#141820]/95">
          <div>
            <h2
              id="pos-modal-title"
              className="font-display text-lg font-black text-slate-900 dark:text-white"
            >
              Caja POS · {cashierLabel}
            </h2>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {branch.name} · Nota de Servicio, Presupuesto y Cortesías
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Caja POS"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {completedSale ? (
          <div className="p-6 text-center">
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 ${
                completedSale.docType === 'cortesia'
                  ? 'border-violet-500 bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300'
                  : 'border-emerald-500 bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300'
              }`}
            >
              {completedSale.docType === 'cortesia' ? (
                <Gift className="h-7 w-7" />
              ) : (
                <CheckCircle2 className="h-8 w-8" />
              )}
            </div>
            <h3 className="mt-3 font-display text-xl font-black text-slate-900 dark:text-white">
              {completedSale.docType === 'cortesia'
                ? 'Ticket de Cortesía emitido'
                : 'Servicio cerrado y cobrado'}
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Folio {completedSale.docNumber} · {PAYMENT_METHOD_LABELS[completedSale.paymentMethod]}
            </p>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs dark:border-white/10 dark:bg-[#0E1219]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-white/10">
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {completedSale.clientName}
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  Barbero: {completedSale.staffName}
                </span>
              </div>
              <div className="mt-2.5 space-y-1.5">
                {completedSale.items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between">
                    <span className="text-slate-700 dark:text-slate-200">
                      {it.qty}x {it.name}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      ${computeSaleItemTotalUsd(it)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-slate-200 pt-2.5 dark:border-white/10">
                <span className="font-extrabold text-slate-900 dark:text-white">
                  {completedSale.docType === 'cortesia' ? 'INGRESO LOCAL' : 'TOTAL PAGADO'}
                </span>
                <div className="text-right">
                  <p className="font-display text-lg font-black text-[#4F7CF7]">
                    ${completedSale.totalUsd.toFixed(2)} USD
                  </p>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {completedSale.totalBs.toLocaleString('es-VE')} Bs · Comisión {completedSale.staffName}: +$
                    {completedSale.barberCommissionUsd.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            {printBlockedHint && (
              <p className="mt-2 text-[11px] font-bold text-amber-600">
                Habilita las ventanas emergentes en tu navegador para abrir la vista de impresión.
              </p>
            )}

            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={handlePrintCompletedSale}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-300 bg-slate-900 px-4 py-3 font-display text-xs font-black text-white hover:bg-slate-800 dark:border-white/20 dark:bg-white dark:text-slate-900"
              >
                <Printer className="h-4 w-4 shrink-0" />
                <span>
                  {completedSale.docType === 'cortesia'
                    ? 'Imprimir Ticket de Cortesía'
                    : 'Imprimir Nota de Servicio'}
                </span>
              </button>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <a
                  href={buildWhatsAppUrl(completedSale.clientPhone, receiptBodyText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 font-display text-xs font-black text-white shadow-lg hover:bg-[#1ebe5b]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Recibo WhatsApp</span>
                </a>
                <a
                  href={buildEmailUrl(
                    clientEmail,
                    `${completedSale.docNumber} · ${branch.name}`,
                    receiptBodyText
                  )}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-4 py-3 font-display text-xs font-black text-white shadow-lg hover:bg-amber-600"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>Recibo Correo</span>
                </a>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#4F7CF7] px-5 py-3 font-display text-xs font-black text-white hover:bg-[#3B68E8]"
              >
                <Check className="h-4 w-4" />
                <span>Listo · Volver a Caja</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-5 text-xs">
            {/* Client Row */}
            <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#0E1219]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-white dark:bg-white/15">
                <UserCheck className="h-4 w-4" />
              </div>
              <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  aria-label="Cliente"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Nombre cliente"
                  className="prospector-input rounded-lg px-2.5 py-1.5 text-xs font-bold"
                />
                <input
                  type="tel"
                  aria-label="WhatsApp"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="0412-..."
                  className="prospector-input rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold"
                />
                <input
                  type="text"
                  aria-label="Cédula"
                  value={clientCedula}
                  onChange={(e) => setClientCedula(e.target.value)}
                  placeholder="Cédula (opcional)"
                  className="prospector-input rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold"
                />
                <input
                  type="email"
                  aria-label="Correo del cliente"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="correo@..."
                  className="prospector-input rounded-lg px-2.5 py-1.5 text-xs font-bold"
                />
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-2.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-white/10 dark:bg-[#0E1219]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                      {item.name}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black text-slate-900 dark:text-white">
                        ${computeSaleItemTotalUsd(item)} USD
                      </span>
                      <button
                        type="button"
                        aria-label={`Quitar ${item.name}`}
                        onClick={() =>
                          setItems((prev) => prev.filter((it) => it.id !== item.id))
                        }
                        className="cursor-pointer text-slate-400 hover:text-rose-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">
                        Cant.
                      </span>
                      <input
                        type="number"
                        min={1}
                        value={item.qty}
                        onChange={(e) => {
                          const q = Math.max(1, Number(e.target.value) || 1);
                          setItems((prev) =>
                            prev.map((it) => (it.id === item.id ? { ...it, qty: q } : it))
                          );
                        }}
                        className="prospector-input mt-0.5 w-full rounded-lg px-2 py-1.5 font-mono text-xs font-bold"
                      />
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">
                        Precio $
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={item.priceUsd}
                        onChange={(e) => {
                          const p = Math.max(0, Number(e.target.value) || 0);
                          setItems((prev) =>
                            prev.map((it) => (it.id === item.id ? { ...it, priceUsd: p } : it))
                          );
                        }}
                        className="prospector-input mt-0.5 w-full rounded-lg px-2 py-1.5 font-mono text-xs font-bold"
                      />
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">
                        Desc. %
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={item.discountPct}
                        onChange={(e) => {
                          const d = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                          setItems((prev) =>
                            prev.map((it) =>
                              it.id === item.id ? { ...it, discountPct: d } : it
                            )
                          );
                        }}
                        className="prospector-input mt-0.5 w-full rounded-lg px-2 py-1.5 font-mono text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Add Service or Retail Product */}
            <div>
              <p className="mb-1.5 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                + Agregar servicio o inventario (pomadas / refrescos / chucherías)
              </p>
              <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1">
                {products.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    disabled={prod.stock <= 0}
                    onClick={() =>
                      addLineItem(prod.name, prod.priceUsd, {
                        productId: prod.id,
                        isProduct: true,
                      })
                    }
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                      prod.stock <= 0
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                        : 'cursor-pointer border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200'
                    }`}
                  >
                    + {prod.name} (${prod.priceUsd} · {prod.stock})
                  </button>
                ))}
                {services.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => addLineItem(srv.name, srv.priceUsd, { serviceId: srv.id })}
                    className="shrink-0 cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-[#4F7CF7] dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                  >
                    + {srv.name} (${srv.priceUsd})
                  </button>
                ))}
              </div>
            </div>

            {/* Staff & Payment Method */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="pos-staff"
                  className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
                >
                  Barbero
                </label>
                <select
                  id="pos-staff"
                  value={staffId}
                  onChange={(e) => handleStaffSelectChange(e.target.value)}
                  className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
                >
                  {staff.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.shortName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="pos-pay-method"
                  className="mb-1 block text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
                >
                  Tipo de pago / Ticket
                </label>
                <select
                  id="pos-pay-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
                >
                  {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => (
                    <option key={method} value={method}>
                      {PAYMENT_METHOD_LABELS[method]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isCourtesy && (
              <div className="space-y-2 rounded-2xl border border-violet-300 bg-violet-50 p-3.5 dark:border-violet-500/35 dark:bg-violet-500/10">
                <p className="flex items-center gap-1.5 font-extrabold text-violet-800 dark:text-violet-200">
                  <Gift className="h-4 w-4 shrink-0" />
                  <span>Ticket de Cortesía (Regla 50% al barbero · $0 ingreso local)</span>
                </p>
                <p className="text-[11px] text-violet-800/90 dark:text-violet-200/90">
                  Valor lista del servicio: <strong>${split.nominalUsd.toFixed(2)}</strong> · El
                  cliente paga <strong>$0.00</strong> · {selectedStaff.shortName} recibe su{' '}
                  <strong>50% (+${split.barberCommissionUsd.toFixed(2)})</strong>.
                </p>
                <input
                  type="text"
                  aria-label="Motivo de cortesía"
                  value={courtesyReason}
                  onChange={(e) => setCourtesyReason(e.target.value)}
                  placeholder="Motivo o quién autoriza la cortesía..."
                  className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
                />
              </div>
            )}

            {/* Total Summary + Presupuesto + Complete Sale */}
            <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-500/30 dark:bg-blue-500/10">
              <div className="flex items-baseline justify-between">
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {isCourtesy ? 'Total cliente (Cortesía):' : 'Total a cobrar:'}
                </span>
                <div className="text-right">
                  <span className="font-display text-lg font-black text-[#3B68E8] dark:text-blue-300">
                    ${split.totalUsd.toFixed(2)} USD
                  </span>
                  <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {totalBs.toLocaleString('es-VE')} Bs (Tasa BCV {bcvRate})
                  </p>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl border border-blue-200/70 bg-white/80 px-3 py-2 text-[11px] dark:border-white/10 dark:bg-[#0E1219]">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">
                    Comisión {selectedStaff.shortName}:
                  </span>
                  <p className="font-mono font-black text-emerald-700 dark:text-emerald-300">
                    +${split.barberCommissionUsd.toFixed(2)} USD
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 dark:text-slate-400">Neto Barbería:</span>
                  <p
                    className={`font-mono font-black ${
                      split.shopNetUsd < 0
                        ? 'text-violet-700 dark:text-violet-300'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {split.shopNetUsd >= 0 ? `+$${split.shopNetUsd.toFixed(2)}` : `$${split.shopNetUsd.toFixed(2)}`} USD
                  </p>
                </div>
              </div>

              {printBlockedHint && (
                <p className="mt-2 text-[11px] font-bold text-amber-700">
                  Permite ventanas emergentes para abrir el documento imprimible.
                </p>
              )}

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={items.length === 0}
                  onClick={handlePrintQuote}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-2.5 text-[11px] font-black text-slate-800 hover:border-[#4F7CF7] disabled:opacity-50 dark:border-white/15 dark:bg-[#141820] dark:text-white"
                >
                  <FileText className="h-3.5 w-3.5 text-[#4F7CF7]" />
                  <span>Imprimir Presupuesto</span>
                </button>
                <a
                  href={buildWhatsAppUrl(clientPhone, quoteWaText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-[11px] font-black text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <span>Enviar Presupuesto WA</span>
                </a>
              </div>

              <button
                type="button"
                disabled={items.length === 0}
                onClick={handleFinishSale}
                className={`mt-2.5 flex w-full items-center justify-between rounded-full px-5 py-3 font-display text-sm font-black text-white shadow-lg transition-all ${
                  items.length === 0
                    ? 'cursor-not-allowed bg-slate-300 text-slate-500 shadow-none'
                    : isCourtesy
                      ? 'cursor-pointer bg-violet-600 shadow-violet-600/25 hover:bg-violet-700'
                      : 'cursor-pointer bg-[#4F7CF7] shadow-[#4F7CF7]/25 hover:bg-[#3B68E8]'
                }`}
              >
                <span>
                  {isCourtesy
                    ? 'Emitir Ticket de Cortesía ($0)'
                    : 'Procesar servicio satisfactorio y cobrar'}
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
