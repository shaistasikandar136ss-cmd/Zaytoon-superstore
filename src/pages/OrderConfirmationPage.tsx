import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/formatters';
import type { Order } from '../types';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const { settings, formatPrice } = useStore();
  const order = (location.state as { order?: Order } | null)?.order;

  const waSupportUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Assalam-o-Alaikum ${settings.store_name}! Confirming my Order #${orderNumber || ''}.`
  );

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16">
      <SEOHead
        title={`Order Confirmed #${orderNumber} – ${settings.store_name}`}
        description="Thank you for shopping with us. Your order has been received."
      />

      <div className="rounded-3xl bg-white border border-[#E5DEC9] p-7 sm:p-10 shadow-sm text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#2E7D32]">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-[#2E7D32]">
          Order Confirmed
        </p>
        <h1 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[#1B5E20]">
          Thank You{order?.customer_name ? `, ${order.customer_name}` : ''}!
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Your order reference is{' '}
          <span className="font-bold text-[#1F2937] tabular-nums">#{orderNumber}</span>. Our team
          will contact you on <span className="font-medium">{order?.customer_phone || settings.phone}</span> to verify dispatch.
        </p>

        {order && (
          <div className="mt-8 rounded-2xl bg-[#FAF3E0] border border-[#E5DEC9] p-5 text-left space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-gray-500 block">Delivery Address</span>
                <span className="font-semibold text-[#1F2937]">
                  {order.full_address}, {order.city}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block">Payment Method</span>
                <span className="font-semibold text-[#1B5E20]">
                  {order.payment_method === 'WhatsApp'
                    ? 'WhatsApp + Cash on Delivery'
                    : 'Cash on Delivery (COD)'}
                </span>
              </div>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="border-t border-[#E5DEC9] pt-3 space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-[#1F2937]">
                      {item.product_title} × {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatPrice(item.line_total_pkr)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-[#E5DEC9] pt-2.5 font-bold text-[#1B5E20]">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatPrice(order.total_pkr)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/shop"
            className="rounded-xl bg-[#2E7D32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors"
          >
            Continue Shopping
          </Link>
          <a
            href={waSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#2E7D32] bg-[#FAF3E0] px-5 py-3 text-sm font-semibold text-[#1B5E20] hover:bg-white transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Track on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
