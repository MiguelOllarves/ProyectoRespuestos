import { useState } from 'react';
import {
  Check,
  Copy,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  Share2,
  Sparkles,
} from 'lucide-react';
import {
  appendSourceParam,
  buildOmnichannelPitch,
  buildWhatsAppDirectHref,
  type CrmChannel,
  type PreviewTrafficSource,
  type WhatsAppLaunchMode,
} from '../utils/crmStore';
import { InstagramIcon, WhatsAppIcon } from './Icons';

interface SocialShareKitProps {
  variant?: 'full' | 'compact';
  title?: string;
  businessName: string;
  previewUrl: string;
  nicheLabel?: string;
  whatsappNumber?: string;
  waMode: WhatsAppLaunchMode;
  instagramHandle?: string;
  tiktokHandle?: string;
  facebookHandle?: string;
  facebookUrl?: string;
  telegramHandle?: string;
  zone?: string;
  onShared?: (channel: CrmChannel, trackedUrl: string) => void;
}

export function SocialShareKit({
  variant = 'full',
  title = '¿Por dónde se lo vas a mandar?',
  businessName,
  previewUrl,
  nicheLabel,
  whatsappNumber,
  waMode,
  instagramHandle,
  tiktokHandle,
  facebookHandle,
  facebookUrl,
  telegramHandle,
  zone = 'Venezuela',
  onShared,
}: SocialShareKitProps) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const flashFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback((curr) => (curr === msg ? null : curr)), 2600);
  };

  const copyToClipboard = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flashFeedback(msg);
    } catch {
      flashFeedback('Listo: selecciona y copia el texto manualmente.');
    }
  };

  const openTarget = (url: string) => {
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const triggerChannel = (
    channel: CrmChannel,
    source: Exclude<PreviewTrafficSource, 'direct'>,
    urlToOpen?: string,
    clipboardText?: string,
    feedbackLabel?: string
  ) => {
    const trackedUrl = appendSourceParam(previewUrl, source);
    if (clipboardText) {
      void copyToClipboard(
        clipboardText,
        feedbackLabel ?? '¡Texto con link copiado! Pégalo en el chat'
      );
    }
    onShared?.(channel, trackedUrl);
    if (urlToOpen) {
      openTarget(urlToOpen);
    }
  };

  const waUrlTracked = appendSourceParam(previewUrl, 'whatsapp');
  const waPitch = buildOmnichannelPitch({
    platform: 'whatsapp',
    businessName,
    previewUrl,
    nicheLabel,
  });
  const waHref = whatsappNumber
    ? buildWhatsAppDirectHref(whatsappNumber, waPitch, waMode)
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(waPitch)}`;

  const igTracked = appendSourceParam(previewUrl, 'instagram');
  const igHookPitch = buildOmnichannelPitch({
    platform: 'instagram',
    businessName,
    previewUrl,
    nicheLabel,
    step: 'hook',
  });
  const igDemoPitch = buildOmnichannelPitch({
    platform: 'instagram',
    businessName,
    previewUrl,
    nicheLabel,
    step: 'demo',
  });
  const igOpenUrl = instagramHandle
    ? `https://ig.me/m/${instagramHandle}`
    : `https://www.google.com/search?q=${encodeURIComponent(
        `site:instagram.com "${businessName}" ${zone}`
      )}`;

  const fbTracked = appendSourceParam(previewUrl, 'facebook');
  const fbPitch = buildOmnichannelPitch({
    platform: 'facebook',
    businessName,
    previewUrl,
    nicheLabel,
  });
  const fbOpenUrl = facebookHandle
    ? `https://m.me/${facebookHandle}`
    : facebookUrl ||
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fbTracked)}`;

  const ttPitch = buildOmnichannelPitch({
    platform: 'tiktok',
    businessName,
    previewUrl,
    nicheLabel,
  });
  const ttOpenUrl = tiktokHandle
    ? `https://www.tiktok.com/@${tiktokHandle}`
    : `https://www.google.com/search?q=${encodeURIComponent(
        `site:tiktok.com/@ "${businessName}"`
      )}`;

  const tgTracked = appendSourceParam(previewUrl, 'telegram');
  const tgPitch = buildOmnichannelPitch({
    platform: 'telegram',
    businessName,
    previewUrl,
    nicheLabel,
  });
  const tgOpenUrl = telegramHandle
    ? `https://t.me/${telegramHandle}`
    : `https://t.me/share/url?url=${encodeURIComponent(tgTracked)}&text=${encodeURIComponent(
        `Propuesta web para ${businessName}`
      )}`;

  const xPitch = buildOmnichannelPitch({
    platform: 'x',
    businessName,
    previewUrl,
    nicheLabel,
  });
  const xOpenUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(xPitch)}`;

  const mailPitch = buildOmnichannelPitch({
    platform: 'email',
    businessName,
    previewUrl,
    nicheLabel,
  });
  const mailOpenUrl = `mailto:?subject=${encodeURIComponent(
    `Propuesta de página web para ${businessName}`
  )}&body=${encodeURIComponent(mailPitch)}`;

  const smsPitch = buildOmnichannelPitch({
    platform: 'sms',
    businessName,
    previewUrl,
    nicheLabel,
  });
  const smsOpenUrl = `sms:${whatsappNumber ? `+${whatsappNumber}` : ''}?body=${encodeURIComponent(
    smsPitch
  )}`;

  const handleNativeShare = async () => {
    const cleanTracked = waUrlTracked;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${businessName} — Propuesta Web`,
          text: `Hola ${businessName}, les armé esta muestra de página web:`,
          url: cleanTracked,
        });
        onShared?.('whatsapp', cleanTracked);
        return;
      } catch {
        // Usuario canceló o navegador no soportó: caer a copiar link
      }
    }
    await copyToClipboard(previewUrl, '¡Enlace copiado al portapapeles!');
  };

  if (variant === 'compact') {
    return (
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-1.5">
          <a
            href={igOpenUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              triggerChannel('instagram', 'instagram', undefined, igDemoPitch, '¡DM IG (?src=ig) copiado!')
            }
            title="Copia mensaje con ?src=ig y abre Instagram"
            className="inline-flex items-center gap-1 rounded-xl border border-pink-200 bg-pink-50 px-2.5 py-1.5 text-[11px] font-bold text-pink-700 hover:bg-pink-100 dark:border-pink-500/30 dark:bg-pink-500/15 dark:text-pink-200"
          >
            <InstagramIcon className="h-3 w-3 shrink-0" />
            <span>IG</span>
          </a>

          <a
            href={fbOpenUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              triggerChannel('facebook', 'facebook', undefined, fbPitch, '¡Texto FB (?src=fb) copiado!')
            }
            title="Copia mensaje con ?src=fb y abre Facebook/Messenger"
            className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-200"
          >
            <MessageCircle className="h-3 w-3 shrink-0" />
            <span>Facebook</span>
          </a>

          <a
            href={ttOpenUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              triggerChannel('tiktok', 'tiktok', undefined, ttPitch, '¡Texto TikTok (?src=tt) copiado!')
            }
            title="Copia mensaje con ?src=tt y abre TikTok"
            className="inline-flex items-center gap-1 rounded-xl border border-cyan-200 bg-cyan-50 px-2.5 py-1.5 text-[11px] font-bold text-cyan-800 hover:bg-cyan-100 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-200"
          >
            <Sparkles className="h-3 w-3 shrink-0" />
            <span>TikTok</span>
          </a>

          <a
            href={tgOpenUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              triggerChannel('telegram', 'telegram', undefined, tgPitch, '¡Texto TG (?src=tg) copiado!')
            }
            title="Comparte en Telegram con ?src=tg"
            className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-200"
          >
            <Send className="h-3 w-3 shrink-0" />
            <span>Telegram</span>
          </a>

          <a
            href={xOpenUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerChannel('x', 'x')}
            title="Compartir por X / Twitter"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
          >
            <span>✖️ X</span>
          </a>

          <a
            href={mailOpenUrl}
            onClick={() => triggerChannel('email', 'email')}
            title="Enviar por Correo"
            className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
          >
            <Mail className="h-3 w-3 shrink-0" />
            <span>Correo</span>
          </a>
        </div>

        {feedback && (
          <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
            <Check className="h-3 w-3 shrink-0" />
            <span>{feedback}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-[#0E1219]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold tracking-wide text-slate-700 uppercase dark:text-slate-200">
          {title}
        </p>
        {feedback && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
            <Check className="h-3 w-3 shrink-0" />
            <span>{feedback}</span>
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {/* WhatsApp */}
        <a
          href={waHref}
          target={whatsappNumber && waMode === 'desktop' ? undefined : '_blank'}
          rel={whatsappNumber && waMode === 'desktop' ? undefined : 'noopener noreferrer'}
          onClick={() => onShared?.('whatsapp', waUrlTracked)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2.5 text-xs font-black text-white shadow-xs transition-colors hover:bg-[#1ebe5b]"
        >
          <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{whatsappNumber ? 'WhatsApp Directo' : 'Enviar por WA'}</span>
        </a>

        {/* Instagram DM + Copy */}
        <a
          href={igOpenUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            triggerChannel(
              'instagram',
              'instagram',
              undefined,
              igDemoPitch,
              '¡Texto IG con link copiado! Pégalo en su DM'
            )
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] px-3 py-2.5 text-xs font-black text-white shadow-xs transition-all hover:brightness-110"
        >
          <InstagramIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Instagram DM</span>
        </a>

        {/* Facebook / Messenger */}
        <a
          href={fbOpenUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            triggerChannel(
              'facebook',
              'facebook',
              undefined,
              fbPitch,
              '¡Mensaje para Facebook copiado! Pégalo'
            )
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1877F2] px-3 py-2.5 text-xs font-black text-white shadow-xs transition-colors hover:bg-[#1465d8]"
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{facebookHandle ? 'Messenger' : 'Facebook'}</span>
        </a>

        {/* Telegram */}
        <a
          href={tgOpenUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            triggerChannel(
              'telegram',
              'telegram',
              undefined,
              tgPitch,
              '¡Mensaje para Telegram copiado!'
            )
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0088CC] px-3 py-2.5 text-xs font-black text-white shadow-xs transition-colors hover:bg-[#0073ad]"
        >
          <Send className="h-3.5 w-3.5 shrink-0" />
          <span>Telegram</span>
        </a>

        {/* TikTok */}
        <a
          href={ttOpenUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            triggerChannel(
              'tiktok',
              'tiktok',
              undefined,
              ttPitch,
              '¡Texto TikTok copiado! Pégalo en su chat o video'
            )
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-300 bg-cyan-50 px-3 py-2.5 text-xs font-extrabold text-cyan-900 transition-colors hover:bg-cyan-100 dark:border-cyan-500/35 dark:bg-cyan-500/15 dark:text-cyan-200"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>TikTok</span>
        </a>

        {/* X / Twitter */}
        <a
          href={xOpenUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => triggerChannel('x', 'x')}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-extrabold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-[#141820] dark:text-white"
        >
          <span>✖️ Enviar por X</span>
        </a>

        {/* Correo */}
        <a
          href={mailOpenUrl}
          onClick={() => triggerChannel('email', 'email')}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs font-extrabold text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span>Correo</span>
        </a>

        {/* SMS */}
        <a
          href={smsOpenUrl}
          onClick={() => triggerChannel('sms', 'sms')}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-300 bg-violet-50 px-3 py-2.5 text-xs font-extrabold text-violet-900 transition-colors hover:bg-violet-100 dark:border-violet-500/35 dark:bg-violet-500/15 dark:text-violet-200"
        >
          <MessageSquare className="h-3.5 w-3.5 shrink-0" />
          <span>SMS</span>
        </a>
      </div>

      {/* Extra IG Anti-Spam Hook + Copy + Native Share */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            void copyToClipboard(
              igHookPitch,
              '¡Primer saludo IG (sin link) copiado! Envía ese primero y luego el link'
            );
            onShared?.('instagram', igTracked);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-pink-200 bg-white px-3 py-1.5 text-[11px] font-bold text-pink-700 hover:bg-pink-50 dark:border-pink-500/30 dark:bg-[#141820] dark:text-pink-300"
        >
          <Copy className="h-3 w-3 shrink-0" />
          <span>Copiar Saludo IG 1 (sin link, cero spam)</span>
        </button>

        <button
          type="button"
          onClick={() => void handleNativeShare()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#141820] dark:text-slate-200"
        >
          <Share2 className="h-3 w-3 shrink-0" />
          <span>Compartir / Copiar link</span>
        </button>
      </div>
    </div>
  );
}
