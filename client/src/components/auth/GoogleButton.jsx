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
          nav(d.user.role === 'admin' ? '/adminNurmuhammad' : '/dashboard');
        } catch (err) { toast(errorMessage(err), 'error'); }
      },
    });
    window.google.accounts.id.renderButton(ref.current, { theme: 'outline', size: 'large', width: 320, text: 'continue_with' });
  }, [ready, setUser, toast, t, nav]);

  if (!CLIENT_ID) return <p className="mt-3 text-center text-xs text-pine/45">{t('Google sign-in needs GOOGLE_CLIENT_ID in settings.')}</p>;
  return <div className="mt-4 flex justify-center" ref={ref} />;
}
