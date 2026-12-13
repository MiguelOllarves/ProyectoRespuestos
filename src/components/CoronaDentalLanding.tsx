import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Flag,
  HeartHandshake,
  Lock,
  MapPin,
  Menu,
  Minus,
  Navigation,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { GoogleGIcon, InstagramIcon, WhatsAppIcon } from './Icons';

const CURRENT_YEAR = new Date().getFullYear();

interface ServiceCardData {
  id: string;
  tag: string;
  title: string;
  summary: string;
  whenToVisit: string;
  benefits: string[];
  image: string;
  imageAlt: string;
  featured?: boolean;
}

const SERVICES_LIST: ServiceCardData[] = [
  {
    id: 'general',
    tag: 'PREVENCIÓN INTEGRAL',
    title: 'Odontología General',
    summary:
      'Diagnóstico honesto de la A a la Z, limpieza dental ultrasónica y restauraciones estéticas en resina del tono natural de tu diente.',
    whenToVisit: 'Cada 6 meses o ante cualquier sensibilidad o chequeo preventivo.',
    benefits: ['Limpieza ultrasónica suave', 'Resinas estéticas sin mercurio', 'Plan claro sin sorpresas'],
    image: '/images/corona-odontologia/consultorio.jpg',
    imageAlt: 'Unidad odontológica de Corona Clínica Odontológica en Fuerte Tiuna',
  },
  {
    id: 'ortodoncia',
    tag: 'ESPECIALIDAD PRINCIPAL',
    title: 'Ortodoncia Personalizada',
    summary:
      'Corrige tu mordida y alinea tu sonrisa con brackets metálicos o estéticos, controles mensuales puntuales y seguimiento cercano.',
    whenToVisit: 'Si notas dientes montados, separados o molestias al masticar.',
    benefits: ['Brackets metálicos y estéticos', 'Controles mensuales cuidadosos', 'Higiene guiada'],
    image: '/images/corona-odontologia/ortodoncia.jpg',
    imageAlt: 'Tratamiento de ortodoncia en Corona Clínica Odontológica',
    featured: true,
  },
  {
    id: 'cirugia',
    tag: 'CIRUGÍA DELICADA',
    title: 'Cirugía Bucal y Extracciones',
    summary:
      'Exodoncia segura de piezas simples, múltiples o cordales retenidas con anestesia cuidadosa y acompañamiento post-operatorio.',
    whenToVisit: 'Cordales con molestia, piezas fracturadas o indicación quirúrgica.',
    benefits: ['Anestesia gentil y efectiva', 'Protocolo estéril riguroso', 'Recuperación acompañada'],
    image: '/images/corona-odontologia/cirugia.jpg',
    imageAlt: 'Especialistas realizando cirugía bucal en Corona Clínica Odontológica',
  },
  {
    id: 'estetica',
    tag: 'SONRISAS PERFECTAS',
    title: 'Estética Dental y Láser',
    summary:
      'Armonizamos forma, tono y contorno gingival mediante técnicas conservadoras y tecnología láser para sonrisas naturales y luminosas.',
    whenToVisit: 'Cuando deseas aclarar tu sonrisa, nivelar encías o renovar restauraciones.',
    benefits: ['Contorno gingival con láser', 'Aclaramiento dental seguro', 'Acabado natural'],
    image: '/images/corona-odontologia/laser.jpg',
    imageAlt: 'Tratamiento estético con láser en Corona Clínica Odontológica',
  },
  {
    id: 'endodoncia',
    tag: 'TERAPIA PULPAR',
    title: 'Tratamiento de Conducto',
    summary:
      'Salva tus dientes naturales sin dolor. Eliminamos infecciones profundas y aliviamos molestias agudas para conservar cada pieza.',
    whenToVisit: 'Dolor intenso con frío o calor, al masticar o inflamación.',
    benefits: ['Alivio rápido del dolor', 'Conservación del diente natural', 'Atención de urgencias'],
    image: '/images/corona-odontologia/atencion.jpg',
    imageAlt: 'Doctora atendiendo tratamiento dental en Corona Clínica Odontológica',
  },
  {
    id: 'periodoncia',
    tag: 'SALUD DE ENCÍAS',
    title: 'Periodoncia Especializada',
    summary:
      'Cuidamos el soporte natural de tu dentadura tratando inflamación, sarro subgingival y sangrado de encías con manos delicadas.',
    whenToVisit: 'Encías inflamadas, sangrado al cepillarte o sensibilidad gingival.',
    benefits: ['Control del sangrado gingival', 'Raspado suave y preciso', 'Mantenimiento periódico'],
    image: '/images/corona-odontologia/laser.jpg',
    imageAlt: 'Cuidado periodontal en Corona Clínica Odontológica',
  },
  {
    id: 'odontopediatria',
    tag: 'TODA LA FAMILIA',
    title: 'Odontopediatría Sin Miedo',
    summary:
      'Atención dulce, paciente y positiva para niños y adolescentes, logrando consultas felices sin llanto ni miedo al odontólogo.',
    whenToVisit: 'Desde los primeros dientes o chequeos escolares preventivos.',
    benefits: ['Paciencia y calidez infantil', 'Sellantes y flúor preventivo', 'Ambiente familiar'],
    image: '/images/corona-odontologia/equipo.jpg',
    imageAlt: 'Equipo familiar de Corona Clínica Odontológica en Caracas',
  },
];

const TEAM_HIGHLIGHTS = [
  {
    badge: 'EQUIPO MULTIDISCIPLINARIO',
    title: 'Especialistas en Fuerte Tiuna',
    subtitle: '7 áreas integradas bajo un mismo techo',
    image: '/images/corona-odontologia/equipo.jpg',
    alt: 'Equipo completo de Corona Clínica Odontológica',
  },
  {
    badge: 'TRATO SIN MIEDO',
    title: 'Calidez en Cada Consulta',
    subtitle: 'Atención paciente ideal si sientes nervios',
    image: '/images/corona-odontologia/atencion.jpg',
    alt: 'Atención cercana al paciente en Corona Clínica Odontológica',
    highlighted: true,
  },
  {
    badge: 'CIRUGÍA Y PRECISIÓN',
    title: 'Manos Expertas y Suaves',
    subtitle: 'Extracciones y procedimientos cuidadosos',
    image: '/images/corona-odontologia/cirugia.jpg',
    alt: 'Equipo realizando cirugía bucal en Corona Clínica Odontológica',
  },
  {
    badge: 'TECNOLOGÍA Y LÁSER',
    title: 'Consultorios Equipados',
    subtitle: 'Torre A11, Local L2 · Lun a Sáb',
    image: '/images/corona-odontologia/consultorio.jpg',
    alt: 'Consultorio dental moderno de Corona Clínica Odontológica',
  },
] as const;

const DENTAL_TIPS = [
  {
    id: 'frecuencia',
    readTime: '3 min de lectura',
    title: '¿Cada Cuánto Ir al Odontólogo?',
    summary:
      'Descubre la frecuencia recomendada para chequeos preventivos y por qué no debes esperar a sentir dolor para consultar.',
    detail:
      'Una revisión y limpieza profesional cada 6 meses permite detectar caries iniciales o inflamación de encías antes de que requieran conducto o extracciones, ahorrando tiempo, molestias e inversión.',
    image: '/images/corona-odontologia/atencion.jpg',
    alt: 'Chequeo preventivo en Corona Clínica Odontológica',
  },
  {
    id: 'sin-miedo',
    readTime: '4 min de lectura',
    title: 'Cómo Perder el Miedo al Odontólogo',
    summary:
      'Aprende pautas sencillas para sentirte tranquilo desde la primera visita y lograr una experiencia dental positiva y sin angustia.',
    detail:
      'Avisar desde que agendas que sientes nervios hace toda la diferencia: en Corona Clínica Odontológica explicamos cada paso antes de empezar, aplicamos anestesia gentil y avanzamos a tu propio ritmo.',
    image: '/images/corona-odontologia/equipo.jpg',
    alt: 'Equipo cálido de Corona Clínica Odontológica',
    highlighted: true,
  },
  {
    id: 'extraccion',
    readTime: '3 min de lectura',
    title: 'Cuidados Tras una Extracción Dental',
    summary:
      'Conoce las recomendaciones clave de las primeras 48 horas para una recuperación rápida, limpia y sin molestias innecesarias.',
    detail:
      'Aplica frío local suave el primer día, evita sorbetes o enjuagues bruscos las primeras 24 horas, sigue las indicaciones de tu odontólogo y mantén comunicación directa con nosotros por WhatsApp.',
    image: '/images/corona-odontologia/consultorio.jpg',
    alt: 'Unidad dental lista para recuperación segura',
  },
] as const;

const FAQS = [
  {
    q: '¿Cómo puedo agendar mi cita de valoración?',
    a: 'Puedes completar el formulario de abajo en 1 minuto o escribirnos directo al WhatsApp 0426-4042305 (también atendemos por el fijo 0212-6830229). Te confirmamos disponibilidad el mismo día.',
  },
  {
    q: '¿Qué especialidades y tratamientos atienden en la clínica?',
    a: 'Contamos con 7 áreas en un solo lugar: Odontología General, Ortodoncia, Cirugía Bucal (incluyendo extracciones y cordales), Estética Dental y Láser, Endodoncia, Periodoncia y Odontopediatría.',
  },
  {
    q: 'Siento mucho miedo o pánico al odontólogo, ¿cómo manejan la consulta?',
    a: 'Es nuestra mayor fortaleza según nuestros pacientes: activa la casilla "Siento nervios — prefiero trato extra suave" en el formulario y nuestro equipo te recibirá con calma, explicándote cada paso sin apuros.',
  },
  {
    q: '¿Dónde están ubicados y cuál es su horario de atención?',
    a: 'Estamos en la Av. Principal de Fuerte Tiuna, Edificio Torre A11, Local L2, Caracas 1090. Atendemos en horario corrido de lunes a sábado de 8:00 a.m. a 6:00 p.m.',
  },
  {
    q: '¿Atienden emergencias dentales el mismo día?',
    a: 'Sí. Si presentas dolor agudo, inflamación o una pieza fracturada, selecciona "Emergencia" o escríbenos directo al 0426-4042305 para darte prioridad.',
  },
] as const;

const REVIEW_BADGE_COLORS = ['bg-sky-500', 'bg-cyan-600', 'bg-teal-500'] as const;

function CoronaSkyMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="coronaSkyGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#coronaSkyGrad)" />
      <path d="M15 16L18.5 11.2L24 14.5L29.5 11.2L33 16H15Z" fill="#E0F2FE" />
      <path
        d="M16.5 20.5C16.5 18.8 18 17.5 20 17.5C21.8 17.5 22.8 18.5 24 18.5C25.2 18.5 26.2 17.5 28 17.5C30 17.5 31.5 18.8 31.5 20.5C31.5 24.5 29.8 27.5 29.2 31.5C28.8 34 27.9 36.5 26.5 36.5C25.2 36.5 25 32.5 24 32.5C23 32.5 22.8 36.5 21.5 36.5C20.1 36.5 19.2 34 18.8 31.5C18.2 27.5 16.5 24.5 16.5 20.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

interface CoronaDentalLandingProps {
  demo: DemoConfig;
  isPreview?: boolean;
  reviewCountLabel?: string;
}

export function CoronaDentalLanding({
  demo,
  isPreview = false,
  reviewCountLabel,
}: CoronaDentalLandingProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [detailService, setDetailService] = useState<ServiceCardData | null>(null);
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Booking Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredShift, setPreferredShift] = useState('Mañana (8:00 am – 12:00 m)');
  const [treatment, setTreatment] = useState('');
  const [anxietyCare, setAnxietyCare] = useState(false);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [formattedMessage, setFormattedMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = demo.seo.title;
  }, [demo.seo.title]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpToForm = (presetTreatment?: string) => {
    if (presetTreatment) setTreatment(presetTreatment);
    setDetailService(null);
    setSubmittedUrl(null);
    setError(null);
    const target = document.getElementById('contacto');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !treatment) {
      setError('Por favor completa nombre, apellido, teléfono y el tratamiento de interés.');
      return;
    }

    const lines = [
      `Hola *${demo.identity.brandName}* 🦷✨`,
      `Solicito agendar una cita de valoración desde su página web:`,
      ``,
      `👤 *Paciente:* ${firstName.trim()} ${lastName.trim()}`,
      `📱 *Teléfono / WhatsApp:* ${phone.trim()}`,
      `🩺 *Tratamiento de interés:* ${treatment}`,
      `🕒 *Turno preferido:* ${preferredShift}`,
      `🩵 *Trato preferido:* ${
        anxietyCare
          ? 'Siento nervios al odontólogo — agradezco trato extra suave y paso a paso'
          : 'Consulta regular'
      }`,
      `📝 *Mensaje:* ${notes.trim() || 'Sin mensaje adicional'}`,
      ``,
      `📍 Sede: ${demo.identity.postalAddress}.`,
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

  const heroImageSrc = isPreview
    ? '/images/corona-odontologia/atencion.jpg'
    : '/images/corona-odontologia/equipo.jpg';

  const serviceCards = isPreview
    ? SERVICES_LIST.map((srv) =>
        srv.id === 'odontopediatria'
          ? { ...srv, image: '/images/corona-odontologia/atencion.jpg' }
          : srv
      )
    : SERVICES_LIST;

  const teamCards = isPreview
    ? TEAM_HIGHLIGHTS.map((card, idx) =>
        idx === 0
          ? {
              ...card,
              title: `Especialistas en ${demo.identity.shortAddress}`,
              image: '/images/corona-odontologia/atencion.jpg',
              alt: `Atención especializada en ${demo.identity.brandName}`,
            }
          : idx === 3
            ? { ...card, subtitle: `${demo.identity.shortAddress} · ${demo.identity.hoursBadge}` }
            : card
      )
    : TEAM_HIGHLIGHTS;

  const dentalTips = isPreview
    ? DENTAL_TIPS.map((tip) =>
        tip.id === 'sin-miedo'
          ? {
              ...tip,
              detail: `Avisar desde que agendas que sientes nervios hace toda la diferencia: en ${demo.identity.brandName} explicamos cada paso antes de empezar, aplicamos anestesia gentil y avanzamos a tu propio ritmo.`,
              image: '/images/corona-odontologia/cirugia.jpg',
              alt: `Equipo cálido de ${demo.identity.brandName}`,
            }
          : tip
      )
    : DENTAL_TIPS;

  const faqsList = isPreview
    ? [
        {
          q: '¿Cómo puedo agendar mi cita de valoración?',
          a: `Puedes completar el formulario de abajo en 1 minuto o escribirnos directo al WhatsApp ${demo.identity.phoneDisplay}. Te confirmamos disponibilidad el mismo día.`,
        },
        FAQS[1],
        FAQS[2],
        {
          q: '¿Dónde están ubicados y cuál es su horario de atención?',
          a: `Estamos ubicados en ${demo.identity.address}. Horario: ${demo.identity.hoursDetail}.`,
        },
        {
          q: '¿Atienden emergencias dentales el mismo día?',
          a: `Sí. Si presentas dolor agudo, inflamación o una pieza fracturada, escríbenos directo al WhatsApp ${demo.identity.phoneDisplay} para darte prioridad.`,
        },
      ]
    : FAQS;

  const callHref = isPreview ? `tel:${demo.identity.phoneTel}` : 'tel:+582126830229';
  const callDisplay = isPreview ? demo.identity.phoneDisplay : '0212-6830229';
  const ratingBadgeText = reviewCountLabel
    ? `${demo.identity.googleRating}★ EN GOOGLE (${reviewCountLabel}) · ${demo.identity.shortAddress.toUpperCase()}`
    : `${demo.identity.googleRating}★ EN GOOGLE · FUERTE TIUNA, CARACAS`;

  const navLinks = [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Servicios', href: '#servicios' },
    { label: 'Especialistas', href: '#nosotros' },
    { label: 'Reseñas', href: '#opiniones' },
    { label: 'Consejos', href: '#consejos' },
    { label: 'Preguntas', href: '#preguntas' },
    { label: 'Contacto', href: '#contacto' },
  ];

  return (
    <div
      style={{ fontFamily: 'var(--font-clinical)' }}
      className="min-h-screen bg-white text-[#0F2942] selection:bg-[#0EA5E9] selection:text-white"
    >
      {/* Pure White Luminous Sticky Header */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'border-b border-sky-100 bg-white/95 shadow-lg shadow-sky-900/5 backdrop-blur-md'
            : 'border-b border-sky-100/70 bg-white/92 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <a href="#inicio" className="group flex min-w-0 shrink items-center gap-2.5">
            <CoronaSkyMark className="h-10 w-10 shrink-0 transition-transform duration-300 group-hover:scale-105" />
            <div className="min-w-0 leading-tight">
              <span className="block truncate whitespace-nowrap text-base font-extrabold tracking-tight text-[#0F2942]">
                {isPreview ? (
                  demo.identity.brandName
                ) : (
                  <>
                    Corona{' '}
                    <span
                      style={{ fontFamily: 'var(--font-editorial)' }}
                      className="font-bold text-[#0284C7]"
                    >
                      Clínica
                    </span>
                  </>
                )}
              </span>
              <span className="block truncate text-[11px] font-semibold text-[#64748B]">
                {isPreview ? demo.identity.shortAddress : 'Odontológica · Fuerte Tiuna'}
              </span>
            </div>
          </a>

          {/* Single-Line Desktop Nav */}
          <nav
            aria-label="Navegación principal"
            className="hidden shrink-0 items-center lg:flex lg:gap-5 xl:gap-7"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-sm font-semibold text-[#4B637A] transition-colors hover:text-[#0284C7]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Rounded-Full Sky-Blue Gradient CTA */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <a
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-linear-to-r from-[#0284C7] to-[#0EA5E9] py-2 pr-2.5 pl-4 text-sm font-bold text-white shadow-lg shadow-sky-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/30"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>Agendar Cita</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/25">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>

          {/* Mobile Controls */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <a
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-linear-to-r from-[#0284C7] to-[#0EA5E9] px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-sky-500/20"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
              <span>Agendar</span>
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sky-200 bg-[#F2F9FF] text-[#0F2942]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-sky-100 bg-white px-4 pt-2 pb-4 lg:hidden">
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#4B637A] hover:bg-[#F2F9FF] hover:text-[#0284C7]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 1. Luminous Sky-White Hero with Subtle Organic SVG Waves */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-linear-to-b from-white via-[#F5FAFF] to-[#EBF6FF] pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
        >
          {/* Subtle Airy Flowing Line Texture (matching reference screenshots) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 420"
            fill="none"
            className="pointer-events-none absolute top-10 left-0 w-full opacity-65"
          >
            <path
              d="M-60 220 C 260 120, 560 320, 900 180 C 1150 80, 1320 200, 1500 140"
              stroke="#BAE6FD"
              strokeWidth="1.3"
            />
            <path
              d="M-60 250 C 280 150, 580 350, 920 210 C 1170 110, 1340 230, 1500 170"
              stroke="#BAE6FD"
              strokeWidth="1"
            />
            <path
              d="M-60 280 C 300 180, 600 380, 940 240 C 1190 140, 1360 260, 1500 200"
              stroke="#E0F2FE"
              strokeWidth="1"
            />
          </svg>

          <div className="relative mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left 6 Cols */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-[#E0F2FE] px-4 py-1.5 text-xs font-extrabold tracking-wide text-[#0369A1]">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>{ratingBadgeText}</span>
                </div>

                <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-[#0F2942] sm:text-5xl lg:text-[3.4rem]">
                  Tu sonrisa en manos de especialistas,{' '}
                  <span className="text-[#0284C7]">con la calidez y calma que mereces</span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B637A] sm:text-lg">
                  Atención odontológica honesta, cercana y sin miedo. En{' '}
                  <strong className="font-bold text-[#0F2942]">{demo.identity.brandName}</strong> te
                  explicamos tu diagnóstico con total claridad y reunimos 7 especialidades en{' '}
                  {demo.identity.shortAddress}.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => jumpToForm()}
                    className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-linear-to-r from-[#0284C7] to-[#0EA5E9] px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-sky-500/25 transition-all hover:-translate-y-0.5 hover:shadow-2xl sm:text-base"
                  >
                    <span>Pedir Cita Online</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/25 text-xs">
                      ›
                    </span>
                  </button>

                  <a
                    href={`tel:${demo.identity.phoneTel}`}
                    className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-6 py-3.5 text-sm font-bold text-[#0284C7] shadow-sm transition-all hover:border-[#0EA5E9] hover:bg-[#F2F9FF]"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Emergencias: {demo.identity.phoneDisplay}</span>
                  </a>
                </div>

                {/* Divider + Patient Trust Strip */}
                <div className="mt-8 flex items-center gap-3.5 border-t border-sky-200/80 pt-6">
                  <div className="flex -space-x-2">
                    {['WP', 'ZG', 'YE'].map((initials, idx) => (
                      <span
                        key={initials}
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold text-white ring-2 ring-white ${REVIEW_BADGE_COLORS[idx]}`}
                      >
                        {initials}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs leading-snug text-[#4B637A] sm:text-sm">
                    <strong className="font-bold text-[#0284C7]">
                      {demo.identity.googleRating}★ en Google Maps
                    </strong>{' '}
                    · Pacientes que perdieron el pánico al odontólogo con trato amoroso.
                  </p>
                </div>
              </div>

              {/* Right 6 Cols: Dotted Sky Orbital Halo Framing Real Team Photo */}
              <div className="relative flex justify-center lg:col-span-6">
                <div className="relative w-full max-w-lg">
                  {/* Dashed orbital circle texture */}
                  <div className="pointer-events-none absolute -inset-4 rounded-full border-2 border-dashed border-sky-200/90" />

                  <div className="relative overflow-hidden rounded-4xl border-4 border-white bg-white shadow-2xl shadow-sky-900/12">
                    <img
                      src={heroImageSrc}
                      alt={`Equipo de doctores de ${demo.identity.brandName}`}
                      className="aspect-square w-full object-cover object-top"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-linear-to-r from-[#F2F9FF] to-white px-5 py-4">
                      <div>
                        <p className="text-sm font-extrabold text-[#0F2942]">
                          {isPreview ? demo.identity.brandName : '“¡Expertos en Sonrisas Perfectas!”'}
                        </p>
                        <p className="text-xs font-semibold text-[#0284C7]">
                          {demo.identity.hoursBadge}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-extrabold text-[#0369A1]">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span>{demo.identity.googleRating} Google</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. "Todo para Tu Sonrisa" — Pastel Sky Section (#F2F9FF) */}
        <section id="servicios" className="bg-[#F2F9FF] py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full bg-[#E0F2FE] px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-[#0369A1] uppercase">
                SERVICIOS DENTALES
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl">
                Todo para Tu Sonrisa
              </h2>
              <p className="mt-3 text-base text-[#4B637A]">
                Tratamientos modernos y completos con las 7 especialidades de nuestra clínica en{' '}
                {demo.identity.shortAddress}.
              </p>
            </div>

            {/* Clean White Cards Grid */}
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {serviceCards.map((srv) => (
                <article
                  key={srv.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-lg shadow-sky-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-900/10 ${
                    srv.featured ? 'border-sky-300 ring-2 ring-sky-200/70' : 'border-sky-100'
                  }`}
                >
                  <div>
                    {/* Rounded top image with floating white corner icon pill */}
                    <div className="relative p-3 pb-0">
                      <div className="relative overflow-hidden rounded-2xl">
                        <img
                          src={srv.image}
                          alt={srv.imageAlt}
                          className="aspect-16/10 w-full object-cover"
                          loading="lazy"
                        />
                        <span className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-[#0284C7] shadow-md">
                          {srv.featured ? (
                            <Flag className="h-4 w-4" />
                          ) : (
                            <ShieldCheck className="h-4 w-4" />
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 pb-4">
                      <p className="text-[11px] font-extrabold tracking-widest text-[#0284C7] uppercase">
                        {srv.tag}
                      </p>
                      <h3 className="mt-1.5 text-xl font-extrabold text-[#0F2942]">{srv.title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#4B637A]">{srv.summary}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 px-6 pt-2 pb-6">
                    <button
                      type="button"
                      onClick={() => setDetailService(srv)}
                      className="flex-1 cursor-pointer rounded-full bg-[#EBF6FF] px-4 py-2.5 text-xs font-extrabold text-[#0369A1] transition-colors hover:bg-[#E0F2FE]"
                    >
                      Ver Especialidad
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToForm(srv.title)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-sky-200 bg-white px-4 py-2.5 text-xs font-extrabold text-[#0F2942] transition-colors hover:border-[#0EA5E9] hover:bg-[#F2F9FF]"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5 text-[#0284C7]" />
                      <span>Consultar</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Crisp Light Detail Modal */}
          {detailService && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={detailService.title}
              className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/25 p-4 backdrop-blur-xs"
            >
              <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-2xl">
                <div className="relative">
                  <img
                    src={detailService.image}
                    alt={detailService.imageAlt}
                    className="aspect-video w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setDetailService(null)}
                    aria-label="Cerrar detalle"
                    className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#0F2942] shadow-md hover:bg-[#F2F9FF]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-6">
                  <span className="inline-block rounded-full bg-[#E0F2FE] px-3 py-1 text-[11px] font-extrabold text-[#0369A1] uppercase">
                    {detailService.tag}
                  </span>
                  <h3 className="mt-3 text-2xl font-extrabold text-[#0F2942]">
                    {detailService.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B637A]">
                    {detailService.summary}
                  </p>
                  <div className="mt-4 rounded-2xl bg-[#F2F9FF] p-3.5">
                    <p className="text-[11px] font-extrabold tracking-wider text-[#0284C7] uppercase">
                      ¿Cuándo acudir?
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#0F2942]">
                      {detailService.whenToVisit}
                    </p>
                  </div>
                  <ul className="mt-4 space-y-2">
                    {detailService.benefits.map((b) => (
                      <li
                        key={b}
                        className="flex items-center gap-2 text-xs font-bold text-[#0F2942]"
                      >
                        <Check className="h-4 w-4 text-[#0EA5E9]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => jumpToForm(detailService.title)}
                    className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#0284C7] to-[#0EA5E9] py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/25"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Agendar Valoración de {detailService.title}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 3. "Nuestros Especialistas y Clínica" — Pure White Section */}
        <section id="nosotros" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full bg-[#E0F2FE] px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-[#0369A1] uppercase">
                CUIDADO DE CONFIANZA
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl">
                Nuestros Especialistas y Clínica
              </h2>
              <p className="mt-3 text-base text-[#4B637A]">
                Un equipo cercano, amable y dedicado a brindarte atención moderna para perder el
                miedo al odontólogo en {demo.identity.shortAddress}.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {teamCards.map((card) => (
                <article
                  key={card.title}
                  className={`overflow-hidden rounded-3xl border bg-white p-3 shadow-lg shadow-sky-900/5 transition-all hover:-translate-y-1 ${
                    'highlighted' in card && card.highlighted
                      ? 'border-sky-300 ring-2 ring-sky-200/70'
                      : 'border-sky-100'
                  }`}
                >
                  <div className="overflow-hidden rounded-2xl bg-[#E0F2FE]">
                    <img
                      src={card.image}
                      alt={card.alt}
                      className="aspect-4/5 w-full object-cover object-top"
                      loading="lazy"
                    />
                  </div>
                  <div className="px-2 pt-5 pb-3 text-center">
                    <span className="inline-block rounded-full bg-[#EBF6FF] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#0369A1] uppercase">
                      {card.badge}
                    </span>
                    <h3 className="mt-3 text-base font-extrabold text-[#0F2942]">{card.title}</h3>
                    <p className="mt-1 text-xs font-medium text-[#4B637A]">{card.subtitle}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. "Lo Que Dicen Nuestros Pacientes" — Pastel Sky Section (#F2F9FF) */}
        <section id="opiniones" className="bg-[#F2F9FF] py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full bg-[#E0F2FE] px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-[#0369A1] uppercase">
                RESEÑAS VERIFICADAS
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl">
                Lo Que Dicen Nuestros Pacientes
              </h2>
              <p className="mt-3 text-base text-[#4B637A]">
                Opiniones reales de pacientes atendidos en nuestra sede de {demo.identity.shortAddress}.
              </p>

              {/* Floating White Google Rating Card */}
              <div className="mt-7 inline-flex items-center gap-4 rounded-2xl border border-sky-100 bg-white px-6 py-3.5 shadow-md shadow-sky-900/5">
                <span className="text-3xl font-extrabold text-[#0F2942]">
                  {demo.identity.googleRating}
                </span>
                <div className="text-left">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#4B637A]">
                    <GoogleGIcon className="h-3.5 w-3.5" />
                    <span>
                      Google Maps · {demo.identity.googleRating} estrellas
                      {reviewCountLabel ? ` (${reviewCountLabel})` : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {demo.testimonials.reviews.map((review, idx) => {
                const initials = review.author
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase();
                return (
                  <article
                    key={review.id}
                    className="flex flex-col justify-between rounded-3xl border border-sky-100 bg-white p-6 shadow-lg shadow-sky-900/5"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white ${REVIEW_BADGE_COLORS[idx % REVIEW_BADGE_COLORS.length]}`}
                        >
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <p className="truncate text-sm font-extrabold text-[#0F2942]">
                              {review.author}
                            </p>
                            <BadgeCheck className="h-4 w-4 shrink-0 text-[#0EA5E9]" />
                          </div>
                          <p className="flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
                            <GoogleGIcon className="h-3 w-3" />
                            <span>{review.role}</span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center gap-0.5">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#4B637A] italic">
                        “{review.text}”
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-1.5 border-t border-sky-50 pt-4">
                      {review.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[#F2F9FF] px-2.5 py-0.5 text-[11px] font-bold text-[#0369A1]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-10 text-center">
              <a
                href={demo.identity.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-6 py-3 text-xs font-extrabold text-[#0F2942] shadow-sm transition-all hover:border-[#0EA5E9] hover:shadow-md"
              >
                <GoogleGIcon className="h-4 w-4" />
                <span>Ver reseñas y ubicación en Google Maps</span>
              </a>
            </div>
          </div>
        </section>

        {/* 5. "Consejos para una Sonrisa Sana" — Pure White Section */}
        <section id="consejos" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl">
                Consejos para una Sonrisa Sana
              </h2>
              <p className="mt-3 text-base text-[#4B637A]">
                Información práctica y preventiva para cuidar tus dientes y los de toda tu familia.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {dentalTips.map((tip) => {
                const isOpen = expandedTipId === tip.id;
                return (
                  <article
                    key={tip.id}
                    className={`flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-lg shadow-sky-900/5 transition-all ${
                      'highlighted' in tip && tip.highlighted
                        ? 'border-sky-300 ring-2 ring-sky-200/70'
                        : 'border-sky-100'
                    }`}
                  >
                    <div>
                      <div className="relative">
                        <img
                          src={tip.image}
                          alt={tip.alt}
                          className="aspect-16/10 w-full object-cover object-top"
                          loading="lazy"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#0369A1] shadow-sm">
                          {tip.readTime}
                        </span>
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-extrabold text-[#0F2942]">{tip.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#4B637A]">{tip.summary}</p>
                        {isOpen && (
                          <p className="mt-3 rounded-2xl bg-[#F2F9FF] p-3.5 text-xs leading-relaxed font-medium text-[#0F2942]">
                            {tip.detail}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-6 pb-6">
                      <button
                        type="button"
                        onClick={() => setExpandedTipId(isOpen ? null : tip.id)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-extrabold text-[#0284C7] hover:text-[#0369A1]"
                      >
                        <span>{isOpen ? 'Leer Menos' : 'Leer Más'}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-10 text-center">
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-[#F2F9FF] px-6 py-3 text-xs font-extrabold text-[#0369A1] transition-colors hover:bg-[#E0F2FE]"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#0284C7]" />
                <span>Consultar Más Consejos por WhatsApp ›</span>
              </a>
            </div>
          </div>
        </section>

        {/* 6. "¿Tienes Preguntas? Tenemos Respuestas." — Pastel Sky Section (#F2F9FF) */}
        <section id="preguntas" className="bg-[#F2F9FF] py-20 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl">
                ¿Tienes Preguntas? Tenemos Respuestas.
              </h2>
              <p className="mt-3 text-base text-[#4B637A]">
                Todo lo que necesitas saber antes de tu visita a {demo.identity.brandName}.
              </p>
            </div>

            <div className="mt-10 space-y-3.5">
              {faqsList.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={faq.q}
                    className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm shadow-sky-900/5"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="text-sm font-extrabold text-[#0F2942] sm:text-base">
                        {faq.q}
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EBF6FF] text-[#0284C7]">
                        {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-sky-50 px-6 pt-3 pb-5 text-sm leading-relaxed text-[#4B637A]">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. "Agenda tu Valoración" + Location Map — Pure White Section */}
        <section id="contacto" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              {/* Left 5 Cols */}
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-[#0369A1] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>ATENCIÓN MÉDICA CERCANA Y TRANSPARENTE</span>
                </span>

                <h2 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-[#0F2942] sm:text-4xl">
                  Agenda tu Valoración en {isPreview ? demo.identity.brandName : 'Corona Clínica'}
                </h2>

                <p className="mt-3 text-base leading-relaxed text-[#4B637A]">
                  Da el primer paso hacia una sonrisa sana y tranquila. Déjanos tus datos y te
                  confirmaremos horario directo en nuestra sede de{' '}
                  <strong className="text-[#0F2942]">{demo.identity.postalAddress}</strong>.
                </p>

                <ul className="mt-7 space-y-5">
                  {[
                    {
                      title: 'Diagnóstico Claro de la A a la Z',
                      desc: 'Te explicamos con paciencia y transparencia tu situación dental antes de cualquier procedimiento.',
                    },
                    {
                      title: 'Trato Delicado Sin Miedo',
                      desc: 'Ideal si sientes pánico o nervios: avanzamos a tu ritmo con manos suaves y trato amoroso.',
                    },
                    {
                      title: '7 Especialidades + Emergencias',
                      desc: `${demo.identity.hoursDetail} · WhatsApp ${demo.identity.phoneDisplay}${isPreview ? '' : ' · Fijo 0212-6830229'}.`,
                    },
                  ].map((item) => (
                    <li key={item.title} className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E0F2FE] text-[#0284C7]">
                        <Check className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0F2942]">{item.title}</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#4B637A]">{item.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Light Contact & Social Pills */}
                <div className="mt-8 rounded-3xl border border-sky-100 bg-[#F2F9FF] p-5">
                  <p className="text-xs font-extrabold tracking-wider text-[#0369A1] uppercase">
                    {isPreview ? 'Canal Directo de Citas' : 'Canales Directos y Redes'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={`tel:${demo.identity.phoneTel}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#0F2942] shadow-xs hover:text-[#0284C7]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#0EA5E9]" />
                      <span>{demo.identity.phoneDisplay}</span>
                    </a>
                    {!isPreview && (
                      <>
                        <a
                          href="tel:+582126830229"
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#0F2942] shadow-xs hover:text-[#0284C7]"
                        >
                          <Phone className="h-3.5 w-3.5 text-[#0EA5E9]" />
                          <span>0212-6830229</span>
                        </a>
                        <a
                          href="https://www.instagram.com/clinica_corona/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#0F2942] shadow-xs hover:text-[#0284C7]"
                        >
                          <InstagramIcon className="h-3.5 w-3.5 text-[#0EA5E9]" />
                          <span>@clinica_corona</span>
                        </a>
                        <a
                          href="https://www.facebook.com/p/Corona-Clinica-Odontol%C3%B3gica-100041266706221/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#0F2942] shadow-xs hover:text-[#0284C7]"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-[#0EA5E9]" />
                          <span>Facebook</span>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right 7 Cols: Floating Pure White Booking Form */}
              <div className="lg:col-span-7">
                <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-2xl shadow-sky-900/10 sm:p-9">
                  <div className="text-center">
                    <h3 className="text-2xl font-extrabold text-[#0F2942]">
                      Solicitar Cita de Valoración
                    </h3>
                    <p className="mt-1 text-sm text-[#64748B]">
                      Completa el formulario y te confirmaremos disponibilidad directo en WhatsApp
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="corona-fname"
                          className="block text-xs font-bold text-[#0F2942]"
                        >
                          Nombre <span className="text-[#0284C7]">*</span>
                        </label>
                        <input
                          id="corona-fname"
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Ej: Winan"
                          className="corona-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="corona-lname"
                          className="block text-xs font-bold text-[#0F2942]"
                        >
                          Apellido <span className="text-[#0284C7]">*</span>
                        </label>
                        <input
                          id="corona-lname"
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Ej: Padrón"
                          className="corona-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="corona-phone"
                          className="block text-xs font-bold text-[#0F2942]"
                        >
                          Teléfono / WhatsApp <span className="text-[#0284C7]">*</span>
                        </label>
                        <input
                          id="corona-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Ej: 0426-1234567"
                          className="corona-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="corona-shift"
                          className="block text-xs font-bold text-[#0F2942]"
                        >
                          Turno Preferido
                        </label>
                        <select
                          id="corona-shift"
                          value={preferredShift}
                          onChange={(e) => setPreferredShift(e.target.value)}
                          className="corona-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-semibold"
                        >
                          <option value="Mañana (8:00 am – 12:00 m)">
                            Mañana (8:00 am – 12:00 m)
                          </option>
                          <option value="Tarde (12:00 m – 6:00 pm)">
                            Tarde (12:00 m – 6:00 pm)
                          </option>
                          <option value="Sábado (8:00 am – 6:00 pm)">
                            Sábado (8:00 am – 6:00 pm)
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="corona-treatment"
                        className="block text-xs font-bold text-[#0F2942]"
                      >
                        Tratamiento de Interés <span className="text-[#0284C7]">*</span>
                      </label>
                      <select
                        id="corona-treatment"
                        value={treatment}
                        onChange={(e) => setTreatment(e.target.value)}
                        className="corona-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-semibold"
                      >
                        <option value="">Selecciona un servicio</option>
                        {SERVICES_LIST.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                        <option value="Emergencia Dental Hoy">Emergencia Dental Hoy</option>
                      </select>
                    </div>

                    {/* Soft Ice-Blue Dental Anxiety Comfort Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={anxietyCare}
                      onClick={() => setAnxietyCare((prev) => !prev)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                        anxietyCare
                          ? 'border-[#0EA5E9] bg-[#EBF6FF] ring-2 ring-sky-200'
                          : 'border-sky-100 bg-[#F8FBFF] hover:border-sky-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <HeartHandshake
                          className={`h-5 w-5 shrink-0 ${
                            anxietyCare ? 'text-[#0284C7]' : 'text-sky-400'
                          }`}
                        />
                        <div>
                          <p className="text-xs font-extrabold text-[#0F2942]">
                            Siento nervios al odontólogo — prefiero trato extra suave
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            Avisamos a tu odontólogo para atenderte sin apuros y paso a paso.
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                          anxietyCare ? 'bg-[#0EA5E9]' : 'bg-slate-300'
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
                        className="block text-xs font-bold text-[#0F2942]"
                      >
                        Mensaje o Preferencia de Horario (Opcional)
                      </label>
                      <textarea
                        id="corona-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="¿Tienes algún dolor o preferencia de horario (mañana/tarde)? Cuéntanos..."
                        className="corona-input mt-1.5 w-full resize-none rounded-xl px-4 py-3 text-sm font-medium"
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-600"
                      >
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#0284C7] to-[#0EA5E9] py-4 text-sm font-extrabold text-white shadow-xl shadow-sky-500/25 transition-all hover:-translate-y-0.5 hover:shadow-2xl sm:text-base"
                    >
                      <span>Enviar Solicitud de Cita</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#64748B]">
                      <Lock className="h-3.5 w-3.5 text-[#0EA5E9]" />
                      <span>Tus datos son 100% confidenciales. Confirmamos directo por WhatsApp.</span>
                    </p>

                    {submittedUrl && (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                          <div className="flex-1">
                            <p className="text-sm font-extrabold">
                              ¡Solicitud lista para enviar a {demo.identity.brandName}!
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <a
                                href={submittedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white hover:bg-[#1ebe5b]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>Abrir WhatsApp Ahora</span>
                              </a>
                              <button
                                type="button"
                                onClick={handleCopyMessage}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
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

            {/* Clean Luminous Location Map Strip */}
            <div className="mt-14 overflow-hidden rounded-3xl border border-sky-100 bg-[#F2F9FF] p-4 shadow-lg shadow-sky-900/5 sm:p-6">
              <div className="grid items-center gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#0284C7] shadow-xs">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{demo.identity.shortAddress}</span>
                  </span>
                  <h3 className="text-xl font-extrabold text-[#0F2942]">
                    {demo.identity.postalAddress}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#4B637A]">
                    <Clock className="mr-1 inline h-3.5 w-3.5 text-[#0EA5E9]" />
                    {demo.identity.hoursDetail} · Teléfono: {demo.identity.phoneDisplay}
                    {isPreview ? '' : ' / 0212-6830229'}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={demo.identity.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-[#0284C7] to-[#0EA5E9] px-4 py-2 text-xs font-bold text-white shadow-sm"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>Abrir en Google Maps</span>
                    </a>
                    <a
                      href={demo.identity.wazeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-4 py-2 text-xs font-bold text-[#0F2942]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#0EA5E9]" />
                      <span>Waze</span>
                    </a>
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white lg:col-span-8">
                  <iframe
                    title={`Mapa de ${demo.identity.brandName}`}
                    src={demo.identity.mapEmbedUrl}
                    className="h-64 w-full border-0 sm:h-72"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Light Pastel Sky Footer (ZERO Dark Sections!) */}
      <footer className="border-t border-sky-100 bg-[#EBF6FF] pt-10 pb-24 text-xs text-[#4B637A] sm:pb-10">
        <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <CoronaSkyMark className="h-8 w-8" />
            <span className="font-bold text-[#0F2942]">
              © {CURRENT_YEAR} {demo.identity.brandName}
              {isPreview ? '' : ' — “¡Expertos en Sonrisas Perfectas!”'}
            </span>
          </div>
          <p>
            {isPreview
              ? `${demo.identity.postalAddress} · WhatsApp ${demo.identity.phoneDisplay}`
              : 'Av. Principal de Fuerte Tiuna, Torre A11, Local L2 · @clinica_corona'}
          </p>
        </div>
      </footer>

      {/* Floating Green WhatsApp Pill (Desktop) */}
      <a
        href={quickWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Agenda por WhatsApp con ${demo.identity.brandName}`}
        className="fixed right-5 bottom-5 z-50 hidden items-center gap-2 rounded-full bg-[#22C55E] px-5 py-3 text-sm font-bold text-white shadow-xl shadow-emerald-600/25 transition-all hover:-translate-y-0.5 hover:bg-[#16A34A] sm:inline-flex"
      >
        <WhatsAppIcon className="h-4 w-4" />
        <span>Agenda por WhatsApp</span>
      </a>

      {/* Light Sticky Bottom Bar (Mobile) */}
      <div className="fixed right-0 bottom-0 left-0 z-50 border-t border-sky-100 bg-white/95 px-3 py-2.5 shadow-xl backdrop-blur-md sm:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={callHref}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-sky-200 bg-[#F2F9FF] px-3 py-3 text-xs font-extrabold text-[#0F2942]"
          >
            <Phone className="h-4 w-4 text-[#0284C7]" />
            <span>{callDisplay}</span>
          </a>
          <a
            href={quickWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#22C55E] px-3 py-3 text-xs font-extrabold text-white"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Agenda por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
