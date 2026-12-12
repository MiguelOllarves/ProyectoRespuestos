import {
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { BUSINESS, NAV_LINKS, buildWhatsAppUrl } from '../data/business';
import { BrandMark, WhatsAppIcon } from './Icons';

const CURRENT_YEAR = new Date().getFullYear();

export function LocationFooter() {
  const urgentWhatsAppUrl = buildWhatsAppUrl(
    'Hola TOYOROOSELVELT, C.A. 👋 Quiero llegar a su sede en la Av. Roosevelt y cotizar un repuesto original para mi Toyota.'
  );

  return (
    <>
      {/* Location & Contact Section */}
      <section id="ubicacion" className="bg-[#111111] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#EB0A1E]/40 bg-[#EB0A1E]/15 px-4 py-1.5 text-xs font-extrabold tracking-widest text-[#EB0A1E] uppercase">
              <MapPin className="h-3.5 w-3.5" />
              <span>Ubicación y Contacto Directo</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
              Visítanos en la <span className="text-[#EB0A1E]">Av. Roosevelt</span>, Caracas
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-300">
              Repuestos 100% originales y taller mecánico propio en un punto de fácil acceso en el
              Distrito Capital, con horario extendido para atender emergencias.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            {/* Contact Information Panel */}
            <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#1E2229] p-6 shadow-2xl sm:p-8 lg:col-span-5">
              <div className="space-y-6">
                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EB0A1E]/15 text-[#EB0A1E] ring-1 ring-[#EB0A1E]/30">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-neutral-400 uppercase">
                      Dirección Exacta
                    </p>
                    <p className="mt-1 font-display text-base font-bold text-white">
                      {BUSINESS.postalAddress}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      Distrito Capital / Miranda, Venezuela
                    </p>
                  </div>
                </div>

                {/* Highlighted Extended Hours */}
                <div className="flex items-start gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      </span>
                      <p className="text-xs font-extrabold tracking-wider text-emerald-400 uppercase">
                        Horario Extendido
                      </p>
                    </div>
                    <p className="mt-1 font-display text-base font-extrabold text-white">
                      {BUSINESS.hoursDetail}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-300">
                      Disponibilidad nocturna ideal para emergencias automotrices en Caracas.
                    </p>
                  </div>
                </div>

                {/* Phone & Direct WhatsApp */}
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                    <Phone className="h-5 w-5 text-[#EB0A1E]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-neutral-400 uppercase">
                      Teléfono y WhatsApp Directo
                    </p>
                    <a
                      href={`tel:${BUSINESS.phoneTel}`}
                      className="mt-1 inline-block font-display text-xl font-black text-white transition-colors hover:text-[#EB0A1E]"
                    >
                      {BUSINESS.phoneDisplay}
                    </a>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      Toca el número para llamar de inmediato o cotiza por WhatsApp.
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation Buttons (Google Maps + Waze) */}
              <div className="mt-8 space-y-3 border-t border-white/10 pt-6">
                <p className="text-xs font-bold tracking-wider text-neutral-400 uppercase">
                  Cómo llegar sin perderte
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <a
                    href={BUSINESS.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EB0A1E] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#EB0A1E]/25 transition-all hover:bg-[#cc081a]"
                  >
                    <Navigation className="h-4 w-4" />
                    <span>Abrir en Google Maps</span>
                  </a>
                  <a
                    href={BUSINESS.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#111111] px-4 py-3 text-sm font-bold text-white transition-all hover:border-white hover:bg-white/10"
                  >
                    <ExternalLink className="h-4 w-4 text-[#EB0A1E]" />
                    <span>Ir con Waze</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Embedded Interactive Map */}
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#1E2229] shadow-2xl lg:col-span-7">
              <div className="relative h-[380px] w-full sm:h-[440px] lg:h-full lg:min-h-[460px]">
                <iframe
                  title="Ubicación de AUTO REPUESTOS TOYOTA - TOYOROOSELVELT, C.A. en Av. Roosevelt, Caracas"
                  src={BUSINESS.mapEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex justify-start sm:right-auto">
                  <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#111111]/92 px-4 py-2.5 text-xs text-white shadow-xl backdrop-blur-md">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#EB0A1E]" />
                    <span>
                      <strong>{BUSINESS.shortName}</strong> · Av. Roosevelt, Caracas 1040
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion CTA Band */}
      <section className="bg-[#EB0A1E] py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 lg:flex-row lg:px-8 lg:text-left">
          <div>
            <p className="text-xs font-extrabold tracking-widest text-white/85 uppercase">
              {BUSINESS.slogan} · 20 Años en Caracas
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-black tracking-tight sm:text-3xl">
              ¿Necesitas un repuesto original Toyota hoy mismo?
            </h2>
            <p className="mt-1 text-sm text-white/90 sm:text-base">
              Escríbenos por WhatsApp, confirma disponibilidad y si deseas lo instalamos en nuestro
              taller.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
            <a
              href={urgentWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 rounded-xl bg-white px-6 py-4 font-display text-sm font-black text-[#111111] shadow-xl transition-all hover:-translate-y-0.5 hover:bg-neutral-100 sm:text-base"
            >
              <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
              <span>Cotizar por WhatsApp</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={`tel:${BUSINESS.phoneTel}`}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-white/40 bg-[#111111]/20 px-5 py-4 font-display text-sm font-bold text-white transition-colors hover:border-white hover:bg-[#111111]/35 sm:text-base"
            >
              <Phone className="h-4 w-4" />
              <span>{BUSINESS.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Authoritative Footer */}
      <footer className="border-t border-white/10 bg-[#0A0A0C] pt-14 pb-28 text-neutral-400 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            {/* Brand Column */}
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <BrandMark className="h-11 w-11 shrink-0" />
                <div>
                  <p className="font-display text-base font-black tracking-tight text-white">
                    TOYOROOSELVELT<span className="text-[#EB0A1E]">, C.A.</span>
                  </p>
                  <p className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                    “{BUSINESS.slogan}”
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-400">
                <strong className="text-neutral-200">{BUSINESS.brandName}</strong>. 20 años
                brindando repuestos Toyota 100% originales, asesoría con conocimiento real y taller
                mecánico propio en la Av. Roosevelt, Caracas.
              </p>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3">
              <h3 className="font-display text-xs font-extrabold tracking-widest text-white uppercase">
                Enlaces Rápidos
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="transition-colors hover:text-[#EB0A1E]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#cotizar" className="transition-colors hover:text-[#EB0A1E]">
                    Cotizar / Agendar Taller
                  </a>
                </li>
              </ul>
            </div>

            {/* Direct Contact */}
            <div className="md:col-span-4">
              <h3 className="font-display text-xs font-extrabold tracking-widest text-white uppercase">
                Contacto y Horario
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#EB0A1E]" />
                  <span>{BUSINESS.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#EB0A1E]" />
                  <a
                    href={`tel:${BUSINESS.phoneTel}`}
                    className="font-semibold text-white hover:text-[#EB0A1E]"
                  >
                    {BUSINESS.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span className="font-medium text-emerald-400">{BUSINESS.hoursDetail}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-neutral-500 sm:flex-row">
            <p>
              © {CURRENT_YEAR} {BUSINESS.brandName} — “{BUSINESS.slogan}”. Todos los
              derechos reservados.
            </p>
            <p className="text-center sm:text-right">
              Especialistas independientes en repuestos originales y mecánica Toyota en Caracas.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
