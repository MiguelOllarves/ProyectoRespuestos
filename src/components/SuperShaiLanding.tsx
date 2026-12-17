import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Menu,
  Navigation,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { BrandMark, GoogleGIcon, InstagramIcon, WhatsAppIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

const CURRENT_YEAR = new Date().getFullYear();

type FleetTabKey = 'camiones' | 'autos' | 'motos';

const FLEET_TABS: Record<
  FleetTabKey,
  {
    label: string;
    department: string;
    chips: string[];
    placeholder: string;
  }
> = {
  camiones: {
    label: 'Camiones JAC y Pesados',
    department: 'Camiones JAC y Pesados',
    chips: [
      'JAC 1040 / 1061 / 1083',
      'JAC Motors Carga',
      'Ford Camiones (350 / 750)',
      'Chevrolet Carga (NPR / NKR)',
      'Dongfeng Mini Truck',
      'Frenos de Aire y Embrague',
    ],
    placeholder: 'Ej. Camión JAC 1040 2018, Dongfeng Mini Truck, Ford 350...',
  },
  autos: {
    label: 'Autos Multimarca',
    department: 'Autos Multimarca',
    chips: [
      'Chery (Orinoco / Arauca / Tiggo)',
      'Toyota (Corolla / Hilux)',
      'Kia (Rio Stylus / Picanto)',
      'Hyundai (Getz / Tucson / Accent)',
      'Mitsubishi / Jeep',
      'Chevrolet / Ford',
    ],
    placeholder: 'Ej. Kia Rio Stylus 2012, Chery Orinoco, Toyota Corolla...',
  },
  motos: {
    label: 'Motos y Taller',
    department: 'Servicios de Taller',
    chips: [
      'Repuestos de Motos',
      'Kits de Arrastre y Frenos',
      'Servicios de Taller',
      'Frenos y Suspensión',
      'Cambio de Aceite y Filtros',
      'Diagnóstico Preventivo',
    ],
    placeholder: 'Ej. Moto 150cc kit de arrastre, o revisión de frenos en taller...',
  },
};

const DEPARTMENTS = [
  {
    id: 'Camiones JAC y Pesados',
    title: 'Camiones JAC y Pesados',
    desc: 'Flotas comerciales, JAC, Ford, Chevrolet carga y Dongfeng Mini Truck.',
    badge: 'Especialidad',
  },
  {
    id: 'Autos Multimarca',
    title: 'Autos Multimarca',
    desc: 'Chery, Toyota, Mitsubishi, Jeep, Kia, Hyundai, Chevrolet y Ford.',
    badge: 'Tiendas Hermanas',
  },
  {
    id: 'Motos y Accesorios',
    title: 'Motos y Accesorios',
    desc: 'Consumibles, frenos, kits de arrastre, lubricantes y baterías.',
    badge: 'Stock Diario',
  },
  {
    id: 'Servicios de Taller',
    title: 'Servicios de Taller',
    desc: 'Mantenimiento preventivo, frenos, tren delantero y asesoría técnica.',
    badge: 'Cita Rápida',
  },
] as const;

const MODALITIES = [
  {
    value: 'Retiro (Estacionamiento en Local)',
    title: 'Retiro en Local',
    subtitle: 'Estacionamiento frente a tienda',
  },
  {
    value: 'Delivery en Caracas',
    title: 'Delivery Caracas',
    subtitle: 'Envío directo a casa o taller',
  },
  {
    value: 'Cita de Taller',
    title: 'Cita de Taller',
    subtitle: 'Revisión o instalación',
  },
] as const;

const DIRECT_PHONES = [
  { display: '0424-2434854', tel: '+584242434854' },
  { display: '0412-3743421', tel: '+584123743421' },
  { display: '0412-2299556', tel: '+584122299556' },
] as const;

interface SuperShaiLandingProps {
  demo: DemoConfig;
  isPreview?: boolean;
  reviewCountLabel?: string;
}

export function SuperShaiLanding({
  demo,
  isPreview = false,
  reviewCountLabel,
}: SuperShaiLandingProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState<FleetTabKey>('camiones');

  // Smart Advisor Router form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState<string>('Camiones JAC y Pesados');
  const [vehicleModel, setVehicleModel] = useState('');
  const [modality, setModality] = useState<string>(MODALITIES[0].value);
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [formattedMessage, setFormattedMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = demo.seo.title;
  }, [demo.seo.title]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpToRouter = (opts: { department?: string; vehicle?: string; detail?: string }) => {
    if (opts.department) setDepartment(opts.department);
    if (opts.vehicle) setVehicleModel(opts.vehicle);
    if (opts.detail) setDetails(opts.detail);
    setSubmittedUrl(null);
    setError(null);

    const target = document.getElementById('cotizar');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFleetTabSwitch = (key: FleetTabKey) => {
    setActiveTab(key);
    setDepartment(FLEET_TABS[key].department);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim() || !vehicleModel.trim()) {
      setError('Por favor ingresa tu nombre, teléfono y la marca/modelo de tu vehículo.');
      return;
    }

    const lines = [
      `Hola *${demo.identity.brandName}* 👋`,
      `Solicito cotización desde su página web:`,
      ``,
      `👤 *Nombre:* ${fullName.trim()}`,
      `📱 *Teléfono / WhatsApp:* ${phone.trim()}`,
      `🏢 *Departamento:* ${department}`,
      `🚚 *Vehículo / Modelo:* ${vehicleModel.trim()}`,
      `📦 *Modalidad:* ${modality}`,
      `🔧 *Pieza o Servicio:* ${details.trim() || 'Por confirmar con el asesor'}`,
      ``,
      `📍 Sede: ${demo.identity.address}.`,
    ];

    const message = lines.join('\n');
    const url = buildDemoWhatsAppUrl(demo.identity.whatsappNumber, message);
    setFormattedMessage(message);
    setSubmittedUrl(url);
    setCopied(false);

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyMessage = async () => {
    if (!formattedMessage) return;
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const quickWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.nav.quickWhatsAppMessage
  );

  const heroImgSrc =
    isPreview && demo.hero.heroImage ? demo.hero.heroImage : '/images/super-shai/fachada.jpg';
  const aboutImgSrc =
    isPreview && demo.about.workshopImage
      ? demo.about.workshopImage
      : '/images/super-shai/mostrador.jpg';
  const reviewsCountText = reviewCountLabel ?? '78';

  const navLinks = [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Camiones y Autos', href: '#servicios' },
    { label: 'Asesores', href: '#cotizar' },
    { label: 'Nosotros', href: '#nosotros' },
    { label: 'Opiniones', href: '#opiniones' },
  ];

  const currentTab = FLEET_TABS[activeTab];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 selection:bg-[#FACC15] selection:text-[#0B0F17] dark:bg-[#0B0F17] dark:text-white">
      {/* Top Bar + Executive Spacious Navbar */}
      <header className="sticky top-0 z-50 w-full">
        <div className="border-b border-slate-200 bg-slate-100 text-xs text-slate-600 dark:border-white/10 dark:bg-[#06090F] dark:text-slate-300">
          <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-2 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <a
                href="#ubicacion"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-amber-700 dark:hover:text-[#FACC15]"
              >
                <MapPin className="h-3.5 w-3.5 text-amber-600 dark:text-[#FACC15]" />
                <span>{demo.identity.shortAddress}</span>
              </a>
              <span className="hidden text-slate-300 sm:inline dark:text-white/20">|</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-white">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{demo.identity.hoursBadge}</span>
              </span>
            </div>

            <div className="flex items-center gap-4">
              {!isPreview && (
                <a
                  href="https://www.instagram.com/repuestossupershai/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden items-center gap-1.5 font-semibold text-slate-700 transition-colors hover:text-amber-700 md:inline-flex dark:text-slate-200 dark:hover:text-[#FACC15]"
                >
                  <InstagramIcon className="h-3.5 w-3.5 text-amber-600 dark:text-[#FACC15]" />
                  <span>@repuestossupershai (9.3K+)</span>
                </a>
              )}
              <a
                href={`tel:${demo.identity.phoneTel}`}
                className="inline-flex items-center gap-1.5 font-bold text-slate-900 transition-colors hover:text-amber-700 dark:text-white dark:hover:text-[#FACC15]"
              >
                <Phone className="h-3.5 w-3.5 text-amber-600 dark:text-[#FACC15]" />
                <span>{demo.identity.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>

        <nav
          aria-label="Navegación principal"
          className={`transition-all duration-300 ${
            scrolled
              ? 'border-b border-amber-300/60 bg-white/95 shadow-md shadow-slate-900/5 backdrop-blur-md dark:border-[#FACC15]/20 dark:bg-[#0B0F17]/95 dark:shadow-2xl dark:shadow-black/60'
              : 'border-b border-slate-200 bg-white/90 backdrop-blur-sm dark:border-white/10 dark:bg-[#0B0F17]/90'
          }`}
        >
          <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8 xl:gap-8">
            {/* Brand */}
            <a href="#inicio" className="group flex min-w-0 shrink items-center gap-3">
              <BrandMark
                monogram={demo.identity.monogram}
                accent="#FACC15"
                niche={demo.niche}
                category={demo.identity.category}
                className="h-10 w-10 shrink-0 transition-transform duration-300 group-hover:scale-105"
              />
              <div className="min-w-0 leading-tight">
                <span className="block truncate whitespace-nowrap font-display text-sm font-black tracking-tight text-slate-900 sm:text-base dark:text-white">
                  {demo.identity.shortName}
                  {demo.identity.shortNameAccentSuffix && (
                    <span className="text-amber-600 dark:text-[#FACC15]">
                      {demo.identity.shortNameAccentSuffix}
                    </span>
                  )}
                </span>
                <span className="block truncate text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  {isPreview ? demo.identity.shortAddress : 'El Gigante del Centro'}
                  <span className="hidden 2xl:inline">
                    {' '}
                    ·{' '}
                    <span className="text-slate-700 dark:text-slate-200">
                      Camiones, Autos y Motos
                    </span>
                  </span>
                </span>
              </div>
            </a>

            {/* Desktop Links */}
            <div className="hidden shrink-0 items-center lg:flex lg:gap-4 xl:gap-7">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap text-sm font-semibold text-slate-600 transition-colors hover:text-amber-700 dark:text-slate-300 dark:hover:text-[#FACC15]"
                >
                  {link.label}
                </a>
              ))}
              <ThemeToggle compact />
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#FACC15] py-2.5 font-display text-sm font-black text-[#0B0F17] shadow-lg shadow-[#FACC15]/20 transition-all hover:-translate-y-0.5 hover:bg-[#eab308] lg:px-4 xl:px-5"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Cotizar por WhatsApp</span>
              </a>
            </div>

            {/* Mobile Controls */}
            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <ThemeToggle compact />
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#FACC15] px-3 py-2 text-xs font-black text-[#0B0F17] sm:px-4 sm:text-sm"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-900 transition-colors hover:border-amber-400 dark:border-white/15 dark:bg-[#131A26] dark:text-white dark:hover:border-[#FACC15]/50"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div className="border-t border-slate-200 bg-white px-4 pt-3 pb-5 lg:hidden dark:border-white/10 dark:bg-[#0D131E]">
              <div className="flex flex-col space-y-1">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-amber-700 dark:text-slate-200 dark:hover:bg-white/5 dark:hover:text-[#FACC15]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-200 pt-4 dark:border-white/10">
                <a
                  href={`tel:${demo.identity.phoneTel}`}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-[#131A26] dark:text-white"
                >
                  <Phone className="h-4 w-4 text-amber-600 dark:text-[#FACC15]" />
                  <span>Llamar Ahora</span>
                </a>
                <a
                  href={quickWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FACC15] px-3 py-2.5 text-xs font-black text-[#0B0F17]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </nav>
      </header>

      <main>
        {/* 1. Asymmetric Split Hero */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-slate-50 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24 dark:bg-[#0B0F17]"
        >
          {/* Architectural Grid + Subtle Gold Ambient Glow */}
          <div className="pointer-events-none absolute inset-0">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(217,119,6,0.28) 1px, transparent 0)',
                backgroundSize: '30px 30px',
              }}
            />
            <div className="absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#FACC15]/15 blur-3xl dark:bg-[#FACC15]/10" />
            <div className="absolute right-0 bottom-0 h-96 w-96 rounded-full bg-[#38BDF8]/10 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left 7 Cols: Executive Copy + Fleet Switcher */}
              <div className="lg:col-span-7">
                {/* Authority Pills */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-extrabold text-amber-800 dark:border-[#FACC15]/40 dark:bg-[#FACC15]/10 dark:text-[#FACC15]">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500 dark:fill-[#FACC15] dark:text-[#FACC15]" />
                    <span>
                      {demo.identity.googleRating} en Google ({reviewsCountText} reseñas)
                    </span>
                  </span>
                  {!isPreview && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-bold text-slate-700 shadow-xs dark:border-white/15 dark:bg-[#131A26] dark:text-slate-200 dark:shadow-none">
                      <InstagramIcon className="h-3.5 w-3.5 text-amber-600 dark:text-[#FACC15]" />
                      <span>9.3K+ Seguidores</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{isPreview ? demo.identity.hoursBadge : 'Domingo a Domingo'}</span>
                  </span>
                </div>

                {/* Bold Display H1 */}
                <h1 className="mt-6 font-display text-3xl leading-[1.08] font-black tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] dark:text-white">
                  <span className="text-[#B45309] dark:text-[#FACC15]">
                    {isPreview ? `${demo.identity.brandName}:` : 'EL GIGANTE DEL CENTRO:'}
                  </span>{' '}
                  Repuestos para Camiones, Autos y Motos
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                  Especialistas en repuestos automotrices, flotas ligeras y pesadas, motos y
                  asesoría técnica en{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {demo.identity.shortAddress}
                  </strong>
                  . En{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {demo.identity.brandName}
                  </strong>{' '}
                  cotizas al instante directo por WhatsApp al{' '}
                  <strong className="text-[#B45309] dark:text-[#FACC15]">
                    {demo.identity.phoneDisplay}
                  </strong>{' '}
                  sin perder tiempo dando vueltas.
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => jumpToRouter({ department: currentTab.department })}
                    className="group inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#FACC15] px-7 py-4 font-display text-base font-black text-[#0B0F17] shadow-xl shadow-[#FACC15]/20 transition-all hover:-translate-y-0.5 hover:bg-[#eab308]"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    <span>Cotizar con un Asesor</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>

                  <a
                    href="#ubicacion"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-4 text-sm font-bold text-slate-900 shadow-xs transition-all hover:border-amber-500 hover:bg-slate-100 sm:text-base dark:border-white/20 dark:bg-[#131A26] dark:text-white dark:shadow-none dark:hover:border-[#FACC15]/60 dark:hover:bg-[#1a2434]"
                  >
                    <MapPin className="h-5 w-5 text-amber-600 dark:text-[#FACC15]" />
                    <span>Ver SÚPER Horarios y Sede</span>
                  </a>
                </div>

                {/* Interactive Fleet Switcher Widget */}
                <div className="mt-9 rounded-2xl border border-slate-200 bg-white p-4 shadow-md sm:p-5 dark:border-white/12 dark:bg-[#131A26]/95 dark:shadow-2xl">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs font-extrabold tracking-wider text-amber-700 uppercase dark:text-[#FACC15]">
                      Selector Rápido de Flota y Vehículo
                    </p>
                    <div
                      role="tablist"
                      aria-label="Tipo de vehículo"
                      className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#0B0F17]"
                    >
                      {(Object.keys(FLEET_TABS) as FleetTabKey[]).map((key) => {
                        const selected = activeTab === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => handleFleetTabSwitch(key)}
                            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                              selected
                                ? 'bg-[#FACC15] text-[#0B0F17] shadow'
                                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                            }`}
                          >
                            {FLEET_TABS[key].label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {currentTab.chips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() =>
                          jumpToRouter({
                            department: currentTab.department,
                            vehicle: chip,
                          })
                        }
                        className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:border-[#FACC15] hover:bg-[#FACC15] hover:text-[#0B0F17] dark:border-white/12 dark:bg-[#0B0F17] dark:text-slate-200"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Framed Real Storefront / Studio Photo + Horarios Card */}
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl border border-amber-300/70 bg-slate-900 shadow-2xl shadow-slate-900/15 dark:border-[#FACC15]/30 dark:bg-[#131A26] dark:shadow-black/70">
                  <img
                    src={heroImgSrc}
                    alt={demo.hero.heroImageAlt}
                    className="aspect-square max-h-125 w-full object-cover object-top"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#0B0F17] via-[#0B0F17]/30 to-transparent" />

                  {/* Floating Top Pill */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B0F17]/90 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      <span>
                        {isPreview ? 'Atención Directa WhatsApp' : '8 Asesores en Línea'}
                      </span>
                    </span>
                    <span className="rounded-full bg-[#FACC15] px-3 py-1 text-[11px] font-black text-[#0B0F17] uppercase">
                      {isPreview ? `${demo.identity.googleRating} ★ Google` : 'RIF J-50047071-1'}
                    </span>
                  </div>

                  {/* Horarios Overlay Card */}
                  <div className="relative z-10 mx-4 -mt-20 mb-4 rounded-2xl border border-white/15 bg-[#0B0F17]/92 p-4 backdrop-blur-xl sm:p-5">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                      <p className="font-display text-xs font-black tracking-widest text-[#FACC15] uppercase">
                        {isPreview ? demo.identity.shortAddress : 'SÚPER Horarios · Av. Sur 11'}
                      </p>
                      <span className="text-[11px] font-semibold text-emerald-400">
                        {isPreview ? demo.identity.phoneDisplay : 'Estacionamiento en local'}
                      </span>
                    </div>
                    {isPreview ? (
                      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-[#131A26] px-3.5 py-2.5 text-xs">
                        <span className="font-semibold text-slate-300">Horario:</span>
                        <span className="font-extrabold text-white">{demo.identity.hoursDetail}</span>
                      </div>
                    ) : (
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="rounded-xl bg-[#131A26] px-2 py-2">
                          <span className="block text-[10px] font-bold text-slate-400 uppercase">
                            Lun – Vie
                          </span>
                          <span className="mt-0.5 block font-bold text-white">8am – 6pm</span>
                        </div>
                        <div className="rounded-xl bg-[#131A26] px-2 py-2">
                          <span className="block text-[10px] font-bold text-slate-400 uppercase">
                            Sábados
                          </span>
                          <span className="mt-0.5 block font-bold text-white">8am – 4pm</span>
                        </div>
                        <div className="rounded-xl border border-[#FACC15]/35 bg-[#FACC15]/10 px-2 py-2">
                          <span className="block text-[10px] font-bold text-[#FACC15] uppercase">
                            Domingos
                          </span>
                          <span className="mt-0.5 block font-extrabold text-white">9am – 1pm</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Bento Grid Section */}
        <section
          id="servicios"
          className="bg-white py-20 text-[#0B0F17] sm:py-24 dark:bg-[#0E1420] dark:text-white"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-1.5 text-xs font-extrabold tracking-widest text-amber-800 uppercase dark:bg-[#0B0F17] dark:text-[#FACC15]">
                ¿Por qué {isPreview ? demo.identity.brandName : 'Súper Shai'}?
              </span>
              <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-[#0B0F17] sm:text-4xl dark:text-white">
                De camiones pesados a autos multimarca,{' '}
                <span className="text-[#B45309] dark:text-[#FACC15]">
                  todo en {demo.identity.shortAddress}
                </span>
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Combinamos especialidad en transporte de carga y vehículos particulares con atención
                ágil por WhatsApp, asesoría técnica real y despacho rápido.
              </p>
            </div>

            {/* 12-Col Bento Grid */}
            <div className="mt-12 grid gap-6 lg:grid-cols-12">
              {/* Wide Dark Card (7 Cols) - Camiones */}
              <article className="group flex flex-col justify-between rounded-3xl bg-[#0B0F17] p-7 text-white shadow-xl sm:p-9 lg:col-span-7 dark:border dark:border-white/10 dark:bg-[#131A26]">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#FACC15]/15 px-3.5 py-1 text-xs font-extrabold text-[#FACC15]">
                      <Truck className="h-4 w-4" />
                      <span>Especialidad Pesada y Ligera</span>
                    </span>
                    <span className="text-xs font-bold text-slate-400">JAC · Ford · Chevy</span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-black tracking-tight sm:text-3xl">
                    Especialistas en Camiones JAC, Pesados y Ligeros
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                    Mantén tu camión o flota trabajando sin paradas costosas. Contamos con repuestos
                    para JAC Motors, Dongfeng Mini Truck, Ford y Chevrolet de carga con despacho
                    prioritario.
                  </p>
                  <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
                    {[
                      'Frenos de aire y embrague',
                      'Motor y refrigeración',
                      'Suspensión y carrocería',
                    ].map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#131A26] px-3 py-2.5 text-xs font-semibold text-slate-200 dark:bg-[#0B0F17]"
                      >
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => jumpToRouter({ department: 'Camiones JAC y Pesados' })}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-3 font-display text-sm font-black text-[#0B0F17] transition-all hover:bg-[#eab308]"
                  >
                    <span>Cotizar para Camión</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </article>

              {/* Tall Light Card (5 Cols) - Autos, Motos & Taller */}
              <article className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50 p-7 shadow-sm sm:p-9 lg:col-span-5 dark:border-white/10 dark:bg-[#131A26]">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-[#92400E] dark:bg-[#FACC15]/15 dark:text-[#FACC15]">
                    <Car className="h-4 w-4" />
                    <span>Multimarca + Taller</span>
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-black tracking-tight text-[#0B0F17] dark:text-white">
                    Autos Multimarca, Motos y Servicios de Taller
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Chery, Toyota, Mitsubishi, Jeep, Kia, Hyundai, Chevrolet, Ford y motos — además
                    de asesoría real y servicios de taller para resolver fallas en el mismo lugar.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#D97706] dark:text-[#FACC15]" />
                      <span>Repuestos originales y reemplazos garantizados</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#D97706] dark:text-[#FACC15]" />
                      <span>Línea de motos y consumibles diarios</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#D97706] dark:text-[#FACC15]" />
                      <span>Servicios de taller con técnicos expertos</span>
                    </li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToRouter({ department: 'Autos Multimarca' })}
                  className="mt-7 inline-flex cursor-pointer items-center gap-1.5 font-display text-sm font-black text-[#0B0F17] transition-colors hover:text-[#B45309] dark:text-white dark:hover:text-[#FACC15]"
                >
                  <span>Consultar Auto, Moto o Taller</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </article>

              {/* Bottom 3 Bento Cards (4 cols each) */}
              <article className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm lg:col-span-4 dark:border-white/10 dark:bg-[#131A26]">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B0F17] text-[#FACC15]">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-black text-[#0B0F17] dark:text-white">
                  Red de Tiendas Hermanas
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  ¿No está esa pieza específica en el estante? La solicitamos a nuestra red de
                  tiendas hermanas y te la hacemos llegar sin que des vueltas por Caracas.
                </p>
              </article>

              <article className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm lg:col-span-4 dark:border-white/10 dark:bg-[#131A26]">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B0F17] text-[#FACC15]">
                  <MapPin className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-black text-[#0B0F17] dark:text-white">
                  Ubicación Cómoda y Delivery
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Visítanos directo en {demo.identity.shortAddress} o consulta disponibilidad de
                  entrega a domicilio para tu casa o taller.
                </p>
              </article>

              <article className="rounded-3xl bg-[#FACC15] p-6 text-[#0B0F17] shadow-lg lg:col-span-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B0F17] text-[#FACC15]">
                  <Clock className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-black">
                  {isPreview ? 'Horario y Atención Directa' : 'SÚPER Horarios (Dom a Dom)'}
                </h3>
                {isPreview ? (
                  <div className="mt-3 space-y-2 text-sm font-bold">
                    <p>{demo.identity.hoursDetail}</p>
                    <p className="text-xs font-extrabold">WhatsApp: {demo.identity.phoneDisplay}</p>
                  </div>
                ) : (
                  <div className="mt-3 space-y-1.5 text-sm font-bold">
                    <p className="flex justify-between">
                      <span>Lun – Vie:</span>
                      <span>8:00 a.m. – 6:00 p.m.</span>
                    </p>
                    <p className="flex justify-between">
                      <span>Sábados:</span>
                      <span>8:00 a.m. – 4:00 p.m.</span>
                    </p>
                    <p className="flex justify-between">
                      <span>Domingos:</span>
                      <span>9:00 a.m. – 1:00 p.m.</span>
                    </p>
                  </div>
                )}
              </article>
            </div>
          </div>
        </section>

        {/* 3. Smart Advisor Router & Fast Quote Module */}
        <section
          id="cotizar"
          className="bg-slate-50 py-20 text-slate-900 sm:py-24 dark:bg-[#0B0F17] dark:text-white"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              {/* Left 5 Cols: Smart Advisor Department Cards + Direct Multi-Lines */}
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-extrabold tracking-widest text-amber-800 uppercase dark:border-[#FACC15]/40 dark:bg-[#FACC15]/10 dark:text-[#FACC15]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Enrutador Inteligente · 8 Asesores</span>
                </span>
                <h2 className="mt-4 font-display text-3xl leading-tight font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                  Conectamos tu vehículo con el{' '}
                  <span className="text-[#B45309] dark:text-[#FACC15]">asesor indicado</span>
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  En lugar de adivinar a cuál asesor escribirle, toca tu departamento y envía tu
                  solicitud completa al instante.
                </p>

                {/* 4 Department Selector Cards */}
                <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {DEPARTMENTS.map((dept) => {
                    const active = department === dept.id;
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => setDepartment(dept.id)}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-400/30 dark:border-[#FACC15] dark:bg-[#FACC15]/12 dark:ring-[#FACC15]/25'
                            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-[#131A26] dark:hover:border-white/25'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-display text-sm font-black ${
                                active
                                  ? 'text-amber-800 dark:text-[#FACC15]'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {dept.title}
                            </span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                              {dept.badge}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {dept.desc}
                          </p>
                        </div>
                        <ArrowRight
                          className={`h-4 w-4 shrink-0 ${
                            active
                              ? 'text-amber-700 dark:text-[#FACC15]'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Multi-Line Direct Phone Box */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#131A26] dark:shadow-none">
                  <p className="text-xs font-extrabold tracking-wider text-amber-700 uppercase dark:text-[#FACC15]">
                    Líneas Directas de Atención
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(isPreview
                      ? [{ display: demo.identity.phoneDisplay, tel: demo.identity.phoneTel }]
                      : DIRECT_PHONES
                    ).map((p) => (
                      <a
                        key={p.display}
                        href={`tel:${p.tel}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 transition-colors hover:border-amber-500 hover:text-amber-800 dark:border-white/15 dark:bg-[#0B0F17] dark:text-white dark:hover:border-[#FACC15] dark:hover:text-[#FACC15]"
                      >
                        <Phone className="h-3.5 w-3.5 text-amber-600 dark:text-[#FACC15]" />
                        <span>{p.display}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 7 Cols: High-Conversion Quote Form */}
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white text-[#0B0F17] shadow-xl dark:border-white/15 dark:bg-[#131A26] dark:text-white dark:shadow-2xl">
                  <div className="border-b border-slate-200 bg-[#131A26] px-6 py-5 text-white sm:px-8">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-black sm:text-xl">
                          Cotizar Repuesto o Cita de Taller
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
                          Conecta directo a nuestro WhatsApp{' '}
                          <strong className="text-[#FACC15]">{demo.identity.phoneDisplay}</strong>{' '}
                          con todos los datos ordenados.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3 py-1 text-xs font-bold text-[#25D366] ring-1 ring-[#25D366]/30">
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <span>Respuesta Rápida</span>
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8" noValidate>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="shai-name"
                          className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                        >
                          Nombre completo <span className="text-red-600 dark:text-red-400">*</span>
                        </label>
                        <input
                          id="shai-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ej. Edgardo Jiménez"
                          className="shai-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="shai-phone"
                          className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                        >
                          Teléfono / WhatsApp <span className="text-red-600 dark:text-red-400">*</span>
                        </label>
                        <input
                          id="shai-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Ej. 0424-1234567"
                          className="shai-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="shai-department"
                          className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                        >
                          Departamento
                        </label>
                        <select
                          id="shai-department"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          className="shai-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-semibold"
                        >
                          {DEPARTMENTS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="shai-vehicle"
                          className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                        >
                          Marca, modelo y año <span className="text-red-600 dark:text-red-400">*</span>
                        </label>
                        <input
                          id="shai-vehicle"
                          type="text"
                          required
                          value={vehicleModel}
                          onChange={(e) => setVehicleModel(e.target.value)}
                          placeholder={currentTab.placeholder}
                          className="shai-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>
                    </div>

                    {/* Modality Selector */}
                    <div>
                      <span className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                        Modalidad de entrega o servicio
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Modalidad de entrega o servicio"
                        className="mt-2 grid gap-2.5 sm:grid-cols-3"
                      >
                        {MODALITIES.map((opt) => {
                          const selected = modality === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setModality(opt.value)}
                              className={`flex cursor-pointer flex-col rounded-xl border p-3.5 text-left transition-all ${
                                selected
                                  ? 'border-[#D97706] bg-amber-50 ring-2 ring-[#FACC15]/40 dark:border-[#FACC15] dark:bg-[#FACC15]/15'
                                  : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-[#0B0F17] dark:hover:border-white/25'
                              }`}
                            >
                              <span
                                className={`font-display text-xs font-black ${
                                  selected
                                    ? 'text-[#92400E] dark:text-[#FACC15]'
                                    : 'text-[#0B0F17] dark:text-white'
                                }`}
                              >
                                {opt.title}
                              </span>
                              <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                {opt.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="shai-details"
                        className="block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                      >
                        Pieza o servicio requerido
                      </label>
                      <textarea
                        id="shai-details"
                        rows={3}
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                        placeholder="Ej. Kit de embrague JAC 1040, filtro de gasolina, pastillas de freno, o revisión en taller..."
                        className="shai-input mt-1.5 w-full resize-none rounded-xl px-4 py-3 text-sm font-medium"
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700"
                      >
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#FACC15] px-6 py-4 font-display text-base font-black text-[#0B0F17] shadow-xl shadow-[#FACC15]/25 transition-all hover:-translate-y-0.5 hover:bg-[#eab308]"
                    >
                      <WhatsAppIcon className="h-5 w-5" />
                      <span>Enviar Consulta al Asesor por WhatsApp</span>
                    </button>

                    <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-500 dark:text-slate-400">
                      <Wrench className="h-3.5 w-3.5 text-[#D97706] dark:text-[#FACC15]" />
                      <span>
                        Si la pieza no está en mostrador, la ubicamos en nuestra red de tiendas
                        hermanas.
                      </span>
                    </p>

                    {submittedUrl && (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                          <div className="flex-1">
                            <p className="font-display text-sm font-extrabold">
                              ¡Ficha lista para enviar a {demo.identity.shortName}!
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <a
                                href={submittedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1ebe5b]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>Abrir WhatsApp Ahora</span>
                              </a>
                              <button
                                type="button"
                                onClick={handleCopyMessage}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                <span>{copied ? '¡Mensaje copiado!' : 'Copiar resumen'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Sobre Nosotros - El Gigante del Centro */}
        <section
          id="nosotros"
          className="bg-white py-20 text-slate-900 sm:py-24 dark:bg-[#131A26] dark:text-white"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-xl dark:border-white/15 dark:bg-[#0B0F17] dark:shadow-2xl">
                  <img
                    src={aboutImgSrc}
                    alt={demo.about.workshopImageAlt}
                    className="aspect-16/10 w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-extrabold tracking-widest text-amber-800 uppercase dark:border-[#FACC15]/40 dark:bg-[#FACC15]/10 dark:text-[#FACC15]">
                  {isPreview
                    ? `Sobre Nosotros · ${demo.identity.shortAddress}`
                    : 'Sobre Nosotros · RIF J-50047071-1'}
                </span>
                <h2 className="mt-4 font-display text-3xl leading-tight font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                  {isPreview ? (
                    <>
                      Tu aliado automotriz de confianza en{' '}
                      <span className="text-[#B45309] dark:text-[#FACC15]">
                        {demo.identity.shortAddress}
                      </span>
                    </>
                  ) : (
                    <>
                      Por qué nos llaman{' '}
                      <span className="text-[#B45309] dark:text-[#FACC15]">
                        “El Gigante del Centro”
                      </span>
                    </>
                  )}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  En{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {demo.identity.brandName}
                  </strong>{' '}
                  reunimos atención directa, precios competitivos e inventario multimarca para
                  camiones, autos, motos y asesoría técnica — con respuesta rápida directo al{' '}
                  <strong className="text-[#B45309] dark:text-[#FACC15]">
                    {demo.identity.phoneDisplay}
                  </strong>
                  .
                </p>

                {/* 4 Verified Stat Tiles */}
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {(isPreview
                    ? [
                        {
                          value: `${demo.identity.googleRating}★`,
                          label: 'Google Maps',
                          sub: `${reviewsCountText} opiniones`,
                        },
                        { value: '100%', label: 'Asesoría Real', sub: 'Cero errores' },
                        { value: 'WA', label: 'Directo', sub: demo.identity.phoneDisplay },
                        { value: 'Stock', label: 'Multimarca', sub: 'Autos y flotas' },
                      ]
                    : [
                        { value: '4.5★', label: 'Google Maps', sub: '78 opiniones' },
                        { value: '9.3K+', label: 'Instagram', sub: '@repuestossupershai' },
                        { value: '8', label: 'Asesores', sub: 'Atención directa' },
                        { value: '7 Días', label: 'Dom a Dom', sub: 'SÚPER Horarios' },
                      ]
                  ).map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0B0F17]"
                    >
                      <p className="font-display text-2xl font-black text-[#B45309] dark:text-[#FACC15]">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                        {stat.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {stat.sub}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Testimonios Reales de Google Maps */}
        <section
          id="opiniones"
          className="bg-slate-50 py-20 text-[#0B0F17] sm:py-24 dark:bg-[#0B0F17] dark:text-white"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-1.5 text-xs font-extrabold tracking-widest text-amber-800 uppercase dark:bg-[#131A26] dark:text-[#FACC15]">
                  Prueba Social Verificada
                </span>
                <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                  Lo que dicen conductores y flotillas en Caracas
                </h2>
                <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                  Opiniones reales en Google Maps destacando{' '}
                  <strong className="text-[#0B0F17] dark:text-white">precios competitivos</strong>,{' '}
                  <strong className="text-[#0B0F17] dark:text-white">tiendas hermanas</strong> y
                  servicio de domingo a domingo.
                </p>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-white/10 dark:bg-[#131A26]">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 shadow-sm ring-1 ring-slate-200 dark:bg-[#0B0F17] dark:ring-white/10">
                  <GoogleGIcon className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-2xl font-black text-[#0B0F17] dark:text-white">
                      {demo.identity.googleRating}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {reviewsCountText} reseñas en Google Maps
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2">
              {demo.testimonials.keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0B0F17] dark:border-white/10 dark:bg-[#131A26] dark:text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#D97706] dark:text-[#FACC15]" />
                  <span>{kw}</span>
                </span>
              ))}
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {demo.testimonials.reviews.map((review) => (
                <article
                  key={review.id}
                  className={`flex flex-col justify-between rounded-2xl border p-6 transition-all hover:-translate-y-0.5 hover:shadow-xl ${
                    review.featured
                      ? 'border-[#D97706]/40 bg-amber-50/70 shadow-md dark:border-[#FACC15]/40 dark:bg-[#FACC15]/10'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-white/10 dark:bg-[#131A26] dark:hover:bg-[#161F2D]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <GoogleGIcon className="h-3.5 w-3.5" />
                        <span>Google</span>
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed font-medium text-slate-800 dark:text-slate-200">
                      “{review.text}”
                    </p>
                  </div>

                  <div className="mt-6 border-t border-slate-200 pt-4 dark:border-white/10">
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {review.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-800 dark:bg-white/10 dark:text-slate-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-extrabold text-[#0B0F17] dark:text-white">
                        {review.author}
                      </span>
                      <BadgeCheck className="h-4 w-4 text-blue-500" />
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        · {review.role}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Ubicación, Redes y Contacto */}
        <section
          id="ubicacion"
          className="bg-white py-20 text-slate-900 sm:py-24 dark:bg-[#0E1420] dark:text-white"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8 lg:col-span-5 dark:border-white/10 dark:bg-[#131A26]">
                <div className="space-y-5">
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest text-[#B45309] uppercase dark:text-[#FACC15]">
                    <MapPin className="h-4 w-4" />
                    <span>{isPreview ? demo.identity.shortAddress : 'Sede Principal · Caracas'}</span>
                  </span>
                  <h2 className="font-display text-2xl font-black text-slate-900 sm:text-3xl dark:text-white">
                    Visítanos en{' '}
                    <span className="text-[#B45309] dark:text-[#FACC15]">
                      {demo.identity.shortAddress}
                    </span>
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {demo.identity.address} · Horario:{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {demo.identity.hoursDetail}
                    </strong>
                    .
                  </p>

                  {/* Contact / Socials */}
                  {isPreview ? (
                    <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm dark:border-white/10">
                      <a
                        href={`tel:${demo.identity.phoneTel}`}
                        className="flex items-center gap-2.5 font-bold text-slate-800 hover:text-[#B45309] dark:text-slate-200 dark:hover:text-[#FACC15]"
                      >
                        <Phone className="h-4 w-4 text-amber-600 dark:text-[#FACC15]" />
                        <span>Teléfono / WhatsApp: {demo.identity.phoneDisplay}</span>
                      </a>
                    </div>
                  ) : (
                    <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm dark:border-white/10">
                      <a
                        href="https://www.instagram.com/repuestossupershai/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 text-slate-700 hover:text-[#B45309] dark:text-slate-200 dark:hover:text-[#FACC15]"
                      >
                        <InstagramIcon className="h-4 w-4 text-amber-600 dark:text-[#FACC15]" />
                        <span>Instagram: @repuestossupershai (9.3K+ seguidores)</span>
                      </a>
                      <a
                        href="https://www.tiktok.com/@repuestossupershaii"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 text-slate-700 hover:text-[#B45309] dark:text-slate-200 dark:hover:text-[#FACC15]"
                      >
                        <ExternalLink className="h-4 w-4 text-amber-600 dark:text-[#FACC15]" />
                        <span>TikTok: @repuestossupershaii</span>
                      </a>
                      <a
                        href="mailto:repuestossupershaii@gmail.com"
                        className="flex items-center gap-2.5 text-slate-700 hover:text-[#B45309] dark:text-slate-200 dark:hover:text-[#FACC15]"
                      >
                        <Mail className="h-4 w-4 text-amber-600 dark:text-[#FACC15]" />
                        <span>repuestossupershaii@gmail.com</span>
                      </a>
                    </div>
                  )}
                </div>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  <a
                    href={demo.identity.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-4 py-3 font-display text-sm font-black text-[#0B0F17] hover:bg-[#eab308]"
                  >
                    <Navigation className="h-4 w-4" />
                    <span>Google Maps</span>
                  </a>
                  <a
                    href={demo.identity.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-900 hover:border-amber-500 dark:border-white/20 dark:bg-[#0B0F17] dark:text-white dark:hover:border-[#FACC15]"
                  >
                    <ExternalLink className="h-4 w-4 text-amber-600 dark:text-[#FACC15]" />
                    <span>Ir con Waze</span>
                  </a>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:col-span-7 dark:border-white/10 dark:bg-[#131A26] dark:shadow-2xl">
                <div className="relative h-95 w-full sm:h-110 lg:h-full lg:min-h-115">
                  <iframe
                    title={`Ubicación de ${demo.identity.brandName}`}
                    src={demo.identity.mapEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                  <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex justify-start sm:right-auto">
                    <div className="pointer-events-auto inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 text-xs text-slate-900 shadow-xl backdrop-blur-md dark:border-white/15 dark:bg-[#0B0F17]/95 dark:text-white">
                      <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-[#FACC15]" />
                      <span>
                        <strong>{demo.identity.shortName}</strong> · {demo.identity.shortAddress}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Gold Final CTA Band */}
        <section className="bg-[#FACC15] py-12 text-[#0B0F17]">
          <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 lg:flex-row lg:px-8 lg:text-left">
            <div>
              <p className="text-xs font-black tracking-widest uppercase">
                {isPreview
                  ? `${demo.identity.brandName} · ${demo.identity.shortAddress}`
                  : 'El Gigante del Centro · @repuestossupershai'}
              </p>
              <h2 className="mt-1 font-display text-2xl font-black tracking-tight sm:text-3xl">
                ¿Necesitas repuestos de camiones, autos o motos hoy?
              </h2>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#0B0F17] px-6 py-4 font-display text-sm font-black text-white shadow-xl transition-transform hover:-translate-y-0.5 sm:text-base"
              >
                <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
                <span>Cotizar por WhatsApp</span>
              </a>
              <a
                href={`tel:${demo.identity.phoneTel}`}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0B0F17]/30 px-5 py-4 font-display text-sm font-black text-[#0B0F17] hover:border-[#0B0F17] sm:text-base"
              >
                <Phone className="h-4 w-4" />
                <span>{demo.identity.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-100 pt-12 pb-28 text-slate-600 sm:pb-10 dark:border-white/10 dark:bg-[#06090F] dark:text-slate-400">
        <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {CURRENT_YEAR} {demo.identity.brandName}
            {isPreview ? '' : ' — “El Gigante del Centro” · RIF J-50047071-1.'}
          </p>
          <p>
            {isPreview
              ? `${demo.identity.address} · WhatsApp ${demo.identity.phoneDisplay}`
              : 'Av. Sur 11 (zona Av. Lecuna), Caracas 1014 · Estacionamiento y Delivery.'}
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp (Desktop) + Sticky Bottom Bar (Mobile) */}
      <a
        href={quickWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Cotizar por WhatsApp con ${demo.identity.brandName}`}
        className="fixed right-5 bottom-6 z-50 hidden items-center gap-3 rounded-full bg-[#25D366] py-3 pr-5 pl-4 text-white shadow-2xl shadow-black/30 ring-4 ring-[#25D366]/25 transition-all hover:-translate-y-1 hover:bg-[#1ebe5b] sm:inline-flex"
      >
        <WhatsAppIcon className="h-5 w-5" />
        <div className="leading-tight">
          <span className="block text-[10px] font-bold tracking-wider uppercase">
            {isPreview ? `${demo.identity.googleRating}★ · WhatsApp Directo` : '8 Asesores · Dom a Dom'}
          </span>
          <span className="block font-display text-sm font-extrabold">Cotizar por WhatsApp</span>
        </div>
      </a>

      <div className="fixed right-0 bottom-0 left-0 z-50 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-md sm:hidden dark:border-white/15 dark:bg-[#0B0F17]/95">
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${demo.identity.phoneTel}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-3 text-xs font-extrabold text-slate-900 dark:border-white/20 dark:bg-[#131A26] dark:text-white"
          >
            <Phone className="h-4 w-4 text-amber-600 dark:text-[#FACC15]" />
            <span>Llamar {demo.identity.phoneDisplay}</span>
          </a>
          <a
            href={quickWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 py-3 text-xs font-extrabold text-white"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>WhatsApp Directo</span>
          </a>
        </div>
      </div>
    </div>
  );
}
