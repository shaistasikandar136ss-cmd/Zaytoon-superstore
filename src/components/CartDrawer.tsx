import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotalPkr,
    settings,
    formatPrice,
  } = useStore();

  if (!cartOpen) return null;

  const freeThreshold = settings.free_shipping_threshold_pkr || 5000;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotalPkr);
  const progressPct = Math.min(100, Math.round((cartSubtotalPkr / freeThreshold) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={() => setCartOpen(false)}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#FFF8E7] shadow-2xl border-l border-[#E5DEC9]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5DEC9] bg-[#FAF3E0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#2E7D32]" />
            <h2 className="font-heading text-lg font-semibold text-[#1B5E20]">Your Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="rounded-xl p-2 text-gray-600 hover:bg-white hover:text-[#1B5E20] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free delivery progress */}
        <div className="border-b border-[#E5DEC9] bg-white/70 px-5 py-3">
          <p className="text-xs font-medium text-[#1F2937]">
            {remainingForFree === 0
              ? 'You unlocked Free Cash on Delivery across Pakistan!'
              : `Add ${formatPrice(remainingForFree)} more for Free Nationwide Delivery`}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5DEC9]">
            <div
              className="h-full bg-[#2E7D32] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FAF3E0] text-[#2E7D32]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="font-heading text-base font-semibold text-[#1F2937]">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-gray-600 max-w-xs">
                Explore our Clothing, Accessories, Organic Food, and Fashion essentials.
              </p>
              <Link
                to="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#2E7D32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors"
              >
                Browse Store
              </Link>
            </div>
          ) : (
            cart.map(({ product, quantity }) => {
              const unitPrice =
                product.sale_price !== null && product.sale_price < product.price
                  ? product.sale_price
                  : product.price;
              return (
                <div
                  key={product.id}
                  className="flex gap-3.5 rounded-2xl bg-white p-3 border border-[#E5DEC9]"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FAF3E0]"
                  >
                    <SafeImage
                      src={product.images?.[0]?.image_url}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="font-heading text-sm font-semibold text-[#1F2937] line-clamp-2 hover:text-[#2E7D32]"
                      >
                        {product.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.title}`}
                        className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-auto pt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-[#E5DEC9] bg-[#FAF3E0]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#1B5E20] hover:bg-white rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#1B5E20] hover:bg-white rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#1B5E20] tabular-nums">
                        {formatPrice(unitPrice * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#E5DEC9] bg-[#FAF3E0] p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-heading text-lg font-bold text-[#1B5E20] tabular-nums">
                {formatPrice(cartSubtotalPkr)}
              </span>
            </div>
            <p className="text-xs text-gray-600">
              Pay via Cash on Delivery or complete instantly on WhatsApp.
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              <Link
                to="/checkout"
                onClick={() => setCartOpen(false)}
                className="flex items-center justify-center rounded-xl bg-[#2E7D32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors"
              >
                Proceed to Checkout
              </Link>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="flex items-center justify-center rounded-xl border border-[#A5D6A7] bg-white px-5 py-2.5 text-sm font-medium text-[#1B5E20] hover:bg-[#FAF3E0] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
