import { Sparkles } from 'lucide-react';
import { normalizeVenezuelanPhone } from '../utils/previewBuilder';
import { WhatsAppIcon } from './Icons';

const DEFAULT_SELLER_WHATSAPP = '584160695955';

interface PreviewBannerProps {
  businessName: string;
  sellerWhatsApp?: string;
  slug?: string;
  isOwnerPreview?: boolean;
}

export function PreviewBanner({
  businessName,
  sellerWhatsApp,
  slug,
  isOwnerPreview,
}: PreviewBannerProps) {
  const seller = normalizeVenezuelanPhone(sellerWhatsApp || DEFAULT_SELLER_WHATSAPP);
  const activateHref = `https://api.whatsapp.com/send?phone=${seller.whatsapp}&text=${encodeURIComponent(
    `Hola Maom IA 👋 Vi la propuesta web de ${businessName} y quiero activarla.`
  )}`;

  const handleActivateClick = () => {
    if (!slug || isOwnerPreview) return;
    try {
      const device =
        typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop';
      void fetch('/api/preview?track=1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ slug, event: 'cta', device }),
      }).catch(() => undefined);
    } catch {
      // Silencioso para no interrumpir la navegación a WhatsApp
    }
  };

  return (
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
        <a
          href={activateHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleActivateClick}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1 text-[11px] font-extrabold text-white shadow-sm transition-colors hover:bg-[#1ebe5b]"
        >
          <WhatsAppIcon className="h-3 w-3 shrink-0" />
          <span>Activar esta web ({seller.display})</span>
        </a>
      </div>
    </div>
  );
}
