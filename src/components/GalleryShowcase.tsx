import { ArrowUpRight, Camera } from 'lucide-react';
import type { DemoConfig } from '../types/demo';

interface GalleryShowcaseProps {
  demo: DemoConfig;
  onSelectQuotePreset: (preset: { item?: string; service?: string; detail?: string }) => void;
}

export function GalleryShowcase({ demo, onSelectQuotePreset }: GalleryShowcaseProps) {
  if (!demo.gallery || demo.gallery.items.length === 0) {
    return null;
  }

  return (
    <section
      id="galeria"
      className="bg-slate-50 py-16 text-slate-900 sm:py-20 dark:bg-obsidian dark:text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-brand uppercase dark:border-brand/40 dark:bg-brand/15">
            <Camera className="h-3.5 w-3.5" />
            <span>{demo.gallery.eyebrow}</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {demo.gallery.titlePrefix}{' '}
            <span className="text-brand">{demo.gallery.titleAccent}</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-neutral-300">
            {demo.gallery.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {demo.gallery.items.map((item) => (
            <article
              key={item.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-xl dark:border-white/10 dark:bg-metallic dark:shadow-xl"
            >
              <div>
                <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-900 dark:bg-carbon">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full border border-white/20 bg-black/70 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                    {item.tag}
                  </span>
                </div>

                <div className="p-5 pb-3">
                  <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-neutral-300">
                    {item.caption}
                  </p>
                </div>
              </div>

              <div className="px-5 pt-2 pb-5">
                <button
                  type="button"
                  onClick={() =>
                    onSelectQuotePreset({
                      item: item.title,
                      service: item.servicePreset,
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-brand transition-colors hover:text-slate-900 dark:hover:text-white"
                >
                  <span>Reservar este estilo</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
