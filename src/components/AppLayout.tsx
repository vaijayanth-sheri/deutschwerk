import { ArrowLeft, BookOpen } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';

export function AppLayout() {
  const location = useLocation();
  const isChapterRoute = location.pathname.startsWith('/chapter/');
  const isDashboard = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div
          className={`mx-auto flex items-center justify-between px-4 py-3 sm:px-6 ${
            isChapterRoute ? 'max-w-6xl' : 'max-w-4xl'
          }`}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-stone-900 hover:text-indigo-700"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-200/70">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>DeutschWerk</span>
          </Link>

          <nav aria-label="Main navigation">
            {!isDashboard && (
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-100 hover:text-stone-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main
        className={`mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 ${
          isChapterRoute ? 'max-w-6xl' : 'max-w-4xl'
        }`}
      >
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div
          className={`mx-auto px-4 py-4 text-xs text-stone-500 sm:px-6 ${
            isChapterRoute ? 'max-w-6xl' : 'max-w-4xl'
          }`}
        >
          Chapter completion is saved locally in this browser only and does not sync across
          devices. No answers, scores, or personal data are stored.
        </div>
      </footer>
    </div>
  );
}
