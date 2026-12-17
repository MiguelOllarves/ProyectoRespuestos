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
  Heart,
  MapPin,
  Menu,
  Navigation,
  Phone,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { BrandMark, GoogleGIcon, WhatsAppIcon } from './Icons';

const CURRENT_YEAR = new Date().getFullYear();

interface SalonBeautyLandingProps {
  demo: DemoConfig;
  isPreview?: boolean;
  reviewCountLabel?: string;
}

function ServiceBadgeIcon({ iconName }: { iconName: string }) {
  switch (iconName) {
    case 'scissors':
      return <Scissors className="h-4 w-4" />;
    case 'heart':
      return <Heart className="h-4 w-4" />;
    case 'award':
      return <Star className="h-4 w-4" />;
    default:
      return <Sparkles className="h-4 w-4" />;
  }
}

export function SalonBeautyLanding({
  demo,
  isPreview = false,
  reviewCountLabel,
}: SalonBeautyLandingProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedTreatment, setSelectedTreatment] = useState('');
  const [serviceArea, setServiceArea] = useState(demo.quote.defaultServiceOption);
  const [preferredTime, setPreferredTime] = useState('');
  const [simultaneous, setSimultaneous] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [formattedMessage, setFormattedMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = demo.seo.title;
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [demo.seo.title]);

  const brandDisplay = `${demo.identity.shortName}${demo.identity.shortNameAccentSuffix ?? ''}`;
  const reviewCount = reviewCountLabel || String(demo.testimonials.reviews.length);
  const heroWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.hero.primaryCtaWhatsAppMessage
  );
  const quickWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.nav.quickWhatsAppMessage
  );
  const heroImage = demo.hero.heroImage || '/images/salon/hero.jpg';
  const aboutImage = demo.about.workshopImage || '/images/salon/interior.jpg';

  const scrollToBooking = (preset?: { item?: string; service?: string; detail?: string }) => {
    if (preset?.item !== undefined) setSelectedTreatment(preset.item);
    if (preset?.service !== undefined) setServiceArea(preset.service);
    if (preset?.detail !== undefined) setPreferredTime(preset.detail);

    const el = document.getElementById('cotizar');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const composeMessage = () => {
    const lines = [
      `Hola *${brandDisplay}* 💅`,
      `Quisiera agendar una cita desde su página web:`,
      ``,
      `👩 *Nombre:* ${fullName.trim()}`,
      `📱 *WhatsApp:* ${phone.trim()}`,
      `${demo.quote.itemMessageLabel} ${selectedTreatment.trim()}`,
      `✨ *Área:* ${serviceArea}`,
      ...(simultaneous
        ? [`⏱️ *Preferencia:* Si es posible, atención simultánea (cabello + uñas).`]
        : []),
      `${demo.quote.detailsMessageLabel} ${preferredTime.trim() || 'Por coordinar horario disponible'}`,
      ``,
      `📍 Sede: ${demo.identity.shortAddress}`,
    ];
    return lines.join('\n');
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim() || !selectedTreatment.trim()) {
      setError(demo.quote.validationError);
      return;
    }

    const message = composeMessage();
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

  const navLinks = [
    { label: 'Inicio', href: '#inicio' },
    { label: demo.nav.servicesLabel, href: '#servicios' },
    { label: 'Galería', href: '#galeria' },
    { label: demo.nav.aboutLabel, href: '#nosotros' },
    { label: 'Opiniones', href: '#opiniones' },
  ];

  return (
    <div className="min-h-screen bg-[#FFFBF9] font-clinical text-[#241720] selection:bg-[#BE185D] selection:text-white">
      {/* Soft Rose-Ivory Top Utility Bar */}
      <header className="sticky top-0 z-50 w-full">
        <div className="border-b border-rose-100 bg-[#FDF2F6] text-xs text-[#6B4E5C]">
          <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <a
                href="#ubicacion"
                className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-[#BE185D]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#BE185D]" />
                <span>{demo.identity.shortAddress}</span>
              </a>
              <span className="hidden text-rose-300 sm:inline">|</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#241720]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <Clock className="h-3.5 w-3.5 text-emerald-600" />
                <span>{demo.identity.hoursBadge}</span>
              </span>
            </div>

            <a
              href={`tel:${demo.identity.phoneTel}`}
              className="inline-flex items-center gap-1.5 font-bold text-[#241720] transition-colors hover:text-[#BE185D]"
            >
              <Phone className="h-3.5 w-3.5 text-[#BE185D]" />
              <span>{demo.identity.phoneDisplay}</span>
            </a>
          </div>
        </div>

        {/* Frosted Light Editorial Navigation */}
        <nav
          aria-label="Navegación principal"
          className={`transition-all duration-300 ${
            scrolled
              ? 'border-b border-rose-100 bg-white/95 shadow-lg shadow-rose-950/5 backdrop-blur-md'
              : 'border-b border-rose-100/70 bg-[#FFFBF9]/90 backdrop-blur-sm'
          }`}
        >
          <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
            <a href="#inicio" className="group flex min-w-0 shrink items-center gap-3">
              <BrandMark
                monogram={demo.identity.monogram}
                accent={demo.theme.accent}
                niche={demo.niche}
                category={demo.identity.category}
                className="h-11 w-11 shrink-0 shadow-md shadow-pink-900/15 transition-transform duration-300 group-hover:scale-105"
              />
              <div className="min-w-0 leading-tight">
                <span className="block truncate font-editorial text-base font-bold tracking-tight text-[#241720] sm:text-lg">
                  {demo.identity.shortName}
                  {demo.identity.shortNameAccentSuffix && (
                    <span className="text-[#BE185D]">{demo.identity.shortNameAccentSuffix}</span>
                  )}
                </span>
                <span className="block truncate text-[11px] font-semibold tracking-wider text-[#7A5C6A] uppercase">
                  {demo.identity.category}
                </span>
              </div>
            </a>

            <div className="hidden shrink-0 items-center lg:flex lg:gap-7">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-semibold text-[#5B424F] transition-colors hover:text-[#BE185D]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#BE185D] to-[#DB2777] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-pink-600/20 transition-all hover:-translate-y-0.5 hover:brightness-105"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>{demo.nav.ctaLabel}</span>
              </a>
            </div>

            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#BE185D] px-3.5 py-2 text-xs font-bold text-white shadow-sm"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                <span>Citas</span>
              </a>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-white text-[#241720]"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div className="border-t border-rose-100 bg-white px-4 pt-3 pb-5 lg:hidden">
              <div className="flex flex-col space-y-1">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#3C2933] hover:bg-rose-50 hover:text-[#BE185D]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-rose-100 pt-4">
                <a
                  href={`tel:${demo.identity.phoneTel}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-[#FDF2F6] px-3 py-2.5 text-xs font-bold text-[#241720]"
                >
                  <Phone className="h-4 w-4 text-[#BE185D]" />
                  <span>Llamar</span>
                </a>
                <a
                  href={quickWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#BE185D] px-3 py-2.5 text-xs font-bold text-white"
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
        {/* Editorial Luminous Hero */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-linear-to-b from-[#FFF5F8] via-[#FFFBF9] to-white pt-10 pb-14 sm:pt-14 sm:pb-20"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-rose-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-amber-100/60 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              {/* Left Column: Beauty Copy & CTAs */}
              <div className="lg:col-span-6">
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-rose-200 bg-white/95 px-4 py-1.5 text-xs font-bold text-[#4A323F] shadow-sm">
                  <span className="inline-flex items-center gap-1 text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-extrabold text-[#241720]">
                      {demo.identity.googleRating}
                    </span>
                  </span>
                  <span className="text-rose-200">•</span>
                  <span>
                    {isPreview
                      ? `${reviewCount} reseñas en Google · ${demo.identity.shortAddress}`
                      : demo.hero.badgeExtra}
                  </span>
                </div>

                <h1 className="mt-5 font-editorial text-4xl leading-[1.12] font-bold tracking-tight text-[#241720] sm:text-5xl lg:text-[3.35rem]">
                  {demo.hero.headlinePrefix}{' '}
                  <span className="text-[#BE185D] italic">{demo.hero.headlineAccent}</span>.
                </h1>

                <p className="mt-5 text-base leading-relaxed text-[#5C4552] sm:text-lg">
                  {demo.hero.subtitleBeforeBrand}{' '}
                  <strong className="font-bold text-[#241720]">{brandDisplay}</strong>{' '}
                  {demo.hero.subtitleAfterBrand}{' '}
                  <strong className="font-bold text-[#241720]">{demo.hero.subtitleLocation}</strong>.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <a
                    href={heroWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-linear-to-r from-[#BE185D] to-[#DB2777] px-7 py-4 text-base font-bold text-white shadow-xl shadow-pink-700/25 transition-all hover:-translate-y-0.5 hover:brightness-105"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    <span>{demo.hero.primaryCtaLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      scrollToBooking({ service: demo.hero.secondaryCtaPresetService })
                    }
                    className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full border border-rose-200 bg-white px-6 py-4 text-base font-bold text-[#241720] shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#BE185D] hover:text-[#BE185D]"
                  >
                    <CalendarHeart className="h-5 w-5 text-[#BE185D]" />
                    <span>{demo.hero.secondaryCtaLabel}</span>
                  </button>
                </div>

                {/* Quick Trust Pills */}
                <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {demo.hero.quickValuePills.map((pill, idx) => (
                    <div
                      key={pill}
                      className="flex items-center gap-2 rounded-2xl border border-rose-100 bg-white/90 px-3.5 py-2.5 shadow-xs"
                    >
                      {idx === 2 ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Sparkles className="h-4 w-4 shrink-0 text-[#BE185D]" />
                      )}
                      <span className="text-xs font-bold text-[#3D2934]">{pill}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Editorial Salon Photo + Floating Booking Card */}
              <div className="lg:col-span-6">
                <div className="relative">
                  <div className="overflow-hidden rounded-3xl border-4 border-white bg-rose-50 shadow-2xl shadow-rose-950/12">
                    <img
                      src={heroImage}
                      alt={demo.hero.heroImageAlt}
                      className="aspect-4/3 w-full object-cover"
                    />
                  </div>

                  {/* Floating Luxury Schedule Card */}
                  <div className="mt-4 rounded-2xl border border-rose-100 bg-white/95 p-4 shadow-xl shadow-rose-950/10 backdrop-blur-md sm:absolute sm:right-5 sm:bottom-5 sm:mt-0 sm:w-80 sm:p-5">
                    <div className="flex items-center justify-between gap-2 border-b border-rose-100 pb-3">
                      <div>
                        <p className="text-[10px] font-extrabold tracking-widest text-[#BE185D] uppercase">
                          {demo.hero.specCard.eyebrow}
                        </p>
                        <p className="font-bold text-[#241720]">{demo.identity.shortAddress}</p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 ring-1 ring-emerald-200">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        {demo.hero.specCard.statusLabel}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-[#5C4552]">
                      <div className="flex items-center justify-between gap-2">
                        <span>Horario</span>
                        <span className="font-bold text-[#241720]">
                          {demo.hero.specCard.hoursValue}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>WhatsApp</span>
                        <a
                          href={heroWhatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-extrabold text-[#BE185D] hover:underline"
                        >
                          {demo.identity.phoneDisplay}
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        scrollToBooking({ service: demo.hero.specCard.ctaPresetService })
                      }
                      className="mt-3.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#FDF2F6] py-2.5 text-xs font-extrabold text-[#BE185D] transition-colors hover:bg-[#BE185D] hover:text-white"
                    >
                      <span>{demo.hero.specCard.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Quick Treatment Chips */}
            <div className="mt-10 rounded-3xl border border-rose-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="shrink-0">
                  <p className="text-[11px] font-extrabold tracking-widest text-[#BE185D] uppercase">
                    {demo.hero.quickChips.eyebrow}
                  </p>
                  <p className="text-sm font-bold text-[#241720]">{demo.hero.quickChips.prompt}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {demo.hero.quickChips.items.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => scrollToBooking({ item })}
                      className="cursor-pointer rounded-full border border-rose-100 bg-[#FFF8FA] px-3.5 py-1.5 text-xs font-bold text-[#4A323F] transition-all hover:border-[#BE185D] hover:bg-[#BE185D] hover:text-white"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Photographic Treatment Cards */}
        <section id="servicios" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#BE185D] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{demo.services.eyebrow}</span>
              </span>
              <h2 className="mt-4 font-editorial text-3xl font-bold tracking-tight text-[#241720] sm:text-4xl lg:text-[2.6rem]">
                {demo.services.titlePrefix}{' '}
                <span className="text-[#BE185D] italic">{demo.services.titleAccent}</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5C4552] sm:text-lg">
                {demo.services.subtitle}
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {demo.services.cards.map((card) => (
                <article
                  key={card.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-rose-100 bg-[#FFFBF9] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose-300 hover:bg-white hover:shadow-xl hover:shadow-rose-950/8"
                >
                  <div>
                    <div className="relative aspect-4/3 w-full overflow-hidden bg-rose-50">
                      <img
                        src={card.image || heroImage}
                        alt={card.imageAlt ?? card.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />
                      <span className="absolute top-3 right-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-[#BE185D] shadow-sm">
                        {card.badge}
                      </span>
                      <span className="absolute bottom-3 left-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-[#BE185D] shadow-sm">
                        <ServiceBadgeIcon iconName={card.iconName} />
                      </span>
                    </div>

                    <div className="px-6 pt-5">
                      <h3 className="font-editorial text-xl font-bold text-[#241720]">
                        {card.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#5C4552]">
                        {card.description}
                      </p>

                      <ul className="mt-4 space-y-2 border-t border-rose-100 pt-4">
                        {card.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs font-semibold text-[#3D2934]"
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BE185D]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-6 pt-5 pb-6">
                    <button
                      type="button"
                      onClick={() =>
                        scrollToBooking({ item: card.title, service: card.servicePreset })
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-extrabold text-[#BE185D] transition-colors hover:text-[#241720]"
                    >
                      <span>{card.ctaText}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Menu Matrix */}
            <div className="mt-14 rounded-3xl border border-rose-100 bg-linear-to-br from-[#FDF2F6] via-[#FFF9FB] to-white p-6 shadow-sm sm:p-10">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-4">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold tracking-wider text-[#BE185D] uppercase shadow-xs">
                    {demo.services.matrix.badge}
                  </span>
                  <h3 className="mt-4 font-editorial text-2xl font-bold text-[#241720] sm:text-3xl">
                    {demo.services.matrix.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#5C4552]">
                    {demo.services.matrix.subtitle}
                  </p>
                  <a
                    href={buildDemoWhatsAppUrl(
                      demo.identity.whatsappNumber,
                      demo.services.matrix.whatsappMessage
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#BE185D] px-5 py-3 text-sm font-bold text-white shadow-md shadow-pink-700/20 transition-all hover:bg-[#9D174D]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>{demo.services.matrix.whatsappCtaLabel}</span>
                  </a>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
                  {demo.services.matrix.categories.map((cat) => (
                    <button
                      key={cat.title}
                      type="button"
                      onClick={() =>
                        scrollToBooking({
                          item: cat.title,
                          service: demo.services.matrix.defaultServicePreset,
                          detail: `${demo.services.matrix.detailPrefix} ${cat.title}: `,
                        })
                      }
                      className="group cursor-pointer rounded-2xl border border-rose-100 bg-white p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#BE185D]/50 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-[#241720] group-hover:text-[#BE185D]">
                          {cat.title}
                        </h4>
                        <ArrowRight className="h-4 w-4 shrink-0 text-rose-300 transition-colors group-hover:text-[#BE185D]" />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#6B4E5C]">{cat.items}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Visual Lookbook Gallery */}
        {demo.gallery && demo.gallery.items.length > 0 && (
          <section id="galeria" className="bg-[#FDF4F7] py-16 sm:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#BE185D] uppercase shadow-xs">
                  {demo.gallery.eyebrow}
                </span>
                <h2 className="mt-4 font-editorial text-3xl font-bold tracking-tight text-[#241720] sm:text-4xl">
                  {demo.gallery.titlePrefix}{' '}
                  <span className="text-[#BE185D] italic">{demo.gallery.titleAccent}</span>
                </h2>
                <p className="mt-3 text-base text-[#5C4552]">{demo.gallery.subtitle}</p>
              </div>

              <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {demo.gallery.items.map((item) => (
                  <article
                    key={item.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-950/10"
                  >
                    <div>
                      <div className="relative aspect-4/3 w-full overflow-hidden bg-rose-50">
                        <img
                          src={item.image}
                          alt={item.alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-[#BE185D] shadow-sm">
                          {item.tag}
                        </span>
                      </div>
                      <div className="p-5 pb-2">
                        <h3 className="font-editorial text-lg font-bold text-[#241720]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5C4552]">
                          {item.caption}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pt-2 pb-5">
                      <button
                        type="button"
                        onClick={() =>
                          scrollToBooking({ item: item.title, service: item.servicePreset })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-[#BE185D] hover:text-[#241720]"
                      >
                        <span>Agendar este servicio</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* About & Salon Experience */}
        <section id="nosotros" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="relative">
                  <div className="overflow-hidden rounded-3xl border-4 border-rose-50 bg-rose-50 shadow-2xl shadow-rose-950/10">
                    <img
                      src={aboutImage}
                      alt={demo.about.workshopImageAlt}
                      loading="lazy"
                      className="aspect-4/3 w-full object-cover"
                    />
                  </div>

                  <div className="absolute -top-4 -left-3 rounded-2xl bg-linear-to-r from-[#BE185D] to-[#DB2777] px-4 py-3 text-white shadow-xl sm:-left-5">
                    <span className="block font-editorial text-xl font-bold">
                      {demo.about.badgeTitle}
                    </span>
                    <span className="block text-[11px] font-bold tracking-wider text-rose-100 uppercase">
                      {demo.about.badgeSubtitle}
                    </span>
                  </div>

                  <div className="relative z-10 mx-3 -mt-10 rounded-2xl border border-rose-100 bg-white/95 p-5 shadow-xl backdrop-blur-md sm:mx-6">
                    <p className="font-editorial text-sm leading-relaxed text-[#3D2934] italic">
                      “{demo.about.ownerQuote}”
                    </p>
                    <p className="mt-2 text-[11px] font-extrabold tracking-wider text-[#BE185D] uppercase">
                      — {brandDisplay} · {demo.identity.slogan}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#BE185D] uppercase">
                  {demo.about.eyebrow}
                </span>

                <h2 className="mt-4 font-editorial text-3xl leading-tight font-bold text-[#241720] sm:text-4xl">
                  {demo.about.titlePrefix}{' '}
                  <span className="text-[#BE185D] italic">{demo.about.titleAccent}</span>{' '}
                  {demo.about.titleSuffix}
                </h2>

                <div className="mt-5 space-y-4 text-base leading-relaxed text-[#5C4552]">
                  {demo.about.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {demo.about.bulletPoints.map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-2.5 text-sm font-medium text-[#3D2934]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#BE185D]" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {demo.about.stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-rose-100 bg-[#FFF9FB] p-4"
                    >
                      <p className="font-editorial text-3xl font-bold text-[#BE185D]">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#241720]">{stat.label}</p>
                      <p className="mt-0.5 text-xs text-[#6B4E5C]">{stat.sublabel}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive WhatsApp Booking Form */}
        <section id="cotizar" className="bg-[#FDF4F7] py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#BE185D] uppercase shadow-xs">
                  {demo.quote.eyebrow}
                </span>
                <h2 className="mt-4 font-editorial text-3xl leading-tight font-bold text-[#241720] sm:text-4xl">
                  {demo.quote.titlePrefix}{' '}
                  <span className="text-[#BE185D] italic">{demo.quote.titleAccent}</span>
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#5C4552]">
                  {demo.quote.subtitle}
                </p>

                <div className="mt-8 space-y-4">
                  {demo.quote.steps.map((step) => (
                    <div
                      key={step.step}
                      className="flex items-start gap-4 rounded-2xl border border-rose-100 bg-white p-4 shadow-xs"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#BE185D] font-editorial text-sm font-bold text-white">
                        {step.step}
                      </span>
                      <div>
                        <h3 className="font-bold text-[#241720]">{step.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#5C4552]">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#BE185D] uppercase">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{demo.quote.emergencyBox.badge}</span>
                  </span>
                  <h3 className="mt-2 font-editorial text-lg font-bold text-[#241720]">
                    {demo.quote.emergencyBox.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C4552]">
                    {demo.quote.emergencyBox.descriptionPrefix}{' '}
                    <strong className="text-[#241720]">
                      {demo.quote.emergencyBox.descriptionHighlight}
                    </strong>{' '}
                    {demo.quote.emergencyBox.descriptionSuffix}
                  </p>
                </div>
              </div>

              {/* Right Column Form Card */}
              <div className="lg:col-span-7">
                <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-2xl shadow-rose-950/10 sm:p-8">
                  <div className="flex items-center justify-between gap-2 border-b border-rose-100 pb-4">
                    <div>
                      <p className="text-xs font-extrabold tracking-wider text-[#BE185D] uppercase">
                        Respuesta Rápida
                      </p>
                      <h3 className="font-editorial text-2xl font-bold text-[#241720]">
                        {demo.quote.formTitle}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      <ShieldCheck className="h-4 w-4" />
                      <span>Sin filas</span>
                    </span>
                  </div>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="salon-name"
                          className="block text-xs font-bold text-[#241720]"
                        >
                          Nombre completo
                        </label>
                        <input
                          id="salon-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ej. María Fernanda Silva"
                          className="salon-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="salon-phone"
                          className="block text-xs font-bold text-[#241720]"
                        >
                          Tu teléfono / WhatsApp
                        </label>
                        <input
                          id="salon-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Ej. 0414-0001122"
                          className="salon-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="salon-treatment"
                        className="block text-xs font-bold text-[#241720]"
                      >
                        {demo.quote.itemFieldLabel}
                      </label>
                      <input
                        id="salon-treatment"
                        type="text"
                        value={selectedTreatment}
                        onChange={(e) => setSelectedTreatment(e.target.value)}
                        placeholder={demo.quote.itemFieldPlaceholder}
                        className="salon-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-[#241720]">
                        {demo.quote.serviceFieldLabel}
                      </span>
                      <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                        {demo.quote.serviceOptions.map((option) => {
                          const active = serviceArea === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => setServiceArea(option.value)}
                              className={`cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                                active
                                  ? 'border-[#BE185D] bg-[#FDF2F6] ring-2 ring-rose-200'
                                  : 'border-rose-100 bg-[#FFFBF9] hover:border-rose-300'
                              }`}
                            >
                              <span className="block text-xs font-extrabold text-[#241720]">
                                {option.title}
                              </span>
                              <span className="mt-0.5 block text-[11px] text-[#6B4E5C]">
                                {option.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={simultaneous}
                      onClick={() => setSimultaneous((prev) => !prev)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                        simultaneous
                          ? 'border-[#BE185D] bg-[#FDF2F6]'
                          : 'border-rose-100 bg-[#FFFBF9]'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-extrabold text-[#241720]">
                          Quiero ahorrar tiempo: atención simultánea (Cabello + Uñas)
                        </p>
                        <p className="text-[11px] text-[#6B4E5C]">
                          Coordinamos estilista y manicurista juntas si está disponible en tu hora.
                        </p>
                      </div>
                      <span
                        className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                          simultaneous ? 'bg-[#BE185D]' : 'bg-rose-200'
                        }`}
                      >
                        <span
                          className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            simultaneous ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>

                    <div>
                      <label
                        htmlFor="salon-details"
                        className="block text-xs font-bold text-[#241720]"
                      >
                        {demo.quote.detailsFieldLabel}
                      </label>
                      <textarea
                        id="salon-details"
                        rows={3}
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        placeholder={demo.quote.detailsFieldPlaceholder}
                        className="salon-input mt-1.5 w-full resize-none rounded-xl px-4 py-3 text-sm font-medium"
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
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#BE185D] to-[#DB2777] py-4 text-sm font-extrabold text-white shadow-xl shadow-pink-700/20 transition-all hover:-translate-y-0.5 sm:text-base"
                    >
                      <WhatsAppIcon className="h-5 w-5" />
                      <span>{demo.quote.submitLabel}</span>
                    </button>

                    {submittedUrl && (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
                        <p className="text-sm font-extrabold">
                          ¡Tu cita está lista para enviar a {brandDisplay}!
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <a
                            href={submittedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Abrir WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyMessage}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-900"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            <span>{copied ? '¡Mensaje copiado!' : 'Copiar texto'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Client Testimonials */}
        <section id="opiniones" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#BE185D] uppercase">
                  {demo.testimonials.eyebrow}
                </span>
                <h2 className="mt-4 font-editorial text-3xl font-bold text-[#241720] sm:text-4xl">
                  {demo.testimonials.title}
                </h2>
                <p className="mt-3 text-base text-[#5C4552]">
                  {demo.testimonials.subtitleLead}{' '}
                  <strong className="text-[#241720]">{demo.testimonials.highlightOne}</strong>,{' '}
                  <strong className="text-[#241720]">{demo.testimonials.highlightTwo}</strong>{' '}
                  {demo.testimonials.subtitleEnd}
                </p>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-rose-100 bg-[#FFF8FA] px-5 py-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-xs ring-1 ring-rose-100">
                  <GoogleGIcon className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-editorial text-2xl font-bold text-[#241720]">
                      {demo.identity.googleRating}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[#6B4E5C]">
                    {reviewCount} reseñas verificadas en Google
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {demo.testimonials.reviews.map((review) => (
                <article
                  key={review.id}
                  className={`flex flex-col justify-between rounded-3xl border p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg ${
                    review.featured
                      ? 'border-rose-200 bg-linear-to-b from-[#FDF2F6] to-white'
                      : 'border-rose-100 bg-[#FFFBF9]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A5C6A]">
                        <GoogleGIcon className="h-3.5 w-3.5" />
                        <span>Google</span>
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed font-medium text-[#3D2934]">
                      “{review.text}”
                    </p>

                    {review.ownerReply && (
                      <div className="mt-4 rounded-2xl border-l-4 border-[#BE185D] bg-white p-3 text-xs text-[#5C4552] shadow-xs">
                        <span className="block text-[10px] font-extrabold text-[#BE185D] uppercase">
                          Respuesta del salón
                        </span>
                        <span className="mt-1 block italic">“{review.ownerReply}”</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 border-t border-rose-100 pt-4">
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {review.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-[#BE185D]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#241720]">{review.author}</span>
                      <BadgeCheck className="h-4 w-4 text-[#BE185D]" />
                    </div>
                    <p className="text-xs text-[#7A5C6A]">
                      {review.isLocalGuide ? 'Local Guide · Google Maps' : review.role}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Location & Map */}
        <section id="ubicacion" className="bg-[#FDF4F7] py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#BE185D] uppercase shadow-xs">
                <MapPin className="h-3.5 w-3.5" />
                <span>{demo.location.eyebrow}</span>
              </span>
              <h2 className="mt-4 font-editorial text-3xl font-bold text-[#241720] sm:text-4xl">
                {demo.location.titlePrefix}{' '}
                <span className="text-[#BE185D] italic">{demo.location.titleAccent}</span>
                {demo.location.titleSuffix}
              </h2>
              <p className="mt-3 text-base text-[#5C4552]">{demo.location.subtitle}</p>
            </div>

            <div className="mt-12 grid gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-3xl border border-rose-100 bg-white p-6 shadow-lg shadow-rose-950/5 sm:p-8 lg:col-span-5">
                <div className="space-y-5">
                  <div>
                    <p className="text-[11px] font-extrabold tracking-wider text-[#BE185D] uppercase">
                      Dirección
                    </p>
                    <p className="mt-1 font-bold text-[#241720]">{demo.identity.postalAddress}</p>
                    <p className="mt-0.5 text-xs text-[#6B4E5C]">{demo.identity.regionNote}</p>
                  </div>

                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <p className="text-[11px] font-extrabold tracking-wider text-emerald-700 uppercase">
                      Horario de Atención
                    </p>
                    <p className="mt-1 font-bold text-[#241720]">{demo.identity.hoursDetail}</p>
                    <p className="mt-0.5 text-xs text-[#4A323F]">{demo.identity.hoursNote}</p>
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold tracking-wider text-[#BE185D] uppercase">
                      WhatsApp & Teléfono
                    </p>
                    <a
                      href={`tel:${demo.identity.phoneTel}`}
                      className="mt-1 inline-block font-editorial text-2xl font-bold text-[#241720] hover:text-[#BE185D]"
                    >
                      {demo.identity.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5 border-t border-rose-100 pt-5">
                  <a
                    href={demo.identity.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#BE185D] px-4 py-3 text-xs font-bold text-white shadow-sm hover:bg-[#9D174D]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Google Maps</span>
                  </a>
                  <a
                    href={demo.identity.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-rose-200 bg-[#FFF8FA] px-4 py-3 text-xs font-bold text-[#241720] hover:border-[#BE185D]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#BE185D]" />
                    <span>Waze</span>
                  </a>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl border border-rose-100 bg-white p-2 shadow-lg shadow-rose-950/5 lg:col-span-7">
                <iframe
                  title={`Mapa de ${demo.identity.brandName}`}
                  src={demo.identity.mapEmbedUrl}
                  className="h-80 w-full rounded-2xl border-0 sm:h-full sm:min-h-85"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>

            {/* Final Conversion Banner */}
            <div className="mt-12 rounded-3xl border border-rose-200 bg-linear-to-r from-white via-[#FFF5F8] to-white p-8 text-center shadow-lg shadow-rose-950/5 sm:p-10">
              <p className="text-xs font-extrabold tracking-widest text-[#BE185D] uppercase">
                {demo.location.finalCtaEyebrow}
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-bold text-[#241720] sm:text-3xl">
                {demo.location.finalCtaHeadline}
              </h3>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-[#5C4552]">
                {demo.location.finalCtaSubtitle}
              </p>
              <a
                href={buildDemoWhatsAppUrl(
                  demo.identity.whatsappNumber,
                  demo.location.finalCtaWhatsAppMessage
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#BE185D] to-[#DB2777] px-7 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-pink-700/20 transition-all hover:-translate-y-0.5"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>{demo.location.finalCtaButtonLabel}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Luminous Footer */}
      <footer className="border-t border-rose-100 bg-white pt-8 pb-24 text-xs text-[#6B4E5C] sm:pb-10">
        <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <BrandMark
              monogram={demo.identity.monogram}
              accent={demo.theme.accent}
              niche={demo.niche}
              category={demo.identity.category}
              className="h-11 w-11 shrink-0 shadow-md shadow-pink-900/15"
            />
            <span className="font-bold text-[#241720]">
              © {CURRENT_YEAR} {demo.identity.brandName}
            </span>
          </div>
          <p>{demo.identity.disclaimer}</p>
        </div>
      </footer>

      {/* Desktop Floating WhatsApp */}
      <a
        href={buildDemoWhatsAppUrl(demo.identity.whatsappNumber, demo.floating.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Agendar por WhatsApp con ${demo.identity.brandName}`}
        className="fixed right-5 bottom-6 z-50 hidden items-center gap-3 rounded-full bg-[#25D366] py-3 pr-5 pl-4 text-white shadow-2xl ring-4 ring-[#25D366]/20 transition-all hover:-translate-y-1 hover:bg-[#1ebe5b] sm:inline-flex"
      >
        <WhatsAppIcon className="h-5 w-5" />
        <div className="leading-tight">
          <span className="block text-[10px] font-bold tracking-wider text-white/90 uppercase">
            {demo.floating.desktopSublabel}
          </span>
          <span className="block text-sm font-extrabold">{demo.floating.desktopLabel}</span>
        </div>
      </a>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed right-0 bottom-0 left-0 z-50 border-t border-rose-100 bg-white/95 px-3 py-2.5 shadow-xl backdrop-blur-md sm:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${demo.identity.phoneTel}`}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 bg-[#FDF2F6] px-3 py-3 text-xs font-extrabold text-[#241720]"
          >
            <Phone className="h-4 w-4 text-[#BE185D]" />
            <span>Llamar</span>
          </a>
          <a
            href={buildDemoWhatsAppUrl(demo.identity.whatsappNumber, demo.floating.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-3 py-3 text-xs font-extrabold text-white"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>{demo.floating.mobileWhatsAppLabel}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
