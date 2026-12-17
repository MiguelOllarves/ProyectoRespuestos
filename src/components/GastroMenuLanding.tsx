import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  Landmark,
  MapPin,
  Menu,
  Minus,
  Navigation,
  PartyPopper,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Utensils,
  X,
} from 'lucide-react';
import {
  GENERAL_GASTRO_DISHES,
  TORO_BRAVO_BRAND,
  TORO_BRAVO_DISHES,
  TORO_BRAVO_EVENT_FEATURES,
  TORO_BRAVO_EVENT_TYPES,
  isToroBravoDemo,
  type GastroDishCategory,
} from '../data/toroBravoProfile';
import { useBcvRate } from '../hooks/useBcvRate';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { formatBcvRate, formatBs, formatUsd } from '../utils/bcvRate';
import { BrandMark, GoogleGIcon, InstagramIcon, WhatsAppIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

const CURRENT_YEAR = new Date().getFullYear();

const MENU_FILTERS: Array<{ id: 'all' | GastroDishCategory; label: string }> = [
  { id: 'all', label: 'Todo el Menú' },
  { id: 'combos', label: '🔥 Combos desde $5' },
  { id: 'burgers', label: 'Smash Burgers' },
  { id: 'parrillas', label: 'Parrillas & Cortes' },
  { id: 'pepitos', label: 'Pepitos & Alitas' },
  { id: 'bebidas', label: 'Bebidas & Barra' },
];

interface GastroMenuLandingProps {
  demo: DemoConfig;
  isPreview?: boolean;
  reviewCountLabel?: string;
}

export function GastroMenuLanding({
  demo,
  isPreview = false,
  reviewCountLabel,
}: GastroMenuLandingProps) {
  const isToroBravo = isToroBravoDemo(demo);
  const { rate: bcvRate, live: bcvLive } = useBcvRate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | GastroDishCategory>('all');
  const [cart, setCart] = useState<Record<string, number>>(() => ({
    [isToroBravo ? 'toro-combo-5' : 'combo-clasico-5']: 1,
  }));

  // Checkout / Order Form
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>(
    isToroBravo ? 'pickup' : 'delivery'
  );
  const [customerName, setCustomerName] = useState('');
  const [customerZone, setCustomerZone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pago Móvil (Tasa BCV)');
  const [orderNotes, setOrderNotes] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dishes = useMemo(
    () => (isToroBravo ? TORO_BRAVO_DISHES : GENERAL_GASTRO_DISHES),
    [isToroBravo]
  );

  const visibleDishes = useMemo(
    () =>
      categoryFilter === 'all'
        ? dishes
        : dishes.filter((dish) => dish.category === categoryFilter),
    [categoryFilter, dishes]
  );

  const cartItems = useMemo(
    () =>
      dishes
        .filter((dish) => (cart[dish.id] ?? 0) > 0)
        .map((dish) => ({
          ...dish,
          qty: cart[dish.id] ?? 0,
          lineTotalUsd: Math.round(dish.priceUsd * (cart[dish.id] ?? 0) * 100) / 100,
        })),
    [cart, dishes]
  );

  const totalItemsCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.qty, 0),
    [cartItems]
  );

  const totalOrderUsd = useMemo(
    () => Math.round(cartItems.reduce((sum, item) => sum + item.lineTotalUsd, 0) * 100) / 100,
    [cartItems]
  );

  const phoneDigits = demo.identity.whatsappNumber.replace(/\D/g, '');
  const hasPlaceholderPhone =
    !phoneDigits ||
    phoneDigits === '584120000000' ||
    phoneDigits === '584120007788' ||
    phoneDigits.length < 10;
  const useToroWalink = isToroBravo && hasPlaceholderPhone;

  const resolveOrderUrl = (message: string) =>
    useToroWalink
      ? TORO_BRAVO_BRAND.walinkUrl
      : buildDemoWhatsAppUrl(demo.identity.whatsappNumber, message);

  const quickWhatsAppUrl = useMemo(
    () =>
      resolveOrderUrl(
        isToroBravo
          ? `Hola Toro Bravo Steak House 🔥 Quiero consultar disponibilidad de mesas, cortes o paquetes de eventos.`
          : demo.nav.quickWhatsAppMessage
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [demo.identity.whatsappNumber, demo.nav.quickWhatsAppMessage, isToroBravo, useToroWalink]
  );

  const updateDishQty = (dishId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[dishId] ?? 0) + delta);
      if (nextQty === 0) {
        const clone = { ...prev };
        delete clone[dishId];
        return clone;
      }
      return { ...prev, [dishId]: nextQty };
    });
  };

  const handleOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    const defaultId = isToroBravo ? 'toro-combo-5' : 'combo-clasico-5';
    const lines = [
      `Hola *${demo.identity.brandName}* 🔥 Quiero realizar este pedido:`,
      '',
      ...(cartItems.length > 0
        ? cartItems.map(
            (item) =>
              `• ${item.qty}x *${item.name}* — ${formatUsd(item.lineTotalUsd)} (${formatBs(
                item.lineTotalUsd,
                bcvRate
              )})`
          )
        : [
            `• 1x *${
              dishes.find((d) => d.id === defaultId)?.name ?? 'Combo Burger $5'
            }* — $5.00 (${formatBs(5, bcvRate)})`,
          ]),
      '',
      `*Total:* ${formatUsd(totalOrderUsd > 0 ? totalOrderUsd : 5)} / *${formatBs(
        totalOrderUsd > 0 ? totalOrderUsd : 5,
        bcvRate
      )}* (Tasa BCV ${formatBcvRate(bcvRate)})`,
      `*Modalidad:* ${
        deliveryMode === 'delivery'
          ? 'Delivery Express'
          : `En local (${isToroBravo ? TORO_BRAVO_BRAND.shortAddress : demo.identity.shortAddress})`
      }`,
      customerName.trim() ? `*Cliente:* ${customerName.trim()}` : '',
      deliveryMode === 'delivery' && customerZone.trim()
        ? `*Zona / Dirección:* ${customerZone.trim()}`
        : '',
      `*Método de pago:* ${paymentMethod}`,
      orderNotes.trim() ? `*Notas:* ${orderNotes.trim()}` : '',
    ].filter(Boolean);

    const waUrl = resolveOrderUrl(lines.join('\n'));
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setSubmittedNotice(true);
  };

  const reviewsCountText = reviewCountLabel ?? `${demo.testimonials.reviews.length * 15}+`;
  const accentColor = isToroBravo ? TORO_BRAVO_BRAND.accentGold : demo.theme.accent;
  const heroPhotoSrc = isToroBravo
    ? TORO_BRAVO_BRAND.heroImage
    : '/images/gastronomia/parrilla-mixta.jpg';

  return (
    <div
      className="min-h-screen overflow-x-clip bg-[#FFFDF9] text-slate-900 selection:bg-[#EA580C] selection:text-white dark:bg-[#100B08] dark:text-slate-100"
      style={{
        ['--brand-accent' as string]: accentColor,
      }}
    >
      {/* Top Info Strip + Sticky Header */}
      <header className="sticky top-0 z-40">
        <div className="border-b border-orange-950/10 bg-[#140E0A] px-4 py-1.5 text-[11px] text-orange-100/90 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 shrink-0 text-[#D4963C]" />
                <span className="truncate">
                  {isToroBravo ? TORO_BRAVO_BRAND.shortAddress : demo.identity.shortAddress}
                </span>
              </span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                <Clock className="h-3 w-3 text-[#D4963C]" />
                <span>
                  {isToroBravo
                    ? 'Mar–Mié 12pm–7pm · Jue–Sáb hasta 3:00 a.m.'
                    : demo.identity.hoursBadge}
                </span>
              </span>
            </div>

            {useToroWalink ? (
              <a
                href={TORO_BRAVO_BRAND.walinkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 font-bold text-[#F5C56B] hover:text-white"
              >
                <InstagramIcon className="h-3 w-3" />
                <span>{TORO_BRAVO_BRAND.instagramHandle} · WhatsApp Directo</span>
              </a>
            ) : (
              <a
                href={`tel:${demo.identity.phoneTel}`}
                className="inline-flex shrink-0 items-center gap-1 font-bold text-white hover:text-[#FB923C]"
              >
                <Phone className="h-3 w-3 text-[#FB923C]" />
                <span>{demo.identity.phoneDisplay}</span>
              </a>
            )}
          </div>
        </div>

        <nav
          aria-label="Navegación restaurante"
          className={`transition-all duration-300 ${
            scrolled
              ? 'border-b border-amber-200/80 bg-white/95 shadow-lg shadow-orange-950/5 backdrop-blur-md dark:border-white/10 dark:bg-[#140E0B]/95'
              : 'border-b border-amber-200/60 bg-[#FFFDF9]/92 backdrop-blur-md dark:border-white/10 dark:bg-[#100B08]/92'
          }`}
        >
          <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <a href="#inicio" className="group flex min-w-0 shrink items-center gap-2.5 sm:gap-3">
              {isToroBravo ? (
                <img
                  src={TORO_BRAVO_BRAND.logoImage}
                  alt="Logo Toro Bravo Steak House"
                  className="h-11 w-11 shrink-0 rounded-xl border border-[#D4963C]/70 object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <BrandMark
                  monogram={demo.identity.monogram}
                  accent={demo.theme.accent}
                  niche={demo.niche}
                  category={demo.identity.category}
                  className="h-10 w-10 shrink-0 transition-transform duration-300 group-hover:scale-105"
                />
              )}

              <div className="min-w-0 leading-tight">
                <span className="block truncate font-display text-sm font-black tracking-tight text-slate-900 sm:text-base dark:text-white">
                  {demo.identity.shortName}
                  {demo.identity.shortNameAccentSuffix && (
                    <span className="text-[#C2410C] dark:text-[#F5C56B]">
                      {demo.identity.shortNameAccentSuffix}
                    </span>
                  )}
                </span>
                <span className="block truncate text-[10px] font-bold tracking-wider text-slate-500 uppercase sm:text-[11px] dark:text-amber-200/75">
                  {isToroBravo ? 'Steak House · Parrilla & Eventos · Est. 2020' : demo.identity.category}
                </span>
              </div>
            </a>

            <div className="hidden items-center gap-4 xl:gap-6 lg:flex">
              <a
                href="#menu"
                className="whitespace-nowrap text-sm font-bold text-slate-700 transition-colors hover:text-[#C2410C] dark:text-slate-200"
              >
                Menú
              </a>
              <a
                href="#pedido"
                className="whitespace-nowrap text-sm font-bold text-slate-700 transition-colors hover:text-[#C2410C] dark:text-slate-200"
              >
                Pedido
              </a>
              {isToroBravo && (
                <a
                  href="#eventos"
                  className="whitespace-nowrap text-sm font-bold text-slate-700 transition-colors hover:text-[#C2410C] dark:text-slate-200"
                >
                  Bodas &amp; XV Años
                </a>
              )}
              <a
                href="#cocina"
                className="whitespace-nowrap text-sm font-bold text-slate-700 transition-colors hover:text-[#C2410C] dark:text-slate-200"
              >
                Cocina
              </a>
              <a
                href="#opiniones"
                className="whitespace-nowrap text-sm font-bold text-slate-700 transition-colors hover:text-[#C2410C] dark:text-slate-200"
              >
                Opiniones
              </a>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle compact />

              <a
                href="#pedido"
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-black text-white shadow-md transition-all sm:px-4 ${
                  isToroBravo
                    ? 'bg-[#B45309] shadow-amber-900/25 hover:bg-[#92400E]'
                    : 'bg-[#EA580C] shadow-[#EA580C]/25 hover:bg-[#C2410C]'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Tu Pedido ({totalItemsCount}) ·</span>
                <span className="font-mono">{formatUsd(totalOrderUsd)}</span>
              </a>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Abrir menú móvil"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-amber-200 bg-white text-slate-700 lg:hidden dark:border-white/15 dark:bg-white/5 dark:text-white"
              >
                {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="space-y-1 border-t border-amber-100 bg-white px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#140E0B]">
              {[
                { href: '#menu', label: '🍔 Catálogo de Comida' },
                {
                  href: '#pedido',
                  label: `🛒 Tu Pedido (${totalItemsCount} · ${formatUsd(totalOrderUsd)})`,
                },
                ...(isToroBravo
                  ? [{ href: '#eventos', label: '🎉 Bodas, XV Años & Eventos' }]
                  : []),
                { href: '#cocina', label: '🔥 Nuestra Cocina' },
                { href: '#opiniones', label: '⭐ Opiniones de Clientes' },
                { href: '#ubicacion', label: '📍 Ubicación y Horario' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-bold text-slate-800 hover:bg-orange-50 dark:text-slate-100 dark:hover:bg-white/5"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </nav>
      </header>

      <main>
        {/* 1. HERO CON FOTO REAL + TARJETA COMBO $5 */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-linear-to-b from-amber-50/80 via-[#FFFDF9] to-[#FFFDF9] pt-8 pb-12 sm:pt-12 sm:pb-16 dark:from-[#1B120C] dark:via-[#100B08] dark:to-[#100B08]"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Copy */}
              <div className="min-w-0 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    <span>
                      {demo.identity.googleRating} Google ({reviewsCountText})
                    </span>
                  </span>

                  {isToroBravo && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-[#18120E] px-3 py-1 text-xs font-extrabold text-[#F5C56B]">
                      <span>🐂 {TORO_BRAVO_BRAND.established} · Vista al Ávila</span>
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Landmark className="h-3.5 w-3.5" />
                    <span>
                      BCV Hoy: {formatBcvRate(bcvRate)} {bcvLive ? '(En vivo)' : ''}
                    </span>
                  </span>
                </div>

                {isToroBravo ? (
                  <>
                    <h1 className="mt-5 font-display text-3xl leading-[1.08] font-black tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] dark:text-white">
                      Cortes a la Parrilla, Carne Ahumada y{' '}
                      <span className="text-[#C2410C] dark:text-[#F5C56B]">
                        Eventos en la Terraza de Fuerte Tiuna.
                      </span>
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                      Disfruta de <strong>Toro Bravo Steak House</strong> con Vista al Ávila:
                      cortes madurados al carbón, carne ahumada, combos desde{' '}
                      <strong>$5.00 ({formatBs(5, bcvRate)})</strong> y salón todo incluido para{' '}
                      <strong>XV años, Bodas, Graduaciones y Catering</strong>.
                    </p>
                  </>
                ) : (
                  <>
                    <h1 className="mt-5 font-display text-3xl leading-[1.08] font-black tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] dark:text-white">
                      {demo.hero.headlinePrefix}{' '}
                      <span className="text-[#EA580C]">{demo.hero.headlineAccent}.</span>
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                      {demo.hero.subtitleBeforeBrand}{' '}
                      <strong className="text-slate-900 dark:text-white">
                        {demo.identity.brandName}
                      </strong>{' '}
                      {demo.hero.subtitleAfterBrand}{' '}
                      <strong className="text-[#EA580C]">{demo.hero.subtitleLocation}</strong>.
                      Precios claros en <strong>$ USD</strong> y en <strong>Bolívares BCV</strong> al
                      instante.
                    </p>
                  </>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="#menu"
                    className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 font-display text-sm font-black text-white shadow-lg transition-transform hover:-translate-y-0.5 sm:text-base ${
                      isToroBravo
                        ? 'bg-[#B45309] shadow-amber-900/25 hover:bg-[#92400E]'
                        : 'bg-[#EA580C] shadow-[#EA580C]/25 hover:bg-[#C2410C]'
                    }`}
                  >
                    <Utensils className="h-4 w-4" />
                    <span>Ver Menú con Fotos (Desde {isToroBravo ? '$4.00' : '$2.50'})</span>
                  </a>

                  {isToroBravo ? (
                    <a
                      href="#eventos"
                      className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 font-display text-sm font-extrabold text-amber-900 shadow-xs transition-colors hover:bg-amber-100 sm:text-base dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-200"
                    >
                      <PartyPopper className="h-4 w-4" />
                      <span>Bodas &amp; XV Años</span>
                    </a>
                  ) : (
                    <a
                      href={quickWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3.5 font-display text-sm font-extrabold text-slate-900 shadow-xs transition-colors hover:border-[#25D366] hover:text-[#16a34a] sm:text-base dark:border-white/20 dark:bg-white/5 dark:text-white"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                      <span>Pedir Directo</span>
                    </a>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                  {(isToroBravo
                    ? [
                        'Vista al Ávila · Terraza CAEJERB',
                        'Cortes a la Parrilla & Carne Ahumada',
                        'Jue–Sáb Abierto hasta 3:00 a.m.',
                      ]
                    : demo.hero.quickValuePills
                  ).map((pill) => (
                    <span
                      key={pill}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-white px-3 py-1 dark:border-white/10 dark:bg-white/5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#D4963C]" />
                      <span>{pill}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Showcase Photo + Floating $5 Combo Card */}
              <div className="min-w-0 lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl border border-amber-200 bg-white p-2.5 shadow-2xl shadow-orange-950/10 dark:border-[#D4963C]/30 dark:bg-[#19110C]">
                  <div className="relative aspect-4/3 overflow-hidden rounded-2xl">
                    <img
                      src={heroPhotoSrc}
                      alt={`Terraza, parrillas y ambiente de ${demo.identity.brandName}`}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />

                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-[11px] font-black text-white backdrop-blur-sm">
                      <Flame className="h-3.5 w-3.5 text-[#F5C56B]" />
                      <span>
                        {isToroBravo ? TORO_BRAVO_BRAND.instagramHandle : 'Precios en $ y Bs BCV'}
                      </span>
                    </div>

                    <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-end justify-between gap-2 rounded-2xl border border-white/15 bg-black/80 p-3 text-white backdrop-blur-md">
                      <div className="min-w-0">
                        <p className="text-[10px] font-black tracking-wider text-[#F5C56B] uppercase">
                          🔥 Oferta Estrella
                        </p>
                        <p className="truncate font-display text-sm font-black">
                          {isToroBravo
                            ? 'Combo Burger Toro al Carbón'
                            : 'Combo Burger Clásica + Papas'}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-lg leading-none font-black text-[#F5C56B]">
                          $5.00
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] font-bold text-emerald-300">
                          {formatBs(5, bcvRate)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CATÁLOGO VISUAL DE COMIDA CON FOTOS + PRECIO USD Y BS BCV */}
        <section id="menu" className="py-12 sm:py-16">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold tracking-wider text-amber-900 uppercase dark:bg-amber-500/15 dark:text-[#F5C56B]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Menú Fotográfico · Tasa BCV {formatBcvRate(bcvRate)}</span>
                </span>
                <h2 className="mt-2 font-display text-2xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                  {isToroBravo ? 'Carta Steak House y Parrilla' : 'Elige tus platos favoritos'}{' '}
                  <span className="text-[#C2410C] dark:text-[#F5C56B]">
                    con precios en $ y Bs BCV
                  </span>
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                  Todos los precios se calculan en <strong>Dólares ($)</strong> y en{' '}
                  <strong>Bolívares a tasa oficial BCV</strong> para que pagues sin sorpresas por
                  Pago Móvil, efectivo o punto.
                </p>
              </div>

              <a
                href="#pedido"
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-black text-amber-900 sm:self-auto dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-[#F5C56B]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  En carrito: {totalItemsCount} · {formatUsd(totalOrderUsd)} (
                  {formatBs(totalOrderUsd, bcvRate)})
                </span>
              </a>
            </div>

            {/* Category Filter Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
              {MENU_FILTERS.map((flt) => {
                const active = categoryFilter === flt.id;
                return (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setCategoryFilter(flt.id)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-black transition-all ${
                      active
                        ? 'bg-[#C2410C] text-white shadow-md shadow-orange-900/20'
                        : 'border border-amber-200/80 bg-white text-slate-700 hover:border-[#C2410C] hover:text-[#C2410C] dark:border-white/15 dark:bg-[#19110C] dark:text-slate-200'
                    }`}
                  >
                    {flt.label}
                  </button>
                );
              })}
            </div>

            {/* Food Cards Grid */}
            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visibleDishes.map((dish) => {
                const qty = cart[dish.id] ?? 0;
                return (
                  <article
                    key={dish.id}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-amber-200/75 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-xl dark:border-white/10 dark:bg-[#19110C]"
                  >
                    <div className="relative aspect-4/3 overflow-hidden bg-slate-900">
                      <img
                        src={dish.image}
                        alt={dish.imageAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-black text-white backdrop-blur-sm">
                        {dish.badge}
                      </span>
                      <span className="absolute right-3 bottom-3 rounded-xl bg-[#C2410C] px-2.5 py-1 font-mono text-sm font-black text-white shadow-lg">
                        {formatUsd(dish.priceUsd)}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="text-[11px] font-extrabold tracking-wider text-[#C2410C] uppercase dark:text-[#F5C56B]">
                          {dish.includes}
                        </p>
                        <h3 className="mt-1 font-display text-base leading-snug font-black text-slate-900 dark:text-white">
                          {dish.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {dish.description}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-amber-100 pt-3 dark:border-white/10">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-lg font-black text-slate-950 dark:text-white">
                            {formatUsd(dish.priceUsd)}
                          </span>
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                            {formatBs(dish.priceUsd, bcvRate)}
                          </span>
                        </div>

                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => updateDishQty(dish.id, 1)}
                            className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-black text-white transition-colors hover:bg-[#C2410C] dark:bg-[#B45309] dark:hover:bg-[#92400E]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Agregar al pedido</span>
                          </button>
                        ) : (
                          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#C2410C] bg-amber-50/80 px-2 py-1.5 dark:bg-amber-500/15">
                            <button
                              type="button"
                              aria-label={`Quitar uno de ${dish.name}`}
                              onClick={() => updateDishQty(dish.id, -1)}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white text-slate-800 shadow-xs hover:bg-orange-100 dark:bg-[#100B08] dark:text-white"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="font-mono text-xs font-black text-[#C2410C] dark:text-[#F5C56B]">
                              {qty} en pedido · {formatUsd(dish.priceUsd * qty)}
                            </span>
                            <button
                              type="button"
                              aria-label={`Agregar otro ${dish.name}`}
                              onClick={() => updateDishQty(dish.id, 1)}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#C2410C] text-white shadow-xs hover:bg-[#9A3412]"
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

        {/* 3. ARMADOR DE PEDIDO EN $ Y BS BCV -> WHATSAPP */}
        <section
          id="pedido"
          className="border-y border-amber-200/70 bg-amber-50/40 py-12 sm:py-16 dark:border-white/10 dark:bg-[#160F0B]"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Cart Summary */}
              <div className="min-w-0 rounded-3xl border border-amber-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-6 dark:border-white/10 dark:bg-[#120C09]">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-black tracking-wider text-[#C2410C] uppercase dark:text-[#F5C56B]">
                      Resumen de tu Pedido
                    </span>
                    <h2 className="font-display text-xl font-black text-slate-900 sm:text-2xl dark:text-white">
                      Total en Dólares y Bolívares BCV
                    </h2>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    {formatBcvRate(bcvRate)}
                  </span>
                </div>

                {cartItems.length === 0 ? (
                  <div className="mt-5 rounded-2xl border border-dashed border-amber-300 bg-amber-50/50 p-6 text-center dark:border-white/15 dark:bg-white/5">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      Tu carrito está vacío. Toca cualquier plato del menú o agrega el Combo
                      estrella de $5:
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        updateDishQty(isToroBravo ? 'toro-combo-5' : 'combo-clasico-5', 1)
                      }
                      className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#C2410C] px-4 py-2 text-xs font-black text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Agregar Combo Burger $5.00</span>
                    </button>
                  </div>
                ) : (
                  <ul className="mt-5 divide-y divide-amber-100 dark:divide-white/10">
                    {cartItems.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-12 w-12 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-black text-slate-900 dark:text-white">
                              {item.qty}x {item.name}
                            </p>
                            <p className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                              {formatUsd(item.lineTotalUsd)} ·{' '}
                              {formatBs(item.lineTotalUsd, bcvRate)}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateDishQty(item.id, -1)}
                            aria-label={`Restar ${item.name}`}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateDishQty(item.id, 1)}
                            aria-label={`Sumar ${item.name}`}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#C2410C] text-white"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                    <span>Total en Divisas (USD)</span>
                    <span className="font-mono text-lg font-black text-slate-950 dark:text-white">
                      {formatUsd(totalOrderUsd)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    <span>Total en Bolívares (Tasa BCV)</span>
                    <span className="font-mono text-base font-black">
                      {formatBs(totalOrderUsd, bcvRate)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Delivery / WhatsApp Checkout Form */}
              <form
                onSubmit={handleOrderSubmit}
                className="min-w-0 space-y-4 rounded-3xl border border-amber-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-6 dark:border-white/10 dark:bg-[#120C09]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-black text-slate-900 dark:text-white">
                    Completa tu pedido o reserva de mesa
                  </h3>
                  <div className="flex rounded-full border border-amber-200 bg-amber-50/70 p-0.5 text-xs font-black dark:border-white/15 dark:bg-white/5">
                    <button
                      type="button"
                      onClick={() => setDeliveryMode('delivery')}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 transition-colors ${
                        deliveryMode === 'delivery'
                          ? 'bg-[#C2410C] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Truck className="h-3 w-3" />
                      <span>Delivery</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryMode('pickup')}
                      className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${
                        deliveryMode === 'pickup'
                          ? 'bg-[#C2410C] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      En Terraza / Retirar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                      Tu nombre *
                    </span>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ej: Luis Morales"
                      className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                      Método de pago
                    </span>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    >
                      <option value="Pago Móvil (Tasa BCV)">Pago Móvil (Tasa BCV)</option>
                      <option value="Efectivo USD ($)">Efectivo USD ($)</option>
                      <option value="Zelle">Zelle</option>
                      <option value="Punto de Venta / Cashea">Punto de Venta / Cashea</option>
                    </select>
                  </label>
                </div>

                {deliveryMode === 'delivery' && (
                  <label className="block text-xs">
                    <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                      Zona o dirección de entrega *
                    </span>
                    <input
                      type="text"
                      required
                      value={customerZone}
                      onChange={(e) => setCustomerZone(e.target.value)}
                      placeholder="Ej: Los Rosales / Fuerte Tiuna / El Valle..."
                      className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    />
                  </label>
                )}

                <label className="block text-xs">
                  <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                    Notas (término de carne, hora de mesa o salsa extra)
                  </span>
                  <input
                    type="text"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Ej: Término 3/4, mesa terraza 8:00 p.m."
                    className="prospector-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                  />
                </label>

                <button
                  type="submit"
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3.5 font-display text-sm font-black text-white shadow-lg shadow-[#25D366]/25 transition-colors hover:bg-[#1ebe5b]"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>
                    Enviar Pedido ({formatUsd(totalOrderUsd > 0 ? totalOrderUsd : 5)} ·{' '}
                    {formatBs(totalOrderUsd > 0 ? totalOrderUsd : 5, bcvRate)})
                  </span>
                </button>

                {submittedNotice && (
                  <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    ✅ Pedido enviado con montos en $ y Bolívares a tasa oficial BCV.
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>

        {/* TORO BRAVO SPECIAL SECTION: EVENTOS TODO INCLUIDO (BODAS, XV AÑOS, CATERING) */}
        {isToroBravo && (
          <section id="eventos" className="bg-[#140E0A] py-12 text-white sm:py-16">
            <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4963C]/40 bg-[#D4963C]/15 px-3 py-1 text-xs font-black tracking-wider text-[#F5C56B] uppercase">
                    <PartyPopper className="h-3.5 w-3.5" />
                    <span>Paquete Todo Incluido · Salón &amp; Terraza</span>
                  </span>

                  <h2 className="mt-3 font-display text-2xl font-black tracking-tight text-white sm:text-4xl">
                    Tu Fiesta de <span className="text-[#F5C56B]">XV Años, Boda o Evento</span>{' '}
                    en la Terraza con Vista al Ávila
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-amber-100/80">
                    Olvídate de perseguir 10 proveedores distintos. En{' '}
                    <strong>Toro Bravo Steak House</strong> organizamos eventos completos con salón
                    VIP, catering, festejo, DJ, chef, mesoneros y bartender en un solo paquete.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {TORO_BRAVO_EVENT_TYPES.map((ev) => (
                      <span
                        key={ev}
                        className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-amber-200"
                      >
                        🔥 {ev}
                      </span>
                    ))}
                  </div>

                  <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {TORO_BRAVO_EVENT_FEATURES.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-slate-200">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5C56B]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={resolveOrderUrl(
                        'Hola Toro Bravo Steak House 🎉 Quiero cotizar un paquete de Evento (XV Años / Boda / Catering) en la terraza.'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#D4963C] px-5 py-3.5 font-display text-sm font-black text-[#140E0A] shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-[#F5C56B]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>Cotizar Evento por WhatsApp</span>
                    </a>
                    <a
                      href={TORO_BRAVO_BRAND.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-4 py-3.5 text-xs font-extrabold text-white hover:bg-white/10"
                    >
                      <InstagramIcon className="h-4 w-4 text-[#F5C56B]" />
                      <span>Ver Galería {TORO_BRAVO_BRAND.instagramHandle}</span>
                    </a>
                  </div>
                </div>

                <div className="grid min-w-0 grid-cols-2 gap-3 lg:col-span-6">
                  <div className="overflow-hidden rounded-3xl border border-[#D4963C]/30 bg-black">
                    <img
                      src={TORO_BRAVO_BRAND.eventsImage}
                      alt="Bodas y XV años en Toro Bravo Steak House"
                      className="aspect-4/3 h-full w-full object-cover"
                    />
                  </div>
                  <div className="overflow-hidden rounded-3xl border border-[#D4963C]/30 bg-black">
                    <img
                      src={TORO_BRAVO_BRAND.terraceEventsImage}
                      alt="Salón con decoración y terraza con Vista al Ávila en Toro Bravo"
                      className="aspect-4/3 h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 4. NUESTRA COCINA & DIFERENCIALES */}
        <section id="cocina" className="py-12 sm:py-16">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="text-xs font-extrabold tracking-widest text-[#C2410C] uppercase dark:text-[#F5C56B]">
                {demo.services.eyebrow}
              </span>
              <h2 className="mt-2 font-display text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {demo.services.titlePrefix}{' '}
                <span className="text-[#C2410C] dark:text-[#F5C56B]">
                  {demo.services.titleAccent}
                </span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {demo.services.subtitle}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {demo.services.cards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-3xl border border-amber-200/70 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#19110C]"
                >
                  <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black text-amber-900 uppercase dark:bg-amber-500/15 dark:text-[#F5C56B]">
                    {card.badge}
                  </span>
                  <h3 className="mt-3 font-display text-base font-black text-slate-900 dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {card.description}
                  </p>
                  <ul className="mt-3 space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {card.highlights.map((hl) => (
                      <li key={hl} className="flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#C2410C] dark:text-[#F5C56B]" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. OPINIONES DE CLIENTES */}
        <section
          id="opiniones"
          className="border-t border-amber-200/70 bg-amber-50/35 py-12 sm:py-16 dark:border-white/10 dark:bg-[#140E0B]"
        >
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-black text-slate-900 sm:text-3xl dark:text-white">
                  {demo.testimonials.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {demo.testimonials.subtitleLead}{' '}
                  <strong>{demo.testimonials.highlightOne}</strong> y{' '}
                  <strong>{demo.testimonials.highlightTwo}</strong>
                  {demo.testimonials.subtitleEnd}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-4 py-2 text-xs font-extrabold shadow-xs dark:border-white/15 dark:bg-[#19110C]">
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
                  className="rounded-3xl border border-amber-200/70 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#19110C]"
                >
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    “{rev.text}”
                  </p>
                  <p className="mt-4 text-xs font-black text-slate-900 dark:text-white">
                    {rev.author}{' '}
                    <span className="font-semibold text-slate-500">· {rev.role}</span>
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. UBICACIÓN Y MAPA */}
        <section id="ubicacion" className="py-12 sm:py-16">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-3xl border border-amber-200 bg-white p-6 shadow-xs lg:col-span-5 dark:border-white/10 dark:bg-[#19110C]">
                <div>
                  <span className="text-xs font-black tracking-wider text-[#C2410C] uppercase dark:text-[#F5C56B]">
                    Visítanos o Pide Delivery
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-black text-slate-900 dark:text-white">
                    {demo.identity.brandName}
                  </h2>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                    📍 {isToroBravo ? TORO_BRAVO_BRAND.address : demo.identity.address}
                  </p>

                  {isToroBravo ? (
                    <div className="mt-3 space-y-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      {TORO_BRAVO_BRAND.scheduleLines.map((line) => (
                        <p key={line}>🕒 {line}</p>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                      🕒 {demo.identity.hoursDetail}
                    </p>
                  )}

                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {demo.identity.hoursNote}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <a
                    href={demo.identity.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-extrabold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-white"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#C2410C]" />
                    <span>Google Maps</span>
                  </a>
                  <a
                    href={demo.identity.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-extrabold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-white"
                  >
                    <Navigation className="h-3.5 w-3.5 text-sky-600" />
                    <span>Ir con Waze</span>
                  </a>
                  {isToroBravo && (
                    <a
                      href={TORO_BRAVO_BRAND.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-extrabold text-amber-900 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-[#F5C56B]"
                    >
                      <InstagramIcon className="h-3.5 w-3.5" />
                      <span>{TORO_BRAVO_BRAND.instagramHandle}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="h-72 overflow-hidden rounded-3xl border border-amber-200 shadow-xs lg:col-span-7 lg:h-auto lg:min-h-80 dark:border-white/10">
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

      {/* Footer */}
      <footer className="border-t border-amber-200/80 bg-white pt-10 pb-28 text-xs text-slate-600 sm:pb-10 dark:border-white/10 dark:bg-[#0B0806] dark:text-slate-400">
        <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {isToroBravo ? (
              <img
                src={TORO_BRAVO_BRAND.logoImage}
                alt="Logo Toro Bravo Steak House"
                className="h-10 w-10 shrink-0 rounded-xl border border-[#D4963C]/70 object-cover"
              />
            ) : (
              <BrandMark
                monogram={demo.identity.monogram}
                accent={demo.theme.accent}
                niche={demo.niche}
                category={demo.identity.category}
                className="h-10 w-10 shrink-0"
              />
            )}
            <div>
              <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                {demo.identity.brandName}
              </p>
              <p className="text-[11px] text-slate-500">
                © {CURRENT_YEAR} · Precios en $ USD y Bolívares a Tasa BCV ({formatBcvRate(bcvRate)})
              </p>
            </div>
          </div>

          {!isPreview && <p className="max-w-md text-center sm:text-right">{demo.identity.disclaimer}</p>}
        </div>
      </footer>

      {/* Mobile Sticky Cart Bar */}
      {isPreview ? (
        <a
          href="#pedido"
          className="fixed right-3 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#C2410C] px-4 py-2.5 text-xs font-black text-white shadow-xl shadow-orange-950/30 sm:hidden"
        >
          <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
          <span>
            {totalItemsCount} · {formatUsd(totalOrderUsd)}
          </span>
        </a>
      ) : (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-amber-200 bg-white/95 px-3 py-2.5 backdrop-blur-md sm:hidden dark:border-white/15 dark:bg-[#100B08]/95">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-mono text-xs font-black text-slate-900 dark:text-white">
                {totalItemsCount} items · {formatUsd(totalOrderUsd)}
              </p>
              <p className="truncate font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                {formatBs(totalOrderUsd, bcvRate)} (BCV)
              </p>
            </div>
            <a
              href="#pedido"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#C2410C] px-4 py-2.5 text-xs font-black text-white shadow-md"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Confirmar Pedido</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
