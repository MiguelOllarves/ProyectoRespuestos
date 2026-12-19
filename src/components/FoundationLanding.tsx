import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Globe,
  HandHeart,
  Heart,
  MapPin,
  Menu,
  Phone,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  FOUNDATION_CAUSE_CATEGORIES,
  getFoundationProfile,
  type FoundationCampaign,
  type FoundationCauseCategory,
} from '../data/foundationProfile';
import { useBcvRate } from '../hooks/useBcvRate';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { formatBs } from '../utils/bcvRate';
import { BrandMark, InstagramIcon, WhatsAppIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

interface FoundationLandingProps {
  demo: DemoConfig;
  isPreview?: boolean;
  reviewCountLabel?: string;
}

const CHANNEL_ACCENT_MAP = {
  emerald:
    'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  blue: 'border-blue-200 bg-blue-50/70 text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300',
  amber:
    'border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  sky: 'border-sky-200 bg-sky-50/70 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
  violet:
    'border-violet-200 bg-violet-50/70 text-violet-800 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300',
  slate:
    'border-slate-200 bg-slate-100/80 text-slate-800 dark:border-white/15 dark:bg-white/5 dark:text-slate-200',
} as const;

export function FoundationLanding({ demo, isPreview = false }: FoundationLandingProps) {
  const { rate: bcvRate } = useBcvRate();
  const profile = useMemo(() => getFoundationProfile(demo, isPreview), [demo, isPreview]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [activeCampaignId, setActiveCampaignId] = useState<string>(profile.campaigns[0]?.id ?? '');
  const [selectedCategory, setSelectedCategory] = useState<FoundationCauseCategory>('Todas');
  const [selectedAmountUsd, setSelectedAmountUsd] = useState<number>(25);
  const [customAmountInput, setCustomAmountInput] = useState<string>('');
  const [donorTab, setDonorTab] = useState<'recientes' | 'destacadas'>('recientes');
  const [showShareStrip, setShowShareStrip] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedChannelLabel, setSelectedChannelLabel] = useState<string>(
    profile.donationChannels[0]?.label ?? 'Pago Móvil'
  );

  // Participation / Sponsor / Volunteer Form
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formOption, setFormOption] = useState(
    demo.quote.defaultServiceOption || 'Apadrinamiento mensual'
  );
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    document.title = demo.seo.title;
  }, [demo.seo.title]);

  const activeCampaign: FoundationCampaign =
    profile.campaigns.find((c) => c.id === activeCampaignId) ?? profile.campaigns[0];

  const progressPct = activeCampaign
    ? Math.min(100, Math.round((activeCampaign.raisedUsd / Math.max(1, activeCampaign.goalUsd)) * 100))
    : 0;

  const effectiveAmountUsd =
    customAmountInput.trim() && Number(customAmountInput) > 0
      ? Number(customAmountInput)
      : selectedAmountUsd;

  const matchingTier =
    profile.impactTiers.find((t) => effectiveAmountUsd >= t.amountUsd && t.amountUsd === selectedAmountUsd) ??
    [...profile.impactTiers].reverse().find((t) => effectiveAmountUsd >= t.amountUsd) ??
    profile.impactTiers[0];

  const filteredCampaigns =
    selectedCategory === 'Todas'
      ? profile.campaigns
      : profile.campaigns.filter((c) => c.category === selectedCategory);

  const visibleDonors =
    donorTab === 'destacadas'
      ? profile.donors.filter((d) => d.featured)
      : profile.donors;

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://demos-para-ti.vercel.app';
  const shareUrl = isPreview
    ? `${origin}${typeof window !== 'undefined' ? window.location.pathname : '/demo/gotas-de-esperanza'}`
    : `${origin}/demo/${demo.slug}`;

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2200);
    } catch {
      setCopiedKey(null);
    }
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCampaignAndDonate = (camp: FoundationCampaign) => {
    setActiveCampaignId(camp.id);
    scrollToSection('donar');
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (formName.trim().length < 2 || formPhone.trim().length < 7) {
      setFormError(demo.quote.validationError);
      return;
    }
    setFormError('');
    const msg = [
      `Hola ${demo.identity.brandName} 💚 Quiero sumarme a su labor solidaria:`,
      `• Nombre: ${formName.trim()}`,
      `• Teléfono: ${formPhone.trim()}`,
      formCity.trim() ? `• Ciudad / País: ${formCity.trim()}` : '',
      `• Participación: ${formOption}`,
      formMessage.trim() ? `• Mensaje: ${formMessage.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    window.open(buildDemoWhatsAppUrl(demo.identity.whatsappNumber, msg), '_blank', 'noopener,noreferrer');
  };

  const donationReportMessage = [
    `Hola ${demo.identity.brandName} 💚 Acabo de realizar (o deseo coordinar) una donación:`,
    `• Causa: ${activeCampaign?.title ?? 'Fondo General'}`,
    `• Monto: $${effectiveAmountUsd.toFixed(2)} USD (≈ ${formatBs(effectiveAmountUsd, bcvRate)} BCV)`,
    `• Canal: ${selectedChannelLabel}`,
    `Adjunto capture / quedo atento para confirmar. 🙏`,
  ].join('\n');

  const circleRadius = 26;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const circleDashOffset = circleCircumference * (1 - progressPct / 100);
  const currentSlide = profile.galleryImages[galleryIndex % profile.galleryImages.length];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-white text-slate-900 transition-colors duration-200 selection:bg-[#02A95C] selection:text-white dark:bg-[#0B110E] dark:text-white">
      {/* Top Verification Trust Bar */}
      <div className="border-b border-emerald-900/10 bg-[#0A3622] px-4 py-2 text-[11px] font-semibold text-emerald-50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[#C9F27B]">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
              <span>{profile.foundedLabel} · RIF {profile.rif}</span>
            </span>
            <span className="hidden items-center gap-1 text-emerald-100/90 sm:inline-flex">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>{demo.identity.address}</span>
            </span>
          </div>
          <a
            href={buildDemoWhatsAppUrl(demo.identity.whatsappNumber, demo.nav.quickWhatsAppMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-white hover:text-[#C9F27B]"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{demo.identity.phoneDisplay}</span>
          </a>
        </div>
      </div>

      {/* Sticky Editorial Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0B110E]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex min-w-0 items-center gap-2.5">
            <BrandMark
              monogram={demo.identity.monogram}
              accent="#02A95C"
              niche={demo.niche}
              category={demo.identity.category}
              className="h-10 w-10 shrink-0"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-black tracking-tight text-slate-900 sm:text-base dark:text-white">
                {demo.identity.shortName}
                {demo.identity.shortNameAccentSuffix && (
                  <span className="text-[#02A95C]">{demo.identity.shortNameAccentSuffix}</span>
                )}
              </p>
              <p className="hidden truncate text-[11px] font-medium text-slate-500 sm:block dark:text-emerald-200/70">
                RIF {profile.rif} · Ayuda Humanitaria
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-bold text-slate-600 lg:flex dark:text-slate-300">
            <button
              type="button"
              onClick={() => scrollToSection('causas')}
              className="cursor-pointer transition-colors hover:text-[#02A95C]"
            >
              Causas
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('donar')}
              className="cursor-pointer transition-colors hover:text-[#02A95C]"
            >
              Cómo Donar
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('impacto')}
              className="cursor-pointer transition-colors hover:text-[#02A95C]"
            >
              Transparencia
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('apadrinar')}
              className="cursor-pointer transition-colors hover:text-[#02A95C]"
            >
              Apadrinar
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => scrollToSection('donar')}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-[#02A95C] px-5 py-2.5 text-xs font-black text-white shadow-sm transition-colors hover:bg-[#018E4D] sm:inline-flex"
            >
              <Heart className="h-3.5 w-3.5 fill-white" />
              <span>Donar ahora</span>
            </button>
            <button
              type="button"
              aria-label="Abrir menú"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden dark:border-white/15 dark:text-white"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#0B110E]">
            <div className="flex flex-col gap-2 text-sm font-bold">
              <button
                type="button"
                onClick={() => scrollToSection('causas')}
                className="rounded-xl px-3 py-2 text-left hover:bg-emerald-50 dark:hover:bg-white/5"
              >
                Causas activas
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('donar')}
                className="rounded-xl px-3 py-2 text-left hover:bg-emerald-50 dark:hover:bg-white/5"
              >
                Cómo donar
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('impacto')}
                className="rounded-xl px-3 py-2 text-left hover:bg-emerald-50 dark:hover:bg-white/5"
              >
                Impacto y transparencia
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('apadrinar')}
                className="rounded-xl px-3 py-2 text-left hover:bg-emerald-50 dark:hover:bg-white/5"
              >
                Apadrinar / Voluntariado
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ================= HERO: GOFUNDME 2-COLUMN CAMPAIGN LAYOUT ================= */}
      <section id="inicio" className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 sm:pt-10 lg:px-8">
        {/* Campaign Headline */}
        <div className="max-w-4xl">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-extrabold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#02A95C]" />
            <span>{activeCampaign.urgentTag}</span>
            <span className="text-emerald-400">•</span>
            <span>{activeCampaign.category}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl leading-[1.12] font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            {activeCampaign.title}
          </h1>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT COLUMN (7 cols): Photo Gallery + Organizer Strip + Story */}
          <div className="min-w-0 space-y-6 lg:col-span-7 xl:col-span-8">
            {/* Editorial Photo Carousel */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-100 shadow-lg shadow-slate-900/5 dark:border-white/10 dark:bg-[#131C17]">
              <div className="aspect-video w-full overflow-hidden">
                <img
                  src={currentSlide.src}
                  alt={currentSlide.alt}
                  className="h-full w-full object-cover transition-all duration-500"
                />
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/35 to-transparent p-4 pt-12 sm:p-6">
                <p className="max-w-xl text-xs font-semibold text-white sm:text-sm">
                  {currentSlide.caption}
                </p>
              </div>

              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() =>
                  setGalleryIndex(
                    (i) => (i - 1 + profile.galleryImages.length) % profile.galleryImages.length
                  )
                }
                className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md backdrop-blur-xs transition hover:bg-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Siguiente foto"
                onClick={() =>
                  setGalleryIndex((i) => (i + 1) % profile.galleryImages.length)
                }
                className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md backdrop-blur-xs transition hover:bg-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-xs">
                {profile.galleryImages.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    aria-label={`Ver foto ${idx + 1}`}
                    onClick={() => setGalleryIndex(idx)}
                    className={`h-2 cursor-pointer rounded-full transition-all ${
                      idx === galleryIndex ? 'w-6 bg-[#C9F27B]' : 'w-2 bg-white/60 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Organizer Strip (GoFundMe Signature) */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5 dark:border-white/10">
              <div className="flex items-center gap-3">
                <BrandMark
                  monogram={demo.identity.monogram}
                  accent="#02A95C"
                  niche={demo.niche}
                  category={demo.identity.category}
                  className="h-11 w-11 shrink-0"
                />
                <div>
                  <p className="text-sm font-black text-slate-900 dark:text-white">
                    {profile.organizerName}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {profile.organizerRole} · {profile.followersLabel}
                  </p>
                </div>
              </div>

              <a
                href={profile.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#02A95C] hover:text-[#02A95C] dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                <span>{profile.instagramHandle}</span>
              </a>
            </div>

            {/* Trust Micro-Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E4F8EC] px-3 py-1.5 text-[#0A5A35] dark:bg-emerald-500/15 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Donación protegida</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                <span>{activeCampaign.donationsCount} donaciones</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                <TrendingUp className="h-3.5 w-3.5 text-[#02A95C]" />
                <span>{activeCampaign.donationsToday} donaciones hoy</span>
              </span>
            </div>

            {/* Editorial Campaign Story */}
            <div className="space-y-4 text-base leading-relaxed text-slate-700 dark:text-slate-200">
              <p className="font-medium text-slate-900 dark:text-white">
                {activeCampaign.summary}
              </p>
              <p>{demo.about.paragraphs[0]}</p>
              <p>{demo.about.paragraphs[1]}</p>
              <blockquote className="rounded-2xl border-l-4 border-[#02A95C] bg-emerald-50/60 p-4 text-sm font-bold italic text-[#0A3622] dark:bg-emerald-500/10 dark:text-emerald-200">
                “{profile.heroMotto}”
              </blockquote>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols / sticky GoFundMe Donation Card) */}
          <aside className="lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6 dark:border-white/15 dark:bg-[#131C17]">
              {/* Circular Progress Ring + Totals */}
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 shrink-0">
                  <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                    <circle
                      cx="32"
                      cy="32"
                      r={circleRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      className="text-slate-200 dark:text-white/15"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r={circleRadius}
                      fill="none"
                      stroke="#02A95C"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={circleCircumference}
                      strokeDashoffset={circleDashOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-black text-slate-900 dark:text-white">
                    {progressPct}%
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="font-display text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    Se recaudaron ${activeCampaign.raisedUsd.toLocaleString('es-VE')}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    de ${activeCampaign.goalUsd.toLocaleString('es-VE')} USD ·{' '}
                    {activeCampaign.donationsCount} donaciones
                  </p>
                </div>
              </div>

              {/* Amount Selector ($5 - $100 + Custom) */}
              <div className="mt-5">
                <p className="text-[11px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Elige tu aporte solidario (USD o Bs BCV)
                </p>
                <div className="mt-2 grid grid-cols-5 gap-1.5">
                  {profile.impactTiers.map((tier) => {
                    const active = !customAmountInput && selectedAmountUsd === tier.amountUsd;
                    return (
                      <button
                        key={tier.amountUsd}
                        type="button"
                        onClick={() => {
                          setCustomAmountInput('');
                          setSelectedAmountUsd(tier.amountUsd);
                        }}
                        className={`cursor-pointer rounded-xl border py-2 font-mono text-xs font-black transition-all ${
                          active
                            ? 'border-[#02A95C] bg-[#02A95C] text-white shadow-xs'
                            : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-[#02A95C] dark:border-white/15 dark:bg-white/5 dark:text-white'
                        }`}
                      >
                        {tier.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0B110E]">
                  <span className="font-bold text-slate-500 dark:text-slate-400">Otro monto $</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    aria-label="Otro monto en dólares"
                    value={customAmountInput}
                    onChange={(e) => setCustomAmountInput(e.target.value)}
                    placeholder={String(selectedAmountUsd)}
                    className="w-24 bg-transparent text-right font-mono text-sm font-black text-slate-900 outline-none dark:text-white"
                  />
                </div>

                <div className="mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] dark:border-emerald-500/25 dark:bg-emerald-500/10">
                  <p className="font-extrabold text-[#0A5A35] dark:text-emerald-300">
                    ${effectiveAmountUsd.toFixed(2)} USD ≈ {formatBs(effectiveAmountUsd, bcvRate)} BCV
                  </p>
                  <p className="mt-0.5 text-emerald-900/90 dark:text-emerald-100/85">
                    {matchingTier.impactText}
                  </p>
                </div>
              </div>

              {/* Iconic GoFundMe Lime & Forest Green Buttons */}
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('donar')}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C9F27B] px-5 py-3.5 font-display text-sm font-black text-[#0A3622] shadow-sm transition hover:bg-[#b7eb5c]"
                >
                  <Heart className="h-4 w-4 fill-[#0A3622]" />
                  <span>Donar ahora</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowShareStrip((prev) => !prev)}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0A3622] px-5 py-3.5 font-display text-sm font-black text-white transition hover:bg-[#11422B] dark:bg-white dark:text-[#0A3622] dark:hover:bg-emerald-100"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Compartir campaña</span>
                </button>

                {showShareStrip && (
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <a
                      href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                        `Ayudemos juntos en "${activeCampaign.title}" (${demo.identity.brandName}) 💚 👉 ${shareUrl}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#25D366] px-2 py-2 text-[11px] font-black text-white"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      <span>WA</span>
                    </a>
                    <a
                      href={`https://t.me/share/url?url=${encodeURIComponent(
                        shareUrl
                      )}&text=${encodeURIComponent(activeCampaign.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-500 px-2 py-2 text-[11px] font-black text-white"
                    >
                      <Send className="h-3 w-3" />
                      <span>TG</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void copyValue('share-url', shareUrl)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-2 py-2 text-[11px] font-black text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-white"
                    >
                      {copiedKey === 'share-url' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedKey === 'share-url' ? 'Listo' : 'Link'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Recent / Featured Donors List */}
              <div className="mt-6 border-t border-slate-200 pt-4 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black text-slate-900 dark:text-white">
                    Donaciones solidarias
                  </p>
                  <div className="flex rounded-full bg-slate-100 p-0.5 text-[10px] font-extrabold dark:bg-white/10">
                    <button
                      type="button"
                      onClick={() => setDonorTab('recientes')}
                      className={`cursor-pointer rounded-full px-2.5 py-1 ${
                        donorTab === 'recientes'
                          ? 'bg-white text-slate-900 shadow-2xs dark:bg-[#0B110E] dark:text-white'
                          : 'text-slate-500 dark:text-slate-300'
                      }`}
                    >
                      Recientes
                    </button>
                    <button
                      type="button"
                      onClick={() => setDonorTab('destacadas')}
                      className={`cursor-pointer rounded-full px-2.5 py-1 ${
                        donorTab === 'destacadas'
                          ? 'bg-white text-slate-900 shadow-2xs dark:bg-[#0B110E] dark:text-white'
                          : 'text-slate-500 dark:text-slate-300'
                      }`}
                    >
                      Destacadas
                    </button>
                  </div>
                </div>

                <ul className="mt-3 space-y-2.5">
                  {visibleDonors.slice(0, 5).map((donor) => (
                    <li key={donor.id} className="flex items-start gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <HandHeart className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-black text-slate-900 dark:text-white">
                          {donor.name}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <strong className="font-mono text-slate-800 dark:text-white">
                            ${donor.amountUsd}
                          </strong>{' '}
                          · {donor.timeAgo}
                        </p>
                        {donor.note && (
                          <p className="mt-0.5 text-[11px] italic text-slate-500 dark:text-slate-400">
                            “{donor.note}”
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ================= DEEP FOREST GREEN CAUSES SECTION (GOFUNDME HOMAGE) ================= */}
      <section id="causas" className="bg-[#0A3622] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-3xl leading-tight font-black tracking-tight sm:text-4xl">
              Más formas de contribuir a una buena causa.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/85 sm:text-base">
              Plantilla adaptable a cualquier tipo de fundación u ONG: salud infantil, comedores
              comunitarios, educación, rescate animal y atención a adultos mayores.
            </p>
          </div>

          {/* Interactive Cause Filter Pills */}
          <div className="no-scrollbar mt-7 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
            {FOUNDATION_CAUSE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-extrabold transition-all ${
                    active
                      ? 'border-[#C9F27B] bg-[#C9F27B] text-[#0A3622]'
                      : 'border-white/25 bg-white/5 text-white hover:bg-white/15'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Campaigns Grid */}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCampaigns.map((camp) => {
              const pct = Math.min(100, Math.round((camp.raisedUsd / Math.max(1, camp.goalUsd)) * 100));
              const isSelected = camp.id === activeCampaign.id;

              return (
                <article
                  key={camp.id}
                  className={`group flex flex-col justify-between overflow-hidden rounded-3xl border bg-[#0E4229] transition-all hover:-translate-y-1 ${
                    isSelected ? 'border-[#C9F27B]' : 'border-white/15 hover:border-white/35'
                  }`}
                >
                  <div>
                    <div className="relative aspect-video overflow-hidden bg-black/20">
                      <img
                        src={camp.image}
                        alt={camp.imageAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-[11px] font-extrabold text-white backdrop-blur-xs">
                        {camp.donationsCount} donaciones
                      </span>
                      <span className="absolute top-3 right-3 rounded-full bg-[#C9F27B] px-2.5 py-0.5 text-[10px] font-black text-[#0A3622]">
                        {camp.category}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3 className="font-display text-base leading-snug font-black text-white">
                        {camp.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-emerald-200/80">
                        {camp.organizerLabel}
                      </p>

                      {/* Progress Bar */}
                      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-[#38E58D]"
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>

                      <div className="mt-2.5 flex items-baseline justify-between gap-2">
                        <p className="font-mono text-sm font-black text-white">
                          ${camp.raisedUsd.toLocaleString('es-VE')}{' '}
                          <span className="text-[11px] font-medium text-emerald-200/80">
                            de ${camp.goalUsd.toLocaleString('es-VE')}
                          </span>
                        </p>
                        <span className="font-mono text-xs font-black text-[#C9F27B]">{pct}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => handleSelectCampaignAndDonate(camp)}
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-black text-[#0A3622] transition hover:bg-[#C9F27B]"
                    >
                      <span>Aportar a esta causa</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= MULTI-CHANNEL DONATION HUB ================= */}
      <section id="donar" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-[#02A95C] uppercase">
              <Globe className="h-4 w-4" />
              <span>Canales Oficiales · Venezuela e Internacional</span>
            </span>
            <h2 className="mt-2 font-display text-3xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Dona desde cualquier lugar del mundo
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Causa seleccionada: <strong className="text-slate-900 dark:text-white">{activeCampaign.title}</strong> ·
              Monto sugerido:{' '}
              <strong className="font-mono text-[#02A95C]">
                ${effectiveAmountUsd.toFixed(2)} USD ({formatBs(effectiveAmountUsd, bcvRate)} BCV)
              </strong>
            </p>
          </div>

          <a
            href={buildDemoWhatsAppUrl(demo.identity.whatsappNumber, donationReportMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-display text-xs font-black text-white shadow-lg shadow-[#25D366]/25 transition hover:-translate-y-0.5 hover:bg-[#1ebe5b] sm:text-sm"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>Reportar donación por WhatsApp</span>
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {profile.donationChannels.map((channel) => {
            const isCopied = copiedKey === channel.id;
            const isSelectedChannel = selectedChannelLabel === channel.label;
            return (
              <div
                key={channel.id}
                onClick={() => setSelectedChannelLabel(channel.label)}
                className={`flex flex-col justify-between rounded-3xl border p-5 transition-all ${
                  isSelectedChannel
                    ? 'border-[#02A95C] bg-white shadow-md dark:border-[#02A95C] dark:bg-[#131C17]'
                    : 'border-slate-200 bg-white shadow-xs hover:border-slate-300 dark:border-white/10 dark:bg-[#131C17]'
                }`}
              >
                <div>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase ${
                      CHANNEL_ACCENT_MAP[channel.accent]
                    }`}
                  >
                    {channel.badge}
                  </span>
                  <h3 className="mt-3 font-display text-base font-black text-slate-900 dark:text-white">
                    {channel.label}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {channel.holder}
                  </p>
                  <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs font-bold text-slate-900 break-all dark:border-white/10 dark:bg-[#0B110E] dark:text-emerald-200">
                    {channel.accountValue}
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {channel.extraNote}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void copyValue(channel.id, channel.accountValue)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:border-[#02A95C] dark:border-white/15 dark:bg-white/5 dark:text-white"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#02A95C]" />
                        <span className="text-[#02A95C]">¡Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar datos</span>
                      </>
                    )}
                  </button>

                  {channel.externalUrl && (
                    <a
                      href={channel.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0A3622] px-4 py-2 text-xs font-black text-white hover:bg-[#11422B] dark:bg-[#C9F27B] dark:text-[#0A3622]"
                    >
                      <span>{channel.externalCta ?? 'Abrir'}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= TRANSPARENCIA E IMPACTO ================= */}
      <section
        id="impacto"
        className="border-y border-slate-200 bg-slate-50 py-16 dark:border-white/10 dark:bg-[#0E1612]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-lg dark:border-white/10">
            <div className="aspect-video w-full">
              <img
                src={demo.about.workshopImage}
                alt={demo.about.workshopImageAlt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-[#02A95C] uppercase">
              <Sparkles className="h-4 w-4" />
              <span>{demo.about.eyebrow}</span>
            </span>
            <h2 className="mt-2 font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              {demo.about.titlePrefix}
              <span className="text-[#02A95C]">{demo.about.titleAccent}</span>
              {demo.about.titleSuffix}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {demo.about.paragraphs[0]}
            </p>

            <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {demo.about.bulletPoints.map((pt) => (
                <li
                  key={pt}
                  className="flex items-start gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs font-bold text-slate-800 dark:border-white/10 dark:bg-[#131C17] dark:text-slate-200"
                >
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#02A95C]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {demo.about.stats.map((st) => (
                <div
                  key={st.label}
                  className="rounded-2xl border border-emerald-200 bg-white p-3.5 text-center dark:border-emerald-500/25 dark:bg-[#131C17]"
                >
                  <p className="font-display text-xl font-black text-[#02A95C] sm:text-2xl">
                    {st.value}
                  </p>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {st.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= APADRINAMIENTO / VOLUNTARIADO / POSTULAR CASOS ================= */}
      <section id="apadrinar" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-[#02A95C] uppercase">
              <Users className="h-4 w-4" />
              <span>Suma tus manos</span>
            </span>
            <h2 className="mt-2 font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Apadrina, sé voluntario o postula un caso
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              No solo el dinero transforma vidas: tu tiempo, tu empresa o avisarnos sobre una
              emergencia real también salva historias.
            </p>

            <div className="mt-6 space-y-3">
              {profile.participationPaths.map((path) => (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => setFormOption(path.presetOption)}
                  className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                    formOption === path.presetOption
                      ? 'border-[#02A95C] bg-emerald-50/70 dark:border-[#02A95C] dark:bg-emerald-500/10'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-[#131C17]'
                  }`}
                >
                  <div>
                    <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                      {path.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {path.description}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#02A95C]" />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleFormSubmit}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#131C17]"
            >
              <h3 className="font-display text-lg font-black text-slate-900 dark:text-white">
                {demo.quote.formTitle}
              </h3>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="mb-1 block font-bold text-slate-700 dark:text-slate-200">
                    Nombre completo *
                  </span>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Tu nombre"
                    className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-sm font-medium"
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-bold text-slate-700 dark:text-slate-200">
                    Teléfono / WhatsApp *
                  </span>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="0412-0000000"
                    className="prospector-input w-full rounded-xl px-3.5 py-2.5 font-mono text-sm font-medium"
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-bold text-slate-700 dark:text-slate-200">
                    Ciudad / País
                  </span>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder={demo.quote.itemFieldPlaceholder}
                    className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-sm font-medium"
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-bold text-slate-700 dark:text-slate-200">
                    ¿Cómo deseas apoyar?
                  </span>
                  <select
                    value={formOption}
                    onChange={(e) => setFormOption(e.target.value)}
                    className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-sm font-bold"
                  >
                    {demo.quote.serviceOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs sm:col-span-2">
                  <span className="mb-1 block font-bold text-slate-700 dark:text-slate-200">
                    {demo.quote.detailsFieldLabel}
                  </span>
                  <textarea
                    rows={3}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder={demo.quote.detailsFieldPlaceholder}
                    className="prospector-input w-full rounded-xl p-3.5 text-sm font-medium"
                  />
                </label>
              </div>

              {formError && (
                <p className="mt-3 text-xs font-bold text-rose-600">{formError}</p>
              )}

              <button
                type="submit"
                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#02A95C] px-6 py-3.5 font-display text-sm font-black text-white shadow-lg shadow-[#02A95C]/25 transition hover:bg-[#018E4D]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>{demo.quote.submitLabel}</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ================= TESTIMONIOS ================= */}
      <section className="border-t border-slate-200 bg-slate-50 py-14 dark:border-white/10 dark:bg-[#0E1612]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-2xl font-black text-slate-900 sm:text-3xl dark:text-white">
            {demo.testimonials.title}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {demo.testimonials.reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#131C17]"
              >
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  “{rev.text}”
                </p>
                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">
                  <p className="text-xs font-black text-slate-900 dark:text-white">{rev.author}</p>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {rev.role}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= EDITORIAL GOFUNDME-STYLE FOOTER ================= */}
      <footer className="border-t border-slate-200 bg-white pt-14 pb-24 text-slate-700 lg:pb-12 dark:border-white/10 dark:bg-[#0B110E] dark:text-slate-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5">
                <BrandMark
                  monogram={demo.identity.monogram}
                  accent="#02A95C"
                  niche={demo.niche}
                  category={demo.identity.category}
                  className="h-9 w-9 shrink-0"
                />
                <span className="font-display text-sm font-black text-slate-900 dark:text-white">
                  {demo.identity.brandName}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                RIF {profile.rif} · {demo.identity.address}
              </p>
            </div>

            <div>
              <p className="font-display text-xs font-black text-slate-900 uppercase dark:text-white">
                Donar
              </p>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('causas')}
                    className="cursor-pointer hover:text-[#02A95C]"
                  >
                    Salud y Emergencias
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('causas')}
                    className="cursor-pointer hover:text-[#02A95C]"
                  >
                    Alimentación
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('causas')}
                    className="cursor-pointer hover:text-[#02A95C]"
                  >
                    Educación y Útiles
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('causas')}
                    className="cursor-pointer hover:text-[#02A95C]"
                  >
                    Rescate Animal
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-display text-xs font-black text-slate-900 uppercase dark:text-white">
                Participar
              </p>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('donar')}
                    className="cursor-pointer hover:text-[#02A95C]"
                  >
                    Cómo hacer un aporte
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('apadrinar')}
                    className="cursor-pointer hover:text-[#02A95C]"
                  >
                    Apadrinamiento mensual
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('apadrinar')}
                    className="cursor-pointer hover:text-[#02A95C]"
                  >
                    Voluntariado
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('apadrinar')}
                    className="cursor-pointer hover:text-[#02A95C]"
                  >
                    Postular un caso
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-display text-xs font-black text-slate-900 uppercase dark:text-white">
                Contacto Oficial
              </p>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <a
                    href={`tel:${demo.identity.phoneTel}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#02A95C]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{demo.identity.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={profile.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#02A95C]"
                  >
                    <InstagramIcon className="h-3.5 w-3.5" />
                    <span>{profile.instagramHandle}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={demo.identity.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#02A95C]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Ver ubicación</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-[11px] text-slate-500 sm:flex-row dark:border-white/10 dark:text-slate-400">
            <p>{demo.identity.disclaimer}</p>
            <a
              href="/"
              className="inline-flex shrink-0 items-center gap-1 font-bold text-[#02A95C] hover:underline"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Ver más demos</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Donation Bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-md lg:hidden dark:border-white/10 dark:bg-[#0B110E]/95">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollToSection('donar')}
            className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#C9F27B] px-4 py-3 font-display text-xs font-black text-[#0A3622]"
          >
            <Heart className="h-4 w-4 fill-[#0A3622]" />
            <span>Donar ahora (${effectiveAmountUsd})</span>
          </button>
          <a
            href={buildDemoWhatsAppUrl(demo.identity.whatsappNumber, donationReportMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-4 py-3 text-xs font-black text-white"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
