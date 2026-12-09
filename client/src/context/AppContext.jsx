import { useCallback, useEffect, useMemo, useState } from 'react';
import { authAPI, progressAPI, userAPI } from '../services/api.js';
import { translate } from '../utils/i18n.js';
import { AppContext } from './context.js';

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('cv_theme') || 'light');
  const [language, setLanguageState] = useState(() => localStorage.getItem('cv_lang') || 'en');
  const [toasts, setToasts] = useState([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('cv_theme', theme);
  }, [theme]);

  const refresh = useCallback(async () => {
    if (!localStorage.getItem('cv_access')) { setUser(null); setLoading(false); return; }
    try { const d = await authAPI.me(); setUser(d.user); } catch { localStorage.removeItem('cv_access'); setUser(null); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const refreshNotifications = useCallback(async () => {
    if (!localStorage.getItem('cv_access')) return;
    try { const d = await progressAPI.notifications(); setUnread((d.notifications || []).filter((n) => !n.read).length); } catch { /* silent */ }
  }, []);
  useEffect(() => { if (user) refreshNotifications(); }, [user, refreshNotifications]);

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const signIn = useCallback(async (data) => {
    const d = await authAPI.login(data);
    localStorage.setItem('cv_access', d.access);
    localStorage.setItem('cv_refresh', d.refresh);
    setUser(d.user);
    return d.user;
  }, []);

  useEffect(() => { localStorage.setItem('cv_lang', language); }, [language]);
  const setLanguage = useCallback((lang) => {
    setLanguageState(lang);
    if (localStorage.getItem('cv_access')) userAPI.update({ language: lang }).catch(() => {});
  }, []);
  const t = useCallback((key) => translate(language, key), [language]);

  const signOut = useCallback(async () => {
    try { await authAPI.logout(); } catch { /* ignore */ }
    localStorage.removeItem('cv_access');
    localStorage.removeItem('cv_refresh');
    setUser(null); setUnread(0);
  }, []);

  const value = useMemo(() => ({
    user, setUser, loading, refresh, signIn, signOut, theme, toggleTheme: () => setTheme((v) => v === 'light' ? 'dark' : 'light'),
    language, setLanguage, t, toasts, toast, unread, refreshNotifications,
  }), [user, loading, refresh, signIn, signOut, theme, language, setLanguage, t, toasts, toast, unread, refreshNotifications]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
