import { Check, EyeOff, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SEOHead } from '../../components/SEOHead';
import { useStore } from '../../context/StoreContext';
import {
  addReviewAdmin,
  deleteReviewAdmin,
  fetchAllProductsAdmin,
  fetchAllReviewsAdmin,
  updateReviewStatusAdmin,
  uploadImageToStorage,
} from '../../lib/dataService';
import type { Product, Review } from '../../types';

export function AdminReviews() {
  const { settings } = useStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Add review form
  const [productId, setProductId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [revs, prods] = await Promise.all([
        fetchAllReviewsAdmin(),
        fetchAllProductsAdmin(),
      ]);
      setReviews(revs);
      setProducts(prods);
      if (prods[0] && !productId) setProductId(prods[0].id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageToStorage(file, 'product-images');
    setPhotoUrl(url);
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !customerName.trim() || !comment.trim()) return;
    setSaving(true);
    try {
      await addReviewAdmin({
        product_id: productId,
        customer_name: customerName.trim(),
        rating,
        comment: comment.trim(),
        photo_url: photoUrl.trim() || undefined,
        is_approved: true,
        is_featured: true,
      });
      setCustomerName('');
      setComment('');
      setPhotoUrl('');
      setRating(5);
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const toggleApproval = async (rev: Review) => {
    await updateReviewStatusAdmin(rev.id, { is_approved: !rev.is_approved });
    await load();
  };

  const handleDelete = async (id: string) => {
    await deleteReviewAdmin(id);
    await load();
  };

  return (
    <div className="space-y-6">
      <SEOHead title={`Reviews – Admin | ${settings.store_name}`} description="Moderate and add customer reviews." />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">Reviews Management</h1>
          <p className="text-xs text-gray-600">
            Approve customer reviews or add verified WhatsApp feedback manually
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D32] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5E20] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Review Manually</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF3E0] text-xs font-semibold text-[#1B5E20]">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Comment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF3E0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Loading reviews...
                  </td>
                </tr>
              ) : (
                reviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-[#FFF8E7]/40 align-top">
                    <td className="px-4 py-3 font-semibold text-[#1F2937] whitespace-nowrap">
                      {rev.customer_name}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 max-w-[180px]">
                      {rev.product_title || 'Product'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="inline-flex items-center gap-0.5 text-[#C9A227]">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#C9A227]" />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700 max-w-xs">{rev.comment}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          rev.is_approved
                            ? 'bg-[#E8F5E9] text-[#1B5E20]'
                            : 'bg-[#FFF8E7] border border-[#C9A227] text-[#8B6B00]'
                        }`}
                      >
                        {rev.is_approved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => void toggleApproval(rev)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5DEC9] px-3 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-[#FAF3E0] cursor-pointer"
                      >
                        {rev.is_approved ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hide</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(rev.id)}
                        aria-label="Delete review"
                        className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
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

      {/* Add Manual Review Modal */}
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
                Add Customer Review
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddReview} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Product *</label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Nadia Hussain — Lahore"
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Star Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Review Comment *</label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Optional Customer Photo</label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E7D32] bg-white px-3 py-2 text-xs font-semibold text-[#1B5E20] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePhotoUpload(e)}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="Or paste photo URL"
                    className="flex-1 rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
                  />
                </div>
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
                  {saving ? 'Saving...' : 'Publish Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
