import { Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SafeImage } from '../../components/SafeImage';
import { SEOHead } from '../../components/SEOHead';
import { useStore } from '../../context/StoreContext';
import {
  deleteProductAdmin,
  fetchAllCategoriesAdmin,
  fetchAllProductsAdmin,
  saveProductAdmin,
  uploadImageToStorage,
} from '../../lib/dataService';
import { slugify } from '../../lib/formatters';
import type { Category, Product } from '../../types';

export function AdminProducts() {
  const { settings, formatPrice, refreshStore } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [editingId, setEditingId] = useState<string | undefined>();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [salePrice, setSalePrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('10');
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        fetchAllProductsAdmin(),
        fetchAllCategoriesAdmin(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const openCreateModal = () => {
    setEditingId(undefined);
    setTitle('');
    setSlug('');
    setCategoryId(categories[0]?.id || '');
    setDescription('');
    setPrice('2500');
    setSalePrice('');
    setStockQuantity('20');
    setIsPublished(true);
    setIsFeatured(false);
    setIsBestSeller(false);
    setIsNewArrival(true);
    setSeoTitle('');
    setSeoDescription('');
    setImageUrls([]);
    setNewImageUrl('');
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setCategoryId(p.category_id || '');
    setDescription(p.description);
    setPrice(String(p.price));
    setSalePrice(p.sale_price !== null ? String(p.sale_price) : '');
    setStockQuantity(String(p.stock_quantity));
    setIsPublished(p.is_published);
    setIsFeatured(p.is_featured);
    setIsBestSeller(p.is_best_seller);
    setIsNewArrival(p.is_new_arrival);
    setSeoTitle(p.seo_title || '');
    setSeoDescription(p.seo_description || '');
    setImageUrls(p.images?.map((i) => i.image_url) || []);
    setNewImageUrl('');
    setError('');
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingImg(true);
    setError('');
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadImageToStorage(file, 'product-images');
        uploaded.push(url);
      }
      setImageUrls((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || Number(price) <= 0) {
      setError('Product title and valid price are required.');
      return;
    }

    setSaving(true);
    try {
      await saveProductAdmin({
        id: editingId,
        category_id: categoryId || null,
        title: title.trim(),
        slug: slug.trim() || slugify(title),
        description: description.trim(),
        price: Number(price),
        sale_price: salePrice.trim() ? Number(salePrice) : null,
        stock_quantity: Math.max(0, Number(stockQuantity) || 0),
        is_published: isPublished,
        is_featured: isFeatured,
        is_best_seller: isBestSeller,
        is_new_arrival: isNewArrival,
        seo_title: seoTitle.trim(),
        seo_description: seoDescription.trim(),
        imageUrls,
      });
      await Promise.all([loadData(), refreshStore()]);
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (p: Product, field: 'is_published' | 'is_featured' | 'is_best_seller') => {
    await saveProductAdmin({
      id: p.id,
      category_id: p.category_id,
      title: p.title,
      slug: p.slug,
      description: p.description,
      price: p.price,
      sale_price: p.sale_price,
      stock_quantity: p.stock_quantity,
      is_published: field === 'is_published' ? !p.is_published : p.is_published,
      is_featured: field === 'is_featured' ? !p.is_featured : p.is_featured,
      is_best_seller: field === 'is_best_seller' ? !p.is_best_seller : p.is_best_seller,
      is_new_arrival: p.is_new_arrival,
      seo_title: p.seo_title,
      seo_description: p.seo_description,
      imageUrls: p.images?.map((i) => i.image_url) || [],
    });
    await Promise.all([loadData(), refreshStore()]);
  };

  const handleDelete = async (id: string) => {
    await deleteProductAdmin(id);
    await Promise.all([loadData(), refreshStore()]);
  };

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.category?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <SEOHead title={`Products – Admin | ${settings.store_name}`} description="Manage store products." />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">Products Management</h1>
          <p className="text-xs text-gray-600">{products.length} total items in catalog</p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D32] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5E20] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full rounded-xl border border-[#E5DEC9] bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
        />
      </div>

      <div className="rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF3E0] text-xs font-semibold text-[#1B5E20]">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Best Seller</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF3E0]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                    Loading products...
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FFF8E7]/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#FAF3E0]">
                          <SafeImage
                            src={p.images?.[0]?.image_url}
                            alt={p.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 max-w-[220px]">
                          <p className="font-semibold text-[#1F2937] truncate">{p.title}</p>
                          <p className="text-[11px] text-gray-400 truncate">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {p.category?.name || 'Uncategorized'}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <span className="font-semibold text-[#1B5E20]">
                        {formatPrice(p.sale_price ?? p.price)}
                      </span>
                      {p.sale_price !== null && (
                        <span className="block text-[11px] text-gray-400 line-through">
                          {formatPrice(p.price)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs">{p.stock_quantity}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void handleQuickToggle(p, 'is_published')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          p.is_published
                            ? 'bg-[#E8F5E9] text-[#1B5E20]'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {p.is_published ? 'Live' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={p.is_featured}
                        onChange={() => void handleQuickToggle(p, 'is_featured')}
                        aria-label={`Featured ${p.title}`}
                        className="h-4 w-4 accent-[#2E7D32] cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={p.is_best_seller}
                        onChange={() => void handleQuickToggle(p, 'is_best_seller')}
                        aria-label={`Best seller ${p.title}`}
                        className="h-4 w-4 accent-[#2E7D32] cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="rounded-lg border border-[#E5DEC9] px-3 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-[#FAF3E0] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(p.id)}
                        aria-label={`Delete ${p.title}`}
                        className="rounded-lg p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-[#FFF8E7] border border-[#E5DEC9] shadow-2xl overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5DEC9] bg-[#FAF3E0] px-6 py-4">
              <h2 className="font-heading text-lg font-bold text-[#1B5E20]">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!editingId) setSlug(slugify(e.target.value));
                    }}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Sale Price (PKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-medium mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min={0}
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div className="flex flex-wrap gap-4 pt-4 text-xs font-medium">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="accent-[#2E7D32]"
                    />
                    Published
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="accent-[#2E7D32]"
                    />
                    Featured
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isBestSeller}
                      onChange={(e) => setIsBestSeller(e.target.checked)}
                      className="accent-[#2E7D32]"
                    />
                    Best Seller
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isNewArrival}
                      onChange={(e) => setIsNewArrival(e.target.checked)}
                      className="accent-[#2E7D32]"
                    />
                    New Arrival
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm"
                />
              </div>

              {/* Images */}
              <div className="space-y-2">
                <label className="block text-xs font-medium">Product Gallery Images</label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-2 rounded-xl border border-[#2E7D32] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B5E20] hover:bg-[#FAF3E0] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImg ? 'Uploading...' : 'Upload Image(s)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => void handleFileUpload(e)}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste image URL..."
                    className="flex-1 rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newImageUrl.trim()) {
                        setImageUrls((prev) => [...prev, newImageUrl.trim()]);
                        setNewImageUrl('');
                      }
                    }}
                    className="rounded-xl bg-[#FAF3E0] border border-[#E5DEC9] px-3 py-2 text-xs font-semibold text-[#1B5E20] cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {imageUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    {imageUrls.map((url, idx) => (
                      <div key={idx} className="relative h-16 w-20 rounded-xl overflow-hidden border border-[#E5DEC9] bg-white">
                        <SafeImage src={url} alt={`Preview ${idx + 1}`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5 text-white cursor-pointer"
                          aria-label="Remove image"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SEO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E5DEC9]">
                <div>
                  <label className="block text-xs font-medium mb-1">SEO Title</label>
                  <input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">SEO Meta Description</label>
                  <input
                    type="text"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#E5DEC9] bg-white px-4 py-2.5 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#2E7D32] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5E20] cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
