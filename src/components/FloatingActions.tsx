import { Phone } from 'lucide-react';
import { buildDemoWhatsAppUrl, type DemoConfig } from '../types/demo';
import { WhatsAppIcon } from './Icons';

interface FloatingActionsProps {
  demo: DemoConfig;
}

export function FloatingActions({ demo }: FloatingActionsProps) {
  const floatingWhatsAppUrl = buildDemoWhatsAppUrl(
    demo.identity.whatsappNumber,
    demo.floating.whatsappMessage
  );

  return (
    <>
      {/* Desktop / Tablet Floating WhatsApp Button (Always Visible) */}
      <a
        href={floatingWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Contactar por WhatsApp con ${demo.identity.brandName}`}
        className="group fixed right-5 bottom-6 z-50 hidden items-center gap-3 rounded-full bg-[#25D366] py-3 pr-5 pl-4 text-white shadow-2xl shadow-black/40 ring-4 ring-[#25D366]/25 transition-all duration-300 hover:-translate-y-1 hover:bg-[#1ebe5b] sm:inline-flex"
      >
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/40 opacity-60" />
          <WhatsAppIcon className="relative h-5 w-5" />
        </span>
        <div className="leading-tight">
          <span className="block text-[10px] font-bold tracking-wider text-white/90 uppercase">
            {demo.floating.desktopSublabel}
          </span>
          <span className="block font-display text-sm font-extrabold">
            {demo.floating.desktopLabel}
          </span>
        </div>
      </a>

      {/* Mobile-First Sticky Bottom Action Bar */}
      <div
        role="region"
        aria-label="Acciones rápidas de contacto"
        className="fixed right-0 bottom-0 left-0 z-50 border-t border-slate-200 bg-white/95 px-3 py-2.5 shadow-2xl backdrop-blur-md sm:hidden dark:border-white/15 dark:bg-carbon/95"
      >
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${demo.identity.phoneTel}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-3 text-xs font-extrabold text-slate-900 active:scale-[0.99] dark:border-white/20 dark:bg-metallic dark:text-white"
          >
            <Phone className="h-4 w-4 text-brand" />
            <span>Llamar {demo.identity.phoneDisplay}</span>
          </a>
          <a
            href={floatingWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 py-3 text-xs font-extrabold text-white shadow-lg shadow-[#25D366]/25 active:scale-[0.99]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>{demo.floating.mobileWhatsAppLabel}</span>
          </a>
        </div>
      </div>
    </>
  );
}
