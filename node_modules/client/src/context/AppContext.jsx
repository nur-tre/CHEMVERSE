import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authAPI, notificationsAPI } from '../services/api.js';
import { translate } from '../utils/translations.js';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('classhub_theme') || 'light');
  const [language, setLanguageState] = useState(() => localStorage.getItem('classhub_language') || 'en');
  const [toasts, setToasts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('classhub_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('classhub_language', language);
  }, [language]);

  const refreshMe = useCallback(async () => {
    if (!localStorage.getItem('classhub_token')) {
      setUser(null);
      setAuthLoading(false);
      return null;
    }
    try {
      const { user: me } = await authAPI.me();
      setUser(me);
      if (me.preferences?.language && !localStorage.getItem('classhub_language')) setLanguageState(me.preferences.language);
      if (me.preferences?.theme && !localStorage.getItem('classhub_theme')) setTheme(me.preferences.theme);
      return me;
    } catch {
      setUser(null);
      localStorage.removeItem('classhub_token');
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
    const onUnauthorized = () => setUser(null);
    window.addEventListener('classhub:unauthorized', onUnauthorized);
    return () => window.removeEventListener('classhub:unauthorized', onUnauthorized);
  }, [refreshMe]);

  const refreshNotifications = useCallback(async () => {
    if (!localStorage.getItem('classhub_token')) return;
    try {
      const data = await notificationsAPI.list();
      setUnreadCount(data.unreadCount || 0);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    if (user) refreshNotifications();
  }, [user, refreshNotifications]);

  const toast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang);
    if (user) {
      // Persist preference on the server; local state is only a UI cache.
      import('../services/api.js').then(({ miscAPI }) =>
        miscAPI.updateProfile({ language: lang }).catch(() => {})
      );
    }
  }, [user]);

  const loginUser = useCallback(async (data) => {
    const result = await authAPI.login(data);
    localStorage.setItem('classhub_token', result.token);
    setUser(result.user);
    setAuthLoading(false);
    return result.user;
  }, []);

  const completeVerification = useCallback(async (data) => {
    const result = await authAPI.verifyEmail(data);
    localStorage.setItem('classhub_token', result.token);
    setUser(result.user);
    return result.user;
  }, []);

  const logoutUser = useCallback(async () => {
    try { await authAPI.logout(); } catch { /* ignore */ }
    localStorage.removeItem('classhub_token');
    setUser(null);
    setUnreadCount(0);
  }, []);

  const t = useCallback((key) => translate(language, key), [language]);

  const value = useMemo(
    () => ({
      user, setUser, authLoading, refreshMe, loginUser, logoutUser, completeVerification,
      theme, toggleTheme: () => setTheme((v) => (v === 'dark' ? 'light' : 'dark')),
      language, setLanguage, t,
      toasts, toast, unreadCount, refreshNotifications,
    }),
    [user, authLoading, refreshMe, loginUser, logoutUser, completeVerification, theme, language, t, toasts, toast, unreadCount, refreshNotifications]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
