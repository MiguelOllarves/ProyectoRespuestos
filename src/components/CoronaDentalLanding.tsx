import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  CalendarHeart,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  HeartHandshake,
  MapPin,
  Menu,
  Navigation,
  Phone,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Stethoscope,
  X,
} from 'lucide-react';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { GoogleGIcon, InstagramIcon, WhatsAppIcon } from './Icons';

const CURRENT_YEAR = new Date().getFullYear();

type SpecialtyKey =
  | 'general'
  | 'ortodoncia'
  | 'cirugia'
  | 'estetica'
  | 'endodoncia'
  | 'periodoncia'
  | 'odontopediatria';

interface SpecialtyDetail {
  key: SpecialtyKey;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  whenToVisit: string;
  benefits: string[];
  image: string;
  imageAlt: string;
}

const SPECIALTIES: SpecialtyDetail[] = [
  {
    key: 'general',
    label: 'Odontología General',
    eyebrow: 'Prevención y Cuidado Integral',
    title: 'Diagnóstico honesto, limpieza y resinas estéticas',
    description:
      'Tu punto de partida para una boca sana. Evaluamos cada pieza con calma, retiramos sarro con ultrasonido y restauramos caries con resinas del color natural de tu diente.',
    whenToVisit: 'Cada 6 meses o ante cualquier molestia leve o sensibilidad.',
    benefits: ['Limpieza dental profunda', 'Resinas estéticas sin mercurio', 'Plan preventivo claro'],
    image: '/images/corona-odontologia/consultorio.jpg',
    imageAlt: 'Unidad odontológica moderna de Corona Clínica Odontológica en Fuerte Tiuna',
  },
  {
    key: 'ortodoncia',
    label: 'Ortodoncia',
    eyebrow: 'Alineación y Mordida Funcional',
    title: 'Ortodoncia personalizada con seguimiento cercano',
    description:
      'Corregimos apiñamientos, espacios y problemas de mordida con controles mensuales cuidadosos, cuidando tanto la estética de tu sonrisa como la salud de tus encías.',
    whenToVisit: 'Si notas dientes montados, separados o desgaste al masticar.',
    benefits: ['Brackets metálicos y estéticos', 'Controles mensuales puntuales', 'Higiene guiada'],
    image: '/images/corona-odontologia/ortodoncia.jpg',
    imageAlt: 'Procedimiento de ortodoncia con brackets en Corona Clínica Odontológica',
  },
  {
    key: 'cirugia',
    label: 'Cirugía Bucal',
    eyebrow: 'Manos Expertas y Delicadas',
    title: 'Extracciones y cirugía bucal sin traumas ni angustias',
    description:
      'Nuestros pacientes destacan la suavidad y seguridad de nuestro equipo quirúrgico, incluso en extracciones múltiples o cordales retenidas, con acompañamiento post-operatorio.',
    whenToVisit: 'Cordales con dolor, piezas fracturadas o indicación de extracción.',
    benefits: ['Anestesia gentil y efectiva', 'Protocolo estéril riguroso', 'Control de recuperación'],
    image: '/images/corona-odontologia/cirugia.jpg',
    imageAlt: 'Especialistas realizando cirugía bucal en Corona Clínica Odontológica',
  },
  {
    key: 'estetica',
    label: 'Estética y Láser',
    eyebrow: '¡Expertos en Sonrisas Perfectas!',
    title: 'Estética dental y odontología asistida por láser',
    description:
      'Armonizamos forma, proporción gingival y luminosidad dental mediante técnicas conservadoras y láser odontológico para resultados naturales y recuperación rápida.',
    whenToVisit: 'Cuando deseas aclarar tu sonrisa, cerrar espacios o nivelar encías.',
    benefits: ['Contorno gingival con láser', 'Blanqueamiento seguro', 'Armonía facial natural'],
    image: '/images/corona-odontologia/laser.jpg',
    imageAlt: 'Tratamiento estético periodontal con láser en Corona Clínica Odontológica',
  },
  {
    key: 'endodoncia',
    label: 'Endodoncia',
    eyebrow: 'Alivio Inmediato del Dolor',
    title: 'Tratamientos de conducto para salvar tu diente natural',
    description:
      'Eliminamos infecciones profundas y dolor dental agudo limpiando y sellando el conducto con precisión para conservar tu pieza dental sin tener que extraerla.',
    whenToVisit: 'Dolor intenso al masticar, con frío/calor o inflamación.',
    benefits: ['Alivio rápido del dolor', 'Conservación de piezas reales', 'Atención de emergencias'],
    image: '/images/corona-odontologia/atencion.jpg',
    imageAlt: 'Doctora atendiendo paciente en Corona Clínica Odontológica',
  },
  {
    key: 'periodoncia',
    label: 'Periodoncia',
    eyebrow: 'Base Fuerte para tus Dientes',
    title: 'Salud y cuidado especializado de encías y hueso',
    description:
      'Tratamos sangrado gingival, inflamación y enfermedad periodontal con terapias profundas suaves que protegen el soporte natural de toda tu dentadura.',
    whenToVisit: 'Encías inflamadas, sangrado al cepillarte o mal aliento persistente.',
    benefits: ['Control de sangrado gingival', 'Raspado y alisado suave', 'Mantenimiento periódico'],
    image: '/images/corona-odontologia/laser.jpg',
    imageAlt: 'Terapia periodontal especializada en Corona Clínica Odontológica',
  },
  {
    key: 'odontopediatria',
    label: 'Odontopediatría',
    eyebrow: 'Niños Sin Miedo al Dentista',
    title: 'Atención paciente, cálida y divertida para los más pequeños',
    description:
      'Creamos experiencias positivas desde la primera consulta para que niños y adolescentes crezcan sin pánico dental y con hábitos saludables para toda la vida.',
    whenToVisit: 'Desde la aparición de los primeros dientes o control escolar.',
    benefits: ['Paciencia y trato dulce', 'Sellantes y aplicación de flúor', 'Ambiente familiar'],
    image: '/images/corona-odontologia/equipo.jpg',
    imageAlt: 'Equipo amable de Corona Clínica Odontológica en Fuerte Tiuna',
  },
];

const PROTOCOL_STEPS = [
  {
    step: '01',
    title: 'Escucha cercana sin prisas',
    desc: 'Conversamos antes de tocar nada. Si sientes nervios, nos lo cuentas y avanzamos a tu ritmo.',
  },
  {
    step: '02',
    title: 'Diagnóstico claro y honesto',
    desc: 'Te explicamos paso a paso lo que necesita tu boca con palabras sencillas y presupuesto transparente.',
  },
  {
    step: '03',
    title: 'Manos suaves y anestesia gentil',
    desc: 'Nuestros doctores priorizan tu comodidad física en cada limpieza, extracción o tratamiento.',
  },
  {
    step: '04',
    title: 'Seguimiento directo por WhatsApp',
    desc: 'Acompañamos tu recuperación después de la cita y respondemos dudas directo al 0426-4042305.',
  },
] as const;

const SHIFTS = [
  { value: 'Mañana (8:00 a.m. – 12:00 m.)', title: 'Mañana', sub: '8:00 am – 12:00 m' },
  { value: 'Tarde (12:00 m. – 6:00 p.m.)', title: 'Tarde', sub: '12:00 m – 6:00 pm' },
  { value: 'Sábado (8:00 a.m. – 6:00 p.m.)', title: 'Sábado', sub: 'Horario continuo' },
] as const;

function CoronaToothMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#0E2439" />
      {/* Minimalist 3-point crown */}
      <path
        d="M15 16.5L18.5 11.5L24 15L29.5 11.5L33 16.5H15Z"
        fill="#38BDF8"
      />
      {/* Stylized clinical tooth */}
      <path
        d="M16.5 20.5C16.5 18.8 18 17.5 20 17.5C21.8 17.5 22.8 18.5 24 18.5C25.2 18.5 26.2 17.5 28 17.5C30 17.5 31.5 18.8 31.5 20.5C31.5 24.5 29.8 27.5 29.2 31.5C28.8 34 27.9 36.5 26.5 36.5C25.2 36.5 25 32.5 24 32.5C23 32.5 22.8 36.5 21.5 36.5C20.1 36.5 19.2 34 18.8 31.5C18.2 27.5 16.5 24.5 16.5 20.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

interface CoronaDentalLandingProps {
  demo: DemoConfig;
}

export function CoronaDentalLanding({ demo }: CoronaDentalLandingProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSpecKey, setActiveSpecKey] = useState<SpecialtyKey>('general');

  // Clinical Appointment & Anxiety-Care Scheduler State
  const [visitMode, setVisitMode] = useState<'Cita de Valoración' | 'Emergencia Dental Hoy'>(
    'Cita de Valoración'
  );
  const [anxietyCare, setAnxietyCare] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('Odontología General');
  const [shift, setShift] = useState<string>(SHIFTS[0].value);
  const [notes, setNotes] = useState('');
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

  const activeSpec = SPECIALTIES.find((s) => s.key === activeSpecKey) ?? SPECIALTIES[0];

  const jumpToAppointment = (opts: {
    specialty?: string;
    mode?: 'Cita de Valoración' | 'Emergencia Dental Hoy';
  }) => {
    if (opts.specialty) setSpecialty(opts.specialty);
    if (opts.mode) setVisitMode(opts.mode);
    setSubmittedUrl(null);
    setError(null);
    const el = document.getElementById('cita');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim()) {
      setError('Por favor ingresa tu nombre completo y tu teléfono / WhatsApp.');
      return;
    }

    const lines = [
      `Hola *Corona Clínica Odontológica* 🦷✨`,
      `Solicito agendar cita desde su página web:`,
      ``,
      `👤 *Paciente:* ${fullName.trim()}`,
      `📱 *Teléfono / WhatsApp:* ${phone.trim()}`,
      `📌 *Tipo de atención:* ${visitMode}`,
      `🩺 *Especialidad:* ${specialty}`,
      `🕒 *Turno preferido:* ${shift}`,
      `💙 *Preferencia de trato:* ${
        anxietyCare
          ? 'Siento nervios al odontólogo — agradezco trato extra suave y explicación paso a paso'
          : 'Consulta estándar'
      }`,
      `📝 *Notas:* ${notes.trim() || 'Sin notas adicionales'}`,
      ``,
      `📍 Sede: Fuerte Tiuna, Torre A11, Local L2.`,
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

  const navLinks = [
    { label: 'Especialidades', href: '#especialidades' },
    { label: 'Sin Miedo', href: '#protocolo' },
    { label: 'Nosotros', href: '#nosotros' },
    { label: 'Agendar Cita', href: '#cita' },
    { label: 'Pacientes', href: '#opiniones' },
  ];

  return (
    <div
      style={{ fontFamily: 'var(--font-clinical)' }}
      className="min-h-screen bg-[#FAFBFD] text-[#0E2439] selection:bg-[#0284C7] selection:text-white"
    >
      {/* Floating Luminous Pearl-White Header */}
      <header className="sticky top-0 z-50 w-full px-3 pt-3 sm:px-6">
        <div
          className={`mx-auto max-w-screen-2xl rounded-2xl border transition-all duration-300 ${
            scrolled
              ? 'border-sky-200/80 bg-white/95 shadow-xl shadow-sky-950/8 backdrop-blur-md'
              : 'border-slate-200/80 bg-white/88 shadow-md shadow-sky-950/5 backdrop-blur-md'
          }`}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 xl:gap-8">
            {/* Custom Dental Brand Mark */}
            <a href="#inicio" className="group flex min-w-0 shrink items-center gap-3">
              <CoronaToothMark className="h-10 w-10 shrink-0 transition-transform duration-300 group-hover:scale-105" />
              <div className="min-w-0 leading-tight">
                <span className="block truncate whitespace-nowrap text-sm font-extrabold tracking-tight text-[#0E2439] sm:text-base">
                  CORONA <span className="text-[#0284C7]">CLÍNICA ODONTOLÓGICA</span>
                </span>
                <span className="block truncate text-[11px] font-semibold text-slate-500">
                  5.0 ★ Google · Fuerte Tiuna, Caracas
                  <span className="hidden 2xl:inline"> · Lun a Sáb 8am–6pm</span>
                </span>
              </div>
            </a>

            {/* Single-line Spacious Desktop Nav */}
            <div className="hidden shrink-0 items-center lg:flex lg:gap-5 xl:gap-7">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap text-sm font-semibold text-slate-600 transition-colors hover:text-[#0284C7]"
                >
                  {link.label}
                </a>
              ))}

              <a
                href="tel:+582126830229"
                className="hidden items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#0E2439] transition-colors hover:text-[#0284C7] xl:inline-flex"
              >
                <Phone className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>0212-6830229</span>
              </a>

              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#0284C7] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition-all hover:-translate-y-0.5 hover:bg-[#0369A1]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Agendar Cita</span>
              </a>
            </div>

            {/* Mobile Controls */}
            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0284C7] px-3 py-2 text-xs font-bold text-white"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Cita</span>
              </a>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#0E2439]"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div className="border-t border-slate-100 px-4 pt-2 pb-4 lg:hidden">
              <div className="flex flex-col space-y-1">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-[#0284C7]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <a
                  href="tel:+582126830229"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-[#0E2439]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#0284C7]" />
                  <span>0212-6830229</span>
                </a>
                <a
                  href={quickWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-3 py-2.5 text-xs font-bold text-white"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <span>0426-4042305</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </header>

      <main>
        {/* 1. Luminous Editorial Hero + 3-Card Real Clinical Mosaic */}
        <section id="inicio" className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24">
          {/* Gentle ambient sky/mint glows */}
          <div className="pointer-events-none absolute -top-24 right-0 h-115 w-115 rounded-full bg-sky-100/70 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 -left-24 h-96 w-96 rounded-full bg-teal-100/55 blur-3xl" />

          <div className="relative mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              {/* Left 6 Cols: Editorial Typography + Patient-Centered CTAs */}
              <div className="lg:col-span-6">
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-1.5 text-xs font-bold text-[#0E2439]">
                  <span className="inline-flex items-center gap-1 text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-[#0E2439]">5.0 en Google Maps</span>
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-[#0284C7]">Fuerte Tiuna · Torre A11, Local L2</span>
                </div>

                <h1 className="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-[#0E2439] sm:text-5xl lg:text-[3.35rem]">
                  Odontología cálida y precisa para{' '}
                  <span
                    style={{ fontFamily: 'var(--font-editorial)' }}
                    className="font-bold text-[#0284C7] italic"
                  >
                    perder el miedo
                  </span>{' '}
                  al odontólogo.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  Somos <strong className="text-[#0E2439]">Corona Clínica Odontológica</strong>:
                  “¡Expertos en Sonrisas Perfectas!”. Reunimos 7 especialidades en Fuerte Tiuna con
                  trato cercano, explicaciones claras y manos suaves para toda tu familia.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => jumpToAppointment({ mode: 'Cita de Valoración' })}
                    className="group inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-[#0E2439] px-7 py-4 text-base font-bold text-white shadow-xl shadow-sky-950/15 transition-all hover:-translate-y-0.5 hover:bg-[#16344F]"
                  >
                    <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
                    <span>Agendar Cita por WhatsApp</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpToAppointment({ mode: 'Emergencia Dental Hoy' })}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-6 py-4 text-sm font-bold text-[#0284C7] transition-all hover:border-[#0284C7] hover:bg-sky-100 sm:text-base"
                  >
                    <Clock className="h-5 w-5" />
                    <span>¿Emergencia Dental Hoy?</span>
                  </button>
                </div>

                {/* Featured Real Patient Micro-Quote */}
                <div className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:max-w-xl">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-extrabold text-[#0284C7]">
                      WP
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        ))}
                        <span className="ml-1 text-xs font-bold text-[#0E2439]">Winan Padrón</span>
                        <span className="text-[11px] text-slate-400">· Reseña Google</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 italic">
                        “Por personas como ellos es que he perdido el pánico que tenía de ir al
                        odontólogo, la verdad son un amor, los recomiendo con ojos cerrados.”
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 6 Cols: Asymmetric 3-Card Real Clinical Photo Mosaic */}
              <div className="lg:col-span-6">
                <div className="grid grid-cols-12 gap-4">
                  {/* Main Team Photo Card (7 cols) */}
                  <div className="relative col-span-12 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl sm:col-span-7">
                    <img
                      src="/images/corona-odontologia/equipo.jpg"
                      alt="Equipo de odontólogos de Corona Clínica Odontológica en Fuerte Tiuna"
                      className="aspect-square w-full object-cover object-top"
                    />
                    <div className="border-t border-slate-100 bg-white px-4 py-3">
                      <p className="text-xs font-extrabold text-[#0E2439]">
                        Equipo Multidisciplinario Real
                      </p>
                      <p className="text-[11px] text-slate-500">
                        ¡Expertos en Sonrisas Perfectas! · Fuerte Tiuna
                      </p>
                    </div>
                  </div>

                  {/* Right Stacked Duo (5 cols) */}
                  <div className="col-span-12 flex flex-col gap-4 sm:col-span-5">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
                      <img
                        src="/images/corona-odontologia/atencion.jpg"
                        alt="Atención odontológica dedicada en Corona Clínica Odontológica"
                        className="aspect-4/3 w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between rounded-3xl border border-sky-200 bg-linear-to-br from-[#0E2439] to-[#16344F] p-5 text-white shadow-lg">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          <span>Horario Continuo</span>
                        </span>
                        <p className="mt-3 text-base font-extrabold">Lun. a Sáb.</p>
                        <p className="text-sm font-semibold text-sky-300">8:00 a.m. – 6:00 p.m.</p>
                      </div>
                      <p className="mt-3 border-t border-white/15 pt-2.5 text-[11px] text-slate-300">
                        Emergencias WhatsApp: <strong className="text-white">0426-4042305</strong>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive 7-Specialty Clinical Explorer */}
        <section id="especialidades" className="border-y border-slate-200/80 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#0284C7] uppercase ring-1 ring-sky-200">
                <Stethoscope className="h-3.5 w-3.5" />
                <span>7 Especialidades en Un Mismo Lugar</span>
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0E2439] sm:text-4xl">
                Explora cada especialidad según lo que tu{' '}
                <span
                  style={{ fontFamily: 'var(--font-editorial)' }}
                  className="text-[#0284C7] italic"
                >
                  sonrisa necesita
                </span>
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Haz clic en cualquiera de nuestras 7 especialidades reales para ver cómo trabajamos y
                agendar tu valoración directa.
              </p>
            </div>

            {/* 7 Specialty Tabs */}
            <div
              role="tablist"
              aria-label="Especialidades odontológicas"
              className="mt-10 flex flex-wrap justify-center gap-2"
            >
              {SPECIALTIES.map((item) => {
                const selected = item.key === activeSpecKey;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveSpecKey(item.key)}
                    className={`cursor-pointer rounded-full px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                      selected
                        ? 'bg-[#0E2439] text-white shadow-lg shadow-sky-950/15'
                        : 'border border-slate-200 bg-[#FAFBFD] text-slate-600 hover:border-sky-300 hover:text-[#0284C7]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Active Clinical Stage */}
            <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-[#FAFBFD] shadow-xl shadow-sky-950/5">
              <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-[#0284C7]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{activeSpec.eyebrow}</span>
                  </span>
                  <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0E2439] sm:text-3xl">
                    {activeSpec.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-slate-600">
                    {activeSpec.description}
                  </p>

                  <div className="mt-5 rounded-2xl border border-sky-200/80 bg-white p-4">
                    <p className="text-xs font-extrabold tracking-wider text-[#0284C7] uppercase">
                      ¿Cuándo acudir?
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {activeSpec.whenToVisit}
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2.5">
                    {activeSpec.benefits.map((b) => (
                      <li
                        key={b}
                        className="flex items-center gap-2.5 text-sm font-semibold text-[#0E2439]"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#0284C7]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() =>
                      jumpToAppointment({
                        specialty: activeSpec.label,
                        mode: 'Cita de Valoración',
                      })
                    }
                    className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#0284C7] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-600/20 transition-all hover:-translate-y-0.5 hover:bg-[#0369A1]"
                  >
                    <CalendarHeart className="h-4 w-4" />
                    <span>Agendar Valoración de {activeSpec.label}</span>
                  </button>
                </div>

                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
                    <img
                      src={activeSpec.image}
                      alt={activeSpec.imageAlt}
                      className="aspect-4/3 w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Protocolo Sin Miedo */}
        <section id="protocolo" className="bg-[#0E2439] py-20 text-white sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-sky-300 uppercase">
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>Protocolo Sin Miedo</span>
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Diseñado para que vengas{' '}
                <span
                  style={{ fontFamily: 'var(--font-editorial)' }}
                  className="text-sky-300 italic"
                >
                  tranquilo y confiado
                </span>
              </h2>
              <p className="mt-3 text-base text-slate-300">
                Sabemos que muchas personas posponen su salud bucal por nervios o malas experiencias
                previas. Aquí cambiamos esa historia desde que entras por la puerta.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {PROTOCOL_STEPS.map((step) => (
                <article
                  key={step.step}
                  className="rounded-3xl border border-white/12 bg-[#16344F]/75 p-6 backdrop-blur-sm transition-transform hover:-translate-y-1"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-400/20 text-sm font-extrabold text-sky-300">
                    {step.step}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{step.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Sobre Nosotros (Magazine Split Layout) */}
        <section id="nosotros" className="bg-[#FAFBFD] py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
                    <img
                      src="/images/corona-odontologia/cirugia.jpg"
                      alt="Especialistas de Corona Clínica Odontológica trabajando en equipo"
                      className="aspect-4/5 max-h-105 w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="col-span-4 flex flex-col gap-4">
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                      <img
                        src="/images/corona-odontologia/consultorio.jpg"
                        alt="Consultorio dental en Corona Clínica Odontológica"
                        className="aspect-square w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-center rounded-2xl bg-sky-50 p-4 text-center ring-1 ring-sky-200">
                      <p className="text-2xl font-extrabold text-[#0284C7]">5.0 ★</p>
                      <p className="mt-1 text-[11px] font-bold text-[#0E2439]">
                        Reseñas perfectas en Google
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#0284C7] uppercase ring-1 ring-sky-200">
                  Sobre Nosotros · Fuerte Tiuna
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0E2439] sm:text-4xl">
                  “¡Expertos en{' '}
                  <span
                    style={{ fontFamily: 'var(--font-editorial)' }}
                    className="text-[#0284C7] italic"
                  >
                    Sonrisas Perfectas
                  </span>
                  !”
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  Somos un centro de odontología especializado en distintos tratamientos para que tu
                  boca tenga una excelente salud, combinando rigor clínico, trato cálido y
                  servicio cercano en Fuerte Tiuna, Caracas.
                </p>
                <p className="mt-3 text-base leading-relaxed text-slate-600">
                  Pacientes que llegan con pánico o procedimientos delicados salen agradeciendo el
                  cariño, la paciencia y el profesionalismo de todo el equipo.
                </p>

                <div className="mt-7 grid grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-2xl font-extrabold text-[#0284C7]">5.0★</p>
                    <p className="mt-1 text-xs font-bold text-[#0E2439]">Google Maps</p>
                    <p className="text-[11px] text-slate-500">Calificación perfecta</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-2xl font-extrabold text-[#0284C7]">7</p>
                    <p className="mt-1 text-xs font-bold text-[#0E2439]">Especialidades</p>
                    <p className="text-[11px] text-slate-500">En un solo lugar</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-2xl font-extrabold text-[#0284C7]">Lun–Sáb</p>
                    <p className="mt-1 text-xs font-bold text-[#0E2439]">8am – 6pm</p>
                    <p className="text-[11px] text-slate-500">+ Emergencias WA</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Clinical Appointment & Anxiety-Care Scheduler */}
        <section id="cita" className="border-y border-slate-200/80 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              {/* Left 5 Cols */}
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#0284C7] uppercase ring-1 ring-sky-200">
                  <Smile className="h-3.5 w-3.5" />
                  <span>Reserva Fácil y Sin Estrés</span>
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0E2439] sm:text-4xl">
                  Agenda tu cita en{' '}
                  <span
                    style={{ fontFamily: 'var(--font-editorial)' }}
                    className="text-[#0284C7] italic"
                  >
                    1 minuto
                  </span>
                </h2>
                <p className="mt-3 text-base text-slate-600">
                  Elige tu especialidad, turno preferido y cuéntanos si sientes nervios para
                  prepararte una bienvenida tranquila. Confirmamos directo por WhatsApp.
                </p>

                <div className="mt-8 rounded-3xl bg-[#0E2439] p-6 text-white shadow-xl">
                  <p className="text-xs font-extrabold tracking-widest text-sky-300 uppercase">
                    Canales Directos de la Clínica
                  </p>
                  <div className="mt-4 space-y-3 text-sm">
                    <a
                      href={quickWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-2xl bg-[#16344F] px-4 py-3 transition-colors hover:bg-[#1e4365]"
                    >
                      <span className="flex items-center gap-2.5 font-bold">
                        <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
                        <span>WhatsApp / Emergencias</span>
                      </span>
                      <span className="font-extrabold text-sky-300">0426-4042305</span>
                    </a>
                    <a
                      href="tel:+582126830229"
                      className="flex items-center justify-between rounded-2xl bg-[#16344F] px-4 py-3 transition-colors hover:bg-[#1e4365]"
                    >
                      <span className="flex items-center gap-2.5 font-bold">
                        <Phone className="h-5 w-5 text-sky-300" />
                        <span>Teléfono Fijo Clínica</span>
                      </span>
                      <span className="font-extrabold text-white">0212-6830229</span>
                    </a>
                  </div>
                  <p className="mt-4 text-xs text-slate-300">
                    Horario: <strong className="text-white">Lunes a Sábado 8:00 am – 6:00 pm</strong>{' '}
                    · Av. Principal de Fuerte Tiuna, Torre A11, Local L2.
                  </p>
                </div>
              </div>

              {/* Right 7 Cols: Clinical Booking Card */}
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-sky-950/8">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#FAFBFD] px-6 py-5 sm:px-8">
                    <div>
                      <h3 className="text-lg font-extrabold text-[#0E2439] sm:text-xl">
                        Solicitud de Cita Odontológica
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Conexión directa al WhatsApp de Corona Clínica Odontológica (0426-4042305)
                      </p>
                    </div>

                    {/* Visit Mode Pill Toggle */}
                    <div className="inline-flex rounded-xl bg-slate-100 p-1">
                      {(['Cita de Valoración', 'Emergencia Dental Hoy'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setVisitMode(mode)}
                          className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                            visitMode === mode
                              ? 'bg-[#0E2439] text-white shadow'
                              : 'text-slate-600 hover:text-[#0E2439]'
                          }`}
                        >
                          {mode === 'Cita de Valoración' ? 'Valoración' : 'Emergencia'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8" noValidate>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="corona-name"
                          className="block text-xs font-bold tracking-wide text-slate-700 uppercase"
                        >
                          Nombre completo <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="corona-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ej. Zuleyka García"
                          className="corona-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="corona-phone"
                          className="block text-xs font-bold tracking-wide text-slate-700 uppercase"
                        >
                          Teléfono / WhatsApp <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="corona-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Ej. 0426-1234567"
                          className="corona-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="corona-specialty"
                          className="block text-xs font-bold tracking-wide text-slate-700 uppercase"
                        >
                          Especialidad o tratamiento
                        </label>
                        <select
                          id="corona-specialty"
                          value={specialty}
                          onChange={(e) => setSpecialty(e.target.value)}
                          className="corona-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-semibold"
                        >
                          {SPECIALTIES.map((s) => (
                            <option key={s.key} value={s.label}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <span className="block text-xs font-bold tracking-wide text-slate-700 uppercase">
                          Turno preferido
                        </span>
                        <div className="mt-1.5 grid grid-cols-3 gap-2">
                          {SHIFTS.map((opt) => {
                            const selected = shift === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setShift(opt.value)}
                                className={`cursor-pointer rounded-xl border px-2 py-2 text-center transition-all ${
                                  selected
                                    ? 'border-[#0284C7] bg-sky-50 text-[#0284C7] ring-2 ring-sky-200'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                                }`}
                              >
                                <span className="block text-xs font-extrabold">{opt.title}</span>
                                <span className="block text-[10px] opacity-80">{opt.sub}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Signature Dental Anxiety Comfort Toggle */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={anxietyCare}
                      onClick={() => setAnxietyCare((prev) => !prev)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                        anxietyCare
                          ? 'border-[#0284C7] bg-sky-50/90 ring-2 ring-sky-200'
                          : 'border-slate-200 bg-[#FAFBFD] hover:border-sky-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <HeartHandshake
                          className={`mt-0.5 h-5 w-5 shrink-0 ${
                            anxietyCare ? 'text-[#0284C7]' : 'text-slate-400'
                          }`}
                        />
                        <div>
                          <p className="text-sm font-extrabold text-[#0E2439]">
                            Siento nervios al odontólogo — prefiero trato extra suave
                          </p>
                          <p className="text-xs text-slate-500">
                            Actívalo para avisar al equipo y recibirte con calma y explicación paso a
                            paso.
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                          anxietyCare ? 'bg-[#0284C7]' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            anxietyCare ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>

                    <div>
                      <label
                        htmlFor="corona-notes"
                        className="block text-xs font-bold tracking-wide text-slate-700 uppercase"
                      >
                        Motivo o comentarios breves
                      </label>
                      <textarea
                        id="corona-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Ej. Quisiera limpieza dental el viernes en la tarde, o consultar por una extracción..."
                        className="corona-input mt-1.5 w-full resize-none rounded-xl px-4 py-3 text-sm font-medium"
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
                      className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-[#0284C7] px-6 py-4 text-base font-extrabold text-white shadow-xl shadow-sky-600/20 transition-all hover:-translate-y-0.5 hover:bg-[#0369A1]"
                    >
                      <WhatsAppIcon className="h-5 w-5" />
                      <span>Confirmar Cita por WhatsApp</span>
                    </button>

                    {submittedUrl && (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                          <div className="flex-1">
                            <p className="text-sm font-extrabold">
                              ¡Solicitud lista para enviar a Corona Clínica Odontológica!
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

        {/* 6. Real Verified 5.0 Google Reviews */}
        <section id="opiniones" className="bg-[#FAFBFD] py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#0284C7] uppercase ring-1 ring-sky-200">
                  Opiniones Verificadas en Google
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0E2439] sm:text-4xl">
                  Pacientes que llegaron con nervios y salieron sonriendo
                </h2>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                <GoogleGIcon className="h-7 w-7" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold text-[#0E2439]">5.0</span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-slate-500">
                    100% calificaciones 5★ en Google Maps
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {demo.testimonials.reviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <GoogleGIcon className="h-4 w-4" />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed font-medium text-slate-700">
                      “{review.text}”
                    </p>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {review.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0284C7]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-extrabold text-[#0E2439]">{review.author}</span>
                      <BadgeCheck className="h-4 w-4 text-blue-500" />
                      <span className="text-xs text-slate-400">· {review.role}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Fuerte Tiuna Location & Social Links */}
        <section id="ubicacion" className="border-t border-slate-200 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-[#FAFBFD] p-6 sm:p-8 lg:col-span-5">
                <div className="space-y-5">
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest text-[#0284C7] uppercase">
                    <MapPin className="h-4 w-4" />
                    <span>Sede Fuerte Tiuna · Caracas</span>
                  </span>
                  <h2 className="text-2xl font-extrabold text-[#0E2439] sm:text-3xl">
                    Av. Principal de Fuerte Tiuna, Torre A11, Local L2
                  </h2>
                  <p className="text-sm text-slate-600">
                    Te atendemos de <strong className="text-[#0E2439]">Lunes a Sábado</strong> en
                    horario continuo de <strong className="text-[#0E2439]">8:00 am a 6:00 pm</strong>.
                  </p>

                  <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm font-semibold">
                    <a
                      href="https://www.instagram.com/clinica_corona/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-[#0E2439] hover:text-[#0284C7]"
                    >
                      <InstagramIcon className="h-4 w-4 text-[#0284C7]" />
                      <span>Instagram: @clinica_corona</span>
                    </a>
                    <a
                      href="https://www.facebook.com/p/Corona-Clinica-Odontol%C3%B3gica-100041266706221/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-[#0E2439] hover:text-[#0284C7]"
                    >
                      <ExternalLink className="h-4 w-4 text-[#0284C7]" />
                      <span>Facebook: Corona Clínica Odontológica</span>
                    </a>
                  </div>
                </div>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  <a
                    href={demo.identity.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E2439] px-4 py-3 text-sm font-bold text-white hover:bg-[#16344F]"
                  >
                    <Navigation className="h-4 w-4" />
                    <span>Google Maps</span>
                  </a>
                  <a
                    href={demo.identity.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-[#0E2439] hover:border-[#0284C7]"
                  >
                    <ExternalLink className="h-4 w-4 text-[#0284C7]" />
                    <span>Ir con Waze</span>
                  </a>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg lg:col-span-7">
                <div className="relative h-95 w-full sm:h-110 lg:h-full lg:min-h-115">
                  <iframe
                    title="Ubicación de Corona Clínica Odontológica en Fuerte Tiuna, Caracas"
                    src={demo.identity.mapEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                  <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex justify-start sm:right-auto">
                    <div className="pointer-events-auto inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 text-xs font-bold text-[#0E2439] shadow-xl backdrop-blur-md">
                      <ShieldCheck className="h-4 w-4 text-[#0284C7]" />
                      <span>Corona Clínica Odontológica · Torre A11, Local L2</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Cerulean-to-Navy Final CTA Band */}
        <section className="bg-linear-to-r from-[#0E2439] to-[#0284C7] py-12 text-white">
          <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 lg:flex-row lg:px-8 lg:text-left">
            <div>
              <p className="text-xs font-extrabold tracking-widest text-sky-200 uppercase">
                Corona Clínica Odontológica · ¡Expertos en Sonrisas Perfectas!
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                ¿Listo para cuidar tu sonrisa con calma y confianza?
              </h2>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-4 text-sm font-extrabold text-[#0E2439] shadow-xl transition-transform hover:-translate-y-0.5 sm:text-base"
              >
                <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
                <span>Agendar por WhatsApp</span>
              </a>
              <a
                href="tel:+582126830229"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/40 px-5 py-4 text-sm font-bold text-white hover:border-white sm:text-base"
              >
                <Phone className="h-4 w-4" />
                <span>0212-6830229</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Light-on-Navy Footer */}
      <footer className="bg-[#091A2B] pt-10 pb-28 text-xs text-slate-300 sm:pb-10">
        <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {CURRENT_YEAR} Corona Clínica Odontológica — “¡Expertos en Sonrisas Perfectas!”.
          </p>
          <p>Av. Principal de Fuerte Tiuna, Torre A11, Local L2 · @clinica_corona</p>
        </div>
      </footer>

      {/* Floating WhatsApp (Desktop) + Sticky Bottom Bar (Mobile) */}
      <a
        href={quickWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Agendar cita por WhatsApp con Corona Clínica Odontológica"
        className="fixed right-5 bottom-6 z-50 hidden items-center gap-3 rounded-full bg-[#25D366] py-3 pr-5 pl-4 text-white shadow-2xl shadow-sky-950/30 ring-4 ring-[#25D366]/25 transition-all hover:-translate-y-1 hover:bg-[#1ebe5b] sm:inline-flex"
      >
        <WhatsAppIcon className="h-5 w-5" />
        <div className="leading-tight">
          <span className="block text-[10px] font-bold tracking-wider uppercase">
            5.0★ · Lun–Sáb 8am–6pm
          </span>
          <span className="block text-sm font-extrabold">Agendar por WhatsApp</span>
        </div>
      </a>

      <div className="fixed right-0 bottom-0 left-0 z-50 border-t border-slate-200 bg-white/95 px-3 py-2.5 shadow-2xl backdrop-blur-md sm:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href="tel:+582126830229"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-3 text-xs font-extrabold text-[#0E2439]"
          >
            <Phone className="h-4 w-4 text-[#0284C7]" />
            <span>0212-6830229</span>
          </a>
          <a
            href={quickWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 py-3 text-xs font-extrabold text-white"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>WhatsApp Citas</span>
          </a>
        </div>
      </div>
    </div>
  );
}
