import React from 'react';
import { translate } from '../../utils/i18n.js';

const tr = (key) => translate(localStorage.getItem('cv_lang') || 'en', key);

export default class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error) { console.error('[CHEMVERSE] Render error:', error); }

  render() {
    if (!this.state.failed) return this.props.children;
    return <div className="flex min-h-screen items-center justify-center bg-cream px-6">
      <div className="max-w-md rounded-3xl border border-sand bg-white p-10 text-center shadow-xl">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-mint text-3xl">🌲</div>
        <h1 className="font-display text-2xl font-semibold text-pine">{tr('Page failed to load')}</h1>
        <p className="mt-2 text-sm text-pine/55">{tr('A small error happened. Reload the page — your data is safe.')}</p>
        <button className="btn-primary mt-6" onClick={() => window.location.reload()}>{tr('Reload')}</button>
      </div>
    </div>;
  }
}
