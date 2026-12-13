import { useEffect, useState } from 'react';
import { AgencyCatalog } from './components/AgencyCatalog';
import { CoronaDentalLanding } from './components/CoronaDentalLanding';
import { LandingPage } from './components/LandingPage';
import { SuperShaiLanding } from './components/SuperShaiLanding';
import { DEMOS, getDemoBySlug } from './data/demos';

type RouteState =
  | { view: 'catalog' }
  | { view: 'demo'; slug: string };

function resolveRoute(pathname: string, search: string): RouteState {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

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
    return <AgencyCatalog onNavigate={navigate} />;
  }

  const activeDemo = getDemoBySlug(route.slug) ?? DEMOS[0];
  if (activeDemo.slug === 'super-shai') {
    return <SuperShaiLanding key={activeDemo.slug} demo={activeDemo} />;
  }
  if (activeDemo.slug === 'corona-odontologia') {
    return <CoronaDentalLanding key={activeDemo.slug} demo={activeDemo} />;
  }
  return <LandingPage key={activeDemo.slug} demo={activeDemo} />;
}

export default App;
