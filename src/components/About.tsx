import { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, HeartHandshake, MapPin, Quote, Star } from 'lucide-react';
import type { DemoConfig } from '../types/demo';
import { BrandMark } from './Icons';

interface AboutProps {
  demo: DemoConfig;
}

function AnimatedStat({
  value,
  numericTarget,
  prefix,
  suffix,
  active,
}: {
  value: string;
  numericTarget: number | null;
  prefix: string;
  suffix: string;
  active: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active || numericTarget === null) return;

    let frameId = 0;
    const duration = 1100;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * numericTarget));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [active, numericTarget]);

  if (numericTarget === null) {
    return <span>{value}</span>;
  }

  return (
    <span>
      {prefix}
      {active ? count : numericTarget}
      {suffix}
    </span>
  );
}

export function About({ demo }: AboutProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="nosotros"
      ref={sectionRef}
      className="relative overflow-hidden bg-carbon py-20 text-white sm:py-24"
    >
      {/* Subtle Background Accent */}
      <div className="pointer-events-none absolute right-0 bottom-0 h-96 w-96 rounded-full bg-brand/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Authentic Photo OR Bespoke Authority Emblem Panel + Owner Quote */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-metallic shadow-2xl">
                {demo.about.workshopImage ? (
                  <img
                    src={demo.about.workshopImage}
                    alt={demo.about.workshopImageAlt}
                    className="aspect-4/3 w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="relative flex aspect-4/3 w-full flex-col items-center justify-center overflow-hidden p-8 text-center">
                    <div
                      className="pointer-events-none absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)',
                        backgroundSize: '26px 26px',
                      }}
                    />
                    <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-brand/20 blur-3xl" />
                    <div className="relative z-10 flex flex-col items-center">
                      <BrandMark
                        monogram={demo.identity.monogram}
                        accent={demo.theme.accent}
                        className="h-20 w-20 shadow-2xl"
                      />
                      <p className="mt-5 font-display text-2xl font-black tracking-tight text-white">
                        {demo.identity.shortName}
                        {demo.identity.shortNameAccentSuffix && (
                          <span className="text-brand">{demo.identity.shortNameAccentSuffix}</span>
                        )}
                      </p>
                      <p className="mt-1 text-xs font-bold tracking-widest text-neutral-300 uppercase">
                        “{demo.identity.slogan}”
                      </p>
                      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-carbon/80 px-3 py-1 text-xs font-bold text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span>{demo.identity.googleRating} Google</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-carbon/80 px-3 py-1 text-xs font-semibold text-neutral-200">
                          <MapPin className="h-3.5 w-3.5 text-brand" />
                          <span>{demo.identity.shortAddress}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Years Emblem Overlay */}
              <div className="absolute -top-4 -left-3 rounded-2xl border border-white/15 bg-brand px-4 py-3 text-white shadow-xl sm:-left-5">
                <div className="flex items-center gap-2.5">
                  <Award className="h-6 w-6 shrink-0" />
                  <div className="leading-tight">
                    <span className="block font-display text-xl font-black">
                      {demo.about.badgeTitle}
                    </span>
                    <span className="block text-[11px] font-semibold tracking-wider text-white/90 uppercase">
                      {demo.about.badgeSubtitle}
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating Real Owner Philosophy Quote */}
              <div className="relative z-10 mx-3 -mt-10 rounded-2xl border border-white/15 bg-metallic/95 p-5 shadow-2xl backdrop-blur-md sm:mx-6">
                <div className="flex items-start gap-3">
                  <Quote className="mt-0.5 h-6 w-6 shrink-0 text-brand" />
                  <div>
                    <p className="text-sm leading-relaxed font-medium text-neutral-100 italic">
                      “{demo.about.ownerQuote}”
                    </p>
                    <p className="mt-2 text-xs font-bold tracking-wide text-neutral-400 uppercase">
                      — Equipo {demo.identity.shortName}
                      {demo.identity.shortNameAccentSuffix ?? ''} · {demo.identity.slogan}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Trajectory Story & Animated Counters */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/15 px-4 py-1.5 text-xs font-extrabold tracking-widest text-brand uppercase">
              <HeartHandshake className="h-4 w-4" />
              <span>{demo.about.eyebrow}</span>
            </span>

            <h2 className="mt-5 font-display text-3xl leading-tight font-black tracking-tight text-white sm:text-4xl">
              {demo.about.titlePrefix}{' '}
              <span className="text-brand">{demo.about.titleAccent}</span> {demo.about.titleSuffix}
            </h2>

            <div className="mt-5 space-y-4 text-base leading-relaxed text-neutral-300">
              {demo.about.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Trust Bullet Highlights */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {demo.about.bulletPoints.map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm text-neutral-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            {/* Visual Counters */}
            <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {demo.about.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-metallic p-5 transition-colors hover:border-brand/50"
                >
                  <p className="font-display text-3xl font-black tracking-tight text-brand sm:text-4xl">
                    <AnimatedStat
                      value={stat.value}
                      numericTarget={stat.numericTarget}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                      active={inView}
                    />
                  </p>
                  <p className="mt-2 text-sm font-bold text-white">{stat.label}</p>
                  <p className="mt-1 text-xs leading-snug text-neutral-400">{stat.sublabel}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
