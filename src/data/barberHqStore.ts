import { DEFAULT_BCV_RATE } from '../utils/bcvRate.ts';

export type AppointmentColor = 'blue' | 'amber' | 'teal' | 'slate' | 'violet';
export type AppointmentStatus = 'confirmada' | 'en_silla' | 'completada' | 'no_asistio';
export type AppointmentType = 'Normal' | 'VIP' | 'Bloqueo';
export type PaymentMethod = 'efectivo_usd' | 'pago_movil' | 'zelle_binance' | 'punto';

export const PRODUCT_COMMISSION_KEY = '__products__';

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
  priceUsd: number;
  stock: number;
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
  isProduct?: boolean;
  commissionPct?: number;
}

export interface PosSale {
  id: string;
  createdAt: string;
  dateKey: string;
  clientName: string;
  clientPhone: string;
  staffId: string;
  staffName: string;
  items: PosSaleItem[];
  totalUsd: number;
  barberCommissionUsd: number;
  shopNetUsd: number;
  bcvRate: number;
  totalBs: number;
  paymentMethod: PaymentMethod;
  appointmentId?: string;
}

export interface BarberHqState {
  shopName: string;
  shopPhone: string;
  shopZone: string;
  bcvRate: number;
  staff: BarberStaff[];
  services: BarberService[];
  products: BarberProduct[];
  appointments: BarberAppointment[];
  notifications: BarberNotification[];
  clients: BarberClient[];
  sales: PosSale[];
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
    blockCls:
      'bg-[#4F7CF7] text-white border-[#3B68E8] shadow-xs shadow-[#4F7CF7]/25',
    dotCls: 'bg-[#4F7CF7]',
    hex: '#4F7CF7',
  },
  amber: {
    label: 'Dorado Barber',
    blockCls:
      'bg-[#F2B84B] text-[#2A1C04] border-[#DDA02C] shadow-xs shadow-[#F2B84B]/25',
    dotCls: 'bg-[#F2B84B]',
    hex: '#F2B84B',
  },
  teal: {
    label: 'Menta Spa',
    blockCls:
      'bg-[#5CC9BE] text-[#092C29] border-[#43B2A7] shadow-xs shadow-[#5CC9BE]/25',
    dotCls: 'bg-[#5CC9BE]',
    hex: '#5CC9BE',
  },
  slate: {
    label: 'Gris Bloqueo',
    blockCls:
      'bg-[#94A3B8] text-white border-[#78889E] shadow-xs',
    dotCls: 'bg-[#94A3B8]',
    hex: '#94A3B8',
  },
  violet: {
    label: 'VIP Morado',
    blockCls:
      'bg-[#8B5CF6] text-white border-[#7C3AED] shadow-xs shadow-[#8B5CF6]/25',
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
    badgeCls:
      'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  },
  en_silla: {
    label: 'En silla',
    badgeCls:
      'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300',
  },
  completada: {
    label: 'Completada',
    badgeCls:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  },
  no_asistio: {
    label: 'No asistió',
    badgeCls:
      'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
  },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  efectivo_usd: 'Efectivo USD ($)',
  pago_movil: 'Pago Móvil (Bs)',
  zelle_binance: 'Zelle / Binance USDT',
  punto: 'Punto de Venta',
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

export function computeSaleCommissionSplit(
  items: PosSaleItem[],
  staff: BarberStaff
): { totalUsd: number; barberCommissionUsd: number; shopNetUsd: number } {
  const totalUsd = computeSaleTotalUsd(items);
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
  const shopNetUsd = Math.max(0, Math.round((totalUsd - barberCommissionUsd) * 100) / 100);
  return { totalUsd, barberCommissionUsd, shopNetUsd };
}

export interface BarberLiveMetrics {
  status: 'en_silla' | 'disponible';
  activeClientName?: string;
  activeServiceName?: string;
  cutsCount: number;
  completedCount: number;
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
            : computeSaleCommissionSplit(s.items, staff).barberCommissionUsd),
        0
      ) * 100
    ) / 100;

  return {
    status: active ? 'en_silla' : 'disponible',
    activeClientName: active?.clientName,
    activeServiceName: active?.serviceName,
    cutsCount: barberApts.length,
    completedCount,
    salesUsd,
    commissionUsd,
  };
}

const DEFAULT_STAFF: BarberStaff[] = [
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
    name: 'Paquete Imperial VIP',
    durationMin: 90,
    priceUsd: 25,
    defaultColor: 'violet',
  },
];

const DEFAULT_PRODUCTS: BarberProduct[] = [
  { id: 'prd-pomada', name: 'Pomada Mate Premium', priceUsd: 8, stock: 14 },
  { id: 'prd-aceite', name: 'Aceite de Barba', priceUsd: 10, stock: 9 },
  { id: 'prd-after', name: 'Aftershave Refrescante', priceUsd: 9, stock: 11 },
  { id: 'prd-shampoo', name: 'Shampoo Anticaída', priceUsd: 12, stock: 7 },
];

export function createInitialBarberHqState(overrides?: BarberHqOverrides): BarberHqState {
  const todayKey = formatDateKey(new Date());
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
        { id: 'v3', serviceName: 'Corte Skin Fade', staffName: 'Andrés', dateLabel: '08 Nov 2026', timeLabel: '10:30', priceUsd: 12 },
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
        { id: 'v5', serviceName: 'Barba + Toalla Caliente', staffName: 'Carlos', dateLabel: '19 Nov 2026', timeLabel: '15:15', priceUsd: 8 },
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
        { id: 'v7', serviceName: 'Spa Facial Black Mask', staffName: 'Luis', dateLabel: '15 Nov 2026', timeLabel: '11:45', priceUsd: 18 },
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
        { id: 'v9', serviceName: 'Paquete Imperial VIP', staffName: 'Luis', dateLabel: '05 Dic 2026', timeLabel: '14:00', priceUsd: 25 },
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
      serviceId: 'srv-clasico',
      serviceName: 'Corte + Cejas',
      startMinutes: 9 * 60,
      durationMin: 60,
      priceUsd: 15,
      color: 'amber',
      status: 'completada',
      type: 'Normal',
      notes: '',
      paid: true,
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
      serviceName: 'Barba Toalla Caliente',
      startMinutes: 9 * 60,
      durationMin: 45,
      priceUsd: 8,
      color: 'amber',
      status: 'en_silla',
      type: 'Normal',
      notes: '',
      paid: false,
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
      serviceId: 'srv-combo',
      serviceName: 'Combo Imperial',
      startMinutes: 10 * 60,
      durationMin: 60,
      priceUsd: 15,
      color: 'teal',
      status: 'confirmada',
      type: 'VIP',
      notes: 'Prefiere música baja',
      paid: false,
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
      serviceName: 'Skin Fade + Diseño',
      startMinutes: 10 * 60 + 30,
      durationMin: 45,
      priceUsd: 12,
      color: 'blue',
      status: 'confirmada',
      type: 'Normal',
      notes: '',
      paid: false,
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
      serviceName: 'Ritual Barba VIP',
      startMinutes: 11 * 60 + 45,
      durationMin: 60,
      priceUsd: 15,
      color: 'teal',
      status: 'confirmada',
      type: 'VIP',
      notes: '',
      paid: false,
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
      serviceName: 'Paquete Imperial VIP',
      startMinutes: 12 * 60,
      durationMin: 60,
      priceUsd: 25,
      color: 'amber',
      status: 'confirmada',
      type: 'VIP',
      notes: 'Evento hoy en la noche',
      paid: false,
    },
    {
      id: 'apt-10',
      dateKey: todayKey,
      staffId: 'st-andres',
      chair: 'Silla Principal',
      clientId: 'cl-mateo',
      clientName: 'Luisito Gómez',
      clientPhone: '0412-2279190',
      clientCedula: 'V-23.771.402',
      clientEmail: 'luisito.gomez@gmail.com',
      serviceId: 'srv-facial',
      serviceName: 'Spa Facial Black Mask',
      startMinutes: 13 * 60,
      durationMin: 60,
      priceUsd: 18,
      color: 'blue',
      status: 'confirmada',
      type: 'Normal',
      notes: '',
      paid: false,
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
    {
      id: 'ntf-4',
      kind: 'movida',
      clientName: 'Ricardo Blanco',
      clientPhone: '0412-6004528',
      clientCedula: 'V-21.008.764',
      clientEmail: 'rblanco.vzla@gmail.com',
      staffId: 'st-carlos',
      chair: 'Silla 2',
      serviceId: 'srv-barba',
      serviceName: 'Barba + Toalla Caliente (30m)',
      dateKey: tomorrowKey,
      startMinutes: 11 * 60 + 15,
      durationMin: 30,
      priceUsd: 8,
      createdAtLabel: `${tomorrowKey} · 11:15`,
      unread: false,
    },
    {
      id: 'ntf-5',
      kind: 'solicitud',
      clientName: 'Sofía (Regalo Padre)',
      clientPhone: '0424-1727727',
      clientCedula: 'V-24.001.889',
      clientEmail: 'sofia.regalos@gmail.com',
      staffId: 'st-luis',
      chair: 'Silla VIP',
      serviceId: 'srv-vip',
      serviceName: 'Paquete Imperial VIP',
      dateKey: tomorrowKey,
      startMinutes: 12 * 60,
      durationMin: 90,
      priceUsd: 25,
      createdAtLabel: `${tomorrowKey} · 12:00`,
      unread: false,
    },
  ];

  const bcvRate = DEFAULT_BCV_RATE;
  const sales: PosSale[] = [
    {
      id: 'sale-1',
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
      ],
      totalUsd: 12,
      barberCommissionUsd: 6,
      shopNetUsd: 6,
      bcvRate,
      totalBs: Math.round(12 * bcvRate * 100) / 100,
      paymentMethod: 'pago_movil',
      appointmentId: 'apt-1',
    },
    {
      id: 'sale-2',
      createdAt: `${todayKey}T10:02:00`,
      dateKey: todayKey,
      clientName: 'Mateo Díaz',
      clientPhone: '0424-1612544',
      staffId: 'st-andres',
      staffName: 'Andrés',
      items: [
        {
          id: 'it-2',
          name: 'Corte + Cejas',
          qty: 1,
          priceUsd: 15,
          discountPct: 0,
          serviceId: 'srv-clasico',
          commissionPct: 50,
        },
        {
          id: 'it-3',
          name: 'Pomada Mate Premium',
          qty: 1,
          priceUsd: 8,
          discountPct: 0,
          isProduct: true,
          commissionPct: 15,
        },
      ],
      totalUsd: 23,
      barberCommissionUsd: 8.7,
      shopNetUsd: 14.3,
      bcvRate,
      totalBs: Math.round(23 * bcvRate * 100) / 100,
      paymentMethod: 'efectivo_usd',
      appointmentId: 'apt-2',
    },
  ];

  return {
    shopName: overrides?.shopName?.trim() || 'Barbería Imperial VIP',
    shopPhone: overrides?.shopPhone?.trim() || '0412-0003344',
    shopZone: overrides?.shopZone?.trim() || 'Las Mercedes, Caracas',
    bcvRate,
    staff: DEFAULT_STAFF,
    services: DEFAULT_SERVICES,
    products: DEFAULT_PRODUCTS,
    appointments,
    notifications,
    clients,
    sales,
  };
}

function getStorageKey(storageSuffix: string): string {
  return `maom_barber_hq_v2_${storageSuffix || 'default'}`;
}

export function loadBarberHqState(
  storageSuffix: string,
  overrides?: BarberHqOverrides
): BarberHqState {
  const fallback = createInitialBarberHqState(overrides);
  if (typeof window === 'undefined') return fallback;

  try {
    const raw =
      window.localStorage.getItem(getStorageKey(storageSuffix)) ??
      window.localStorage.getItem(`maom_barber_hq_v1_${storageSuffix || 'default'}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<BarberHqState>;

    const staff = (parsed.staff ?? fallback.staff).map((st, idx) => {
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

    const clients = (parsed.clients ?? fallback.clients).map((cl) => ({
      ...cl,
      cedula: cl.cedula ?? '',
      birthDate: cl.birthDate ?? '',
      email: cl.email ?? '',
    }));

    const sales = (parsed.sales ?? fallback.sales).map((sale) => {
      if (
        Number.isFinite(sale.barberCommissionUsd) &&
        Number.isFinite(sale.shopNetUsd)
      ) {
        return sale;
      }
      const st = staff.find((s) => s.id === sale.staffId) ?? staff[0];
      const split = computeSaleCommissionSplit(sale.items, st);
      return {
        ...sale,
        barberCommissionUsd: split.barberCommissionUsd,
        shopNetUsd: split.shopNetUsd,
      };
    });

    return {
      ...fallback,
      ...parsed,
      bcvRate:
        typeof parsed.bcvRate === 'number' && parsed.bcvRate > 100
          ? parsed.bcvRate
          : DEFAULT_BCV_RATE,
      staff,
      clients,
      sales,
      shopName: overrides?.shopName?.trim() || parsed.shopName || fallback.shopName,
      shopPhone: overrides?.shopPhone?.trim() || parsed.shopPhone || fallback.shopPhone,
      shopZone: overrides?.shopZone?.trim() || parsed.shopZone || fallback.shopZone,
    };
  } catch {
    return fallback;
  }
}

export function saveBarberHqState(storageSuffix: string, state: BarberHqState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(storageSuffix), JSON.stringify(state));
  } catch {
    // ignore quota error
  }
}

export function resetBarberHqState(
  storageSuffix: string,
  overrides?: BarberHqOverrides
): BarberHqState {
  const fresh = createInitialBarberHqState(overrides);
  saveBarberHqState(storageSuffix, fresh);
  return fresh;
}
