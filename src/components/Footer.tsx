import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/formatters';
import { StoreLogo } from './StoreLogo';

export function Footer() {
  const { settings, categories } = useStore();
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Assalam-o-Alaikum ${settings.store_name}! I need help with an order.`
  );

  return (
    <footer className="bg-[#1B5E20] text-[#FFF8E7] border-t border-[#2E7D32]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <StoreLogo
                storeName={settings.store_name}
                logoUrl={settings.logo_url}
                variant="light-text"
              />
            </Link>
            <p className="text-sm font-medium text-[#A5D6A7]">{settings.tagline}</p>
            <p className="text-sm text-[#FAF3E0]/85 leading-relaxed">
              Your trusted Pakistani online superstore for quality Clothing, Accessories,
              Organic Food, and Fashion with nationwide Cash on Delivery.
            </p>
          </div>

          {/* Categories & Shop */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#C9A227]">
              Shop Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FAF3E0]/90">
              <li>
                <Link to="/shop" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/blog" className="hover:text-white transition-colors">
                  Store Journal & Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Info */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#C9A227]">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FAF3E0]/90">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/shipping-delivery" className="hover:text-white transition-colors">
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link to="/return-refund-policy" className="hover:text-white transition-colors">
                  Return & Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#C9A227]">
              Contact & WhatsApp
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#FAF3E0]/90">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#A5D6A7] shrink-0" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#A5D6A7] shrink-0" />
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp: {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#A5D6A7] shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#A5D6A7] shrink-0" />
                <span>{settings.country} (Nationwide COD)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#2E7D32] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A5D6A7]">
          <p>
            © {new Date().getFullYear()} {settings.store_name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/admin" className="hover:text-white transition-colors">
              Admin Portal
            </Link>
            <span>Cash on Delivery · Pakistan</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
