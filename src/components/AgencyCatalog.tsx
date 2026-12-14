import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  MapPin,
  MessageSquareText,
  Radar,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { DEMOS, NICHE_CATEGORIES } from '../data/demos';
import type { DemoConfig, NicheCategory } from '../types/demo';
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
  const [activeNiche, setActiveNiche] = useState<'Todos' | NicheCategory>('Todos');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'DEMOS PARA TI | Catálogo Multi-Demo CRO para Negocios Locales';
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
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-[#0B0D11] dark:text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-[#0B0D11]/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EB0A1E] text-white shadow-lg shadow-[#EB0A1E]/25">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-black tracking-tight text-slate-900 sm:text-base dark:text-white">
                DEMOS PARA <span className="text-[#EB0A1E]">TI</span>
              </p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                Catálogo Multi-Demo CRO · Landing pages listas para vender por WhatsApp
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 lg:inline-flex dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
              {DEMOS.length} Plantillas Activas · WhatsApp OG Propio
            </span>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => onNavigate('/canales')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-800 shadow-xs transition hover:border-amber-400 hover:bg-amber-100 sm:px-3.5 sm:text-sm dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
            >
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Canales Exitosos</span>
              <span className="sm:hidden">Canales</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/prospector')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#EB0A1E] px-3.5 py-2 text-xs font-extrabold text-white shadow-lg shadow-[#EB0A1E]/25 transition hover:bg-[#c80818] sm:px-4 sm:text-sm"
            >
              <Radar className="h-4 w-4" />
              <span>Prospector Masivo</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Hero Intro */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#EB0A1E]/25 bg-[#EB0A1E]/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#EB0A1E] uppercase dark:border-[#EB0A1E]/40 dark:bg-[#EB0A1E]/15">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Sistema Multi-Nicho · White Label</span>
          </span>
          <h1 className="mt-4 font-display text-3xl leading-tight font-black tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Demos independientes para cada <span className="text-[#EB0A1E]">negocio local</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-neutral-300">
            Cada enlace abre una landing page 100% dedicada a ese negocio con su propia paleta de
            colores, formulario a WhatsApp y{' '}
            <strong className="text-slate-900 dark:text-white">
              tarjeta de vista previa propia en WhatsApp
            </strong>{' '}
            — sin mezclar nombres ni marcas de otros clientes.
          </p>
        </div>

        {/* Niche Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {(['Todos', ...NICHE_CATEGORIES] as const).map((niche) => {
            const active = activeNiche === niche;
            return (
              <button
                key={niche}
                type="button"
                onClick={() => setActiveNiche(niche)}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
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
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDemos.map((demo) => {
            const path = getDemoPath(demo);
            const fullUrl = `${origin}${path}`;
            const linkCopyKey = `link-${demo.slug}`;
            const pitchCopyKey = `pitch-${demo.slug}`;

            return (
              <article
                key={demo.slug}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/5 dark:border-white/10 dark:bg-[#141820] dark:shadow-xl dark:hover:border-white/25"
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
                </div>
              </article>
            );
          })}
        </div>

        {/* Fast Workflow Box for Adding Unlimited New Clients */}
        <section className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#141820] dark:shadow-none">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest text-[#EB0A1E] uppercase">
                <MessageSquareText className="h-4 w-4" />
                <span>Escala a 50+ negocios sin empezar de cero</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-black text-slate-900 sm:text-2xl dark:text-white">
                Cómo agregar un cliente nuevo en 3 minutos
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-neutral-300">
                Duplica cualquier archivo en{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-900 dark:bg-white/10 dark:text-white">
                  src/data/demos/
                </code>
                , cambia el{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-900 dark:bg-white/10 dark:text-white">
                  slug
                </code>
                , nombre, WhatsApp, colores y reseñas, regístralo en{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-900 dark:bg-white/10 dark:text-white">
                  src/data/demos/index.ts
                </code>{' '}
                y haz{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-900 dark:bg-white/10 dark:text-white">
                  git push
                </code>
                . Al compilar, Vercel genera automáticamente su propia URL{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-900 dark:bg-white/10 dark:text-white">
                  /demo/tu-cliente
                </code>{' '}
                con su título e imagen propios para WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/demo/toyorooselvelt')}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-900 transition-colors hover:border-[#EB0A1E] hover:bg-[#EB0A1E] hover:text-white dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              <span>Ver Demo Destacada (Automotriz)</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
