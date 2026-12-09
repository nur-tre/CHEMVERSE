const KEY = 'cv_monitor_rules';
export const defaultRules = { siteDown: true, slowPage: true, errors: true };
export const getRules = () => {
  try { return { ...defaultRules, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return defaultRules; }
};
export const saveRules = (rules) => localStorage.setItem(KEY, JSON.stringify(rules));

const EVENT_KEY = 'cv_monitor_events';
export const getEvents = () => {
  try { return JSON.parse(localStorage.getItem(EVENT_KEY) || '[]'); } catch { return []; }
};
export const logEvent = (type, key, params = {}) => {
  const events = getEvents();
  events.unshift({ type, key, params, at: Date.now() });
  localStorage.setItem(EVENT_KEY, JSON.stringify(events.slice(0, 50)));
};
