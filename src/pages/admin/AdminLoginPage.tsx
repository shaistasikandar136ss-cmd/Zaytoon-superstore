import { Lock, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { SEOHead } from '../../components/SEOHead';
import { StoreLogo } from '../../components/StoreLogo';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export function AdminLoginPage() {
  const { settings } = useStore();
  const { loading, isAdmin, isSupabaseReady, signIn, enterDemoPreviewAdmin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await signIn(email, password);
    if (res.error) {
      setError(res.error);
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] flex flex-col items-center justify-center px-4 py-12">
      <SEOHead
        title={`Admin Sign In – ${settings.store_name}`}
        description="Restricted store administration portal."
      />

      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5DEC9] p-7 sm:p-9 shadow-sm">
        <div className="flex flex-col items-center text-center mb-7">
          <StoreLogo storeName={settings.store_name} logoUrl={settings.logo_url} />
          <h1 className="mt-4 font-heading text-2xl font-bold text-[#1B5E20]">Admin Portal</h1>
          <p className="mt-1 text-xs text-gray-500">
            Sign in with your Supabase administrator account
          </p>
        </div>

        {!isSupabaseReady && (
          <div className="mb-6 rounded-2xl bg-[#FAF3E0] border border-[#C9A227]/60 p-4 text-xs text-[#1F2937] space-y-2.5">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-[#C9A227] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1B5E20]">Supabase Not Connected Yet</p>
                <p className="mt-0.5 text-gray-600 leading-relaxed">
                  Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to enable live
                  Supabase Auth. You can preview the admin workspace locally below.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={enterDemoPreviewAdmin}
              className="w-full rounded-xl bg-[#1B5E20] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2E7D32] transition-colors cursor-pointer"
            >
              Open Local Preview Admin Console
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-[#1F2937] mb-1">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="shaista.sikandar136.ss@gmail.com"
              className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[#1F2937] mb-1"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !isSupabaseReady}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E7D32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs font-semibold text-[#2E7D32] hover:underline">
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
