import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="space-y-4 rounded-md border border-stone-200 bg-white p-6">
      <h1 className="text-xl font-semibold text-stone-900">Page not found</h1>
      <p className="text-sm text-stone-600">
        The page you requested does not exist in DeutschWerk.
      </p>
      <Link
        to="/"
        className="inline-block rounded border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 hover:bg-stone-100"
      >
        Return to dashboard
      </Link>
    </div>
  );
}
