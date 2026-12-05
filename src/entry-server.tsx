import { renderToString } from 'react-dom/server';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ROUTES, resolveRoute } from './lib/routes';
import { buildRouteJsonLd, getCanonicalUrl } from './lib/seo';

export { ROUTES };

export function renderRoute(urlPath: string) {
  const route = resolveRoute(urlPath);
  const appHtml = renderToString(
    <ErrorBoundary>
      <App initialPath={route.canonicalPath} />
    </ErrorBoundary>
  );
  const canonicalUrl = getCanonicalUrl(route.canonicalPath);
  const jsonLd = buildRouteJsonLd(route);

  return {
    appHtml,
    route,
    canonicalUrl,
    jsonLd,
  };
}
