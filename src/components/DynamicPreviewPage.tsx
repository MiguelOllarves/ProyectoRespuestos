import { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { PreviewBanner } from './PreviewBanner';

const CoronaDentalLanding = lazy(() =>
  import('./CoronaDentalLanding').then((m) => ({ default: m.CoronaDentalLanding }))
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
    <div className="flex min-h-[70vh] items-center justify-center bg-[#0B0D11] text-white">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-sky-400" />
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

export function DynamicPreviewPage({ slug, search, onNavigate }: DynamicPreviewPageProps) {
  const cleanSlug = slug ? sanitizeSlug(slug) : '';
  const initialRecord = cleanSlug ? getInitialSlugRecord(cleanSlug) : null;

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

  if (cleanSlug && status === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0D11] px-4 text-center text-white">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#141820] shadow-lg">
          <Loader2 className="h-6 w-6 animate-spin text-sky-400" />
        </div>
        <h1 className="mt-5 font-display text-xl font-black tracking-tight text-white">
          Cargando propuesta personalizada...
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          Preparando vista previa exclusiva en{' '}
          <span className="font-semibold text-sky-300">/preview/{cleanSlug}</span>
        </p>
      </div>
    );
  }

  if (cleanSlug && (status === 'not_found' || !remoteRecord)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0D11] px-4 text-center text-white">
        <div className="max-w-md rounded-3xl border border-white/10 bg-[#141820] p-8 shadow-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-extrabold tracking-widest text-amber-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Maom IA · Vista Previa</span>
          </span>
          <h1 className="mt-4 font-display text-2xl font-black text-white">
            Esta propuesta web no se encontró o expiró
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
            El enlace corto{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">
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
        ) : (
          <LandingPage key={previewKey} demo={demo} />
        )}
      </Suspense>
    </>
  );
}
