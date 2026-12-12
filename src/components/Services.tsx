import {
  ArrowUpRight,
  Check,
  Clock,
  Compass,
  PackageCheck,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  PARTS_CATEGORIES,
  SERVICES,
  buildWhatsAppUrl,
  type ServiceItem,
  type ServiceOption,
} from '../data/business';
import { WhatsAppIcon } from './Icons';

interface ServicesProps {
  onSelectQuotePreset: (preset: { service?: ServiceOption; detail?: string }) => void;
}

function ServiceIcon({ name }: { name: ServiceItem['iconName'] }) {
  switch (name) {
    case 'shield':
      return <ShieldCheck className="h-6 w-6" />;
    case 'wrench':
      return <Wrench className="h-6 w-6" />;
    case 'compass':
      return <Compass className="h-6 w-6" />;
    case 'clock':
      return <Clock className="h-6 w-6" />;
  }
}

export function Services({ onSelectQuotePreset }: ServicesProps) {
  const partsWhatsAppUrl = buildWhatsAppUrl(
    'Hola TOYOROOSELVELT, C.A. 👋 Quiero consultar disponibilidad y precio de un repuesto original Toyota.'
  );

  return (
    <section id="servicios" className="bg-white py-20 text-[#111111] sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#EB0A1E]/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#EB0A1E] uppercase">
            Servicios y Diferenciales
          </span>
          <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-[#111111] sm:text-4xl lg:text-[2.6rem]">
            Todo lo que tu Toyota necesita,{' '}
            <span className="text-[#EB0A1E]">en un solo lugar</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-600 sm:text-lg">
            Combinamos inventario genuino Toyota, conocimiento técnico real y taller mecánico propio
            para que salgas rodando seguro sin dar vueltas por Caracas.
          </p>
        </div>

        {/* 4 Core Value Proposition Cards */}
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service) => (
            <article
              key={service.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-neutral-200 bg-[#F9FAFB] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#EB0A1E]/40 hover:bg-white hover:shadow-xl hover:shadow-black/5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#111111] text-white transition-colors duration-300 group-hover:bg-[#EB0A1E]">
                    <ServiceIcon name={service.iconName} />
                  </div>
                  <span className="rounded-full bg-[#1E2229]/5 px-2.5 py-1 text-[11px] font-bold text-[#1E2229]">
                    {service.badge}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-lg leading-snug font-extrabold text-[#111111]">
                  {service.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  {service.description}
                </p>

                <ul className="mt-5 space-y-2 border-t border-neutral-200/80 pt-4">
                  {service.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs font-semibold text-neutral-700"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EB0A1E]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectQuotePreset({ service: service.servicePreset })}
                className="mt-6 inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-[#EB0A1E] transition-colors hover:text-[#111111]"
              >
                <span>{service.ctaText}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </article>
          ))}
        </div>

        {/* High-Conversion Parts Stock Matrix */}
        <div className="mt-14 overflow-hidden rounded-3xl bg-[#111111] text-white shadow-2xl">
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EB0A1E]/40 bg-[#EB0A1E]/15 px-3.5 py-1 text-xs font-bold tracking-wider text-[#EB0A1E] uppercase">
                <PackageCheck className="h-4 w-4" />
                <span>Amplia Variedad en Stock</span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-black tracking-tight sm:text-3xl">
                Líneas de repuestos originales disponibles hoy
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                Haz clic en la categoría que necesitas para pre-llenar tu cotización o escríbenos
                directo por WhatsApp con el número de parte o foto de la pieza.
              </p>
              <a
                href={partsWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#EB0A1E] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#EB0A1E]/25 transition-all hover:bg-[#cc081a] sm:w-auto"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Enviar foto de pieza por WhatsApp</span>
              </a>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
              {PARTS_CATEGORIES.map((category) => (
                <button
                  key={category.title}
                  type="button"
                  onClick={() =>
                    onSelectQuotePreset({
                      service: 'Solo Repuesto',
                      detail: `Consulta de ${category.title}: `,
                    })
                  }
                  className="group cursor-pointer rounded-2xl border border-white/10 bg-[#1E2229] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EB0A1E]/70 hover:bg-[#242933]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-sm font-bold text-white group-hover:text-[#EB0A1E]">
                      {category.title}
                    </h4>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-500 transition-colors group-hover:text-[#EB0A1E]" />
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
