import { MessageCircle, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { createCustomerOrder } from '../lib/dataService';
import { buildWhatsAppUrl } from '../lib/formatters';

export function CheckoutPage() {
  const {
    cart,
    cartSubtotalPkr,
    settings,
    currency,
    formatPrice,
    clearCart,
  } = useStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const shippingPkr =
    cartSubtotalPkr === 0 || cartSubtotalPkr >= settings.free_shipping_threshold_pkr
      ? 0
      : settings.flat_shipping_pkr;
  const totalPkr = cartSubtotalPkr + shippingPkr;

  const validateForm = (): boolean => {
    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return false;
    }
    if (!/^[0-9+\-\s]{9,16}$/.test(customerPhone.trim())) {
      setError('Please enter a valid Pakistani phone/WhatsApp number (e.g. 0320 8604933).');
      return false;
    }
    if (city.trim().length < 2) {
      setError('Please enter your city (e.g. Lahore, Karachi, Islamabad).');
      return false;
    }
    if (fullAddress.trim().length < 8) {
      setError('Please enter your complete street address for rider delivery.');
      return false;
    }
    return true;
  };

  const placeOrder = async (paymentMethod: 'COD' | 'WhatsApp') => {
    setError('');
    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const items = cart.map(({ product, quantity }) => {
        const unitPrice =
          product.sale_price !== null && product.sale_price < product.price
            ? product.sale_price
            : product.price;
        return {
          product_id: product.id,
          product_title: product.title,
          unit_price_pkr: unitPrice,
          quantity,
          line_total_pkr: unitPrice * quantity,
        };
      });

      const order = await createCustomerOrder({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        city: city.trim(),
        full_address: fullAddress.trim(),
        notes: notes.trim(),
        payment_method: paymentMethod,
        currency_code: currency,
        subtotal_pkr: cartSubtotalPkr,
        shipping_pkr: shippingPkr,
        total_pkr: totalPkr,
        items,
      });

      if (paymentMethod === 'WhatsApp') {
        const summaryLines = [
          `*New Order #${order.order_number} — ${settings.store_name}*`,
          `Name: ${order.customer_name}`,
          `Phone: ${order.customer_phone}`,
          `City: ${order.city}`,
          `Address: ${order.full_address}`,
          '',
          '*Items:*',
          ...items.map(
            (i) => `• ${i.product_title} x${i.quantity} — ${formatPrice(i.line_total_pkr)}`
          ),
          '',
          `Shipping: ${shippingPkr === 0 ? 'Free' : formatPrice(shippingPkr)}`,
          `Total Payable (COD): ${formatPrice(totalPkr)}`,
          order.notes ? `Notes: ${order.notes}` : '',
        ]
          .filter(Boolean)
          .join('\n');

        const waUrl = buildWhatsAppUrl(settings.whatsapp_number, summaryLines);
        const anchor = document.createElement('a');
        anchor.href = waUrl;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.click();
      }

      clearCart();
      navigate(`/order-confirmation/${order.order_number}`, { state: { order } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
      <SEOHead
        title={`Checkout – ${settings.store_name}`}
        description="Complete your Cash on Delivery or WhatsApp order with fast nationwide shipping across Pakistan."
      />

      <h1 className="font-heading text-3xl font-bold text-[#1B5E20] mb-8">
        Checkout (Cash on Delivery)
      </h1>

      {cart.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-12 text-center">
          <ShoppingBag className="w-10 h-10 text-[#2E7D32] mx-auto mb-3" />
          <p className="font-heading text-lg font-semibold">Your cart is empty</p>
          <Link
            to="/shop"
            className="mt-4 inline-flex rounded-xl bg-[#2E7D32] px-6 py-3 text-sm font-semibold text-white"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Customer Delivery Form */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E5DEC9] p-6 sm:p-8 shadow-sm space-y-5">
            <h2 className="font-heading text-xl font-semibold text-[#1B5E20]">
              Delivery Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ayesha Khan"
                  className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0320 8604933"
                  className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Lahore / Karachi / Islamabad / Faisalabad..."
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">
                Complete Delivery Address *
              </label>
              <textarea
                rows={3}
                required
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="House / Flat No., Street, Sector / Block, Nearest Landmark"
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">
                Order Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred delivery timing, gift note, size preference..."
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
              />
            </div>

            {/* Payment Method */}
            <div className="rounded-2xl bg-[#FAF3E0] border border-[#A5D6A7]/70 p-4">
              <div className="flex items-center gap-2.5 font-heading text-sm font-semibold text-[#1B5E20]">
                <ShieldCheck className="w-5 h-5 text-[#2E7D32]" />
                <span>Payment Method: Cash on Delivery (COD)</span>
              </div>
              <p className="mt-1 text-xs text-gray-600">
                Pay in cash to the courier rider when your parcel arrives at your doorstep.
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void placeOrder('COD')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E7D32] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors cursor-pointer disabled:opacity-60"
              >
                <Truck className="w-4 h-4" />
                <span>{submitting ? 'Placing Order...' : 'Place COD Order'}</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void placeOrder('WhatsApp')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#2E7D32] bg-[#FAF3E0] px-6 py-3.5 text-sm font-semibold text-[#1B5E20] hover:bg-[#2E7D32] hover:text-white transition-colors cursor-pointer disabled:opacity-60"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Place Order via WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5 rounded-3xl bg-[#FAF3E0] border border-[#E5DEC9] p-6 sm:p-7 space-y-5">
            <h2 className="font-heading text-xl font-semibold text-[#1B5E20]">
              Order Summary ({cart.length})
            </h2>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {cart.map(({ product, quantity }) => {
                const unitPrice =
                  product.sale_price !== null && product.sale_price < product.price
                    ? product.sale_price
                    : product.price;
                return (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 rounded-2xl bg-white p-3 border border-[#E5DEC9]"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FAF3E0]">
                      <SafeImage
                        src={product.images?.[0]?.image_url}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#1F2937] truncate">
                        {product.title}
                      </p>
                      <p className="text-xs text-gray-500 tabular-nums">
                        Qty: {quantity} × {formatPrice(unitPrice)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#1B5E20] tabular-nums">
                      {formatPrice(unitPrice * quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#E5DEC9] pt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold tabular-nums">{formatPrice(cartSubtotalPkr)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Nationwide Shipping</span>
                <span className="font-semibold text-[#2E7D32] tabular-nums">
                  {shippingPkr === 0 ? 'Free' : formatPrice(shippingPkr)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#E5DEC9] pt-3 text-base font-bold text-[#1B5E20]">
                <span>Total Payable</span>
                <span className="font-heading text-xl tabular-nums">{formatPrice(totalPkr)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
