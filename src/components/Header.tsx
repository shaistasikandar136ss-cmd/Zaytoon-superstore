import { ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { CurrencyCode } from '../types';
import { StoreLogo } from './StoreLogo';

export function Header() {
  const {
    settings,
    categories,
    cartCount,
    setCartOpen,
    currency,
    setCurrency,
  } = useStore();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setMobileMenuOpen(false);
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Slim dismissible announcement bar */}
      {announcementVisible && settings.announcement_text && (
        <div className="hidden sm:flex items-center justify-center bg-[#1B5E20] text-[#FFF8E7] text-xs px-4 py-1.5 relative">
          <p className="truncate max-w-4xl text-center font-medium">
            {settings.announcement_text}
          </p>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-[#A5D6A7] hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main single-row sticky header */}
      <header className="bg-[#FFF8E7]/95 backdrop-blur-md border-b border-[#E5DEC9]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 py-3">
          {/* Zone 1: Brand Logo */}
          <Link to="/" className="shrink-0 focus-visible:outline-2 focus-visible:outline-[#2E7D32] rounded-lg">
            <StoreLogo storeName={settings.store_name} logoUrl={settings.logo_url} compact />
          </Link>

          {/* Zone 2: Primary Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#1F2937]"
          >
            <Link
              to="/"
              className="hover:text-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </Link>
            <Link
              to="/shop"
              className="hover:text-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
            >
              Shop
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setCatDropdownOpen(true)}
              onMouseLeave={() => setCatDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCatDropdownOpen((v) => !v)}
                className="inline-flex items-center gap-1 hover:text-[#2E7D32] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
              >
                <span>Categories</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {catDropdownOpen && (
                <div className="absolute left-0 top-full pt-1 w-48 z-50">
                  <div className="rounded-2xl bg-white border border-[#E5DEC9] shadow-lg py-2">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/category/${cat.slug}`}
                        onClick={() => setCatDropdownOpen(false)}
                        className="block px-4 py-2 text-sm text-[#1F2937] hover:bg-[#FAF3E0] hover:text-[#1B5E20] transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/blog"
              className="hover:text-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
            >
              Blog
            </Link>
            <Link
              to="/about"
              className="hover:text-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
            >
              About
            </Link>
            <Link
              to="/contact"
              className="hover:text-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </Link>
          </nav>

          {/* Zone 3: Search, Currency Switcher, Cart & Mobile Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-44 xl:w-56 rounded-xl border border-[#E5DEC9] bg-white pl-3.5 pr-9 py-2 text-xs text-[#1F2937] placeholder:text-gray-400 focus:border-[#2E7D32] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-2.5 text-gray-500 hover:text-[#2E7D32] cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <label className="sr-only" htmlFor="currency-select">
              Select Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2 text-xs font-semibold text-[#1B5E20] focus:border-[#2E7D32] focus:outline-none cursor-pointer min-h-[38px]"
            >
              <option value="PKR">PKR</option>
              <option value="USD">USD</option>
              <option value="AED">AED</option>
              <option value="SAR">SAR</option>
            </select>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart with ${cartCount} items`}
              className="relative inline-flex items-center gap-2 rounded-xl bg-[#2E7D32] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1B5E20] transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#C9A227] px-1.5 text-[11px] font-bold text-[#1F2937] tabular-nums">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="lg:hidden rounded-xl border border-[#E5DEC9] bg-white p-2 text-[#1B5E20] hover:bg-[#FAF3E0] cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E5DEC9] bg-[#FAF3E0] px-4 py-4 space-y-4">
            <form onSubmit={handleSearch} className="flex items-center relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Clothing, Food, Fashion..."
                aria-label="Search products"
                className="w-full rounded-xl border border-[#E5DEC9] bg-white pl-3.5 pr-10 py-2.5 text-sm text-[#1F2937] focus:border-[#2E7D32] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-3 text-[#2E7D32]"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <nav className="grid grid-cols-2 gap-2 text-sm font-medium">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-white px-3.5 py-2.5 text-[#1F2937] hover:text-[#2E7D32]"
              >
                Home
              </Link>
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-white px-3.5 py-2.5 text-[#1F2937] hover:text-[#2E7D32]"
              >
                All Products
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/category/${c.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-white px-3.5 py-2.5 text-[#1F2937] hover:text-[#2E7D32]"
                >
                  {c.name}
                </Link>
              ))}
              <Link
                to="/blog"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-white px-3.5 py-2.5 text-[#1F2937] hover:text-[#2E7D32]"
              >
                Blog
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-white px-3.5 py-2.5 text-[#1F2937] hover:text-[#2E7D32]"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-white px-3.5 py-2.5 text-[#1F2937] hover:text-[#2E7D32]"
              >
                Contact
              </Link>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
