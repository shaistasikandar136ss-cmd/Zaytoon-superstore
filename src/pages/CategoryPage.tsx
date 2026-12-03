import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { categories, products, settings } = useStore();
  const [sortBy, setSortBy] = useState('newest');

  const category = categories.find((c) => c.slug === slug);

  const categoryProducts = useMemo(() => {
    if (!category) return [];
    const list = products.filter((p) => p.category_id === category.id);
    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.sale_price ?? a.price) - (b.sale_price ?? b.price));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.sale_price ?? b.price) - (a.sale_price ?? a.price));
    } else {
      sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return sorted;
  }, [category, products, sortBy]);

  if (!category) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">Category Not Found</h1>
        <p className="mt-2 text-sm text-gray-600">
          This collection may have moved or been updated.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex rounded-xl bg-[#2E7D32] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
      <SEOHead
        title={`${category.name} – ${settings.store_name}`}
        description={category.description || `Shop ${category.name} online in Pakistan.`}
        image={category.image_url}
      />

      <nav className="mb-5 text-xs text-gray-500 flex items-center gap-2">
        <Link to="/" className="hover:text-[#2E7D32]">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#2E7D32]">
          Shop
        </Link>
        <span>/</span>
        <span className="text-[#1B5E20] font-medium">{category.name}</span>
      </nav>

      {/* Category Banner */}
      <div className="mb-8 rounded-3xl bg-[#FAF3E0] border border-[#E5DEC9] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center">
        <div className="md:col-span-7 p-7 sm:p-10">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1B5E20]">
            {category.name}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-gray-700 max-w-xl">
            {category.description}
          </p>
        </div>
        <div className="md:col-span-5 h-52 md:h-60">
          <SafeImage
            src={category.image_url}
            alt={category.name}
            eager
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-[#1B5E20] tabular-nums">
            {categoryProducts.length}
          </span>{' '}
          products in {category.name}
        </p>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort category products"
          className="rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm font-medium text-[#1F2937] focus:border-[#2E7D32] focus:outline-none cursor-pointer"
        >
          <option value="newest">Sort: Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {categoryProducts.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-12 text-center">
          <p className="font-heading text-lg font-semibold">No products in this category yet.</p>
          <Link
            to="/shop"
            className="mt-4 inline-flex rounded-xl bg-[#2E7D32] px-5 py-2.5 text-sm font-semibold text-white"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categoryProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
