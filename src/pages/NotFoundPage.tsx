import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';

export function NotFoundPage() {
  const { settings } = useStore();

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <SEOHead
        title={`Page Not Found – ${settings.store_name}`}
        description="The page you are looking for could not be found."
      />
      <p className="font-heading text-5xl font-bold text-[#2E7D32] tabular-nums">404</p>
      <h1 className="mt-3 font-heading text-2xl sm:text-3xl font-bold text-[#1B5E20]">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        The page you requested may have moved or is no longer available.
      </p>
      <div className="mt-7 flex items-center justify-center gap-3">
        <Link
          to="/"
          className="rounded-xl bg-[#2E7D32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20]"
        >
          Back to Home
        </Link>
        <Link
          to="/shop"
          className="rounded-xl border border-[#E5DEC9] bg-white px-6 py-3 text-sm font-semibold text-[#1B5E20] hover:bg-[#FAF3E0]"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  );
}
