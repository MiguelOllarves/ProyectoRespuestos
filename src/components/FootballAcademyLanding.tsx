import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clock,
  Flag,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Megaphone,
  Menu,
  Phone,
  Quote,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  FOOTBALL_IMAGES,
  getFootballProfile,
  type FootballProgram,
  type FootballProgramId,
  type FootballSupportTier,
  type FootballTournamentTone,
} from '../data/footballProfile';
import { useBcvRate } from '../hooks/useBcvRate';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { formatBs, formatUsd } from '../utils/bcvRate';
import { BrandMark, InstagramIcon, WhatsAppIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

interface FootballAcademyLandingProps {
  demo: DemoConfig;
  isPreview?: boolean;
  reviewCountLabel?: string;
}

const PROGRAM_ICONS: Record<FootballProgramId, LucideIcon> = {
  ldsdl: Trophy,
  prensa: Megaphone,
  feminas: Star,
  arbitros: Flag,
  selecciones: ShieldCheck,
  asociados: Users,
  capacitacion: GraduationCap,
};

type ProgramVariant = 'media' | 'accent' | 'showcase' | 'plain';

const PROGRAM_PRESENTATION: Record<
  FootballProgramId,
  { span: string; variant: ProgramVariant }
> = {
  ldsdl: { span: 'lg:col-span-7', variant: 'media' },
  prensa: { span: 'lg:col-span-5', variant: 'accent' },
  feminas: { span: 'lg:col-span-6', variant: 'showcase' },
  arbitros: { span: 'lg:col-span-3', variant: 'plain' },
  selecciones: { span: 'lg:col-span-3', variant: 'plain' },
  asociados: { span: 'lg:col-span-4', variant: 'plain' },
  capacitacion: { span: 'lg:col-span-8', variant: 'media' },
};

const TOURNAMENT_TONE_STYLES: Record<
  FootballTournamentTone,
  { badge: string; dot: string; tabActive: string }
> = {
  live: {
    badge: 'border-rose-400/35 bg-rose-400/15 text-rose-100',
    dot: 'bg-rose-400',
    tabActive: 'border-rose-400/60 bg-rose-400/10',
  },
  open: {
    badge: 'border-[#C9F53F]/40 bg-[#C9F53F]/15 text-[#D7FB6B]',
    dot: 'bg-[#C9F53F]',
    tabActive: 'border-[#C9F53F]/60 bg-[#C9F53F]/10',
  },
  soon: {
    badge: 'border-sky-400/35 bg-sky-400/15 text-sky-100',
    dot: 'bg-sky-400',
    tabActive: 'border-sky-400/60 bg-sky-400/10',
  },
};

const FOOTBALL_INPUT_CLASS =
  'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-emerald-100/35 outline-none transition focus:border-[#C9F53F] focus:bg-white/10 focus:ring-4 focus:ring-[#C9F53F]/10';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AF';
  return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase();
}

function ProgramCard({
  program,
  whatsappNumber,
}: {
  program: FootballProgram;
  whatsappNumber: string;
}) {
  const Icon = PROGRAM_ICONS[program.id];
  const { span, variant } = PROGRAM_PRESENTATION[program.id];
  const ctaHref = buildDemoWhatsAppUrl(whatsappNumber, program.whatsappMessage);

  if (variant === 'media') {
    return (
      <article
        className={`group flex flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0B2A20] text-white shadow-lg shadow-black/5 transition duration-300 hover:-translate-y-1 hover:border-[#C9F53F]/40 hover:shadow-xl lg:flex-row ${span}`}
      >
        <div className="flex flex-1 flex-col p-6 sm:p-8 lg:w-[55%] lg:flex-none">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#C9F53F]/25 bg-[#C9F53F]/10 px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-[#D7FB6B] uppercase">
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{program.kicker}</span>
          </span>
          <h3 className="mt-5 font-display text-2xl leading-tight font-black tracking-tight sm:text-3xl">
            {program.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-emerald-50/70">{program.description}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {program.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-emerald-50/80"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-auto pt-7">
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#C9F53F] px-4 py-2.5 text-xs font-black text-[#061711] transition hover:bg-[#B7E52D]"
            >
              <span>{program.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </a>
          </div>
        </div>
        {program.image && (
          <div className="relative min-h-56 flex-1 overflow-hidden lg:min-h-full">
            <img
              src={program.image}
              alt={program.imageAlt ?? program.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B2A20] via-[#0B2A20]/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B2A20]/90 to-transparent lg:hidden" />
            <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[10px] font-extrabold tracking-widest text-white uppercase backdrop-blur">
              <CircleDot className="h-3 w-3 shrink-0 text-[#C9F53F]" />
              <span>Cantera</span>
            </span>
          </div>
        )}
      </article>
    );
  }

  if (variant === 'accent') {
    return (
      <article
        className={`group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-[#C9F53F] p-6 text-[#061711] shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-[#B7E52D] hover:shadow-xl sm:p-8 ${span}`}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#061711] px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-[#C9F53F] uppercase">
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{program.kicker}</span>
          </span>
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#061711]/15 bg-white/25">
            <Sparkles className="h-5 w-5" />
          </span>
        </div>
        <h3 className="mt-6 font-display text-2xl leading-tight font-black tracking-tight sm:text-3xl">
          {program.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed font-medium text-[#061711]/75">
          {program.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {program.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#061711]/15 bg-white/35 px-2.5 py-1 text-[11px] font-bold text-[#061711]"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-auto pt-7">
          <a
            href={ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#061711] px-4 py-2.5 text-xs font-black text-white transition hover:bg-[#0B2A20]"
          >
            <span>{program.ctaLabel}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#C9F53F]" />
          </a>
        </div>
      </article>
    );
  }

  if (variant === 'showcase') {
    return (
      <article
        className={`group flex flex-col overflow-hidden rounded-[1.75rem] border border-[#061711]/10 bg-white text-[#061711] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-[#0E2019] dark:text-white ${span}`}
      >
        {program.image && (
          <div className="relative aspect-[16/9] overflow-hidden">
            <img
              src={program.image}
              alt={program.imageAlt ?? program.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#061711]/65 via-transparent to-transparent" />
            <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-[#061711] uppercase backdrop-blur">
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{program.kicker}</span>
            </span>
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#C9F53F] px-3 py-1 text-[10px] font-black tracking-widest text-[#061711] uppercase">
              <Star className="h-3 w-3 shrink-0" />
              <span>Fútbol femenino</span>
            </span>
          </div>
        )}
        <div className="flex flex-1 flex-col p-6 sm:p-7">
          {!program.image && (
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#C9F53F] px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-[#061711] uppercase">
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{program.kicker}</span>
            </span>
          )}
          <h3 className="font-display text-2xl leading-tight font-black tracking-tight sm:text-3xl">
            {program.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-emerald-50/70">
            {program.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {program.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#061711]/5 px-2.5 py-1 text-[11px] font-bold text-[#061711] dark:bg-white/10 dark:text-emerald-50/85"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-auto pt-6">
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-black text-[#3F6212] transition hover:gap-2.5 dark:text-[#C9F53F]"
            >
              <span>{program.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`flex flex-col rounded-[1.75rem] border border-[#061711]/10 bg-[#F6F7F2] p-6 text-[#061711] transition duration-300 hover:-translate-y-1 hover:border-[#061711]/20 hover:bg-white hover:shadow-lg dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:border-white/20 dark:hover:bg-white/[0.07] ${span}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#061711] text-[#C9F53F] dark:bg-[#C9F53F] dark:text-[#061711]">
          <Icon className="h-5 w-5" />
        </span>
        <span className="max-w-[9rem] text-right text-[10px] leading-snug font-extrabold tracking-[0.14em] text-slate-500 uppercase dark:text-emerald-100/50">
          {program.kicker}
        </span>
      </div>
      <h3 className="mt-5 font-display text-xl leading-tight font-black tracking-tight sm:text-2xl">
        {program.title}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-emerald-50/65">
        {program.description}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {program.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[#061711]/10 bg-white px-2.5 py-1 text-[11px] font-bold text-[#061711] dark:border-white/10 dark:bg-white/5 dark:text-emerald-50/80"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-auto pt-6">
        <a
          href={ctaHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-black text-[#3F6212] transition hover:gap-2.5 dark:text-[#C9F53F]"
        >
          <span>{program.ctaLabel}</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </article>
  );
}

export function FootballAcademyLanding({
  demo,
  isPreview = false,
  reviewCountLabel,
}: FootballAcademyLandingProps) {
  const { rate: bcvRate } = useBcvRate();
  const profile = useMemo(() => getFootballProfile(demo, isPreview), [demo, isPreview]);
  const gallery = profile.gallery;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTournamentId, setActiveTournamentId] = useState<string>(
    () => profile.tournaments[0]?.id ?? ''
  );
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [selectedAmountUsd, setSelectedAmountUsd] = useState<number>(
    () => profile.supportTiers[2]?.amountUsd ?? 25
  );
  const [customAmountInput, setCustomAmountInput] = useState('');
  const [supportPurposeId, setSupportPurposeId] = useState<string>(
    () => profile.supportPurposes[0]?.id ?? 'uniformes'
  );

  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formOption, setFormOption] = useState(
    () =>
      demo.quote.defaultServiceOption ||
      demo.quote.serviceOptions[0]?.value ||
      profile.interestOptions[0] ||
      ''
  );
  const [formAgeGroup, setFormAgeGroup] = useState(() => profile.ageGroups[0] ?? '');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    document.title = demo.seo.title;
  }, [demo.seo.title]);

  const navLinks = [
    { id: 'programas', label: 'Programas' },
    { id: 'cantera', label: 'La cantera' },
    { id: 'torneos', label: 'Torneos' },
    { id: 'galeria', label: 'Galería' },
    { id: 'apoyo', label: 'Apoyo' },
  ];

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const quickWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.nav.quickWhatsAppMessage
  );
  const heroWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    profile.heroPrimaryMessage
  );
  const supportWhatsAppNumber = demo.identity.whatsappNumber;
  const heroImage = demo.hero.heroImage ?? FOOTBALL_IMAGES.hero;

  const featuredTournament = profile.tournaments[0];
  const featuredTone = featuredTournament
    ? TOURNAMENT_TONE_STYLES[featuredTournament.tone]
    : TOURNAMENT_TONE_STYLES.open;

  const activeTournament =
    profile.tournaments.find((item) => item.id === activeTournamentId) ??
    profile.tournaments[0];
  const activeTournamentTone = activeTournament
    ? TOURNAMENT_TONE_STYLES[activeTournament.tone]
    : TOURNAMENT_TONE_STYLES.open;

  const galleryCount = gallery.length;
  const currentPhotoIndex = galleryCount > 0 ? galleryIndex % galleryCount : 0;
  const currentPhoto = gallery[currentPhotoIndex] ?? gallery[0];

  const changeGallery = (delta: number) => {
    if (galleryCount === 0) return;
    setGalleryIndex((current) => (current + delta + galleryCount) % galleryCount);
  };

  const customAmountNumber = Number(customAmountInput);
  const effectiveSupportUsd =
    customAmountInput.trim() !== '' && Number.isFinite(customAmountNumber) && customAmountNumber > 0
      ? customAmountNumber
      : selectedAmountUsd;

  const matchedTier =
    [...profile.supportTiers].reverse().find((tier) => effectiveSupportUsd >= tier.amountUsd) ??
    profile.supportTiers[0];
  const selectedPurpose =
    profile.supportPurposes.find((purpose) => purpose.id === supportPurposeId) ??
    profile.supportPurposes[0];

  const supportMessage = [
    `Hola ${profile.organizerName} 💚 Quiero apoyar la cantera con un aporte referencial:`,
    `• Monto: ${formatUsd(effectiveSupportUsd)} (${formatBs(effectiveSupportUsd, bcvRate)})`,
    `• Destino: ${selectedPurpose?.label ?? 'Apoyo general'}`,
    matchedTier ? `• Referencia: ${matchedTier.title}` : '',
    'Quiero confirmar el canal oficial para hacerlo efectivo.',
  ]
    .filter(Boolean)
    .join('\n');
  const supportWhatsAppUrl = buildDemoWhatsAppUrl(supportWhatsAppNumber, supportMessage);

  const selectSupportTier = (tier: FootballSupportTier) => {
    setSelectedAmountUsd(tier.amountUsd);
    setCustomAmountInput('');
    setSupportPurposeId(tier.purposeId);
  };

  const serviceOptions =
    demo.quote.serviceOptions.length > 0
      ? demo.quote.serviceOptions
      : profile.interestOptions.map((option) => ({
          value: option,
          title: option,
          subtitle: '',
        }));

  const buildInscriptionMessage = () => {
    const selectedServiceLabel =
      serviceOptions.find((option) => option.value === formOption)?.title ?? formOption;
    return [
      `Hola ${profile.organizerName} ⚽ Quiero información para inscribirme o participar:`,
      `• Nombre: ${formName.trim()}`,
      `• Teléfono: ${formPhone.trim()}`,
      formCity.trim() ? `• ${demo.quote.itemMessageLabel}: ${formCity.trim()}` : '',
      `• ${demo.quote.serviceFieldLabel}: ${selectedServiceLabel}`,
      formAgeGroup ? `• Categoría o edad: ${formAgeGroup}` : '',
      formMessage.trim() ? `• ${demo.quote.detailsMessageLabel}: ${formMessage.trim()}` : '',
      'Quedo atento(a) para confirmar cupo, sede y próximos pasos.',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (formName.trim().length < 2 || formPhone.trim().length < 7) {
      setFormError(demo.quote.validationError);
      return;
    }
    setFormError('');
    window.open(
      buildDemoWhatsAppUrl(demo.identity.whatsappNumber, buildInscriptionMessage()),
      '_blank',
      'noopener,noreferrer'
    );
  };

  const [currentYear] = useState(() => new Date().getFullYear());

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F6F7F2] text-[#061711] transition-colors duration-200 selection:bg-[#C9F53F] selection:text-[#061711] dark:bg-[#07120E] dark:text-white">
      <div className="border-b border-white/10 bg-[#040F0B] px-4 py-2 text-[11px] font-semibold text-emerald-50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[#C9F53F]">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
              <span>{profile.legalBadge}</span>
            </span>
            <span className="hidden items-center gap-1 text-emerald-100/65 md:inline-flex">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>{profile.heroLocationNote}</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={profile.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition hover:text-[#C9F53F]"
            >
              <InstagramIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{profile.instagramHandle}</span>
            </a>
            <a
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-white transition hover:text-[#C9F53F]"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{demo.identity.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#061711]/95 backdrop-blur-md">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            onClick={() => setMobileMenuOpen(false)}
            className="flex min-w-0 items-center gap-2.5"
          >
            <BrandMark
              monogram={demo.identity.monogram}
              accent={demo.theme.accent}
              niche={demo.niche}
              category={demo.identity.category}
              className="h-10 w-10 shrink-0"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-black tracking-tight text-white sm:text-base">
                {demo.identity.shortName}
                {demo.identity.shortNameAccentSuffix && (
                  <span className="text-[#C9F53F]">{demo.identity.shortNameAccentSuffix}</span>
                )}
              </p>
              <p className="hidden truncate text-[11px] font-medium text-emerald-100/60 sm:block">
                {profile.organizerRole}
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-5 text-xs font-bold text-emerald-50/75 xl:flex">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="cursor-pointer transition-colors hover:text-[#C9F53F]"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => scrollToSection('inscripcion')}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-[#C9F53F] px-4 py-2.5 text-xs font-black text-[#061711] transition hover:bg-[#B7E52D] sm:inline-flex"
            >
              <span>{demo.nav.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              aria-controls="football-mobile-menu"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/10 xl:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            id="football-mobile-menu"
            className="border-t border-white/10 bg-[#040F0B] px-4 pt-3 pb-5 sm:px-6 xl:hidden"
          >
            <nav className="mx-auto grid max-w-7xl gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold text-emerald-50/85 transition hover:bg-white/5 hover:text-[#C9F53F]"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              ))}
            </nav>
            <div className="mx-auto mt-4 grid max-w-7xl gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => scrollToSection('inscripcion')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C9F53F] px-4 py-3 text-sm font-black text-[#061711]"
              >
                <span>{demo.nav.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </button>
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm font-black text-white transition hover:bg-white/10"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
                <span>Escríbenos por WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </header>

      <section id="inicio" className="relative overflow-hidden bg-[#061711] text-white">
        <div className="pointer-events-none absolute -top-32 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-[#C9F53F]/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-12rem] left-[-8rem] h-[26rem] w-[26rem] rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16 lg:pb-10">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12">
            <div>
              <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#C9F53F]/30 bg-white/5 px-3.5 py-1.5 text-[11px] font-extrabold tracking-wide text-[#D7FB6B] uppercase">
                <CircleDot className="h-3.5 w-3.5 shrink-0" />
                <span>{profile.heroKicker}</span>
              </span>

              <h1 className="mt-6 font-display text-4xl leading-[0.95] font-black tracking-tight text-white sm:text-5xl md:text-6xl lg:text-[4.25rem] xl:text-[4.75rem]">
                <span className="block">FORMAMOS</span>
                <span className="block text-[#C9F53F]">TALENTO.</span>
                <span className="mt-1 block">JUGAMOS EN EQUIPO.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-emerald-50/75 sm:text-lg">
                {profile.heroSubtitle}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C9F53F] px-6 py-3.5 text-sm font-black text-[#061711] shadow-lg shadow-[#C9F53F]/15 transition hover:bg-[#B7E52D]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Inscribirme por WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => scrollToSection('programas')}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-black text-white transition hover:border-white/30 hover:bg-white/10"
                >
                  <span>Ver programas</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {demo.hero.quickValuePills.map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-emerald-50/80"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#C9F53F]" />
                    <span>{pill}</span>
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-emerald-50/60">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C9F53F]" />
                  <span>{profile.heroLocationNote}</span>
                </span>
                <a
                  href={profile.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-[#C9F53F]"
                >
                  <InstagramIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>{profile.instagramHandle}</span>
                </a>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0B2A20] p-2 shadow-2xl shadow-black/40">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.55rem] sm:aspect-[16/11] lg:aspect-[4/5]">
                  <img
                    src={heroImage}
                    alt={demo.hero.heroImageAlt}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#040F0B] via-[#040F0B]/20 to-transparent" />
                  <div className="absolute inset-x-5 top-5 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] font-extrabold tracking-widest text-white uppercase backdrop-blur">
                      <CircleDot className="h-3 w-3 shrink-0 text-[#C9F53F]" />
                      <span>{profile.heroKicker}</span>
                    </span>
                    <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] font-extrabold text-white backdrop-blur sm:inline-flex">
                      <TrendingUp className="h-3 w-3 shrink-0 text-[#C9F53F]" />
                      <span>Cantera en movimiento</span>
                    </span>
                  </div>
                </div>
              </div>

              {featuredTournament && (
                <div className="relative z-10 mx-4 -mt-20 rounded-2xl border border-[#C9F53F]/25 bg-[#0B2A20]/95 p-5 shadow-2xl shadow-black/30 backdrop-blur sm:mx-8 lg:-mt-24">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.2em] text-[#C9F53F] uppercase">
                      <Trophy className="h-3.5 w-3.5 shrink-0" />
                      <span>Próximo torneo</span>
                    </p>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${featuredTone.badge}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${featuredTone.dot}`} />
                      <span>{featuredTournament.status}</span>
                    </span>
                  </div>
                  <p className="mt-3 font-display text-lg leading-tight font-black text-white">
                    {featuredTournament.shortName}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-medium text-emerald-50/70">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#C9F53F]" />
                      <span>{featuredTournament.dates}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C9F53F]" />
                      <span>{featuredTournament.venue}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('torneos')}
                    className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs font-black text-[#C9F53F] transition hover:gap-3"
                  >
                    <span>Ver torneos y categorías</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
            {profile.reachStats.map((stat) => (
              <div key={`${stat.label}-${stat.value}`} className="bg-[#061711] px-5 py-4 sm:px-6">
                <p className="font-display text-2xl font-black text-white sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-bold text-[#C9F53F]">{stat.label}</p>
                <p className="mt-0.5 text-[11px] text-emerald-50/50">{stat.sublabel}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="border-y border-[#061711]/10 bg-[#C9F53F] text-[#061711]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-3 text-[11px] font-black tracking-[0.14em] uppercase sm:px-6 lg:px-8">
          {[
            'Semilleros Sub-8 a Sub-20',
            'Liga de Desarrollo',
            'Fútbol femenino',
            'Arbitraje y capacitación',
            'Torneos por categoría',
          ].map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <CircleDot className="h-3 w-3 shrink-0" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      <section
        id="cantera"
        className="bg-[#F6F7F2] py-16 text-[#061711] sm:py-20 lg:py-24 dark:bg-[#07120E] dark:text-white"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:px-8">
          <div className="relative">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative col-span-2 overflow-hidden rounded-[2rem] border border-[#061711]/10 shadow-xl shadow-black/5 dark:border-white/10">
                <img
                  src={FOOTBALL_IMAGES.champions}
                  alt={demo.about.workshopImageAlt}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040F0B]/75 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex">
                  <div className="rounded-2xl border border-white/10 bg-[#061711]/80 px-4 py-3 backdrop-blur">
                    <p className="text-[10px] font-extrabold tracking-[0.18em] text-[#C9F53F] uppercase">
                      Fútbol formativo
                    </p>
                    <p className="mt-1 font-display text-sm leading-snug font-black text-white">
                      Más que fútbol, una escuela de vida
                    </p>
                  </div>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#061711]/10 shadow-sm dark:border-white/10">
                <img
                  src={FOOTBALL_IMAGES.playerTraining}
                  alt="Jugador juvenil de fútbol entrenando con el balón"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition duration-500 hover:scale-105"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#061711]/10 shadow-sm dark:border-white/10">
                <img
                  src={FOOTBALL_IMAGES.teamPhoto}
                  alt="Equipo juvenil de fútbol posando junto a su entrenador"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition duration-500 hover:scale-105"
                />
              </div>
            </div>

            <div className="absolute -right-2 -bottom-6 hidden items-center gap-3 rounded-2xl border border-[#061711]/10 bg-white px-4 py-3 shadow-xl shadow-black/10 sm:flex lg:-right-6 dark:border-white/10 dark:bg-[#0B2A20]">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9F53F] text-[#061711]">
                <Target className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-sm font-black">Formación integral</p>
                <p className="text-[11px] text-slate-500 dark:text-emerald-50/60">
                  Cancha, valores y futuro
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] text-[#3F6212] uppercase dark:text-[#C9F53F]">
              <span className="h-px w-8 bg-[#3F6212] dark:bg-[#C9F53F]" />
              <span>{profile.aboutEyebrow}</span>
            </p>
            <h2 className="mt-4 font-display text-3xl leading-[1.02] font-black tracking-tight sm:text-4xl lg:text-5xl">
              <span>{profile.aboutTitleTop}</span>
              <span className="text-[#3F6212] dark:text-[#C9F53F]">
                {profile.aboutTitleAccent}
              </span>
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-emerald-50/70">
              {profile.aboutParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {profile.aboutBullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5 text-sm font-semibold">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3F6212] dark:text-[#C9F53F]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 rounded-2xl border border-[#061711]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
              <Quote className="h-5 w-5 text-[#3F6212] dark:text-[#C9F53F]" />
              <p className="mt-3 font-display text-base leading-snug font-extrabold sm:text-lg">
                {profile.aboutQuote}
              </p>
              <p className="mt-3 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-emerald-50/50">
                {profile.organizerName} · {profile.organizerRole}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('inscripcion')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#061711] px-5 py-3 text-xs font-black text-white transition hover:bg-[#0B2A20] dark:bg-[#C9F53F] dark:text-[#061711] dark:hover:bg-[#B7E52D]"
              >
                <span>{demo.nav.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </button>
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#061711]/15 px-5 py-3 text-xs font-black transition hover:border-[#061711]/30 hover:bg-white dark:border-white/15 dark:hover:border-white/30 dark:hover:bg-white/5"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
                <span>Hablar con el equipo</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        id="programas"
        className="bg-white py-16 text-[#061711] sm:py-20 lg:py-24 dark:bg-[#08130F] dark:text-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] text-[#3F6212] uppercase dark:text-[#C9F53F]">
                <span className="h-px w-8 bg-[#3F6212] dark:bg-[#C9F53F]" />
                <span>{demo.services.eyebrow}</span>
              </p>
              <h2 className="mt-4 font-display text-3xl leading-[1.02] font-black tracking-tight sm:text-4xl lg:text-5xl">
                <span>{demo.services.titlePrefix}</span>
                <span className="text-[#3F6212] dark:text-[#C9F53F]">
                  {demo.services.titleAccent}
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-emerald-50/70">
                {demo.services.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#061711]/10 bg-[#F6F7F2] px-3.5 py-2 text-xs font-bold dark:border-white/10 dark:bg-white/5">
                <Users className="h-3.5 w-3.5 shrink-0 text-[#3F6212] dark:text-[#C9F53F]" />
                <span>{profile.programs.length} líneas de trabajo</span>
              </span>
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#C9F53F] px-4 py-2.5 text-xs font-black text-[#061711] transition hover:bg-[#B7E52D]"
              >
                <span>Pedir información</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {profile.programs.map((program) => (
              <ProgramCard
                key={program.id}
                program={program}
                whatsappNumber={demo.identity.whatsappNumber}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#061711]/10 bg-[#F6F7F2] p-5 sm:flex-row sm:items-center dark:border-white/10 dark:bg-white/5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C9F53F] text-[#061711]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-sm font-black">¿No sabes cuál elegir?</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-emerald-50/65">
                  Escríbenos y te ayudamos a ubicar la categoría ideal según edad, experiencia e
                  interés deportivo.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('inscripcion')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#061711] px-5 py-2.5 text-xs font-black text-white transition hover:bg-[#0B2A20] dark:bg-[#C9F53F] dark:text-[#061711] dark:hover:bg-[#B7E52D]"
            >
              <span>Solicitar orientación</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      <section
        id="torneos"
        className="relative overflow-hidden bg-[#061711] py-16 text-white sm:py-20 lg:py-24"
      >
        <div className="pointer-events-none absolute top-16 right-[-8rem] h-80 w-80 rounded-full bg-[#C9F53F]/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] text-[#C9F53F] uppercase">
                <span className="h-px w-8 bg-[#C9F53F]" />
                <span>Torneos y competencia</span>
              </p>
              <h2 className="mt-4 font-display text-3xl leading-[1.02] font-black tracking-tight sm:text-4xl lg:text-5xl">
                <span>Competir también </span>
                <span className="text-[#C9F53F]">es aprender.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-emerald-50/70 sm:text-base">
                Liga de Desarrollo, copas juveniles, fútbol femenino y clínicas para seguir
                creciendo en la cancha. Elige un torneo para ver categorías, formato y próximos
                pasos.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-emerald-50/70">
              <Trophy className="h-3.5 w-3.5 shrink-0 text-[#C9F53F]" />
              <span>{profile.tournaments.length} torneos y programas activos</span>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[0.78fr_1.22fr] lg:items-start">
            <div>
              <div className="space-y-2.5">
                {profile.tournaments.map((tournament) => {
                  const isActive = activeTournament?.id === tournament.id;
                  const tone = TOURNAMENT_TONE_STYLES[tournament.tone];
                  return (
                    <button
                      key={tournament.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveTournamentId(tournament.id)}
                      className={`flex w-full cursor-pointer flex-col gap-2 rounded-2xl border p-4 text-left transition sm:p-5 ${
                        isActive
                          ? tone.tabActive
                          : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold tracking-[0.16em] text-emerald-50/45 uppercase">
                          {tournament.stage}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${tone.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                          <span>{tournament.status}</span>
                        </span>
                      </span>
                      <span className="font-display text-base leading-snug font-black sm:text-lg">
                        {tournament.shortName}
                      </span>
                      <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-emerald-50/55">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                          <span>{tournament.dates}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 shrink-0" />
                          <span>{tournament.category}</span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 lg:block">
                <p className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.18em] text-[#C9F53F] uppercase">
                  <Target className="h-3.5 w-3.5 shrink-0" />
                  <span>Cómo participar</span>
                </p>
                <ol className="mt-4 space-y-4">
                  {[
                    {
                      step: '01',
                      title: 'Elige el torneo',
                      desc: 'Revisa categoría, sede, fechas y formato.',
                    },
                    {
                      step: '02',
                      title: 'Confirma tu categoría',
                      desc: 'Escríbenos con la edad y experiencia del jugador o equipo.',
                    },
                    {
                      step: '03',
                      title: 'Asegura tu cupo',
                      desc: 'El equipo valida disponibilidad y comparte los próximos pasos.',
                    },
                  ].map((item) => (
                    <li key={item.step} className="flex gap-3">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#C9F53F]/10 font-display text-[11px] font-black text-[#C9F53F]">
                        {item.step}
                      </span>
                      <div>
                        <p className="text-xs font-black text-white">{item.title}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-50/50">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {activeTournament && (
              <article className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#0B2A20] shadow-2xl shadow-black/25">
                <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[16/8]">
                  <img
                    src={activeTournament.image}
                    alt={activeTournament.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2A20] via-[#0B2A20]/25 to-transparent" />
                  <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-extrabold backdrop-blur ${activeTournamentTone.badge}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${activeTournamentTone.dot}`}
                      />
                      <span>{activeTournament.status}</span>
                    </span>
                    <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-white uppercase backdrop-blur">
                      {activeTournament.stage}
                    </span>
                  </div>
                  <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
                    <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#C9F53F] uppercase">
                      {activeTournament.category}
                    </p>
                    <h3 className="mt-2 max-w-2xl font-display text-2xl leading-tight font-black sm:text-3xl lg:text-4xl">
                      {activeTournament.name}
                    </h3>
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <p className="text-sm leading-relaxed text-emerald-50/70">
                    {activeTournament.description}
                  </p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      { Icon: CalendarDays, label: 'Fechas', value: activeTournament.dates },
                      { Icon: MapPin, label: 'Sede', value: activeTournament.venue },
                      { Icon: Trophy, label: 'Formato', value: activeTournament.format },
                      { Icon: Users, label: 'Categorías', value: activeTournament.category },
                    ].map(({ Icon, label, value }) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#C9F53F]/10 text-[#C9F53F]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <p className="mt-3 text-[10px] font-extrabold tracking-[0.16em] text-emerald-50/40 uppercase">
                          {label}
                        </p>
                        <p className="mt-1 text-xs leading-snug font-bold text-white">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-5">
                    <p className="text-[11px] font-extrabold tracking-[0.18em] text-emerald-50/50 uppercase">
                      Incluye
                    </p>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                      {activeTournament.includes.map((item) => (
                        <p
                          key={item}
                          className="flex items-start gap-2 text-xs leading-relaxed font-medium text-emerald-50/75"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9F53F]" />
                          <span>{item}</span>
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-xs text-[11px] leading-relaxed font-medium text-emerald-50/55">
                      Cupos, sedes y requisitos se confirman directamente por WhatsApp.
                    </p>
                    <a
                      href={buildDemoWhatsAppUrl(
                        demo.identity.whatsappNumber,
                        activeTournament.whatsappMessage
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#C9F53F] px-5 py-3 text-xs font-black text-[#061711] transition hover:bg-[#B7E52D]"
                    >
                      <span>{activeTournament.ctaLabel}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </a>
                  </div>
                </div>
              </article>
            )}
          </div>
        </div>
      </section>

      <section
        id="galeria"
        className="bg-[#F6F7F2] py-16 text-[#061711] sm:py-20 lg:py-24 dark:bg-[#07120E] dark:text-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] text-[#3F6212] uppercase dark:text-[#C9F53F]">
                <span className="h-px w-8 bg-[#3F6212] dark:bg-[#C9F53F]" />
                <span>Galería de cancha</span>
              </p>
              <h2 className="mt-4 font-display text-3xl leading-[1.02] font-black tracking-tight sm:text-4xl lg:text-5xl">
                <span>Momentos que </span>
                <span className="text-[#3F6212] dark:text-[#C9F53F]">
                  se juegan en equipo.
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-emerald-50/70">
                Entrenamientos, torneos, fútbol femenino y celebraciones que resumen la vida de la
                cantera.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 self-start rounded-full border border-[#061711]/10 bg-white px-3.5 py-2 text-[11px] font-bold text-slate-600 sm:self-auto dark:border-white/10 dark:bg-white/5 dark:text-emerald-50/70">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#3F6212] dark:text-[#C9F53F]" />
              <span>Imágenes ilustrativas</span>
            </span>
          </div>

          {currentPhoto && (
            <>
              <div className="relative mt-10 overflow-hidden rounded-[2rem] border border-[#061711]/10 bg-[#0B2A20] shadow-xl shadow-black/10 dark:border-white/10">
                <div className="relative aspect-[4/3] sm:aspect-[16/9]">
                  <img
                    key={currentPhoto.src}
                    src={currentPhoto.src}
                    alt={currentPhoto.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#040F0B] via-[#040F0B]/20 to-transparent" />
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3 sm:inset-x-6">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F53F] px-3 py-1.5 text-[10px] font-black tracking-widest text-[#061711] uppercase">
                      <CircleDot className="h-3 w-3 shrink-0" />
                      <span>{currentPhoto.tag}</span>
                    </span>
                    <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-extrabold text-white backdrop-blur">
                      {String(currentPhotoIndex + 1).padStart(2, '0')} /{' '}
                      {String(galleryCount).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 sm:inset-x-6 sm:bottom-6">
                    <div className="max-w-xl text-white">
                      <h3 className="font-display text-xl leading-tight font-black sm:text-3xl">
                        {currentPhoto.title}
                      </h3>
                      <p className="mt-1.5 hidden text-sm leading-relaxed text-emerald-50/75 sm:block">
                        {currentPhoto.caption}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        aria-label="Foto anterior"
                        onClick={() => changeGallery(-1)}
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur transition hover:border-[#C9F53F] hover:bg-[#C9F53F] hover:text-[#061711] sm:h-11 sm:w-11"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Foto siguiente"
                        onClick={() => changeGallery(1)}
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur transition hover:border-[#C9F53F] hover:bg-[#C9F53F] hover:text-[#061711] sm:h-11 sm:w-11"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-9">
                {gallery.map((photo, index) => (
                  <button
                    key={`${photo.src}-${index}`}
                    type="button"
                    aria-label={`Ver foto: ${photo.title}`}
                    aria-pressed={index === currentPhotoIndex}
                    onClick={() => setGalleryIndex(index)}
                    className={`group relative cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                      index === currentPhotoIndex
                        ? 'border-[#3F6212] dark:border-[#C9F53F]'
                        : 'border-transparent hover:border-[#061711]/20 dark:hover:border-white/25'
                    }`}
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      className={`aspect-[4/3] w-full object-cover transition duration-300 ${
                        index === currentPhotoIndex
                          ? 'scale-105'
                          : 'opacity-75 group-hover:opacity-100'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section
        id="apoyo"
        className="relative overflow-hidden bg-[#040F0B] py-16 text-white sm:py-20 lg:py-24"
      >
        <div className="pointer-events-none absolute -bottom-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#C9F53F]/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] text-[#C9F53F] uppercase">
              <span className="h-px w-8 bg-[#C9F53F]" />
              <span>{profile.supportEyebrow}</span>
            </p>
            <h2 className="mt-4 font-display text-3xl leading-[1.02] font-black tracking-tight sm:text-4xl lg:text-5xl">
              <span>{profile.supportTitleTop} </span>
              <span className="text-[#C9F53F]">{profile.supportTitleAccent}</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-emerald-50/70 sm:text-base">
              {profile.supportSubtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-start lg:gap-8">
            <div className="space-y-6">
              <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-extrabold tracking-[0.18em] text-[#C9F53F] uppercase">
                      Elige el destino
                    </p>
                    <h3 className="mt-1 font-display text-lg font-black">
                      ¿A qué quieres sumar?
                    </h3>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9F53F]/10 text-[#C9F53F]">
                    <HeartHandshake className="h-5 w-5" />
                  </span>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {profile.supportPurposes.map((purpose) => {
                    const isSelected = selectedPurpose?.id === purpose.id;
                    return (
                      <button
                        key={purpose.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSupportPurposeId(purpose.id)}
                        className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                          isSelected
                            ? 'border-[#C9F53F] bg-[#C9F53F]/10'
                            : 'border-white/10 bg-black/15 hover:border-white/25 hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span
                            className={`text-xs font-black ${
                              isSelected ? 'text-[#C9F53F]' : 'text-white'
                            }`}
                          >
                            {purpose.label}
                          </span>
                          <span
                            className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              isSelected
                                ? 'border-[#C9F53F] bg-[#C9F53F] text-[#061711]'
                                : 'border-white/25 text-transparent'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                        </span>
                        <span className="mt-2 block font-display text-sm font-extrabold">
                          {purpose.title}
                        </span>
                        <span className="mt-1 block text-[11px] leading-relaxed text-emerald-50/55">
                          {purpose.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[1.75rem] border border-white/10 bg-[#0B2A20] p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9F53F]/10 text-[#C9F53F]">
                    <HeartHandshake className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-extrabold tracking-[0.18em] text-[#C9F53F] uppercase">
                      Apoyo en especie
                    </p>
                    <h3 className="mt-1 font-display text-lg font-black">
                      También puedes sumar con recursos
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-emerald-50/60">
                      Si tu empresa, academia o grupo puede aportar materiales o servicios,
                      escríbenos para coordinar la entrega.
                    </p>
                  </div>
                </div>
                <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {profile.supportInKind.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed font-medium text-emerald-50/75"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C9F53F]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={quickWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#C9F53F]/30 bg-[#C9F53F]/10 px-4 py-2.5 text-xs font-black text-[#C9F53F] transition hover:bg-[#C9F53F] hover:text-[#061711]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Proponer un apoyo en especie</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </a>
              </div>
            </div>

            <div className="rounded-[2rem] border border-[#C9F53F]/25 bg-[#0B2A20] p-6 shadow-2xl shadow-black/30 sm:p-8 lg:sticky lg:top-24">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-extrabold tracking-[0.18em] text-[#C9F53F] uppercase">
                    Calcula tu apoyo
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl leading-tight font-black">
                    Un aporte, una oportunidad.
                  </h3>
                </div>
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C9F53F] text-[#061711]">
                  <HeartHandshake className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-emerald-50/60">
                Elige un monto referencial. No procesamos pagos en esta página: coordinamos el
                canal oficial por WhatsApp.
              </p>

              <div className="mt-5">
                <p className="text-[10px] font-extrabold tracking-[0.16em] text-emerald-50/45 uppercase">
                  Aportes sugeridos
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {profile.supportTiers.map((tier) => {
                    const isActive =
                      customAmountInput.trim() === '' && selectedAmountUsd === tier.amountUsd;
                    return (
                      <button
                        key={tier.amountUsd}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => selectSupportTier(tier)}
                        title={tier.title}
                        className={`cursor-pointer rounded-xl border px-2 py-2.5 text-center transition ${
                          isActive
                            ? 'border-[#C9F53F] bg-[#C9F53F] text-[#061711]'
                            : 'border-white/10 bg-white/[0.04] text-white hover:border-white/25 hover:bg-white/[0.08]'
                        }`}
                      >
                        <span className="block font-display text-sm font-black">{tier.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="football-support-custom"
                  className="text-[10px] font-extrabold tracking-[0.16em] text-emerald-50/45 uppercase"
                >
                  Otro monto en USD
                </label>
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 transition focus-within:border-[#C9F53F] focus-within:ring-4 focus-within:ring-[#C9F53F]/10">
                  <span className="font-display text-lg font-black text-[#C9F53F]">$</span>
                  <input
                    id="football-support-custom"
                    type="text"
                    inputMode="decimal"
                    value={customAmountInput}
                    onChange={(event) =>
                      setCustomAmountInput(event.target.value.replace(/[^0-9.]/g, '').slice(0, 7))
                    }
                    placeholder="Ej: 35"
                    className="w-full bg-transparent py-2.5 text-sm font-bold text-white outline-none placeholder:text-emerald-100/30"
                  />
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-extrabold tracking-[0.16em] text-emerald-50/45 uppercase">
                      Tu aporte referencial
                    </p>
                    <p className="mt-1 font-display text-3xl leading-none font-black text-white">
                      {formatUsd(effectiveSupportUsd)}
                    </p>
                    <p className="mt-1.5 text-xs font-bold text-[#C9F53F]">
                      ≈ {formatBs(effectiveSupportUsd, bcvRate)}
                    </p>
                    <p className="mt-0.5 text-[10px] text-emerald-50/40">Referencia BCV</p>
                  </div>
                  <div className="max-w-[13rem] text-left sm:text-right">
                    <p className="text-[10px] font-extrabold tracking-[0.16em] text-emerald-50/45 uppercase">
                      Destino
                    </p>
                    <p className="mt-1 text-sm font-black text-white">
                      {selectedPurpose?.label ?? 'Apoyo general'}
                    </p>
                  </div>
                </div>
                {matchedTier && (
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <p className="text-xs font-black text-white">{matchedTier.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-emerald-50/55">
                      {matchedTier.description}
                    </p>
                  </div>
                )}
              </div>

              <a
                href={supportWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C9F53F] px-5 py-3.5 text-sm font-black text-[#061711] transition hover:bg-[#B7E52D]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Coordinar mi aporte por WhatsApp</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>
              <p className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-emerald-50/45">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9F53F]" />
                <span>{profile.supportNote}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 text-[#061711] sm:py-20 lg:py-24 dark:bg-[#08130F] dark:text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center justify-center gap-2 text-xs font-extrabold tracking-[0.2em] text-[#3F6212] uppercase dark:text-[#C9F53F]">
              <span className="h-px w-8 bg-[#3F6212] dark:bg-[#C9F53F]" />
              <span>{demo.testimonials.eyebrow}</span>
            </p>
            <h2 className="mt-4 font-display text-3xl leading-[1.02] font-black tracking-tight sm:text-4xl lg:text-5xl">
              {demo.testimonials.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-emerald-50/70">
              {demo.testimonials.subtitleLead}
              <span className="font-black text-[#3F6212] dark:text-[#C9F53F]">
                {demo.testimonials.highlightOne}
              </span>{' '}
              y{' '}
              <span className="font-black text-[#3F6212] dark:text-[#C9F53F]">
                {demo.testimonials.highlightTwo}
              </span>
              {demo.testimonials.subtitleEnd}
            </p>
            {reviewCountLabel && (
              <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#061711]/10 bg-[#F6F7F2] px-3.5 py-1.5 text-[11px] font-bold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-emerald-50/65">
                <Star className="h-3.5 w-3.5 shrink-0 fill-current text-amber-500 dark:text-[#C9F53F]" />
                <span>{reviewCountLabel} reseñas verificadas en Google</span>
              </p>
            )}
          </div>

          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {demo.testimonials.reviews.map((review) => {
              const featured = Boolean(review.featured);
              return (
                <article
                  key={review.id}
                  className={`flex flex-col rounded-[1.75rem] border p-6 sm:p-7 ${
                    featured
                      ? 'border-[#C9F53F]/60 bg-[#0B2A20] text-white shadow-xl shadow-black/10 lg:-translate-y-2'
                      : 'border-[#061711]/10 bg-[#F6F7F2] text-[#061711] dark:border-white/10 dark:bg-white/[0.04] dark:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`flex gap-0.5 ${
                        featured
                          ? 'text-[#C9F53F]'
                          : 'text-amber-500 dark:text-[#C9F53F]'
                      }`}
                    >
                      {Array.from({ length: review.rating }).map((_, starIndex) => (
                        <Star key={starIndex} className="h-3.5 w-3.5 shrink-0 fill-current" />
                      ))}
                    </div>
                    <Quote
                      className={`h-5 w-5 shrink-0 ${
                        featured ? 'text-[#C9F53F]' : 'text-slate-300 dark:text-white/20'
                      }`}
                    />
                  </div>

                  <p
                    className={`mt-5 flex-1 text-sm leading-relaxed ${
                      featured
                        ? 'text-emerald-50/85'
                        : 'text-slate-600 dark:text-emerald-50/70'
                    }`}
                  >
                    “{review.text}”
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {review.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                          featured
                            ? 'border border-[#C9F53F]/20 bg-[#C9F53F]/10 text-[#D7FB6B]'
                            : 'border border-[#061711]/10 bg-white text-[#061711] dark:border-white/10 dark:bg-white/5 dark:text-emerald-50/70'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div
                    className={`mt-6 flex items-center gap-3 border-t pt-5 ${
                      featured ? 'border-white/10' : 'border-[#061711]/10 dark:border-white/10'
                    }`}
                  >
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-xs font-black ${
                        featured
                          ? 'bg-[#C9F53F] text-[#061711]'
                          : 'bg-[#061711] text-[#C9F53F] dark:bg-[#C9F53F] dark:text-[#061711]'
                      }`}
                    >
                      {getInitials(review.author)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-black">{review.author}</p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          featured
                            ? 'text-emerald-50/55'
                            : 'text-slate-500 dark:text-emerald-50/50'
                        }`}
                      >
                        {review.role}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#F6F7F2] py-16 text-[#061711] sm:py-20 lg:py-24 dark:bg-[#07120E] dark:text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:px-8">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] text-[#3F6212] uppercase dark:text-[#C9F53F]">
              <span className="h-px w-8 bg-[#3F6212] dark:bg-[#C9F53F]" />
              <span>Preguntas frecuentes</span>
            </p>
            <h2 className="mt-4 font-display text-3xl leading-[1.02] font-black tracking-tight sm:text-4xl lg:text-5xl">
              <span>Antes de entrar </span>
              <span className="text-[#3F6212] dark:text-[#C9F53F]">a la cancha.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-emerald-50/70">
              Resolvemos las dudas más comunes sobre categorías, inscripciones, torneos y apoyo.
              Si tu pregunta no está aquí, escríbenos por WhatsApp.
            </p>
            <a
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#061711] px-5 py-3 text-xs font-black text-white transition hover:bg-[#0B2A20] dark:bg-[#C9F53F] dark:text-[#061711] dark:hover:bg-[#B7E52D]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>Preguntar por WhatsApp</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </a>

            <div className="mt-7 rounded-2xl border border-[#061711]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9F53F] text-[#061711]">
                  <Clock className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-black">{demo.identity.hoursBadge}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-emerald-50/55">
                    {demo.identity.hoursDetail}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {profile.faqs.map((faq, index) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-[#061711]/10 bg-white px-5 py-4 transition open:shadow-lg open:shadow-black/5 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-display text-sm font-extrabold [&::-webkit-details-marker]:hidden sm:text-base">
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 font-display text-xs font-black text-[#3F6212] dark:text-[#C9F53F]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{faq.question}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-90 dark:text-emerald-50/50" />
                </summary>
                <p className="mt-3 pr-2 pl-7 text-sm leading-relaxed text-slate-600 dark:text-emerald-50/65">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section
        id="inscripcion"
        className="relative overflow-hidden bg-[#061711] py-16 text-white sm:py-20 lg:py-24"
      >
        <div className="pointer-events-none absolute -top-24 left-[-8rem] h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:px-8">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] text-[#C9F53F] uppercase">
              <span className="h-px w-8 bg-[#C9F53F]" />
              <span>{demo.quote.eyebrow}</span>
            </p>
            <h2 className="mt-4 font-display text-3xl leading-[1.02] font-black tracking-tight sm:text-4xl lg:text-5xl">
              <span>{demo.quote.titlePrefix}</span>
              <span className="text-[#C9F53F]">{demo.quote.titleAccent}</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-emerald-50/70 sm:text-base">
              {demo.quote.subtitle}
            </p>

            <ol className="mt-8 space-y-5">
              {demo.quote.steps.map((item) => (
                <li key={item.step} className="flex gap-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#C9F53F]/25 bg-[#C9F53F]/10 font-display text-xs font-black text-[#C9F53F]">
                    {item.step}
                  </span>
                  <div className="pt-0.5">
                    <p className="font-display text-sm font-black sm:text-base">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-50/60 sm:text-sm">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-8 rounded-2xl border border-sky-400/20 bg-sky-400/[0.06] p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.18em] text-sky-200 uppercase">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span>{demo.quote.emergencyBox.badge}</span>
                </span>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-200">
                  <Phone className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-base leading-snug font-black">
                {demo.quote.emergencyBox.title}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-emerald-50/65">
                {demo.quote.emergencyBox.descriptionPrefix}
                <span className="font-bold text-white">
                  {demo.quote.emergencyBox.descriptionHighlight}
                </span>
                {demo.quote.emergencyBox.descriptionSuffix}
              </p>
              <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed font-bold text-sky-200">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{demo.quote.emergencyBox.trustNote}</span>
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`tel:${demo.identity.phoneTel}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:border-white/30 hover:bg-white/10"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#C9F53F]" />
                <span>{demo.identity.phoneDisplay}</span>
              </a>
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:border-white/30 hover:bg-white/10"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
                <span>Consulta rápida por WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-[#0B2A20] p-6 shadow-2xl shadow-black/30 sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold tracking-[0.18em] text-[#C9F53F] uppercase">
                  Inscripción e información
                </p>
                <h3 className="mt-1.5 font-display text-2xl leading-tight font-black">
                  {demo.quote.formTitle}
                </h3>
              </div>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C9F53F] text-[#061711]">
                <Send className="h-5 w-5" />
              </span>
            </div>

            <form onSubmit={handleFormSubmit} noValidate className="mt-6 space-y-4 [color-scheme:dark]">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="football-form-name"
                    className="mb-1.5 block text-[11px] font-extrabold tracking-wider text-emerald-50/60 uppercase"
                  >
                    Nombre y apellido *
                  </label>
                  <input
                    id="football-form-name"
                    type="text"
                    autoComplete="name"
                    value={formName}
                    onChange={(event) => {
                      setFormName(event.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Ej: María Fernanda Rivas"
                    className={FOOTBALL_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="football-form-phone"
                    className="mb-1.5 block text-[11px] font-extrabold tracking-wider text-emerald-50/60 uppercase"
                  >
                    WhatsApp / teléfono *
                  </label>
                  <input
                    id="football-form-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={formPhone}
                    onChange={(event) => {
                      setFormPhone(event.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Ej: 0412-1234567"
                    className={FOOTBALL_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="football-form-city"
                    className="mb-1.5 block text-[11px] font-extrabold tracking-wider text-emerald-50/60 uppercase"
                  >
                    {demo.quote.itemFieldLabel}
                  </label>
                  <input
                    id="football-form-city"
                    type="text"
                    autoComplete="address-level2"
                    value={formCity}
                    onChange={(event) => setFormCity(event.target.value)}
                    placeholder={demo.quote.itemFieldPlaceholder}
                    className={FOOTBALL_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="football-form-age"
                    className="mb-1.5 block text-[11px] font-extrabold tracking-wider text-emerald-50/60 uppercase"
                  >
                    Categoría o edad del jugador
                  </label>
                  <select
                    id="football-form-age"
                    value={formAgeGroup}
                    onChange={(event) => setFormAgeGroup(event.target.value)}
                    className={`${FOOTBALL_INPUT_CLASS} [&>option]:bg-[#0B2A20] [&>option]:text-white`}
                  >
                    {profile.ageGroups.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="football-form-service"
                  className="mb-1.5 block text-[11px] font-extrabold tracking-wider text-emerald-50/60 uppercase"
                >
                  {demo.quote.serviceFieldLabel}
                </label>
                <select
                  id="football-form-service"
                  value={formOption}
                  onChange={(event) => setFormOption(event.target.value)}
                  className={`${FOOTBALL_INPUT_CLASS} [&>option]:bg-[#0B2A20] [&>option]:text-white`}
                >
                  {!serviceOptions.some((option) => option.value === formOption) && formOption && (
                    <option value={formOption}>{formOption}</option>
                  )}
                  {serviceOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="football-form-message"
                  className="mb-1.5 block text-[11px] font-extrabold tracking-wider text-emerald-50/60 uppercase"
                >
                  {demo.quote.detailsFieldLabel}
                </label>
                <textarea
                  id="football-form-message"
                  rows={3}
                  value={formMessage}
                  onChange={(event) => setFormMessage(event.target.value)}
                  placeholder={demo.quote.detailsFieldPlaceholder}
                  className={`${FOOTBALL_INPUT_CLASS} resize-y`}
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-xs leading-relaxed font-bold text-rose-100"
                >
                  <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{formError}</span>
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C9F53F] px-6 py-3.5 text-sm font-black text-[#061711] transition hover:bg-[#B7E52D]"
              >
                <Send className="h-4 w-4 shrink-0" />
                <span>{demo.quote.submitLabel}</span>
              </button>

              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-emerald-50/45">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9F53F]" />
                <span>
                  Al enviar se abrirá WhatsApp con tu consulta lista para enviar. No almacenamos
                  tus datos en esta página.
                </span>
              </p>
            </form>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#C9F53F] text-[#061711]">
        <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full border-[28px] border-[#061711]/5" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.2em] uppercase">
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>{demo.location.finalCtaEyebrow}</span>
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[0.98] font-black tracking-tight sm:text-4xl lg:text-5xl">
              {demo.location.finalCtaHeadline}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed font-medium text-[#061711]/70 sm:text-base">
              {demo.location.finalCtaSubtitle}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <a
              href={buildDemoWhatsAppUrl(
                demo.identity.whatsappNumber,
                demo.location.finalCtaWhatsAppMessage
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#061711] px-6 py-4 text-sm font-black text-white shadow-xl shadow-black/15 transition hover:bg-[#0B2A20]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>{demo.location.finalCtaButtonLabel}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </a>
            <a
              href={`tel:${demo.identity.phoneTel}`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#061711]/20 bg-white/25 px-6 py-4 text-sm font-black transition hover:bg-white/45"
            >
              <Phone className="h-4 w-4 shrink-0" />
              <span>{demo.identity.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#040F0B] pt-14 pb-28 text-emerald-50/70 lg:pb-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.25fr_0.65fr_0.8fr_0.8fr]">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <BrandMark
                  monogram={demo.identity.monogram}
                  accent={demo.theme.accent}
                  niche={demo.niche}
                  category={demo.identity.category}
                  className="h-10 w-10 shrink-0"
                />
                <div>
                  <p className="font-display text-base leading-tight font-black text-white">
                    {profile.organizerName}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#C9F53F]">
                    {profile.legalBadge}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-emerald-50/55">
                {profile.organizerRole}. {profile.heroLocationNote}.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={profile.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold transition hover:border-[#C9F53F]/40 hover:text-[#C9F53F]"
                >
                  <InstagramIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>{profile.instagramHandle}</span>
                </a>
                <a
                  href={quickWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold transition hover:border-[#C9F53F]/40 hover:text-[#C9F53F]"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
                  <span>{demo.identity.phoneDisplay}</span>
                </a>
              </div>
            </div>

            <div>
              <p className="font-display text-xs font-black tracking-[0.14em] text-white uppercase">
                Explora
              </p>
              <ul className="mt-4 space-y-2.5 text-xs font-semibold">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className="cursor-pointer transition hover:text-[#C9F53F]"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('inscripcion')}
                    className="cursor-pointer transition hover:text-[#C9F53F]"
                  >
                    Inscripciones
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-display text-xs font-black tracking-[0.14em] text-white uppercase">
                Líneas de trabajo
              </p>
              <ul className="mt-4 space-y-2.5 text-xs font-semibold">
                {[
                  'Semilleros y Liga de Desarrollo',
                  'Fútbol femenino',
                  'Selecciones juveniles',
                  'Arbitraje y capacitación',
                  'Prensa, alianzas y patrocinio',
                ].map((label) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => scrollToSection('programas')}
                      className="cursor-pointer text-left transition hover:text-[#C9F53F]"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-display text-xs font-black tracking-[0.14em] text-white uppercase">
                Contacto
              </p>
              <ul className="mt-4 space-y-2.5 text-xs font-semibold">
                <li>
                  <a
                    href={`tel:${demo.identity.phoneTel}`}
                    className="inline-flex items-center gap-1.5 transition hover:text-[#C9F53F]"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span>{demo.identity.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={quickWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-[#C9F53F]"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Atención por WhatsApp</span>
                  </a>
                </li>
                <li>
                  <a
                    href={demo.identity.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1.5 text-left transition hover:text-[#C9F53F]"
                  >
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{profile.heroLocationNote}</span>
                  </a>
                </li>
                <li className="flex items-start gap-1.5">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{demo.identity.hoursBadge}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-[11px] leading-relaxed text-emerald-50/40 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-4xl">{demo.identity.disclaimer}</p>
            <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
              <span>
                © {currentYear} {profile.organizerName}
              </span>
              <a
                href="/"
                className="inline-flex items-center gap-1 font-bold text-[#C9F53F] hover:underline"
              >
                <ArrowLeft className="h-3 w-3 shrink-0" />
                <span>Volver al catálogo</span>
              </a>
            </div>
          </div>
        </div>
      </footer>

      <a
        href={buildDemoWhatsAppUrl(
          demo.identity.whatsappNumber,
          demo.floating.whatsappMessage
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed right-6 bottom-6 z-40 hidden items-center gap-3 rounded-full border border-white/10 bg-[#0B2A20]/95 py-2 pr-5 pl-2 text-white shadow-2xl shadow-black/30 backdrop-blur transition hover:-translate-y-0.5 hover:border-[#C9F53F]/40 lg:inline-flex"
      >
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
          <WhatsAppIcon className="h-5 w-5" />
        </span>
        <span className="text-left">
          <span className="block text-[10px] font-bold tracking-wide text-[#C9F53F] uppercase">
            {demo.floating.desktopSublabel}
          </span>
          <span className="block font-display text-xs font-black">
            {demo.floating.desktopLabel}
          </span>
        </span>
      </a>

      <div className="pb-safe-nav fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#040F0B]/95 px-3 pt-2.5 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center gap-2">
          <button
            type="button"
            onClick={() => scrollToSection('inscripcion')}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C9F53F] px-4 py-3 font-display text-xs font-black text-[#061711]"
          >
            <span>{demo.nav.ctaLabel}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" />
          </button>
          <a
            href={quickWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-4 py-3 text-xs font-black text-white"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>{demo.floating.mobileWhatsAppLabel}</span>
          </a>
        </div>
      </div>
    </div>
  );
}



