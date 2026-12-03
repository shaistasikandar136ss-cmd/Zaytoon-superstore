import {
  ExternalLink,
  FileText,
  FolderTree,
  Image,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  ShoppingCart,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import { StoreLogo } from '../../components/StoreLogo';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareQuote },
  { to: '/admin/blog', label: 'Blog Posts', icon: FileText },
  { to: '/admin/banners', label: 'Banners', icon: Image },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { loading, isAdmin, isDemoPreviewAdmin, profile, signOut } = useAuth();
  const { settings } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center text-sm font-medium text-[#1B5E20]">
        Loading Admin Console...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#1B5E20] text-[#FFF8E7]">
      <div className="flex items-center justify-between px-5 py-5 border-b border-[#2E7D32]">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <StoreLogo
            storeName={settings.store_name}
            logoUrl={settings.logo_url}
            variant="light-text"
            compact
          />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#A5D6A7] hover:text-white cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#2E7D32] text-white shadow-sm'
                    : 'text-[#FAF3E0]/85 hover:bg-[#2E7D32]/60 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#2E7D32] p-4 space-y-2.5">
        <div className="px-2">
          <p className="text-xs font-semibold text-white truncate">{profile?.email}</p>
          <p className="text-[11px] text-[#A5D6A7]">
            {isDemoPreviewAdmin ? 'Local Preview Mode' : 'Administrator'}
          </p>
        </div>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#FAF3E0] px-3 py-2 text-xs font-semibold text-[#1B5E20] hover:bg-white transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>View Storefront</span>
        </Link>

        <button
          type="button"
          onClick={() => void signOut()}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#A5D6A7]/30 px-3 py-2 text-xs font-medium text-[#FAF3E0] hover:bg-[#2E7D32] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFF8E7] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#1B5E20]">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/40"
          onClick={() => setSidebarOpen(false)}
        >
          <aside className="w-64 h-full" onClick={(e) => e.stopPropagation()}>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E5DEC9] bg-[#FAF3E0]/95 backdrop-blur-sm px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden rounded-xl border border-[#E5DEC9] bg-white p-2 text-[#1B5E20] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-heading text-base font-semibold text-[#1B5E20]">
              Store Administration
            </span>
          </div>

          <Link
            to="/"
            className="text-xs font-semibold text-[#2E7D32] hover:underline whitespace-nowrap"
          >
            Go to Storefront
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
