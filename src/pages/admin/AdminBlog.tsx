import { Plus, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { RichTextEditor } from '../../components/RichTextEditor';
import { SafeImage } from '../../components/SafeImage';
import { SEOHead } from '../../components/SEOHead';
import { useStore } from '../../context/StoreContext';
import {
  deleteBlogAdmin,
  fetchAllBlogsAdmin,
  saveBlogAdmin,
  uploadImageToStorage,
} from '../../lib/dataService';
import { slugify } from '../../lib/formatters';
import type { BlogPost, BlogStatus } from '../../types';

export function AdminBlog() {
  const { settings } = useStore();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [authorName, setAuthorName] = useState('Shaista Sikandar');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [status, setStatus] = useState<BlogStatus>('published');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const data = await fetchAllBlogsAdmin();
    setPosts(data);
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setEditingId(undefined);
    setTitle('');
    setSlug('');
    setExcerpt('');
    setContent('<p>Write your guide here...</p>');
    setCoverImageUrl('');
    setAuthorName('Shaista Sikandar');
    setSeoTitle('');
    setSeoDescription('');
    setStatus('published');
    setModalOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setCoverImageUrl(post.cover_image_url);
    setAuthorName(post.author_name);
    setSeoTitle(post.seo_title || '');
    setSeoDescription(post.seo_description || '');
    setStatus(post.status);
    setModalOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageToStorage(file, 'blog-images');
    setCoverImageUrl(url);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBlogAdmin({
        id: editingId,
        title: title.trim(),
        slug: slug.trim() || slugify(title),
        excerpt: excerpt.trim(),
        content,
        cover_image_url: coverImageUrl.trim(),
        author_name: authorName.trim() || 'Editorial Team',
        seo_title: seoTitle.trim(),
        seo_description: seoDescription.trim(),
        status,
        published_at: status === 'published' ? new Date().toISOString() : null,
      });
      await load();
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteBlogAdmin(id);
    await load();
  };

  return (
    <div className="space-y-6">
      <SEOHead title={`Blog Posts – Admin | ${settings.store_name}`} description="Manage blog articles." />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#1B5E20]">Blog Management</h1>
          <p className="text-xs text-gray-600">Create SEO articles and buying guides</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D32] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5E20] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Article</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {posts.map((post) => (
          <div
            key={post.id}
            className="rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden shadow-sm flex flex-col"
          >
            <div className="aspect-[4/3] bg-[#FAF3E0]">
              <SafeImage
                src={post.cover_image_url}
                alt={post.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-gray-500">{post.author_name}</span>
                <span
                  className={`rounded-md px-2 py-0.5 font-semibold ${
                    post.status === 'published'
                      ? 'bg-[#E8F5E9] text-[#1B5E20]'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {post.status === 'published' ? 'Published' : 'Draft'}
                </span>
              </div>
              <h2 className="font-heading text-base font-semibold text-[#1F2937] line-clamp-2">
                {post.title}
              </h2>
              <p className="mt-1 text-xs text-gray-600 line-clamp-2">{post.excerpt}</p>
              <div className="mt-auto pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="rounded-lg border border-[#E5DEC9] px-3 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-[#FAF3E0] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(post.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Delete ${post.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-3xl rounded-3xl bg-[#FFF8E7] border border-[#E5DEC9] shadow-2xl overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5DEC9] bg-[#FAF3E0] px-6 py-4">
              <h2 className="font-heading text-lg font-bold text-[#1B5E20]">
                {editingId ? 'Edit Blog Post' : 'Write New Blog Post'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Article Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!editingId) setSlug(slugify(e.target.value));
                    }}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Slug</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Author Name</label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Publish Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as BlogStatus)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Cover Image</label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E7D32] bg-white px-3 py-2 text-xs font-semibold text-[#1B5E20] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Cover</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleCoverUpload(e)}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                    placeholder="Or cover image URL"
                    className="flex-1 rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Short Excerpt</label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Article Content</label>
                <RichTextEditor value={content} onChange={setContent} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E5DEC9]">
                <div>
                  <label className="block text-xs font-medium mb-1">SEO Title</label>
                  <input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">SEO Meta Description</label>
                  <input
                    type="text"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#E5DEC9] bg-white px-4 py-2 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#2E7D32] px-6 py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
