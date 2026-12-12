import { ArrowRight, CalendarCheck, CheckCircle2, ShieldCheck, Star, Wrench } from 'lucide-react';
import { BUSINESS, TOYOTA_MODELS, buildWhatsAppUrl, type ServiceOption } from '../data/business';
import { WhatsAppIcon } from './Icons';

interface HeroProps {
  onSelectQuotePreset: (preset: { model?: string; service?: ServiceOption }) => void;
}

export function Hero({ onSelectQuotePreset }: HeroProps) {
  const heroWhatsAppUrl = buildWhatsAppUrl(
    'Hola TOYOROOSELVELT, C.A. 👋 Vi su página web y quiero cotizar un repuesto original para mi Toyota.'
  );

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[#111111] pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20"
    >
      {/* Background Commercial Visual with High-Contrast Directional Scrims */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="./images/hero-toyota.jpg"
          alt="Vehículo Toyota en estudio profesional de Auto Repuestos Toyota Toyorooselvelt en Caracas"
          className="h-full w-full object-cover object-center opacity-55 lg:object-[72%_center] lg:opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/92 to-[#111111]/45 lg:via-[#111111]/85 lg:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-[#111111]/60" />
        {/* Subtle Precision Crimson Rim Glow */}
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#EB0A1E]/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          {/* Primary CRO Copy Column */}
          <div className="lg:col-span-7 xl:col-span-7">
            {/* Top Trust Badge */}
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-[#1E2229]/90 px-4 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md sm:text-sm">
              <span className="inline-flex items-center gap-1 text-amber-400">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{BUSINESS.googleRating} en Google</span>
              </span>
              <span className="text-white/30">•</span>
              <span className="text-neutral-200">20 Años de Experiencia en Caracas</span>
            </div>

            {/* H1 Headline */}
            <h1 className="mt-6 font-display text-3xl leading-[1.1] font-black tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
              Repuestos Toyota 100% Originales y Taller Mecánico en Caracas:{' '}
              <span className="text-[#EB0A1E]">Tu Mejor Alianza</span>.
            </h1>

            {/* Value Prop Subtitle */}
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              Olvídate de buscar pieza por pieza sin garantía. En{' '}
              <strong className="font-semibold text-white">TOYOROOSELVELT, C.A.</strong> encuentras
              variedad inmediata, asesoría experta, precios competitivos e instalación mecánica en
              un solo lugar en la <strong className="font-semibold text-white">Av. Roosevelt</strong>.
            </p>

            {/* Primary + Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a
                href={heroWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#EB0A1E] px-7 py-4 text-base font-bold text-white shadow-xl shadow-[#EB0A1E]/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#cc081a] active:translate-y-0"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span>Cotizar Repuesto por WhatsApp</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>

              <button
                type="button"
                onClick={() =>
                  onSelectQuotePreset({ service: 'Repuesto + Instalación en Taller' })
                }
                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-white/25 bg-[#1E2229]/75 px-6 py-4 text-base font-bold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/10"
              >
                <CalendarCheck className="h-5 w-5 text-[#EB0A1E]" />
                <span>Agendar Cita en Taller</span>
              </button>
            </div>

            {/* Micro-Social Proof */}
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-neutral-300">
              <div className="flex items-center gap-0.5" aria-label="Calificación 5 de 5 estrellas">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="font-medium text-neutral-200">
                Más de 20 años manteniendo los Toyota de Caracas rodando seguros.
              </p>
            </div>

            {/* Quick Value Pills */}
            <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#1E2229]/75 px-3.5 py-2.5 backdrop-blur-md">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#EB0A1E]" />
                <span className="text-xs font-semibold text-neutral-100">
                  Piezas 100% Originales
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#1E2229]/75 px-3.5 py-2.5 backdrop-blur-md">
                <Wrench className="h-5 w-5 shrink-0 text-[#EB0A1E]" />
                <span className="text-xs font-semibold text-neutral-100">
                  Taller Propio en el Sitio
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#1E2229]/75 px-3.5 py-2.5 backdrop-blur-md">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                <span className="text-xs font-semibold text-neutral-100">
                  Abierto hasta 4:00 a.m.
                </span>
              </div>
            </div>
          </div>

          {/* Right Side Floating Spec Card (Desktop Conversion Anchor) */}
          <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
            <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#111111]/85 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div>
                  <p className="text-[11px] font-bold tracking-widest text-[#EB0A1E] uppercase">
                    Disponibilidad Inmediata
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold text-white">
                    Av. Roosevelt, Caracas
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400 ring-1 ring-emerald-500/30">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Abierto
                </span>
              </div>

              <div className="mt-4 space-y-2.5 text-sm text-neutral-300">
                <div className="flex items-center justify-between">
                  <span>Horario extendido</span>
                  <span className="font-semibold text-white">Hasta las 4:00 a.m.</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>WhatsApp directo</span>
                  <a
                    href={heroWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#EB0A1E] hover:underline"
                  >
                    {BUSINESS.phoneDisplay}
                  </a>
                </div>
                <div className="flex items-center justify-between">
                  <span>Reputación Google</span>
                  <span className="font-semibold text-amber-400">★ 5.0 · Calidad y Precios</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectQuotePreset({ service: 'Solo Repuesto' })}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-[#EB0A1E]"
              >
                <span>Verificar stock para tu modelo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Toyota Models Quick-Quote Bar */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#1E2229]/85 p-4 backdrop-blur-md sm:mt-12 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="shrink-0">
              <p className="text-xs font-bold tracking-wider text-[#EB0A1E] uppercase">
                Stock Especializado Toyota
              </p>
              <p className="text-sm font-semibold text-white">
                Selecciona tu modelo para cotizar más rápido:
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {TOYOTA_MODELS.map((model) => (
                <button
                  key={model}
                  type="button"
                  onClick={() => onSelectQuotePreset({ model: `Toyota ${model}` })}
                  className="cursor-pointer rounded-lg border border-white/10 bg-[#111111]/80 px-3 py-1.5 text-xs font-semibold text-neutral-200 transition-all hover:border-[#EB0A1E] hover:bg-[#EB0A1E] hover:text-white"
                >
                  {model}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
