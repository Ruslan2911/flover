import React from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F7F8F5] p-6 text-[#18251E]">
          <div className="max-w-sm rounded-2xl border border-[#E1E6DC] bg-white p-6 text-center">
            <h1 className="font-display text-2xl font-semibold">Щось пішло не так</h1>
            <p className="mt-2 text-sm text-[#5B6B61]">
              Спробуй оновити сторінку. Твої дані про рослини залишаються збереженими локально.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#24573E] px-5 py-2 text-sm font-medium text-white hover:bg-[#1C4430]"
            >
              Оновити сторінку
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);

// Register Workbox service worker after app mounts so SW issues never block rendering
try {
  registerSW({immediate: true});
} catch {
  // Service worker unsupported or blocked by browser privacy settings
}
