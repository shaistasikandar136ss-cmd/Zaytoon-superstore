import { CheckCircle2, HeartHandshake, Leaf, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  const { settings } = useStore();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <SEOHead
        title={`About Us – ${settings.store_name}`}
        description={`Learn how ${settings.store_name} brings quality Clothing, Accessories, Organic Food, and Fashion to households across Pakistan.`}
      />

      <section className="rounded-3xl bg-[#FAF3E0] border border-[#E5DEC9] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2E7D32]">
            {settings.tagline}
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-bold text-[#1B5E20] text-balance">
            Honest Quality for Modern Pakistani Homes
          </h1>
          <p className="mt-4 text-sm sm:text-base text-gray-700 leading-relaxed">
            {settings.store_name} was founded in Pakistan with a simple promise: families shouldn't
            have to visit five crowded markets to find breathable combed cotton clothing, genuine
            Sialkot leather goods, pure raw Potohar honey, and artisan footwear at fair prices.
          </p>
          <p className="mt-3 text-sm sm:text-base text-gray-700 leading-relaxed">
            Every item in our catalog is inspected before dispatch, priced transparently in PKR
            (with international currency viewing for overseas gifting), and backed by Cash on
            Delivery and responsive WhatsApp support.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="rounded-xl bg-[#2E7D32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20]"
            >
              Explore Our Catalog
            </Link>
            <Link
              to="/contact"
              className="rounded-xl border border-[#2E7D32] bg-white px-6 py-3 text-sm font-semibold text-[#1B5E20] hover:bg-[#FAF3E0]"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 min-h-[280px]">
          <SafeImage
            src="/src/assets/images/hero_zaytoon_collection_1795629880589.jpg"
            alt="Curated collection at Zaytoon Superstore"
            eager
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-6 shadow-sm">
          <Leaf className="w-7 h-7 text-[#2E7D32] mb-3" />
          <h2 className="font-heading text-lg font-semibold text-[#1B5E20]">Direct Sourcing</h2>
          <p className="mt-2 text-sm text-gray-600 leading-relaxed">
            We partner directly with cotton weavers, Karak honey harvesters, and Sialkot leather
            craftspeople so freshness and craftsmanship stay high.
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-6 shadow-sm">
          <ShieldCheck className="w-7 h-7 text-[#2E7D32] mb-3" />
          <h2 className="font-heading text-lg font-semibold text-[#1B5E20]">Verified Packing</h2>
          <p className="mt-2 text-sm text-gray-600 leading-relaxed">
            Need a live video or photo check before your parcel leaves? Message our WhatsApp desk on{' '}
            {settings.phone} anytime.
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-6 shadow-sm">
          <HeartHandshake className="w-7 h-7 text-[#2E7D32] mb-3" />
          <h2 className="font-heading text-lg font-semibold text-[#1B5E20]">Nationwide Reach</h2>
          <p className="mt-2 text-sm text-gray-600 leading-relaxed">
            Serving customers across Punjab, Sindh, KPK, Balochistan, Islamabad, and AJK with
            reliable Cash on Delivery couriers.
          </p>
        </div>
      </section>

      <section className="rounded-3xl bg-[#1B5E20] text-[#FFF8E7] p-7 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="font-heading text-2xl font-bold">Our Quality Checklist</h2>
          <ul className="space-y-1.5 text-sm text-[#FAF3E0]/90">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#A5D6A7] shrink-0" />
              <span>100% authentic materials & lab-checked pantry staples</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#A5D6A7] shrink-0" />
              <span>Tamper-evident sealed courier packaging</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#A5D6A7] shrink-0" />
              <span>7-day return & size exchange guarantee</span>
            </li>
          </ul>
        </div>
        <Link
          to="/shop"
          className="rounded-xl bg-[#C9A227] px-6 py-3 text-sm font-bold text-[#1F2937] hover:opacity-95 whitespace-nowrap"
        >
          Start Shopping
        </Link>
      </section>
    </div>
  );
}
