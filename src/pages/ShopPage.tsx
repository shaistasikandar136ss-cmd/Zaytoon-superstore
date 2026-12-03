import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';

const ITEMS_PER_PAGE = 8;

export function ShopPage() {
  const { products, categories, settings, formatPrice } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [maxPrice, setMaxPrice] = useState<number>(12000);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
    setSortBy(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  const effectiveMaxCatalogPrice = useMemo(() => {
    const prices = products.map((p) => p.price);
    return Math.max(10000, ...prices);
  }, [products]);

  useEffect(() => {
    setMaxPrice(effectiveMaxCatalogPrice);
  }, [effectiveMaxCatalogPrice]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const price = p.sale_price !== null && p.sale_price < p.price ? p.sale_price : p.price;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.category?.name || '').toLowerCase().includes(q);
      const matchesCat =
        selectedCategory === 'all' ||
        p.category?.slug === selectedCategory ||
        p.category_id === selectedCategory;
      const matchesPrice = price <= maxPrice;
      return matchesQuery && matchesCat && matchesPrice;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.sale_price ?? a.price) - (b.sale_price ?? b.price));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.sale_price ?? b.price) - (a.sale_price ?? a.price));
    } else {
      sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return sorted;
  }, [products, query, selectedCategory, maxPrice, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const clearFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSortBy('newest');
    setMaxPrice(effectiveMaxCatalogPrice);
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
      <SEOHead
        title={`Shop All Products – ${settings.store_name}`}
        description="Browse Clothing, Accessories, Organic Food, and Fashion with nationwide Cash on Delivery across Pakistan."
      />

      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-[#1B5E20]">Shop All Products</h1>
        <p className="mt-1 text-sm text-gray-600">
          Showing <span className="font-semibold tabular-nums">{filtered.length}</span> products across Pakistan
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mb-8 rounded-2xl bg-[#FAF3E0] border border-[#E5DEC9] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search kurtas, leather bags, Sidr honey..."
              aria-label="Search catalog"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white pl-10 pr-4 py-2.5 text-sm text-[#1F2937] focus:border-[#2E7D32] focus:outline-none"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-3 bg-white rounded-xl border border-[#E5DEC9] px-3.5 py-2">
            <SlidersHorizontal className="w-4 h-4 text-[#2E7D32] shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Max Price</span>
                <span className="font-semibold text-[#1B5E20] tabular-nums">
                  {formatPrice(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={effectiveMaxCatalogPrice}
                step={250}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Maximum price filter"
                className="w-full accent-[#2E7D32] cursor-pointer"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              aria-label="Sort products"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1F2937] focus:border-[#2E7D32] focus:outline-none cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-[#2E7D32] text-white'
                  : 'bg-white text-[#1F2937] hover:bg-[#E8F5E9]'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setPage(1);
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat.slug
                    ? 'bg-[#2E7D32] text-white'
                    : 'bg-white text-[#1F2937] hover:bg-[#E8F5E9]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {(query || selectedCategory !== 'all' || maxPrice < effectiveMaxCatalogPrice) && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E20] hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {paginated.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-12 text-center">
          <p className="font-heading text-lg font-semibold text-[#1F2937]">
            No products matched your filters
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Try clearing your search or expanding the price range.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-xl bg-[#2E7D32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5E20] cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {paginated.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-[#E5DEC9] bg-white px-4 py-2 text-sm font-medium text-[#1F2937] disabled:opacity-40 hover:bg-[#FAF3E0] cursor-pointer"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPage(i + 1)}
                  className={`h-10 w-10 rounded-xl text-sm font-semibold tabular-nums cursor-pointer ${
                    safePage === i + 1
                      ? 'bg-[#2E7D32] text-white'
                      : 'bg-white border border-[#E5DEC9] text-[#1F2937] hover:bg-[#FAF3E0]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-xl border border-[#E5DEC9] bg-white px-4 py-2 text-sm font-medium text-[#1F2937] disabled:opacity-40 hover:bg-[#FAF3E0] cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
