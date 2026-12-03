import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { fetchApprovedReviews, fetchPublishedBlogs, subscribeNewsletter } from '../lib/dataService';
import { buildWhatsAppUrl } from '../lib/formatters';
import type { BlogPost, Review } from '../types';

export function HomePage() {
  const { settings, categories, products, banners } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'submitting' | 'done' | 'error'>(
    'idle'
  );
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    void fetchApprovedReviews().then((data) => setReviews(data.slice(0, 3)));
    void fetchPublishedBlogs().then((data) => setBlogs(data.slice(0, 3)));
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % banners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [banners.length]);

  const activeBanner = banners[slideIdx] || banners[0];
  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 4);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_best_seller).slice(0, 4);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterState('error');
      setNewsletterMsg('Please enter a valid email address.');
      return;
    }
    setNewsletterState('submitting');
    try {
      await subscribeNewsletter(cleaned);
      setNewsletterState('done');
      setNewsletterMsg('Thank you for subscribing to store updates and seasonal offers.');
      setNewsletterEmail('');
    } catch {
      setNewsletterState('error');
      setNewsletterMsg('Could not subscribe right now. Please try again.');
    }
  };

  const storeSchema = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: settings.store_name,
    description: `${settings.tagline} — Shop Clothing, Accessories, Organic Food, and Fashion across Pakistan.`,
    telephone: settings.phone,
    email: settings.email,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'PK',
    },
  };

  return (
    <div>
      <SEOHead
        title={`${settings.store_name} – ${settings.tagline} | Pakistan`}
        description="Shop Clothing, Accessories, Organic Food, and Fashion across Pakistan with Cash on Delivery and instant WhatsApp ordering."
        structuredData={storeSchema}
      />

      {/* 1. Hero Banner Slider */}
      {activeBanner && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 pb-10">
          <div className="relative overflow-hidden rounded-3xl bg-[#FAF3E0] border border-[#E5DEC9] shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center p-7 sm:p-10 lg:p-12 order-2 lg:order-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#2E7D32]">
                  {settings.tagline}
                </p>
                <h1 className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#1B5E20] leading-[1.15] text-balance">
                  {activeBanner.title}
                </h1>
                <p className="mt-4 text-base text-[#1F2937]/85 max-w-xl leading-relaxed">
                  {activeBanner.subtitle}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to={activeBanner.cta_link || '/shop'}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors whitespace-nowrap"
                  >
                    <span>{activeBanner.cta_label || 'Shop Collection'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsapp_number,
                      `Assalam-o-Alaikum ${settings.store_name}! I would like to place an order.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#2E7D32] bg-white px-5 py-3 text-sm font-semibold text-[#1B5E20] hover:bg-[#FAF3E0] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-[#2E7D32]" />
                    <span>Order on WhatsApp</span>
                  </a>
                </div>

                {banners.length > 1 && (
                  <div className="mt-8 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIdx((prev) => (prev - 1 + banners.length) % banners.length)
                      }
                      aria-label="Previous banner"
                      className="rounded-xl border border-[#E5DEC9] bg-white p-2 text-[#1B5E20] hover:bg-[#2E7D32] hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1.5">
                      {banners.map((b, idx) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSlideIdx(idx)}
                          aria-label={`Show banner ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === slideIdx ? 'w-6 bg-[#2E7D32]' : 'w-2 bg-[#A5D6A7]'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev + 1) % banners.length)}
                      aria-label="Next banner"
                      className="rounded-xl border border-[#E5DEC9] bg-white p-2 text-[#1B5E20] hover:bg-[#2E7D32] hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[460px] order-1 lg:order-2">
                <SafeImage
                  src={activeBanner.image_url}
                  alt={activeBanner.title}
                  eager
                  className="h-full w-full object-cover lg:h-full"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1B5E20]">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Curated essentials across four everyday collections
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-[#2E7D32] hover:text-[#1B5E20] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category_id === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF3E0]">
                  <SafeImage
                    src={cat.image_url}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-lg font-semibold text-[#1F2937] group-hover:text-[#2E7D32] transition-colors">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-medium text-[#2E7D32] tabular-nums">
                      {count} items
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-600 line-clamp-2">{cat.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1B5E20]">
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Hand-picked favorites trusted by families across Pakistan
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-[#2E7D32] hover:text-[#1B5E20] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Shop All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section className="bg-[#FAF3E0]/80 border-y border-[#E5DEC9] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1B5E20]">
                New Arrivals
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Fresh seasonal releases in clothing, pantry foods, and footwear
              </p>
            </div>
            <Link
              to="/shop?sort=newest"
              className="text-sm font-semibold text-[#2E7D32] hover:text-[#1B5E20] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>See Latest</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1B5E20]">
              Best Sellers
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Our most reordered products nationwide
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-[#2E7D32] hover:text-[#1B5E20] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Browse All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="rounded-3xl bg-[#1B5E20] text-[#FFF8E7] p-7 sm:p-10">
          <div className="max-w-2xl mb-8">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold">
              Why Shop with {settings.store_name}
            </h2>
            <p className="mt-2 text-sm text-[#A5D6A7]">
              Built for Pakistani households seeking honest quality, transparent pricing, and fast service.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl bg-[#2E7D32]/60 p-5 border border-[#A5D6A7]/25">
              <Truck className="w-6 h-6 text-[#C9A227] mb-3" />
              <h3 className="font-heading text-base font-semibold">Nationwide Delivery</h3>
              <p className="mt-1.5 text-xs text-[#FAF3E0]/85 leading-relaxed">
                Fast 2–4 day courier dispatch to Lahore, Karachi, Islamabad, and 120+ cities across Pakistan.
              </p>
            </div>
            <div className="rounded-2xl bg-[#2E7D32]/60 p-5 border border-[#A5D6A7]/25">
              <MessageCircle className="w-6 h-6 text-[#C9A227] mb-3" />
              <h3 className="font-heading text-base font-semibold">Instant WhatsApp Order</h3>
              <p className="mt-1.5 text-xs text-[#FAF3E0]/85 leading-relaxed">
                Order directly on {settings.phone} with live confirmation and photo verification before dispatch.
              </p>
            </div>
            <div className="rounded-2xl bg-[#2E7D32]/60 p-5 border border-[#A5D6A7]/25">
              <ShieldCheck className="w-6 h-6 text-[#C9A227] mb-3" />
              <h3 className="font-heading text-base font-semibold">Cash on Delivery</h3>
              <p className="mt-1.5 text-xs text-[#FAF3E0]/85 leading-relaxed">
                Inspect your sealed parcel at your doorstep and pay conveniently in cash upon delivery.
              </p>
            </div>
            <div className="rounded-2xl bg-[#2E7D32]/60 p-5 border border-[#A5D6A7]/25">
              <RotateCcw className="w-6 h-6 text-[#C9A227] mb-3" />
              <h3 className="font-heading text-base font-semibold">Easy 7-Day Returns</h3>
              <p className="mt-1.5 text-xs text-[#FAF3E0]/85 leading-relaxed">
                Hassle-free size exchange or refund within 7 days for unused items in original packaging.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Customer Reviews */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
          <div className="mb-6">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1B5E20]">
              Trusted by Customers Across Pakistan
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Verified feedback from recent deliveries
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl bg-white border border-[#E5DEC9] p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#C9A227]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating ? 'fill-[#C9A227] text-[#C9A227]' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm text-[#1F2937] leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#FAF3E0]">
                  <p className="font-heading text-sm font-semibold text-[#1B5E20]">
                    {rev.customer_name}
                  </p>
                  {rev.product_title && (
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{rev.product_title}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Latest Blog Posts */}
      {blogs.length > 0 && (
        <section className="bg-[#FAF3E0]/80 border-t border-[#E5DEC9] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1B5E20]">
                  From Our Journal
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Buying guides, fabric care, and pantry tips
                </p>
              </div>
              <Link
                to="/blog"
                className="text-sm font-semibold text-[#2E7D32] hover:text-[#1B5E20] inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>All Articles</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogs.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all flex flex-col"
                >
                  <Link to={`/blog/${post.slug}`} className="aspect-[4/3] block bg-[#FAF3E0]">
                    <SafeImage
                      src={post.cover_image_url}
                      alt={post.title}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="p-5 flex flex-1 flex-col">
                    <div className="text-xs text-gray-500 flex items-center gap-2">
                      <span>{post.author_name}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(post.published_at || post.created_at).toLocaleDateString('en-PK', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="mt-2 font-heading text-lg font-semibold text-[#1F2937] hover:text-[#2E7D32] line-clamp-2"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">{post.excerpt}</p>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2E7D32] hover:text-[#1B5E20]"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Newsletter Signup */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="rounded-3xl bg-[#FAF3E0] border border-[#A5D6A7]/70 p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-heading text-2xl font-bold text-[#1B5E20]">
              Get Seasonal Arrivals & Family Bundle Offers
            </h2>
            <p className="mt-1.5 text-sm text-gray-600">
              Join our mailing list for new lawn collections, fresh Sidr honey harvests, and exclusive store discounts.
            </p>
          </div>
          <form onSubmit={handleNewsletterSubmit} className="w-full lg:w-auto flex-1 max-w-md">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="flex-1 rounded-xl border border-[#E5DEC9] bg-white px-4 py-3 text-sm text-[#1F2937] focus:border-[#2E7D32] focus:outline-none"
              />
              <button
                type="submit"
                disabled={newsletterState === 'submitting'}
                className="rounded-xl bg-[#2E7D32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {newsletterState === 'submitting' ? 'Joining...' : 'Subscribe'}
              </button>
            </div>
            {newsletterState === 'done' && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5E20]">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                {newsletterMsg}
              </p>
            )}
            {newsletterState === 'error' && (
              <p className="mt-2 text-xs font-medium text-red-600">{newsletterMsg}</p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
