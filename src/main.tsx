import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

const rootElement = document.getElementById('root')!;
const appTree = (
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

if (rootElement.innerHTML.trim().length > 0 && !rootElement.innerHTML.includes('<!--ssr-outlet-->')) {
  hydrateRoot(rootElement, appTree);
} else {
  createRoot(rootElement).render(appTree);
}
