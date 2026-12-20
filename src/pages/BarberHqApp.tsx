import { Suspense, lazy, type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Crown,
  DollarSign,
  FileText,
  Gift,
  MessageSquare,
  MoreHorizontal,
  Package,
  Plus,
  Printer,
  Receipt,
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
  BarberMonthlyView,
  BarberWeeklyView,
} from '../components/barber-hq/BarberAgendaViews';
import { BarberChairStockPanel } from '../components/barber-hq/BarberChairStockPanel';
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
import { printBarberDocument } from '../components/barber-hq/BarberPrintDocument';
import { useBcvRate } from '../hooks/useBcvRate';
import {
  COLOR_META,
  PAYMENT_METHOD_LABELS,
  buildEmailUrl,
  buildSmsUrl,
  buildWhatsAppUrl,
  computeBranchMetrics,
  formatDateHeaderEs,
  formatDateKey,
  getAppointmentQueueInfo,
  getBarberLiveMetrics,
  getBarberQueueSummary,
  isBirthdayInCurrentMonth,
  loadBarberOfficeState,
  minutesToTimeLabel,
  resetBarberOfficeState,
  saveBarberOfficeState,
  shiftDateKey,
  type BarberAppointment,
  type BarberBranch,
  type BarberClient,
  type BarberHqOverrides,
  type BarberNotification,
  type BarberOfficeState,
  type BarberProduct,
  type PaymentMethod,
  type PosSale,
} from '../data/barberHqStore';
import { openAppSystemModal } from '../utils/pwaManager';

const BarberAnalyticsPanel = lazy(() =>
  import('../components/barber-hq/BarberAnalyticsPanel').then((m) => ({
    default: m.BarberAnalyticsPanel,
  }))
);
const BarberInventoryPanel = lazy(() =>
  import('../components/barber-hq/BarberInventoryPanel').then((m) => ({
    default: m.BarberInventoryPanel,
  }))
);
const BarberBranchesPanel = lazy(() =>
  import('../components/barber-hq/BarberBranchesPanel').then((m) => ({
    default: m.BarberBranchesPanel,
  }))
);
const BarberRemindersPanel = lazy(() =>
  import('../components/barber-hq/BarberRemindersPanel').then((m) => ({
    default: m.BarberRemindersPanel,
  }))
);
const BarberSupabasePanel = lazy(() =>
  import('../components/barber-hq/BarberSupabasePanel').then((m) => ({
    default: m.BarberSupabasePanel,
  }))
);

type BarberHqTab =
  | 'agenda'
  | 'metricas'
  | 'clientes'
  | 'inventario'
  | 'avisos'
  | 'caja'
  | 'sucursales'
  | 'reservar';

type BarberRoleView = 'admin' | 'caja' | 'barber' | 'client';
type AgendaRangeMode = 'dia' | 'semana' | 'mes';

interface BarberHqAppProps {
  search: string;
  onNavigate: (path: string) => void;
}

const START_HOUR = 8;
const END_HOUR = 20;
const HOUR_HEIGHT_PX = 64;
const GRID_HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
const PAYMENT_SUMMARY_ORDER: PaymentMethod[] = [
  'pago_movil',
  'efectivo_usd',
  'zelle_binance',
  'punto',
  'otros',
  'cortesia',
];

function parseQueryConfig(search: string): {
  storageSuffix: string;
  overrides: BarberHqOverrides;
  initialRole: BarberRoleView;
  initialBranchParam?: string;
} {
  const params = new URLSearchParams(search);
  const n = params.get('n')?.trim() || undefined;
  const t = params.get('t')?.trim() || undefined;
  const d = params.get('d')?.trim() || undefined;
  const vista = params.get('vista')?.trim().toLowerCase();
  const sucursal = params.get('sucursal')?.trim() || undefined;

  const initialRole: BarberRoleView =
    vista === 'cliente'
      ? 'client'
      : vista === 'barbero'
        ? 'barber'
        : vista === 'caja'
          ? 'caja'
          : 'admin';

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
    initialRole,
    initialBranchParam: sucursal,
  };
}

function TabFallback() {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-3xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#141820]">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-[#4F7CF7] dark:border-white/15 dark:border-t-[#4F7CF7]" />
    </div>
  );
}

export function BarberHqApp({ search, onNavigate }: BarberHqAppProps) {
  const { storageSuffix, overrides, initialRole, initialBranchParam } = useMemo(
    () => parseQueryConfig(search),
    [search]
  );

  const [todayKey] = useState<string>(() => formatDateKey());
  const [office, setOffice] = useState<BarberOfficeState>(() => {
    const loaded = loadBarberOfficeState(storageSuffix, overrides);
    if (
      initialBranchParam &&
      loaded.branches.some((b) => b.id === initialBranchParam)
    ) {
      return { ...loaded, activeBranchId: initialBranchParam };
    }
    return loaded;
  });

  const { rate: liveBcvRate } = useBcvRate();
  const [manualBcvEdit, setManualBcvEdit] = useState(false);
  const [roleView, setRoleView] = useState<BarberRoleView>(initialRole);
  const [loggedBarberId, setLoggedBarberId] = useState<string>('st-carlos');
  const [activeTab, setActiveTab] = useState<BarberHqTab>('agenda');
  const [agendaMode, setAgendaMode] = useState<AgendaRangeMode>('dia');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [staffFilter, setStaffFilter] = useState<string>('all');
  const [clientQuery, setClientQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [supabaseModalOpen, setSupabaseModalOpen] = useState(false);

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
  const [posModalState, setPosModalState] = useState<{
    appointment: BarberAppointment | null;
    productId?: string;
  } | null>(null);

  const [pushBanner, setPushBanner] = useState<{
    title: string;
    body: string;
  } | null>(null);

  // Client Booking Portal State
  const [bookDateKey, setBookDateKey] = useState<string>(todayKey);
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
    dateKey: string;
    timeLabel: string;
    assignedTurn: number;
    estimatedWaitMin: number;
    waUrl: string;
    smsUrl: string;
    emailUrl: string;
  } | null>(null);

  const activeBranch = useMemo(
    () => office.branches.find((b) => b.id === office.activeBranchId) ?? office.branches[0],
    [office.activeBranchId, office.branches]
  );

  const safeLoggedBarber = useMemo(
    () => activeBranch.staff.find((s) => s.id === loggedBarberId) ?? activeBranch.staff[0],
    [activeBranch.staff, loggedBarberId]
  );

  useEffect(() => {
    document.title = `${activeBranch.name} · BARBER OFFICE PRO`;
  }, [activeBranch.name]);

  const updateOffice = (updater: (prev: BarberOfficeState) => BarberOfficeState) => {
    setOffice((prev) => {
      const next = updater(prev);
      saveBarberOfficeState(storageSuffix, next);
      return next;
    });
  };

  const updateActiveBranch = (updater: (branch: BarberBranch) => BarberBranch) => {
    updateOffice((prev) => ({
      ...prev,
      branches: prev.branches.map((br) =>
        br.id === prev.activeBranchId ? updater(br) : br
      ),
    }));
  };

  const triggerPushBanner = (title: string, body: string) => {
    setPushBanner({ title, body });
    window.setTimeout(() => {
      setPushBanner((curr) => (curr?.title === title && curr?.body === body ? null : curr));
    }, 5500);
  };

  const isBarberRole = roleView === 'barber';
  const canCloseService = roleView === 'admin' || roleView === 'caja';
  const effectiveStaffFilter = isBarberRole ? safeLoggedBarber.id : staffFilter;

  const visibleStaff = useMemo(
    () =>
      effectiveStaffFilter === 'all'
        ? activeBranch.staff
        : activeBranch.staff.filter((s) => s.id === effectiveStaffFilter),
    [activeBranch.staff, effectiveStaffFilter]
  );

  const allDayAppointments = useMemo(
    () =>
      activeBranch.appointments
        .filter((a) => a.dateKey === selectedDateKey)
        .sort((a, b) => a.startMinutes - b.startMinutes),
    [activeBranch.appointments, selectedDateKey]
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
      isBarberRole
        ? activeBranch.notifications.filter((n) => n.staffId === safeLoggedBarber.id)
        : activeBranch.notifications,
    [activeBranch.notifications, isBarberRole, safeLoggedBarber.id]
  );

  const unreadNotifications = useMemo(
    () => filteredNotifications.filter((n) => n.unread).length,
    [filteredNotifications]
  );

  const filteredClients = useMemo(() => {
    const q = clientQuery.trim().toLowerCase();
    return activeBranch.clients.filter((cl) => {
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
  }, [activeBranch.clients, clientQuery, effectiveStaffFilter]);

  const allTodaySales = useMemo(
    () => activeBranch.sales.filter((s) => s.dateKey === selectedDateKey),
    [activeBranch.sales, selectedDateKey]
  );

  const todaySales = useMemo(
    () =>
      isBarberRole
        ? allTodaySales.filter((s) => s.staffId === safeLoggedBarber.id)
        : allTodaySales,
    [allTodaySales, isBarberRole, safeLoggedBarber.id]
  );

  const effectiveBcvRate = manualBcvEdit ? office.bcvRate : liveBcvRate;

  const dailyBranchMetrics = useMemo(
    () => computeBranchMetrics(activeBranch, 'diario', selectedDateKey),
    [activeBranch, selectedDateKey]
  );

  const loggedBarberMetrics = useMemo(
    () => getBarberLiveMetrics(safeLoggedBarber, allDayAppointments, allTodaySales),
    [allDayAppointments, allTodaySales, safeLoggedBarber]
  );

  const unpaidDayAppointments = useMemo(
    () => dayAppointments.filter((a) => !a.paid && a.type !== 'Bloqueo'),
    [dayAppointments]
  );

  const handleSwitchRole = (nextRole: BarberRoleView) => {
    setRoleView(nextRole);
    if (
      nextRole === 'barber' &&
      (activeTab === 'caja' ||
        activeTab === 'inventario' ||
        activeTab === 'sucursales' ||
        activeTab === 'reservar')
    ) {
      setActiveTab('agenda');
    } else if (nextRole === 'caja' && activeTab === 'sucursales') {
      setActiveTab('agenda');
    } else if (nextRole === 'admin' && activeTab === 'reservar') {
      setActiveTab('agenda');
    }
  };

  const handleSelectBranch = (branchId: string) => {
    const targetBranch = office.branches.find((b) => b.id === branchId);
    if (!targetBranch) return;
    updateOffice((prev) => ({ ...prev, activeBranchId: branchId }));
    setStaffFilter('all');
    if (targetBranch.staff[0]) {
      setLoggedBarberId(targetBranch.staff[0].id);
      setBookStaffId(targetBranch.staff[0].id);
    }
  };

  const handleCreateBranch = (newBranch: BarberBranch) => {
    updateOffice((prev) => ({
      ...prev,
      activeBranchId: newBranch.id,
      branches: [...prev.branches, newBranch],
    }));
    setStaffFilter('all');
    if (newBranch.staff[0]) {
      setLoggedBarberId(newBranch.staff[0].id);
      setBookStaffId(newBranch.staff[0].id);
    }
    triggerPushBanner('Sucursal creada', `${newBranch.name} lista para operar.`);
  };

  const handleUpdateCommission = (staffId: string, key: string, pct: number) => {
    updateActiveBranch((br) => ({
      ...br,
      staff: br.staff.map((s) =>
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

  const openNewAppointment = (
    presetStaffId?: string,
    presetMinutes?: number,
    presetDateKey?: string
  ) => {
    const chosenStaff =
      (isBarberRole ? safeLoggedBarber : undefined) ??
      activeBranch.staff.find((s) => s.id === presetStaffId) ??
      visibleStaff[0] ??
      activeBranch.staff[0];
    const defaultService = activeBranch.services[0];
    setEditingApt({
      isNew: true,
      appointment: {
        id: `apt-${Date.now()}`,
        dateKey: presetDateKey ?? selectedDateKey,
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
    const st = isBarberRole ? safeLoggedBarber : visibleStaff[0] ?? activeBranch.staff[0];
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
    const safeApt: BarberAppointment = {
      ...updated,
      staffId: isBarberRole ? safeLoggedBarber.id : updated.staffId,
      status: !canCloseService && updated.status === 'completada' ? 'en_silla' : updated.status,
    };

    updateActiveBranch((br) => {
      const exists = br.appointments.some((a) => a.id === safeApt.id);
      const appointments = exists
        ? br.appointments.map((a) => (a.id === safeApt.id ? safeApt : a))
        : [...br.appointments, safeApt];

      let clients = br.clients;
      if (
        !safeApt.clientId &&
        safeApt.clientName.trim() &&
        safeApt.clientName !== 'Cliente Walk-in' &&
        !br.clients.some((c) => c.name.toLowerCase() === safeApt.clientName.trim().toLowerCase())
      ) {
        clients = [
          {
            id: `cl-${Date.now()}`,
            name: safeApt.clientName.trim(),
            cedula: safeApt.clientCedula?.trim() || '',
            birthDate: '',
            phone: safeApt.clientPhone.trim() || 'Sin teléfono',
            email: safeApt.clientEmail?.trim() || '',
            preferredStaffId: safeApt.staffId,
            notes: safeApt.notes,
            pastVisits: [],
          },
          ...br.clients,
        ];
      }

      return { ...br, appointments, clients };
    });
    setSelectedDateKey(safeApt.dateKey);
    setEditingApt(null);
  };

  const handleDeleteAppointment = (id: string) => {
    updateActiveBranch((br) => ({
      ...br,
      appointments: br.appointments.filter((a) => a.id !== id),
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
      reminderSent: false,
    };
    setEditingApt({ appointment: copy, isNew: true });
  };

  const handleMarkReminderSent = (appointmentId: string) => {
    updateActiveBranch((br) => ({
      ...br,
      appointments: br.appointments.map((a) =>
        a.id === appointmentId
          ? { ...a, reminderSent: true, reminderSentAt: new Date().toISOString() }
          : a
      ),
    }));
  };

  const handleSaveClient = (updated: BarberClient) => {
    updateActiveBranch((br) => {
      const exists = br.clients.some((c) => c.id === updated.id);
      const clients = exists
        ? br.clients.map((c) => (c.id === updated.id ? updated : c))
        : [updated, ...br.clients];
      return { ...br, clients };
    });
    setEditingClient(null);
  };

  const handleDeleteClient = (id: string) => {
    if (isBarberRole) return;
    updateActiveBranch((br) => ({
      ...br,
      clients: br.clients.filter((c) => c.id !== id),
    }));
    setEditingClient(null);
  };

  const handleAddChairConsumption = (params: {
    appointment: BarberAppointment;
    product: BarberProduct;
    qty: number;
    addedByRole: 'barber' | 'caja' | 'admin';
  }) => {
    const staffMember = activeBranch.staff.find((s) => s.id === params.appointment.staffId);
    updateActiveBranch((br) => {
      const existingIdx = (br.pendingConsumptions ?? []).findIndex(
        (c) =>
          c.appointmentId === params.appointment.id &&
          c.productId === params.product.id &&
          c.status === 'pendiente_caja'
      );
      if (existingIdx !== -1) {
        const nextList = [...br.pendingConsumptions];
        nextList[existingIdx] = {
          ...nextList[existingIdx],
          qty: nextList[existingIdx].qty + params.qty,
        };
        return { ...br, pendingConsumptions: nextList };
      }
      return {
        ...br,
        pendingConsumptions: [
          {
            id: `cc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            appointmentId: params.appointment.id,
            staffId: params.appointment.staffId,
            staffName: staffMember?.shortName ?? 'Barbero',
            clientName: params.appointment.clientName,
            productId: params.product.id,
            productName: params.product.name,
            qty: params.qty,
            unitPriceUsd: params.product.priceUsd,
            status: 'pendiente_caja',
            addedByRole: params.addedByRole,
            createdAt: new Date().toISOString(),
          },
          ...(br.pendingConsumptions ?? []),
        ],
      };
    });
    triggerPushBanner(
      'Consumo enviado a Caja',
      `${params.qty}x ${params.product.name} · ${params.appointment.clientName} (${staffMember?.shortName ?? 'Barbero'})`
    );
  };

  const handleVoidChairConsumption = (consumptionId: string) => {
    updateActiveBranch((br) => ({
      ...br,
      pendingConsumptions: (br.pendingConsumptions ?? []).map((c) =>
        c.id === consumptionId ? { ...c, status: 'anulado' as const } : c
      ),
    }));
  };

  const handleUpdateCompanyBrand = (patch: {
    brandName: string;
    rif: string;
    slogan: string;
    phone: string;
    email: string;
    logoUrl: string;
    primaryColor: string;
  }) => {
    updateOffice((prev) => ({
      ...prev,
      ...patch,
    }));
    triggerPushBanner('Marca actualizada', `${patch.brandName}${patch.rif ? ` · ${patch.rif}` : ''}`);
  };

  const handleCompleteSale = (sale: PosSale) => {
    updateActiveBranch((br) => {
      const appointments = sale.appointmentId
        ? br.appointments.map((a) =>
            a.id === sale.appointmentId ? { ...a, paid: true, status: 'completada' as const } : a
          )
        : br.appointments;

      // Deduct sold retail inventory stock automatically
      const soldQuantities = new Map<string, number>();
      for (const item of sale.items) {
        if (item.isProduct && item.productId) {
          soldQuantities.set(
            item.productId,
            (soldQuantities.get(item.productId) ?? 0) + item.qty
          );
        }
      }
      const products = br.products.map((prod) => {
        const deducted = soldQuantities.get(prod.id) ?? 0;
        return deducted > 0 ? { ...prod, stock: Math.max(0, prod.stock - deducted) } : prod;
      });

      const dateLabel = formatDateHeaderEs(sale.dateKey).replace(/^\S+\s/, '');
      const timeLabel = minutesToTimeLabel(new Date().getHours() * 60 + new Date().getMinutes());
      const visitTitle = sale.items.map((i) => i.name).join(' + ');

      const clients = br.clients.map((c) =>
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
                  isCourtesy: sale.paymentMethod === 'cortesia',
                },
                ...c.pastVisits,
              ],
            }
          : c
      );

      return {
        ...br,
        appointments,
        products,
        clients,
        sales: [sale, ...br.sales],
        pendingConsumptions: sale.appointmentId
          ? (br.pendingConsumptions ?? []).map((c) =>
              c.appointmentId === sale.appointmentId && c.status === 'pendiente_caja'
                ? { ...c, status: 'cobrado' as const }
                : c
            )
          : br.pendingConsumptions ?? [],
      };
    });
  };

  const handleSaveProduct = (product: BarberProduct) => {
    updateActiveBranch((br) => {
      const exists = br.products.some((p) => p.id === product.id);
      const products = exists
        ? br.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...br.products];
      return { ...br, products };
    });
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    updateActiveBranch((br) => ({
      ...br,
      products: br.products.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      ),
    }));
  };

  const handleDeleteProduct = (productId: string) => {
    updateActiveBranch((br) => ({
      ...br,
      products: br.products.filter((p) => p.id !== productId),
    }));
  };

  const handleAcceptNotification = (ntf: BarberNotification) => {
    const srv = activeBranch.services.find((s) => s.id === ntf.serviceId) ?? activeBranch.services[0];
    const matchedClient = activeBranch.clients.find(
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

    updateActiveBranch((br) => ({
      ...br,
      appointments: [...br.appointments, newApt],
      notifications: br.notifications.filter((n) => n.id !== ntf.id),
    }));
    setSelectedDateKey(ntf.dateKey);
    setActiveTab('agenda');
  };

  const handleHideNotification = (id: string) => {
    updateActiveBranch((br) => ({
      ...br,
      notifications: br.notifications.filter((n) => n.id !== id),
    }));
  };

  const handleSimulateIncomingRequest = () => {
    const sampleNames = ['Tomás Herrera', 'Kevin Bermúdez', 'Andrés Quintero', 'Miguel Torres'];
    const name = sampleNames[Math.floor(Math.random() * sampleNames.length)];
    const srv = activeBranch.services[Math.floor(Math.random() * 4)] ?? activeBranch.services[0];
    const targetStaff = isBarberRole
      ? safeLoggedBarber
      : activeBranch.staff[Math.floor(Math.random() * activeBranch.staff.length)] ??
        activeBranch.staff[0];
    const slotMin = 14 * 60 + Math.floor(Math.random() * 4) * 30;
    const newNtf: BarberNotification = {
      id: `ntf-${Date.now()}`,
      kind: 'solicitud',
      clientName: name,
      clientPhone: '0412-7748899',
      staffId: targetStaff.id,
      chair: targetStaff.chair,
      serviceId: srv.id,
      serviceName: srv.name,
      dateKey: todayKey,
      startMinutes: slotMin,
      durationMin: srv.durationMin,
      priceUsd: srv.priceUsd,
      createdAtLabel: `${todayKey} · ${minutesToTimeLabel(slotMin)}`,
      unread: true,
    };

    updateActiveBranch((br) => ({
      ...br,
      notifications: [newNtf, ...br.notifications],
    }));
    triggerPushBanner(
      `Nueva solicitud: ${srv.name}`,
      `${name} quiere reservar con ${targetStaff.shortName} a las ${minutesToTimeLabel(slotMin)} hoy`
    );
  };

  const handleSubmitClientOnlineBooking = (e?: FormEvent) => {
    e?.preventDefault();
    const cleanName = bookClientName.trim();
    if (cleanName.length < 2) return;
    const srv = activeBranch.services.find((s) => s.id === bookServiceId) ?? activeBranch.services[0];
    const st = activeBranch.staff.find((s) => s.id === bookStaffId) ?? activeBranch.staff[0];
    const phone = bookClientPhone.trim() || '0412-5559988';
    const cedula = bookClientCedula.trim();
    const birthDate = bookClientBirthDate.trim();
    const email = bookClientEmail.trim();
    const timeLabel = minutesToTimeLabel(bookHourMin);

    const queueSnapshot = getBarberQueueSummary(st.id, bookDateKey, activeBranch.appointments);

    const newApt: BarberAppointment = {
      id: `apt-web-${Date.now()}`,
      dateKey: bookDateKey,
      staffId: st.id,
      chair: st.chair,
      clientId: '',
      clientName: cleanName,
      clientPhone: phone,
      clientCedula: cedula || undefined,
      clientEmail: email || undefined,
      serviceId: srv.id,
      serviceName: srv.name,
      startMinutes: bookHourMin,
      durationMin: srv.durationMin,
      priceUsd: srv.priceUsd,
      color: srv.defaultColor,
      status: 'confirmada',
      type: 'Normal',
      notes: 'Reserva registrada desde Link Público',
      paid: false,
    };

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
      dateKey: bookDateKey,
      startMinutes: bookHourMin,
      durationMin: srv.durationMin,
      priceUsd: srv.priceUsd,
      createdAtLabel: `${bookDateKey} · ${timeLabel}`,
      unread: true,
    };

    updateActiveBranch((br) => {
      const existingClient = br.clients.find(
        (c) =>
          c.name.toLowerCase() === cleanName.toLowerCase() ||
          (cedula && c.cedula.toLowerCase() === cedula.toLowerCase())
      );
      const clientId = existingClient?.id ?? `cl-${Date.now()}`;
      const clients = existingClient
        ? br.clients.map((c) =>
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
              id: clientId,
              name: cleanName,
              cedula,
              birthDate,
              phone,
              email,
              preferredStaffId: st.id,
              notes: 'Registrado desde Link Cliente Online',
              pastVisits: [],
            },
            ...br.clients,
          ];

      return {
        ...br,
        clients,
        appointments: [...br.appointments, { ...newApt, clientId }],
        notifications: [newNtf, ...br.notifications],
      };
    });

    triggerPushBanner(
      `Reserva confirmada · Turno #${queueSnapshot.nextTurnNumber}`,
      `${cleanName} apartó ${srv.name} con ${st.shortName} (${timeLabel})`
    );

    const confirmMsg = [
      `Hola ${activeBranch.name} 💈 Acabo de reservar mi cita desde BARBER OFFICE PRO:`,
      `• Cliente: ${cleanName}${cedula ? ` (${cedula})` : ''}`,
      `• Turno asignado: #${queueSnapshot.nextTurnNumber} (~${queueSnapshot.estimatedWaitMin} min espera)`,
      `• Servicio: ${srv.name} ($${srv.priceUsd})`,
      `• Barbero: ${st.shortName} · ${st.chair}`,
      `• Fecha y hora: ${formatDateHeaderEs(bookDateKey)} a las ${timeLabel}`,
    ].join('\n');

    setBookSuccessSummary({
      clientName: cleanName,
      serviceName: srv.name,
      staffName: st.shortName,
      dateKey: bookDateKey,
      timeLabel,
      assignedTurn: queueSnapshot.nextTurnNumber,
      estimatedWaitMin: queueSnapshot.estimatedWaitMin,
      waUrl: buildWhatsAppUrl(activeBranch.phone, confirmMsg),
      smsUrl: buildSmsUrl(activeBranch.phone, confirmMsg),
      emailUrl: buildEmailUrl(
        email || 'reservas@barberofficepro.ve',
        `Reserva Turno #${queueSnapshot.nextTurnNumber}: ${srv.name}`,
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
    const fresh = resetBarberOfficeState(storageSuffix, overrides);
    setOffice(fresh);
    setSelectedDateKey(formatDateKey(new Date()));
    setStaffFilter('all');
    setMenuOpen(false);
    triggerPushBanner(
      'BARBER OFFICE PRO reiniciado',
      'Sucursales, inventario, agenda y caja restaurados.'
    );
  };

  const desktopTabs: Array<{
    id: BarberHqTab;
    label: string;
    icon: typeof Calendar;
    badge?: number;
  }> = useMemo(() => {
    if (roleView === 'barber') {
      return [
        { id: 'agenda', label: 'Mi Agenda', icon: Calendar },
        { id: 'metricas', label: 'Mis Métricas', icon: BarChart3 },
        { id: 'clientes', label: 'Mis Clientes', icon: Users },
        { id: 'avisos', label: 'Mis Avisos', icon: Bell, badge: unreadNotifications },
      ];
    }

    const operational: Array<{
      id: BarberHqTab;
      label: string;
      icon: typeof Calendar;
      badge?: number;
    }> = [
      { id: 'agenda', label: 'Agenda', icon: Calendar },
      { id: 'metricas', label: 'Métricas', icon: BarChart3 },
      { id: 'clientes', label: 'Clientes', icon: Users },
      { id: 'inventario', label: 'Inventario', icon: Package },
      { id: 'avisos', label: 'Avisos', icon: Bell, badge: unreadNotifications },
      { id: 'caja', label: 'Caja POS', icon: ShoppingCart },
      { id: 'reservar', label: 'Link Clientes', icon: Smartphone },
    ];

    if (roleView === 'admin') {
      operational.splice(6, 0, { id: 'sucursales', label: 'Sucursales', icon: Building2 });
    }
    return operational;
  }, [roleView, unreadNotifications]);

  const mobileTabs = useMemo(() => {
    if (roleView === 'barber') return desktopTabs;
    return desktopTabs.slice(0, 5);
  }, [desktopTabs, roleView]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F8FAFC] text-slate-900 transition-colors duration-200 selection:bg-[#4F7CF7] selection:text-white dark:bg-[#0B0D11] dark:text-white">
      {/* Push Notification Toast */}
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
                  BARBER OFFICE PRO · ahora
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

      {/* Top App Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0B0D11]/95">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          {/* Left: Brand + Branch Selector */}
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4F7CF7] text-white shadow-sm">
              <Scissors className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-xs font-black tracking-tight text-slate-900 sm:text-sm dark:text-white">
                BARBER OFFICE <span className="text-[#4F7CF7]">PRO</span>
              </p>
              <p className="hidden truncate text-[10px] font-semibold text-slate-500 2xl:block dark:text-slate-400">
                El software administrativo profesional para barberías
              </p>
            </div>

            {roleView !== 'client' && (
              <select
                aria-label="Seleccionar sucursal"
                value={activeBranch.id}
                disabled={roleView === 'barber'}
                onChange={(e) => handleSelectBranch(e.target.value)}
                className="ml-1 hidden max-w-40 truncate rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-800 sm:inline-block dark:border-white/15 dark:bg-[#141820] dark:text-white"
              >
                {office.branches.map((br) => (
                  <option key={br.id} value={br.id}>
                    {br.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Center Desktop Navigation Tabs */}
          {roleView !== 'client' ? (
            <nav
              aria-label="Secciones de BARBER OFFICE PRO"
              className="no-scrollbar hidden items-center gap-0.5 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-100/80 p-1 lg:flex dark:border-white/10 dark:bg-[#141820]"
            >
              {desktopTabs.map((tab) => {
                const IconComp = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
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
              👤 Portal Público · Reserva y Turno en Vivo
            </span>
          )}

          {/* Right Controls */}
          <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
            {roleView !== 'client' && (
              <button
                type="button"
                onClick={() =>
                  activeTab === 'clientes' ? openNewClient() : openNewAppointment()
                }
                aria-label={activeTab === 'clientes' ? 'Nuevo cliente' : 'Nueva cita'}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#4F7CF7] text-white shadow-md shadow-[#4F7CF7]/25 transition-transform hover:scale-105 hover:bg-[#3B68E8]"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setSupabaseModalOpen(true)}
              aria-label="Abrir consola Supabase Multi-Tenant y Superadmin"
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[11px] font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              <Cloud className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cloud</span>
            </button>

            <ThemeToggle compact />

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Opciones de BARBER OFFICE PRO"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/15 dark:bg-[#141820] dark:text-slate-300"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute top-11 right-0 z-50 w-60 rounded-2xl border border-slate-200 bg-white p-1.5 text-xs shadow-xl dark:border-white/15 dark:bg-[#141820]">
                {roleView !== 'admin' && roleView !== 'client' && (
                  <div className="mb-1 border-b border-slate-100 pb-1.5 dark:border-white/10">
                    <span className="block px-3 py-1 text-[10px] font-bold text-slate-400 uppercase">
                      Módulos adicionales
                    </span>
                    {desktopTabs.slice(5).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setActiveTab(t.id);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                      >
                        <t.icon className="h-3.5 w-3.5 text-[#4F7CF7]" />
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>
                )}
                {roleView === 'admin' && (
                  <div className="mb-1 border-b border-slate-100 pb-1.5 lg:hidden dark:border-white/10">
                    {desktopTabs.slice(5).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setActiveTab(t.id);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                      >
                        <t.icon className="h-3.5 w-3.5 text-[#4F7CF7]" />
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleSimulateIncomingRequest();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#4F7CF7]" />
                  <span>Simular reserva entrante</span>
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

        {/* 4-Role Switcher Bar (Administrador / Caja / Barbero / Cliente) */}
        <div className="border-t border-slate-100 bg-slate-50/80 px-3 py-1.5 sm:px-5 dark:border-white/5 dark:bg-[#0E1219]">
          <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'admin', label: 'Administrador', icon: Crown },
                  { id: 'caja', label: 'Caja', icon: Receipt },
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
                  Barbero activo:
                </span>
                {activeBranch.staff.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setLoggedBarberId(st.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-all ${
                      safeLoggedBarber.id === st.id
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
              <p className="hidden text-[11px] font-semibold text-slate-500 xl:block dark:text-slate-400">
                Modo Dueño · Control multi-sucursal, inventario, métricas globales, caja y comisiones
              </p>
            )}
            {roleView === 'caja' && (
              <p className="hidden text-[11px] font-semibold text-slate-500 xl:block dark:text-slate-400">
                Perfil Caja · Único rol operativo autorizado para cerrar servicios, emitir cortesías e imprimir notas
              </p>
            )}
            {roleView === 'client' && (
              <p className="hidden text-[11px] font-semibold text-slate-500 xl:block dark:text-slate-400">
                Link Público Cliente · Reserva con tu barbero favorito y consulta tu turno en cola
              </p>
            )}
          </div>
        </div>
      </header>

      {/* MAIN APP VIEWPORT */}
      <main className="mx-auto max-w-screen-2xl px-2 pt-3 pb-24 sm:px-5 sm:pt-5 lg:pb-10">
        {roleView === 'client' ? (
          <ClientBookingPortal
            branches={office.branches}
            activeBranch={activeBranch}
            onSelectBranchId={handleSelectBranch}
            dateKey={bookDateKey}
            onDateKeyChange={setBookDateKey}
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
            {/* ================= TAB 1: AGENDA (DIA / SEMANA / MES) ================= */}
            {activeTab === 'agenda' && (
              <section className="space-y-3">
                {!isBarberRole ? (
                  <TeamLiveMetricsStrip
                    staff={activeBranch.staff}
                    dayAppointments={allDayAppointments}
                    daySales={allTodaySales}
                    staffFilter={staffFilter}
                    onSelectStaff={setStaffFilter}
                  />
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 dark:border-[#4F7CF7]/30 dark:bg-[#4F7CF7]/10">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-black text-white ${safeLoggedBarber.avatarBg}`}
                      >
                        {safeLoggedBarber.initials}
                      </span>
                      <div>
                        <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                          Hola, {safeLoggedBarber.name} · {safeLoggedBarber.chair}
                        </p>
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          {loggedBarberMetrics.status === 'en_silla'
                            ? `🔴 En silla con ${loggedBarberMetrics.activeClientName ?? 'cliente'} (${loggedBarberMetrics.waitingQueueCount} en espera)`
                            : `🟢 Silla disponible · ${loggedBarberMetrics.waitingQueueCount} clientes en cola`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-white px-3 py-1 font-mono font-black text-slate-800 shadow-xs dark:bg-[#141820] dark:text-white">
                        {loggedBarberMetrics.cutsCount} turnos hoy
                      </span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 font-mono font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                        Tu comisión hoy: +${loggedBarberMetrics.commissionUsd.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}

                {isBarberRole && (
                  <BarberChairStockPanel
                    mode="barber"
                    appointments={allDayAppointments}
                    products={activeBranch.products}
                    staff={activeBranch.staff}
                    pendingConsumptions={activeBranch.pendingConsumptions ?? []}
                    activeBarberId={safeLoggedBarber.id}
                    onAddConsumption={handleAddChairConsumption}
                    onVoidConsumption={handleVoidChairConsumption}
                  />
                )}

                {/* Day / Week / Month Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedDateKey(todayKey)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-extrabold ${
                        selectedDateKey === todayKey
                          ? 'border-[#4F7CF7] bg-blue-50 text-[#3B68E8] dark:bg-[#4F7CF7]/20 dark:text-blue-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300'
                      }`}
                    >
                      Hoy
                    </button>
                    <button
                      type="button"
                      aria-label="Fecha anterior"
                      onClick={() =>
                        setSelectedDateKey((d) =>
                          shiftDateKey(d, agendaMode === 'semana' ? -7 : agendaMode === 'mes' ? -30 : -1)
                        )
                      }
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-display text-xs font-black text-slate-800 dark:border-white/15 dark:bg-white/5 dark:text-white">
                      {formatDateHeaderEs(selectedDateKey)}
                    </span>
                    <button
                      type="button"
                      aria-label="Fecha siguiente"
                      onClick={() =>
                        setSelectedDateKey((d) =>
                          shiftDateKey(d, agendaMode === 'semana' ? 7 : agendaMode === 'mes' ? 30 : 1)
                        )
                      }
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Day | Week | Month Selector */}
                    <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-white/10 dark:bg-[#0E1219]">
                      {(
                        [
                          { id: 'dia', label: 'Día' },
                          { id: 'semana', label: 'Semana' },
                          { id: 'mes', label: 'Mes' },
                        ] as const
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setAgendaMode(mode.id)}
                          className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                            agendaMode === mode.id
                              ? 'bg-[#4F7CF7] text-white'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-extrabold text-[#3B68E8] dark:bg-[#4F7CF7]/15 dark:text-blue-300">
                      {dayAppointments.length} citas hoy
                    </span>

                    {!isBarberRole && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                        Cobrado: ${dailyBranchMetrics.revenueUsd.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Agenda Grid by Mode */}
                {agendaMode === 'semana' ? (
                  <BarberWeeklyView
                    selectedDateKey={selectedDateKey}
                    todayKey={todayKey}
                    appointments={activeBranch.appointments}
                    allBranchAppointments={activeBranch.appointments}
                    visibleStaffIds={visibleStaff.map((s) => s.id)}
                    staff={activeBranch.staff}
                    onSelectDay={(d) => {
                      setSelectedDateKey(d);
                      setAgendaMode('dia');
                    }}
                    onEditAppointment={(apt) =>
                      setEditingApt({ appointment: apt, isNew: false })
                    }
                    onCreateOnDay={(d) => openNewAppointment(visibleStaff[0]?.id, 10 * 60, d)}
                  />
                ) : agendaMode === 'mes' ? (
                  <BarberMonthlyView
                    selectedDateKey={selectedDateKey}
                    todayKey={todayKey}
                    appointments={activeBranch.appointments}
                    visibleStaffIds={visibleStaff.map((s) => s.id)}
                    onSelectDay={(d) => {
                      setSelectedDateKey(d);
                      setAgendaMode('dia');
                    }}
                    onCreateOnDay={(d) => openNewAppointment(visibleStaff[0]?.id, 10 * 60, d)}
                  />
                ) : (
                  <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#141820]">
                    <div
                      className={visibleStaff.length > 1 ? 'min-w-122.5 sm:min-w-0' : 'w-full'}
                    >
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
                            disabled={isBarberRole}
                            onClick={() =>
                              setStaffFilter((prev) => (prev === st.id ? 'all' : st.id))
                            }
                            className="flex cursor-pointer items-center justify-center gap-2 border-r border-slate-200/80 px-2 py-2.5 transition-colors last:border-r-0 hover:bg-white disabled:cursor-default dark:border-white/10 dark:hover:bg-white/5"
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

                      <div
                        className="relative grid"
                        style={{
                          gridTemplateColumns: `54px repeat(${visibleStaff.length}, minmax(0, 1fr))`,
                        }}
                      >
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

                        {visibleStaff.map((st) => {
                          const colAppointments = dayAppointments.filter(
                            (a) => a.staffId === st.id
                          );
                          return (
                            <div
                              key={st.id}
                              className="relative border-r border-slate-100 last:border-r-0 dark:border-white/5"
                              style={{ height: `${GRID_HOURS.length * HOUR_HEIGHT_PX}px` }}
                            >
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

                              {colAppointments.map((apt) => {
                                const offsetMin = apt.startMinutes - START_HOUR * 60;
                                const topPx = Math.max(0, (offsetMin / 60) * HOUR_HEIGHT_PX);
                                const heightPx = Math.max(
                                  40,
                                  (apt.durationMin / 60) * HOUR_HEIGHT_PX - 2
                                );
                                const palette = COLOR_META[apt.color];
                                const queueInfo = getAppointmentQueueInfo(
                                  apt,
                                  activeBranch.appointments
                                );

                                return (
                                  <button
                                    key={apt.id}
                                    type="button"
                                    onClick={() =>
                                      setEditingApt({ appointment: apt, isNew: false })
                                    }
                                    style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                                    className={`absolute right-1 left-1 flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border px-2 py-1 text-left transition-transform hover:scale-[1.01] ${palette.blockCls}`}
                                  >
                                    <div className="min-w-0">
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="truncate text-[11px] leading-tight font-black">
                                          {apt.clientName}
                                        </span>
                                        {apt.paid ? (
                                          <span className="shrink-0 rounded bg-black/25 px-1 text-[9px] font-black">
                                            PAGADO
                                          </span>
                                        ) : queueInfo ? (
                                          <span className="shrink-0 rounded bg-black/25 px-1.5 font-mono text-[9px] font-black">
                                            T#{queueInfo.turnNumber}
                                          </span>
                                        ) : null}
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
                )}

                {/* Floating Bell Shortcut */}
                <button
                  type="button"
                  onClick={() => setActiveTab('avisos')}
                  aria-label="Abrir avisos y recordatorios"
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

            {/* ================= TAB 2: MÉTRICAS (GLOBAL PARA ADMIN/CAJA · INDIVIDUAL PARA BARBERO) ================= */}
            {activeTab === 'metricas' && (
              <Suspense fallback={<TabFallback />}>
                <BarberAnalyticsPanel
                  branch={activeBranch}
                  referenceDateKey={selectedDateKey}
                  bcvRate={effectiveBcvRate}
                  isBarberOnly={isBarberRole}
                  loggedBarber={safeLoggedBarber}
                />
              </Suspense>
            )}

            {/* ================= TAB 3: CLIENTES CRM ================= */}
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
                    <span>
                      {isBarberRole ? 'Mis Clientes' : 'Clientes'} ({filteredClients.length})
                    </span>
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
                                {activeBranch.staff.find((s) => s.id === cl.preferredStaffId)
                                  ?.shortName ?? 'Sin preferencia'}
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
                                  setMessageTarget({
                                    name: cl.name,
                                    phone: cl.phone,
                                    email: cl.email,
                                  })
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

            {/* ================= TAB 4: INVENTARIO RETAIL (SOLO ADMIN Y CAJA) ================= */}
            {activeTab === 'inventario' && canCloseService && (
              <Suspense fallback={<TabFallback />}>
                <BarberInventoryPanel
                  branchName={activeBranch.name}
                  products={activeBranch.products}
                  bcvRate={effectiveBcvRate}
                  onSaveProduct={handleSaveProduct}
                  onAdjustStock={handleAdjustStock}
                  onDeleteProduct={handleDeleteProduct}
                  onSellProductInPos={(prod) =>
                    setPosModalState({ appointment: null, productId: prod.id })
                  }
                />
              </Suspense>
            )}

            {/* ================= TAB 5: AVISOS Y RECORDATORIOS WHATSAPP ================= */}
            {activeTab === 'avisos' && (
              <Suspense fallback={<TabFallback />}>
                <BarberRemindersPanel
                  branchName={activeBranch.name}
                  todayKey={todayKey}
                  staff={activeBranch.staff}
                  appointments={activeBranch.appointments}
                  notifications={filteredNotifications}
                  clients={activeBranch.clients}
                  isBarberOnly={isBarberRole}
                  loggedBarberId={safeLoggedBarber.id}
                  onMarkReminderSent={handleMarkReminderSent}
                  onAcceptNotification={handleAcceptNotification}
                  onHideNotification={handleHideNotification}
                  onOpenMessageModal={setMessageTarget}
                  onSimulateRequest={handleSimulateIncomingRequest}
                />
              </Suspense>
            )}

            {/* ================= TAB 6: CAJA POS (SOLO ADMIN Y CAJA) ================= */}
            {activeTab === 'caja' && canCloseService && (
              <section className="mx-auto max-w-5xl space-y-4">
                {/* KPI Summary + Tasa BCV + Quick Actions */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                    <p className="text-[11px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
                      Ingresos Reales ({formatDateHeaderEs(selectedDateKey)})
                    </p>
                    <p className="mt-1 font-display text-2xl font-black text-[#4F7CF7]">
                      ${dailyBranchMetrics.revenueUsd.toFixed(2)} USD
                    </p>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {Math.round(dailyBranchMetrics.revenueUsd * effectiveBcvRate).toLocaleString(
                        'es-VE'
                      )}{' '}
                      Bs BCV
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs dark:border-emerald-500/25 dark:bg-emerald-500/10">
                    <p className="text-[11px] font-extrabold text-emerald-700 uppercase dark:text-emerald-300">
                      Comisiones Barberos
                    </p>
                    <p className="mt-1 font-display text-2xl font-black text-emerald-700 dark:text-emerald-300">
                      +${dailyBranchMetrics.barberCommissionsUsd.toFixed(2)} USD
                    </p>
                    <p className="text-xs font-bold text-emerald-800/80 dark:text-emerald-200/80">
                      Neto local: ${dailyBranchMetrics.shopNetUsd.toFixed(2)} USD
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
                          updateOffice((prev) => ({ ...prev, bcvRate: val }));
                        }}
                        className="prospector-input w-28 rounded-xl px-3 py-1.5 font-mono text-sm font-black"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Actualización automática en notas y presupuestos
                    </p>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                    <div>
                      <p className="text-[11px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
                        Caja & Documentos
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        Nota de servicio, presupuesto o cortesía
                      </p>
                    </div>
                    <div className="mt-3 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPosModalState({ appointment: null })}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#4F7CF7] px-3 py-2.5 font-display text-xs font-black text-white shadow-md hover:bg-[#3B68E8]"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span>+ Cobrar POS</span>
                      </button>
                      <button
                        type="button"
                        title="Emitir presupuesto rápido"
                        onClick={() => setPosModalState({ appointment: null })}
                        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-700 hover:border-[#4F7CF7] dark:border-white/15 dark:bg-white/5 dark:text-white"
                      >
                        <FileText className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Daily Payment Method Summary Strip */}
                <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-black text-slate-900 dark:text-white">
                      Resumen Diario de Caja por Método de Pago ({formatDateHeaderEs(selectedDateKey)})
                    </h2>
                    <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[10px] font-extrabold text-violet-800 dark:bg-violet-500/15 dark:text-violet-300">
                      Cortesías hoy: {dailyBranchMetrics.courtesyCount} (50% comisión barbero)
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                    {PAYMENT_SUMMARY_ORDER.map((method) => {
                      const bucket = dailyBranchMetrics.paymentBreakdown[method];
                      const isCourtesy = method === 'cortesia';
                      return (
                        <div
                          key={method}
                          className={`rounded-2xl border p-3 ${
                            isCourtesy
                              ? 'border-violet-200 bg-violet-50/70 dark:border-violet-500/25 dark:bg-violet-500/10'
                              : 'border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-[#0E1219]'
                          }`}
                        >
                          <p className="truncate text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
                            {PAYMENT_METHOD_LABELS[method]}
                          </p>
                          <p
                            className={`mt-1 font-mono text-sm font-black ${
                              isCourtesy
                                ? 'text-violet-700 dark:text-violet-300'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {isCourtesy
                              ? `$0 (Ref $${bucket.nominalUsd})`
                              : `$${bucket.totalUsd.toFixed(2)}`}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            {bucket.count} {bucket.count === 1 ? 'operación' : 'operaciones'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Chair Consumptions sent by Barbers -> Cashier */}
                <BarberChairStockPanel
                  mode="cashier"
                  appointments={activeBranch.appointments}
                  products={activeBranch.products}
                  staff={activeBranch.staff}
                  pendingConsumptions={activeBranch.pendingConsumptions ?? []}
                  onAddConsumption={handleAddChairConsumption}
                  onVoidConsumption={handleVoidChairConsumption}
                  onCheckoutAppointment={(apt) => setPosModalState({ appointment: apt })}
                />

                {roleView === 'admin' && (
                  <CommissionMatrixPanel
                    staff={activeBranch.staff}
                    services={activeBranch.services}
                    onUpdateCommission={handleUpdateCommission}
                  />
                )}

                {/* Pending Checkouts + Printable Receipts */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                    <h3 className="font-display text-sm font-black text-slate-900 dark:text-white">
                      Servicios pendientes por procesar en Caja ({unpaidDayAppointments.length})
                    </h3>
                    <div className="mt-3 space-y-2">
                      {unpaidDayAppointments.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-white/10">
                          ¡Todas las citas de este día ya fueron procesadas en Caja!
                        </p>
                      ) : (
                        unpaidDayAppointments.map((apt) => {
                          const queueInfo = getAppointmentQueueInfo(
                            apt,
                            activeBranch.appointments
                          );
                          return (
                            <div
                              key={apt.id}
                              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0E1219]"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                                    {apt.clientName}
                                  </p>
                                  {queueInfo && (
                                    <span className="rounded-full bg-blue-100 px-1.5 py-0.5 font-mono text-[9px] font-black text-[#3B68E8]">
                                      T#{queueInfo.turnNumber}
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-[11px] text-slate-500">
                                  {minutesToTimeLabel(apt.startMinutes)} · {apt.serviceName} ·{' '}
                                  {activeBranch.staff.find((s) => s.id === apt.staffId)?.shortName}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setPosModalState({ appointment: apt })}
                                className="shrink-0 cursor-pointer rounded-full bg-[#4F7CF7] px-3 py-1.5 text-[11px] font-black text-white hover:bg-[#3B68E8]"
                              >
                                Procesar ${apt.priceUsd}
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]">
                    <h3 className="font-display text-sm font-black text-slate-900 dark:text-white">
                      Notas de Servicio y Cortesías emitidas ({todaySales.length})
                    </h3>
                    <div className="mt-3 space-y-2">
                      {todaySales.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-white/10">
                          Sin documentos emitidos en esta fecha.
                        </p>
                      ) : (
                        todaySales.map((sale) => {
                          const isCourtesy = sale.paymentMethod === 'cortesia';
                          return (
                            <div
                              key={sale.id}
                              className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 ${
                                isCourtesy
                                  ? 'border-violet-200 bg-violet-50/60 dark:border-violet-500/25 dark:bg-violet-500/10'
                                  : 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-500/25 dark:bg-emerald-500/10'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono text-[10px] font-black text-slate-500">
                                    {sale.docNumber}
                                  </span>
                                  <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                                    {sale.clientName} · {sale.staffName}
                                  </p>
                                  {isCourtesy && (
                                    <span className="inline-flex items-center gap-0.5 rounded-full bg-violet-600 px-1.5 py-0.5 text-[9px] font-black text-white">
                                      <Gift className="h-2.5 w-2.5" />
                                      Cortesía
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-[11px] text-slate-600 dark:text-slate-300">
                                  {PAYMENT_METHOD_LABELS[sale.paymentMethod]} ·{' '}
                                  {sale.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <div className="text-right">
                                  <p
                                    className={`font-mono text-xs font-black ${
                                      isCourtesy
                                        ? 'text-violet-700 dark:text-violet-300'
                                        : 'text-emerald-700 dark:text-emerald-300'
                                    }`}
                                  >
                                    ${sale.totalUsd.toFixed(2)}
                                  </p>
                                  <p className="font-mono text-[10px] text-slate-500">
                                    Com. +${sale.barberCommissionUsd.toFixed(2)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  aria-label={`Imprimir ${sale.docNumber}`}
                                  onClick={() =>
                                    printBarberDocument({
                                      kind: sale.docType,
                                      docNumber: sale.docNumber,
                                      branchName: activeBranch.name,
                                      branchZone: activeBranch.zone,
                                      branchPhone: activeBranch.phone,
                                      dateLabel: formatDateHeaderEs(sale.dateKey),
                                      cashierLabel: sale.cashierRole ?? 'Caja',
                                      barberName: sale.staffName,
                                      clientName: sale.clientName,
                                      clientPhone: sale.clientPhone,
                                      paymentMethod: sale.paymentMethod,
                                      items: sale.items,
                                      nominalUsd: sale.nominalUsd,
                                      totalUsd: sale.totalUsd,
                                      bcvRate: sale.bcvRate,
                                      totalBs: sale.totalBs,
                                      barberCommissionUsd: sale.barberCommissionUsd,
                                      courtesyReason: sale.courtesyReason,
                                    })
                                  }
                                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-[#4F7CF7] hover:text-[#4F7CF7] dark:border-white/15 dark:bg-[#141820] dark:text-white"
                                >
                                  <Printer className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ================= TAB 7: SUCURSALES MULTI-BARBERÍA (SOLO ADMIN) ================= */}
            {activeTab === 'sucursales' && roleView === 'admin' && (
              <Suspense fallback={<TabFallback />}>
                <BarberBranchesPanel
                  branches={office.branches}
                  activeBranchId={activeBranch.id}
                  referenceDateKey={selectedDateKey}
                  companyBrand={{
                    brandName: office.brandName,
                    rif: office.rif,
                    slogan: office.slogan,
                    phone: office.phone,
                    email: office.email,
                    logoUrl: office.logoUrl,
                    primaryColor: office.primaryColor,
                  }}
                  onUpdateCompanyBrand={handleUpdateCompanyBrand}
                  onSelectBranch={(brId) => {
                    handleSelectBranch(brId);
                    setActiveTab('agenda');
                  }}
                  onCreateBranch={handleCreateBranch}
                />
              </Suspense>
            )}

            {/* ================= TAB 8: LINK CLIENTES ================= */}
            {activeTab === 'reservar' && canCloseService && (
              <ClientBookingPortal
                branches={office.branches}
                activeBranch={activeBranch}
                onSelectBranchId={handleSelectBranch}
                dateKey={bookDateKey}
                onDateKeyChange={setBookDateKey}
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
                showShareLinkBanner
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
          aria-label="Navegación móvil BARBER OFFICE PRO"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/90 bg-white/95 backdrop-blur-lg pb-safe-nav lg:hidden dark:border-white/10 dark:bg-[#0B0D11]/95"
        >
          <div
            className={`grid gap-1 px-1.5 pt-1.5 ${
              mobileTabs.length === 4 ? 'grid-cols-4' : 'grid-cols-5'
            }`}
          >
            {mobileTabs.map((tab) => {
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
          shopName={activeBranch.name}
          appointment={editingApt.appointment}
          isNew={editingApt.isNew}
          staff={activeBranch.staff}
          services={activeBranch.services}
          clients={activeBranch.clients}
          canCloseService={canCloseService}
          lockedStaffId={isBarberRole ? safeLoggedBarber.id : undefined}
          queueBadge={(() => {
            const q = getAppointmentQueueInfo(editingApt.appointment, activeBranch.appointments);
            if (!q) return undefined;
            return q.inChairNow
              ? `Turno #${q.turnNumber} · En silla`
              : `Turno #${q.turnNumber} · Espera ~${q.estimatedWaitMin}m`;
          })()}
          onClose={() => setEditingApt(null)}
          onSave={handleSaveAppointment}
          onDelete={handleDeleteAppointment}
          onDuplicate={handleDuplicateAppointment}
          onOpenMessage={(name, phone, email) => setMessageTarget({ name, phone, email })}
          onOpenCheckout={(apt) => {
            if (!canCloseService) return;
            setEditingApt(null);
            setPosModalState({ appointment: apt });
          }}
          onMarkReminderSent={handleMarkReminderSent}
        />
      )}

      {editingClient && (
        <ClientDetailModal
          client={editingClient.client}
          isNew={editingClient.isNew}
          staff={activeBranch.staff}
          canDelete={!isBarberRole}
          onClose={() => setEditingClient(null)}
          onSave={handleSaveClient}
          onDelete={handleDeleteClient}
          onBookForClient={(cl) => {
            setEditingClient(null);
            const chosenStaff =
              (isBarberRole ? safeLoggedBarber : undefined) ??
              activeBranch.staff.find((s) => s.id === cl.preferredStaffId) ??
              activeBranch.staff[0];
            const srv = activeBranch.services[0];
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
          shopName={activeBranch.name}
          clientName={messageTarget.name}
          clientPhone={messageTarget.phone}
          clientEmail={messageTarget.email}
          onClose={() => setMessageTarget(null)}
        />
      )}

      {posModalState && canCloseService && (
        <PosCheckoutModal
          branch={activeBranch}
          bcvRate={effectiveBcvRate}
          dateKey={selectedDateKey}
          cashierLabel={roleView === 'admin' ? 'Administrador' : 'Caja'}
          initialAppointment={posModalState.appointment}
          initialProductId={posModalState.productId}
          onClose={() => setPosModalState(null)}
          onCompleteSale={handleCompleteSale}
        />
      )}

      {supabaseModalOpen && (
        <Suspense fallback={<TabFallback />}>
          <BarberSupabasePanel onClose={() => setSupabaseModalOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
