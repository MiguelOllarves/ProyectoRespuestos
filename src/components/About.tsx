import { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, HeartHandshake, Quote } from 'lucide-react';
import { ABOUT_STATS, BUSINESS } from '../data/business';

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

export function About() {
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
      <div className="pointer-events-none absolute right-0 bottom-0 h-96 w-96 rounded-full bg-toyota-red/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Authentic Workshop Photography + Owner Promise Quote */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-metallic shadow-2xl">
                <img
                  src="./images/workshop-toyota.jpg"
                  alt="Taller mecánico propio y mostrador de repuestos originales Toyota en TOYOROOSELVELT, C.A."
                  className="aspect-4/3 w-full object-cover"
                  loading="lazy"
                />
              </div>

              {/* 20 Years Emblem Overlay */}
              <div className="absolute -top-4 -left-3 rounded-2xl border border-white/15 bg-toyota-red px-4 py-3 text-white shadow-xl sm:-left-5">
                <div className="flex items-center gap-2.5">
                  <Award className="h-6 w-6 shrink-0" />
                  <div className="leading-tight">
                    <span className="block font-display text-xl font-black">20 Años</span>
                    <span className="block text-[11px] font-semibold tracking-wider text-white/90 uppercase">
                      En Av. Roosevelt
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating Real Owner Philosophy Quote */}
              <div className="relative z-10 mx-3 -mt-10 rounded-2xl border border-white/15 bg-metallic/95 p-5 shadow-2xl backdrop-blur-md sm:mx-6">
                <div className="flex items-start gap-3">
                  <Quote className="mt-0.5 h-6 w-6 shrink-0 text-toyota-red" />
                  <div>
                    <p className="text-sm leading-relaxed font-medium text-neutral-100 italic">
                      “Tendrá siempre las puertas abiertas; recuerde que aquí tiene su alianza de
                      confianza.”
                    </p>
                    <p className="mt-2 text-xs font-bold tracking-wide text-neutral-400 uppercase">
                      — Equipo {BUSINESS.shortName} · {BUSINESS.slogan}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 20-Year Trajectory Story & Animated Counters */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-toyota-red/40 bg-toyota-red/15 px-4 py-1.5 text-xs font-extrabold tracking-widest text-toyota-red uppercase">
              <HeartHandshake className="h-4 w-4" />
              <span>Sobre Nosotros · 20 Años de Trayectoria</span>
            </span>

            <h2 className="mt-5 font-display text-3xl leading-tight font-black tracking-tight text-white sm:text-4xl">
              20 años siendo <span className="text-toyota-red">“Tu mejor Alianza”</span> en la Av.
              Roosevelt.
            </h2>

            <div className="mt-5 space-y-4 text-base leading-relaxed text-neutral-300">
              <p>
                Durante dos décadas,{' '}
                <strong className="font-semibold text-white">{BUSINESS.brandName}</strong> se ha
                consolidado como el punto de referencia en Caracas para conductores y propietarios de
                vehículos Toyota que buscan{' '}
                <strong className="font-semibold text-white">
                  honestidad, repuestos 100% originales y respaldo mecánico real
                </strong>
                .
              </p>
              <p>
                Sabemos lo difícil que es encontrar un lugar de total confianza para tu vehículo. Por
                eso nuestro equipo ofrece un trato cercano, directo y familiar — asesorándote con
                conocimiento real para que compres exactamente lo que tu Toyota necesita y puedas
                instalarlo de inmediato en nuestro propio taller mecánico.
              </p>
            </div>

            {/* Trust Bullet Highlights */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                'Asesoramiento técnico honesto y personalizado',
                'Garantía directa en repuesto e instalación',
                'Stock constante para modelos Toyota en Venezuela',
                'Atención cercana y horario extendido hasta las 4:00 a.m.',
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm text-neutral-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-toyota-red" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            {/* Visual Counters */}
            <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {ABOUT_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-metallic p-5 transition-colors hover:border-toyota-red/50"
                >
                  <p className="font-display text-3xl font-black tracking-tight text-toyota-red sm:text-4xl">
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
