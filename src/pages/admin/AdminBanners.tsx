import { CheckCircle2, Plus, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SafeImage } from '../../components/SafeImage';
import { SEOHead } from '../../components/SEOHead';
import { useStore } from '../../context/StoreContext';
import {
  deleteBannerAdmin,
  fetchAllBannersAdmin,
  saveBannerAdmin,
  saveSettingsAdmin,
  uploadImageToStorage,
} from '../../lib/dataService';
import type { Banner } from '../../types';

export function AdminBanners() {
  const { settings, currencyRates, refreshStore } = useStore();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [announcement, setAnnouncement] = useState(settings.announcement_text);
  const [announcementSaved, setAnnouncementSaved] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Shop Now');
  const [ctaLink, setCtaLink] = useState('/shop');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const data = await fetchAllBannersAdmin();
    setBanners(data);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSettingsAdmin({ ...settings, announcement_text: announcement }, currencyRates);
    await refreshStore();
    setAnnouncementSaved(true);
    setTimeout(() => setAnnouncementSaved(false), 2000);
  };

  const openCreate = () => {
    setEditingId(undefined);
    setTitle('');
    setSubtitle('');
    setCtaLabel('Shop Collection');
    setCtaLink('/shop');
    setImageUrl('');
    setSortOrder(String(banners.length + 1));
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditingId(b.id);
    setTitle(b.title);
    setSubtitle(b.subtitle);
    setCtaLabel(b.cta_label);
    setCtaLink(b.cta_link);
    setImageUrl(b.image_url);
    setSortOrder(String(b.sort_order));
    setIsActive(b.is_active);
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageToStorage(file, 'banners');
    setImageUrl(url);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBannerAdmin({
        id: editingId,
        title: title.trim(),
        subtitle: subtitle.trim(),
        cta_label: ctaLabel.trim() || 'Shop Collection',
        cta_link: ctaLink.trim() || '/shop',
        image_url: imageUrl.trim(),
        sort_order: Number(sortOrder) || 1,
        is_active: isActive,
      });
      await Promise.all([load(), refreshStore()]);
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteBannerAdmin(id);
    await Promise.all([load(), refreshStore()]);
  };

  return (
    <div className="space-y-8">
      <SEOHead title={`Banners – Admin | ${settings.store_name}`} description="Manage hero banners." />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">
            Homepage Banners & Announcement Bar
          </h1>
          <p className="text-xs text-gray-600">Control hero slides and top promotional strip</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D32] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5E20] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Hero Banner</span>
        </button>
      </div>

      {/* Announcement Bar Editor */}
      <form
        onSubmit={handleSaveAnnouncement}
        className="rounded-2xl bg-white border border-[#E5DEC9] p-5 shadow-sm space-y-3"
      >
        <label className="block font-heading text-sm font-semibold text-[#1B5E20]">
          Top Announcement Bar Text
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            className="flex-1 rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#2E7D32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5E20] cursor-pointer whitespace-nowrap"
          >
            Update Bar
          </button>
        </div>
        {announcementSaved && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5E20]">
            <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
            Announcement bar updated.
          </p>
        )}
      </form>

      {/* Banners List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {banners.map((b) => (
          <div
            key={b.id}
            className="rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm flex flex-col"
          >
            <div className="aspect-[16/9] bg-[#FAF3E0]">
              <SafeImage src={b.image_url} alt={b.title} className="h-full w-full object-cover" />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-gray-500">Order #{b.sort_order}</span>
                <span
                  className={`rounded-md px-2 py-0.5 font-semibold ${
                    b.is_active ? 'bg-[#E8F5E9] text-[#1B5E20]' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {b.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <h2 className="font-heading text-lg font-bold text-[#1B5E20]">{b.title}</h2>
              <p className="mt-1 text-xs text-gray-600 line-clamp-2">{b.subtitle}</p>
              <div className="mt-auto pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  className="rounded-lg border border-[#E5DEC9] px-3 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-[#FAF3E0] cursor-pointer"
                >
                  Edit Slide
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(b.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Delete ${b.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#FFF8E7] border border-[#E5DEC9] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5DEC9] bg-[#FAF3E0] px-6 py-4">
              <h2 className="font-heading text-lg font-bold text-[#1B5E20]">
                {editingId ? 'Edit Hero Banner' : 'Add Hero Banner'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBanner} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Headline *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Subtitle</label>
                <textarea
                  rows={2}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Button Text</label>
                  <input
                    type="text"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Button Link</label>
                  <input
                    type="text"
                    value={ctaLink}
                    onChange={(e) => setCtaLink(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Banner Image *</label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E7D32] bg-white px-3 py-2 text-xs font-semibold text-[#1B5E20] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleUpload(e)}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Or banner image URL"
                    className="flex-1 rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-medium mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-[#2E7D32]"
                  />
                  Active on Homepage
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#E5DEC9] bg-white px-4 py-2 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#2E7D32] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
