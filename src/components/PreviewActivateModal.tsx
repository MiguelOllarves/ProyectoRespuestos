import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Info,
  Pencil,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  LANDING_OFFER_DEPOSIT_USD,
  LANDING_OFFER_INCLUDED,
  LANDING_OFFER_PRICE_USD,
  LANDING_OFFER_SCOPE_NOTE,
  LANDING_OFFER_SCOPE_TITLE,
} from '../data/landingOffer';
import { useBcvRate } from '../hooks/useBcvRate';
import { formatBs } from '../utils/bcvRate';
import type { PreviewCtaIntent } from '../utils/crmStore';
import { WhatsAppIcon } from './Icons';

interface PreviewActivateModalProps {
  open: boolean;
  onClose: () => void;
  businessName: string;
  sellerWhatsappIntl: string;
  sellerDisplay: string;
  onTrackIntent: (intent: PreviewCtaIntent) => void;
}

export function PreviewActivateModal({
  open,
  onClose,
  businessName,
  sellerWhatsappIntl,
  sellerDisplay,
  onTrackIntent,
}: PreviewActivateModalProps) {
  const { rate: bcvRate } = useBcvRate();
  const [copiedPhone, setCopiedPhone] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  const buildWaUrl = (message: string) =>
    `https://api.whatsapp.com/send?phone=${sellerWhatsappIntl}&text=${encodeURIComponent(message)}`;

  const activateHref = buildWaUrl(
    `Hola Maom IA 👋 Vi la landing page de ${businessName} y quiero activarla con mis fotos reales por $${LANDING_OFFER_PRICE_USD} pago único.`
  );
  const customProjectHref = buildWaUrl(
    `Hola Maom IA ⚙️ Vi la muestra de ${businessName}, pero necesito cotizar un proyecto más completo (con base de datos, login o funciones a medida).`
  );
  const changesHref = buildWaUrl(
    `Hola Maom IA ✏️ Vi la vista previa de ${businessName} y quiero pedirle unos cambios antes de activarla.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-activate-title"
      onClick={onClose}
      className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7 dark:border-white/15 dark:bg-[#121620]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-white/15 dark:bg-white/10 dark:text-slate-300 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-extrabold tracking-wide text-amber-800 uppercase dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Lista en 24 – 48 horas · Sin mensualidades</span>
        </span>

        <h2
          id="preview-activate-title"
          className="mt-3 pr-8 font-display text-xl leading-tight font-black text-slate-900 sm:text-2xl dark:text-white"
        >
          ¿Te gustó cómo se ve la web de{' '}
          <span className="text-sky-600 dark:text-sky-400">{businessName}</span>?
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          La personalizamos con tus fotos reales, tu logo y tus servicios para que cada cliente que
          te busque te escriba directo al WhatsApp.
        </p>

        {/* Single Fixed-Price Landing Card ($150 pago único · precio único) */}
        <div className="mt-5 rounded-2xl border-2 border-emerald-500/60 bg-emerald-50/45 p-4 sm:p-5 dark:border-emerald-500/45 dark:bg-emerald-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/80 pb-3.5 dark:border-emerald-500/20">
            <div>
              <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-black tracking-wide text-white uppercase">
                Landing Page Sencilla · Precio Único
              </span>
              <p className="mt-1.5 font-display text-3xl font-black text-slate-900 sm:text-4xl dark:text-white">
                ${LANDING_OFFER_PRICE_USD}{' '}
                <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                  pago único · precio único
                </span>
              </p>
            </div>
            <span className="rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-extrabold text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-300">
              ≈ {formatBs(LANDING_OFFER_PRICE_USD, bcvRate)} BCV
            </span>
          </div>

          <p className="mt-3 text-[11px] font-black tracking-wide text-slate-800 uppercase dark:text-slate-200">
            Todo lo que te incluimos por tan solo ${LANDING_OFFER_PRICE_USD}:
          </p>
          <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {LANDING_OFFER_INCLUDED.map((item) => (
              <li
                key={item}
                className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <a
            href={activateHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onTrackIntent('activate_150')}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3.5 font-display text-sm font-black text-white shadow-md transition-colors hover:bg-[#1ebe5b]"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>Activar mi Landing Page (${LANDING_OFFER_PRICE_USD} pago único)</span>
          </a>
        </div>

        {/* Scope Disclaimer (Database / Login / Custom systems cost more) */}
        <div className="mt-3.5 flex items-start gap-2.5 rounded-2xl border border-amber-300/80 bg-amber-50/85 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-extrabold text-amber-900 dark:text-amber-300">
              {LANDING_OFFER_SCOPE_TITLE}
            </p>
            <p className="mt-0.5 text-amber-900/90 dark:text-amber-100/90">
              {LANDING_OFFER_SCOPE_NOTE}
            </p>
          </div>
        </div>

        {/* Payment Methods + Customize / Quote CTAs */}
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              Pago Móvil (BCV) · Binance USDT · Zelle · 50% (${LANDING_OFFER_DEPOSIT_USD}) al
              iniciar y 50% (${LANDING_OFFER_DEPOSIT_USD}) al entregar
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={changesHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackIntent('customize')}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Quiero cambios primero</span>
            </a>

            <a
              href={customProjectHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackIntent('customize')}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-200"
            >
              <span>Cotizar con BD / Login</span>
            </a>

            <button
              type="button"
              onClick={() => {
                onTrackIntent('customize');
                void navigator.clipboard
                  ?.writeText(sellerDisplay)
                  .then(() => {
                    setCopiedPhone(true);
                    window.setTimeout(() => setCopiedPhone(false), 2500);
                  })
                  .catch(() => undefined);
              }}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200"
            >
              {copiedPhone ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>¡Copiado {sellerDisplay}!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar WhatsApp ({sellerDisplay})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
