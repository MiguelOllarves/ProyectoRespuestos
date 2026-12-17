import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Cake,
  Check,
  Clock,
  Heart,
  Landmark,
  MapPin,
  Menu,
  Minus,
  Navigation,
  Phone,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import {
  AGRIDULCE_BRAND,
  PASTRY_CAKE_SIZES,
  PASTRY_CATALOG_ITEMS,
  PASTRY_FILLINGS,
  PASTRY_SPONGES,
  isAgridulceDemo,
  type PastryCategory,
} from '../data/pastryProfile';
import { useBcvRate } from '../hooks/useBcvRate';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { formatBcvRate, formatBs, formatUsd } from '../utils/bcvRate';
import { BrandMark, GoogleGIcon, InstagramIcon, WhatsAppIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

const CURRENT_YEAR = new Date().getFullYear();

const CATEGORY_TABS: Array<{ id: 'all' | PastryCategory; label: string }> = [
  { id: 'all', label: 'Todo Dulce' },
  { id: 'tortas', label: '🎂 Tortas' },
  { id: 'vasos', label: '🍓 Vasos & Postres' },
  { id: 'mousse', label: '💛 Mousse' },
  { id: 'especiales', label: '🥐 Especiales' },
];

interface PastryBoutiqueLandingProps {
  demo: DemoConfig;
  isPreview?: boolean;
  reviewCountLabel?: string;
}

export function PastryBoutiqueLanding({
  demo,
  isPreview = false,
  reviewCountLabel,
}: PastryBoutiqueLandingProps) {
  const isAgridulce = isAgridulceDemo(demo);
  const { rate: bcvRate, live: bcvLive } = useBcvRate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | PastryCategory>('all');
  const [cart, setCart] = useState<Record<string, number>>({
    'torta-corazones': 1,
  });

  // Custom Cake Designer State
  const [cakeSizeId, setCakeSizeId] = useState<string>('clasica');
  const [sponge, setSponge] = useState<string>(PASTRY_SPONGES[0]);
  const [filling, setFilling] = useState<string>(PASTRY_FILLINGS[0]);
  const [themeColors, setThemeColors] = useState<string>('Rosado pastel, blanco y corazones');
  const [eventDate, setEventDate] = useState<string>('');
  const [dedication, setDedication] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>('delivery');
  const [copiedNotice, setCopiedNotice] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const visibleItems = useMemo(
    () =>
      categoryFilter === 'all'
        ? PASTRY_CATALOG_ITEMS
        : PASTRY_CATALOG_ITEMS.filter((it) => it.category === categoryFilter),
    [categoryFilter]
  );

  const selectedCakeSize = useMemo(
    () => PASTRY_CAKE_SIZES.find((s) => s.id === cakeSizeId) ?? PASTRY_CAKE_SIZES[1],
    [cakeSizeId]
  );

  const cartItems = useMemo(
    () =>
      PASTRY_CATALOG_ITEMS.filter((it) => (cart[it.id] ?? 0) > 0).map((it) => ({
        ...it,
        qty: cart[it.id] ?? 0,
        lineUsd: Math.round(it.priceUsd * (cart[it.id] ?? 0) * 100) / 100,
      })),
    [cart]
  );

  const totalCatalogItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.qty, 0),
    [cartItems]
  );

  const totalCatalogUsd = useMemo(
    () => Math.round(cartItems.reduce((sum, item) => sum + item.lineUsd, 0) * 100) / 100,
    [cartItems]
  );

  const phoneDigits = demo.identity.whatsappNumber.replace(/\D/g, '');
  const hasPlaceholderPhone =
    !phoneDigits || phoneDigits === '584120000000' || phoneDigits.length < 10;
  const useAgridulceWaLink = isAgridulce && hasPlaceholderPhone;

  const resolveWaUrl = (message: string) =>
    useAgridulceWaLink
      ? AGRIDULCE_BRAND.whatsappMessageUrl
      : buildDemoWhatsAppUrl(demo.identity.whatsappNumber, message);

  const quickWhatsAppUrl = resolveWaUrl(demo.nav.quickWhatsAppMessage);

  const updateItemQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (next === 0) {
        const clone = { ...prev };
        delete clone[id];
        return clone;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleSubmitCustomOrder = (e: FormEvent) => {
    e.preventDefault();
    const orderTotalUsd =
      totalCatalogUsd > 0 ? totalCatalogUsd : selectedCakeSize.priceUsd;

    const lines = [
      `Hola *${demo.identity.brandName}* 💖✨ Quiero encargar este pedido dulce:`,
      '',
      `*Torta Personalizada:* ${selectedCakeSize.label} (${selectedCakeSize.portions}) — ${formatUsd(
        selectedCakeSize.priceUsd
      )} (${formatBs(selectedCakeSize.priceUsd, bcvRate)})`,
      `*Bizcocho:* ${sponge}`,
      `*Relleno:* ${filling}`,
      themeColors.trim() ? `*Diseño / Colores:* ${themeColors.trim()}` : '',
      dedication.trim() ? `*Dedicatoria:* "${dedication.trim()}"` : '',
      eventDate.trim() ? `*Fecha deseada:* ${eventDate.trim()}` : '',
      ...(cartItems.length > 0
        ? [
            '',
            '*Extras del catálogo:*',
            ...cartItems.map(
              (c) => `• ${c.qty}x ${c.name} — ${formatUsd(c.lineUsd)} (${formatBs(c.lineUsd, bcvRate)})`
            ),
          ]
        : []),
      '',
      `*Total Estimado:* ${formatUsd(orderTotalUsd)} · *${formatBs(orderTotalUsd, bcvRate)}* (BCV ${formatBcvRate(
        bcvRate
      )})`,
      `*Modalidad:* ${deliveryMode === 'delivery' ? 'Delivery' : `Retiro en ${demo.identity.shortAddress}`}`,
      customerName.trim() ? `*A nombre de:* ${customerName.trim()}` : '',
    ].filter(Boolean);

    const text = lines.join('\n');
    if (useAgridulceWaLink && typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(text).catch(() => undefined);
    }

    window.open(resolveWaUrl(text), '_blank', 'noopener,noreferrer');
    setCopiedNotice(true);
  };

  const reviewsCountText = reviewCountLabel ?? `${demo.testimonials.reviews.length}+`;

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FFF9FB] text-slate-900 selection:bg-[#EC4899] selection:text-white dark:bg-[#160B11] dark:text-slate-100">
      {/* Soft Pastel Top Bar + Pink-White Navbar */}
      <header className="sticky top-0 z-40">
        <div className="border-b border-pink-200/80 bg-[#FDF2F8] px-4 py-1.5 text-[11px] text-[#831843] sm:px-6 lg:px-8 dark:border-pink-950/60 dark:bg-[#230E1A] dark:text-pink-200">
          <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex items-center gap-1 truncate font-bold">
                <MapPin className="h-3 w-3 shrink-0 text-[#EC4899]" />
                <span className="truncate">{demo.identity.shortAddress}</span>
              </span>
              <span className="hidden items-center gap-1 font-semibold sm:inline-flex">
                <Clock className="h-3 w-3 text-[#EC4899]" />
                <span>{demo.identity.hoursBadge}</span>
              </span>
            </div>

            {useAgridulceWaLink ? (
              <a
                href={AGRIDULCE_BRAND.whatsappMessageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 font-extrabold text-[#BE185D] hover:text-[#9D174D] dark:text-pink-300"
              >
                <InstagramIcon className="h-3 w-3" />
                <span>{AGRIDULCE_BRAND.instagramHandle} · WhatsApp Directo 💖</span>
              </a>
            ) : (
              <a
                href={`tel:${demo.identity.phoneTel}`}
                className="inline-flex shrink-0 items-center gap-1 font-extrabold text-[#BE185D] dark:text-pink-200"
              >
                <Phone className="h-3 w-3" />
                <span>{demo.identity.phoneDisplay}</span>
              </a>
            )}
          </div>
        </div>

        <nav
          aria-label="Navegación pastelería"
          className={`transition-all duration-300 ${
            scrolled
              ? 'border-b border-pink-200 bg-white/95 shadow-lg shadow-pink-900/5 backdrop-blur-md dark:border-white/10 dark:bg-[#1A0D14]/95'
              : 'border-b border-pink-100 bg-white/92 backdrop-blur-md dark:border-white/10 dark:bg-[#160B11]/92'
          }`}
        >
          <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <a href="#inicio" className="group flex min-w-0 shrink items-center gap-2.5 sm:gap-3">
              {isAgridulce ? (
                <img
                  src={AGRIDULCE_BRAND.logoImage}
                  alt="Logo Agridulce Sabores"
                  className="h-11 w-11 shrink-0 rounded-full border-2 border-[#EC4899] bg-white object-cover shadow-md shadow-pink-500/20 transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <BrandMark
                  monogram={demo.identity.monogram}
                  accent="#EC4899"
                  niche={demo.niche}
                  category={demo.identity.category}
                  className="h-11 w-11 shrink-0 transition-transform duration-300 group-hover:scale-105"
                />
              )}

              <div className="min-w-0 leading-tight">
                <span className="block truncate font-display text-sm font-black tracking-tight text-slate-900 sm:text-base dark:text-white">
                  {demo.identity.shortName}
                  {demo.identity.shortNameAccentSuffix && (
                    <span className="text-[#EC4899]">{demo.identity.shortNameAccentSuffix}</span>
                  )}
                </span>
                <span className="block truncate text-[10px] font-bold tracking-wider text-pink-700 uppercase sm:text-[11px] dark:text-pink-300">
                  {demo.identity.category}
                </span>
              </div>
            </a>

            <div className="hidden items-center gap-5 lg:flex">
              <a
                href="#catalogo"
                className="whitespace-nowrap text-sm font-bold text-slate-700 transition-colors hover:text-[#EC4899] dark:text-slate-200"
              >
                Tortas y Postres
              </a>
              <a
                href="#armar-torta"
                className="whitespace-nowrap text-sm font-bold text-slate-700 transition-colors hover:text-[#EC4899] dark:text-slate-200"
              >
                Diseña tu Torta
              </a>
              <a
                href="#nosotros"
                className="whitespace-nowrap text-sm font-bold text-slate-700 transition-colors hover:text-[#EC4899] dark:text-slate-200"
              >
                {isAgridulce ? 'Nuestra Chef' : 'Sobre Nosotros'}
              </a>
              <a
                href="#opiniones"
                className="whitespace-nowrap text-sm font-bold text-slate-700 transition-colors hover:text-[#EC4899] dark:text-slate-200"
              >
                Opiniones
              </a>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle compact />

              <a
                href="#armar-torta"
                className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#EC4899] to-[#DB2777] px-3.5 py-2 text-xs font-black text-white shadow-md shadow-pink-500/25 transition-all hover:brightness-105 sm:px-4"
              >
                <Heart className="h-3.5 w-3.5 fill-white" />
                <span className="hidden sm:inline">Tu Pedido ({totalCatalogItems}) ·</span>
                <span className="font-mono">{formatUsd(totalCatalogUsd)}</span>
              </a>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Abrir menú móvil"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-pink-200 bg-white text-pink-700 lg:hidden dark:border-white/15 dark:bg-white/5 dark:text-pink-200"
              >
                {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="space-y-1 border-t border-pink-100 bg-white px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#1A0D14]">
              {[
                { href: '#catalogo', label: '🎂 Catálogo de Tortas & Postres' },
                { href: '#armar-torta', label: `💖 Diseña tu Torta (${formatUsd(totalCatalogUsd)})` },
                { href: '#nosotros', label: '👩‍🍳 Nuestra Chef Pastelera' },
                { href: '#opiniones', label: '⭐ Opiniones Dulces' },
                { href: '#ubicacion', label: '📍 Ubicación y Encargos' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-bold text-slate-800 hover:bg-pink-50 dark:text-slate-100 dark:hover:bg-white/5"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </nav>
      </header>

      <main>
        {/* 1. DREAMY PINK & WHITE HERO WITH HEARTS */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-linear-to-b from-[#FFF0F6] via-[#FFF9FB] to-white pt-8 pb-12 sm:pt-12 sm:pb-16 dark:from-[#26111D] dark:via-[#160B11] dark:to-[#160B11]"
        >
          {/* Decorative Soft Hearts & Rosado Blobs */}
          <div className="pointer-events-none absolute -top-16 -right-12 h-80 w-80 rounded-full bg-pink-300/25 blur-3xl dark:bg-pink-500/15" />
          <div className="pointer-events-none absolute bottom-0 -left-16 h-72 w-72 rounded-full bg-rose-200/35 blur-3xl dark:bg-rose-500/10" />

          <div className="relative mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Sweet Copy */}
              <div className="min-w-0 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-300 bg-white px-3 py-1 text-xs font-extrabold text-[#BE185D] shadow-xs dark:border-pink-400/30 dark:bg-pink-950/60 dark:text-pink-200">
                    <Heart className="h-3.5 w-3.5 fill-[#EC4899] text-[#EC4899]" />
                    <span>
                      {demo.identity.googleRating}★ Dulzura Artesanal
                    </span>
                  </span>

                  {isAgridulce && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-pink-50 px-3 py-1 text-xs font-extrabold text-[#9D174D] dark:border-pink-400/30 dark:bg-pink-500/15 dark:text-pink-200">
                      <span>👩‍🍳 {AGRIDULCE_BRAND.chefTitle}</span>
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Landmark className="h-3.5 w-3.5" />
                    <span>
                      BCV Hoy: {formatBcvRate(bcvRate)} {bcvLive ? '(En vivo)' : ''}
                    </span>
                  </span>
                </div>

                <h1 className="mt-5 font-editorial text-3xl leading-[1.08] font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.45rem] dark:text-white">
                  {demo.hero.headlinePrefix}{' '}
                  <span className="bg-linear-to-r from-[#EC4899] via-[#DB2777] to-[#BE185D] bg-clip-text text-transparent italic">
                    {demo.hero.headlineAccent}.
                  </span>
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-pink-100/80">
                  En{' '}
                  <strong className="text-[#BE185D] dark:text-pink-300">
                    {demo.identity.brandName}
                  </strong>{' '}
                  creamos tortas rosadas, temáticas, postres en vaso desde{' '}
                  <strong>$3.50 ({formatBs(3.5, bcvRate)})</strong> y mousse de parchita hechos con
                  amor en <strong>{demo.identity.shortAddress}</strong>.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="#catalogo"
                    className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#EC4899] to-[#DB2777] px-6 py-3.5 font-display text-sm font-black text-white shadow-lg shadow-pink-500/25 transition-transform hover:-translate-y-0.5 sm:text-base"
                  >
                    <Cake className="h-4 w-4" />
                    <span>Ver Catálogo de Tortas</span>
                  </a>

                  <a
                    href="#armar-torta"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-pink-300 bg-white px-5 py-3 font-display text-sm font-extrabold text-[#BE185D] shadow-xs transition-colors hover:bg-pink-50 sm:text-base dark:border-pink-400/40 dark:bg-white/5 dark:text-pink-200"
                  >
                    <Heart className="h-4 w-4 fill-[#EC4899] text-[#EC4899]" />
                    <span>Diseñar mi Torta</span>
                  </a>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-bold text-[#831843] dark:text-pink-200">
                  {[
                    '💖 Diseños Rosados, Blancos & Temáticos',
                    '🍓 Vasos Fríos desde $3.50',
                    '🏛️ Pago Móvil a Tasa BCV',
                  ].map((pill) => (
                    <span
                      key={pill}
                      className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white px-3 py-1 shadow-2xs dark:border-pink-500/25 dark:bg-white/5"
                    >
                      <span>{pill}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Showcase Cake Card + Floating Hearts Badge */}
              <div className="min-w-0 lg:col-span-5">
                <div className="relative rounded-4xl border-2 border-pink-200 bg-white p-3 shadow-2xl shadow-pink-500/15 dark:border-pink-500/30 dark:bg-[#211019]">
                  <div className="relative aspect-4/3 overflow-hidden rounded-3xl">
                    <img
                      src={demo.hero.heroImage || '/images/agridulce/torta-corazones.jpg'}
                      alt={demo.hero.heroImageAlt}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-pink-950/75 via-transparent to-transparent" />

                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-black text-[#BE185D] shadow-sm">
                      <Heart className="h-3.5 w-3.5 fill-[#EC4899] text-[#EC4899]" />
                      <span>{isAgridulce ? AGRIDULCE_BRAND.instagramHandle : 'Hecho con Amor'}</span>
                    </div>

                    <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-end justify-between gap-2 rounded-2xl border border-white/30 bg-white/92 p-3 text-slate-900 shadow-lg backdrop-blur-md">
                      <div className="min-w-0">
                        <p className="text-[10px] font-black tracking-wider text-[#DB2777] uppercase">
                          💖 Antojo del Día
                        </p>
                        <p className="truncate font-display text-sm font-black">
                          Vasos Fresas con Crema · Torta Corazones
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-base leading-none font-black text-[#BE185D]">
                          Desde $3.50
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] font-bold text-emerald-700">
                          {formatBs(3.5, bcvRate)} BCV
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CATÁLOGO FOTOGRÁFICO DE TORTAS Y POSTRES ($ + BS BCV) */}
        <section id="catalogo" className="py-12 sm:py-16">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-xs font-extrabold tracking-wider text-[#BE185D] uppercase dark:bg-pink-500/20 dark:text-pink-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Vitrina Dulce · Tasa BCV {formatBcvRate(bcvRate)}</span>
                </span>
                <h2 className="mt-2 font-editorial text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                  Tortas, Mousse y Postres{' '}
                  <span className="text-[#EC4899] italic">en $ USD y Bolívares BCV</span>
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-pink-100/75">
                  Escoge tu torta favorita o agrega vasos de fresas con crema para tu mesa de dulces.
                </p>
              </div>

              <a
                href="#armar-torta"
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-pink-200 bg-pink-50 px-4 py-2 text-xs font-black text-[#BE185D] sm:self-auto dark:border-pink-400/30 dark:bg-pink-500/15 dark:text-pink-200"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  En carrito: {totalCatalogItems} · {formatUsd(totalCatalogUsd)} (
                  {formatBs(totalCatalogUsd, bcvRate)})
                </span>
              </a>
            </div>

            {/* Category Filter Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
              {CATEGORY_TABS.map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-black transition-all ${
                      active
                        ? 'bg-linear-to-r from-[#EC4899] to-[#DB2777] text-white shadow-md shadow-pink-500/25'
                        : 'border border-pink-200 bg-white text-slate-700 hover:border-[#EC4899] hover:text-[#BE185D] dark:border-white/15 dark:bg-[#211019] dark:text-pink-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Cards Grid */}
            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visibleItems.map((item) => {
                const qty = cart[item.id] ?? 0;
                return (
                  <article
                    key={item.id}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-pink-200/80 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-pink-500/10 dark:border-white/10 dark:bg-[#211019]"
                  >
                    <div className="relative aspect-4/3 overflow-hidden bg-pink-50">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-black text-[#BE185D] shadow-xs backdrop-blur-sm">
                        {item.badge}
                      </span>
                      <span className="absolute right-3 bottom-3 rounded-full bg-[#EC4899] px-3 py-1 font-mono text-xs font-black text-white shadow-lg">
                        {formatUsd(item.priceUsd)}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="text-[11px] font-extrabold tracking-wider text-[#DB2777] uppercase dark:text-pink-300">
                          💖 {item.serves}
                        </p>
                        <h3 className="mt-1 font-display text-base leading-snug font-black text-slate-900 dark:text-white">
                          {item.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-pink-100/75">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-pink-100 pt-3 dark:border-white/10">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-lg font-black text-[#BE185D] dark:text-pink-300">
                            {formatUsd(item.priceUsd)}
                          </span>
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                            {formatBs(item.priceUsd, bcvRate)}
                          </span>
                        </div>

                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => updateItemQty(item.id, 1)}
                            className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-pink-50 px-3 py-2.5 text-xs font-black text-[#BE185D] transition-colors hover:bg-[#EC4899] hover:text-white dark:bg-pink-500/20 dark:text-pink-200 dark:hover:bg-[#EC4899]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Agregar a mi pedido</span>
                          </button>
                        ) : (
                          <div className="mt-3 flex items-center justify-between gap-2 rounded-full border border-[#EC4899] bg-pink-50 px-2 py-1 dark:bg-pink-500/15">
                            <button
                              type="button"
                              aria-label={`Quitar ${item.name}`}
                              onClick={() => updateItemQty(item.id, -1)}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white text-[#BE185D] shadow-xs"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="font-mono text-xs font-black text-[#BE185D] dark:text-pink-200">
                              {qty} · {formatUsd(item.priceUsd * qty)}
                            </span>
                            <button
                              type="button"
                              aria-label={`Sumar ${item.name}`}
                              onClick={() => updateItemQty(item.id, 1)}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#EC4899] text-white shadow-xs"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. DISEÑADOR DE TORTA PERSONALIZADA (ROSADO, BLANCO Y CORAZONES) */}
        <section
          id="armar-torta"
          className="border-y border-pink-200/80 bg-[#FFF0F6]/70 py-12 sm:py-16 dark:border-white/10 dark:bg-[#1E0E17]"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl rounded-4xl border-2 border-pink-200 bg-white p-5 shadow-xl shadow-pink-500/10 sm:p-8 dark:border-pink-500/30 dark:bg-[#160B11]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-[11px] font-black text-[#BE185D] uppercase dark:bg-pink-500/20 dark:text-pink-200">
                    <Heart className="h-3 w-3 fill-[#EC4899] text-[#EC4899]" />
                    <span>Diseñador Dulce Personalizado</span>
                  </span>
                  <h2 className="mt-2 font-editorial text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                    Personaliza tu Torta y{' '}
                    <span className="text-[#EC4899] italic">mira el monto exacto en Bs BCV</span>
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {formatBcvRate(bcvRate)}
                </span>
              </div>

              <form onSubmit={handleSubmitCustomOrder} className="mt-6 space-y-5">
                {/* Size Picker */}
                <div>
                  <span className="text-[11px] font-extrabold tracking-wider text-pink-700 uppercase dark:text-pink-300">
                    1. Tamaño / Porciones
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {PASTRY_CAKE_SIZES.map((sz) => {
                      const active = cakeSizeId === sz.id;
                      return (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => setCakeSizeId(sz.id)}
                          className={`cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                            active
                              ? 'border-[#EC4899] bg-pink-50/90 ring-2 ring-[#EC4899]/25 dark:bg-pink-500/20'
                              : 'border-pink-100 bg-[#FFF9FB] hover:border-pink-300 dark:border-white/10 dark:bg-[#211019]'
                          }`}
                        >
                          <p className="font-display text-xs font-black text-slate-900 sm:text-sm dark:text-white">
                            {sz.label}
                          </p>
                          <p className="text-[10px] font-bold text-pink-700 dark:text-pink-300">
                            {sz.portions}
                          </p>
                          <p className="mt-1 font-mono text-sm font-black text-[#BE185D] dark:text-pink-200">
                            {formatUsd(sz.priceUsd)}
                          </p>
                          <p className="font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            {formatBs(sz.priceUsd, bcvRate)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sponge & Filling Pills */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <span className="text-[11px] font-extrabold tracking-wider text-pink-700 uppercase dark:text-pink-300">
                      2. Sabor del Bizcocho
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PASTRY_SPONGES.map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setSponge(sp)}
                          className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                            sponge === sp
                              ? 'bg-[#EC4899] text-white'
                              : 'border border-pink-200 bg-white text-slate-700 dark:border-white/15 dark:bg-[#211019] dark:text-slate-200'
                          }`}
                        >
                          {sp}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] font-extrabold tracking-wider text-pink-700 uppercase dark:text-pink-300">
                      3. Relleno Cremoso
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PASTRY_FILLINGS.map((fl) => (
                        <button
                          key={fl}
                          type="button"
                          onClick={() => setFilling(fl)}
                          className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                            filling === fl
                              ? 'bg-[#DB2777] text-white'
                              : 'border border-pink-200 bg-white text-slate-700 dark:border-white/15 dark:bg-[#211019] dark:text-slate-200'
                          }`}
                        >
                          {fl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Details Inputs */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="mb-1 block font-bold text-slate-600 dark:text-pink-200">
                      Colores / Temática / Corazones
                    </span>
                    <input
                      type="text"
                      value={themeColors}
                      onChange={(e) => setThemeColors(e.target.value)}
                      placeholder="Ej: Rosado pastel, blanco y corazones"
                      className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="mb-1 block font-bold text-slate-600 dark:text-pink-200">
                      Dedicatoria / Topper
                    </span>
                    <input
                      type="text"
                      value={dedication}
                      onChange={(e) => setDedication(e.target.value)}
                      placeholder="Ej: Feliz Cumpleaños María ❤️"
                      className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="mb-1 block font-bold text-slate-600 dark:text-pink-200">
                      Tu nombre *
                    </span>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ej: Valentina Pérez"
                      className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="mb-1 block font-bold text-slate-600 dark:text-pink-200">
                      Fecha de celebración
                    </span>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="prospector-input w-full rounded-xl px-3.5 py-2.5 font-mono text-xs font-semibold"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pink-200 bg-[#FFF9FB] p-4 dark:border-pink-500/25 dark:bg-[#211019]">
                  <div>
                    <p className="text-xs font-bold text-slate-600 dark:text-pink-200">
                      Modalidad de entrega
                    </p>
                    <div className="mt-1.5 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDeliveryMode('delivery')}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-black ${
                          deliveryMode === 'delivery'
                            ? 'bg-[#EC4899] text-white'
                            : 'border border-pink-200 bg-white text-slate-700 dark:border-white/15 dark:bg-[#160B11] dark:text-slate-200'
                        }`}
                      >
                        <Truck className="h-3 w-3" />
                        <span>Delivery</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMode('pickup')}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-black ${
                          deliveryMode === 'pickup'
                            ? 'bg-[#EC4899] text-white'
                            : 'border border-pink-200 bg-white text-slate-700 dark:border-white/15 dark:bg-[#160B11] dark:text-slate-200'
                        }`}
                      >
                        Retiro en {demo.identity.shortAddress}
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-pink-200/70">
                      Total Pedido ({totalCatalogUsd > 0 ? 'Vitrina' : selectedCakeSize.label})
                    </p>
                    <p className="font-mono text-xl font-black text-[#BE185D] dark:text-pink-300">
                      {formatUsd(totalCatalogUsd > 0 ? totalCatalogUsd : selectedCakeSize.priceUsd)}
                    </p>
                    <p className="font-mono text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      {formatBs(
                        totalCatalogUsd > 0 ? totalCatalogUsd : selectedCakeSize.priceUsd,
                        bcvRate
                      )}{' '}
                      (BCV)
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-4 font-display text-sm font-black text-white shadow-xl shadow-[#25D366]/25 transition-transform hover:-translate-y-0.5 hover:bg-[#1ebe5b]"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>Enviar Pedido por WhatsApp 💖</span>
                </button>

                {copiedNotice && (
                  <p className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>
                      ¡Listo! Abrimos WhatsApp{useAgridulceWaLink ? ' (y copiamos tu detalle al portapapeles para pegarlo rápido)' : ''}.
                    </span>
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>

        {/* 4. SOBRE LA CHEF & PASTELERÍA */}
        <section id="nosotros" className="py-12 sm:py-16">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="overflow-hidden rounded-4xl border-2 border-pink-200 bg-white p-2.5 shadow-lg lg:col-span-5 dark:border-pink-500/30 dark:bg-[#211019]">
                <img
                  src={isAgridulce ? AGRIDULCE_BRAND.chefImage : '/images/agridulce/torta-blanca-dorada.jpg'}
                  alt={demo.about.workshopImageAlt}
                  className="aspect-4/3 w-full rounded-3xl object-cover"
                />
              </div>

              <div className="min-w-0 lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-xs font-black text-[#BE185D] uppercase dark:bg-pink-500/20 dark:text-pink-200">
                  <Heart className="h-3.5 w-3.5 fill-[#EC4899] text-[#EC4899]" />
                  <span>{demo.about.eyebrow}</span>
                </span>
                <h2 className="mt-3 font-editorial text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                  {demo.about.titlePrefix}{' '}
                  <span className="text-[#EC4899] italic">{demo.about.titleAccent}</span>{' '}
                  {demo.about.titleSuffix}
                </h2>
                <blockquote className="mt-4 rounded-2xl border-l-4 border-[#EC4899] bg-pink-50/70 px-4 py-3 text-sm font-semibold text-[#831843] italic dark:bg-pink-500/10 dark:text-pink-200">
                  “{demo.about.ownerQuote}”
                </blockquote>

                <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-pink-100/80">
                  {demo.about.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={quickWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#EC4899] px-5 py-3 text-xs font-black text-white shadow-md shadow-pink-500/25 hover:bg-[#DB2777]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Hablar con {isAgridulce ? AGRIDULCE_BRAND.chefName : 'nuestra Chef'}</span>
                  </a>
                  {isAgridulce && (
                    <a
                      href={AGRIDULCE_BRAND.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white px-4 py-3 text-xs font-extrabold text-[#BE185D] hover:bg-pink-50 dark:border-white/15 dark:bg-[#211019] dark:text-pink-200"
                    >
                      <InstagramIcon className="h-4 w-4" />
                      <span>{AGRIDULCE_BRAND.instagramHandle}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. OPINIONES */}
        <section
          id="opiniones"
          className="border-t border-pink-200/70 bg-[#FFF0F6]/50 py-12 sm:py-16 dark:border-white/10 dark:bg-[#1E0E17]"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                  {demo.testimonials.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-pink-100/75">
                  {demo.testimonials.subtitleLead}{' '}
                  <strong className="text-[#BE185D] dark:text-pink-300">
                    {demo.testimonials.highlightOne}
                  </strong>{' '}
                  y{' '}
                  <strong className="text-[#BE185D] dark:text-pink-300">
                    {demo.testimonials.highlightTwo}
                  </strong>
                  .
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white px-4 py-2 text-xs font-extrabold shadow-xs dark:border-white/15 dark:bg-[#211019]">
                <GoogleGIcon className="h-4 w-4" />
                <span>
                  {demo.identity.googleRating}★ · {reviewsCountText} opiniones
                </span>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
              {demo.testimonials.reviews.slice(0, 6).map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-3xl border border-pink-200/80 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#211019]"
                >
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-pink-100/85">
                    “{rev.text}”
                  </p>
                  <p className="mt-4 text-xs font-black text-[#BE185D] dark:text-pink-300">
                    {rev.author}{' '}
                    <span className="font-semibold text-slate-500 dark:text-pink-200/60">
                      · {rev.role}
                    </span>
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. UBICACIÓN */}
        <section id="ubicacion" className="py-12 sm:py-16">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-3xl border border-pink-200 bg-white p-6 shadow-xs lg:col-span-5 dark:border-white/10 dark:bg-[#211019]">
                <div>
                  <span className="text-xs font-black tracking-wider text-[#EC4899] uppercase">
                    Encargos y Retiro Dulce 💖
                  </span>
                  <h2 className="mt-2 font-editorial text-2xl font-bold text-slate-900 dark:text-white">
                    {demo.identity.brandName}
                  </h2>
                  <p className="mt-3 text-sm text-slate-600 dark:text-pink-100/80">
                    📍 {demo.identity.address}
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#BE185D] dark:text-pink-300">
                    🕒 {demo.identity.hoursDetail}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-pink-200/70">
                    {demo.identity.hoursNote}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <a
                    href={demo.identity.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-4 py-2 text-xs font-extrabold text-[#BE185D] dark:border-white/15 dark:bg-white/5 dark:text-pink-200"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Google Maps</span>
                  </a>
                  <a
                    href={demo.identity.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-extrabold text-slate-800 dark:border-white/15 dark:bg-white/5 dark:text-white"
                  >
                    <Navigation className="h-3.5 w-3.5 text-sky-600" />
                    <span>Waze</span>
                  </a>
                </div>
              </div>

              <div className="h-72 overflow-hidden rounded-3xl border border-pink-200 shadow-xs lg:col-span-7 lg:h-auto lg:min-h-80 dark:border-white/10">
                <iframe
                  title={`Mapa de ${demo.identity.brandName}`}
                  src={demo.identity.mapEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Pink & White Footer */}
      <footer className="border-t border-pink-200 bg-[#FFF0F6] pt-10 pb-28 text-xs text-slate-600 sm:pb-10 dark:border-white/10 dark:bg-[#12080D] dark:text-pink-200/75">
        <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {isAgridulce ? (
              <img
                src={AGRIDULCE_BRAND.logoImage}
                alt="Logo Agridulce Sabores"
                className="h-10 w-10 shrink-0 rounded-full border border-[#EC4899] bg-white object-cover"
              />
            ) : (
              <BrandMark
                monogram={demo.identity.monogram}
                accent="#EC4899"
                niche={demo.niche}
                category={demo.identity.category}
                className="h-10 w-10 shrink-0"
              />
            )}
            <div>
              <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                {demo.identity.brandName} 💖
              </p>
              <p className="text-[11px]">
                © {CURRENT_YEAR} · Pastelería &amp; Tortas Personalizadas · Tasa BCV ({formatBcvRate(bcvRate)})
              </p>
            </div>
          </div>

          {!isPreview && <p className="max-w-md text-center sm:text-right">{demo.identity.disclaimer}</p>}
        </div>
      </footer>

      {/* Mobile Floating Order Pill (Zero overlap with PreviewBanner bottom-left CTA) */}
      {isPreview ? (
        <a
          href="#armar-torta"
          className="fixed right-3 bottom-4 z-40 inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-[#EC4899] to-[#DB2777] px-4 py-2.5 text-xs font-black text-white shadow-xl shadow-pink-600/30 sm:hidden"
        >
          <Heart className="h-3.5 w-3.5 fill-white" />
          <span>
            {totalCatalogItems} · {formatUsd(totalCatalogUsd)}
          </span>
        </a>
      ) : (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-pink-200 bg-white/95 px-3 py-2.5 backdrop-blur-md sm:hidden dark:border-white/15 dark:bg-[#160B11]/95">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-mono text-xs font-black text-slate-900 dark:text-white">
                {totalCatalogItems} items · {formatUsd(totalCatalogUsd)}
              </p>
              <p className="truncate font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                {formatBs(totalCatalogUsd, bcvRate)} (BCV)
              </p>
            </div>
            <a
              href="#armar-torta"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EC4899] px-4 py-2.5 text-xs font-black text-white shadow-md"
            >
              <Heart className="h-3.5 w-3.5 fill-white" />
              <span>Encargar Torta</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
