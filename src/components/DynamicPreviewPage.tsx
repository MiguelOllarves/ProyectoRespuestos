import { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import type { PreviewTrafficSource } from '../utils/crmStore';
import { PreviewBanner } from './PreviewBanner';

const CoronaDentalLanding = lazy(() =>
  import('./CoronaDentalLanding').then((m) => ({ default: m.CoronaDentalLanding }))
);
const DulceIlusionLanding = lazy(() =>
  import('./DulceIlusionLanding').then((m) => ({ default: m.DulceIlusionLanding }))
);
const GastroMenuLanding = lazy(() =>
  import('./GastroMenuLanding').then((m) => ({ default: m.GastroMenuLanding }))
);
const PastryBoutiqueLanding = lazy(() =>
  import('./PastryBoutiqueLanding').then((m) => ({ default: m.PastryBoutiqueLanding }))
);
const FoundationLanding = lazy(() =>
  import('./FoundationLanding').then((m) => ({ default: m.FoundationLanding }))
);
const FootballAcademyLanding = lazy(() =>
  import('./FootballAcademyLanding').then((m) => ({ default: m.FootballAcademyLanding }))
);
const LandingPage = lazy(() =>
  import('./LandingPage').then((m) => ({ default: m.LandingPage }))
);
const SalonBeautyLanding = lazy(() =>
  import('./SalonBeautyLanding').then((m) => ({ default: m.SalonBeautyLanding }))
);
const SuperShaiLanding = lazy(() =>
  import('./SuperShaiLanding').then((m) => ({ default: m.SuperShaiLanding }))
);

function PreviewTemplateLoader() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 text-slate-900 dark:bg-[#0B0D11] dark:text-white">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-sky-500 dark:border-white/15 dark:border-t-sky-400" />
    </div>
  );
}
import {
  buildDynamicDemoConfig,
  loadLocalPreviewCache,
  normalizePreviewRecord,
  parsePreviewSearchParams,
  sanitizeSlug,
  type PreviewQueryParams,
  type PreviewRecord,
} from '../utils/previewBuilder';

declare global {
  interface Window {
    __MAOM_PREVIEW__?: PreviewRecord;
  }
}

interface DynamicPreviewPageProps {
  slug?: string;
  search: string;
  onNavigate: (path: string) => void;
}

function getInitialSlugRecord(cleanSlug: string): PreviewQueryParams | null {
  if (!cleanSlug || typeof window === 'undefined') return null;

  const rawBoot = window.__MAOM_PREVIEW__;
  const boot = rawBoot && sanitizeSlug(rawBoot.slug) === cleanSlug ? rawBoot : null;
  const cached = loadLocalPreviewCache(cleanSlug);

  if (boot && cached) {
    const bootTime = boot.updatedAt ?? '';
    const cachedTime = cached.updatedAt ?? '';
    return normalizePreviewRecord(cachedTime > bootTime ? cached : boot);
  }
  if (boot) return normalizePreviewRecord(boot);
  if (cached) return normalizePreviewRecord(cached);

  return null;
}

function detectTrafficSource(search: string): PreviewTrafficSource {
  if (typeof window === 'undefined') return 'direct';
  const params = new URLSearchParams(search);
  const rawParam = (params.get('src') || params.get('utm_source') || '').trim().toLowerCase();

  if (rawParam === 'wa' || rawParam === 'whatsapp') return 'whatsapp';
  if (rawParam === 'ig' || rawParam === 'instagram') return 'instagram';
  if (rawParam === 'fb' || rawParam === 'facebook' || rawParam === 'messenger') return 'facebook';
  if (rawParam === 'tt' || rawParam === 'tiktok') return 'tiktok';
  if (rawParam === 'tg' || rawParam === 'telegram') return 'telegram';
  if (rawParam === 'x' || rawParam === 'twitter') return 'x';
  if (rawParam === 'mail' || rawParam === 'email' || rawParam === 'gmail') return 'email';
  if (rawParam === 'sms') return 'sms';

  const ua = window.navigator?.userAgent || '';
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) return 'facebook';
  if (/TikTok|BytedanceWebview|Musical_ly/i.test(ua)) return 'tiktok';
  if (/Telegram/i.test(ua)) return 'telegram';
  if (/WhatsApp/i.test(ua)) return 'whatsapp';

  const ref = (window.document?.referrer || '').toLowerCase();
  if (ref.includes('instagram.com') || ref.includes('l.instagram.com')) return 'instagram';
  if (ref.includes('facebook.com') || ref.includes('fb.com') || ref.includes('messenger.com') || ref.includes('lm.facebook.com')) {
    return 'facebook';
  }
  if (ref.includes('tiktok.com')) return 'tiktok';
  if (ref.includes('t.me') || ref.includes('telegram')) return 'telegram';
  if (ref.includes('t.co') || ref.includes('x.com') || ref.includes('twitter.com')) return 'x';
  if (ref.includes('wa.me') || ref.includes('whatsapp.com')) return 'whatsapp';

  return 'direct';
}

export function DynamicPreviewPage({ slug, search, onNavigate }: DynamicPreviewPageProps) {
  const cleanSlug = slug ? sanitizeSlug(slug) : '';
  const initialRecord = cleanSlug ? getInitialSlugRecord(cleanSlug) : null;
  const isOwnerPreview = new URLSearchParams(search).get('owner') === '1';
  const trafficSource = detectTrafficSource(search);

  const [remoteRecord, setRemoteRecord] = useState<PreviewQueryParams | null>(initialRecord);
  const [status, setStatus] = useState<'ready' | 'loading' | 'not_found'>(() => {
    if (!cleanSlug) return 'ready';
    return initialRecord ? 'ready' : 'loading';
  });

  useEffect(() => {
    if (!cleanSlug || initialRecord) return;

    const controller = new AbortController();

    fetch(`/api/preview?slug=${encodeURIComponent(cleanSlug)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json = (await res.json()) as { ok?: boolean; data?: PreviewQueryParams };
        if (!json?.ok || !json.data) {
          throw new Error('NOT_FOUND');
        }
        setRemoteRecord(normalizePreviewRecord(json.data));
        setStatus('ready');
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setStatus('not_found');
      });

    return () => controller.abort();
  }, [cleanSlug, initialRecord]);

  useEffect(() => {
    if (!cleanSlug || status !== 'ready' || isOwnerPreview) return;

    const sessionKey = `maom_viewed_${cleanSlug}`;
    try {
      if (window.sessionStorage.getItem(sessionKey) === '1') {
        return;
      }
      window.sessionStorage.setItem(sessionKey, '1');
    } catch {
      // Continuar si sessionStorage está restringido
    }

    const device = window.innerWidth < 768 ? 'mobile' : 'desktop';
    void fetch('/api/preview?track=1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ slug: cleanSlug, event: 'view', device, source: trafficSource }),
    }).catch(() => undefined);
  }, [cleanSlug, status, isOwnerPreview, trafficSource]);

  if (cleanSlug && status === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center text-slate-900 dark:bg-[#0B0D11] dark:text-white">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#141820] dark:shadow-lg">
          <Loader2 className="h-6 w-6 animate-spin text-sky-500 dark:text-sky-400" />
        </div>
        <h1 className="mt-5 font-display text-xl font-black tracking-tight text-slate-900 dark:text-white">
          Cargando propuesta personalizada...
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Preparando vista previa exclusiva en{' '}
          <span className="font-semibold text-sky-600 dark:text-sky-300">/preview/{cleanSlug}</span>
        </p>
      </div>
    );
  }

  if (cleanSlug && (status === 'not_found' || !remoteRecord)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center text-slate-900 dark:bg-[#0B0D11] dark:text-white">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-white/10 dark:bg-[#141820] dark:shadow-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-extrabold tracking-widest text-amber-700 uppercase dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Maom IA · Vista Previa</span>
          </span>
          <h1 className="mt-4 font-display text-2xl font-black text-slate-900 dark:text-white">
            Esta propuesta web no se encontró o expiró
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            El enlace corto{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800 dark:bg-white/10 dark:text-slate-200">
              /preview/{cleanSlug}
            </code>{' '}
            no tiene una muestra guardada todavía o fue eliminado.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#EB0A1E] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#EB0A1E]/25 transition hover:bg-[#c80818]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Ver Catálogo de Demos</span>
          </button>
        </div>
      </div>
    );
  }

  const effectiveParams = cleanSlug && remoteRecord ? remoteRecord : parsePreviewSearchParams(search);
  const { demo, renderer, reviewCount } = buildDynamicDemoConfig(effectiveParams);
  const previewKey = `preview-${cleanSlug || 'qs'}-${demo.identity.brandName}-${demo.identity.whatsappNumber}-${renderer}`;

  return (
    <>
      <PreviewBanner
        businessName={demo.identity.brandName}
        sellerWhatsApp={effectiveParams.s}
        slug={cleanSlug || undefined}
        isOwnerPreview={isOwnerPreview}
        trafficSource={trafficSource}
      />
      <Suspense fallback={<PreviewTemplateLoader />}>
        {renderer === 'corona' ? (
          <CoronaDentalLanding
            key={previewKey}
            demo={demo}
            isPreview
            reviewCountLabel={reviewCount}
          />
        ) : renderer === 'shai' ? (
          <SuperShaiLanding
            key={previewKey}
            demo={demo}
            isPreview
            reviewCountLabel={reviewCount}
          />
        ) : renderer === 'salon' ? (
          <SalonBeautyLanding
            key={previewKey}
            demo={demo}
            isPreview
            reviewCountLabel={reviewCount}
          />
        ) : renderer === 'dulce' ? (
          <DulceIlusionLanding
            key={previewKey}
            demo={demo}
            isPreview
            reviewCountLabel={reviewCount}
          />
        ) : renderer === 'gastro' ? (
          <GastroMenuLanding
            key={previewKey}
            demo={demo}
            isPreview
            reviewCountLabel={reviewCount}
          />
        ) : renderer === 'pastry' ? (
          <PastryBoutiqueLanding
            key={previewKey}
            demo={demo}
            isPreview
            reviewCountLabel={reviewCount}
          />
        ) : renderer === 'foundation' ? (
          <FoundationLanding
            key={previewKey}
            demo={demo}
            isPreview
            reviewCountLabel={reviewCount}
          />
        ) : renderer === 'football' ? (
          <FootballAcademyLanding
            key={previewKey}
            demo={demo}
            isPreview
            reviewCountLabel={reviewCount}
          />
        ) : (
          <LandingPage key={previewKey} demo={demo} />
        )}
      </Suspense>
    </>
  );
}
