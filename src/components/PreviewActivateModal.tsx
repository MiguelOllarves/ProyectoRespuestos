import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Pencil,
  Rocket,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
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

  const expressHref = buildWaUrl(
    `Hola Maom IA 👋 Vi la página web de ${businessName} y quiero activar el Plan Express ($100) con mis fotos reales.`
  );
  const proHref = buildWaUrl(
    `Hola Maom IA 🚀 Vi la página web de ${businessName} y quiero activar el Plan Profesional ($150) con dominio propio .com.`
  );
  const customHref = buildWaUrl(
    `Hola Maom IA ✏️ Vi la vista previa de ${businessName} y quiero pedirle unos cambios primero antes de activarla.`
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
          <span>Lista en 24 – 48 horas</span>
        </span>

        <h2
          id="preview-activate-title"
          className="mt-3 pr-8 font-display text-xl leading-tight font-black text-slate-900 sm:text-2xl dark:text-white"
        >
          ¿Te gustó cómo se ve la web de{' '}
          <span className="text-sky-600 dark:text-sky-400">{businessName}</span>?
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          La personalizamos con tus fotos reales, tu logo y tus servicios para que cada cliente que te busque te escriba directo al WhatsApp.
        </p>

        {/* Two Simple Pricing Plans */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {/* Plan Express $100 */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-emerald-400 bg-emerald-50/50 p-4 dark:border-emerald-500/50 dark:bg-emerald-950/20">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black tracking-wide text-emerald-800 uppercase dark:text-emerald-300">
                  Plan Express
                </span>
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                  Más vendido
                </span>
              </div>
              <p className="mt-2 font-display text-3xl font-black text-slate-900 dark:text-white">
                $100 <span className="text-xs font-bold text-slate-500 dark:text-slate-400">pago único</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Página completa con tus fotos reales y logo</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Botón directo a tu WhatsApp + mapa Google</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Sin mensualidades · Link listo para Instagram</span>
                </li>
              </ul>
            </div>

            <a
              href={expressHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackIntent('activate_100')}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 font-display text-xs font-black text-white shadow-md transition-colors hover:bg-[#1ebe5b]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>Activar Plan Express ($100)</span>
            </a>
          </div>

          {/* Plan Profesional $150 */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/15 dark:bg-[#181E2B]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black tracking-wide text-sky-700 uppercase dark:text-sky-300">
                  Plan Profesional
                </span>
                <Globe className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              </div>
              <p className="mt-2 font-display text-3xl font-black text-slate-900 dark:text-white">
                $150 <span className="text-xs font-bold text-slate-500 dark:text-slate-400">pago único</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                  <span>Todo lo incluido en el Plan Express</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                  <span>Tu dominio propio (.com) incluido por 1 año</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                  <span>Configuración en tu ficha de Google Maps</span>
                </li>
              </ul>
            </div>

            <a
              href={proHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackIntent('activate_150')}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 font-display text-xs font-black text-white shadow-md transition-colors hover:bg-sky-500"
            >
              <Rocket className="h-4 w-4 shrink-0" />
              <span>Activar con Dominio ($150)</span>
            </a>
          </div>
        </div>

        {/* Customize first CTA + Payment Methods */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Pago Móvil (BCV) · Binance USDT · Zelle · 50% al iniciar y 50% al entregar</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={customHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackIntent('customize')}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Quiero cambios primero</span>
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
