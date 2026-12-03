import { Plus, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SafeImage } from '../../components/SafeImage';
import { SEOHead } from '../../components/SEOHead';
import { useStore } from '../../context/StoreContext';
import {
  deleteCategoryAdmin,
  fetchAllCategoriesAdmin,
  saveCategoryAdmin,
  uploadImageToStorage,
} from '../../lib/dataService';
import { slugify } from '../../lib/formatters';
import type { Category } from '../../types';

export function AdminCategories() {
  const { settings, refreshStore } = useStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const data = await fetchAllCategoriesAdmin();
    setCategories(data);
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setEditingId(undefined);
    setName('');
    setSlug('');
    setDescription('');
    setImageUrl('');
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setImageUrl(cat.image_url);
    setSortOrder(String(cat.sort_order));
    setIsActive(cat.is_active);
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageToStorage(file, 'product-images');
    setImageUrl(url);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCategoryAdmin({
        id: editingId,
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim(),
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
    await deleteCategoryAdmin(id);
    await Promise.all([load(), refreshStore()]);
  };

  return (
    <div className="space-y-6">
      <SEOHead title={`Categories – Admin | ${settings.store_name}`} description="Manage store categories." />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">Categories</h1>
          <p className="text-xs text-gray-600">Organize store collections and category imagery</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D32] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5E20] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm flex flex-col"
          >
            <div className="aspect-[4/3] bg-[#FAF3E0]">
              <SafeImage src={cat.image_url} alt={cat.name} className="h-full w-full object-cover" />
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base font-semibold text-[#1B5E20]">{cat.name}</h2>
                <span className="text-xs text-gray-500">#{cat.sort_order}</span>
              </div>
              <p className="mt-1 text-xs text-gray-600 line-clamp-2">{cat.description}</p>
              <div className="mt-auto pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="rounded-lg border border-[#E5DEC9] px-3 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-[#FAF3E0] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(cat.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Delete ${cat.name}`}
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
                {editingId ? 'Edit Category' : 'Add Category'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!editingId) setSlug(slugify(e.target.value));
                    }}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Slug</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium">Category Image</label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E7D32] bg-white px-3 py-2 text-xs font-semibold text-[#1B5E20] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleUpload(e)} className="hidden" />
                  </label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Or image URL"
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
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-[#2E7D32]"
                  />
                  Active in Storefront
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
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
