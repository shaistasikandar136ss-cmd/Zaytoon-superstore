import { Clock, FileText, Mail, MessageSquareQuote, Package, ShoppingCart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/SEOHead';
import { useStore } from '../../context/StoreContext';
import {
  fetchAllBlogsAdmin,
  fetchAllCategoriesAdmin,
  fetchAllProductsAdmin,
  fetchAllReviewsAdmin,
  fetchMessagesAdmin,
  fetchOrdersAdmin,
} from '../../lib/dataService';
import type { BlogPost, Category, ContactMessage, Order, Product, Review } from '../../types';

export function AdminDashboard() {
  const { settings, formatPrice } = useStore();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  useEffect(() => {
    Promise.all([
      fetchAllProductsAdmin(),
      fetchAllCategoriesAdmin(),
      fetchOrdersAdmin(),
      fetchAllReviewsAdmin(),
      fetchAllBlogsAdmin(),
      fetchMessagesAdmin(),
    ])
      .then(([p, c, o, r, b, m]) => {
        setProducts(p);
        setCategories(c);
        setOrders(o);
        setReviews(r);
        setBlogs(b);
        setMessages(m);
      })
      .finally(() => setLoading(false));
  }, []);

  const pendingOrders = orders.filter((o) => o.status === 'Pending');
  const pendingReviews = reviews.filter((r) => !r.is_approved);
  const unreadMessages = messages.filter((m) => !m.is_read);
  const totalRevenuePkr = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.total_pkr), 0);

  const orderStatusCounts = (['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'] as const).map(
    (status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    })
  );
  const maxOrderBucket = Math.max(1, ...orderStatusCounts.map((s) => s.count));

  const categoryCounts = categories.map((cat) => ({
    name: cat.name,
    count: products.filter((p) => p.category_id === cat.id).length,
  }));
  const maxCatBucket = Math.max(1, ...categoryCounts.map((c) => c.count));

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#FAF3E0] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <SEOHead
        title={`Admin Dashboard – ${settings.store_name}`}
        description="Store performance overview."
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1B5E20]">
            Dashboard Overview
          </h1>
          <p className="text-sm text-gray-600">
            Real-time snapshot of products, orders, reviews, and articles
          </p>
        </div>
        <div className="rounded-2xl bg-[#FAF3E0] border border-[#E5DEC9] px-4 py-2.5">
          <span className="text-xs text-gray-600 block">Gross Order Volume</span>
          <span className="font-heading text-lg font-bold text-[#1B5E20] tabular-nums">
            {formatPrice(totalRevenuePkr)}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <Link
          to="/admin/products"
          className="rounded-2xl bg-white border border-[#E5DEC9] p-5 shadow-sm hover:border-[#2E7D32] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-gray-500">Total Products</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#1B5E20] tabular-nums">
              {products.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF3E0] p-3 text-[#2E7D32]">
            <Package className="w-6 h-6" />
          </div>
        </Link>

        <Link
          to="/admin/orders"
          className="rounded-2xl bg-white border border-[#E5DEC9] p-5 shadow-sm hover:border-[#2E7D32] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-gray-500">Total Orders</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#1B5E20] tabular-nums">
              {orders.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF3E0] p-3 text-[#2E7D32]">
            <ShoppingCart className="w-6 h-6" />
          </div>
        </Link>

        <Link
          to="/admin/orders"
          className="rounded-2xl bg-white border border-[#E5DEC9] p-5 shadow-sm hover:border-[#2E7D32] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-gray-500">Pending Orders</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#C9A227] tabular-nums">
              {pendingOrders.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF3E0] p-3 text-[#C9A227]">
            <Clock className="w-6 h-6" />
          </div>
        </Link>

        <Link
          to="/admin/reviews"
          className="rounded-2xl bg-white border border-[#E5DEC9] p-5 shadow-sm hover:border-[#2E7D32] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-gray-500">Reviews Pending Approval</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#1B5E20] tabular-nums">
              {pendingReviews.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF3E0] p-3 text-[#2E7D32]">
            <MessageSquareQuote className="w-6 h-6" />
          </div>
        </Link>

        <Link
          to="/admin/blog"
          className="rounded-2xl bg-white border border-[#E5DEC9] p-5 shadow-sm hover:border-[#2E7D32] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-gray-500">Blog Posts</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#1B5E20] tabular-nums">
              {blogs.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF3E0] p-3 text-[#2E7D32]">
            <FileText className="w-6 h-6" />
          </div>
        </Link>

        <Link
          to="/admin/messages"
          className="rounded-2xl bg-white border border-[#E5DEC9] p-5 shadow-sm hover:border-[#2E7D32] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-gray-500">Unread Messages</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#1B5E20] tabular-nums">
              {unreadMessages.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF3E0] p-3 text-[#2E7D32]">
            <Mail className="w-6 h-6" />
          </div>
        </Link>
      </div>

      {/* Simple Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-6 shadow-sm">
          <h2 className="font-heading text-base font-semibold text-[#1B5E20] mb-4">
            Orders by Status
          </h2>
          <div className="space-y-3">
            {orderStatusCounts.map((row) => (
              <div key={row.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-[#1F2937]">{row.status}</span>
                  <span className="tabular-nums text-[#1B5E20] font-semibold">{row.count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#FAF3E0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2E7D32] transition-all duration-300"
                    style={{ width: `${Math.round((row.count / maxOrderBucket) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-6 shadow-sm">
          <h2 className="font-heading text-base font-semibold text-[#1B5E20] mb-4">
            Products by Category
          </h2>
          <div className="space-y-3">
            {categoryCounts.map((row) => (
              <div key={row.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-[#1F2937]">{row.name}</span>
                  <span className="tabular-nums text-[#1B5E20] font-semibold">{row.count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#FAF3E0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C9A227] transition-all duration-300"
                    style={{ width: `${Math.round((row.count / maxCatBucket) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#FAF3E0]">
          <h2 className="font-heading text-base font-semibold text-[#1B5E20]">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-[#2E7D32] hover:underline">
            View All Orders
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF3E0] text-xs font-semibold text-[#1B5E20]">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">City</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF3E0]">
              {orders.slice(0, 5).map((ord) => (
                <tr key={ord.id} className="hover:bg-[#FFF8E7]/50">
                  <td className="px-5 py-3 font-semibold text-[#1B5E20] tabular-nums">
                    {ord.order_number}
                  </td>
                  <td className="px-5 py-3">{ord.customer_name}</td>
                  <td className="px-5 py-3 text-gray-600">{ord.city}</td>
                  <td className="px-5 py-3 font-medium text-xs">{ord.status}</td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums">
                    {formatPrice(ord.total_pkr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
