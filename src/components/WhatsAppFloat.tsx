import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/formatters';

export function WhatsAppFloat() {
  const { settings } = useStore();
  const waHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Assalam-o-Alaikum ${settings.store_name}! I would like to inquire about an order.`
  );

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat or order on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#2E7D32] px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#1B5E20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Order</span>
    </a>
  );
}
