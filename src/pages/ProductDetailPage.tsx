import { CheckCircle2, MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { fetchApprovedReviews, submitCustomerReview } from '../lib/dataService';
import { buildWhatsAppUrl } from '../lib/formatters';
import type { Review } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { products, settings, addToCart, formatPrice } = useStore();

  const product = products.find((p) => p.slug === slug);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'idle' | 'submitting' | 'submitted' | 'error'>(
    'idle'
  );
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    if (product) {
      void fetchApprovedReviews(product.id).then(setReviews);
    }
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category_id === product.category_id)
      .slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">Product Not Found</h1>
        <p className="mt-2 text-sm text-gray-600">
          This product is no longer available or the link is incorrect.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex rounded-xl bg-[#2E7D32] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const hasSale = product.sale_price !== null && product.sale_price < product.price;
  const effectivePrice = hasSale && product.sale_price !== null ? product.sale_price : product.price;
  const inStock = product.stock_quantity > 0;
  const images = product.images?.length
    ? product.images
    : [{ id: 'fallback', product_id: product.id, image_url: '', alt_text: product.title, sort_order: 0 }];
  const activeImage = images[selectedImageIdx] || images[0];

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  const productUrl = typeof window !== 'undefined' ? window.location.href : '';
  const whatsappMessage = [
    `Assalam-o-Alaikum ${settings.store_name}! I want to order:`,
    `Product: ${product.title}`,
    `Price: ${formatPrice(effectivePrice)}`,
    `Quantity: ${quantity}`,
    `Total: ${formatPrice(effectivePrice * quantity)}`,
    `Link: ${productUrl}`,
  ].join('\n');
  const whatsappHref = buildWhatsAppUrl(settings.whatsapp_number, whatsappMessage);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.seo_description || product.description,
    image: activeImage.image_url,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'PKR',
      price: String(effectivePrice),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: productUrl,
    },
    ...(reviews.length > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: avgRating,
            reviewCount: String(reviews.length),
          },
        }
      : {}),
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewerName.trim().length < 2 || reviewComment.trim().length < 8) {
      setReviewStatus('error');
      setReviewError('Please provide your name and at least 8 characters for your review.');
      return;
    }
    setReviewStatus('submitting');
    setReviewError('');
    try {
      await submitCustomerReview({
        product_id: product.id,
        customer_name: reviewerName.trim(),
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewStatus('submitted');
      setReviewerName('');
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      setReviewStatus('error');
      setReviewError(err instanceof Error ? err.message : 'Unable to submit review.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
      <SEOHead
        title={product.seo_title || `${product.title} – ${settings.store_name}`}
        description={product.seo_description || product.description.slice(0, 155)}
        image={activeImage.image_url}
        type="product"
        structuredData={productSchema}
      />

      {/* Breadcrumbs */}
      <nav className="mb-6 text-xs text-gray-500 flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-[#2E7D32]">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#2E7D32]">
          Shop
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/category/${product.category.slug}`} className="hover:text-[#2E7D32]">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#1B5E20] font-medium truncate max-w-xs">{product.title}</span>
      </nav>

      {/* Main Contiguous Product Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#FAF3E0] border border-[#E5DEC9]">
            <SafeImage
              src={activeImage.image_url}
              alt={activeImage.alt_text || product.title}
              eager
              className="h-full w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                    idx === selectedImageIdx
                      ? 'border-[#2E7D32] shadow-sm'
                      : 'border-[#E5DEC9] opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img.image_url}
                    alt={img.alt_text || `${product.title} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Purchase Info & CTAs */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E5DEC9] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2E7D32]">
              {product.category?.name || 'Store Essential'}
            </span>
            <span
              className={`text-xs font-semibold ${
                inStock ? 'text-[#1B5E20]' : 'text-red-600'
              }`}
            >
              {inStock ? `In Stock (${product.stock_quantity} available)` : 'Out of Stock'}
            </span>
          </div>

          <h1 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[#1F2937] text-balance">
            {product.title}
          </h1>

          {/* Rating Summary */}
          <div className="mt-3 flex items-center gap-2 text-xs text-gray-600">
            <div className="flex items-center gap-0.5 text-[#C9A227]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-[#C9A227] text-[#C9A227]" />
              ))}
            </div>
            <span className="font-semibold text-[#1F2937] tabular-nums">{avgRating}</span>
            <span>·</span>
            <a href="#reviews" className="hover:underline">
              {reviews.length} customer {reviews.length === 1 ? 'review' : 'reviews'}
            </a>
          </div>

          {/* Pricing */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-heading text-3xl font-bold text-[#1B5E20] tabular-nums">
              {formatPrice(effectivePrice)}
            </span>
            {hasSale && (
              <>
                <span className="text-base text-gray-400 line-through tabular-nums">
                  {formatPrice(product.price)}
                </span>
                <span className="text-xs font-semibold text-[#2E7D32]">
                  Save {Math.round(((product.price - effectivePrice) / product.price) * 100)}%
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-sm sm:text-base text-gray-700 leading-relaxed">
            {product.description}
          </p>

          {/* Quantity & Actions */}
          <div className="mt-7 pt-6 border-t border-[#FAF3E0] space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[#1F2937]">Quantity</span>
              <div className="inline-flex items-center rounded-xl border border-[#E5DEC9] bg-[#FAF3E0]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-[#1B5E20] hover:bg-white rounded-l-xl cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock_quantity || 99, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-2.5 text-[#1B5E20] hover:bg-white rounded-r-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => addToCart(product, quantity)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E7D32] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#2E7D32] bg-[#FAF3E0] px-6 py-3.5 text-sm font-semibold text-[#1B5E20] hover:bg-[#2E7D32] hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Delivery Assurances */}
          <div className="mt-6 rounded-2xl bg-[#FAF3E0] p-4 space-y-2.5 text-xs text-[#1F2937]">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#2E7D32] shrink-0" />
              <span>
                Free Cash on Delivery on orders above{' '}
                {formatPrice(settings.free_shipping_threshold_pkr)} across Pakistan.
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#2E7D32] shrink-0" />
              <span>7-day hassle-free exchange & quality guarantee.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section id="reviews" className="mt-14 pt-10 border-t border-[#E5DEC9]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-heading text-2xl font-bold text-[#1B5E20]">
              Customer Reviews ({reviews.length})
            </h2>

            {reviews.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E5DEC9] p-6 text-sm text-gray-600">
                No published reviews for this product yet. Share your experience using the form!
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-white border border-[#E5DEC9] p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-sm font-semibold text-[#1B5E20]">
                        {rev.customer_name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(rev.created_at).toLocaleDateString('en-PK')}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-[#C9A227] text-[#C9A227]' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-2.5 text-sm text-gray-700 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write a Review Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-2xl bg-[#FAF3E0] border border-[#E5DEC9] p-6 space-y-4"
            >
              <h3 className="font-heading text-lg font-semibold text-[#1B5E20]">
                Write a Customer Review
              </h3>

              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1.5">
                  Your Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= reviewRating
                            ? 'fill-[#C9A227] text-[#C9A227]'
                            : 'text-gray-300 hover:text-[#C9A227]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="reviewer-name"
                  className="block text-xs font-medium text-[#1F2937] mb-1"
                >
                  Your Name & City
                </label>
                <input
                  id="reviewer-name"
                  type="text"
                  required
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="e.g. Sara Ahmed — Lahore"
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block text-xs font-medium text-[#1F2937] mb-1"
                >
                  Review Comment
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the quality, sizing, or delivery experience was..."
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>

              {reviewStatus === 'error' && (
                <p className="text-xs font-medium text-red-600">{reviewError}</p>
              )}
              {reviewStatus === 'submitted' && (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5E20]">
                  <CheckCircle2 className="w-4 h-4 text-[#2E7D32] shrink-0" />
                  Thank you! Your review has been submitted for approval.
                </p>
              )}

              <button
                type="submit"
                disabled={reviewStatus === 'submitting'}
                className="w-full rounded-xl bg-[#2E7D32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors cursor-pointer disabled:opacity-60"
              >
                {reviewStatus === 'submitting' ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#E5DEC9]">
          <h2 className="font-heading text-2xl font-bold text-[#1B5E20] mb-6">
            Related Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
