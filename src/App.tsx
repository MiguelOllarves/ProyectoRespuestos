import { useEffect, useState } from 'react';
import { AgencyCatalog } from './components/AgencyCatalog';
import { LandingPage } from './components/LandingPage';
import { DEFAULT_DEMO_SLUG, DEMOS, getDemoBySlug } from './data/demos';

type RouteState =
  | { view: 'catalog' }
  | { view: 'demo'; slug: string };

function resolveRoute(pathname: string, search: string): RouteState {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/catalogo' || cleanPath === '/demos') {
    return { view: 'catalog' };
  }

  const demoMatch = cleanPath.match(/^\/demo\/([^/]+)$/);
  if (demoMatch) {
    const slug = decodeURIComponent(demoMatch[1]);
    return getDemoBySlug(slug) ? { view: 'demo', slug } : { view: 'catalog' };
  }

  const params = new URLSearchParams(search);
  const queryDemo = params.get('demo');
  if (queryDemo && getDemoBySlug(queryDemo)) {
    return { view: 'demo', slug: queryDemo };
  }

  return { view: 'demo', slug: DEFAULT_DEMO_SLUG };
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
  return <LandingPage key={activeDemo.slug} demo={activeDemo} />;
}

export default App;
