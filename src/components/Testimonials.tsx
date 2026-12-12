import { BadgeCheck, CheckCircle2, MessageSquareQuote, Star } from 'lucide-react';
import { BUSINESS, TESTIMONIALS } from '../data/business';
import { GoogleGIcon } from './Icons';

function InitialsAvatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111111] font-display text-sm font-extrabold text-white ring-2 ring-[#EB0A1E]/25">
      {initials}
    </div>
  );
}

export function Testimonials() {
  return (
    <section id="opiniones" className="bg-white py-20 text-[#111111] sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Verified Google Rating Summary */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EB0A1E]/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#EB0A1E] uppercase">
              Prueba Social Verificada
            </span>
            <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">
              Lo que dicen los conductores de Caracas sobre nosotros
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-600">
              Reseñas reales de clientes en Google Maps que destacan una y otra vez nuestra{' '}
              <strong className="font-semibold text-[#111111]">Calidad</strong>,{' '}
              <strong className="font-semibold text-[#111111]">Precios competitivos</strong> y
              respaldo técnico en taller.
            </p>
          </div>

          {/* Google Maps Rating Card */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-neutral-200 bg-[#F9FAFB] px-5 py-4 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-neutral-200">
              <GoogleGIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-black text-[#111111]">
                  {BUSINESS.googleRating}
                </span>
                <div className="flex items-center gap-0.5" aria-label="5 de 5 estrellas en Google">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
              <p className="text-xs font-semibold text-neutral-600">
                Reseñas verificadas en Google Maps
              </p>
            </div>
          </div>
        </div>

        {/* Most-Mentioned Google Review Highlights */}
        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
            Lo más destacado por clientes:
          </span>
          {['Calidad', 'Precios', 'Repuestos Originales', 'Asesoramiento', 'Taller Mecánico'].map(
            (keyword) => (
              <span
                key={keyword}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-[#F9FAFB] px-3.5 py-1.5 text-xs font-bold text-[#111111]"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#EB0A1E]" />
                <span>{keyword}</span>
              </span>
            )
          )}
        </div>

        {/* Testimonials Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((review) => (
            <article
              key={review.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/5 ${
                review.featured
                  ? 'border-[#EB0A1E]/35 bg-gradient-to-b from-[#FFF8F8] to-white shadow-md md:col-span-2 lg:col-span-1'
                  : 'border-neutral-200 bg-[#FAFAFB] hover:bg-white'
              }`}
            >
              <div>
                {/* Stars & Verified Google Mark */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5" aria-label="5 estrellas">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-500">
                    <GoogleGIcon className="h-3.5 w-3.5" />
                    <span>Google</span>
                  </div>
                </div>

                {/* Review Quote */}
                <p className="mt-4 text-sm leading-relaxed font-medium text-neutral-800">
                  “{review.text}”
                </p>

                {/* Owner Reply Block (Raúl Díaz) */}
                {review.ownerReply && (
                  <div className="mt-4 rounded-xl border-l-3 border-[#EB0A1E] bg-[#111111] p-3.5 text-white">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#EB0A1E] uppercase">
                      <MessageSquareQuote className="h-3.5 w-3.5" />
                      <span>Respuesta del propietario</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-200 italic">
                      “{review.ownerReply}”
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-neutral-200/80 pt-4">
                {/* Tags */}
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {review.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[#1E2229]/6 px-2.5 py-0.5 text-[11px] font-bold text-[#1E2229]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Author */}
                <div className="flex items-center gap-3">
                  <InitialsAvatar name={review.author} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate font-display text-sm font-extrabold text-[#111111]">
                        {review.author}
                      </h3>
                      <BadgeCheck className="h-4 w-4 shrink-0 text-blue-500" />
                    </div>
                    <p className="truncate text-xs font-medium text-neutral-500">
                      {review.isLocalGuide ? 'Local Guide · Google Maps' : review.role}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
