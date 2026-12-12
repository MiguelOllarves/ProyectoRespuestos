import { ArrowRight, CalendarCheck, CheckCircle2, ShieldCheck, Star, Wrench } from 'lucide-react';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { WhatsAppIcon } from './Icons';

interface HeroProps {
  demo: DemoConfig;
  onSelectQuotePreset: (preset: { item?: string; service?: string }) => void;
}

export function Hero({ demo, onSelectQuotePreset }: HeroProps) {
  const heroWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.hero.primaryCtaWhatsAppMessage
  );

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-carbon pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20"
    >
      {/* Background Visual (Commercial Photo OR Precision Architectural Dark Canvas) */}
      <div className="pointer-events-none absolute inset-0">
        {demo.hero.heroImage ? (
          <>
            <img
              src={demo.hero.heroImage}
              alt={demo.hero.heroImageAlt}
              className="h-full w-full object-cover object-center opacity-55 lg:object-[72%_center] lg:opacity-80"
            />
            <div className="absolute inset-0 bg-linear-to-r from-carbon via-carbon/92 to-carbon/45 lg:via-carbon/85 lg:to-transparent" />
            <div className="absolute inset-0 bg-linear-to-t from-carbon via-transparent to-carbon/60" />
          </>
        ) : (
          <>
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.22) 1px, transparent 0)',
                backgroundSize: '32px 32px',
              }}
            />
            <div className="absolute top-1/4 right-10 h-96 w-96 rounded-full bg-brand/20 blur-3xl" />
            <div className="absolute inset-0 bg-linear-to-t from-carbon via-transparent to-carbon/70" />
          </>
        )}
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-brand/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          {/* Primary CRO Copy Column */}
          <div className="lg:col-span-7">
            {/* Top Trust Badge */}
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-metallic/90 px-4 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md sm:text-sm">
              <span className="inline-flex items-center gap-1 text-amber-400">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{demo.identity.googleRating} en Google</span>
              </span>
              <span className="text-white/30">•</span>
              <span className="text-neutral-200">{demo.hero.badgeExtra}</span>
            </div>

            {/* H1 Headline */}
            <h1 className="mt-6 font-display text-3xl leading-[1.1] font-black tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
              {demo.hero.headlinePrefix}{' '}
              <span className="text-brand">{demo.hero.headlineAccent}</span>.
            </h1>

            {/* Value Prop Subtitle */}
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              {demo.hero.subtitleBeforeBrand}{' '}
              <strong className="font-semibold text-white">
                {demo.identity.shortName}
                {demo.identity.shortNameAccentSuffix ?? ''}
              </strong>{' '}
              {demo.hero.subtitleAfterBrand}{' '}
              <strong className="font-semibold text-white">{demo.hero.subtitleLocation}</strong>.
            </p>

            {/* Primary + Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a
                href={heroWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-brand px-7 py-4 text-base font-bold text-white shadow-xl shadow-brand/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-hover active:translate-y-0"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span>{demo.hero.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>

              <button
                type="button"
                onClick={() =>
                  onSelectQuotePreset({ service: demo.hero.secondaryCtaPresetService })
                }
                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-white/25 bg-metallic/75 px-6 py-4 text-base font-bold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/10"
              >
                <CalendarCheck className="h-5 w-5 text-brand" />
                <span>{demo.hero.secondaryCtaLabel}</span>
              </button>
            </div>

            {/* Micro-Social Proof */}
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-neutral-300">
              <div className="flex items-center gap-0.5" aria-label="Calificación 5 de 5 estrellas">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="font-medium text-neutral-200">{demo.hero.microProof}</p>
            </div>

            {/* Quick Value Pills */}
            <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-metallic/75 px-3.5 py-2.5 backdrop-blur-md">
                <ShieldCheck className="h-5 w-5 shrink-0 text-brand" />
                <span className="text-xs font-semibold text-neutral-100">
                  {demo.hero.quickValuePills[0]}
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-metallic/75 px-3.5 py-2.5 backdrop-blur-md">
                <Wrench className="h-5 w-5 shrink-0 text-brand" />
                <span className="text-xs font-semibold text-neutral-100">
                  {demo.hero.quickValuePills[1]}
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-metallic/75 px-3.5 py-2.5 backdrop-blur-md">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                <span className="text-xs font-semibold text-neutral-100">
                  {demo.hero.quickValuePills[2]}
                </span>
              </div>
            </div>
          </div>

          {/* Right Side Floating Spec Card (Desktop Conversion Anchor) */}
          <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
            <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-carbon/85 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div>
                  <p className="text-[11px] font-bold tracking-widest text-brand uppercase">
                    {demo.hero.specCard.eyebrow}
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold text-white">
                    {demo.identity.shortAddress}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400 ring-1 ring-emerald-500/30">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  {demo.hero.specCard.statusLabel}
                </span>
              </div>

              <div className="mt-4 space-y-2.5 text-sm text-neutral-300">
                <div className="flex items-center justify-between gap-2">
                  <span>{demo.hero.specCard.hoursLabel}</span>
                  <span className="font-semibold text-white">{demo.hero.specCard.hoursValue}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>WhatsApp directo</span>
                  <a
                    href={heroWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-brand hover:underline"
                  >
                    {demo.identity.phoneDisplay}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Reputación Google</span>
                  <span className="font-semibold text-amber-400">
                    {demo.hero.specCard.ratingHighlight}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSelectQuotePreset({ service: demo.hero.specCard.ctaPresetService })
                }
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-brand"
              >
                <span>{demo.hero.specCard.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Quick-Quote Chips Bar */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-metallic/85 p-4 backdrop-blur-md sm:mt-12 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="shrink-0">
              <p className="text-xs font-bold tracking-wider text-brand uppercase">
                {demo.hero.quickChips.eyebrow}
              </p>
              <p className="text-sm font-semibold text-white">{demo.hero.quickChips.prompt}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {demo.hero.quickChips.items.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() =>
                    onSelectQuotePreset({
                      item: `${demo.hero.quickChips.prefix ?? ''}${item}`,
                    })
                  }
                  className="cursor-pointer rounded-lg border border-white/10 bg-carbon/80 px-3 py-1.5 text-xs font-semibold text-neutral-200 transition-all hover:border-brand hover:bg-brand hover:text-white"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
