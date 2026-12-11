import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, errorMessage } from '../../services/api.js';
import { useApp } from '../../context/useApp.js';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function GoogleButton() {
  const { setUser, toast, t } = useApp();
  const nav = useNavigate();
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID) return;
    if (window.google?.accounts?.id) { setReady(true); return; }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => setReady(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!ready || !ref.current || !window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: async ({ credential }) => {
        try {
          const d = await authAPI.google(credential);
          localStorage.setItem('cv_access', d.access);
          localStorage.setItem('cv_refresh', d.refresh);
          setUser(d.user);
          toast(t('Signed in with Google.'));
          nav(d.user.role === 'admin' && d.user.email === 'nuurtren@gmail.com' ? '/adminNurmuhammad' : '/dashboard');
        } catch (err) { toast(errorMessage(err), 'error'); }
      },
    });
    window.google.accounts.id.renderButton(ref.current, { theme: 'outline', size: 'large', width: 320, text: 'continue_with' });
  }, [ready, setUser, toast, t, nav]);

  const gLogo = <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2.5 24 .5 14.6.5 6.5 6.1 2.6 14.6l7.8 6.1C12.4 14.1 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9.1h12.4c-.5 2.9-2.1 5.3-4.5 7l7.3 5.7c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.4 28.3c-.5-1.4-.8-2.8-.8-4.3s.3-2.9.8-4.3l-7.8-6.1C.9 17 0 20.4 0 24s.9 7 2.6 10.4l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-5.8l-7.3-5.7c-2 1.4-4.7 2.2-8.7 2.2-6.3 0-11.6-4.6-13.6-10.4l-7.8 6.1C6.5 41.9 14.6 48 24 48z"/></svg>;
  const fallback = <button type="button" onClick={() => toast(t('Google sign-in needs GOOGLE_CLIENT_ID in settings.'), 'error')}
    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-sand bg-white px-5 py-3 text-sm font-semibold text-pine transition hover:bg-cream">
    {gLogo} {t('Continue with Google')}
  </button>;

  if (!CLIENT_ID) return <div className="mt-4 space-y-2">{fallback}
    <p className="text-center text-[11px] text-pine/45">{t('Google sign-in needs GOOGLE_CLIENT_ID in settings.')}</p>
  </div>;
  return <div className="mt-4 w-full" ref={ref}>{!ready ? fallback : null}</div>;
}
