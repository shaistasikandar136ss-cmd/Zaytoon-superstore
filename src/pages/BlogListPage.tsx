import { ArrowRight, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import { fetchPublishedBlogs } from '../lib/dataService';
import type { BlogPost } from '../types';

export function BlogListPage() {
  const { settings } = useStore();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    void fetchPublishedBlogs()
      .then(setPosts)
      .finally(() => setLoading(false));
  }, []);

  const filtered = posts.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.excerpt.toLowerCase().includes(q) ||
      p.author_name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <SEOHead
        title={`Store Journal & Guides – ${settings.store_name}`}
        description="Read buying guides, fabric care tips, and authentic Pakistani organic food stories."
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1B5E20]">
            Store Journal & Buying Guides
          </h1>
          <p className="mt-1.5 text-sm text-gray-600">
            Helpful stories on pure pantry foods, breathable fabrics, and leather craft
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full rounded-xl border border-[#E5DEC9] bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#2E7D32] focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-[#FAF3E0] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E5DEC9] p-12 text-center">
          <p className="font-heading text-lg font-semibold text-[#1F2937]">No articles found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all flex flex-col"
            >
              <Link to={`/blog/${post.slug}`} className="aspect-[4/3] block bg-[#FAF3E0]">
                <SafeImage
                  src={post.cover_image_url}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="p-6 flex flex-1 flex-col">
                <div className="text-xs text-gray-500 flex items-center gap-2">
                  <span>{post.author_name}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {new Date(post.published_at || post.created_at).toLocaleDateString('en-PK', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <Link
                  to={`/blog/${post.slug}`}
                  className="mt-2 font-heading text-lg font-semibold text-[#1F2937] hover:text-[#2E7D32]"
                >
                  {post.title}
                </Link>
                <p className="mt-2 text-sm text-gray-600 line-clamp-3">{post.excerpt}</p>
                <Link
                  to={`/blog/${post.slug}`}
                  className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2E7D32] hover:text-[#1B5E20]"
                >
                  <span>Read Full Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
