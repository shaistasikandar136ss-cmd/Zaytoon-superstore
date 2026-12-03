import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { submitContactMessage } from '../lib/dataService';
import { buildWhatsAppUrl } from '../lib/formatters';

export function ContactPage() {
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Assalam-o-Alaikum ${settings.store_name}! I have a question.`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      setErrorMsg('Please enter your name and a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setStatus('error');
      setErrorMsg('Please write at least 10 characters in your message.');
      return;
    }

    setStatus('submitting');
    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim() || 'Store Inquiry',
        message: message.trim(),
      });
      setStatus('sent');
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14">
      <SEOHead
        title={`Contact Us – ${settings.store_name}`}
        description={`Reach ${settings.store_name} on WhatsApp ${settings.phone} or email ${settings.email}.`}
      />

      <div className="max-w-2xl mb-10">
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1B5E20]">
          Contact Us
        </h1>
        <p className="mt-2 text-sm sm:text-base text-gray-600">
          Have a question about sizing, bulk gifting, or order tracking? Message us below or reach
          our support desk directly on WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Details */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[#FAF3E0] border border-[#E5DEC9] p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="rounded-xl bg-[#2E7D32] p-2.5 text-white shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-sm font-semibold text-[#1B5E20]">
                  Phone & WhatsApp
                </h2>
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="mt-0.5 block text-base font-bold text-[#1F2937] hover:text-[#2E7D32] tabular-nums"
                >
                  {settings.phone}
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E7D32] hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Open WhatsApp Chat</span>
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-4 border-t border-[#E5DEC9]">
              <div className="rounded-xl bg-[#2E7D32] p-2.5 text-white shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-sm font-semibold text-[#1B5E20]">Email</h2>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-0.5 block text-sm font-medium text-[#1F2937] hover:text-[#2E7D32] break-all"
                >
                  {settings.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-4 border-t border-[#E5DEC9]">
              <div className="rounded-xl bg-[#2E7D32] p-2.5 text-white shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-sm font-semibold text-[#1B5E20]">
                  Service Region
                </h2>
                <p className="mt-0.5 text-sm text-[#1F2937]">
                  {settings.country} — Nationwide Cash on Delivery (Mon–Sat, 9 AM – 9 PM PKT)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-white border border-[#E5DEC9] p-6 sm:p-8 shadow-sm space-y-4"
          >
            <h2 className="font-heading text-xl font-semibold text-[#1B5E20]">
              Send Us a Message
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300 0000000"
                  className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order inquiry / Product question"
                  className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">Message *</label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can our team assist you today?"
                className="w-full rounded-xl border border-[#E5DEC9] bg-[#FFF8E7]/40 px-3.5 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
              />
            </div>

            {status === 'error' && (
              <p className="text-xs font-medium text-red-600">{errorMsg}</p>
            )}
            {status === 'sent' && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5E20]">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                Your message has been received. We will reply shortly!
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="rounded-xl bg-[#2E7D32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1B5E20] transition-colors cursor-pointer disabled:opacity-60"
            >
              {status === 'submitting' ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
