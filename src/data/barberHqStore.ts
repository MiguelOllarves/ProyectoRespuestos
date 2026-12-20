import { DEFAULT_BCV_RATE } from '../utils/bcvRate.ts';

export type AppointmentColor = 'blue' | 'amber' | 'teal' | 'slate' | 'violet';
export type AppointmentStatus = 'confirmada' | 'en_silla' | 'completada' | 'no_asistio';
export type AppointmentType = 'Normal' | 'VIP' | 'Bloqueo';
export type PaymentMethod =
  | 'pago_movil'
  | 'efectivo_usd'
  | 'zelle_binance'
  | 'punto'
  | 'otros'
  | 'cortesia';

export type ProductCategory = 'cuidado_capilar' | 'refrescos' | 'chucherias' | 'accesorios';
export type MetricsPeriod = 'diario' | 'semanal' | 'mensual';

export const PRODUCT_COMMISSION_KEY = '__products__';

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  cuidado_capilar: 'Cuidado Capilar',
  refrescos: 'Refrescos y Bebidas',
  chucherias: 'Chucherías y Snacks',
  accesorios: 'Accesorios',
};

export interface BarberStaff {
  id: string;
  name: string;
  shortName: string;
  role: string;
  chair: string;
  commissionRate: number;
  serviceCommissions: Record<string, number>;
  avatarBg: string;
  initials: string;
}

export interface BarberService {
  id: string;
  name: string;
  durationMin: number;
  priceUsd: number;
  defaultColor: AppointmentColor;
}

export interface BarberProduct {
  id: string;
  name: string;
  category: ProductCategory;
  priceUsd: number;
  costUsd: number;
  stock: number;
  minStock: number;
}

export interface BarberAppointment {
  id: string;
  dateKey: string;
  staffId: string;
  chair: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  clientCedula?: string;
  clientEmail?: string;
  serviceId: string;
  serviceName: string;
  startMinutes: number;
  durationMin: number;
  priceUsd: number;
  color: AppointmentColor;
  status: AppointmentStatus;
  type: AppointmentType;
  notes: string;
  paid: boolean;
  reminderSent?: boolean;
  reminderSentAt?: string;
  courtesyReason?: string;
}

export interface BarberNotification {
  id: string;
  kind: 'solicitud' | 'movida';
  clientName: string;
  clientPhone: string;
  clientCedula?: string;
  clientBirthDate?: string;
  clientEmail?: string;
  staffId: string;
  chair: string;
  serviceId: string;
  serviceName: string;
  dateKey: string;
  startMinutes: number;
  durationMin: number;
  priceUsd: number;
  createdAtLabel: string;
  unread: boolean;
}

export interface BarberVisitRecord {
  id: string;
  serviceName: string;
  staffName: string;
  dateLabel: string;
  timeLabel: string;
  priceUsd: number;
  isCourtesy?: boolean;
}

export interface BarberClient {
  id: string;
  name: string;
  cedula: string;
  birthDate: string;
  phone: string;
  email: string;
  preferredStaffId: string;
  notes: string;
  pastVisits: BarberVisitRecord[];
}

export interface PosSaleItem {
  id: string;
  name: string;
  qty: number;
  priceUsd: number;
  discountPct: number;
  serviceId?: string;
  productId?: string;
  isProduct?: boolean;
  commissionPct?: number;
}

export interface PosSale {
  id: string;
  docNumber: string;
  docType: 'nota_servicio' | 'cortesia';
  createdAt: string;
  dateKey: string;
  clientName: string;
  clientPhone: string;
  staffId: string;
  staffName: string;
  items: PosSaleItem[];
  nominalUsd: number;
  totalUsd: number;
  barberCommissionUsd: number;
  shopNetUsd: number;
  bcvRate: number;
  totalBs: number;
  paymentMethod: PaymentMethod;
  appointmentId?: string;
  courtesyReason?: string;
  cashierRole?: string;
}

export interface ChairConsumptionItem {
  id: string;
  appointmentId: string;
  staffId: string;
  staffName: string;
  clientName: string;
  productId: string;
  productName: string;
  qty: number;
  unitPriceUsd: number;
  status: 'pendiente_caja' | 'cobrado' | 'anulado';
  addedByRole: 'barber' | 'caja' | 'admin';
  createdAt: string;
}

export interface BarberBranch {
  id: string;
  name: string;
  zone: string;
  address?: string;
  city?: string;
  state?: string;
  openingHours?: string;
  phone: string;
  managerName: string;
  staff: BarberStaff[];
  services: BarberService[];
  products: BarberProduct[];
  appointments: BarberAppointment[];
  notifications: BarberNotification[];
  clients: BarberClient[];
  sales: PosSale[];
  pendingConsumptions: ChairConsumptionItem[];
}

export interface BarberOfficeState {
  brandName: string;
  slogan: string;
  rif?: string;
  logoUrl?: string;
  primaryColor?: string;
  phone?: string;
  email?: string;
  address?: string;
  bcvRate: number;
  activeBranchId: string;
  branches: BarberBranch[];
}

export interface BarberHqOverrides {
  shopName?: string;
  shopPhone?: string;
  shopZone?: string;
}

export const COLOR_META: Record<
  AppointmentColor,
  {
    label: string;
    blockCls: string;
    dotCls: string;
    hex: string;
  }
> = {
  blue: {
    label: 'Azul Pro',
    blockCls: 'bg-[#4F7CF7] text-white border-[#3B68E8] shadow-xs shadow-[#4F7CF7]/25',
    dotCls: 'bg-[#4F7CF7]',
    hex: '#4F7CF7',
  },
  amber: {
    label: 'Dorado Barber',
    blockCls: 'bg-[#F2B84B] text-[#2A1C04] border-[#DDA02C] shadow-xs shadow-[#F2B84B]/25',
    dotCls: 'bg-[#F2B84B]',
    hex: '#F2B84B',
  },
  teal: {
    label: 'Menta Spa',
    blockCls: 'bg-[#5CC9BE] text-[#092C29] border-[#43B2A7] shadow-xs shadow-[#5CC9BE]/25',
    dotCls: 'bg-[#5CC9BE]',
    hex: '#5CC9BE',
  },
  slate: {
    label: 'Gris Bloqueo',
    blockCls: 'bg-[#94A3B8] text-white border-[#78889E] shadow-xs',
    dotCls: 'bg-[#94A3B8]',
    hex: '#94A3B8',
  },
  violet: {
    label: 'VIP Morado',
    blockCls: 'bg-[#8B5CF6] text-white border-[#7C3AED] shadow-xs shadow-[#8B5CF6]/25',
    dotCls: 'bg-[#8B5CF6]',
    hex: '#8B5CF6',
  },
};

export const STATUS_META: Record<
  AppointmentStatus,
  { label: string; badgeCls: string }
> = {
  confirmada: {
    label: 'Confirmada',
    badgeCls: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  },
  en_silla: {
    label: 'En silla',
    badgeCls: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300',
  },
  completada: {
    label: 'Completada',
    badgeCls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  },
  no_asistio: {
    label: 'No asistió',
    badgeCls: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
  },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pago_movil: 'Pago Móvil (Bs)',
  efectivo_usd: 'Efectivo Dólares ($)',
  zelle_binance: 'Zelle / Binance USDT',
  punto: 'Punto de Venta',
  otros: 'Otros',
  cortesia: 'Ticket de Cortesía',
};

const DAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

export function formatDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateKey(dt);
}

export function formatDateHeaderEs(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dayName = DAYS_ES[dt.getDay()] ?? 'Día';
  const monthName = MONTHS_ES[dt.getMonth()] ?? 'Mes';
  return `${dayName} ${dt.getDate()} ${monthName} ${dt.getFullYear()}`;
}

export function getWeekDateKeys(referenceDateKey: string): string[] {
  const [y, m, d] = referenceDateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const day = dt.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(dt);
  monday.setDate(dt.getDate() + diffToMonday);
  return Array.from({ length: 7 }, (_, idx) => {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + idx);
    return formatDateKey(cur);
  });
}

export function getMonthCalendarCells(referenceDateKey: string): Array<{
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}> {
  const [y, m] = referenceDateKey.split('-').map(Number);
  const year = y || new Date().getFullYear();
  const monthIdx = (m || 1) - 1;
  const firstOfMonth = new Date(year, monthIdx, 1);
  const startOffset = firstOfMonth.getDay() === 0 ? 6 : firstOfMonth.getDay() - 1;
  const gridStart = new Date(year, monthIdx, 1 - startOffset);

  return Array.from({ length: 42 }, (_, idx) => {
    const cellDate = new Date(gridStart);
    cellDate.setDate(gridStart.getDate() + idx);
    return {
      dateKey: formatDateKey(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIdx,
    };
  });
}

export function minutesToTimeLabel(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function timeLabelToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 9 * 60;
  return Math.max(8 * 60, Math.min(20 * 60, h * 60 + m));
}

export function cleanWhatsAppDigits(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('58')) return digits;
  if (digits.startsWith('0')) return `58${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('4')) return `58${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const num = cleanWhatsAppDigits(phone);
  const text = encodeURIComponent(message);
  return num
    ? `https://api.whatsapp.com/send?phone=${num}&text=${text}`
    : `https://api.whatsapp.com/send?text=${text}`;
}

export function buildSmsUrl(phone: string, message: string): string {
  const clean = (phone || '').replace(/[^\d+]/g, '');
  return `sms:${clean}?body=${encodeURIComponent(message)}`;
}

export function buildEmailUrl(email: string, subject: string, body: string): string {
  const cleanEmail = (email || '').trim().replaceAll(/\s+/g, '');
  return `mailto:${cleanEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function isBirthdayInCurrentMonth(birthDate: string, referenceDateKey: string): boolean {
  if (!birthDate || !referenceDateKey) return false;
  const [, bMonth] = birthDate.split('-');
  const [, rMonth] = referenceDateKey.split('-');
  return Boolean(bMonth && rMonth && bMonth === rMonth);
}

export function computeSaleItemTotalUsd(item: PosSaleItem): number {
  const gross = item.qty * item.priceUsd;
  const discount = Math.max(0, Math.min(100, item.discountPct)) / 100;
  return Math.round(gross * (1 - discount) * 100) / 100;
}

export function computeSaleTotalUsd(items: PosSaleItem[]): number {
  return (
    Math.round(items.reduce((sum, it) => sum + computeSaleItemTotalUsd(it), 0) * 100) / 100
  );
}

export function getBarberCommissionPct(
  staff: BarberStaff,
  serviceId?: string,
  isProduct?: boolean
): number {
  if (isProduct) {
    const prodPct = staff.serviceCommissions?.[PRODUCT_COMMISSION_KEY];
    return Number.isFinite(prodPct) ? prodPct : 15;
  }
  if (serviceId && staff.serviceCommissions && Number.isFinite(staff.serviceCommissions[serviceId])) {
    return staff.serviceCommissions[serviceId];
  }
  return Math.round((staff.commissionRate || 0.5) * 100);
}

/**
 * Computes exact USD split.
 * For 'cortesia': client pays $0, barbershop generates $0 revenue,
 * and the barber earns 50% of the nominal service value (e.g. $20 haircut -> $10 commission).
 */
export function computeSaleCommissionSplit(
  items: PosSaleItem[],
  staff: BarberStaff,
  paymentMethod: PaymentMethod = 'pago_movil'
): {
  nominalUsd: number;
  totalUsd: number;
  barberCommissionUsd: number;
  shopNetUsd: number;
} {
  const nominalUsd = computeSaleTotalUsd(items);

  if (paymentMethod === 'cortesia') {
    let courtesyCommissionRaw = 0;
    for (const item of items) {
      if (!item.isProduct) {
        courtesyCommissionRaw += computeSaleItemTotalUsd(item) * 0.5;
      }
    }
    const barberCommissionUsd = Math.round(courtesyCommissionRaw * 100) / 100;
    return {
      nominalUsd,
      totalUsd: 0,
      barberCommissionUsd,
      shopNetUsd: Math.round((0 - barberCommissionUsd) * 100) / 100,
    };
  }

  let barberRaw = 0;
  for (const item of items) {
    const lineTotal = computeSaleItemTotalUsd(item);
    const pct =
      item.commissionPct !== undefined
        ? Math.max(0, Math.min(100, item.commissionPct))
        : getBarberCommissionPct(staff, item.serviceId, item.isProduct);
    barberRaw += lineTotal * (pct / 100);
  }

  const barberCommissionUsd = Math.round(barberRaw * 100) / 100;
  const shopNetUsd = Math.max(0, Math.round((nominalUsd - barberCommissionUsd) * 100) / 100);
  return {
    nominalUsd,
    totalUsd: nominalUsd,
    barberCommissionUsd,
    shopNetUsd,
  };
}

export interface AppointmentQueueInfo {
  turnNumber: number;
  aheadCount: number;
  inChairNow: boolean;
  estimatedWaitMin: number;
  totalActiveInBarberQueue: number;
}

export function getBarberActiveQueue(
  staffId: string,
  dateKey: string,
  appointments: BarberAppointment[]
): BarberAppointment[] {
  return appointments
    .filter(
      (a) =>
        a.staffId === staffId &&
        a.dateKey === dateKey &&
        a.type !== 'Bloqueo' &&
        a.status !== 'completada' &&
        a.status !== 'no_asistio'
    )
    .sort((a, b) => {
      if (a.status === 'en_silla' && b.status !== 'en_silla') return -1;
      if (b.status === 'en_silla' && a.status !== 'en_silla') return 1;
      return a.startMinutes - b.startMinutes;
    });
}

export function getAppointmentQueueInfo(
  appointment: BarberAppointment,
  appointments: BarberAppointment[]
): AppointmentQueueInfo | null {
  if (
    appointment.type === 'Bloqueo' ||
    appointment.status === 'completada' ||
    appointment.status === 'no_asistio'
  ) {
    return null;
  }

  const queue = getBarberActiveQueue(appointment.staffId, appointment.dateKey, appointments);
  const idx = queue.findIndex((a) => a.id === appointment.id);
  if (idx === -1) return null;

  const ahead = queue.slice(0, idx);
  const estimatedWaitMin = ahead.reduce((sum, a) => sum + a.durationMin, 0);

  return {
    turnNumber: idx + 1,
    aheadCount: idx,
    inChairNow: appointment.status === 'en_silla' || idx === 0,
    estimatedWaitMin,
    totalActiveInBarberQueue: queue.length,
  };
}

export function getBarberQueueSummary(
  staffId: string,
  dateKey: string,
  appointments: BarberAppointment[]
): {
  inChairClientName?: string;
  waitingCount: number;
  nextTurnNumber: number;
  estimatedWaitMin: number;
} {
  const queue = getBarberActiveQueue(staffId, dateKey, appointments);
  const inChair = queue.find((a) => a.status === 'en_silla');
  const estimatedWaitMin = queue.reduce((sum, a) => sum + a.durationMin, 0);
  return {
    inChairClientName: inChair?.clientName,
    waitingCount: inChair ? Math.max(0, queue.length - 1) : queue.length,
    nextTurnNumber: queue.length + 1,
    estimatedWaitMin,
  };
}

export interface BarberLiveMetrics {
  status: 'en_silla' | 'disponible';
  activeClientName?: string;
  activeServiceName?: string;
  cutsCount: number;
  completedCount: number;
  waitingQueueCount: number;
  salesUsd: number;
  commissionUsd: number;
}

export function getBarberLiveMetrics(
  staff: BarberStaff,
  dayAppointments: BarberAppointment[],
  daySales: PosSale[]
): BarberLiveMetrics {
  const barberApts = dayAppointments.filter(
    (a) => a.staffId === staff.id && a.type !== 'Bloqueo'
  );
  const active = barberApts.find((a) => a.status === 'en_silla');
  const waitingQueueCount = barberApts.filter(
    (a) => a.status === 'confirmada'
  ).length;
  const completedCount = barberApts.filter((a) => a.status === 'completada' || a.paid).length;
  const barberSales = daySales.filter((s) => s.staffId === staff.id);
  const salesUsd =
    Math.round(barberSales.reduce((sum, s) => sum + s.totalUsd, 0) * 100) / 100;
  const commissionUsd =
    Math.round(
      barberSales.reduce(
        (sum, s) =>
          sum +
          (Number.isFinite(s.barberCommissionUsd)
            ? s.barberCommissionUsd
            : computeSaleCommissionSplit(s.items, staff, s.paymentMethod).barberCommissionUsd),
        0
      ) * 100
    ) / 100;

  return {
    status: active ? 'en_silla' : 'disponible',
    activeClientName: active?.clientName,
    activeServiceName: active?.serviceName,
    cutsCount: barberApts.length,
    completedCount,
    waitingQueueCount,
    salesUsd,
    commissionUsd,
  };
}

export interface PaymentMethodSummaryItem {
  count: number;
  totalUsd: number;
  nominalUsd: number;
}

export interface BarberPeriodStat {
  staff: BarberStaff;
  cutsCount: number;
  salesUsd: number;
  courtesyCount: number;
  commissionUsd: number;
  retailUsd: number;
}

export interface BranchPeriodMetrics {
  period: MetricsPeriod;
  startDateKey: string;
  endDateKey: string;
  cutsTotal: number;
  revenueUsd: number;
  courtesyCount: number;
  courtesyNominalUsd: number;
  courtesyCommissionUsd: number;
  retailUnitsSold: number;
  retailRevenueUsd: number;
  barberCommissionsUsd: number;
  shopNetUsd: number;
  ticketsCount: number;
  avgTicketUsd: number;
  paymentBreakdown: Record<PaymentMethod, PaymentMethodSummaryItem>;
  perBarber: BarberPeriodStat[];
}

export function computeBranchMetrics(
  branch: BarberBranch,
  period: MetricsPeriod,
  referenceDateKey: string,
  filterStaffId?: string
): BranchPeriodMetrics {
  const daysBack = period === 'diario' ? 0 : period === 'semanal' ? 6 : 29;
  const startDateKey = shiftDateKey(referenceDateKey, -daysBack);
  const endDateKey = referenceDateKey;

  const inRange = (dateKey: string) => dateKey >= startDateKey && dateKey <= endDateKey;

  const filteredSales = branch.sales.filter(
    (s) => inRange(s.dateKey) && (!filterStaffId || s.staffId === filterStaffId)
  );
  const filteredApts = branch.appointments.filter(
    (a) =>
      inRange(a.dateKey) &&
      a.type !== 'Bloqueo' &&
      (!filterStaffId || a.staffId === filterStaffId)
  );

  const paymentBreakdown: Record<PaymentMethod, PaymentMethodSummaryItem> = {
    pago_movil: { count: 0, totalUsd: 0, nominalUsd: 0 },
    efectivo_usd: { count: 0, totalUsd: 0, nominalUsd: 0 },
    zelle_binance: { count: 0, totalUsd: 0, nominalUsd: 0 },
    punto: { count: 0, totalUsd: 0, nominalUsd: 0 },
    otros: { count: 0, totalUsd: 0, nominalUsd: 0 },
    cortesia: { count: 0, totalUsd: 0, nominalUsd: 0 },
  };

  let cutsFromSales = 0;
  let revenueUsd = 0;
  let courtesyCount = 0;
  let courtesyNominalUsd = 0;
  let courtesyCommissionUsd = 0;
  let retailUnitsSold = 0;
  let retailRevenueUsd = 0;
  let barberCommissionsUsd = 0;

  const soldAppointmentIds = new Set<string>();

  for (const sale of filteredSales) {
    if (sale.appointmentId) soldAppointmentIds.add(sale.appointmentId);

    const methodBucket = paymentBreakdown[sale.paymentMethod] ?? paymentBreakdown.otros;
    const nominal = Number.isFinite(sale.nominalUsd)
      ? sale.nominalUsd
      : computeSaleTotalUsd(sale.items);

    methodBucket.count += 1;
    methodBucket.totalUsd = Math.round((methodBucket.totalUsd + sale.totalUsd) * 100) / 100;
    methodBucket.nominalUsd = Math.round((methodBucket.nominalUsd + nominal) * 100) / 100;

    revenueUsd += sale.totalUsd;
    barberCommissionsUsd += sale.barberCommissionUsd;

    if (sale.paymentMethod === 'cortesia') {
      courtesyCount += 1;
      courtesyNominalUsd += nominal;
      courtesyCommissionUsd += sale.barberCommissionUsd;
    }

    for (const item of sale.items) {
      if (item.isProduct) {
        retailUnitsSold += item.qty;
        if (sale.paymentMethod !== 'cortesia') {
          retailRevenueUsd += computeSaleItemTotalUsd(item);
        }
      } else {
        cutsFromSales += item.qty;
      }
    }
  }

  const unbilledCompletedApts = filteredApts.filter(
    (a) => a.status === 'completada' && !soldAppointmentIds.has(a.id)
  );
  const cutsTotal = cutsFromSales + unbilledCompletedApts.length;

  const staffSubset = filterStaffId
    ? branch.staff.filter((s) => s.id === filterStaffId)
    : branch.staff;

  const perBarber: BarberPeriodStat[] = staffSubset.map((st) => {
    const stSales = filteredSales.filter((s) => s.staffId === st.id);
    const stUnbilledCompleted = unbilledCompletedApts.filter((a) => a.staffId === st.id).length;

    let cutsCount = stUnbilledCompleted;
    let salesUsd = 0;
    let stCourtesyCount = 0;
    let commissionUsd = 0;
    let retailUsd = 0;

    for (const sale of stSales) {
      salesUsd += sale.totalUsd;
      commissionUsd += sale.barberCommissionUsd;
      if (sale.paymentMethod === 'cortesia') stCourtesyCount += 1;
      for (const item of sale.items) {
        if (item.isProduct) {
          if (sale.paymentMethod !== 'cortesia') {
            retailUsd += computeSaleItemTotalUsd(item);
          }
        } else {
          cutsCount += item.qty;
        }
      }
    }

    return {
      staff: st,
      cutsCount,
      salesUsd: Math.round(salesUsd * 100) / 100,
      courtesyCount: stCourtesyCount,
      commissionUsd: Math.round(commissionUsd * 100) / 100,
      retailUsd: Math.round(retailUsd * 100) / 100,
    };
  });

  const roundedRevenue = Math.round(revenueUsd * 100) / 100;
  const roundedCommissions = Math.round(barberCommissionsUsd * 100) / 100;
  const ticketsCount = filteredSales.length;
  const nonCourtesyTickets = Math.max(1, ticketsCount - courtesyCount);

  return {
    period,
    startDateKey,
    endDateKey,
    cutsTotal,
    revenueUsd: roundedRevenue,
    courtesyCount,
    courtesyNominalUsd: Math.round(courtesyNominalUsd * 100) / 100,
    courtesyCommissionUsd: Math.round(courtesyCommissionUsd * 100) / 100,
    retailUnitsSold,
    retailRevenueUsd: Math.round(retailRevenueUsd * 100) / 100,
    barberCommissionsUsd: roundedCommissions,
    shopNetUsd: Math.round((roundedRevenue - roundedCommissions) * 100) / 100,
    ticketsCount,
    avgTicketUsd:
      ticketsCount - courtesyCount > 0
        ? Math.round((roundedRevenue / nonCourtesyTickets) * 100) / 100
        : 0,
    paymentBreakdown,
    perBarber,
  };
}

const DEFAULT_STAFF_PRINCIPAL: BarberStaff[] = [
  {
    id: 'st-andres',
    name: 'Andrés Morales',
    shortName: 'Andrés',
    role: 'Master Fade',
    chair: 'Silla Principal',
    commissionRate: 0.5,
    serviceCommissions: {
      'srv-fade': 50,
      'srv-clasico': 50,
      'srv-combo': 55,
      'srv-barba': 50,
      'srv-facial': 45,
      'srv-cejas': 50,
      'srv-vip': 55,
      [PRODUCT_COMMISSION_KEY]: 15,
    },
    avatarBg: 'bg-[#4F7CF7]',
    initials: 'AM',
  },
  {
    id: 'st-carlos',
    name: 'Carlos Mendoza',
    shortName: 'Carlos',
    role: 'Barba & Tijera',
    chair: 'Silla 2',
    commissionRate: 0.5,
    serviceCommissions: {
      'srv-fade': 45,
      'srv-clasico': 50,
      'srv-combo': 50,
      'srv-barba': 55,
      'srv-facial': 40,
      'srv-cejas': 50,
      'srv-vip': 50,
      [PRODUCT_COMMISSION_KEY]: 15,
    },
    avatarBg: 'bg-[#F2B84B]',
    initials: 'CM',
  },
  {
    id: 'st-luis',
    name: 'Luis Navarro',
    shortName: 'Luis',
    role: 'Color & Grooming',
    chair: 'Silla VIP',
    commissionRate: 0.5,
    serviceCommissions: {
      'srv-fade': 45,
      'srv-clasico': 45,
      'srv-combo': 50,
      'srv-barba': 50,
      'srv-facial': 55,
      'srv-cejas': 50,
      'srv-vip': 55,
      [PRODUCT_COMMISSION_KEY]: 20,
    },
    avatarBg: 'bg-[#5CC9BE]',
    initials: 'LN',
  },
];

const DEFAULT_SERVICES: BarberService[] = [
  {
    id: 'srv-fade',
    name: 'Corte Skin Fade',
    durationMin: 45,
    priceUsd: 12,
    defaultColor: 'blue',
  },
  {
    id: 'srv-clasico',
    name: 'Corte Clásico Tijera',
    durationMin: 30,
    priceUsd: 10,
    defaultColor: 'amber',
  },
  {
    id: 'srv-combo',
    name: 'Combo Corte + Barba',
    durationMin: 60,
    priceUsd: 15,
    defaultColor: 'teal',
  },
  {
    id: 'srv-barba',
    name: 'Barba + Toalla Caliente',
    durationMin: 30,
    priceUsd: 8,
    defaultColor: 'amber',
  },
  {
    id: 'srv-facial',
    name: 'Spa Facial Black Mask',
    durationMin: 45,
    priceUsd: 18,
    defaultColor: 'blue',
  },
  {
    id: 'srv-cejas',
    name: 'Cejas y Perfilado',
    durationMin: 15,
    priceUsd: 5,
    defaultColor: 'slate',
  },
  {
    id: 'srv-vip',
    name: 'Corte Ejecutivo VIP',
    durationMin: 60,
    priceUsd: 20,
    defaultColor: 'violet',
  },
];

const DEFAULT_PRODUCTS: BarberProduct[] = [
  {
    id: 'prd-pomada',
    name: 'Pomada Mate Premium 120g',
    category: 'cuidado_capilar',
    priceUsd: 8,
    costUsd: 4.5,
    stock: 14,
    minStock: 4,
  },
  {
    id: 'prd-aceite',
    name: 'Aceite de Barba Argán 30ml',
    category: 'cuidado_capilar',
    priceUsd: 10,
    costUsd: 5.5,
    stock: 9,
    minStock: 3,
  },
  {
    id: 'prd-after',
    name: 'Aftershave Refrescante',
    category: 'cuidado_capilar',
    priceUsd: 9,
    costUsd: 5,
    stock: 11,
    minStock: 3,
  },
  {
    id: 'prd-shampoo',
    name: 'Shampoo Anticaída Mentol',
    category: 'cuidado_capilar',
    priceUsd: 12,
    costUsd: 7,
    stock: 3,
    minStock: 4,
  },
  {
    id: 'prd-coca',
    name: 'Coca-Cola Lata 355ml',
    category: 'refrescos',
    priceUsd: 2,
    costUsd: 1,
    stock: 24,
    minStock: 6,
  },
  {
    id: 'prd-malta',
    name: 'Malta Polar Bien Fría',
    category: 'refrescos',
    priceUsd: 1.5,
    costUsd: 0.8,
    stock: 18,
    minStock: 6,
  },
  {
    id: 'prd-agua',
    name: 'Agua Mineral 500ml',
    category: 'refrescos',
    priceUsd: 1,
    costUsd: 0.45,
    stock: 30,
    minStock: 8,
  },
  {
    id: 'prd-monster',
    name: 'Bebida Energética 473ml',
    category: 'refrescos',
    priceUsd: 3.5,
    costUsd: 2,
    stock: 4,
    minStock: 5,
  },
  {
    id: 'prd-choco',
    name: 'Chocolate Cri-Cri / Savoy',
    category: 'chucherias',
    priceUsd: 2,
    costUsd: 1.1,
    stock: 16,
    minStock: 5,
  },
  {
    id: 'prd-snack',
    name: 'Doritos / Papitas Snack',
    category: 'chucherias',
    priceUsd: 2.5,
    costUsd: 1.3,
    stock: 12,
    minStock: 4,
  },
  {
    id: 'prd-cepillo',
    name: 'Cepillo Fade Madera Profesional',
    category: 'accesorios',
    priceUsd: 6,
    costUsd: 3,
    stock: 8,
    minStock: 3,
  },
];

function createPrincipalBranch(
  todayKey: string,
  bcvRate: number,
  overrides?: BarberHqOverrides
): BarberBranch {
  const tomorrowKey = shiftDateKey(todayKey, 1);
  const currentMonth = todayKey.slice(5, 7);

  const clients: BarberClient[] = [
    {
      id: 'cl-gabriel',
      name: 'Gabriel Rojas',
      cedula: 'V-24.815.320',
      birthDate: `1996-${currentMonth}-19`,
      phone: '0412-9360419',
      email: 'gabriel.rojas@gmail.com',
      preferredStaffId: 'st-andres',
      notes: 'Fade medio con navaja suave en nuca y cera mate.',
      pastVisits: [
        { id: 'v1', serviceName: 'Corte Skin Fade', staffName: 'Andrés', dateLabel: '06 Dic 2026', timeLabel: '11:00', priceUsd: 12 },
        { id: 'v2', serviceName: 'Combo Corte + Barba', staffName: 'Andrés', dateLabel: '22 Nov 2026', timeLabel: '17:30', priceUsd: 15 },
      ],
    },
    {
      id: 'cl-alejandro',
      name: 'Alejandro Silva',
      cedula: 'V-19.442.811',
      birthDate: '1991-04-12',
      phone: '0414-2805346',
      email: 'alejandro.silva@hotmail.com',
      preferredStaffId: 'st-carlos',
      notes: 'Corte ejecutivo a tijera sin rebajar mucho arriba.',
      pastVisits: [
        { id: 'v4', serviceName: 'Corte Clásico Tijera', staffName: 'Carlos', dateLabel: '04 Dic 2026', timeLabel: '16:00', priceUsd: 10 },
      ],
    },
    {
      id: 'cl-mateo',
      name: 'Mateo Díaz',
      cedula: 'V-26.310.904',
      birthDate: '1998-08-25',
      phone: '0424-1612544',
      email: 'mateodiaz.ccs@gmail.com',
      preferredStaffId: 'st-andres',
      notes: 'Viene cada 15 días. Prefiere horario de la mañana.',
      pastVisits: [
        { id: 'v6', serviceName: 'Combo Corte + Barba', staffName: 'Andrés', dateLabel: '01 Dic 2026', timeLabel: '09:30', priceUsd: 15 },
      ],
    },
    {
      id: 'cl-ricardo',
      name: 'Ricardo Blanco',
      cedula: 'V-21.008.764',
      birthDate: '1993-02-14',
      phone: '0412-6004528',
      email: 'rblanco.vzla@gmail.com',
      preferredStaffId: 'st-carlos',
      notes: 'Barba cuadrada con aceite de argán.',
      pastVisits: [
        { id: 'v8', serviceName: 'Barba + Toalla Caliente', staffName: 'Carlos', dateLabel: '09 Dic 2026', timeLabel: '12:00', priceUsd: 8 },
      ],
    },
    {
      id: 'cl-santiago',
      name: 'Santiago Pérez',
      cedula: 'V-27.951.203',
      birthDate: `2000-${currentMonth}-28`,
      phone: '0424-2073256',
      email: 'santiperez2000@gmail.com',
      preferredStaffId: 'st-luis',
      notes: 'Skin fade bajo + diseño de cejas.',
      pastVisits: [
        { id: 'v9', serviceName: 'Corte Ejecutivo VIP', staffName: 'Luis', dateLabel: '05 Dic 2026', timeLabel: '14:00', priceUsd: 20 },
      ],
    },
    {
      id: 'cl-daniel',
      name: 'Daniel Mendoza',
      cedula: 'V-20.119.552',
      birthDate: '1992-07-03',
      phone: '0414-3390221',
      email: 'dmendoza.ing@gmail.com',
      preferredStaffId: 'st-andres',
      notes: 'Cliente puntual, paga por Pago Móvil.',
      pastVisits: [
        { id: 'v10', serviceName: 'Corte Skin Fade', staffName: 'Andrés', dateLabel: '28 Nov 2026', timeLabel: '13:15', priceUsd: 12 },
      ],
    },
    {
      id: 'cl-diego',
      name: 'Diego Herrera',
      cedula: 'V-25.670.118',
      birthDate: '1997-11-09',
      phone: '0426-3156237',
      email: 'diego.herrera@gmail.com',
      preferredStaffId: 'st-carlos',
      notes: 'Usa pomada mate al finalizar.',
      pastVisits: [
        { id: 'v11', serviceName: 'Combo Corte + Barba', staffName: 'Carlos', dateLabel: '02 Dic 2026', timeLabel: '10:30', priceUsd: 15 },
      ],
    },
    {
      id: 'cl-sebastian',
      name: 'Sebastián Ortiz',
      cedula: 'V-28.412.690',
      birthDate: '2001-05-16',
      phone: '0412-9500658',
      email: 'sebastian.ortiz@gmail.com',
      preferredStaffId: 'st-luis',
      notes: 'Cliente nuevo recomendado por Instagram.',
      pastVisits: [
        { id: 'v12', serviceName: 'Corte Clásico Tijera', staffName: 'Luis', dateLabel: '07 Dic 2026', timeLabel: '18:00', priceUsd: 10 },
      ],
    },
  ];

  const appointments: BarberAppointment[] = [
    {
      id: 'apt-1',
      dateKey: todayKey,
      staffId: 'st-andres',
      chair: 'Silla Principal',
      clientId: 'cl-gabriel',
      clientName: 'Gabriel Rojas',
      clientPhone: '0412-9360419',
      clientCedula: 'V-24.815.320',
      clientEmail: 'gabriel.rojas@gmail.com',
      serviceId: 'srv-fade',
      serviceName: 'Corte Skin Fade',
      startMinutes: 8 * 60 + 15,
      durationMin: 45,
      priceUsd: 12,
      color: 'blue',
      status: 'completada',
      type: 'Normal',
      notes: 'Paga con Pago Móvil',
      paid: true,
      reminderSent: true,
    },
    {
      id: 'apt-2',
      dateKey: todayKey,
      staffId: 'st-andres',
      chair: 'Silla Principal',
      clientId: 'cl-mateo',
      clientName: 'Mateo Díaz',
      clientPhone: '0424-1612544',
      clientCedula: 'V-26.310.904',
      clientEmail: 'mateodiaz.ccs@gmail.com',
      serviceId: 'srv-combo',
      serviceName: 'Combo Corte + Barba',
      startMinutes: 9 * 60,
      durationMin: 60,
      priceUsd: 15,
      color: 'amber',
      status: 'completada',
      type: 'Normal',
      notes: '',
      paid: true,
      reminderSent: true,
    },
    {
      id: 'apt-3',
      dateKey: todayKey,
      staffId: 'st-carlos',
      chair: 'Silla 2',
      clientId: 'cl-alejandro',
      clientName: 'Alejandro Silva',
      clientPhone: '0414-2805346',
      clientCedula: 'V-19.442.811',
      clientEmail: 'alejandro.silva@hotmail.com',
      serviceId: 'srv-combo',
      serviceName: 'Combo Corte + Barba',
      startMinutes: 9 * 60,
      durationMin: 60,
      priceUsd: 15,
      color: 'slate',
      status: 'en_silla',
      type: 'Normal',
      notes: 'Trae referencia en foto',
      paid: false,
      reminderSent: true,
    },
    {
      id: 'apt-4',
      dateKey: todayKey,
      staffId: 'st-luis',
      chair: 'Silla VIP',
      clientId: 'cl-ricardo',
      clientName: 'Ricardo Blanco',
      clientPhone: '0412-6004528',
      clientCedula: 'V-21.008.764',
      clientEmail: 'rblanco.vzla@gmail.com',
      serviceId: 'srv-barba',
      serviceName: 'Barba + Toalla Caliente',
      startMinutes: 9 * 60,
      durationMin: 45,
      priceUsd: 8,
      color: 'amber',
      status: 'en_silla',
      type: 'Normal',
      notes: '',
      paid: false,
      reminderSent: false,
    },
    {
      id: 'apt-5',
      dateKey: todayKey,
      staffId: 'st-andres',
      chair: 'Silla Principal',
      clientId: 'cl-diego',
      clientName: 'Diego Herrera',
      clientPhone: '0426-3156237',
      clientCedula: 'V-25.670.118',
      clientEmail: 'diego.herrera@gmail.com',
      serviceId: 'srv-vip',
      serviceName: 'Corte Ejecutivo VIP',
      startMinutes: 10 * 60,
      durationMin: 60,
      priceUsd: 20,
      color: 'violet',
      status: 'en_silla',
      type: 'VIP',
      notes: 'Autorizado cortesía del dueño',
      paid: false,
      reminderSent: false,
    },
    {
      id: 'apt-6',
      dateKey: todayKey,
      staffId: 'st-carlos',
      chair: 'Silla 2',
      clientId: 'cl-daniel',
      clientName: 'Daniel Mendoza',
      clientPhone: '0414-3390221',
      clientCedula: 'V-20.119.552',
      clientEmail: 'dmendoza.ing@gmail.com',
      serviceId: 'srv-fade',
      serviceName: 'Corte Skin Fade',
      startMinutes: 10 * 60 + 15,
      durationMin: 45,
      priceUsd: 12,
      color: 'amber',
      status: 'confirmada',
      type: 'Normal',
      notes: '',
      paid: false,
      reminderSent: false,
    },
    {
      id: 'apt-7',
      dateKey: todayKey,
      staffId: 'st-luis',
      chair: 'Silla VIP',
      clientId: 'cl-santiago',
      clientName: 'Santiago Pérez',
      clientPhone: '0424-2073256',
      clientCedula: 'V-27.951.203',
      clientEmail: 'santiperez2000@gmail.com',
      serviceId: 'srv-fade',
      serviceName: 'Corte Skin Fade',
      startMinutes: 10 * 60 + 30,
      durationMin: 45,
      priceUsd: 12,
      color: 'blue',
      status: 'confirmada',
      type: 'Normal',
      notes: '',
      paid: false,
      reminderSent: false,
    },
    {
      id: 'apt-8',
      dateKey: todayKey,
      staffId: 'st-andres',
      chair: 'Silla Principal',
      clientId: 'cl-gabriel',
      clientName: 'Gabriel Rojas',
      clientPhone: '0412-9360419',
      clientCedula: 'V-24.815.320',
      clientEmail: 'gabriel.rojas@gmail.com',
      serviceId: 'srv-combo',
      serviceName: 'Combo Corte + Barba',
      startMinutes: 11 * 60 + 45,
      durationMin: 60,
      priceUsd: 15,
      color: 'teal',
      status: 'confirmada',
      type: 'VIP',
      notes: '',
      paid: false,
      reminderSent: false,
    },
    {
      id: 'apt-9',
      dateKey: todayKey,
      staffId: 'st-carlos',
      chair: 'Silla 2',
      clientId: 'cl-sebastian',
      clientName: 'Sebastián Ortiz',
      clientPhone: '0412-9500658',
      clientCedula: 'V-28.412.690',
      clientEmail: 'sebastian.ortiz@gmail.com',
      serviceId: 'srv-vip',
      serviceName: 'Corte Ejecutivo VIP',
      startMinutes: 12 * 60,
      durationMin: 60,
      priceUsd: 20,
      color: 'amber',
      status: 'confirmada',
      type: 'VIP',
      notes: 'Evento hoy en la noche',
      paid: false,
      reminderSent: false,
    },
    {
      id: 'apt-10',
      dateKey: tomorrowKey,
      staffId: 'st-carlos',
      chair: 'Silla 2',
      clientId: 'cl-ricardo',
      clientName: 'Ricardo Blanco',
      clientPhone: '0412-6004528',
      clientCedula: 'V-21.008.764',
      clientEmail: 'rblanco.vzla@gmail.com',
      serviceId: 'srv-fade',
      serviceName: 'Corte Skin Fade',
      startMinutes: 10 * 60,
      durationMin: 45,
      priceUsd: 12,
      color: 'blue',
      status: 'confirmada',
      type: 'Normal',
      notes: 'Recordar 2 horas antes',
      paid: false,
      reminderSent: false,
    },
  ];

  const notifications: BarberNotification[] = [
    {
      id: 'ntf-1',
      kind: 'solicitud',
      clientName: 'Javier Morales',
      clientPhone: '0414-9252170',
      clientCedula: 'V-22.490.118',
      clientEmail: 'javier.morales@gmail.com',
      staffId: 'st-andres',
      chair: 'Silla Principal',
      serviceId: 'srv-fade',
      serviceName: 'Corte Skin Fade',
      dateKey: todayKey,
      startMinutes: 15 * 60 + 15,
      durationMin: 45,
      priceUsd: 12,
      createdAtLabel: `${todayKey} · 15:15`,
      unread: true,
    },
    {
      id: 'ntf-2',
      kind: 'solicitud',
      clientName: 'Marco Vásquez',
      clientPhone: '0424-1116253',
      clientCedula: 'V-25.109.772',
      clientEmail: 'mvasquez@gmail.com',
      staffId: 'st-carlos',
      chair: 'Silla 2',
      serviceId: 'srv-combo',
      serviceName: 'Combo Corte + Barba',
      dateKey: todayKey,
      startMinutes: 16 * 60,
      durationMin: 60,
      priceUsd: 15,
      createdAtLabel: `${todayKey} · 16:00`,
      unread: true,
    },
    {
      id: 'ntf-3',
      kind: 'solicitud',
      clientName: 'Eduardo Castillo',
      clientPhone: '0412-2843815',
      clientCedula: 'V-18.902.331',
      clientEmail: 'ecastillo@gmail.com',
      staffId: 'st-luis',
      chair: 'Silla VIP',
      serviceId: 'srv-facial',
      serviceName: 'Spa Facial Black Mask',
      dateKey: todayKey,
      startMinutes: 17 * 60 + 30,
      durationMin: 45,
      priceUsd: 18,
      createdAtLabel: `${todayKey} · 17:30`,
      unread: true,
    },
  ];

  const dayMinus1 = shiftDateKey(todayKey, -1);
  const dayMinus3 = shiftDateKey(todayKey, -3);
  const dayMinus5 = shiftDateKey(todayKey, -5);
  const dayMinus12 = shiftDateKey(todayKey, -12);
  const dayMinus19 = shiftDateKey(todayKey, -19);

  const sales: PosSale[] = [
    {
      id: 'sale-1',
      docNumber: 'NS-1001',
      docType: 'nota_servicio',
      createdAt: `${todayKey}T09:05:00`,
      dateKey: todayKey,
      clientName: 'Gabriel Rojas',
      clientPhone: '0412-9360419',
      staffId: 'st-andres',
      staffName: 'Andrés',
      items: [
        {
          id: 'it-1',
          name: 'Corte Skin Fade',
          qty: 1,
          priceUsd: 12,
          discountPct: 0,
          serviceId: 'srv-fade',
          commissionPct: 50,
        },
        {
          id: 'it-1b',
          name: 'Malta Polar Bien Fría',
          qty: 1,
          priceUsd: 1.5,
          discountPct: 0,
          productId: 'prd-malta',
          isProduct: true,
          commissionPct: 15,
        },
      ],
      nominalUsd: 13.5,
      totalUsd: 13.5,
      barberCommissionUsd: 6.23,
      shopNetUsd: 7.27,
      bcvRate,
      totalBs: Math.round(13.5 * bcvRate * 100) / 100,
      paymentMethod: 'pago_movil',
      appointmentId: 'apt-1',
      cashierRole: 'Caja',
    },
    {
      id: 'sale-2',
      docNumber: 'NS-1002',
      docType: 'nota_servicio',
      createdAt: `${todayKey}T10:02:00`,
      dateKey: todayKey,
      clientName: 'Mateo Díaz',
      clientPhone: '0424-1612544',
      staffId: 'st-andres',
      staffName: 'Andrés',
      items: [
        {
          id: 'it-2',
          name: 'Combo Corte + Barba',
          qty: 1,
          priceUsd: 15,
          discountPct: 0,
          serviceId: 'srv-combo',
          commissionPct: 55,
        },
        {
          id: 'it-3',
          name: 'Pomada Mate Premium 120g',
          qty: 1,
          priceUsd: 8,
          discountPct: 0,
          productId: 'prd-pomada',
          isProduct: true,
          commissionPct: 15,
        },
      ],
      nominalUsd: 23,
      totalUsd: 23,
      barberCommissionUsd: 9.45,
      shopNetUsd: 13.55,
      bcvRate,
      totalBs: Math.round(23 * bcvRate * 100) / 100,
      paymentMethod: 'efectivo_usd',
      appointmentId: 'apt-2',
      cashierRole: 'Caja',
    },
    {
      id: 'sale-3',
      docNumber: 'COR-1003',
      docType: 'cortesia',
      createdAt: `${todayKey}T10:40:00`,
      dateKey: todayKey,
      clientName: 'Invitado Dirección VIP',
      clientPhone: '0412-9001122',
      staffId: 'st-carlos',
      staffName: 'Carlos',
      items: [
        {
          id: 'it-4',
          name: 'Corte Ejecutivo VIP',
          qty: 1,
          priceUsd: 20,
          discountPct: 0,
          serviceId: 'srv-vip',
          commissionPct: 50,
        },
      ],
      nominalUsd: 20,
      totalUsd: 0,
      barberCommissionUsd: 10,
      shopNetUsd: -10,
      bcvRate,
      totalBs: 0,
      paymentMethod: 'cortesia',
      courtesyReason: 'Cortesía autorizada por el dueño (50% comisión barbero)',
      cashierRole: 'Caja',
    },
    {
      id: 'sale-4',
      docNumber: 'NS-0998',
      docType: 'nota_servicio',
      createdAt: `${dayMinus1}T16:15:00`,
      dateKey: dayMinus1,
      clientName: 'Daniel Mendoza',
      clientPhone: '0414-3390221',
      staffId: 'st-carlos',
      staffName: 'Carlos',
      items: [
        { id: 'it-5', name: 'Corte Skin Fade', qty: 1, priceUsd: 12, discountPct: 0, serviceId: 'srv-fade', commissionPct: 45 },
        { id: 'it-6', name: 'Coca-Cola Lata 355ml', qty: 1, priceUsd: 2, discountPct: 0, productId: 'prd-coca', isProduct: true, commissionPct: 15 },
      ],
      nominalUsd: 14,
      totalUsd: 14,
      barberCommissionUsd: 5.7,
      shopNetUsd: 8.3,
      bcvRate,
      totalBs: Math.round(14 * bcvRate * 100) / 100,
      paymentMethod: 'zelle_binance',
      cashierRole: 'Caja',
    },
    {
      id: 'sale-5',
      docNumber: 'NS-0994',
      docType: 'nota_servicio',
      createdAt: `${dayMinus3}T14:20:00`,
      dateKey: dayMinus3,
      clientName: 'Santiago Pérez',
      clientPhone: '0424-2073256',
      staffId: 'st-luis',
      staffName: 'Luis',
      items: [
        { id: 'it-7', name: 'Spa Facial Black Mask', qty: 1, priceUsd: 18, discountPct: 0, serviceId: 'srv-facial', commissionPct: 55 },
        { id: 'it-8', name: 'Aceite de Barba Argán 30ml', qty: 1, priceUsd: 10, discountPct: 0, productId: 'prd-aceite', isProduct: true, commissionPct: 20 },
      ],
      nominalUsd: 28,
      totalUsd: 28,
      barberCommissionUsd: 11.9,
      shopNetUsd: 16.1,
      bcvRate,
      totalBs: Math.round(28 * bcvRate * 100) / 100,
      paymentMethod: 'punto',
      cashierRole: 'Caja',
    },
    {
      id: 'sale-6',
      docNumber: 'NS-0991',
      docType: 'nota_servicio',
      createdAt: `${dayMinus5}T17:45:00`,
      dateKey: dayMinus5,
      clientName: 'Ricardo Blanco',
      clientPhone: '0412-6004528',
      staffId: 'st-luis',
      staffName: 'Luis',
      items: [
        { id: 'it-9', name: 'Combo Corte + Barba', qty: 2, priceUsd: 15, discountPct: 0, serviceId: 'srv-combo', commissionPct: 50 },
      ],
      nominalUsd: 30,
      totalUsd: 30,
      barberCommissionUsd: 15,
      shopNetUsd: 15,
      bcvRate,
      totalBs: Math.round(30 * bcvRate * 100) / 100,
      paymentMethod: 'pago_movil',
      cashierRole: 'Caja',
    },
    {
      id: 'sale-7',
      docNumber: 'NS-0982',
      docType: 'nota_servicio',
      createdAt: `${dayMinus12}T11:30:00`,
      dateKey: dayMinus12,
      clientName: 'Alejandro Silva',
      clientPhone: '0414-2805346',
      staffId: 'st-andres',
      staffName: 'Andrés',
      items: [
        { id: 'it-10', name: 'Corte Ejecutivo VIP', qty: 1, priceUsd: 20, discountPct: 0, serviceId: 'srv-vip', commissionPct: 55 },
        { id: 'it-11', name: 'Chocolate Cri-Cri / Savoy', qty: 2, priceUsd: 2, discountPct: 0, productId: 'prd-choco', isProduct: true, commissionPct: 15 },
      ],
      nominalUsd: 24,
      totalUsd: 24,
      barberCommissionUsd: 11.6,
      shopNetUsd: 12.4,
      bcvRate,
      totalBs: Math.round(24 * bcvRate * 100) / 100,
      paymentMethod: 'otros',
      cashierRole: 'Caja',
    },
    {
      id: 'sale-8',
      docNumber: 'NS-0975',
      docType: 'nota_servicio',
      createdAt: `${dayMinus19}T15:10:00`,
      dateKey: dayMinus19,
      clientName: 'Diego Herrera',
      clientPhone: '0426-3156237',
      staffId: 'st-carlos',
      staffName: 'Carlos',
      items: [
        { id: 'it-12', name: 'Corte Skin Fade', qty: 1, priceUsd: 12, discountPct: 0, serviceId: 'srv-fade', commissionPct: 45 },
      ],
      nominalUsd: 12,
      totalUsd: 12,
      barberCommissionUsd: 5.4,
      shopNetUsd: 6.6,
      bcvRate,
      totalBs: Math.round(12 * bcvRate * 100) / 100,
      paymentMethod: 'efectivo_usd',
      cashierRole: 'Caja',
    },
  ];

  const sampleChairAppt = appointments.find((a) => a.status === 'en_silla' && !a.paid);
  const sampleDrink =
    DEFAULT_PRODUCTS.find((p) => p.category === 'refrescos') ?? DEFAULT_PRODUCTS[0];
  const sampleStaff = sampleChairAppt
    ? DEFAULT_STAFF_PRINCIPAL.find((s) => s.id === sampleChairAppt.staffId) ?? DEFAULT_STAFF_PRINCIPAL[0]
    : DEFAULT_STAFF_PRINCIPAL[0];
  const pendingConsumptions: ChairConsumptionItem[] =
    sampleChairAppt && sampleDrink
      ? [
          {
            id: `cc-seed-${sampleChairAppt.id}`,
            appointmentId: sampleChairAppt.id,
            staffId: sampleStaff.id,
            staffName: sampleStaff.shortName,
            clientName: sampleChairAppt.clientName,
            productId: sampleDrink.id,
            productName: sampleDrink.name,
            qty: 1,
            unitPriceUsd: sampleDrink.priceUsd,
            status: 'pendiente_caja',
            addedByRole: 'barber',
            createdAt: new Date().toISOString(),
          },
        ]
      : [];

  return {
    id: 'br-principal',
    name: overrides?.shopName?.trim() || 'Sede Principal · Las Mercedes',
    zone: overrides?.shopZone?.trim() || 'Las Mercedes, Caracas',
    address: overrides?.shopZone?.trim() || 'Calle París con Trinidad, Local 4, Las Mercedes',
    city: 'Caracas',
    state: 'Miranda',
    openingHours: 'Lun a Dom · 9:00 a.m. – 8:00 p.m.',
    phone: overrides?.shopPhone?.trim() || '0412-0003344',
    managerName: 'Miguel Ollarves',
    staff: DEFAULT_STAFF_PRINCIPAL,
    services: DEFAULT_SERVICES,
    products: DEFAULT_PRODUCTS,
    appointments,
    notifications,
    clients,
    sales,
    pendingConsumptions,
  };
}

function createChacaoBranch(todayKey: string, bcvRate: number): BarberBranch {
  const chacaoStaff: BarberStaff[] = [
    {
      id: 'st-miguel-ch',
      name: 'Miguel Zambrano',
      shortName: 'Miguel',
      role: 'Director Creativo',
      chair: 'Silla 1',
      commissionRate: 0.5,
      serviceCommissions: {
        'srv-fade': 50,
        'srv-clasico': 50,
        'srv-combo': 50,
        'srv-barba': 50,
        'srv-facial': 50,
        'srv-cejas': 50,
        'srv-vip': 55,
        [PRODUCT_COMMISSION_KEY]: 15,
      },
      avatarBg: 'bg-[#8B5CF6]',
      initials: 'MZ',
    },
    {
      id: 'st-raul-ch',
      name: 'Raúl Acosta',
      shortName: 'Raúl',
      role: 'Fade Specialist',
      chair: 'Silla 2',
      commissionRate: 0.45,
      serviceCommissions: {
        'srv-fade': 45,
        'srv-clasico': 45,
        'srv-combo': 50,
        'srv-barba': 45,
        'srv-facial': 45,
        'srv-cejas': 50,
        'srv-vip': 50,
        [PRODUCT_COMMISSION_KEY]: 15,
      },
      avatarBg: 'bg-[#4F7CF7]',
      initials: 'RA',
    },
  ];

  const dayMinus2 = shiftDateKey(todayKey, -2);
  const dayMinus8 = shiftDateKey(todayKey, -8);

  return {
    id: 'br-chacao',
    name: 'Sucursal Chacao · C.C. Sambil',
    zone: 'Chacao, Av. Libertador, Caracas',
    phone: '0414-8829911',
    managerName: 'Valeria Gómez',
    staff: chacaoStaff,
    services: DEFAULT_SERVICES,
    products: DEFAULT_PRODUCTS.map((p) => ({ ...p, stock: Math.max(3, p.stock - 2) })),
    clients: [
      {
        id: 'cl-ch-1',
        name: 'Fernando León',
        cedula: 'V-22.301.490',
        birthDate: '1994-09-10',
        phone: '0414-7712233',
        email: 'fernandoleon@gmail.com',
        preferredStaffId: 'st-miguel-ch',
        notes: 'Fade alto y perfilado clásico.',
        pastVisits: [
          { id: 'vch1', serviceName: 'Corte Skin Fade', staffName: 'Miguel', dateLabel: 'Hoy', timeLabel: '09:15', priceUsd: 12 },
        ],
      },
      {
        id: 'cl-ch-2',
        name: 'Andrés Salcedo',
        cedula: 'V-25.881.012',
        birthDate: '1999-03-21',
        phone: '0424-6631100',
        email: 'asalcedo@gmail.com',
        preferredStaffId: 'st-raul-ch',
        notes: 'Cliente fijo quincenal.',
        pastVisits: [],
      },
      {
        id: 'cl-ch-3',
        name: 'Mauricio Peña',
        cedula: 'V-18.712.905',
        birthDate: '1988-11-30',
        phone: '0412-3014499',
        email: 'mpena@gmail.com',
        preferredStaffId: 'st-miguel-ch',
        notes: 'Pide siempre agua mineral fría.',
        pastVisits: [],
      },
    ],
    appointments: [
      {
        id: 'apt-ch-1',
        dateKey: todayKey,
        staffId: 'st-miguel-ch',
        chair: 'Silla 1',
        clientId: 'cl-ch-1',
        clientName: 'Fernando León',
        clientPhone: '0414-7712233',
        serviceId: 'srv-fade',
        serviceName: 'Corte Skin Fade',
        startMinutes: 9 * 60,
        durationMin: 45,
        priceUsd: 12,
        color: 'blue',
        status: 'completada',
        type: 'Normal',
        notes: '',
        paid: true,
        reminderSent: true,
      },
      {
        id: 'apt-ch-2',
        dateKey: todayKey,
        staffId: 'st-raul-ch',
        chair: 'Silla 2',
        clientId: 'cl-ch-2',
        clientName: 'Andrés Salcedo',
        clientPhone: '0424-6631100',
        serviceId: 'srv-combo',
        serviceName: 'Combo Corte + Barba',
        startMinutes: 10 * 60,
        durationMin: 60,
        priceUsd: 15,
        color: 'teal',
        status: 'en_silla',
        type: 'Normal',
        notes: '',
        paid: false,
      },
    ],
    notifications: [
      {
        id: 'ntf-ch-1',
        kind: 'solicitud',
        clientName: 'Mauricio Peña',
        clientPhone: '0412-3014499',
        staffId: 'st-miguel-ch',
        chair: 'Silla 1',
        serviceId: 'srv-vip',
        serviceName: 'Corte Ejecutivo VIP',
        dateKey: todayKey,
        startMinutes: 14 * 60,
        durationMin: 60,
        priceUsd: 20,
        createdAtLabel: `${todayKey} · 14:00`,
        unread: true,
      },
    ],
    sales: [
      {
        id: 'sale-ch-1',
        docNumber: 'NS-2001',
        docType: 'nota_servicio',
        createdAt: `${todayKey}T09:50:00`,
        dateKey: todayKey,
        clientName: 'Fernando León',
        clientPhone: '0414-7712233',
        staffId: 'st-miguel-ch',
        staffName: 'Miguel',
        items: [
          { id: 'itch-1', name: 'Corte Skin Fade', qty: 1, priceUsd: 12, discountPct: 0, serviceId: 'srv-fade', commissionPct: 50 },
        ],
        nominalUsd: 12,
        totalUsd: 12,
        barberCommissionUsd: 6,
        shopNetUsd: 6,
        bcvRate,
        totalBs: Math.round(12 * bcvRate * 100) / 100,
        paymentMethod: 'efectivo_usd',
        appointmentId: 'apt-ch-1',
        cashierRole: 'Caja',
      },
      {
        id: 'sale-ch-2',
        docNumber: 'NS-1992',
        docType: 'nota_servicio',
        createdAt: `${dayMinus2}T15:30:00`,
        dateKey: dayMinus2,
        clientName: 'Andrés Salcedo',
        clientPhone: '0424-6631100',
        staffId: 'st-raul-ch',
        staffName: 'Raúl',
        items: [
          { id: 'itch-2', name: 'Combo Corte + Barba', qty: 1, priceUsd: 15, discountPct: 0, serviceId: 'srv-combo', commissionPct: 50 },
          { id: 'itch-3', name: 'Pomada Mate Premium 120g', qty: 1, priceUsd: 8, discountPct: 0, productId: 'prd-pomada', isProduct: true, commissionPct: 15 },
        ],
        nominalUsd: 23,
        totalUsd: 23,
        barberCommissionUsd: 8.7,
        shopNetUsd: 14.3,
        bcvRate,
        totalBs: Math.round(23 * bcvRate * 100) / 100,
        paymentMethod: 'pago_movil',
        cashierRole: 'Caja',
      },
      {
        id: 'sale-ch-3',
        docNumber: 'NS-1980',
        docType: 'nota_servicio',
        createdAt: `${dayMinus8}T12:15:00`,
        dateKey: dayMinus8,
        clientName: 'Mauricio Peña',
        clientPhone: '0412-3014499',
        staffId: 'st-miguel-ch',
        staffName: 'Miguel',
        items: [
          { id: 'itch-4', name: 'Corte Ejecutivo VIP', qty: 1, priceUsd: 20, discountPct: 0, serviceId: 'srv-vip', commissionPct: 55 },
        ],
        nominalUsd: 20,
        totalUsd: 20,
        barberCommissionUsd: 11,
        shopNetUsd: 9,
        bcvRate,
        totalBs: Math.round(20 * bcvRate * 100) / 100,
        paymentMethod: 'punto',
        cashierRole: 'Caja',
      },
    ],
    pendingConsumptions: [],
  };
}

export function createNewBranch(params: {
  name: string;
  zone: string;
  address?: string;
  city?: string;
  state?: string;
  openingHours?: string;
  phone: string;
  managerName: string;
  barberNames: string[];
}): BarberBranch {
  const cleanBarbers = params.barberNames
    .map((n) => n.trim())
    .filter(Boolean);
  const avatarPalette = ['bg-[#4F7CF7]', 'bg-[#F2B84B]', 'bg-[#5CC9BE]', 'bg-[#8B5CF6]'];
  const staff: BarberStaff[] = (cleanBarbers.length > 0 ? cleanBarbers : ['Barbero Principal']).map(
    (fullName, idx) => {
      const parts = fullName.split(/\s+/);
      const shortName = parts[0] || `Barbero ${idx + 1}`;
      const initials = parts
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('')
        .padEnd(2, 'B');
      return {
        id: `st-br-${Date.now()}-${idx}`,
        name: fullName,
        shortName,
        role: idx === 0 ? 'Master Barber' : 'Estilista Barber',
        chair: idx === 0 ? 'Silla Principal' : `Silla ${idx + 1}`,
        commissionRate: 0.5,
        serviceCommissions: {
          'srv-fade': 50,
          'srv-clasico': 50,
          'srv-combo': 50,
          'srv-barba': 50,
          'srv-facial': 45,
          'srv-cejas': 50,
          'srv-vip': 55,
          [PRODUCT_COMMISSION_KEY]: 15,
        },
        avatarBg: avatarPalette[idx % avatarPalette.length],
        initials,
      };
    }
  );

  return {
    id: `br-${Date.now()}`,
    name: params.name.trim() || 'Nueva Sucursal',
    zone: params.zone.trim() || 'Caracas, Venezuela',
    address: params.address?.trim() || params.zone.trim() || '',
    city: params.city?.trim() || 'Caracas',
    state: params.state?.trim() || 'Distrito Capital',
    openingHours: params.openingHours?.trim() || 'Lun a Dom · 9:00 a.m. – 8:00 p.m.',
    phone: params.phone.trim() || '0412-0000000',
    managerName: params.managerName.trim() || 'Encargado General',
    staff,
    services: DEFAULT_SERVICES.map((s) => ({ ...s })),
    products: DEFAULT_PRODUCTS.map((p) => ({ ...p })),
    appointments: [],
    notifications: [],
    clients: [],
    sales: [],
    pendingConsumptions: [],
  };
}

export function createInitialBarberOfficeState(overrides?: BarberHqOverrides): BarberOfficeState {
  const todayKey = formatDateKey(new Date());
  const bcvRate = DEFAULT_BCV_RATE;
  const principal = createPrincipalBranch(todayKey, bcvRate, overrides);
  const chacao = createChacaoBranch(todayKey, bcvRate);

  return {
    brandName: 'BARBER OFFICE PRO',
    slogan: 'El software administrativo profesional para barberías',
    rif: 'J-50123456-7',
    primaryColor: '#D4AF37',
    phone: overrides?.shopPhone?.trim() || principal.phone,
    email: 'contacto@barberoffice.pro',
    address: overrides?.shopZone?.trim() || principal.zone,
    bcvRate,
    activeBranchId: principal.id,
    branches: [principal, chacao],
  };
}

function getStorageKey(storageSuffix: string): string {
  return `maom_barber_office_pro_v1_${storageSuffix || 'default'}`;
}

function normalizeBranch(branch: Partial<BarberBranch>, fallback: BarberBranch): BarberBranch {
  const staff = (branch.staff ?? fallback.staff).map((st, idx) => {
    const def = fallback.staff[idx] ?? fallback.staff[0];
    return {
      ...def,
      ...st,
      serviceCommissions: {
        ...def.serviceCommissions,
        ...(st.serviceCommissions ?? {}),
      },
    };
  });

  const products = (branch.products ?? fallback.products).map((p) => ({
    ...p,
    category: p.category ?? 'cuidado_capilar',
    costUsd: Number.isFinite(p.costUsd) ? p.costUsd : Math.round(p.priceUsd * 0.55 * 100) / 100,
    minStock: Number.isFinite(p.minStock) ? p.minStock : 3,
  }));

  const clients = (branch.clients ?? fallback.clients).map((cl) => ({
    ...cl,
    cedula: cl.cedula ?? '',
    birthDate: cl.birthDate ?? '',
    email: cl.email ?? '',
  }));

  const sales = (branch.sales ?? fallback.sales).map((sale, idx) => {
    const st = staff.find((s) => s.id === sale.staffId) ?? staff[0];
    const split = computeSaleCommissionSplit(sale.items, st, sale.paymentMethod);
    return {
      ...sale,
      docNumber: sale.docNumber ?? `NS-${1000 + idx}`,
      docType: sale.docType ?? (sale.paymentMethod === 'cortesia' ? 'cortesia' : 'nota_servicio'),
      nominalUsd: Number.isFinite(sale.nominalUsd) ? sale.nominalUsd : split.nominalUsd,
      barberCommissionUsd: Number.isFinite(sale.barberCommissionUsd)
        ? sale.barberCommissionUsd
        : split.barberCommissionUsd,
      shopNetUsd: Number.isFinite(sale.shopNetUsd) ? sale.shopNetUsd : split.shopNetUsd,
    };
  });

  return {
    ...fallback,
    ...branch,
    staff,
    products,
    clients,
    sales,
    pendingConsumptions: Array.isArray(branch.pendingConsumptions)
      ? branch.pendingConsumptions
      : [],
  };
}

export function loadBarberOfficeState(
  storageSuffix: string,
  overrides?: BarberHqOverrides
): BarberOfficeState {
  const fallback = createInitialBarberOfficeState(overrides);
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(getStorageKey(storageSuffix));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<BarberOfficeState>;

    const branches = (parsed.branches && parsed.branches.length > 0
      ? parsed.branches
      : fallback.branches
    ).map((br, idx) => {
      const def = fallback.branches[idx] ?? fallback.branches[0];
      const normalized = normalizeBranch(br, def);
      if (idx === 0) {
        return {
          ...normalized,
          name: overrides?.shopName?.trim() || normalized.name,
          phone: overrides?.shopPhone?.trim() || normalized.phone,
          zone: overrides?.shopZone?.trim() || normalized.zone,
        };
      }
      return normalized;
    });

    const activeBranchId = branches.some((b) => b.id === parsed.activeBranchId)
      ? (parsed.activeBranchId as string)
      : branches[0].id;

    return {
      brandName:
        typeof parsed.brandName === 'string' && parsed.brandName.trim()
          ? parsed.brandName.trim()
          : 'BARBER OFFICE PRO',
      slogan:
        typeof parsed.slogan === 'string' && parsed.slogan.trim()
          ? parsed.slogan.trim()
          : 'El software administrativo profesional para barberías',
      rif: typeof parsed.rif === 'string' ? parsed.rif : fallback.rif,
      logoUrl: typeof parsed.logoUrl === 'string' ? parsed.logoUrl : '',
      primaryColor:
        typeof parsed.primaryColor === 'string' && parsed.primaryColor.trim()
          ? parsed.primaryColor.trim()
          : '#D4AF37',
      phone: typeof parsed.phone === 'string' ? parsed.phone : fallback.phone,
      email: typeof parsed.email === 'string' ? parsed.email : fallback.email,
      address: typeof parsed.address === 'string' ? parsed.address : fallback.address,
      bcvRate:
        typeof parsed.bcvRate === 'number' && parsed.bcvRate > 100
          ? parsed.bcvRate
          : DEFAULT_BCV_RATE,
      activeBranchId,
      branches,
    };
  } catch {
    return fallback;
  }
}

export function saveBarberOfficeState(storageSuffix: string, state: BarberOfficeState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(storageSuffix), JSON.stringify(state));
  } catch {
    // ignore quota error
  }
}

export function resetBarberOfficeState(
  storageSuffix: string,
  overrides?: BarberHqOverrides
): BarberOfficeState {
  const fresh = createInitialBarberOfficeState(overrides);
  saveBarberOfficeState(storageSuffix, fresh);
  return fresh;
}
