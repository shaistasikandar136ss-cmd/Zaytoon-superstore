import { Check, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, formatPrice } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const primaryImage = product.images?.[0]?.image_url;
  const hasSale = product.sale_price !== null && product.sale_price < product.price;
  const activePrice = hasSale && product.sale_price !== null ? product.sale_price : product.price;
  const inStock = product.stock_quantity > 0;

  const statusTag = !inStock
    ? 'Out of Stock'
    : hasSale
    ? `Save ${Math.round(((product.price - activePrice) / product.price) * 100)}%`
    : product.is_best_seller
    ? 'Best Seller'
    : null;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inStock) return;
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col rounded-2xl bg-white border border-[#E5DEC9] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md overflow-hidden">
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[#FAF3E0]"
      >
        <SafeImage
          src={primaryImage}
          alt={product.images?.[0]?.alt_text || product.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {statusTag && (
          <span
            className={`absolute top-3 left-3 rounded-md px-2.5 py-1 text-xs font-semibold tracking-wide ${
              !inStock
                ? 'bg-[#1F2937] text-white'
                : hasSale
                ? 'bg-[#2E7D32] text-white'
                : 'bg-[#FAF3E0] text-[#1B5E20] border border-[#A5D6A7]'
            }`}
          >
            {statusTag}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="text-[11px] font-medium uppercase tracking-wider text-[#2E7D32]">
          {product.category?.name || 'Essentials'}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-1 font-heading text-base font-semibold text-[#1F2937] leading-snug line-clamp-2 hover:text-[#2E7D32] transition-colors"
        >
          {product.title}
        </Link>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-base font-bold text-[#1B5E20] tabular-nums">
              {formatPrice(activePrice)}
            </span>
            {hasSale && (
              <span className="text-xs text-gray-400 line-through tabular-nums">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!inStock}
            aria-label={`Add ${product.title} to cart`}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32] ${
              !inStock
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : justAdded
                ? 'bg-[#1B5E20] text-white'
                : 'bg-[#FAF3E0] text-[#1B5E20] hover:bg-[#2E7D32] hover:text-white border border-[#A5D6A7]/70'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{inStock ? 'Add' : 'Sold Out'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
