import { Plus } from 'lucide-react';
import {
  COLOR_META,
  formatDateHeaderEs,
  getAppointmentQueueInfo,
  getMonthCalendarCells,
  getWeekDateKeys,
  minutesToTimeLabel,
  type BarberAppointment,
  type BarberStaff,
} from '../../data/barberHqStore';

interface BarberAgendaViewProps {
  selectedDateKey: string;
  todayKey: string;
  appointments: BarberAppointment[];
  allBranchAppointments: BarberAppointment[];
  visibleStaffIds: string[];
  staff: BarberStaff[];
  onSelectDay: (dateKey: string) => void;
  onEditAppointment: (apt: BarberAppointment) => void;
  onCreateOnDay: (dateKey: string) => void;
}

const WEEK_HEADER_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function BarberWeeklyView({
  selectedDateKey,
  todayKey,
  appointments,
  allBranchAppointments,
  visibleStaffIds,
  staff,
  onSelectDay,
  onEditAppointment,
  onCreateOnDay,
}: BarberAgendaViewProps) {
  const weekDays = getWeekDateKeys(selectedDateKey);

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
      {weekDays.map((dayKey) => {
        const dayApts = appointments
          .filter(
            (a) => a.dateKey === dayKey && visibleStaffIds.includes(a.staffId)
          )
          .sort((a, b) => a.startMinutes - b.startMinutes);
        const isToday = dayKey === todayKey;
        const isSelected = dayKey === selectedDateKey;

        return (
          <div
            key={dayKey}
            className={`flex min-h-44 flex-col justify-between rounded-2xl border p-3 ${
              isSelected
                ? 'border-[#4F7CF7] bg-blue-50/40 dark:border-[#4F7CF7] dark:bg-[#4F7CF7]/10'
                : 'border-slate-200 bg-white dark:border-white/10 dark:bg-[#141820]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-1 border-b border-slate-100 pb-2 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => onSelectDay(dayKey)}
                  className="cursor-pointer text-left"
                >
                  <p
                    className={`text-[11px] font-black ${
                      isToday ? 'text-[#4F7CF7]' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {formatDateHeaderEs(dayKey).slice(0, 10)}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400">
                    {dayApts.length} {dayApts.length === 1 ? 'cita' : 'citas'}
                  </p>
                </button>
                <button
                  type="button"
                  aria-label={`Agregar cita el ${dayKey}`}
                  onClick={() => onCreateOnDay(dayKey)}
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-[#4F7CF7] hover:text-white dark:bg-white/10 dark:text-slate-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-2 space-y-1.5">
                {dayApts.length === 0 ? (
                  <p className="py-4 text-center text-[10px] text-slate-400">Libre</p>
                ) : (
                  dayApts.map((apt) => {
                    const palette = COLOR_META[apt.color];
                    const barber = staff.find((s) => s.id === apt.staffId);
                    const queueInfo = getAppointmentQueueInfo(apt, allBranchAppointments);
                    return (
                      <button
                        key={apt.id}
                        type="button"
                        onClick={() => onEditAppointment(apt)}
                        className={`w-full cursor-pointer rounded-xl border px-2 py-1.5 text-left text-[10px] transition-transform hover:scale-[1.01] ${palette.blockCls}`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono font-black">
                            {minutesToTimeLabel(apt.startMinutes)}
                          </span>
                          {queueInfo && (
                            <span className="rounded bg-black/20 px-1 font-mono text-[9px] font-black">
                              #{queueInfo.turnNumber}
                            </span>
                          )}
                        </div>
                        <p className="truncate font-black">{apt.clientName}</p>
                        <p className="truncate opacity-90">
                          {apt.serviceName} · {barber?.shortName}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BarberMonthlyView({
  selectedDateKey,
  todayKey,
  appointments,
  visibleStaffIds,
  onSelectDay,
  onCreateOnDay,
}: Omit<BarberAgendaViewProps, 'allBranchAppointments' | 'staff' | 'onEditAppointment'>) {
  const cells = getMonthCalendarCells(selectedDateKey);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#141820]">
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 py-2 text-center text-[10px] font-extrabold text-slate-500 uppercase dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-400">
        {WEEK_HEADER_LABELS.map((label) => (
          <div key={label}>{label}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-white/5">
        {cells.map((cell) => {
          const dayApts = appointments.filter(
            (a) => a.dateKey === cell.dateKey && visibleStaffIds.includes(a.staffId)
          );
          const isToday = cell.dateKey === todayKey;
          const isSelected = cell.dateKey === selectedDateKey;

          return (
            <div
              key={cell.dateKey}
              className={`min-h-20 p-1.5 sm:min-h-24 sm:p-2 ${
                !cell.inCurrentMonth
                  ? 'bg-slate-50/70 opacity-45 dark:bg-black/20'
                  : isSelected
                    ? 'bg-blue-50/60 dark:bg-[#4F7CF7]/10'
                    : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onSelectDay(cell.dateKey)}
                  className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[11px] font-black ${
                    isToday
                      ? 'bg-[#4F7CF7] text-white'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {cell.dayNumber}
                </button>
                {cell.inCurrentMonth && (
                  <button
                    type="button"
                    aria-label={`Nueva cita ${cell.dateKey}`}
                    onClick={() => onCreateOnDay(cell.dateKey)}
                    className="hidden h-5 w-5 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-[#4F7CF7] sm:inline-flex dark:hover:bg-white/10"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                )}
              </div>

              {dayApts.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectDay(cell.dateKey)}
                  className="mt-1.5 w-full cursor-pointer rounded-lg bg-[#4F7CF7]/15 px-1.5 py-1 text-left text-[10px] font-black text-[#3B68E8] hover:bg-[#4F7CF7]/25 dark:text-blue-300"
                >
                  {dayApts.length} {dayApts.length === 1 ? 'corte' : 'cortes'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
