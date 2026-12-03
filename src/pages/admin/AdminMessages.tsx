import { Check, Mail, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SEOHead } from '../../components/SEOHead';
import { useStore } from '../../context/StoreContext';
import {
  deleteMessageAdmin,
  fetchMessagesAdmin,
  markMessageReadAdmin,
} from '../../lib/dataService';
import type { ContactMessage } from '../../types';

export function AdminMessages() {
  const { settings } = useStore();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchMessagesAdmin();
      setMessages(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const toggleRead = async (m: ContactMessage) => {
    await markMessageReadAdmin(m.id, !m.is_read);
    await load();
  };

  const handleDelete = async (id: string) => {
    await deleteMessageAdmin(id);
    await load();
  };

  return (
    <div className="space-y-6">
      <SEOHead title={`Messages – Admin | ${settings.store_name}`} description="Customer contact inquiries." />

      <div>
        <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">Customer Messages</h1>
        <p className="text-xs text-gray-600">Contact form inquiries submitted from the storefront</p>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-[#FAF3E0] animate-pulse" />
      ) : messages.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-12 text-center">
          <Mail className="w-8 h-8 text-[#2E7D32] mx-auto mb-2" />
          <p className="font-heading text-base font-semibold">No messages yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl border p-5 shadow-sm transition-colors ${
                m.is_read ? 'bg-white border-[#E5DEC9]' : 'bg-[#FAF3E0] border-[#A5D6A7]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading text-base font-semibold text-[#1B5E20]">
                      {m.subject || 'General Inquiry'}
                    </h2>
                    {!m.is_read && (
                      <span className="rounded-md bg-[#2E7D32] px-2 py-0.5 text-[11px] font-semibold text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">
                    From <strong>{m.name}</strong> ({m.email}
                    {m.phone ? ` · ${m.phone}` : ''}) ·{' '}
                    {new Date(m.created_at).toLocaleDateString('en-PK')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleRead(m)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5DEC9] bg-white px-3 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-[#FAF3E0] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{m.is_read ? 'Mark Unread' : 'Mark Read'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(m.id)}
                    aria-label="Delete message"
                    className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-sm text-[#1F2937] leading-relaxed">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
