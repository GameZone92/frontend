import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Must run before App so games find their platform adapter configured.
import './app/gamesPlatform';
import App from './App';
import { ErrorBoundary } from '@shared/components/ErrorBoundary';
import './index.css';
import { setGameSkin } from './games/core';
import { reloadForStaleChunk } from '@shared/utils/staleChunk';

// Vite fires this when a lazy chunk (or its CSS) from an older deploy 404s.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadForStaleChunk()) event.preventDefault();
});

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Missing #root element');

// Quick way to try game skins quickly
const s = new URLSearchParams(location.search).get('skin');
if (s) setGameSkin(s)

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
