import { Suspense, lazy, useEffect, useState } from 'react';
import { DEMOS, getDemoBySlug } from './data/demos';

const AgencyCatalog = lazy(() =>
  import('./components/AgencyCatalog').then((m) => ({ default: m.AgencyCatalog }))
);
const CoronaDentalLanding = lazy(() =>
  import('./components/CoronaDentalLanding').then((m) => ({ default: m.CoronaDentalLanding }))
);
const DulceIlusionLanding = lazy(() =>
  import('./components/DulceIlusionLanding').then((m) => ({ default: m.DulceIlusionLanding }))
);
const DynamicPreviewPage = lazy(() =>
  import('./components/DynamicPreviewPage').then((m) => ({ default: m.DynamicPreviewPage }))
);
const LandingPage = lazy(() =>
  import('./components/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const SalonBeautyLanding = lazy(() =>
  import('./components/SalonBeautyLanding').then((m) => ({ default: m.SalonBeautyLanding }))
);
const SuperShaiLanding = lazy(() =>
  import('./components/SuperShaiLanding').then((m) => ({ default: m.SuperShaiLanding }))
);
const ProspectorTool = lazy(() =>
  import('./pages/ProspectorTool').then((m) => ({ default: m.ProspectorTool }))
);
const ChannelSpyTool = lazy(() =>
  import('./pages/ChannelSpyTool').then((m) => ({ default: m.ChannelSpyTool }))
);

function RouteLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900 dark:bg-[#0B0D11] dark:text-white">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-sky-500 dark:border-white/15 dark:border-t-sky-400" />
    </div>
  );
}

type RouteState =
  | { view: 'catalog' }
  | { view: 'prospector' }
  | { view: 'canales' }
  | { view: 'preview'; search: string; slug?: string }
  | { view: 'demo'; slug: string };

function resolveRoute(pathname: string, search: string): RouteState {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/prospector') {
    return { view: 'prospector' };
  }

  if (cleanPath === '/canales' || cleanPath === '/radar-canales') {
    return { view: 'canales' };
  }

  if (cleanPath === '/preview' || cleanPath === '/demo-express') {
    return { view: 'preview', search };
  }

  const previewSlugMatch = cleanPath.match(/^\/(?:preview|demo-express)\/([^/]+)$/);
  if (previewSlugMatch) {
    return {
      view: 'preview',
      search,
      slug: decodeURIComponent(previewSlugMatch[1]),
    };
  }

  if (cleanPath === '/' || cleanPath === '/catalogo' || cleanPath === '/demos') {
    const params = new URLSearchParams(search);
    const queryDemo = params.get('demo');
    if (queryDemo && getDemoBySlug(queryDemo)) {
      return { view: 'demo', slug: queryDemo };
    }
    return { view: 'catalog' };
  }

  const demoMatch = cleanPath.match(/^\/demo\/([^/]+)$/);
  if (demoMatch) {
    const slug = decodeURIComponent(demoMatch[1]);
    return getDemoBySlug(slug) ? { view: 'demo', slug } : { view: 'catalog' };
  }

  return { view: 'catalog' };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() =>
    resolveRoute(window.location.pathname, window.location.search)
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname, window.location.search));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setRoute(resolveRoute(window.location.pathname, window.location.search));
    window.scrollTo({ top: 0 });
  };

  if (route.view === 'catalog') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <AgencyCatalog onNavigate={navigate} />
      </Suspense>
    );
  }

  if (route.view === 'prospector') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <ProspectorTool onNavigate={navigate} />
      </Suspense>
    );
  }

  if (route.view === 'canales') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <ChannelSpyTool onNavigate={navigate} />
      </Suspense>
    );
  }

  if (route.view === 'preview') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <DynamicPreviewPage
          key={route.slug ?? route.search}
          slug={route.slug}
          search={route.search}
          onNavigate={navigate}
        />
      </Suspense>
    );
  }

  const activeDemo = getDemoBySlug(route.slug) ?? DEMOS[0];
  if (activeDemo.slug === 'super-shai') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <SuperShaiLanding key={activeDemo.slug} demo={activeDemo} />
      </Suspense>
    );
  }
  if (activeDemo.slug === 'corona-odontologia') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <CoronaDentalLanding key={activeDemo.slug} demo={activeDemo} />
      </Suspense>
    );
  }
  if (activeDemo.slug === 'dulce-ilusion') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <DulceIlusionLanding key={activeDemo.slug} demo={activeDemo} />
      </Suspense>
    );
  }
  if (activeDemo.slug === 'salon-belleza') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <SalonBeautyLanding key={activeDemo.slug} demo={activeDemo} />
      </Suspense>
    );
  }
  return (
    <Suspense fallback={<RouteLoader />}>
      <LandingPage key={activeDemo.slug} demo={activeDemo} />
    </Suspense>
  );
}

export default App;
