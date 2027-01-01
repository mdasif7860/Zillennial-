import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// When an updated service worker takes over an older installed one, reload once
// so visitors never stay stuck on a stale cached version after a deploy.
if ('serviceWorker' in navigator) {
  let reloading = false;
  const hadController = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });

  // Proactively ask for a fresh service worker check on tab focus
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    navigator.serviceWorker.getRegistration().then((reg) => reg?.update()).catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(<App />);
