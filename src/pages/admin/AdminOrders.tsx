import { Eye, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SEOHead } from '../../components/SEOHead';
import { useStore } from '../../context/StoreContext';
import { fetchOrdersAdmin, updateOrderStatusAdmin } from '../../lib/dataService';
import type { Order, OrderStatus } from '../../types';

const STATUS_OPTIONS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function AdminOrders() {
  const { settings, formatPrice } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchOrdersAdmin();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatusAdmin(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status });
    }
  };

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.order_number.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.customer_phone.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <SEOHead title={`Orders – Admin | ${settings.store_name}`} description="Manage customer orders." />

      <div>
        <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">Orders Management</h1>
        <p className="text-xs text-gray-600">
          Track Cash on Delivery and WhatsApp orders across Pakistan
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, name, phone, city..."
            className="w-full rounded-xl border border-[#E5DEC9] bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...STATUS_OPTIONS].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#2E7D32] text-white'
                  : 'bg-white border border-[#E5DEC9] text-[#1F2937] hover:bg-[#FAF3E0]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF3E0] text-xs font-semibold text-[#1B5E20]">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">City & Phone</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF3E0]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    Loading orders...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#FFF8E7]/40">
                    <td className="px-4 py-3 font-semibold text-[#1B5E20] tabular-nums">
                      {ord.order_number}
                      <span className="block text-[11px] font-normal text-gray-400">
                        {new Date(ord.created_at).toLocaleDateString('en-PK')}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">{ord.customer_name}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      <span className="font-medium text-[#1F2937]">{ord.city}</span>
                      <span className="block tabular-nums">{ord.customer_phone}</span>
                    </td>
                    <td className="px-4 py-3 text-xs">{ord.payment_method}</td>
                    <td className="px-4 py-3 font-bold text-[#1B5E20] tabular-nums">
                      {formatPrice(ord.total_pkr)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          void handleStatusChange(ord.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Order status for ${ord.order_number}`}
                        className="rounded-lg border border-[#E5DEC9] bg-[#FAF3E0] px-2.5 py-1.5 text-xs font-semibold text-[#1B5E20] cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5DEC9] px-3 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-[#FAF3E0] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#FFF8E7] border border-[#E5DEC9] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5DEC9] bg-[#FAF3E0] px-6 py-4">
              <h2 className="font-heading text-lg font-bold text-[#1B5E20]">
                Order #{selectedOrder.order_number}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-lg text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="rounded-2xl bg-white border border-[#E5DEC9] p-4 space-y-1.5">
                <p>
                  <span className="text-gray-500">Customer:</span>{' '}
                  <strong>{selectedOrder.customer_name}</strong>
                </p>
                <p>
                  <span className="text-gray-500">Phone:</span>{' '}
                  <strong className="tabular-nums">{selectedOrder.customer_phone}</strong>
                </p>
                <p>
                  <span className="text-gray-500">Address:</span> {selectedOrder.full_address},{' '}
                  {selectedOrder.city}
                </p>
                {selectedOrder.notes && (
                  <p>
                    <span className="text-gray-500">Notes:</span> {selectedOrder.notes}
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-white border border-[#E5DEC9] p-4 space-y-2">
                <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-[#2E7D32]">
                  Ordered Items
                </h3>
                {(selectedOrder.items || []).map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <span>
                      {item.product_title} × {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatPrice(item.line_total_pkr)}
                    </span>
                  </div>
                ))}
                <div className="border-t border-[#FAF3E0] pt-2 flex justify-between font-bold text-[#1B5E20]">
                  <span>Total ({selectedOrder.payment_method})</span>
                  <span className="tabular-nums">{formatPrice(selectedOrder.total_pkr)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
