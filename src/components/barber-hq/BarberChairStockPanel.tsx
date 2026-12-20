import { useMemo, useState } from 'react';
import { Check, Coffee, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import {
  PRODUCT_CATEGORY_LABELS,
  type BarberAppointment,
  type BarberProduct,
  type BarberStaff,
  type ChairConsumptionItem,
} from '../../data/barberHqStore';

interface BarberChairStockPanelProps {
  mode: 'barber' | 'cashier';
  appointments: BarberAppointment[];
  products: BarberProduct[];
  staff: BarberStaff[];
  pendingConsumptions: ChairConsumptionItem[];
  activeBarberId?: string;
  onAddConsumption: (params: {
    appointment: BarberAppointment;
    product: BarberProduct;
    qty: number;
    addedByRole: 'barber' | 'caja' | 'admin';
  }) => void;
  onVoidConsumption: (consumptionId: string) => void;
  onCheckoutAppointment?: (appointment: BarberAppointment) => void;
}

export function BarberChairStockPanel({
  mode,
  appointments,
  products,
  staff,
  pendingConsumptions,
  activeBarberId,
  onAddConsumption,
  onVoidConsumption,
  onCheckoutAppointment,
}: BarberChairStockPanelProps) {
  const activeAppts = useMemo(() => {
    return appointments.filter((a) => {
      if (a.paid || a.status === 'completada' || a.status === 'no_asistio') return false;
      if (mode === 'barber' && activeBarberId && a.staffId !== activeBarberId) return false;
      return true;
    });
  }, [activeBarberId, appointments, mode]);

  const [selectedApptId, setSelectedApptId] = useState<string>('');
  const [addedFlashId, setAddedFlashId] = useState<string | null>(null);

  const effectiveAppt =
    activeAppts.find((a) => a.id === selectedApptId) ?? activeAppts[0] ?? null;

  const openItems = useMemo(
    () => pendingConsumptions.filter((c) => c.status === 'pendiente_caja'),
    [pendingConsumptions]
  );

  const groupedByAppt = useMemo(() => {
    const map = new Map<
      string,
      {
        appointmentId: string;
        staffName: string;
        clientName: string;
        items: ChairConsumptionItem[];
        subtotalUsd: number;
        appointment?: BarberAppointment;
      }
    >();

    for (const item of openItems) {
      const existing = map.get(item.appointmentId);
      const lineTotal = item.qty * item.unitPriceUsd;
      if (existing) {
        existing.items.push(item);
        existing.subtotalUsd = Math.round((existing.subtotalUsd + lineTotal) * 100) / 100;
      } else {
        map.set(item.appointmentId, {
          appointmentId: item.appointmentId,
          staffName: item.staffName,
          clientName: item.clientName,
          items: [item],
          subtotalUsd: Math.round(lineTotal * 100) / 100,
          appointment: appointments.find((a) => a.id === item.appointmentId),
        });
      }
    }
    return Array.from(map.values());
  }, [appointments, openItems]);

  const handleQuickAdd = (product: BarberProduct) => {
    if (!effectiveAppt || product.stock <= 0) return;
    onAddConsumption({
      appointment: effectiveAppt,
      product,
      qty: 1,
      addedByRole: mode === 'barber' ? 'barber' : 'caja',
    });
    setAddedFlashId(product.id);
    window.setTimeout(() => setAddedFlashId((prev) => (prev === product.id ? null : prev)), 1400);
  };

  if (mode === 'barber') {
    const myPending = openItems.filter((i) => !activeBarberId || i.staffId === activeBarberId);

    return (
      <section className="rounded-3xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs sm:p-5 dark:border-amber-500/30 dark:bg-amber-950/15">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-500 text-[#0B0D11]">
              <Coffee className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-sm font-black text-slate-900 sm:text-base dark:text-white">
                Agregar consumo en silla (envía directo a Caja)
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Si tu cliente pide un refresco, chuchería o cera, tócalo aquí y la Cajera lo ve al instante con tu nombre.
              </p>
            </div>
          </div>
          {myPending.length > 0 && (
            <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-black text-[#0B0D11]">
              {myPending.reduce((s, i) => s + i.qty, 0)} en espera de Caja
            </span>
          )}
        </div>

        {activeAppts.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-amber-300 bg-white/70 px-4 py-3 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-[#141820] dark:text-amber-200">
            No tienes clientes activos en silla o confirmados hoy para cargar consumos.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            <div>
              <label
                htmlFor="barber-chair-appt-select"
                className="mb-1 block text-[10px] font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400"
              >
                Cliente activo en tu silla
              </label>
              <select
                id="barber-chair-appt-select"
                value={effectiveAppt?.id ?? ''}
                onChange={(e) => setSelectedApptId(e.target.value)}
                className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#0E1219] dark:text-white"
              >
                {activeAppts.map((ap) => (
                  <option key={ap.id} value={ap.id}>
                    {ap.clientName} — {ap.serviceName} ({ap.status === 'en_silla' ? 'En silla' : 'Confirmada'})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {products.slice(0, 8).map((prod) => {
                const isFlashed = addedFlashId === prod.id;
                const outOfStock = prod.stock <= 0;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    disabled={outOfStock || !effectiveAppt}
                    onClick={() => handleQuickAdd(prod)}
                    className={`flex cursor-pointer flex-col items-start justify-between rounded-2xl border p-2.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                      isFlashed
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20'
                        : 'border-slate-200 bg-white hover:border-amber-400 dark:border-white/10 dark:bg-[#141820]'
                    }`}
                  >
                    <div className="w-full">
                      <p className="truncate text-[10px] font-bold text-slate-500 dark:text-slate-400">
                        {PRODUCT_CATEGORY_LABELS[prod.category]}
                      </p>
                      <p className="line-clamp-2 text-xs font-extrabold text-slate-900 dark:text-white">
                        {prod.name}
                      </p>
                    </div>
                    <div className="mt-2 flex w-full items-center justify-between text-[11px]">
                      <span className="font-black text-emerald-700 dark:text-emerald-300">
                        ${prod.priceUsd.toFixed(2)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                        {isFlashed ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span>Enviado</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>{prod.stock}</span>
                          </>
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {myPending.length > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-white p-3 dark:border-white/10 dark:bg-[#141820]">
                <p className="text-[10px] font-extrabold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Pendientes enviados a Caja:
                </p>
                <div className="mt-1.5 space-y-1">
                  {myPending.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                        {item.qty}x {item.productName} — <strong>{item.clientName}</strong>
                      </span>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-bold text-emerald-700 dark:text-emerald-300">
                          ${(item.qty * item.unitPriceUsd).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Anular ${item.productName}`}
                          onClick={() => onVoidConsumption(item.id)}
                          className="cursor-pointer rounded-lg p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  // Cashier / Admin view
  return (
    <section className="rounded-3xl border border-sky-200 bg-sky-50/60 p-4 shadow-xs sm:p-5 dark:border-sky-500/30 dark:bg-sky-950/15">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-600 text-white">
            <ShoppingCart className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-sm font-black text-slate-900 sm:text-base dark:text-white">
              Consumos en Silla enviados por Barberos ({openItems.length})
            </h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Cada producto que el barbero entrega durante el corte aparece aquí para cobrarlo junto con el servicio.
            </p>
          </div>
        </div>
      </div>

      {groupedByAppt.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-sky-200 bg-white/80 px-4 py-3 text-xs text-slate-500 dark:border-white/10 dark:bg-[#141820] dark:text-slate-400">
          No hay consumos pendientes en silla ahora mismo. Cuando un barbero cargue un refresco o producto, aparecerá aquí.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {groupedByAppt.map((group) => {
            const barberObj = group.appointment
              ? staff.find((s) => s.id === group.appointment?.staffId)
              : undefined;
            return (
              <div
                key={group.appointmentId}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-white/10 dark:bg-[#141820]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        Barbero: {barberObj?.shortName ?? group.staffName}
                      </span>
                      <h4 className="mt-1 font-display text-sm font-black text-slate-900 dark:text-white">
                        {group.clientName}
                      </h4>
                      {group.appointment && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Corte: {group.appointment.serviceName} (${group.appointment.priceUsd.toFixed(2)})
                        </p>
                      )}
                    </div>
                    <span className="rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                      +${group.subtotalUsd.toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-1 border-t border-slate-100 pt-2 dark:border-white/10">
                    {group.items.map((it) => (
                      <div key={it.id} className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {it.qty}x {it.productName}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            ${(it.qty * it.unitPriceUsd).toFixed(2)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Anular ${it.productName}`}
                            onClick={() => onVoidConsumption(it.id)}
                            className="cursor-pointer rounded-lg p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {group.appointment && onCheckoutAppointment && (
                  <button
                    type="button"
                    onClick={() => onCheckoutAppointment(group.appointment as BarberAppointment)}
                    className="mt-3 w-full cursor-pointer rounded-xl bg-emerald-600 px-3 py-2 font-display text-xs font-black text-white transition-colors hover:bg-emerald-500"
                  >
                    Cobrar Corte + Consumos ($
                    {(group.appointment.priceUsd + group.subtotalUsd).toFixed(2)})
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
