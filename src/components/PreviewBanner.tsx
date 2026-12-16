import { useState } from 'react';
import { Eye, Sparkles } from 'lucide-react';
import type { PreviewCtaIntent, PreviewTrafficSource } from '../utils/crmStore';
import { normalizeVenezuelanPhone } from '../utils/previewBuilder';
import { WhatsAppIcon } from './Icons';
import { PreviewActivateModal } from './PreviewActivateModal';

const DEFAULT_SELLER_WHATSAPP = '584160695955';

interface PreviewBannerProps {
  businessName: string;
  sellerWhatsApp?: string;
  slug?: string;
  isOwnerPreview?: boolean;
  trafficSource?: PreviewTrafficSource;
}

export function PreviewBanner({
  businessName,
  sellerWhatsApp,
  slug,
  isOwnerPreview,
  trafficSource = 'direct',
}: PreviewBannerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const seller = normalizeVenezuelanPhone(sellerWhatsApp || DEFAULT_SELLER_WHATSAPP);
  const activateHref = `https://api.whatsapp.com/send?phone=${seller.whatsapp}&text=${encodeURIComponent(
    `Hola Maom IA 👋 Vi la propuesta web de ${businessName} y quiero activarla.`
  )}`;

  const trackCtaBeacon = (intent?: PreviewCtaIntent) => {
    if (!slug || isOwnerPreview) return;
    try {
      const device =
        typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop';
      void fetch('/api/preview?track=1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ slug, event: 'cta', device, intent, source: trafficSource }),
      }).catch(() => undefined);
    } catch {
      // Silencioso para no interrumpir la navegación a WhatsApp
    }
  };

  return (
    <>
      <div
        role="region"
        aria-label="Aviso de vista previa exclusiva"
        className="relative z-60 border-b border-sky-200/90 bg-linear-to-r from-sky-50 via-white to-indigo-50 px-4 py-2 text-center text-[11px] font-semibold tracking-wide text-slate-700 sm:text-xs dark:border-sky-400/25 dark:from-[#0B111E] dark:via-[#132038] dark:to-[#0B111E] dark:text-slate-200"
      >
        <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-600 uppercase dark:text-amber-300">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>VISTA PREVIA EXCLUSIVA</span>
          </span>
          <span className="hidden text-slate-400 sm:inline dark:text-slate-500">—</span>
          <span>
            Propuesta web diseñada para{' '}
            <strong className="font-extrabold text-slate-900 dark:text-white">{businessName}</strong>
          </span>
          <span className="hidden text-slate-400 sm:inline dark:text-slate-500">|</span>
          <span className="font-bold text-sky-700 dark:text-sky-300">Desarrollado por Maom IA</span>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-900 transition-colors hover:bg-amber-200 dark:border-amber-400/40 dark:bg-amber-500/20 dark:text-amber-200 dark:hover:bg-amber-500/30"
          >
            <span>Ver planes ($100)</span>
          </button>
          <a
            href={activateHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCtaBeacon('activate_100')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1 text-[11px] font-extrabold text-white shadow-sm transition-colors hover:bg-[#1ebe5b]"
          >
            <WhatsAppIcon className="h-3 w-3 shrink-0" />
            <span>Activar ({seller.display})</span>
          </a>
        </div>
      </div>

      {/* Floating Bottom-Left Conversion Pill (never overlaps client's bottom-right WhatsApp button) */}
      <div className="fixed bottom-5 left-4 z-50 max-w-[calc(100vw-6.5rem)]">
        {isOwnerPreview ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-300/90 bg-white/95 px-3.5 py-2 text-[11px] font-bold text-slate-700 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-[#121620]/95 dark:text-slate-200">
            <Eye className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            <span>Vista tuya (no cuenta visita)</span>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="cursor-pointer rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-black text-[#0B0D11] transition hover:bg-amber-400"
            >
              Probar oferta
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300 bg-white/95 px-4 py-2.5 text-xs font-black text-slate-900 shadow-xl backdrop-blur-md transition-transform hover:-translate-y-0.5 hover:bg-amber-50 dark:border-amber-400/40 dark:bg-[#121620]/95 dark:text-white dark:hover:bg-[#1A2130]"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
            <span>¿Te gustó tu página? Actívala hoy ($100)</span>
          </button>
        )}
      </div>

      <PreviewActivateModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        businessName={businessName}
        sellerWhatsappIntl={seller.whatsapp}
        sellerDisplay={seller.display}
        onTrackIntent={(intent) => trackCtaBeacon(intent)}
      />
    </>
  );
}
