import { Suspense, lazy, useEffect, useState } from 'react';
import { BcvRateTicker } from './components/BcvRateTicker';
import { DEMOS, getDemoBySlug } from './data/demos';
import { recordPageVisitCookie } from './utils/cookieManager';

const AppSystemChrome = lazy(() =>
  import('./components/AppSystemChrome').then((m) => ({ default: m.AppSystemChrome }))
);
const AgencyCatalog = lazy(() =>
  import('./components/AgencyCatalog').then((m) => ({ default: m.AgencyCatalog }))
);
const CoronaDentalLanding = lazy(() =>
  import('./components/CoronaDentalLanding').then((m) => ({ default: m.CoronaDentalLanding }))
);
const DulceIlusionLanding = lazy(() =>
  import('./components/DulceIlusionLanding').then((m) => ({ default: m.DulceIlusionLanding }))
);
const FoundationLanding = lazy(() =>
  import('./components/FoundationLanding').then((m) => ({ default: m.FoundationLanding }))
);
const FootballAcademyLanding = lazy(() =>
  import('./components/FootballAcademyLanding').then((m) => ({ default: m.FootballAcademyLanding }))
);
const GastroMenuLanding = lazy(() =>
  import('./components/GastroMenuLanding').then((m) => ({ default: m.GastroMenuLanding }))
);
const PastryBoutiqueLanding = lazy(() =>
  import('./components/PastryBoutiqueLanding').then((m) => ({ default: m.PastryBoutiqueLanding }))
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
const BarberHqApp = lazy(() =>
  import('./pages/BarberHqApp').then((m) => ({ default: m.BarberHqApp }))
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
  | { view: 'barber-hq'; search: string }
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

  if (
    cleanPath === '/barber-hq' ||
    cleanPath === '/barber-office-pro' ||
    cleanPath === '/demo/barber-hq' ||
    cleanPath === '/app/barberia'
  ) {
    return { view: 'barber-hq', search };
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
    recordPageVisitCookie(window.location.pathname);
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname, window.location.search));
      recordPageVisitCookie(window.location.pathname);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setRoute(resolveRoute(window.location.pathname, window.location.search));
    recordPageVisitCookie(window.location.pathname);
    window.scrollTo({ top: 0 });
  };

  const renderActiveView = () => {
    if (route.view === 'catalog') {
      return <AgencyCatalog onNavigate={navigate} />;
    }

    if (route.view === 'prospector') {
      return <ProspectorTool onNavigate={navigate} />;
    }

    if (route.view === 'canales') {
      return <ChannelSpyTool onNavigate={navigate} />;
    }

    if (route.view === 'barber-hq') {
      return <BarberHqApp search={route.search} onNavigate={navigate} />;
    }

    if (route.view === 'preview') {
      return (
        <DynamicPreviewPage
          key={route.slug ?? route.search}
          slug={route.slug}
          search={route.search}
          onNavigate={navigate}
        />
      );
    }

    const activeDemo = getDemoBySlug(route.slug) ?? DEMOS[0];
    if (activeDemo.slug === 'afem-merida' || activeDemo.niche === 'Fútbol y Academias') {
      return <FootballAcademyLanding key={activeDemo.slug} demo={activeDemo} />;
    }
    if (activeDemo.slug === 'gotas-de-esperanza' || activeDemo.niche === 'Fundaciones y ONG') {
      return <FoundationLanding key={activeDemo.slug} demo={activeDemo} />;
    }
    if (activeDemo.slug === 'super-shai') {
      return <SuperShaiLanding key={activeDemo.slug} demo={activeDemo} />;
    }
    if (activeDemo.slug === 'corona-odontologia') {
      return <CoronaDentalLanding key={activeDemo.slug} demo={activeDemo} />;
    }
    if (activeDemo.slug === 'agridulce-sabores') {
      return <PastryBoutiqueLanding key={activeDemo.slug} demo={activeDemo} />;
    }
    if (activeDemo.slug === 'dulce-ilusion') {
      return <DulceIlusionLanding key={activeDemo.slug} demo={activeDemo} />;
    }
    if (activeDemo.slug === 'brasa-urbana' || activeDemo.niche === 'Gastronomía') {
      return <GastroMenuLanding key={activeDemo.slug} demo={activeDemo} />;
    }
    if (activeDemo.slug === 'salon-belleza') {
      return <SalonBeautyLanding key={activeDemo.slug} demo={activeDemo} />;
    }
    return <LandingPage key={activeDemo.slug} demo={activeDemo} />;
  };

  return (
    <>
      <BcvRateTicker />
      <Suspense fallback={<RouteLoader />}>{renderActiveView()}</Suspense>
      <Suspense fallback={null}>
        <AppSystemChrome routeView={route.view === 'barber-hq' ? 'demo' : route.view} />
      </Suspense>
    </>
  );
}

export default App;
