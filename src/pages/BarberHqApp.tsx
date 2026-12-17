import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Calendar,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  DollarSign,
  MessageSquare,
  MoreHorizontal,
  Move,
  Plus,
  RotateCcw,
  Scissors,
  Search,
  ShoppingCart,
  Smartphone,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import {
  ClientBookingPortal,
  CommissionMatrixPanel,
  TeamLiveMetricsStrip,
} from '../components/barber-hq/BarberHqExtraPanels';
import {
  AppointmentDetailModal,
  ClientDetailModal,
  PosCheckoutModal,
  SendMessageModal,
} from '../components/barber-hq/BarberHqModals';
import { useBcvRate } from '../hooks/useBcvRate';
import {
  COLOR_META,
  PAYMENT_METHOD_LABELS,
  buildEmailUrl,
  buildSmsUrl,
  buildWhatsAppUrl,
  formatDateHeaderEs,
  formatDateKey,
  getBarberLiveMetrics,
  isBirthdayInCurrentMonth,
  loadBarberHqState,
  minutesToTimeLabel,
  resetBarberHqState,
  saveBarberHqState,
  shiftDateKey,
  type BarberAppointment,
  type BarberClient,
  type BarberHqOverrides,
  type BarberHqState,
  type BarberNotification,
  type PosSale,
} from '../data/barberHqStore';
import { openAppSystemModal } from '../utils/pwaManager';

type BarberHqTab = 'agenda' | 'clientes' | 'avisos' | 'caja' | 'reservar';
type BarberRoleView = 'admin' | 'barber' | 'client';

interface BarberHqAppProps {
  search: string;
  onNavigate: (path: string) => void;
}

const START_HOUR = 8;
const END_HOUR = 20;
const HOUR_HEIGHT_PX = 64;
const GRID_HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

function parseQueryOverrides(search: string): {
  storageSuffix: string;
  overrides: BarberHqOverrides;
} {
  const params = new URLSearchParams(search);
  const n = params.get('n')?.trim() || undefined;
  const t = params.get('t')?.trim() || undefined;
  const d = params.get('d')?.trim() || undefined;
  const suffix = n
    ? n
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32)
    : 'imperial';

  return {
    storageSuffix: suffix || 'imperial',
    overrides: {
      shopName: n,
      shopPhone: t,
      shopZone: d,
    },
  };
}

export function BarberHqApp({ search, onNavigate }: BarberHqAppProps) {
  const { storageSuffix, overrides } = useMemo(() => parseQueryOverrides(search), [search]);

  const [todayKey] = useState<string>(() => formatDateKey());
  const [hq, setHq] = useState<BarberHqState>(() => loadBarberHqState(storageSuffix, overrides));
  const { rate: liveBcvRate } = useBcvRate();
  const [manualBcvEdit, setManualBcvEdit] = useState(false);
  const [roleView, setRoleView] = useState<BarberRoleView>('admin');
  const [loggedBarberId, setLoggedBarberId] = useState<string>('st-carlos');
  const [activeTab, setActiveTab] = useState<BarberHqTab>('agenda');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [staffFilter, setStaffFilter] = useState<string>('all');
  const [clientQuery, setClientQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  // Active modals
  const [editingApt, setEditingApt] = useState<{
    appointment: BarberAppointment;
    isNew: boolean;
  } | null>(null);
  const [editingClient, setEditingClient] = useState<{
    client: BarberClient;
    isNew: boolean;
  } | null>(null);
  const [messageTarget, setMessageTarget] = useState<{
    name: string;
    phone: string;
    email?: string;
  } | null>(null);
  const [posTargetApt, setPosTargetApt] = useState<BarberAppointment | null | undefined>(undefined);

  // Simulated Push Banner (Screenshot 5)
  const [pushBanner, setPushBanner] = useState<{
    title: string;
    body: string;
  } | null>(null);

  // Tab 5 & Client Portal: Online Booking Simulator
  const [bookServiceId, setBookServiceId] = useState<string>('srv-combo');
  const [bookStaffId, setBookStaffId] = useState<string>('st-andres');
  const [bookHourMin, setBookHourMin] = useState<number>(15 * 60 + 30);
  const [bookClientName, setBookClientName] = useState<string>('');
  const [bookClientCedula, setBookClientCedula] = useState<string>('');
  const [bookClientBirthDate, setBookClientBirthDate] = useState<string>('');
  const [bookClientPhone, setBookClientPhone] = useState<string>('');
  const [bookClientEmail, setBookClientEmail] = useState<string>('');
  const [bookSuccessSummary, setBookSuccessSummary] = useState<{
    clientName: string;
    serviceName: string;
    staffName: string;
    timeLabel: string;
    waUrl: string;
    smsUrl: string;
    emailUrl: string;
  } | null>(null);

  useEffect(() => {
    document.title = `${hq.shopName} · BarberHQ (Agenda y POS)`;
  }, [hq.shopName]);

  const updateHq = (updater: (prev: BarberHqState) => BarberHqState) => {
    setHq((prev) => {
      const next = updater(prev);
      saveBarberHqState(storageSuffix, next);
      return next;
    });
  };

  const triggerPushBanner = (title: string, body: string) => {
    setPushBanner({ title, body });
    window.setTimeout(() => {
      setPushBanner((curr) => (curr?.title === title && curr?.body === body ? null : curr));
    }, 5500);
  };

  const effectiveStaffFilter = roleView === 'barber' ? loggedBarberId : staffFilter;

  const visibleStaff = useMemo(
    () =>
      effectiveStaffFilter === 'all'
        ? hq.staff
        : hq.staff.filter((s) => s.id === effectiveStaffFilter),
    [effectiveStaffFilter, hq.staff]
  );

  const allDayAppointments = useMemo(
    () =>
      hq.appointments
        .filter((a) => a.dateKey === selectedDateKey)
        .sort((a, b) => a.startMinutes - b.startMinutes),
    [hq.appointments, selectedDateKey]
  );

  const dayAppointments = useMemo(
    () =>
      effectiveStaffFilter === 'all'
        ? allDayAppointments
        : allDayAppointments.filter((a) => a.staffId === effectiveStaffFilter),
    [allDayAppointments, effectiveStaffFilter]
  );

  const filteredNotifications = useMemo(
    () =>
      roleView === 'barber'
        ? hq.notifications.filter((n) => n.staffId === loggedBarberId)
        : hq.notifications,
    [hq.notifications, loggedBarberId, roleView]
  );

  const unreadNotifications = useMemo(
    () => filteredNotifications.filter((n) => n.unread).length,
    [filteredNotifications]
  );

  const filteredClients = useMemo(() => {
    const q = clientQuery.trim().toLowerCase();
    return hq.clients.filter((cl) => {
      const matchesStaff =
        effectiveStaffFilter === 'all' || cl.preferredStaffId === effectiveStaffFilter;
      if (!matchesStaff) return false;
      if (!q) return true;
      return (
        cl.name.toLowerCase().includes(q) ||
        cl.phone.toLowerCase().includes(q) ||
        cl.cedula.toLowerCase().includes(q) ||
        cl.email.toLowerCase().includes(q)
      );
    });
  }, [clientQuery, effectiveStaffFilter, hq.clients]);

  const allTodaySales = useMemo(
    () => hq.sales.filter((s) => s.dateKey === selectedDateKey),
    [hq.sales, selectedDateKey]
  );

  const todaySales = useMemo(
    () =>
      roleView === 'barber'
        ? allTodaySales.filter((s) => s.staffId === loggedBarberId)
        : allTodaySales,
    [allTodaySales, loggedBarberId, roleView]
  );

  const effectiveBcvRate = manualBcvEdit ? hq.bcvRate : liveBcvRate;

  const totalDayUsd = useMemo(
    () => Math.round(todaySales.reduce((sum, s) => sum + s.totalUsd, 0) * 100) / 100,
    [todaySales]
  );
  const totalDayBs = Math.round(totalDayUsd * effectiveBcvRate * 100) / 100;

  const totalCommissionDayUsd = useMemo(
    () =>
      Math.round(
        todaySales.reduce(
          (sum, s) => sum + (s.barberCommissionUsd ?? Math.round(s.totalUsd * 0.5 * 100) / 100),
          0
        ) * 100
      ) / 100,
    [todaySales]
  );

  const totalShopNetDayUsd = Math.max(
    0,
    Math.round((totalDayUsd - totalCommissionDayUsd) * 100) / 100
  );

  const loggedBarber = useMemo(
    () => hq.staff.find((s) => s.id === loggedBarberId) ?? hq.staff[0],
    [hq.staff, loggedBarberId]
  );

  const loggedBarberMetrics = useMemo(
    () => getBarberLiveMetrics(loggedBarber, allDayAppointments, allTodaySales),
    [allDayAppointments, allTodaySales, loggedBarber]
  );

  const unpaidDayAppointments = useMemo(
    () => dayAppointments.filter((a) => !a.paid && a.type !== 'Bloqueo'),
    [dayAppointments]
  );

  const handleSwitchRole = (nextRole: BarberRoleView) => {
    setRoleView(nextRole);
    if (nextRole === 'barber' && activeTab === 'reservar') {
      setActiveTab('agenda');
    } else if (nextRole === 'admin' && activeTab === 'reservar') {
      setActiveTab('agenda');
    }
  };

  const handleUpdateCommission = (staffId: string, key: string, pct: number) => {
    updateHq((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.id === staffId
          ? {
              ...s,
              serviceCommissions: {
                ...s.serviceCommissions,
                [key]: pct,
              },
            }
          : s
      ),
    }));
  };

  // Handlers
  const openNewAppointment = (presetStaffId?: string, presetMinutes?: number) => {
    const chosenStaff =
      hq.staff.find((s) => s.id === presetStaffId) ??
      visibleStaff[0] ??
      hq.staff[0];
    const defaultService = hq.services[0];
    setEditingApt({
      isNew: true,
      appointment: {
        id: `apt-${Date.now()}`,
        dateKey: selectedDateKey,
        staffId: chosenStaff.id,
        chair: chosenStaff.chair,
        clientId: '',
        clientName: '',
        clientPhone: '',
        clientCedula: '',
        clientEmail: '',
        serviceId: defaultService.id,
        serviceName: defaultService.name,
        startMinutes: presetMinutes ?? 10 * 60,
        durationMin: defaultService.durationMin,
        priceUsd: defaultService.priceUsd,
        color: defaultService.defaultColor,
        status: 'confirmada',
        type: 'Normal',
        notes: '',
        paid: false,
      },
    });
  };

  const openNewClient = () => {
    const st = visibleStaff[0] ?? hq.staff[0];
    setEditingClient({
      isNew: true,
      client: {
        id: `cl-${Date.now()}`,
        name: '',
        cedula: '',
        birthDate: '',
        phone: '',
        email: '',
        preferredStaffId: st.id,
        notes: '',
        pastVisits: [],
      },
    });
  };

  const handleSaveAppointment = (updated: BarberAppointment) => {
    updateHq((prev) => {
      const exists = prev.appointments.some((a) => a.id === updated.id);
      const appointments = exists
        ? prev.appointments.map((a) => (a.id === updated.id ? updated : a))
        : [...prev.appointments, updated];

      // Add client automatically if new name entered without clientId
      let clients = prev.clients;
      if (
        !updated.clientId &&
        updated.clientName.trim() &&
        updated.clientName !== 'Cliente Walk-in' &&
        !prev.clients.some(
          (c) => c.name.toLowerCase() === updated.clientName.trim().toLowerCase()
        )
      ) {
        clients = [
          {
            id: `cl-${Date.now()}`,
            name: updated.clientName.trim(),
            cedula: updated.clientCedula?.trim() || '',
            birthDate: '',
            phone: updated.clientPhone.trim() || 'Sin teléfono',
            email: updated.clientEmail?.trim() || '',
            preferredStaffId: updated.staffId,
            notes: updated.notes,
            pastVisits: [],
          },
          ...prev.clients,
        ];
      }

      return { ...prev, appointments, clients };
    });
    setSelectedDateKey(updated.dateKey);
    setEditingApt(null);
  };

  const handleDeleteAppointment = (id: string) => {
    updateHq((prev) => ({
      ...prev,
      appointments: prev.appointments.filter((a) => a.id !== id),
    }));
    setEditingApt(null);
  };

  const handleDuplicateAppointment = (apt: BarberAppointment) => {
    const copy: BarberAppointment = {
      ...apt,
      id: `apt-${Date.now()}`,
      startMinutes: Math.min(19 * 60 + 30, apt.startMinutes + 60),
      paid: false,
      status: 'confirmada',
    };
    setEditingApt({ appointment: copy, isNew: true });
  };

  const handleSaveClient = (updated: BarberClient) => {
    updateHq((prev) => {
      const exists = prev.clients.some((c) => c.id === updated.id);
      const clients = exists
        ? prev.clients.map((c) => (c.id === updated.id ? updated : c))
        : [updated, ...prev.clients];
      return { ...prev, clients };
    });
    setEditingClient(null);
  };

  const handleDeleteClient = (id: string) => {
    updateHq((prev) => ({
      ...prev,
      clients: prev.clients.filter((c) => c.id !== id),
    }));
    setEditingClient(null);
  };

  const handleCompleteSale = (sale: PosSale) => {
    updateHq((prev) => {
      const appointments = sale.appointmentId
        ? prev.appointments.map((a) =>
            a.id === sale.appointmentId ? { ...a, paid: true, status: 'completada' as const } : a
          )
        : prev.appointments;

      const dateLabel = formatDateHeaderEs(sale.dateKey).replace(/^\S+\s/, '');
      const timeLabel = minutesToTimeLabel(new Date().getHours() * 60 + new Date().getMinutes());
      const visitTitle = sale.items.map((i) => i.name).join(' + ');

      const clients = prev.clients.map((c) =>
        c.name.toLowerCase() === sale.clientName.toLowerCase()
          ? {
              ...c,
              pastVisits: [
                {
                  id: `v-${Date.now()}`,
                  serviceName: visitTitle,
                  staffName: sale.staffName,
                  dateLabel,
                  timeLabel,
                  priceUsd: sale.totalUsd,
                },
                ...c.pastVisits,
              ],
            }
          : c
      );

      return {
        ...prev,
        appointments,
        clients,
        sales: [sale, ...prev.sales],
      };
    });
  };

  const handleAcceptNotification = (ntf: BarberNotification) => {
    const srv = hq.services.find((s) => s.id === ntf.serviceId) ?? hq.services[0];
    const matchedClient = hq.clients.find(
      (c) => c.name.toLowerCase() === ntf.clientName.trim().toLowerCase()
    );
    const newApt: BarberAppointment = {
      id: `apt-${Date.now()}`,
      dateKey: ntf.dateKey,
      staffId: ntf.staffId,
      chair: ntf.chair,
      clientId: matchedClient?.id ?? '',
      clientName: ntf.clientName,
      clientPhone: ntf.clientPhone,
      clientCedula: ntf.clientCedula ?? matchedClient?.cedula ?? '',
      clientEmail: ntf.clientEmail ?? matchedClient?.email ?? '',
      serviceId: srv.id,
      serviceName: ntf.serviceName,
      startMinutes: ntf.startMinutes,
      durationMin: ntf.durationMin,
      priceUsd: ntf.priceUsd,
      color: srv.defaultColor,
      status: 'confirmada',
      type: 'Normal',
      notes: 'Aceptada desde reserva online',
      paid: false,
    };

    updateHq((prev) => ({
      ...prev,
      appointments: [...prev.appointments, newApt],
      notifications: prev.notifications.filter((n) => n.id !== ntf.id),
    }));
    setSelectedDateKey(ntf.dateKey);
    setActiveTab('agenda');
  };

  const handleHideNotification = (id: string) => {
    updateHq((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  const handleSimulateIncomingRequest = () => {
    const sampleNames = ['Tomás Herrera', 'Kevin Bermúdez', 'Andrés Quintero', 'Miguel Torres'];
    const name = sampleNames[Math.floor(Math.random() * sampleNames.length)];
    const srv = hq.services[Math.floor(Math.random() * 4)] ?? hq.services[0];
    const st = hq.staff[Math.floor(Math.random() * hq.staff.length)] ?? hq.staff[0];
    const slotMin = 14 * 60 + Math.floor(Math.random() * 4) * 30;
    const newNtf: BarberNotification = {
      id: `ntf-${Date.now()}`,
      kind: 'solicitud',
      clientName: name,
      clientPhone: '0412-7748899',
      staffId: st.id,
      chair: st.chair,
      serviceId: srv.id,
      serviceName: srv.name,
      dateKey: todayKey,
      startMinutes: slotMin,
      durationMin: srv.durationMin,
      priceUsd: srv.priceUsd,
      createdAtLabel: `${todayKey} · ${minutesToTimeLabel(slotMin)}`,
      unread: true,
    };

    updateHq((prev) => ({
      ...prev,
      notifications: [newNtf, ...prev.notifications],
    }));
    triggerPushBanner(
      `Nueva solicitud: ${srv.name}`,
      `${name} quiere reservar con ${st.shortName} a las ${minutesToTimeLabel(slotMin)} hoy`
    );
  };

  const handleSubmitClientOnlineBooking = (e?: FormEvent) => {
    e?.preventDefault();
    const cleanName = bookClientName.trim();
    if (cleanName.length < 2) return;
    const srv = hq.services.find((s) => s.id === bookServiceId) ?? hq.services[0];
    const st = hq.staff.find((s) => s.id === bookStaffId) ?? hq.staff[0];
    const phone = bookClientPhone.trim() || '0412-5559988';
    const cedula = bookClientCedula.trim();
    const birthDate = bookClientBirthDate.trim();
    const email = bookClientEmail.trim();
    const timeLabel = minutesToTimeLabel(bookHourMin);

    const newNtf: BarberNotification = {
      id: `ntf-${Date.now()}`,
      kind: 'solicitud',
      clientName: cleanName,
      clientPhone: phone,
      clientCedula: cedula || undefined,
      clientBirthDate: birthDate || undefined,
      clientEmail: email || undefined,
      staffId: st.id,
      chair: st.chair,
      serviceId: srv.id,
      serviceName: srv.name,
      dateKey: todayKey,
      startMinutes: bookHourMin,
      durationMin: srv.durationMin,
      priceUsd: srv.priceUsd,
      createdAtLabel: `${todayKey} · ${timeLabel}`,
      unread: true,
    };

    updateHq((prev) => {
      const existingClient = prev.clients.find(
        (c) =>
          c.name.toLowerCase() === cleanName.toLowerCase() ||
          (cedula && c.cedula.toLowerCase() === cedula.toLowerCase())
      );

      const clients = existingClient
        ? prev.clients.map((c) =>
            c.id === existingClient.id
              ? {
                  ...c,
                  phone: phone || c.phone,
                  cedula: cedula || c.cedula,
                  birthDate: birthDate || c.birthDate,
                  email: email || c.email,
                }
              : c
          )
        : [
            {
              id: `cl-${Date.now()}`,
              name: cleanName,
              cedula,
              birthDate,
              phone,
              email,
              preferredStaffId: st.id,
              notes: 'Registrado desde Portal Cliente Online',
              pastVisits: [],
            },
            ...prev.clients,
          ];

      return {
        ...prev,
        clients,
        notifications: [newNtf, ...prev.notifications],
      };
    });

    triggerPushBanner(
      `Nueva solicitud: ${srv.name}`,
      `${cleanName} pidió hora con ${st.shortName} a las ${timeLabel}`
    );

    const confirmMsg = [
      `Hola ${hq.shopName} 💈 Acabo de solicitar una reserva desde su web:`,
      `• Cliente: ${cleanName}${cedula ? ` (${cedula})` : ''}`,
      `• Teléfono: ${phone}`,
      `• Servicio: ${srv.name} ($${srv.priceUsd})`,
      `• Barbero: ${st.shortName} · ${st.chair}`,
      `• Hora: Hoy a las ${timeLabel}`,
    ].join('\n');

    setBookSuccessSummary({
      clientName: cleanName,
      serviceName: srv.name,
      staffName: st.shortName,
      timeLabel,
      waUrl: buildWhatsAppUrl(hq.shopPhone, confirmMsg),
      smsUrl: buildSmsUrl(hq.shopPhone, confirmMsg),
      emailUrl: buildEmailUrl(
        email || 'reservas@barberhq.ve',
        `Solicitud de cita: ${srv.name} - ${hq.shopName}`,
        confirmMsg
      ),
    });
    setBookClientName('');
    setBookClientCedula('');
    setBookClientBirthDate('');
    setBookClientPhone('');
    setBookClientEmail('');
  };

  const handleResetDemo = () => {
    const fresh = resetBarberHqState(storageSuffix, overrides);
    setHq(fresh);
    setSelectedDateKey(formatDateKey(new Date()));
    setStaffFilter('all');
    setMenuOpen(false);
    triggerPushBanner('Demo reiniciada', 'Agenda, clientes y caja restaurados al estado inicial.');
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F8FAFC] text-slate-900 transition-colors duration-200 selection:bg-[#4F7CF7] selection:text-white dark:bg-[#0B0D11] dark:text-white">
      {/* Simulated Lockscreen Push Notification Banner (Screenshot 5) */}
      {pushBanner && (
        <div className="fixed top-3 left-1/2 z-95 w-[min(94vw,26rem)] -translate-x-1/2">
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-2xl backdrop-blur-lg dark:border-white/15 dark:bg-[#161B26]/95">
            <button
              type="button"
              onClick={() => {
                setPushBanner(null);
                setActiveTab('avisos');
              }}
              className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#111827] text-white dark:bg-[#4F7CF7]">
                <Scissors className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400">
                  BarberHQ · ahora
                </p>
                <p className="mt-0.5 truncate font-display text-xs font-black text-slate-900 dark:text-white">
                  {pushBanner.title}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                  {pushBanner.body}
                </p>
              </div>
            </button>
            <button
              type="button"
              aria-label="Cerrar notificación"
              onClick={() => setPushBanner(null)}
              className="shrink-0 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Slim Top App Header (Noona HQ style) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0B0D11]/95">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          {/* Left: Hoy + Staff Dropdown */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedDateKey(todayKey);
                setActiveTab('agenda');
              }}
              className={`shrink-0 cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                selectedDateKey === todayKey
                  ? 'border-slate-300 bg-slate-100 text-slate-900 dark:border-white/20 dark:bg-white/15 dark:text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-[#141820] dark:text-slate-300'
              }`}
            >
              Hoy
            </button>

            {roleView === 'admin' && (
              <select
                aria-label="Filtrar equipo de barberos"
                value={staffFilter}
                onChange={(e) => setStaffFilter(e.target.value)}
                className="min-w-0 max-w-44 truncate rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-800 sm:max-w-60 dark:border-white/15 dark:bg-[#141820] dark:text-white"
              >
                <option value="all">{hq.shopName} · Todo</option>
                {hq.staff.map((st) => (
                  <option key={st.id} value={st.id}>
                    Solo {st.shortName} ({st.chair})
                  </option>
                ))}
              </select>
            )}

            <span className="hidden truncate text-[11px] font-bold text-slate-400 lg:inline">
              {hq.shopZone}
            </span>
          </div>

          {/* Center Desktop Navigation Tabs */}
          {roleView !== 'client' ? (
            <nav
              aria-label="Secciones de BarberHQ"
              className="hidden items-center gap-1 rounded-2xl border border-slate-200 bg-slate-100/80 p-1 lg:flex dark:border-white/10 dark:bg-[#141820]"
            >
              {(
                (roleView === 'admin'
                  ? [
                      { id: 'agenda', label: 'Agenda', icon: Calendar },
                      { id: 'clientes', label: 'Clientes', icon: Users },
                      { id: 'avisos', label: 'Avisos', icon: Bell, badge: unreadNotifications },
                      { id: 'caja', label: 'Caja POS', icon: ShoppingCart },
                      { id: 'reservar', label: 'Link Clientes', icon: Smartphone },
                    ]
                  : [
                      { id: 'agenda', label: 'Mi Agenda', icon: Calendar },
                      { id: 'clientes', label: 'Mis Clientes', icon: Users },
                      { id: 'avisos', label: 'Mis Avisos', icon: Bell, badge: unreadNotifications },
                      { id: 'caja', label: 'Mis Comisiones', icon: ShoppingCart },
                    ]) as Array<{
                  id: BarberHqTab;
                  label: string;
                  icon: typeof Calendar;
                  badge?: number;
                }>
              ).map((tab) => {
                const IconComp = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      active
                        ? 'bg-[#4F7CF7] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    <IconComp className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                    {tab.badge && tab.badge > 0 ? (
                      <span className="rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] font-black text-white">
                        {tab.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          ) : (
            <span className="hidden rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-[#3B68E8] lg:inline-flex dark:bg-[#4F7CF7]/15 dark:text-blue-300">
              👤 Modo Cliente · Reserva Directa
            </span>
          )}

          {/* Right: Quick + Action, Theme Toggle, Menu */}
          <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => (activeTab === 'clientes' ? openNewClient() : openNewAppointment())}
              aria-label={activeTab === 'clientes' ? 'Nuevo cliente' : 'Nueva cita'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#4F7CF7] text-white shadow-md shadow-[#4F7CF7]/25 transition-transform hover:scale-105 hover:bg-[#3B68E8]"
            >
              <Plus className="h-4 w-4" />
            </button>

            <ThemeToggle compact />

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Opciones de BarberHQ"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/15 dark:bg-[#141820] dark:text-slate-300"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute top-11 right-0 z-50 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 text-xs shadow-xl dark:border-white/15 dark:bg-[#141820]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleSimulateIncomingRequest();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#4F7CF7]" />
                  <span>Simular notificación push</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openAppSystemModal('pwa');
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <Smartphone className="h-3.5 w-3.5 text-sky-600" />
                  <span>Instalar como App móvil</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
                  <span>Reiniciar datos demo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate('/');
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Volver a Demos Para Ti</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3-Role Switcher Bar (Admin / Barbero / Cliente) */}
        <div className="border-t border-slate-100 bg-slate-50/80 px-3 py-1.5 sm:px-5 dark:border-white/5 dark:bg-[#0E1219]">
          <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'admin', label: 'Administrador', icon: Crown },
                  { id: 'barber', label: 'Barbero', icon: Scissors },
                  { id: 'client', label: 'Cliente', icon: User },
                ] as const
              ).map((role) => {
                const RoleIcon = role.icon;
                const active = roleView === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleSwitchRole(role.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-black transition-all ${
                      active
                        ? 'bg-slate-900 text-white shadow-xs dark:bg-[#4F7CF7] dark:text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-[#141820] dark:text-slate-300'
                    }`}
                  >
                    <RoleIcon className="h-3 w-3" />
                    <span>{role.label}</span>
                  </button>
                );
              })}
            </div>

            {roleView === 'barber' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase">
                  Cuenta activa:
                </span>
                {hq.staff.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setLoggedBarberId(st.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-all ${
                      loggedBarberId === st.id
                        ? 'bg-[#4F7CF7] text-white'
                        : 'border border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-[#141820] dark:text-slate-300'
                    }`}
                  >
                    <span
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] font-black text-white ${st.avatarBg}`}
                    >
                      {st.initials}
                    </span>
                    <span>{st.shortName}</span>
                  </button>
                ))}
              </div>
            )}

            {roleView === 'admin' && (
              <p className="hidden text-[11px] font-semibold text-slate-500 sm:block dark:text-slate-400">
                Vista Dueño · Control de sillas en vivo, comisiones por servicio y Caja POS
              </p>
            )}
            {roleView === 'client' && (
              <p className="hidden text-[11px] font-semibold text-slate-500 sm:block dark:text-slate-400">
                Portal Público · Reserva en tiempo real conectada a la agenda del barbero
              </p>
            )}
          </div>
        </div>
      </header>

      {/* MAIN APP VIEWPORT */}
      <main className="mx-auto max-w-screen-2xl px-2 pt-3 pb-24 sm:px-5 sm:pt-5 lg:pb-10">
        {roleView === 'client' ? (
          <ClientBookingPortal
            shopName={hq.shopName}
            shopLocation={hq.shopZone}
            dateKey={todayKey}
            staff={hq.staff}
            services={hq.services}
            dayAppointments={allDayAppointments}
            daySales={allTodaySales}
            selectedServiceId={bookServiceId}
            onSelectServiceId={setBookServiceId}
            selectedStaffId={bookStaffId}
            onSelectStaffId={setBookStaffId}
            selectedHourMin={bookHourMin}
            onSelectHourMin={setBookHourMin}
            clientName={bookClientName}
            onClientNameChange={setBookClientName}
            clientCedula={bookClientCedula}
            onClientCedulaChange={setBookClientCedula}
            clientBirthDate={bookClientBirthDate}
            onClientBirthDateChange={setBookClientBirthDate}
            clientPhone={bookClientPhone}
            onClientPhoneChange={setBookClientPhone}
            clientEmail={bookClientEmail}
            onClientEmailChange={setBookClientEmail}
            successSummary={bookSuccessSummary}
            onClearSuccess={() => setBookSuccessSummary(null)}
            onSubmit={handleSubmitClientOnlineBooking}
          />
        ) : (
          <>
            {/* ================= TAB 1: AGENDA / CALENDAR (SCREENSHOT 1) ================= */}
            {activeTab === 'agenda' && (
              <section className="space-y-3">
                {roleView === 'admin' ? (
                  <TeamLiveMetricsStrip
                    staff={hq.staff}
                    dayAppointments={allDayAppointments}
                    daySales={allTodaySales}
                    staffFilter={staffFilter}
                    onSelectStaff={setStaffFilter}
                  />
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 dark:border-[#4F7CF7]/30 dark:bg-[#4F7CF7]/10">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-black text-white ${loggedBarber.avatarBg}`}
                      >
                        {loggedBarber.initials}
                      </span>
                      <div>
                        <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                          Hola, {loggedBarber.name} · {loggedBarber.chair}
                        </p>
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          {loggedBarberMetrics.status === 'en_silla'
                            ? `🔴 En silla ahora con ${loggedBarberMetrics.activeClientName ?? 'cliente'}`
                            : '🟢 Silla disponible para recibir walk-in o reserva'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-white px-3 py-1 font-mono font-black text-slate-800 shadow-xs dark:bg-[#141820] dark:text-white">
                        {loggedBarberMetrics.cutsCount} turnos hoy
                      </span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 font-mono font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                        Tu comisión: +${loggedBarberMetrics.commissionUsd} USD
                      </span>
                    </div>
                  </div>
                )}
            {/* Compact Day Navigation & Staff Quick Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xs dark:border-white/10 dark:bg-[#141820]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Día anterior"
                  onClick={() => setSelectedDateKey((d) => shiftDateKey(d, -1))}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-display text-xs font-black text-slate-800 dark:border-white/15 dark:bg-white/5 dark:text-white">
                  {formatDateHeaderEs(selectedDateKey)}
                </span>
                <button
                  type="button"
                  aria-label="Día siguiente"
                  onClick={() => setSelectedDateKey((d) => shiftDateKey(d, 1))}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-blue-50 px-2.5 py-1 font-extrabold text-[#3B68E8] dark:bg-[#4F7CF7]/15 dark:text-blue-300">
                  {dayAppointments.length} citas hoy
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  Cobrado: ${totalDayUsd}
                </span>
              </div>
            </div>

            {/* Multi-Barber Schedule Grid */}
            <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#141820]">
              <div className={visibleStaff.length > 1 ? 'min-w-[490px] sm:min-w-0' : 'w-full'}>
                {/* Staff Header Row */}
                <div
                  className="grid border-b border-slate-200 bg-slate-50/90 dark:border-white/10 dark:bg-[#0E1219]"
                  style={{
                    gridTemplateColumns: `54px repeat(${visibleStaff.length}, minmax(0, 1fr))`,
                  }}
                >
                  <div className="flex items-center justify-center border-r border-slate-200 py-2.5 text-[10px] font-extrabold text-slate-400 dark:border-white/10">
                    HORA
                  </div>
                  {visibleStaff.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        setStaffFilter((prev) => (prev === st.id ? 'all' : st.id))
                      }
                      title="Toca para enfocar solo este barbero o ver todos"
                      className="flex cursor-pointer items-center justify-center gap-2 border-r border-slate-200/80 px-2 py-2.5 transition-colors last:border-r-0 hover:bg-white dark:border-white/10 dark:hover:bg-white/5"
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white ${st.avatarBg}`}
                      >
                        {st.initials}
                      </span>
                      <div className="min-w-0 text-left">
                        <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                          {st.shortName}
                        </p>
                        <p className="truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {st.chair}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Timeline Body */}
                <div
                  className="relative grid"
                  style={{
                    gridTemplateColumns: `54px repeat(${visibleStaff.length}, minmax(0, 1fr))`,
                  }}
                >
                  {/* Left Time Axis */}
                  <div className="border-r border-slate-200 bg-slate-50/50 dark:border-white/10 dark:bg-[#0E1219]/60">
                    {GRID_HOURS.map((hour) => (
                      <div
                        key={hour}
                        style={{ height: `${HOUR_HEIGHT_PX}px` }}
                        className="relative border-b border-slate-100 pr-1.5 text-right dark:border-white/5"
                      >
                        <span className="block pt-1 font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          {String(hour).padStart(2, '0')}:00
                        </span>
                        <span className="mt-2.5 block font-mono text-[9px] text-slate-300 dark:text-slate-600">
                          :30
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Barber Columns */}
                  {visibleStaff.map((st) => {
                    const colAppointments = dayAppointments.filter((a) => a.staffId === st.id);
                    return (
                      <div
                        key={st.id}
                        className="relative border-r border-slate-100 last:border-r-0 dark:border-white/5"
                        style={{ height: `${GRID_HOURS.length * HOUR_HEIGHT_PX}px` }}
                      >
                        {/* Clickable Empty Hourly Cells */}
                        {GRID_HOURS.map((hour) => (
                          <button
                            key={hour}
                            type="button"
                            onClick={() => openNewAppointment(st.id, hour * 60)}
                            aria-label={`Agendar con ${st.shortName} a las ${hour}:00`}
                            style={{ height: `${HOUR_HEIGHT_PX}px` }}
                            className="block w-full cursor-pointer border-b border-slate-100 text-left transition-colors hover:bg-blue-50/40 dark:border-white/5 dark:hover:bg-white/5"
                          />
                        ))}

                        {/* Appointment Blocks */}
                        {colAppointments.map((apt) => {
                          const offsetMin = apt.startMinutes - START_HOUR * 60;
                          const topPx = Math.max(0, (offsetMin / 60) * HOUR_HEIGHT_PX);
                          const heightPx = Math.max(38, (apt.durationMin / 60) * HOUR_HEIGHT_PX - 2);
                          const palette = COLOR_META[apt.color];

                          return (
                            <button
                              key={apt.id}
                              type="button"
                              onClick={() => setEditingApt({ appointment: apt, isNew: false })}
                              style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                              className={`absolute right-1 left-1 flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border px-2 py-1 text-left transition-transform hover:scale-[1.01] ${palette.blockCls}`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="truncate text-[11px] leading-tight font-black">
                                    {apt.clientName}
                                  </span>
                                  {apt.paid && (
                                    <span className="shrink-0 rounded bg-black/20 px-1 text-[9px] font-black">
                                      PAGADO
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-[10px] font-bold opacity-95">
                                  {minutesToTimeLabel(apt.startMinutes)} ({apt.durationMin}m) · $
                                  {apt.priceUsd}
                                </p>
                              </div>
                              {heightPx >= 52 && (
                                <p className="truncate text-[10px] font-semibold opacity-90">
                                  {apt.serviceName}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Noona Floating Bell Shortcut on Bottom Left */}
            <button
              type="button"
              onClick={() => setActiveTab('avisos')}
              aria-label="Abrir notificaciones"
              className="fixed bottom-20 left-4 z-40 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xl transition-transform hover:scale-105 lg:bottom-6 dark:border-white/15 dark:bg-[#141820] dark:text-white"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </section>
        )}

        {/* ================= TAB 2: CLIENTES CRM (SCREENSHOTS 6 & 8) ================= */}
        {activeTab === 'clientes' && (
          <section className="mx-auto max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-white/10 dark:bg-[#141820]">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  aria-label="Buscar cliente por nombre, cédula, teléfono o correo"
                  value={clientQuery}
                  onChange={(e) => setClientQuery(e.target.value)}
                  placeholder="Buscar por nombre, cédula, WhatsApp o correo..."
                  className="prospector-input w-full rounded-full py-2 pr-3 pl-9 text-xs font-bold"
                />
              </div>

              <button
                type="button"
                onClick={openNewClient}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#4F7CF7] px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-[#3B68E8]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Nuevo cliente</span>
              </button>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#141820]">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:border-white/10 dark:bg-[#0E1219] dark:text-slate-400">
                <span>Nombre ({filteredClients.length})</span>
                <span>Teléfono / Chat</span>
              </div>

              {filteredClients.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No se encontraron clientes con ese criterio.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-white/5">
                  {filteredClients.map((cl) => {
                    const birthdaySoon = isBirthdayInCurrentMonth(cl.birthDate, todayKey);
                    return (
                      <li
                        key={cl.id}
                        className="flex items-center justify-between gap-2 px-4 py-3 transition-colors hover:bg-slate-50/80 dark:hover:bg-white/5"
                      >
                        <button
                          type="button"
                          onClick={() => setEditingClient({ client: cl, isNew: false })}
                          className="min-w-0 flex-1 cursor-pointer text-left"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                              {cl.name}
                            </p>
                            {birthdaySoon && (
                              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                                🎂 Cumple este mes
                              </span>
                            )}
                          </div>
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {cl.cedula ? `${cl.cedula} · ` : ''}
                            {cl.pastVisits.length} visitas ·{' '}
                            {hq.staff.find((s) => s.id === cl.preferredStaffId)?.shortName ??
                              'Sin preferencia'}
                            {cl.email ? ` · ${cl.email}` : ''}
                          </p>
                        </button>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {cl.phone}
                          </span>
                          <button
                            type="button"
                            aria-label={`Enviar mensaje a ${cl.name}`}
                            onClick={() =>
                              setMessageTarget({ name: cl.name, phone: cl.phone, email: cl.email })
                            }
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-blue-50 text-[#4F7CF7] transition-colors hover:bg-[#4F7CF7] hover:text-white dark:bg-[#4F7CF7]/15 dark:text-blue-300"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* ================= TAB 3: AVISOS / NOTIFICACIONES (SCREENSHOT 3 & 5) ================= */}
        {activeTab === 'avisos' && (
          <section className="mx-auto max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
              <div>
                <h1 className="font-display text-lg font-black text-slate-900 dark:text-white">
                  Notificaciones · ({filteredNotifications.length})
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Solicitudes online y cambios de hora listos para agendar en 1 toque
                </p>
              </div>

              <button
                type="button"
                onClick={handleSimulateIncomingRequest}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#4F7CF7] px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-[#3B68E8]"
              >
                <Bell className="h-3.5 w-3.5" />
                <span>⚡ Simular reserva</span>
              </button>
            </div>

            {filteredNotifications.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500 dark:border-white/15 dark:bg-[#141820]">
                No tienes notificaciones pendientes. Prueba tocando{' '}
                <strong>Simular reserva</strong> o el rol <strong>Cliente</strong>.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:divide-white/5 dark:border-white/10 dark:bg-[#141820]">
                {filteredNotifications.map((ntf) => {
                  const barberName =
                    hq.staff.find((s) => s.id === ntf.staffId)?.shortName ?? 'Equipo';
                  return (
                    <article
                      key={ntf.id}
                      className={`p-4 transition-colors ${
                        ntf.unread ? 'bg-blue-50/35 dark:bg-[#4F7CF7]/5' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex flex-col items-center gap-0.5 pt-0.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#4F7CF7] dark:bg-[#4F7CF7]/15 dark:text-blue-300">
                              {ntf.kind === 'solicitud' ? (
                                <CalendarPlus className="h-4 w-4" />
                              ) : (
                                <Move className="h-4 w-4" />
                              )}
                            </span>
                            <span className="text-[10px] font-extrabold text-[#4F7CF7] capitalize">
                              {ntf.kind === 'solicitud' ? 'Solicitud' : 'Movida'}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                              {ntf.clientName}
                            </p>
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              @{ntf.chair} · {barberName}
                            </p>
                            <p className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                              {ntf.serviceName} (${ntf.priceUsd})
                            </p>
                            {(ntf.clientCedula || ntf.clientEmail) && (
                              <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {[ntf.clientCedula, ntf.clientEmail].filter(Boolean).join(' · ')}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="shrink-0 text-right text-xs">
                          <p className="font-mono font-bold text-slate-700 dark:text-slate-200">
                            {ntf.dateKey}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">
                            {minutesToTimeLabel(ntf.startMinutes)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setMessageTarget({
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
                          onClick={() => handleHideNotification(ntf.id)}
                          className="cursor-pointer px-2.5 py-1.5 text-[11px] font-bold text-slate-500 underline hover:text-rose-600 dark:text-slate-400"
                        >
                          Ocultar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAcceptNotification(ntf)}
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
          </section>
        )}

        {/* ================= TAB 4: CAJA POS + COMISIONES (SCREENSHOT 7) ================= */}
        {activeTab === 'caja' && (
          <section className="mx-auto max-w-4xl space-y-4">
            {/* KPI Summary + Tasa BCV + Split Barbería vs Barbero */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                <p className="text-[11px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
                  {roleView === 'barber' ? 'Tu Producción' : 'Facturado'} ({formatDateHeaderEs(selectedDateKey)})
                </p>
                <p className="mt-1 font-display text-2xl font-black text-[#4F7CF7]">
                  ${totalDayUsd.toFixed(2)} USD
                </p>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {totalDayBs.toLocaleString('es-VE')} Bs BCV
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs dark:border-emerald-500/25 dark:bg-emerald-500/10">
                <p className="text-[11px] font-extrabold text-emerald-700 uppercase dark:text-emerald-300">
                  {roleView === 'barber' ? 'Tu Comisión Ganada' : 'Comisiones Barberos'}
                </p>
                <p className="mt-1 font-display text-2xl font-black text-emerald-700 dark:text-emerald-300">
                  +${totalCommissionDayUsd.toFixed(2)} USD
                </p>
                <p className="text-xs font-bold text-emerald-800/80 dark:text-emerald-200/80">
                  Neto barbería: ${totalShopNetDayUsd.toFixed(2)} USD
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                <label
                  htmlFor="hq-bcv-rate"
                  className="block text-[11px] font-extrabold text-slate-500 uppercase dark:text-slate-400"
                >
                  Tasa BCV (Bs / $)
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-emerald-600" />
                  <input
                    id="hq-bcv-rate"
                    type="number"
                    min={1}
                    step={0.5}
                    value={effectiveBcvRate}
                    disabled={roleView !== 'admin'}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      setManualBcvEdit(true);
                      updateHq((prev) => ({ ...prev, bcvRate: val }));
                    }}
                    className="prospector-input w-28 rounded-xl px-3 py-1.5 font-mono text-sm font-black"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Se calcula automático en cada recibo
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                <div>
                  <p className="text-[11px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
                    Cobro Rápido
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    Servicios + pomadas / aceites
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPosTargetApt(null)}
                  className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#4F7CF7] px-4 py-2.5 font-display text-xs font-black text-white shadow-md hover:bg-[#3B68E8]"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>+ Nueva venta POS</span>
                </button>
              </div>
            </div>

            {/* Commissions per Barber */}
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
              <h2 className="font-display text-sm font-black text-slate-900 dark:text-white">
                {roleView === 'barber'
                  ? `Cortes y Comisiones de ${loggedBarber.shortName}`
                  : 'Cortes y Comisiones del Equipo (por servicio)'}
              </h2>
              <div
                className={`mt-3 grid grid-cols-1 gap-2.5 ${
                  visibleStaff.length > 1 ? 'sm:grid-cols-3' : ''
                }`}
              >
                {visibleStaff.map((st) => {
                  const metrics = getBarberLiveMetrics(st, allDayAppointments, allTodaySales);
                  return (
                    <div
                      key={st.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#0E1219]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-black text-white ${st.avatarBg}`}
                        >
                          {st.initials}
                        </span>
                        <div>
                          <p className="text-xs font-black text-slate-900 dark:text-white">
                            {st.shortName} · {metrics.cutsCount} cortes
                          </p>
                          <p className="text-[10px] text-slate-500">
                            Facturado: ${metrics.salesUsd.toFixed(2)}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-mono text-xs font-black text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                        +${metrics.commissionUsd.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {roleView === 'admin' && (
              <CommissionMatrixPanel
                staff={hq.staff}
                services={hq.services}
                onUpdateCommission={handleUpdateCommission}
              />
            )}

            {/* Two Columns: Pending Checkouts & Completed Receipts */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                <h3 className="font-display text-sm font-black text-slate-900 dark:text-white">
                  Citas por cobrar ({unpaidDayAppointments.length})
                </h3>
                <div className="mt-3 space-y-2">
                  {unpaidDayAppointments.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-white/10">
                      ¡Todas las citas de este día ya están cobradas!
                    </p>
                  ) : (
                    unpaidDayAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0E1219]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                            {apt.clientName}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {minutesToTimeLabel(apt.startMinutes)} · {apt.serviceName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPosTargetApt(apt)}
                          className="shrink-0 cursor-pointer rounded-full bg-[#4F7CF7] px-3 py-1.5 text-[11px] font-black text-white hover:bg-[#3B68E8]"
                        >
                          Cobrar ${apt.priceUsd}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                <h3 className="font-display text-sm font-black text-slate-900 dark:text-white">
                  Recibos emitidos ({todaySales.length})
                </h3>
                <div className="mt-3 space-y-2">
                  {todaySales.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-white/10">
                      Sin ventas registradas en esta fecha.
                    </p>
                  ) : (
                    todaySales.map((sale) => (
                      <div
                        key={sale.id}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2.5 dark:border-emerald-500/25 dark:bg-emerald-500/10"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                            {sale.clientName} · {sale.staffName}
                          </p>
                          <p className="truncate text-[11px] text-slate-600 dark:text-slate-300">
                            {PAYMENT_METHOD_LABELS[sale.paymentMethod]} ·{' '}
                            {sale.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-xs font-black text-emerald-700 dark:text-emerald-300">
                            ${sale.totalUsd}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500">
                            {sale.totalBs.toLocaleString('es-VE')} Bs
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= TAB 5: CLIENT ONLINE BOOKING LINK SIMULATOR ================= */}
        {activeTab === 'reservar' && (
          <ClientBookingPortal
            shopName={hq.shopName}
            shopLocation={hq.shopZone}
            dateKey={todayKey}
            staff={hq.staff}
            services={hq.services}
            dayAppointments={allDayAppointments}
            daySales={allTodaySales}
            selectedServiceId={bookServiceId}
            onSelectServiceId={setBookServiceId}
            selectedStaffId={bookStaffId}
            onSelectStaffId={setBookStaffId}
            selectedHourMin={bookHourMin}
            onSelectHourMin={setBookHourMin}
            clientName={bookClientName}
            onClientNameChange={setBookClientName}
            clientCedula={bookClientCedula}
            onClientCedulaChange={setBookClientCedula}
            clientBirthDate={bookClientBirthDate}
            onClientBirthDateChange={setBookClientBirthDate}
            clientPhone={bookClientPhone}
            onClientPhoneChange={setBookClientPhone}
            clientEmail={bookClientEmail}
            onClientEmailChange={setBookClientEmail}
            successSummary={bookSuccessSummary}
            onClearSuccess={() => setBookSuccessSummary(null)}
            onSubmit={handleSubmitClientOnlineBooking}
          />
        )}
          </>
        )}
      </main>

      {/* Native Mobile Bottom Tab Bar */}
      {roleView !== 'client' && (
        <nav
          aria-label="Navegación móvil BarberHQ"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/90 bg-white/95 backdrop-blur-lg pb-safe-nav lg:hidden dark:border-white/10 dark:bg-[#0B0D11]/95"
        >
          <div className={`grid gap-1 px-1.5 pt-1.5 ${roleView === 'admin' ? 'grid-cols-5' : 'grid-cols-4'}`}>
            {(
              (roleView === 'admin'
                ? [
                    { id: 'agenda', label: 'Agenda', icon: Calendar },
                    { id: 'clientes', label: 'Clientes', icon: Users },
                    { id: 'avisos', label: 'Avisos', icon: Bell, badge: unreadNotifications },
                    { id: 'caja', label: 'Caja', icon: ShoppingCart },
                    { id: 'reservar', label: 'Reservar', icon: Smartphone },
                  ]
                : [
                    { id: 'agenda', label: 'Agenda', icon: Calendar },
                    { id: 'clientes', label: 'Clientes', icon: Users },
                    { id: 'avisos', label: 'Avisos', icon: Bell, badge: unreadNotifications },
                    { id: 'caja', label: 'Comisión', icon: ShoppingCart },
                  ]) as Array<{
                id: BarberHqTab;
                label: string;
                icon: typeof Calendar;
                badge?: number;
              }>
            ).map((tab) => {
              const IconComp = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-extrabold transition-colors ${
                    active
                      ? 'bg-blue-50 text-[#4F7CF7] dark:bg-[#4F7CF7]/15 dark:text-blue-300'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <span className="relative inline-flex">
                    <IconComp className="h-4 w-4" />
                    {tab.badge && tab.badge > 0 ? (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
                        {tab.badge}
                      </span>
                    ) : null}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Modals */}
      {editingApt && (
        <AppointmentDetailModal
          appointment={editingApt.appointment}
          isNew={editingApt.isNew}
          staff={hq.staff}
          services={hq.services}
          clients={hq.clients}
          onClose={() => setEditingApt(null)}
          onSave={handleSaveAppointment}
          onDelete={handleDeleteAppointment}
          onDuplicate={handleDuplicateAppointment}
          onOpenMessage={(name, phone, email) => setMessageTarget({ name, phone, email })}
          onOpenCheckout={(apt) => {
            setEditingApt(null);
            setPosTargetApt(apt);
          }}
        />
      )}

      {editingClient && (
        <ClientDetailModal
          client={editingClient.client}
          isNew={editingClient.isNew}
          staff={hq.staff}
          onClose={() => setEditingClient(null)}
          onSave={handleSaveClient}
          onDelete={handleDeleteClient}
          onBookForClient={(cl) => {
            setEditingClient(null);
            const chosenStaff =
              hq.staff.find((s) => s.id === cl.preferredStaffId) ?? hq.staff[0];
            const srv = hq.services[0];
            setEditingApt({
              isNew: true,
              appointment: {
                id: `apt-${Date.now()}`,
                dateKey: selectedDateKey,
                staffId: chosenStaff.id,
                chair: chosenStaff.chair,
                clientId: cl.id,
                clientName: cl.name,
                clientPhone: cl.phone,
                clientCedula: cl.cedula,
                clientEmail: cl.email,
                serviceId: srv.id,
                serviceName: srv.name,
                startMinutes: 11 * 60,
                durationMin: srv.durationMin,
                priceUsd: srv.priceUsd,
                color: srv.defaultColor,
                status: 'confirmada',
                type: 'Normal',
                notes: cl.notes,
                paid: false,
              },
            });
          }}
          onMessageClient={(cl) =>
            setMessageTarget({ name: cl.name, phone: cl.phone, email: cl.email })
          }
        />
      )}

      {messageTarget && (
        <SendMessageModal
          shopName={hq.shopName}
          clientName={messageTarget.name}
          clientPhone={messageTarget.phone}
          clientEmail={messageTarget.email}
          onClose={() => setMessageTarget(null)}
        />
      )}

      {posTargetApt !== undefined && (
        <PosCheckoutModal
          shopName={hq.shopName}
          bcvRate={effectiveBcvRate}
          staff={hq.staff}
          services={hq.services}
          products={hq.products}
          dateKey={selectedDateKey}
          initialAppointment={posTargetApt}
          onClose={() => setPosTargetApt(undefined)}
          onCompleteSale={handleCompleteSale}
        />
      )}
    </div>
  );
}
