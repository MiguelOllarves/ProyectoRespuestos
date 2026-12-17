import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarHeart,
  Check,
  ChevronDown,
  Cookie,
  ExternalLink,
  Flame,
  Gift,
  Heart,
  Home,
  MapPin,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { useBcvRate } from '../hooks/useBcvRate';
import { buildDemoWhatsAppUrl, type DemoConfig, type DemoGalleryItem } from '../types/demo';
import { formatBcvRate, formatBs, formatUsd } from '../utils/bcvRate';
import { InstagramIcon, WhatsAppIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

interface DulceIlusionLandingProps {
  demo: DemoConfig;
  isPreview?: boolean;
  reviewCountLabel?: string;
}

type FlavorCategory = 'ny' | 'choco' | 'minis';

interface CookieFlavorItem {
  id: string;
  name: string;
  shortName: string;
  category: FlavorCategory;
  tag: string;
  description: string;
  image: string;
  chipColor: string;
  accentHex: string;
}

const COOKIE_FLAVORS: CookieFlavorItem[] = [
  {
    id: 'samba',
    name: 'Samba Fresa NY',
    shortName: 'Samba NY',
    category: 'ny',
    tag: 'Favorita Vzla',
    description: 'Masa dorada con chispas de chocolate coronada con trozo crujiente de Samba de fresa.',
    image: '/images/dulce-ilusion/cookies-rack.jpg',
    chipColor: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-500/20 dark:text-rose-200 dark:border-rose-400/40',
    accentHex: '#E11D48',
  },
  {
    id: 'pirulin',
    name: 'Pirulín Avellana',
    shortName: 'Pirulín',
    category: 'ny',
    tag: 'Top Ventas',
    description: 'Galleta gruesa de vainilla y cacao rellena y coronada con barquillos crujientes de avellana.',
    image: '/images/dulce-ilusion/cookies-rack.jpg',
    chipColor: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/40',
    accentHex: '#D97706',
  },
  {
    id: 'oreo',
    name: 'Oreo Cookies & Cream',
    shortName: 'Oreo NY',
    category: 'ny',
    tag: 'Clásica NY',
    description: 'Centro suave con trozos de galleta Oreo sumergidos en masa de mantequilla y chispas.',
    image: '/images/dulce-ilusion/cookies-flatlay.jpg',
    chipColor: 'bg-slate-200 text-slate-900 border-slate-300 dark:bg-slate-600/30 dark:text-slate-100 dark:border-slate-400/40',
    accentHex: '#334155',
  },
  {
    id: 'arequipe',
    name: 'Arequipe Dorado',
    shortName: 'Arequipe',
    category: 'ny',
    tag: 'Centro Fundido',
    description: 'Corazón cremoso de arequipe caramelizado dentro de una masa tibia ligeramente tostada.',
    image: '/images/dulce-ilusion/cookies-flatlay.jpg',
    chipColor: 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-500/20 dark:text-orange-200 dark:border-orange-400/40',
    accentHex: '#C2410C',
  },
  {
    id: 'smore',
    name: 'S’more Malvavisco',
    shortName: 'S’more',
    category: 'ny',
    tag: 'Suave & Tostada',
    description: 'Chispas de chocolate oscuro fundidas con malvavisco dorado al horno.',
    image: '/images/dulce-ilusion/cookies-flatlay.jpg',
    chipColor: 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-500/20 dark:text-purple-200 dark:border-purple-400/40',
    accentHex: '#7C3AED',
  },
  {
    id: 'mms',
    name: 'M&M’s Arcoíris',
    shortName: 'M&M’s',
    category: 'ny',
    tag: 'Color & Crunch',
    description: 'Masa clásica choco-chips repleta de lentejitas de chocolate crujientes.',
    image: '/images/dulce-ilusion/cookies-flatlay.jpg',
    chipColor: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/40',
    accentHex: '#0284C7',
  },
  {
    id: 'brookie',
    name: 'Brookie Doble Pecado',
    shortName: 'Brookie',
    category: 'choco',
    tag: 'Mitad & Mitad',
    description: 'Base melcochuda de brownie de cacao marmoleada con masa suave de galleta choco-chips.',
    image: '/images/dulce-ilusion/brookie.jpg',
    chipColor: 'bg-stone-200 text-stone-900 border-stone-400 dark:bg-stone-600/35 dark:text-stone-100 dark:border-stone-400/40',
    accentHex: '#57534E',
  },
  {
    id: 'brownie',
    name: 'Brownie Fudge Clásico',
    shortName: 'Brownie',
    category: 'choco',
    tag: 'Cacao Puro',
    description: 'Corte grueso de brownie húmedo con costra crocante arriba y sabor intenso a chocolate.',
    image: '/images/dulce-ilusion/brownie-fudge.jpg',
    chipColor: 'bg-amber-950/15 text-amber-950 border-amber-800/30 dark:bg-amber-900/35 dark:text-amber-100 dark:border-amber-500/40',
    accentHex: '#451A03',
  },
  {
    id: 'minis-choco',
    name: 'Minis Choco Chips',
    shortName: 'Minis Choco',
    category: 'minis',
    tag: 'Bolsita x6',
    description: 'Bolsita sellada de mini galletitas doradas llenas de chispas para picar todo el día.',
    image: '/images/dulce-ilusion/minis-choco.jpg',
    chipColor: 'bg-yellow-100 text-yellow-900 border-yellow-300 dark:bg-yellow-500/20 dark:text-yellow-200 dark:border-yellow-400/40',
    accentHex: '#CA8A04',
  },
  {
    id: 'minis-canela',
    name: 'Minis de Canela',
    shortName: 'Minis Canela',
    category: 'minis',
    tag: 'Aroma Tibio',
    description: 'Bocaditos suaves rebozados en azúcar dorada y canela aromática.',
    image: '/images/dulce-ilusion/minis-canela.jpg',
    chipColor: 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-500/20 dark:text-orange-200 dark:border-orange-400/40',
    accentHex: '#EA580C',
  },
];

interface BoxSizeOption {
  id: string;
  label: string;
  slots: number;
  priceUsd: number;
  tagline: string;
  badge?: string;
}

const BOX_SIZES: BoxSizeOption[] = [
  { id: 'box-4', label: 'Caja Antojo', slots: 4, priceUsd: 8, tagline: 'Ideal para probar hoy' },
  {
    id: 'box-6',
    label: 'Caja Dulce Ilusión',
    slots: 6,
    priceUsd: 12,
    tagline: 'La más pedida',
    badge: '★ Favorita',
  },
  {
    id: 'box-8',
    label: 'Combo Mix Repostería',
    slots: 8,
    priceUsd: 15,
    tagline: 'Cookies + Brookies + Minis',
  },
  {
    id: 'box-12',
    label: 'Caja Fiesta / Regalo',
    slots: 12,
    priceUsd: 22,
    tagline: 'Cumpleaños u oficina',
  },
];

const BAKERY_FAQS = [
  {
    q: '¿Cómo mantengo el centro derretido si no me las como al instante?',
    a: 'Nuestras galletas vienen empacadas individualmente. Si quieres revivir el efecto recién salido del horno, colócalas sin el empaque 12 a 15 segundos en el microondas o 2 minutos en airfryer.',
  },
  {
    q: '¿En qué zonas de Carabobo hacen delivery?',
    a: 'Entregamos directamente en Guacara, Ciudad Alianza, Los Guayos, San Diego y zonas de Valencia coordinando la hora al hacer tu pedido por WhatsApp.',
  },
  {
    q: '¿Puedo pedir cajas personalizadas para cumpleaños o mesas de dulces?',
    a: 'Sí. Incluimos dedicatoria impresa en tu caja de regalo y preparamos pedidos especiales para fiestas, eventos corporativos y revendedores.',
  },
  {
    q: '¿Qué métodos de pago aceptan?',
    a: 'Aceptamos Pago Móvil (tasa BCV), transferencias bancarias, divisas en efectivo y Binance USDT.',
  },
];

function DulceSealBadge({ monogram, brandName }: { monogram: string; brandName: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#8B5CF6] via-[#7C3AED] to-[#6D28D9] text-white shadow-md shadow-violet-600/25 ring-2 ring-violet-200 sm:h-11 sm:w-11 dark:ring-violet-400/30">
        <Cookie className="h-4 w-4 sm:h-5 sm:w-5" />
        <span className="sr-only">{monogram}</span>
      </div>
      <div className="min-w-0 leading-tight">
        <p className="truncate font-editorial text-base font-bold tracking-tight text-[#23140F] sm:text-xl dark:text-[#FFF8F0]">
          {brandName}
        </p>
        <p className="truncate text-[9px] font-extrabold tracking-widest text-violet-700 uppercase sm:text-[10px] dark:text-violet-300">
          Cookies NY &amp; Repostería
        </p>
      </div>
    </div>
  );
}

export function DulceIlusionLanding({
  demo,
  isPreview = false,
  reviewCountLabel,
}: DulceIlusionLandingProps) {
  const { rate: bcvRate } = useBcvRate();
  const [warmMode, setWarmMode] = useState<'oven' | 'microwave'>('microwave');
  const [selectedBox, setSelectedBox] = useState<BoxSizeOption>(BOX_SIZES[1]);
  const [boxCounts, setBoxCounts] = useState<Record<string, number>>({
    samba: 2,
    pirulin: 2,
    oreo: 1,
    brookie: 1,
  });
  const [menuFilter, setMenuFilter] = useState<'all' | FlavorCategory>('all');
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerZone, setCustomerZone] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [lightboxItem, setLightboxItem] = useState<DemoGalleryItem | null>(null);

  useEffect(() => {
    document.title = demo.seo.title;
  }, [demo.seo.title]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem]);

  const flavorById = useMemo(
    () => new Map(COOKIE_FLAVORS.map((item) => [item.id, item])),
    []
  );

  const selectedSlots = useMemo(() => {
    const slots: CookieFlavorItem[] = [];
    for (const flavor of COOKIE_FLAVORS) {
      const qty = boxCounts[flavor.id] ?? 0;
      for (let i = 0; i < qty; i += 1) {
        slots.push(flavor);
      }
    }
    return slots;
  }, [boxCounts]);

  const totalPicked = selectedSlots.length;
  const remainingSlots = Math.max(0, selectedBox.slots - totalPicked);
  const fillPercent = Math.min(100, Math.round((totalPicked / selectedBox.slots) * 100));

  const addFlavorToBox = (flavorId: string, jumpToBox = false) => {
    const flavor = flavorById.get(flavorId);
    if (!flavor) return;

    setBoxCounts((prev) => {
      const currentTotal = Object.values(prev).reduce((sum, n) => sum + n, 0);
      if (currentTotal >= selectedBox.slots) {
        return prev;
      }
      return { ...prev, [flavorId]: (prev[flavorId] ?? 0) + 1 };
    });

    setAddedToast(flavor.shortName);
    window.setTimeout(() => {
      setAddedToast((curr) => (curr === flavor.shortName ? null : curr));
    }, 1800);

    if (jumpToBox) {
      const el = document.getElementById('armar-caja');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const removeFlavorFromBox = (flavorId: string) => {
    setBoxCounts((prev) => {
      const curr = prev[flavorId] ?? 0;
      if (curr <= 0) return prev;
      const next = { ...prev };
      if (curr === 1) {
        delete next[flavorId];
      } else {
        next[flavorId] = curr - 1;
      }
      return next;
    });
  };

  const applyPreset = (preset: 'favorita' | 'vzla' | 'choco' | 'clear') => {
    if (preset === 'clear') {
      setBoxCounts({});
      return;
    }
    if (preset === 'favorita') {
      setSelectedBox(BOX_SIZES[1]);
      setBoxCounts({ samba: 2, pirulin: 2, oreo: 1, brookie: 1 });
      return;
    }
    if (preset === 'vzla') {
      setSelectedBox(BOX_SIZES[1]);
      setBoxCounts({ samba: 2, pirulin: 2, arequipe: 2 });
      return;
    }
    setSelectedBox(BOX_SIZES[1]);
    setBoxCounts({ brookie: 2, brownie: 2, oreo: 1, 'minis-choco': 1 });
  };

  const handleSelectBoxSize = (box: BoxSizeOption) => {
    setSelectedBox(box);
    setBoxCounts((prev) => {
      let currentTotal = Object.values(prev).reduce((sum, n) => sum + n, 0);
      if (currentTotal <= box.slots) return prev;
      const trimmed = { ...prev };
      const keys = Object.keys(trimmed).reverse();
      for (const k of keys) {
        while ((trimmed[k] ?? 0) > 0 && currentTotal > box.slots) {
          trimmed[k] -= 1;
          currentTotal -= 1;
        }
        if (trimmed[k] === 0) delete trimmed[k];
      }
      return trimmed;
    });
  };

  const boxOrderWhatsAppUrl = useMemo(() => {
    const lines = COOKIE_FLAVORS.filter((f) => (boxCounts[f.id] ?? 0) > 0).map(
      (f) => `• ${boxCounts[f.id]}x ${f.name}`
    );
    const itemsBlock =
      lines.length > 0
        ? lines.join('\n')
        : '• Quiero que me recomienden los sabores disponibles hoy';

    const deliveryLabel =
      deliveryType === 'delivery'
        ? `Delivery${customerZone.trim() ? ` (${customerZone.trim()})` : ` (${demo.identity.shortAddress})`}`
        : `Retiro en ${demo.identity.shortAddress}`;

    const message = [
      `¡Hola ${demo.identity.brandName}! 🍪✨ Acabo de armar mi caja en su página web:`,
      ``,
      `*Presentación:* ${selectedBox.label} (${selectedBox.slots} piezas) — ${formatUsd(
        selectedBox.priceUsd
      )} (${formatBs(selectedBox.priceUsd, bcvRate)} a tasa BCV ${formatBcvRate(bcvRate)})`,
      `*Sabores elegidos (${totalPicked}/${selectedBox.slots}):*`,
      itemsBlock,
      ``,
      `*Entrega:* ${deliveryLabel}`,
      customerName.trim() ? `*A nombre de:* ${customerName.trim()}` : '',
      giftNote.trim() ? `*Dedicatoria para tarjetita:* "${giftNote.trim()}"` : '',
      ``,
      `¿Me confirman disponibilidad y pago? 🙌`,
    ]
      .filter(Boolean)
      .join('\n');

    return buildDemoWhatsAppUrl(demo.identity.whatsappNumber, message);
  }, [
    bcvRate,
    boxCounts,
    customerName,
    customerZone,
    deliveryType,
    demo.identity.brandName,
    demo.identity.shortAddress,
    demo.identity.whatsappNumber,
    giftNote,
    selectedBox,
    totalPicked,
  ]);

  const filteredFlavors =
    menuFilter === 'all'
      ? COOKIE_FLAVORS
      : COOKIE_FLAVORS.filter((item) => item.category === menuFilter);

  const quickNavWa = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.nav.quickWhatsAppMessage
  );

  const storyHighlights = useMemo(() => {
    const pickIds = new Set([
      'samba',
      'pirulin',
      'oreo',
      'brookie',
      'brownie',
      'minis-choco',
      'minis-canela',
    ]);
    return COOKIE_FLAVORS.filter((flavor) => pickIds.has(flavor.id));
  }, []);

  const galleryItems = demo.gallery?.items ?? [];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FFFBF5] text-[#23140F] transition-colors duration-200 selection:bg-[#7C3AED] selection:text-white dark:bg-[#140B08] dark:text-[#FFF8F0]">
      {/* Live Bakery Marquee Ribbon (desktop/tablet so mobile header locks cleanly at top-0) */}
      <div className="hidden overflow-hidden border-b border-violet-200/80 bg-linear-to-r from-[#6D28D9] via-[#7C3AED] to-[#9333EA] py-2 text-xs font-bold tracking-wide text-white lg:block">
        <div className="animate-dulce-marquee">
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className="flex shrink-0 items-center gap-8 pr-8">
              <span className="inline-flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                <span>HORNEADO ARTESANAL DIARIO · {demo.identity.shortAddress.toUpperCase()}</span>
              </span>
              <span>🍪 Samba Fresa · Pirulín · Oreo NY · Arequipe · S’more · M&amp;M’s</span>
              <span>🍫 Brookies Marmoleados &amp; Brownies Fudge</span>
              <span>🔥 Tip: 15 seg al microondas = centro derretido</span>
              <span>🛵 Delivery en Guacara, Ciudad Alianza, Los Guayos y Valencia</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Glass App Header */}
      <header className="sticky top-0 z-40 border-b border-violet-200/70 bg-[#FFFBF5]/92 backdrop-blur-md dark:border-violet-400/15 dark:bg-[#140B08]/92">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
          <a href="#inicio" className="min-w-0 flex-1 sm:flex-none">
            <DulceSealBadge
              monogram={demo.identity.monogram}
              brandName={demo.identity.brandName}
            />
          </a>

          <nav className="hidden items-center gap-6 text-xs font-bold text-[#5C3D2E] lg:flex dark:text-amber-100/80">
            <a href="#armar-caja" className="transition-colors hover:text-[#7C3AED] dark:hover:text-violet-300">
              Arma tu Caja 🎁
            </a>
            <a href="#galeria" className="transition-colors hover:text-[#7C3AED] dark:hover:text-violet-300">
              Fotos Reales
            </a>
            <a href="#eventos" className="transition-colors hover:text-[#7C3AED] dark:hover:text-violet-300">
              Eventos y Regalos
            </a>
            <a href="#opiniones" className="transition-colors hover:text-[#7C3AED] dark:hover:text-violet-300">
              Opiniones
            </a>
            <a href="#ubicacion" className="transition-colors hover:text-[#7C3AED] dark:hover:text-violet-300">
              Cobertura
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <a
              href="#mi-caja-bandeja"
              aria-label={`Ver mi caja con ${totalPicked} de ${selectedBox.slots} piezas`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-violet-300 bg-violet-100 px-2.5 text-xs font-black text-violet-800 shadow-xs transition-colors hover:bg-violet-200 sm:hidden dark:border-violet-400/40 dark:bg-violet-500/20 dark:text-violet-200"
            >
              <Gift className="h-3.5 w-3.5 shrink-0" />
              <span>
                {totalPicked}/{selectedBox.slots}
              </span>
            </a>
            <a
              href={quickNavWa}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#25D366]/20 transition-transform hover:-translate-y-0.5 hover:bg-[#1ebe5b] sm:inline-flex"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
              <span>Pedir ({demo.identity.phoneDisplay})</span>
            </a>
          </div>
        </div>
      </header>

      {/* Mobile App Story Highlights Strip (Rappi/Instagram style) */}
      <div className="w-full max-w-full overflow-hidden border-b border-amber-200/70 bg-white/85 backdrop-blur-xs lg:hidden dark:border-white/10 dark:bg-[#190F0C]/90">
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-3 py-2.5">
          {storyHighlights.map((story) => {
            const mobileStoryLabel =
              story.shortName === 'Minis Choco'
                ? 'M. Choco'
                : story.shortName === 'Minis Canela'
                  ? 'M. Canela'
                  : story.shortName;
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  setMenuFilter(story.category);
                  document
                    .getElementById('armar-caja')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="flex w-16 shrink-0 cursor-pointer flex-col items-center gap-1 text-center"
              >
                <span className="flex h-13 w-13 items-center justify-center rounded-full bg-linear-to-tr from-[#7C3AED] via-[#D97706] to-[#EC4899] p-0.5 shadow-xs">
                  <img
                    src={story.image}
                    alt={story.shortName}
                    className="h-full w-full rounded-full border-2 border-white object-cover dark:border-[#190F0C]"
                  />
                </span>
                <span className="line-clamp-1 text-[10px] font-extrabold text-[#23140F] dark:text-amber-100">
                  {mobileStoryLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* HERO SECTION + LIVE 15s MELT SIMULATOR */}
      <section
        id="inicio"
        className="relative overflow-hidden border-b border-amber-200/70 bg-linear-to-b from-[#FFFBF5] via-[#FFF6EC] to-[#F5EEFF]/60 pt-4 pb-10 sm:pt-12 sm:pb-20 dark:border-white/10 dark:from-[#140B08] dark:via-[#1B0F0B] dark:to-[#1F1226]"
      >
        <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-600/20" />
        <div className="pointer-events-none absolute bottom-0 -left-20 h-72 w-72 rounded-full bg-amber-300/25 blur-3xl dark:bg-amber-600/15" />

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-5 px-3.5 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Left Copy (appears second on mobile so cookies photo shines on screen 1) */}
          <div className="order-2 min-w-0 lg:order-1 lg:col-span-6">
            <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-violet-300/80 bg-white/90 px-3 py-1 text-[11px] font-extrabold text-violet-800 shadow-xs sm:px-3.5 sm:py-1.5 sm:text-xs dark:border-violet-400/35 dark:bg-violet-950/60 dark:text-violet-200">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span>
                {demo.identity.googleRating}★ ({reviewCountLabel ?? 'Reseñas reales'}) ·{' '}
                {demo.identity.shortAddress}
              </span>
            </div>

            <h1 className="mt-3 font-editorial text-3xl leading-[1.1] font-bold tracking-tight text-[#23140F] sm:mt-5 sm:text-5xl lg:text-6xl dark:text-[#FFF8F0]">
              Galletas estilo NY:{' '}
              <span className="bg-linear-to-r from-[#7C3AED] via-[#9333EA] to-[#D97706] bg-clip-text text-transparent italic">
                {demo.hero.headlineAccent}
              </span>
              .
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5C3D2E] sm:mt-5 sm:text-lg dark:text-amber-100/80">
              {demo.hero.subtitleBeforeBrand}
              <strong className="font-extrabold text-[#23140F] dark:text-white">
                {demo.identity.brandName}
              </strong>
              {demo.hero.subtitleAfterBrand}
              <strong className="text-[#7C3AED] dark:text-violet-300">
                {demo.hero.subtitleLocation}
              </strong>
              .
            </p>

            {/* Primary CTAs */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <a
                href="#armar-caja"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-[#7C3AED] to-[#6D28D9] px-5 py-3.5 font-display text-sm font-black text-white shadow-xl shadow-violet-600/30 transition-all hover:-translate-y-0.5 hover:brightness-110 sm:w-auto sm:px-6 sm:py-4"
              >
                <Gift className="h-4 w-4 shrink-0" />
                <span>Armar mi Caja ahora</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </a>

              <a
                href={quickNavWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#25D366]/45 bg-white px-5 py-3.5 font-display text-sm font-extrabold text-emerald-700 shadow-xs transition-colors hover:bg-emerald-50 sm:w-auto sm:py-4 dark:border-[#25D366]/40 dark:bg-[#1C1210] dark:text-emerald-300 dark:hover:bg-emerald-950/40"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>WhatsApp {demo.identity.phoneDisplay}</span>
              </a>
            </div>

            {/* Quick Craving Chips -> 1-Click Add to Box */}
            <div className="mt-6 w-full max-w-full overflow-hidden rounded-2xl border border-amber-200/90 bg-white/85 p-3.5 shadow-xs backdrop-blur-xs sm:mt-8 sm:p-4 dark:border-white/10 dark:bg-[#1C1210]/90">
              <p className="text-[11px] font-extrabold tracking-widest text-[#7C3AED] uppercase dark:text-violet-300">
                🍪 Toca un antojo y agrégalo directo a tu caja:
              </p>
              <div className="no-scrollbar mt-2.5 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                {COOKIE_FLAVORS.slice(0, 6).map((flavor) => (
                  <button
                    key={flavor.id}
                    type="button"
                    onClick={() => addFlavorToBox(flavor.id, true)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold transition-transform hover:-translate-y-0.5 ${flavor.chipColor}`}
                  >
                    <Plus className="h-3 w-3" />
                    <span>{flavor.shortName}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Showcase Card + 15-Second Melt Simulator (first on mobile) */}
          <div className="order-first min-w-0 lg:order-2 lg:col-span-6">
            <div
              className={`relative overflow-hidden rounded-3xl border-2 p-2.5 shadow-2xl transition-all duration-500 sm:rounded-4xl sm:p-3 ${
                warmMode === 'microwave'
                  ? 'border-amber-400 bg-linear-to-br from-amber-50 via-white to-violet-100 shadow-amber-500/20 dark:border-amber-400/60 dark:from-[#2C1810] dark:via-[#22120E] dark:to-[#2B193D]'
                  : 'border-violet-300 bg-white shadow-violet-500/15 dark:border-violet-400/30 dark:bg-[#1D1210]'
              }`}
            >
              {/* Mode Toggle (full 50/50 bar on 360px phones, row on tablet/desktop) */}
              <div className="mb-2.5 flex flex-col gap-1.5 rounded-2xl border border-amber-200/80 bg-[#FFFBF5] p-1.5 sm:mb-3 sm:flex-row sm:items-center sm:justify-between sm:px-3 sm:py-2 dark:border-white/10 dark:bg-[#140B08]">
                <span className="hidden items-center gap-1.5 text-xs font-extrabold text-[#23140F] sm:inline-flex dark:text-amber-100">
                  <Flame
                    className={`h-4 w-4 ${
                      warmMode === 'microwave' ? 'text-amber-500' : 'text-violet-600 dark:text-violet-400'
                    }`}
                  />
                  <span>Textura:</span>
                </span>
                <div className="grid w-full grid-cols-2 gap-1 rounded-xl bg-amber-100/70 p-0.5 sm:inline-flex sm:w-auto sm:p-1 dark:bg-white/10">
                  <button
                    type="button"
                    onClick={() => setWarmMode('oven')}
                    className={`cursor-pointer truncate rounded-lg px-2 py-1.5 text-center text-[11px] font-extrabold transition-all sm:px-2.5 sm:py-1 ${
                      warmMode === 'oven'
                        ? 'bg-[#23140F] text-white dark:bg-white dark:text-[#23140F]'
                        : 'text-[#5C3D2E] hover:text-[#23140F] dark:text-amber-100/75'
                    }`}
                  >
                    🍪 Natural
                  </button>
                  <button
                    type="button"
                    onClick={() => setWarmMode('microwave')}
                    className={`cursor-pointer truncate rounded-lg px-2 py-1.5 text-center text-[11px] font-extrabold transition-all sm:px-2.5 sm:py-1 ${
                      warmMode === 'microwave'
                        ? 'bg-linear-to-r from-amber-500 to-rose-500 text-white shadow-sm'
                        : 'text-[#5C3D2E] hover:text-[#23140F] dark:text-amber-100/75'
                    }`}
                  >
                    🔥 15s Microondas
                  </button>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl">
                <img
                  src={demo.hero.heroImage || '/images/dulce-ilusion/cookies-rack.jpg'}
                  alt={demo.hero.heroImageAlt}
                  className={`h-52 w-full object-cover transition-all duration-700 sm:h-84 lg:h-104 ${
                    warmMode === 'microwave' ? 'scale-[1.03] saturate-[1.18] contrast-[1.04]' : ''
                  }`}
                />
                {warmMode === 'microwave' && (
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-amber-950/75 via-amber-500/10 to-transparent" />
                )}
                {warmMode === 'oven' && (
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#23140F]/75 via-transparent to-transparent" />
                )}

                {/* Floating Live Sticker Badge */}
                {!isPreview && (
                  <div className="absolute top-2.5 left-2.5 inline-flex max-w-[46%] items-center gap-1 rounded-full bg-[#7C3AED]/95 px-2.5 py-1 text-[10px] font-black text-white shadow-lg backdrop-blur-xs sm:top-3 sm:left-3 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[11px]">
                    <InstagramIcon className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                    <span className="truncate">@dulceilusion.vlc</span>
                  </div>
                )}

                <div className="absolute top-2.5 right-2.5 max-w-[46%] truncate rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black text-[#23140F] shadow-md sm:top-3 sm:right-3 sm:px-3 sm:py-1.5 sm:text-[11px] dark:bg-[#140B08]/95 dark:text-amber-200">
                  {warmMode === 'microwave' ? '🔥 Centro Fundido' : '✨ Borde Crujiente'}
                </div>

                {/* Bottom Overlay Sensory Caption */}
                <div className="absolute inset-x-2.5 bottom-2.5 rounded-2xl border border-white/25 bg-[#23140F]/85 p-2.5 text-white backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3.5">
                  <p className="text-[11px] font-black text-amber-300 sm:text-xs">
                    {warmMode === 'microwave'
                      ? 'Truco Dulce Ilusión (15 seg):'
                      : 'Directo del empaque sellado:'}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-amber-50/95 sm:line-clamp-none sm:text-xs sm:leading-relaxed">
                    {warmMode === 'microwave'
                      ? 'Saca tu galleta de la bolsita, caliéntala 12–15 segundos y siente cómo la Pirulín, Samba o el Brookie vuelven a derretirse por dentro.'
                      : 'Empacadas una por una con sello hermético y etiqueta morada para que disfrutes el crocante perfecto donde quieras.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SHOWSTOPPER: INTERACTIVE COOKIE BOX BUILDER */}
      <section id="armar-caja" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3.5 py-1 text-xs font-black tracking-wide text-violet-800 uppercase dark:bg-violet-500/20 dark:text-violet-300">
                <Gift className="h-3.5 w-3.5" />
                <span>Arma tu Caja en Vivo</span>
              </span>
              <h2 className="mt-3 font-editorial text-3xl font-bold text-[#23140F] sm:text-5xl dark:text-white">
                Escoge tus sabores y{' '}
                <span className="text-[#7C3AED] italic dark:text-violet-300">
                  mira cómo se llena tu caja
                </span>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5C3D2E] sm:text-base dark:text-amber-100/75">
                Combina galletas chunky estilo New York, Brookies marmoleados, Brownies fudge y bolsitas de Minis. Cuando termines, tu pedido viaja armado directo a nuestro WhatsApp.
              </p>
            </div>

            {addedToast && (
              <div
                role="status"
                className="fixed bottom-20 left-1/2 z-55 flex -translate-x-1/2 items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-black whitespace-nowrap text-white shadow-xl lg:bottom-6"
              >
                <Check className="h-4 w-4 shrink-0" />
                <span>¡{addedToast} sumada a tu caja!</span>
              </div>
            )}
          </div>

          {/* Step 1: Box Size Cards */}
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            {BOX_SIZES.map((box) => {
              const active = selectedBox.id === box.id;
              return (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => handleSelectBoxSize(box)}
                  className={`relative flex cursor-pointer flex-col items-start rounded-2xl border p-3 text-left transition-all sm:p-4 ${
                    active
                      ? 'border-[#7C3AED] bg-linear-to-br from-violet-50 to-amber-50/70 shadow-md ring-2 ring-[#7C3AED]/25 dark:border-violet-400 dark:from-violet-950/60 dark:to-[#22120E]'
                      : 'border-amber-200/80 bg-white hover:border-violet-300 dark:border-white/10 dark:bg-[#1D1210]'
                  }`}
                >
                  {box.badge && (
                    <span className="mb-1.5 rounded-full bg-[#7C3AED] px-2.5 py-0.5 text-[10px] font-black text-white">
                      {box.badge}
                    </span>
                  )}
                  <p className="font-display text-sm font-black text-[#23140F] sm:text-base dark:text-white">
                    {box.label}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-[#7C3AED] dark:text-violet-300">
                    {box.slots} piezas · {formatUsd(box.priceUsd)}
                  </p>
                  <p className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    {formatBs(box.priceUsd, bcvRate)} BCV
                  </p>
                  <p className="mt-1 text-[11px] text-[#6E4F40] dark:text-amber-100/70">
                    {box.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Main 12-Col Builder Grid */}
          <div className="mt-8 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
            {/* Left 7 Cols: Flavor Picker + Quick Presets */}
            <div className="min-w-0 space-y-5 lg:col-span-7">
              {/* Quick Filter + 1-Click Combos */}
              <div className="flex w-full max-w-full flex-col gap-3 overflow-hidden rounded-2xl border border-amber-200/80 bg-white p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between dark:border-white/10 dark:bg-[#1D1210]">
                <div className="no-scrollbar flex min-w-0 flex-nowrap gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                  {(
                    [
                      { id: 'all', label: 'Todos (10)' },
                      { id: 'ny', label: 'Galletas NY' },
                      { id: 'choco', label: 'Brookie & Brownie' },
                      { id: 'minis', label: 'Minis' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMenuFilter(tab.id)}
                      className={`shrink-0 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors ${
                        menuFilter === tab.id
                          ? 'bg-[#23140F] text-white dark:bg-violet-600'
                          : 'bg-amber-50 text-[#5C3D2E] hover:bg-amber-100 dark:bg-white/5 dark:text-amber-100/75'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => applyPreset('favorita')}
                    className="cursor-pointer rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1 font-extrabold text-violet-800 hover:bg-violet-100 dark:border-violet-500/35 dark:bg-violet-500/15 dark:text-violet-200"
                  >
                    ✨ Mix Favorito
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('choco')}
                    className="cursor-pointer rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-extrabold text-amber-900 hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200"
                  >
                    🍫 Full Choco
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('clear')}
                    title="Vaciar caja"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-bold text-slate-600 hover:text-rose-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Vaciar</span>
                  </button>
                </div>
              </div>

              {/* Flavor Cards Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredFlavors.map((flavor) => {
                  const qty = boxCounts[flavor.id] ?? 0;
                  const boxFull = totalPicked >= selectedBox.slots;

                  return (
                    <article
                      key={flavor.id}
                      className={`flex min-w-0 items-center gap-3.5 rounded-2xl border p-3 transition-all ${
                        qty > 0
                          ? 'border-[#7C3AED] bg-white shadow-md shadow-violet-500/10 dark:border-violet-400 dark:bg-[#221411]'
                          : 'border-amber-200/75 bg-white hover:border-violet-300 dark:border-white/10 dark:bg-[#1D1210]'
                      }`}
                    >
                      <img
                        src={flavor.image}
                        alt={flavor.name}
                        loading="lazy"
                        className="h-20 w-20 shrink-0 rounded-xl object-cover shadow-xs"
                      />

                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${flavor.chipColor}`}
                        >
                          {flavor.tag}
                        </span>
                        <h3 className="mt-1 font-display text-sm font-black text-[#23140F] dark:text-white">
                          {flavor.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#6E4F40] dark:text-amber-100/70">
                          {flavor.description}
                        </p>

                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            disabled={qty === 0}
                            onClick={() => removeFlavorFromBox(flavor.id)}
                            aria-label={`Quitar ${flavor.name}`}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-black transition-colors ${
                              qty === 0
                                ? 'cursor-not-allowed border-slate-200 text-slate-300 dark:border-white/10 dark:text-white/20'
                                : 'cursor-pointer border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100 dark:border-violet-400/40 dark:bg-violet-500/20 dark:text-violet-200'
                            }`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>

                          <span className="min-w-5 text-center font-mono text-xs font-black text-[#23140F] dark:text-white">
                            {qty}
                          </span>

                          <button
                            type="button"
                            disabled={boxFull}
                            onClick={() => addFlavorToBox(flavor.id)}
                            aria-label={`Agregar ${flavor.name}`}
                            className={`inline-flex h-8 items-center gap-1 rounded-lg px-3 text-[11px] font-black transition-all ${
                              boxFull
                                ? 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-white/10 dark:text-white/30'
                                : 'cursor-pointer bg-[#7C3AED] text-white hover:bg-[#6D28D9]'
                            }`}
                          >
                            <Plus className="h-3 w-3" />
                            <span>Sumar</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Cols: Visual Live Gift Tray & Direct Checkout */}
            <div id="mi-caja-bandeja" className="min-w-0 scroll-mt-24 lg:col-span-5">
              <div className="sticky top-20 rounded-3xl border-2 border-violet-300 bg-white p-4 shadow-xl shadow-violet-500/10 sm:p-6 dark:border-violet-500/40 dark:bg-[#1D1210]">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-black tracking-widest text-[#7C3AED] uppercase dark:text-violet-300">
                      Tu Caja Personalizada
                    </p>
                    <h3 className="font-display text-lg font-black text-[#23140F] dark:text-white">
                      {selectedBox.label} ({totalPicked}/{selectedBox.slots})
                    </h3>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-black ${
                      remainingSlots === 0
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                    }`}
                  >
                    {remainingSlots === 0 ? '¡Caja llena! 🎉' : `Faltan ${remainingSlots}`}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-violet-100 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-[#7C3AED] via-[#9333EA] to-[#D97706] transition-all duration-300"
                    style={{ width: `${Math.max(4, fillPercent)}%` }}
                  />
                </div>

                {/* Interactive Physical Gift Box Tray */}
                <div className="mt-4 rounded-2xl border-2 border-dashed border-violet-300 bg-linear-to-br from-[#F5EEFF] via-[#FFFBF5] to-[#FEF3C7]/60 p-3.5 dark:border-violet-500/35 dark:from-[#261634] dark:via-[#1C1210] dark:to-[#241612]">
                  <p className="mb-2.5 text-center text-[11px] font-bold text-violet-800 dark:text-violet-200">
                    Bandeja en vivo (toca cualquier galleta puesta para quitarla)
                  </p>
                  <div
                    className={`grid gap-2 ${
                      selectedBox.slots <= 4
                        ? 'grid-cols-2'
                        : selectedBox.slots <= 8
                          ? 'grid-cols-3 sm:grid-cols-4'
                          : 'grid-cols-3 sm:grid-cols-4'
                    }`}
                  >
                    {Array.from({ length: selectedBox.slots }).map((_, idx) => {
                      const item = selectedSlots[idx];
                      if (!item) {
                        return (
                          <div
                            key={`empty-${idx}`}
                            className="flex h-14 items-center justify-center rounded-xl border border-dashed border-violet-300/80 bg-white/60 text-[10px] font-bold text-violet-400 dark:border-violet-400/25 dark:bg-black/20 dark:text-violet-300/40"
                          >
                            #{idx + 1} Vacío
                          </div>
                        );
                      }
                      return (
                        <button
                          key={`${item.id}-${idx}`}
                          type="button"
                          onClick={() => removeFlavorFromBox(item.id)}
                          title={`Quitar ${item.name}`}
                          className="group relative flex h-14 cursor-pointer flex-col items-center justify-center rounded-xl border border-violet-300 bg-white px-1.5 text-center shadow-xs transition-transform hover:scale-95 hover:border-rose-400 dark:border-violet-400/40 dark:bg-[#140B08]"
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.accentHex }}
                          />
                          <span className="mt-1 line-clamp-1 text-[10px] font-extrabold text-[#23140F] dark:text-white">
                            {item.shortName}
                          </span>
                          <span className="text-[9px] font-bold text-rose-500 opacity-0 transition-opacity group-hover:opacity-100">
                            Quitar
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Delivery & Personalization */}
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryType('delivery')}
                      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors ${
                        deliveryType === 'delivery'
                          ? 'border-[#7C3AED] bg-violet-50 text-violet-800 dark:border-violet-400 dark:bg-violet-500/20 dark:text-violet-200'
                          : 'border-slate-200 bg-slate-50 text-[#5C3D2E] dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                      }`}
                    >
                      <Truck className="h-3.5 w-3.5" />
                      <span>Delivery</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryType('pickup')}
                      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors ${
                        deliveryType === 'pickup'
                          ? 'border-[#7C3AED] bg-violet-50 text-violet-800 dark:border-violet-400 dark:bg-violet-500/20 dark:text-violet-200'
                          : 'border-slate-200 bg-slate-50 text-[#5C3D2E] dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Retiro Guacara</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      aria-label="Tu nombre"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Tu nombre"
                      className="dulce-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      aria-label="Zona de entrega"
                      value={customerZone}
                      onChange={(e) => setCustomerZone(e.target.value)}
                      placeholder="Zona (ej. Ciudad Alianza)"
                      className="dulce-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    />
                  </div>

                  <input
                    type="text"
                    aria-label="Dedicatoria opcional para tarjeta de regalo"
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="🎁 Dedicatoria gratis para regalo (opcional)"
                    className="dulce-input w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                  />
                </div>

                <a
                  href={boxOrderWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-4 font-display text-sm font-black text-white shadow-xl shadow-[#25D366]/25 transition-all hover:-translate-y-0.5 hover:bg-[#1ebe5b]"
                >
                  <WhatsAppIcon className="h-5 w-5 shrink-0" />
                  <span>
                    Pedir {formatUsd(selectedBox.priceUsd)} ({formatBs(selectedBox.priceUsd, bcvRate)}) por
                    WhatsApp 🍪
                  </span>
                </a>
                <p className="mt-2 text-center text-[11px] font-medium text-[#6E4F40] dark:text-amber-100/65">
                  Pago Móvil (BCV) · Binance USDT · Efectivo · Sin compromiso hasta confirmar.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REAL PHOTO BENTO GALLERY WITH LIGHTBOX */}
      <section
        id="galeria"
        className="border-y border-amber-200/70 bg-white py-16 sm:py-24 dark:border-white/10 dark:bg-[#190F0C]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-black tracking-widest text-[#7C3AED] uppercase dark:text-violet-300">
              {demo.gallery?.eyebrow}
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-bold text-[#23140F] sm:text-5xl dark:text-white">
              {demo.gallery?.titlePrefix}
              <span className="text-[#D97706] italic">{demo.gallery?.titleAccent}</span>
            </h2>
            <p className="mt-2.5 text-sm text-[#5C3D2E] sm:text-base dark:text-amber-100/75">
              {demo.gallery?.subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {galleryItems.map((item) => (
              <article
                key={item.id}
                className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-amber-200/80 bg-[#FFFBF5] shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-[#221411]"
              >
                <div className="relative overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="block w-full cursor-pointer text-left"
                    aria-label={`Ver foto grande de ${item.title}`}
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                  <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#23140F]/85 px-3 py-1 text-[11px] font-black text-white backdrop-blur-xs">
                    {item.tag}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-base font-black text-[#23140F] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C3D2E] dark:text-amber-100/75">
                      {item.caption}
                    </p>
                  </div>

                  {item.servicePreset && (
                    <button
                      type="button"
                      onClick={() => addFlavorToBox(item.servicePreset ?? 'samba', true)}
                      className="mt-4 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-violet-300 bg-white px-3.5 py-2 text-xs font-extrabold text-violet-800 transition-colors hover:bg-violet-600 hover:text-white dark:border-violet-400/35 dark:bg-[#140B08] dark:text-violet-200 dark:hover:bg-violet-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Agregar a mi caja</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* EVENTS, GIFT BOXES & WHOLESALE IN CARABOBO */}
      <section id="eventos" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-black tracking-widest text-[#7C3AED] uppercase dark:text-violet-300">
              Regalos, Fiestas &amp; Aliados
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-bold text-[#23140F] sm:text-4xl dark:text-white">
              Mucho más que un antojo de tarde
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: Heart,
                badge: 'Cumpleaños & Aniversarios',
                title: 'Cajas Regalo con Dedicatoria',
                desc: 'Sorprende en Guacara o Valencia con cajas armadas a tu gusto, etiqueta sellada y tarjetita personalizada gratis.',
                cta: 'Cotizar caja regalo',
                waText: `¡Hola ${demo.identity.brandName}! 🎁 Quiero encargar una caja regalo con dedicatoria.`,
              },
              {
                icon: CalendarHeart,
                badge: 'Eventos & Baby Showers',
                title: 'Mesas de Dulces & Cotillones',
                desc: 'Minis de Choco Chips, Minis de Canela y Brookies empacados individualmente listos para repartir en fiestas.',
                cta: 'Cotizar evento',
                waText: `¡Hola ${demo.identity.brandName}! 🎉 Necesito cotizar galletas y minis para un evento.`,
              },
              {
                icon: Store,
                badge: 'Cafeterías & Bodegones',
                title: 'Lotes al Mayor en Carabobo',
                desc: 'Vende nuestras galletas NY, Brookies y Brownies con su empaque sellado de marca en tu cafetería, gimnasio o colegio.',
                cta: 'Pedir lista mayorista',
                waText: `¡Hola ${demo.identity.brandName}! 🏪 Quiero información de precios al mayor para revender.`,
              },
            ].map((card) => {
              const IconComp = card.icon;
              return (
                <article
                  key={card.title}
                  className="flex flex-col justify-between rounded-3xl border border-amber-200/80 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#1D1210]"
                >
                  <div>
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                      <IconComp className="h-5 w-5" />
                    </div>
                    <p className="mt-4 text-[11px] font-black tracking-wider text-[#D97706] uppercase">
                      {card.badge}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-black text-[#23140F] dark:text-white">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5C3D2E] dark:text-amber-100/75">
                      {card.desc}
                    </p>
                  </div>

                  <a
                    href={buildDemoWhatsAppUrl(demo.identity.whatsappNumber, card.waText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-violet-300 bg-violet-50 px-4 py-2.5 text-xs font-extrabold text-violet-800 transition-colors hover:bg-[#7C3AED] hover:text-white dark:border-violet-400/35 dark:bg-violet-500/15 dark:text-violet-200"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{card.cta}</span>
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* REVIEWS + STORY */}
      <section
        id="opiniones"
        className="border-y border-amber-200/70 bg-white py-16 sm:py-24 dark:border-white/10 dark:bg-[#190F0C]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-5">
              <span className="text-xs font-black tracking-widest text-[#7C3AED] uppercase dark:text-violet-300">
                {demo.about.eyebrow}
              </span>
              <h2 className="mt-2 font-editorial text-3xl font-bold text-[#23140F] sm:text-4xl dark:text-white">
                {demo.about.titlePrefix}
                <span className="text-[#7C3AED] italic dark:text-violet-300">
                  {demo.about.titleAccent}
                </span>
                {demo.about.titleSuffix}
              </h2>
              <blockquote className="mt-4 rounded-2xl border-l-4 border-[#7C3AED] bg-[#FFFBF5] p-4 text-sm italic text-[#5C3D2E] dark:bg-[#140B08] dark:text-amber-100/80">
                “{demo.about.ownerQuote}”
              </blockquote>

              <div className="mt-6 grid grid-cols-3 gap-3">
                {demo.about.stats.map((st) => (
                  <div
                    key={st.label}
                    className="rounded-2xl border border-amber-200/80 bg-[#FFFBF5] p-3 text-center dark:border-white/10 dark:bg-[#221411]"
                  >
                    <p className="font-display text-2xl font-black text-[#7C3AED] dark:text-violet-300">
                      {st.value}
                    </p>
                    <p className="mt-0.5 text-[11px] font-bold text-[#23140F] dark:text-white">
                      {st.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
              {demo.testimonials.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="flex flex-col justify-between rounded-3xl border border-amber-200/80 bg-[#FFFBF5] p-5 dark:border-white/10 dark:bg-[#221411]"
                >
                  <div>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#5C3D2E] dark:text-amber-100/85">
                      “{rev.text}”
                    </p>
                  </div>

                  <div className="mt-4 border-t border-amber-200/60 pt-3 dark:border-white/10">
                    <p className="font-display text-xs font-black text-[#23140F] dark:text-white">
                      {rev.author}
                    </p>
                    <p className="text-[10px] font-semibold text-[#6E4F40] dark:text-amber-100/60">
                      {rev.role}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LOCATION + FAQ */}
      <section id="ubicacion" className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Delivery Coverage Card */}
          <div className="min-w-0 rounded-3xl border border-violet-200 bg-linear-to-br from-[#23140F] via-[#2C1812] to-[#3B1D5E] p-6 text-white shadow-xl sm:p-8 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-black text-amber-300 uppercase">
              <MapPin className="h-3.5 w-3.5" />
              <span>{demo.identity.shortAddress}</span>
            </span>
            <h2 className="mt-3 font-editorial text-3xl font-bold">
              {demo.location.titlePrefix}{' '}
              <span className="text-violet-300 italic">{demo.location.titleAccent}</span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-amber-100/80">
              {demo.location.subtitle}
            </p>

            <div className="mt-6 space-y-2.5 text-xs">
              <p className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 shrink-0 text-amber-300" />
                <span>{demo.identity.hoursBadge}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                <span className="font-mono font-bold">{demo.identity.phoneDisplay}</span>
              </p>
              <p className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-violet-300" />
                <span>{demo.identity.regionNote}</span>
              </p>
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-white/20 bg-black/25 shadow-md">
              <iframe
                title={`Mapa de ubicación de ${demo.identity.brandName}`}
                src={demo.identity.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-44 w-full border-0 sm:h-48"
              />
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <a
                href={buildDemoWhatsAppUrl(
                  demo.identity.whatsappNumber,
                  demo.location.finalCtaWhatsAppMessage
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3 text-xs font-black text-white shadow-lg transition-colors hover:bg-[#1ebe5b] sm:w-auto"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>{demo.location.finalCtaButtonLabel}</span>
              </a>

              <a
                href={demo.identity.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-bold text-white hover:bg-white/20 sm:w-auto"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Ver en Maps</span>
              </a>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="min-w-0 space-y-3 lg:col-span-6">
            <h2 className="font-editorial text-2xl font-bold text-[#23140F] sm:text-3xl dark:text-white">
              Preguntas frecuentes
            </h2>
            {BAKERY_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="overflow-hidden rounded-2xl border border-amber-200/80 bg-white dark:border-white/10 dark:bg-[#1D1210]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left text-xs font-black text-[#23140F] sm:text-sm dark:text-white"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#7C3AED] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-amber-100 px-5 py-3.5 text-xs leading-relaxed text-[#5C3D2E] dark:border-white/10 dark:text-amber-100/80">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-amber-200/70 bg-white pt-8 pb-24 text-center text-xs text-[#6E4F40] lg:py-8 dark:border-white/10 dark:bg-[#140B08] dark:text-amber-100/65">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-bold text-[#23140F] dark:text-white">
            {demo.identity.brandName} · {demo.identity.shortAddress}
          </p>
          <p>{demo.identity.disclaimer}</p>
        </div>
      </footer>

      {/* Desktop Floating Right WhatsApp Button (hidden on mobile where Bottom Tab Bar lives) */}
      <a
        href={quickNavWa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Pedir por WhatsApp"
        className="fixed right-5 bottom-5 z-40 hidden items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-xs font-black text-white shadow-2xl shadow-[#25D366]/35 transition-transform hover:scale-105 hover:bg-[#1ebe5b] lg:inline-flex"
      >
        <WhatsAppIcon className="h-5 w-5 shrink-0" />
        <span>{demo.floating.desktopLabel}</span>
      </a>

      {/* Native Mobile App Bottom Tab Bar */}
      <nav
        aria-label="Navegación móvil de la app"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-violet-200/80 bg-[#FFFBF5]/95 backdrop-blur-lg pb-safe-nav lg:hidden dark:border-violet-400/20 dark:bg-[#140B08]/95"
      >
        <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
          <a
            href="#inicio"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-extrabold text-[#5C3D2E] transition-colors hover:bg-violet-50 hover:text-[#7C3AED] dark:text-amber-100/80 dark:hover:bg-white/5"
          >
            <Home className="h-4 w-4" />
            <span>Inicio</span>
          </a>

          <a
            href="#armar-caja"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-extrabold text-[#5C3D2E] transition-colors hover:bg-violet-50 hover:text-[#7C3AED] dark:text-amber-100/80 dark:hover:bg-white/5"
          >
            <Cookie className="h-4 w-4" />
            <span>Sabores</span>
          </a>

          <a
            href="#mi-caja-bandeja"
            className="relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-extrabold text-[#7C3AED] transition-colors hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-white/5"
          >
            <span className="relative inline-flex">
              <Gift className="h-4 w-4" />
              <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7C3AED] px-1 text-[9px] font-black text-white">
                {totalPicked}
              </span>
            </span>
            <span>Mi Caja</span>
          </a>

          <a
            href={boxOrderWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[#25D366] py-1.5 text-[10px] font-black text-white shadow-sm transition-colors hover:bg-[#1ebe5b]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Pedir</span>
          </a>
        </div>
      </nav>

      {/* Lightbox Modal for Real Cookie Photos */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-[#1D1210]"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Cerrar foto"
              className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxItem.image}
              alt={lightboxItem.alt}
              className="max-h-[70vh] w-full object-contain bg-[#140B08]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
              <div>
                <h3 className="font-display text-base font-black text-[#23140F] dark:text-white">
                  {lightboxItem.title}
                </h3>
                <p className="text-xs text-[#5C3D2E] dark:text-amber-100/75">
                  {lightboxItem.caption}
                </p>
              </div>
              {lightboxItem.servicePreset && (
                <button
                  type="button"
                  onClick={() => {
                    const preset = lightboxItem.servicePreset ?? 'samba';
                    setLightboxItem(null);
                    addFlavorToBox(preset, true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-black text-white hover:bg-[#6D28D9]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Sumar a mi caja</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
