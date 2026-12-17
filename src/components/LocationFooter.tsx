import {
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { BrandMark, WhatsAppIcon } from './Icons';

const CURRENT_YEAR = new Date().getFullYear();

interface LocationFooterProps {
  demo: DemoConfig;
}

export function LocationFooter({ demo }: LocationFooterProps) {
  const finalWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.location.finalCtaWhatsAppMessage
  );

  const navLinks = [
    { label: 'Inicio', href: '#inicio' },
    { label: demo.nav.servicesLabel, href: '#servicios' },
    { label: demo.nav.aboutLabel, href: '#nosotros' },
    { label: 'Opiniones', href: '#opiniones' },
    { label: 'Ubicación', href: '#ubicacion' },
  ];

  return (
    <>
      {/* Location & Contact Section */}
      <section
        id="ubicacion"
        className="bg-slate-50 py-20 text-slate-900 sm:py-24 dark:bg-carbon dark:text-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-4 py-1.5 text-xs font-extrabold tracking-widest text-brand uppercase dark:border-brand/40 dark:bg-brand/15">
              <MapPin className="h-3.5 w-3.5" />
              <span>{demo.location.eyebrow}</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {demo.location.titlePrefix}{' '}
              <span className="text-brand">{demo.location.titleAccent}</span>
              {demo.location.titleSuffix}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-neutral-300">
              {demo.location.subtitle}
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            {/* Contact Information Panel */}
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8 lg:col-span-5 dark:border-white/10 dark:bg-metallic dark:shadow-2xl">
              <div className="space-y-6">
                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand ring-1 ring-brand/25 dark:bg-brand/15 dark:ring-brand/30">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-neutral-400">
                      Dirección Exacta
                    </p>
                    <p className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                      {demo.identity.postalAddress}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                      {demo.identity.regionNote}
                    </p>
                  </div>
                </div>

                {/* Highlighted Hours */}
                <div className="flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      </span>
                      <p className="text-xs font-extrabold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                        Horario de Atención
                      </p>
                    </div>
                    <p className="mt-1 font-display text-base font-extrabold text-slate-900 dark:text-white">
                      {demo.identity.hoursDetail}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-neutral-300">
                      {demo.identity.hoursNote}
                    </p>
                  </div>
                </div>

                {/* Phone & Direct WhatsApp */}
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-900 dark:bg-white/10 dark:text-white">
                    <Phone className="h-5 w-5 text-brand" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-neutral-400">
                      Teléfono y WhatsApp Directo
                    </p>
                    <a
                      href={`tel:${demo.identity.phoneTel}`}
                      className="mt-1 inline-block font-display text-xl font-black text-slate-900 transition-colors hover:text-brand dark:text-white"
                    >
                      {demo.identity.phoneDisplay}
                    </a>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                      Toca el número para llamar de inmediato o cotiza por WhatsApp.
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="mt-8 space-y-3 border-t border-slate-200 pt-6 dark:border-white/10">
                <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-neutral-400">
                  Cómo llegar sin perderte
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <a
                    href={demo.identity.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white shadow-lg shadow-brand/25 transition-all hover:bg-brand-hover"
                  >
                    <Navigation className="h-4 w-4" />
                    <span>Abrir en Google Maps</span>
                  </a>
                  <a
                    href={demo.identity.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 transition-all hover:border-slate-300 hover:bg-slate-100 dark:border-white/20 dark:bg-carbon dark:text-white dark:hover:border-white dark:hover:bg-white/10"
                  >
                    <ExternalLink className="h-4 w-4 text-brand" />
                    <span>Ir con Waze</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Embedded Interactive Map */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:col-span-7 dark:border-white/10 dark:bg-metallic dark:shadow-2xl">
              <div className="relative h-95 w-full sm:h-110 lg:h-full lg:min-h-115">
                <iframe
                  title={`Ubicación de ${demo.identity.brandName}`}
                  src={demo.identity.mapEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex justify-start sm:right-auto">
                  <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 text-xs text-slate-900 shadow-xl backdrop-blur-md dark:border-white/15 dark:bg-carbon/92 dark:text-white">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-brand" />
                    <span>
                      <strong>
                        {demo.identity.shortName}
                        {demo.identity.shortNameAccentSuffix ?? ''}
                      </strong>{' '}
                      · {demo.identity.shortAddress}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion CTA Band */}
      <section className="bg-brand py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 lg:flex-row lg:px-8 lg:text-left">
          <div>
            <p className="text-xs font-extrabold tracking-widest text-white/85 uppercase">
              {demo.location.finalCtaEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-black tracking-tight sm:text-3xl">
              {demo.location.finalCtaHeadline}
            </h2>
            <p className="mt-1 text-sm text-white/90 sm:text-base">
              {demo.location.finalCtaSubtitle}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
            <a
              href={finalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 rounded-xl bg-white px-6 py-4 font-display text-sm font-black text-carbon shadow-xl transition-all hover:-translate-y-0.5 hover:bg-neutral-100 sm:text-base"
            >
              <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
              <span>{demo.location.finalCtaButtonLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={`tel:${demo.identity.phoneTel}`}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-white/40 bg-carbon/20 px-5 py-4 font-display text-sm font-bold text-white transition-colors hover:border-white hover:bg-carbon/35 sm:text-base"
            >
              <Phone className="h-4 w-4" />
              <span>{demo.identity.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Authoritative Footer */}
      <footer className="border-t border-slate-200 bg-white pt-14 pb-28 text-slate-600 sm:pb-12 dark:border-white/10 dark:bg-obsidian dark:text-neutral-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            {/* Brand Column */}
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <BrandMark
                  monogram={demo.identity.monogram}
                  accent={demo.theme.accent}
                  niche={demo.niche}
                  category={demo.identity.category}
                  className="h-11 w-11 shrink-0"
                />
                <div>
                  <p className="font-display text-base font-black tracking-tight text-slate-900 dark:text-white">
                    {demo.identity.shortName}
                    {demo.identity.shortNameAccentSuffix && (
                      <span className="text-brand">{demo.identity.shortNameAccentSuffix}</span>
                    )}
                  </p>
                  <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-neutral-400">
                    “{demo.identity.slogan}”
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 dark:text-neutral-400">
                <strong className="text-slate-900 dark:text-neutral-200">
                  {demo.identity.brandName}
                </strong>
                . {demo.seo.description}
              </p>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3">
              <h3 className="font-display text-xs font-extrabold tracking-widest text-slate-900 uppercase dark:text-white">
                Enlaces Rápidos
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="transition-colors hover:text-brand">
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#cotizar" className="transition-colors hover:text-brand">
                    Cotizar / Reservar
                  </a>
                </li>
              </ul>
            </div>

            {/* Direct Contact */}
            <div className="md:col-span-4">
              <h3 className="font-display text-xs font-extrabold tracking-widest text-slate-900 uppercase dark:text-white">
                Contacto y Horario
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>{demo.identity.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-brand" />
                  <a
                    href={`tel:${demo.identity.phoneTel}`}
                    className="font-semibold text-slate-900 hover:text-brand dark:text-white"
                  >
                    {demo.identity.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">
                    {demo.identity.hoursDetail}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-white/10 dark:text-neutral-500">
            <p>
              © {CURRENT_YEAR} {demo.identity.brandName} — “{demo.identity.slogan}”. Todos los
              derechos reservados.
            </p>
            <p className="text-center sm:text-right">{demo.identity.disclaimer}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
