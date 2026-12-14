import {
  ArrowUpRight,
  Award,
  Check,
  Clock,
  Compass,
  Flame,
  Heart,
  PackageCheck,
  Scissors,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Utensils,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  buildDemoWhatsAppUrl,
  type DemoConfig,
  type ServiceIconName,
} from '../types/demo';
import { WhatsAppIcon } from './Icons';

interface ServicesProps {
  demo: DemoConfig;
  onSelectQuotePreset: (preset: { service?: string; detail?: string }) => void;
}

function ServiceIcon({ name }: { name: ServiceIconName }) {
  switch (name) {
    case 'shield':
      return <ShieldCheck className="h-6 w-6" />;
    case 'wrench':
      return <Wrench className="h-6 w-6" />;
    case 'compass':
      return <Compass className="h-6 w-6" />;
    case 'clock':
      return <Clock className="h-6 w-6" />;
    case 'sparkles':
      return <Sparkles className="h-6 w-6" />;
    case 'heart':
      return <Heart className="h-6 w-6" />;
    case 'zap':
      return <Zap className="h-6 w-6" />;
    case 'award':
      return <Award className="h-6 w-6" />;
    case 'flame':
      return <Flame className="h-6 w-6" />;
    case 'scissors':
      return <Scissors className="h-6 w-6" />;
    case 'snowflake':
      return <Snowflake className="h-6 w-6" />;
    case 'utensils':
      return <Utensils className="h-6 w-6" />;
  }
}

export function Services({ demo, onSelectQuotePreset }: ServicesProps) {
  const matrixWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.services.matrix.whatsappMessage
  );

  return (
    <section
      id="servicios"
      className="bg-white py-20 text-slate-900 sm:py-24 dark:bg-carbon dark:text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-brand uppercase">
            {demo.services.eyebrow}
          </span>
          <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] dark:text-white">
            {demo.services.titlePrefix}{' '}
            <span className="text-brand">{demo.services.titleAccent}</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-300">
            {demo.services.subtitle}
          </p>
        </div>

        {/* 4 Core Value Proposition Cards */}
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {demo.services.cards.map((service) => (
            <article
              key={service.id}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-[#F9FAFB] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:bg-white hover:shadow-xl hover:shadow-black/5 dark:border-white/10 dark:bg-metallic dark:hover:bg-metallic/90 ${
                service.image ? '' : 'p-6'
              }`}
            >
              {service.image ? (
                <div>
                  <div className="relative aspect-4/3 w-full overflow-hidden bg-carbon">
                    <img
                      src={service.image}
                      alt={service.imageAlt ?? service.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent" />
                    <div className="absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-carbon/90 text-white ring-1 ring-white/20 backdrop-blur-sm transition-colors duration-300 group-hover:bg-brand">
                      <ServiceIcon name={service.iconName} />
                    </div>
                    <span className="absolute top-3 right-3 rounded-full bg-black/75 px-3 py-1 text-[11px] font-bold text-white ring-1 ring-white/15 backdrop-blur-sm">
                      {service.badge}
                    </span>
                  </div>

                  <div className="px-6 pt-5">
                    <h3 className="font-display text-lg leading-snug font-extrabold text-slate-900 dark:text-white">
                      {service.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                      {service.description}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-neutral-200/80 pt-4 dark:border-white/10">
                      {service.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white transition-colors duration-300 group-hover:bg-brand dark:bg-carbon">
                      <ServiceIcon name={service.iconName} />
                    </div>
                    <span className="rounded-full bg-slate-200/80 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-white/10 dark:text-neutral-200">
                      {service.badge}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg leading-snug font-extrabold text-slate-900 dark:text-white">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                    {service.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-neutral-200/80 pt-4 dark:border-white/10">
                    {service.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className={service.image ? 'px-6 pt-5 pb-6' : 'pt-6'}>
                <button
                  type="button"
                  onClick={() => onSelectQuotePreset({ service: service.servicePreset })}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-brand transition-colors hover:text-slate-900 dark:hover:text-white"
                >
                  <span>{service.ctaText}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* High-Conversion Categories Matrix */}
        <div className="mt-14 overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 text-white shadow-xl dark:border-white/10 dark:bg-obsidian dark:shadow-2xl">
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/15 px-3.5 py-1 text-xs font-bold tracking-wider text-brand uppercase">
                <PackageCheck className="h-4 w-4" />
                <span>{demo.services.matrix.badge}</span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-black tracking-tight sm:text-3xl">
                {demo.services.matrix.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                {demo.services.matrix.subtitle}
              </p>
              <a
                href={matrixWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand/25 transition-all hover:bg-brand-hover sm:w-auto"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>{demo.services.matrix.whatsappCtaLabel}</span>
              </a>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
              {demo.services.matrix.categories.map((category) => (
                <button
                  key={category.title}
                  type="button"
                  onClick={() =>
                    onSelectQuotePreset({
                      service: demo.services.matrix.defaultServicePreset,
                      detail: `${demo.services.matrix.detailPrefix} ${category.title}: `,
                    })
                  }
                  className="group cursor-pointer rounded-2xl border border-white/10 bg-metallic p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/70 hover:bg-white/10"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-sm font-bold text-white group-hover:text-brand">
                      {category.title}
                    </h4>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-500 transition-colors group-hover:text-brand" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-400">{category.items}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
