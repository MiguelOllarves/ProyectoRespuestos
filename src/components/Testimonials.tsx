import { BadgeCheck, CheckCircle2, MessageSquareQuote, Star } from 'lucide-react';
import type { DemoConfig } from '../types/demo';
import { GoogleGIcon } from './Icons';

interface TestimonialsProps {
  demo: DemoConfig;
}

function InitialsAvatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-carbon font-display text-sm font-extrabold text-white ring-2 ring-brand/25">
      {initials}
    </div>
  );
}

export function Testimonials({ demo }: TestimonialsProps) {
  return (
    <section
      id="opiniones"
      className="bg-white py-20 text-slate-900 sm:py-24 dark:bg-carbon dark:text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Verified Google Rating Summary */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-brand uppercase">
              {demo.testimonials.eyebrow}
            </span>
            <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {demo.testimonials.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
              {demo.testimonials.subtitleLead}{' '}
              <strong className="font-semibold text-slate-900 dark:text-white">
                {demo.testimonials.highlightOne}
              </strong>
              ,{' '}
              <strong className="font-semibold text-slate-900 dark:text-white">
                {demo.testimonials.highlightTwo}
              </strong>{' '}
              {demo.testimonials.subtitleEnd}
            </p>
          </div>

          {/* Google Maps Rating Card */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-neutral-200 bg-[#F9FAFB] px-5 py-4 shadow-sm dark:border-white/10 dark:bg-metallic">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-neutral-200 dark:bg-carbon dark:ring-white/10">
              <GoogleGIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-black text-slate-900 dark:text-white">
                  {demo.identity.googleRating}
                </span>
                <div className="flex items-center gap-0.5" aria-label="5 de 5 estrellas en Google">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
              <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                Reseñas verificadas en Google Maps
              </p>
            </div>
          </div>
        </div>

        {/* Most-Mentioned Review Highlights */}
        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-bold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
            Lo más destacado por clientes:
          </span>
          {demo.testimonials.keywords.map((keyword) => (
            <span
              key={keyword}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-[#F9FAFB] px-3.5 py-1.5 text-xs font-bold text-slate-900 dark:border-white/10 dark:bg-metallic dark:text-white"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-brand" />
              <span>{keyword}</span>
            </span>
          ))}
        </div>

        {/* Testimonials Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {demo.testimonials.reviews.map((review) => (
            <article
              key={review.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/5 ${
                review.featured
                  ? 'border-brand/35 bg-linear-to-b from-brand/5 to-white shadow-md md:col-span-2 lg:col-span-1 dark:from-brand/15 dark:to-metallic'
                  : 'border-neutral-200 bg-[#FAFAFB] hover:bg-white dark:border-white/10 dark:bg-metallic dark:hover:bg-metallic/90'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5" aria-label="5 estrellas">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                    <GoogleGIcon className="h-3.5 w-3.5" />
                    <span>Google</span>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed font-medium text-neutral-800 dark:text-neutral-200">
                  “{review.text}”
                </p>

                {review.ownerReply && (
                  <div className="mt-4 rounded-xl border-l-3 border-brand bg-slate-900 p-3.5 text-white dark:bg-carbon">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                      <MessageSquareQuote className="h-3.5 w-3.5" />
                      <span>Respuesta del propietario</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-200 italic">
                      “{review.ownerReply}”
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-neutral-200/80 pt-4 dark:border-white/10">
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {review.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-200/75 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-white/10 dark:text-neutral-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <InitialsAvatar name={review.author} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate font-display text-sm font-extrabold text-slate-900 dark:text-white">
                        {review.author}
                      </h3>
                      <BadgeCheck className="h-4 w-4 shrink-0 text-blue-500" />
                    </div>
                    <p className="truncate text-xs font-medium text-neutral-500 dark:text-neutral-400">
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
