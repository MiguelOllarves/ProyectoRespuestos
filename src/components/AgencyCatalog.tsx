import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Layers,
  MapPin,
  Radar,
  Scissors,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { DEMOS, NICHE_CATEGORIES } from '../data/demos';
import {
  LANDING_OFFER_DEPOSIT_USD,
  LANDING_OFFER_INCLUDED,
  LANDING_OFFER_PRICE_USD,
  LANDING_OFFER_SCOPE_NOTE,
  LANDING_OFFER_SCOPE_TITLE,
} from '../data/landingOffer';
import { useBcvRate } from '../hooks/useBcvRate';
import type { DemoConfig, NicheCategory } from '../types/demo';
import { formatBs } from '../utils/bcvRate';
import { appendSourceParam, buildOmnichannelPitch } from '../utils/crmStore';
import { openAppSystemModal } from '../utils/pwaManager';
import { AgencyMobileBottomNav } from './AgencyMobileBottomNav';
import { BrandMark, WhatsAppIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

interface AgencyCatalogProps {
  onNavigate: (path: string) => void;
}

function getDemoPath(demo: DemoConfig): string {
  return `/demo/${demo.slug}`;
}

function buildSalesPitch(demo: DemoConfig, fullUrl: string): string {
  const brand = `${demo.identity.shortName}${demo.identity.shortNameAccentSuffix ?? ''}`;
  return [
    `Buenas tardes, equipo de ${brand} 👋`,
    ``,
    `Vi sus reseñas de ${demo.identity.googleRating}⭐ en Google y su trayectoria en ${demo.identity.shortAddress}, y como desarrollador web les diseñé esta muestra funcional lista para que más clientes de Caracas les escriban y agenden directo a su WhatsApp:`,
    ``,
    `👉 ${fullUrl}`,
    ``,
    `Ya funciona al 100% desde el teléfono, conecta directo con WhatsApp e incluye formulario rápido, reseñas y ubicación. Si les gusta cómo quedó, podemos activarla con su propio dominio y personalizar cualquier detalle. ¿Qué les parece?`,
  ].join('\n');
}

export function AgencyCatalog({ onNavigate }: AgencyCatalogProps) {
  const { rate: bcvRate } = useBcvRate();
  const [activeNiche, setActiveNiche] = useState<'Todos' | NicheCategory>('Todos');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'DEMOS PARA TI | Landing Pages para Negocios Locales — $150 Pago Único';
  }, []);

  const filteredDemos =
    activeNiche === 'Todos' ? DEMOS : DEMOS.filter((demo) => demo.niche === activeNiche);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://demos-para-ti.vercel.app';

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-[#0B0D11] dark:text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/92 backdrop-blur-md dark:border-white/10 dark:bg-[#0B0D11]/92">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EB0A1E] text-white shadow-lg shadow-[#EB0A1E]/25 sm:h-10 sm:w-10">
              <Layers className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-black tracking-tight text-slate-900 sm:text-base dark:text-white">
                DEMOS PARA <span className="text-[#EB0A1E]">TI</span>
              </p>
              <p className="hidden truncate text-[11px] font-medium text-slate-500 sm:block dark:text-neutral-400">
                Landing Pages para Negocios Locales · Listas en 24–48h · $150 Pago Único
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 lg:inline-flex dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
              {DEMOS.length} Modelos · ${LANDING_OFFER_PRICE_USD} Pago Único ({formatBs(LANDING_OFFER_PRICE_USD, bcvRate)} BCV)
            </span>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => onNavigate('/canales')}
              className="hidden cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-extrabold text-amber-800 shadow-xs transition hover:border-amber-400 hover:bg-amber-100 md:inline-flex dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Canales Exitosos</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/prospector')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#EB0A1E] px-3 py-2 text-xs font-extrabold text-white shadow-lg shadow-[#EB0A1E]/25 transition hover:bg-[#c80818] sm:gap-2 sm:px-4 sm:text-sm"
            >
              <Radar className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">Vender</span>
              <span className="hidden sm:inline">🚀 Vender Ahora (Modo Fácil)</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 sm:pt-14 md:pb-16 lg:px-8">
        {/* Hero Intro */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#EB0A1E]/25 bg-[#EB0A1E]/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#EB0A1E] uppercase dark:border-[#EB0A1E]/40 dark:bg-[#EB0A1E]/15">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Páginas Web Listas en 24h · Sin Mensualidades</span>
          </span>
          <h1 className="mt-4 font-display text-3xl leading-tight font-black tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Una página web profesional para tu <span className="text-[#EB0A1E]">negocio local</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-neutral-300">
            Mira ejemplos reales funcionando. Cada página abre rápido en el teléfono, muestra tu
            ubicación en Google Maps, tus reseñas y lleva a los clientes{' '}
            <strong className="text-slate-900 dark:text-white">
              directo a tu WhatsApp listos para comprar
            </strong>
            .
          </p>
        </div>

        {/* Featured Web-App Product: BARBER OFFICE PRO */}
        <section className="mt-8 rounded-3xl border border-blue-200 bg-linear-to-r from-blue-50 via-white to-sky-50/80 p-5 shadow-sm sm:p-6 dark:border-[#4F7CF7]/30 dark:from-[#12192A] dark:via-[#141820] dark:to-[#111B2E]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#4F7CF7] px-3 py-1 text-[11px] font-black tracking-wide text-white uppercase">
                <Scissors className="h-3.5 w-3.5" />
                <span>Suite SaaS Multi-Sucursal · 4 Roles</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-black text-slate-900 sm:text-2xl dark:text-white">
                BARBER OFFICE PRO: El software administrativo profesional para barberías
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                Métricas diarias/semanales/mensuales, turnos en cola en vivo, inventario retail
                (pomadas, refrescos y chucherías), Caja con <strong>Pago Móvil / Efectivo / Cortesías (50% barbero)</strong>, notas de servicio imprimibles, recordatorios WhatsApp y control multi-sucursal (<code className="rounded bg-blue-100 px-1.5 py-0.5 text-[#3B68E8] dark:bg-white/10 dark:text-blue-300">/barber-hq</code>).
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('/barber-hq')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#4F7CF7] px-5 py-3 font-display text-xs font-black text-white shadow-lg shadow-[#4F7CF7]/25 transition-all hover:-translate-y-0.5 hover:bg-[#3B68E8] sm:text-sm"
              >
                <Scissors className="h-4 w-4 shrink-0" />
                <span>Abrir BARBER OFFICE PRO</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => void copyText('barber-hq-link', `${origin}/barber-hq`)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:border-[#4F7CF7] dark:border-white/15 dark:bg-[#0E1219] dark:text-slate-200"
              >
                {copiedId === 'barber-hq-link' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Link copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar link</span>
                  </>
                )}
              </button>

              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  `¡Hola! Te presento BARBER OFFICE PRO — El software administrativo profesional para barberías (agenda, turnos en cola, inventario, caja con notas imprimibles, cortesías, WhatsApp y multi-sucursal): 👉 ${origin}/barber-hq`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-[#25D366] px-4 py-3 text-xs font-black text-white shadow-sm hover:bg-[#1ebe5b]"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Enviar por WA</span>
              </a>
            </div>
          </div>
        </section>

        {/* Niche Filter Pills (swipeable on mobile) */}
        <div className="no-scrollbar mt-6 flex w-full max-w-full flex-nowrap gap-2 overflow-x-auto pb-1 sm:mt-8 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {(['Todos', ...NICHE_CATEGORIES] as const).map((niche) => {
            const active = activeNiche === niche;
            return (
              <button
                key={niche}
                type="button"
                onClick={() => setActiveNiche(niche)}
                className={`shrink-0 cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                  active
                    ? 'bg-[#EB0A1E] text-white shadow-lg shadow-[#EB0A1E]/25'
                    : 'border border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-[#151921] dark:text-neutral-300 dark:shadow-none dark:hover:border-white/25 dark:hover:bg-[#151921] dark:hover:text-white'
                }`}
              >
                {niche}
              </button>
            );
          })}
        </div>

        {/* Demos Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDemos.map((demo) => {
            const path = getDemoPath(demo);
            const fullUrl = `${origin}${path}`;
            const linkCopyKey = `link-${demo.slug}`;
            const pitchCopyKey = `pitch-${demo.slug}`;

            return (
              <article
                key={demo.slug}
                className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/5 dark:border-white/10 dark:bg-[#141820] dark:shadow-xl dark:hover:border-white/25"
              >
                {/* Brand Color Top Strip & Preview Header */}
                <div>
                  <div
                    className="h-2 w-full"
                    style={{ backgroundColor: demo.theme.accent }}
                  />
                  <div
                    className="relative overflow-hidden border-b border-slate-200/80 p-6 dark:border-white/10"
                    style={{ backgroundColor: demo.theme.bg }}
                  >
                    {demo.hero.heroImage && (
                      <>
                        <img
                          src={demo.hero.heroImage}
                          alt={demo.hero.heroImageAlt}
                          loading="lazy"
                          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/60 to-black/40" />
                      </>
                    )}
                    <div
                      className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full opacity-25 blur-2xl"
                      style={{ backgroundColor: demo.theme.accent }}
                    />
                    <div className="relative flex items-start justify-between gap-3">
                      <BrandMark
                        monogram={demo.identity.monogram}
                        accent={demo.theme.accent}
                        niche={demo.niche}
                        category={demo.identity.category}
                        className="h-12 w-12 shrink-0"
                      />
                      <span className="rounded-full border border-white/15 bg-black/25 px-3 py-1 text-[11px] font-bold text-neutral-100 backdrop-blur-xs">
                        {demo.niche}
                      </span>
                    </div>

                    <h2 className="relative mt-4 font-display text-lg font-black tracking-tight text-white">
                      {demo.identity.shortName}
                      {demo.identity.shortNameAccentSuffix && (
                        <span style={{ color: demo.theme.accent }}>
                          {demo.identity.shortNameAccentSuffix}
                        </span>
                      )}
                    </h2>
                    <p className="relative mt-1 text-xs font-medium text-neutral-200">
                      “{demo.identity.slogan}”
                    </p>

                    <div className="relative mt-4 flex flex-wrap items-center gap-3 text-xs text-neutral-200">
                      <span className="inline-flex items-center gap-1 text-amber-400">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span>{demo.identity.googleRating}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" style={{ color: demo.theme.accent }} />
                        <span>{demo.identity.shortAddress}</span>
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-6">
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-neutral-300">
                      {demo.nicheTagline}
                    </p>

                    {/* Route & Palette Swatches */}
                    <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/8 dark:bg-[#0E1117]">
                      <code className="truncate font-mono text-slate-700 dark:text-neutral-300">
                        {path}
                      </code>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          title={`Acento ${demo.theme.accent}`}
                          className="h-3.5 w-3.5 rounded-full ring-1 ring-slate-300 dark:ring-white/25"
                          style={{ backgroundColor: demo.theme.accent }}
                        />
                        <span
                          title={`Fondo ${demo.theme.bg}`}
                          className="h-3.5 w-3.5 rounded-full ring-1 ring-slate-300 dark:ring-white/25"
                          style={{ backgroundColor: demo.theme.bg }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2.5 px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => onNavigate(path)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 font-display text-sm font-extrabold text-white shadow-lg transition-all hover:brightness-110"
                    style={{ backgroundColor: demo.theme.accent }}
                  >
                    <span>Abrir Demo Completa</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(linkCopyKey, fullUrl)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-white/15 dark:bg-[#1C222D] dark:text-neutral-100 dark:hover:border-white/35 dark:hover:bg-white/10"
                    >
                      {copiedId === linkCopyKey ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-600 dark:text-emerald-400">¡Link copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar Link</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => copyText(pitchCopyKey, buildSalesPitch(demo, fullUrl))}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 px-3 py-2.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-[#25D366]/20 dark:border-[#25D366]/35 dark:bg-[#25D366]/12 dark:text-[#25D366]"
                    >
                      {copiedId === pitchCopyKey ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>¡Texto listo!</span>
                        </>
                      ) : (
                        <>
                          <WhatsAppIcon className="h-3.5 w-3.5" />
                          <span>Mensaje Venta</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Quick Social Share Strip (?src= tracked) */}
                  <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                    <a
                      href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                        buildOmnichannelPitch({
                          platform: 'whatsapp',
                          businessName: demo.identity.brandName,
                          previewUrl: fullUrl,
                          nicheLabel: demo.niche,
                        })
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Compartir demo por WhatsApp"
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2 py-1.5 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                    >
                      <WhatsAppIcon className="h-3 w-3 shrink-0" />
                      <span>WA</span>
                    </a>
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                        appendSourceParam(fullUrl, 'facebook')
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Compartir demo en Facebook"
                      className="inline-flex items-center justify-center rounded-lg border border-blue-200 bg-blue-50/70 px-2 py-1.5 text-[10px] font-bold text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300"
                    >
                      <span>📘 FB</span>
                    </a>
                    <a
                      href={`https://t.me/share/url?url=${encodeURIComponent(
                        appendSourceParam(fullUrl, 'telegram')
                      )}&text=${encodeURIComponent(`${demo.identity.brandName} — Vista previa web`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Compartir demo por Telegram"
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-sky-200 bg-sky-50/70 px-2 py-1.5 text-[10px] font-bold text-sky-700 hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300"
                    >
                      <Send className="h-2.5 w-2.5 shrink-0" />
                      <span>TG</span>
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                        buildOmnichannelPitch({
                          platform: 'x',
                          businessName: demo.identity.brandName,
                          previewUrl: fullUrl,
                          nicheLabel: demo.niche,
                        })
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Compartir demo en X / Twitter"
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-100 px-2 py-1.5 text-[10px] font-bold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                    >
                      <span>✖️ X</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Commercial Offer Section ($150 Pago Único · Precio Único) */}
        <section className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Pago único · Precio único · Sin mensualidades</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-black text-slate-900 sm:text-3xl dark:text-white">
                ¿Quieres una landing page así para tu negocio hoy?
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-neutral-300">
                Personalizamos cualquiera de estos diseños con tus fotos reales, tu logo, tus
                precios y tus botones directos a WhatsApp en menos de 24 a 48 horas.
              </p>

              {/* Single $150 Fixed-Price Landing Card */}
              <div className="mt-6 rounded-2xl border-2 border-emerald-500/40 bg-emerald-50/40 p-5 sm:p-6 dark:border-emerald-500/40 dark:bg-[#0E161B]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200/80 pb-4 dark:border-emerald-500/20">
                  <div>
                    <span className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-black tracking-wide text-white uppercase">
                      Landing Page Sencilla · Precio Único
                    </span>
                    <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
                      <span className="font-display text-4xl font-black tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                        ${LANDING_OFFER_PRICE_USD}
                      </span>
                      <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                        pago único · precio único
                      </span>
                    </div>
                  </div>
                  <span className="rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-extrabold text-emerald-800 shadow-2xs dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-300">
                    ≈ {formatBs(LANDING_OFFER_PRICE_USD, bcvRate)} BCV
                  </span>
                </div>

                <p className="mt-4 text-xs font-black tracking-wide text-slate-800 uppercase dark:text-slate-200">
                  Todo lo que incluye tu web por tan solo ${LANDING_OFFER_PRICE_USD}:
                </p>

                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {LANDING_OFFER_INCLUDED.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Scope disclaimer: DB / Login / Custom features */}
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-extrabold text-amber-900 dark:text-amber-300">
                    {LANDING_OFFER_SCOPE_TITLE}
                  </p>
                  <p className="mt-1 text-amber-900/90 dark:text-amber-100/90">
                    {LANDING_OFFER_SCOPE_NOTE}
                  </p>
                </div>
              </div>

              <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Pago Móvil (BCV) · Binance USDT · Zelle · Empiezas con el 50% ($
                  {LANDING_OFFER_DEPOSIT_USD}) y el resto al entregar
                </span>
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 lg:w-72">
              <a
                href={`https://api.whatsapp.com/send?phone=584145176772&text=${encodeURIComponent(
                  `Hola 👋 Vi DEMOS PARA TI y quiero pedir mi landing page sencilla por $${LANDING_OFFER_PRICE_USD} pago único.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-4 font-display text-sm font-black text-white shadow-lg shadow-[#25D366]/25 transition-all hover:-translate-y-0.5 hover:bg-[#1ebe5b]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Pedir mi web (${LANDING_OFFER_PRICE_USD} pago único)</span>
              </a>

              <a
                href={`https://api.whatsapp.com/send?phone=584145176772&text=${encodeURIComponent(
                  'Hola 👋 Necesito cotizar un proyecto web más avanzado (con base de datos, login de usuarios o funciones a medida).'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3 text-xs font-extrabold text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-200 dark:hover:bg-amber-500/20"
              >
                <span>Cotizar proyecto con BD / Login</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>

              <button
                type="button"
                onClick={() => onNavigate('/prospector')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-xs font-extrabold text-slate-800 transition-colors hover:border-[#EB0A1E] hover:bg-[#EB0A1E] hover:text-white dark:border-white/15 dark:bg-white/5 dark:text-white"
              >
                <span>⚡ Crear demo en 10 seg</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Footer: PWA Install, Cookies & Cache, Privacy & Terms */}
        <footer className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 pt-8 text-xs text-slate-500 sm:flex-row dark:border-white/10 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            DEMOS PARA TI · Aplicaciones Web Móviles (PWA) para Negocios Locales
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openAppSystemModal('pwa')}
              className="cursor-pointer font-bold text-sky-700 hover:underline dark:text-sky-300"
            >
              📱 Instalar como App
            </button>
            <button
              type="button"
              onClick={() => openAppSystemModal('cookies')}
              className="cursor-pointer font-bold hover:text-slate-900 hover:underline dark:hover:text-white"
            >
              🍪 Cookies y Caché
            </button>
            <button
              type="button"
              onClick={() => openAppSystemModal('privacy')}
              className="cursor-pointer font-bold hover:text-slate-900 hover:underline dark:hover:text-white"
            >
              🔒 Privacidad
            </button>
            <button
              type="button"
              onClick={() => openAppSystemModal('terms')}
              className="cursor-pointer font-bold hover:text-slate-900 hover:underline dark:hover:text-white"
            >
              📄 Términos
            </button>
          </div>
        </footer>
      </main>
      <AgencyMobileBottomNav active="catalog" onNavigate={onNavigate} />
    </div>
  );
}
