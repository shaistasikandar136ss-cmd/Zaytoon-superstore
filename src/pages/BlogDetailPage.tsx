import { ArrowLeft, Check, Copy, MessageCircle, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SafeHtml } from '../components/SafeHtml';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { fetchPublishedBlogs } from '../lib/dataService';
import { buildWhatsAppUrl } from '../lib/formatters';
import type { BlogPost } from '../types';

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useStore();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void fetchPublishedBlogs()
      .then((list) => {
        setPost(list.find((p) => p.slug === slug) || null);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-80 rounded-3xl bg-[#FAF3E0] animate-pulse" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">Article Not Found</h1>
        <Link
          to="/blog"
          className="mt-5 inline-flex rounded-xl bg-[#2E7D32] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Journal
        </Link>
      </div>
    );
  }

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const waShareUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Check out this guide from ${settings.store_name}: ${post.title} — ${currentUrl}`
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.seo_description || post.excerpt,
    image: post.cover_image_url,
    author: {
      '@type': 'Person',
      name: post.author_name,
    },
    datePublished: post.published_at || post.created_at,
  };

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <SEOHead
        title={post.seo_title || `${post.title} – ${settings.store_name}`}
        description={post.seo_description || post.excerpt}
        image={post.cover_image_url}
        type="article"
        structuredData={articleSchema}
      />

      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E7D32] hover:text-[#1B5E20] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Articles</span>
      </Link>

      <header className="space-y-4">
        <div className="text-xs text-gray-500 flex items-center gap-2">
          <span className="font-medium text-[#2E7D32]">{post.author_name}</span>
          <span aria-hidden="true">·</span>
          <span>
            {new Date(post.published_at || post.created_at).toLocaleDateString('en-PK', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>

        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1B5E20] leading-tight text-balance">
          {post.title}
        </h1>
        <p className="text-base sm:text-lg text-gray-600">{post.excerpt}</p>
      </header>

      <div className="my-8 aspect-[16/9] overflow-hidden rounded-3xl bg-[#FAF3E0] border border-[#E5DEC9]">
        <SafeImage
          src={post.cover_image_url}
          alt={post.title}
          eager
          className="h-full w-full object-cover"
        />
      </div>

      <div className="rounded-3xl bg-white border border-[#E5DEC9] p-6 sm:p-10 shadow-sm">
        <SafeHtml html={post.content} />

        {/* Share Buttons */}
        <div className="mt-10 pt-6 border-t border-[#FAF3E0] flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
            <Share2 className="w-4 h-4 text-[#2E7D32]" />
            Share Article
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${currentUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E7D32] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B5E20]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[#E5DEC9] bg-[#FAF3E0] px-4 py-2 text-xs font-semibold text-[#1B5E20] hover:bg-white"
            >
              Facebook
            </a>
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DEC9] bg-white px-4 py-2 text-xs font-semibold text-[#1F2937] hover:bg-[#FAF3E0] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#2E7D32]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-2xl bg-[#FAF3E0] border border-[#E5DEC9] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="font-heading text-base font-semibold text-[#1B5E20]">
            Questions about our products?
          </p>
          <p className="text-xs text-gray-600">
            Chat directly with our Pakistani customer support desk on WhatsApp.
          </p>
        </div>
        <a
          href={waShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-[#2E7D32] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1B5E20] whitespace-nowrap"
        >
          Message {settings.phone}
        </a>
      </div>
    </article>
  );
}
