import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { SEOHead } from '../../components/SEOHead';
import { useStore } from '../../context/StoreContext';
import { saveSettingsAdmin } from '../../lib/dataService';
import type { CurrencyRate, StoreSettings } from '../../types';

export function AdminSettings() {
  const { settings, currencyRates, refreshStore } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [rates, setRates] = useState<CurrencyRate[]>(currencyRates);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleRateChange = (code: string, value: string) => {
    const num = Number(value);
    setRates((prev) =>
      prev.map((r) => (r.code === code ? { ...r, rate_from_pkr: isNaN(num) ? 0 : num } : r))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await saveSettingsAdmin(form, rates);
      await refreshStore();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <SEOHead title={`Settings – Admin | ${settings.store_name}`} description="Configure store identity and currency exchange rates." />

      <div>
        <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">
          Store Settings & Currency Rates
        </h1>
        <p className="text-xs text-gray-600">
          Customize store name, contact channels, shipping rules, and exchange rates
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Branding & Contact */}
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-6 shadow-sm space-y-4">
          <h2 className="font-heading text-base font-semibold text-[#1B5E20]">
            Store Identity & Contact Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Store Name</label>
              <input
                type="text"
                required
                value={form.store_name}
                onChange={(e) => setForm({ ...form, store_name: e.target.value })}
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Phone Display</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">WhatsApp Number (92...)</label>
              <input
                type="text"
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Support Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Custom Logo URL (optional)</label>
              <input
                type="text"
                value={form.logo_url}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                placeholder="Leave blank to use default SVG logo"
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Free Shipping Over (PKR)</label>
              <input
                type="number"
                value={form.free_shipping_threshold_pkr}
                onChange={(e) =>
                  setForm({ ...form, free_shipping_threshold_pkr: Number(e.target.value) || 0 })
                }
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Flat Shipping Fee (PKR)</label>
              <input
                type="number"
                value={form.flat_shipping_pkr}
                onChange={(e) =>
                  setForm({ ...form, flat_shipping_pkr: Number(e.target.value) || 0 })
                }
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Facebook URL</label>
              <input
                type="url"
                value={form.facebook_url}
                onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Instagram URL</label>
              <input
                type="url"
                value={form.instagram_url}
                onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">TikTok URL</label>
              <input
                type="url"
                value={form.tiktok_url}
                onChange={(e) => setForm({ ...form, tiktok_url: e.target.value })}
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Currency Rates */}
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-6 shadow-sm space-y-4">
          <div>
            <h2 className="font-heading text-base font-semibold text-[#1B5E20]">
              Multi-Currency Exchange Rates (Base: 1 PKR)
            </h2>
            <p className="text-xs text-gray-500">
              Adjust multiplier rates used by the storefront currency switcher
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF3E0] text-xs font-semibold text-[#1B5E20]">
                <tr>
                  <th className="px-4 py-2.5">Currency</th>
                  <th className="px-4 py-2.5">Symbol</th>
                  <th className="px-4 py-2.5">1 PKR Equals</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF3E0]">
                {rates.map((r) => (
                  <tr key={r.code}>
                    <td className="px-4 py-2.5 font-semibold">{r.code}</td>
                    <td className="px-4 py-2.5 text-gray-600">{r.symbol}</td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        step="0.0001"
                        disabled={r.code === 'PKR'}
                        value={r.rate_from_pkr}
                        onChange={(e) => handleRateChange(r.code, e.target.value)}
                        className="w-36 rounded-lg border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3 py-1.5 text-sm tabular-nums disabled:opacity-60"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#2E7D32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving Settings...' : 'Save Settings & Rates'}
          </button>

          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5E20]">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
              Settings saved and applied live!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
