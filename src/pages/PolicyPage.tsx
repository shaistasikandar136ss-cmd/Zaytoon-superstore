import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';

export type PolicyType = 'privacy' | 'terms' | 'shipping' | 'returns';

export function PolicyPage({ type }: { type: PolicyType }) {
  const { settings, formatPrice } = useStore();

  const contentMap: Record<
    PolicyType,
    { title: string; subtitle: string; sections: Array<{ heading: string; body: string }> }
  > = {
    privacy: {
      title: 'Privacy Policy',
      subtitle: `How ${settings.store_name} collects, protects, and uses your contact details.`,
      sections: [
        {
          heading: '1. Information We Collect',
          body: 'When you place an order, submit a contact form, or subscribe to our newsletter, we collect only the details needed to fulfill and deliver your parcel: your name, phone number, email address, city, and delivery address.',
        },
        {
          heading: '2. How Your Data Is Used',
          body: 'Your contact information is used strictly for order confirmation calls/WhatsApp updates, courier dispatch across Pakistan, and customer support. We never sell or rent customer details to third parties.',
        },
        {
          heading: '3. Data Inquiries',
          body: `To request correction or removal of your contact details, email ${settings.email} or message ${settings.phone} on WhatsApp.`,
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      subtitle: `Guidelines governing purchases made through ${settings.store_name}.`,
      sections: [
        {
          heading: '1. Pricing & Availability',
          body: 'All product prices are anchored in Pakistani Rupees (PKR). Optional USD, AED, and SAR views use our store reference rates for convenience. Orders are subject to stock confirmation.',
        },
        {
          heading: '2. Order Confirmation',
          body: 'Cash on Delivery (COD) and WhatsApp orders may receive a brief verification message or call before dispatch to ensure accurate delivery addresses.',
        },
        {
          heading: '3. Authentic Representation',
          body: 'Minor natural variations in artisanal embroidery, leather grain, or raw honey color are inherent hallmarks of genuine craft and unprocessed sourcing.',
        },
      ],
    },
    shipping: {
      title: 'Shipping & Delivery',
      subtitle: 'Nationwide courier coverage and Cash on Delivery timelines across Pakistan.',
      sections: [
        {
          heading: '1. Delivery Timeframes',
          body: 'Orders placed before 2:00 PM PKT are dispatched the same business day. Major cities (Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan) receive parcels within 2–3 working days; remote regions take 3–5 working days.',
        },
        {
          heading: '2. Shipping Charges',
          body: `Orders above ${formatPrice(
            settings.free_shipping_threshold_pkr
          )} qualify for Free Nationwide Delivery. Orders below this threshold carry a flat courier fee of ${formatPrice(
            settings.flat_shipping_pkr
          )}.`,
        },
        {
          heading: '3. Cash on Delivery (COD)',
          body: 'Pay the exact invoice amount in cash to the rider upon receiving your sealed parcel.',
        },
      ],
    },
    returns: {
      title: 'Return & Refund Policy',
      subtitle: 'Simple 7-day return and exchange coverage for peace of mind.',
      sections: [
        {
          heading: '1. 7-Day Eligibility',
          body: 'Unused Clothing, Fashion, and Accessories with original tags and packaging can be returned or exchanged within 7 days of delivery if damaged, defective, or incorrect.',
        },
        {
          heading: '2. Organic Food Items',
          body: 'For hygiene and food safety, sealed food jars and dry fruit boxes may be returned or replaced if the factory seal arrives damaged or tampered with upon unboxing.',
        },
        {
          heading: '3. How to Request a Return',
          body: `Send your order number and parcel photo via WhatsApp to ${settings.phone} or email ${settings.email}. Approved refunds are issued within 3–5 business days via bank transfer or JazzCash/Easypaisa.`,
        },
      ],
    },
  };

  const doc = contentMap[type];

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14">
      <SEOHead
        title={`${doc.title} – ${settings.store_name}`}
        description={doc.subtitle}
      />

      <div className="rounded-3xl bg-white border border-[#E5DEC9] p-7 sm:p-10 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#2E7D32]">
          Store Policy
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-[#1B5E20]">{doc.title}</h1>
        <p className="mt-2 text-sm text-gray-600">{doc.subtitle}</p>

        <div className="mt-8 space-y-6 border-t border-[#FAF3E0] pt-6">
          {doc.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="font-heading text-lg font-semibold text-[#1F2937]">
                {sec.heading}
              </h2>
              <p className="mt-1.5 text-sm text-gray-700 leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-[#FAF3E0] flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs text-gray-500">
            Questions? Call or WhatsApp {settings.phone}
          </span>
          <Link
            to="/shop"
            className="rounded-xl bg-[#2E7D32] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1B5E20]"
          >
            Return to Store
          </Link>
        </div>
      </div>
    </div>
  );
}
