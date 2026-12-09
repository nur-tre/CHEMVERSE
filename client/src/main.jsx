import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { Toasts } from './components/ui/Common.jsx';
import Snowfall from './components/ui/Snowfall.jsx';
import Ornaments from './components/ui/Ornaments.jsx';
import Garland from './components/ui/Garland.jsx';
import SparkleCursor from './components/ui/SparkleCursor.jsx';
import ClickSparkles from './components/ui/ClickSparkles.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import './index.css';

// In development a cached service worker can serve stale assets and cause a
// blank screen after every rebuild. Enable it only for production builds.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><ErrorBoundary><AppProvider><Snowfall /><Ornaments global /><Garland /><SparkleCursor /><ClickSparkles /><App /><Toasts /></AppProvider></ErrorBoundary></BrowserRouter></React.StrictMode>
);
