import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getRules, logEvent } from './monitorRules.js';
import api from '../../services/api.js';

let slowWarned = false;

export default function Monitor() {
  const location = useLocation();

  // Rule 1 — site goes down: poll the backend, record one event when unreachable.
  useEffect(() => {
    let warned = false;
    const check = async () => {
      if (!getRules().siteDown) return;
      try { await api.get('/status', { timeout: 8000 }); warned = false; }
      catch { if (!warned) { logEvent('siteDown', 'siteDownToast'); warned = true; } }
    };
    check();
    const id = setInterval(check, 60000);
    return () => clearInterval(id);
  }, []);

  // Rule 2 — slow page: record how long the route content needed to appear.
  useEffect(() => {
    if (!getRules().slowPage) return;
    const start = performance.now();
    let frame; let stopped = false;
    const wait = () => {
      if (stopped) return;
      if (document.querySelector('h1')) {
        const ms = performance.now() - start;
        if (!slowWarned && ms > 5000) { slowWarned = true; logEvent('slowPage', 'slowPageToast', { ms: Math.round(ms) }); }
        return;
      }
      if (performance.now() - start > 10000) return;
      frame = requestAnimationFrame(wait);
    };
    frame = requestAnimationFrame(wait);
    return () => { stopped = true; cancelAnimationFrame(frame); };
  }, [location.pathname]);

  // Rule 3 — errors add up: record after three errors in a row.
  useEffect(() => {
    let count = 0;
    const onError = () => {
      if (!getRules().errors) return;
      count += 1;
      if (count >= 3) { logEvent('errors', 'errorsToast'); count = 0; }
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onError);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onError);
    };
  }, []);

  return null;
}
