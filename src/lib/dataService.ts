import {
  DEFAULT_CURRENCY_RATES,
  DEFAULT_SETTINGS,
  SAMPLE_BANNERS,
  SAMPLE_BLOG_POSTS,
  SAMPLE_CATEGORIES,
  SAMPLE_MESSAGES,
  SAMPLE_ORDERS,
  SAMPLE_PRODUCTS,
  SAMPLE_REVIEWS,
} from '../data/sampleData';
import type {
  Banner,
  BlogPost,
  Category,
  ContactMessage,
  CurrencyCode,
  CurrencyRate,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  Review,
  StoreSettings,
} from '../types';
import { generateOrderNumber } from './formatters';
import { isSupabaseConfigured, supabase } from './supabase';

// Local preview store used strictly when VITE_SUPABASE_URL is not yet configured
const LOCAL_STORAGE_KEY = 'zaytoon_preview_db_v1';

interface LocalPreviewDB {
  categories: Category[];
  products: Product[];
  reviews: Review[];
  orders: Order[];
  blog_posts: BlogPost[];
  banners: Banner[];
  messages: ContactMessage[];
  settings: StoreSettings;
  currency_rates: CurrencyRate[];
  newsletter: string[];
}

function getLocalDB(): LocalPreviewDB {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as LocalPreviewDB;
    }
  } catch {
    // Fallback to initial seed
  }
  const initial: LocalPreviewDB = {
    categories: SAMPLE_CATEGORIES,
    products: SAMPLE_PRODUCTS,
    reviews: SAMPLE_REVIEWS,
    orders: SAMPLE_ORDERS,
    blog_posts: SAMPLE_BLOG_POSTS,
    banners: SAMPLE_BANNERS,
    messages: SAMPLE_MESSAGES,
    settings: DEFAULT_SETTINGS,
    currency_rates: DEFAULT_CURRENCY_RATES,
    newsletter: [],
  };
  saveLocalDB(initial);
  return initial;
}

function saveLocalDB(db: LocalPreviewDB): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota issues
  }
}

export async function fetchStorefrontBootstrap(): Promise<{
  settings: StoreSettings;
  currencyRates: CurrencyRate[];
  categories: Category[];
  products: Product[];
  banners: Banner[];
}> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const catMap = new Map(db.categories.map((c) => [c.id, c]));
    return {
      settings: db.settings,
      currencyRates: db.currency_rates,
      categories: db.categories.filter((c) => c.is_active).sort((a, b) => a.sort_order - b.sort_order),
      products: db.products
        .filter((p) => p.is_published)
        .map((p) => ({ ...p, category: p.category_id ? catMap.get(p.category_id) : undefined })),
      banners: db.banners.filter((b) => b.is_active).sort((a, b) => a.sort_order - b.sort_order),
    };
  }

  const [settingsRes, ratesRes, catsRes, prodsRes, bannersRes] = await Promise.all([
    supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('currency_rates').select('*'),
    supabase.from('categories').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
    supabase
      .from('products')
      .select('*, images:product_images(*), category:categories(*)')
      .eq('is_published', true)
      .order('created_at', { ascending: false }),
    supabase.from('banners').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
  ]);

  const categories = (catsRes.data as Category[] | null) || SAMPLE_CATEGORIES;
  const products = ((prodsRes.data as Product[] | null) || SAMPLE_PRODUCTS).map((p) => ({
    ...p,
    images: [...(p.images || [])].sort((a, b) => a.sort_order - b.sort_order),
  }));

  return {
    settings: (settingsRes.data as StoreSettings | null) || DEFAULT_SETTINGS,
    currencyRates:
      (ratesRes.data as CurrencyRate[] | null)?.length
        ? (ratesRes.data as CurrencyRate[])
        : DEFAULT_CURRENCY_RATES,
    categories,
    products,
    banners: (bannersRes.data as Banner[] | null) || SAMPLE_BANNERS,
  };
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const catMap = new Map(db.categories.map((c) => [c.id, c]));
    return db.products.map((p) => ({
      ...p,
      category: p.category_id ? catMap.get(p.category_id) : undefined,
    }));
  }

  const { data, error } = await supabase
    .from('products')
    .select('*, images:product_images(*), category:categories(*)')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return ((data as Product[]) || []).map((p) => ({
    ...p,
    images: [...(p.images || [])].sort((a, b) => a.sort_order - b.sort_order),
  }));
}

export async function saveProductAdmin(
  payload: Omit<Product, 'id' | 'created_at' | 'images' | 'category'> & {
    id?: string;
    imageUrls: string[];
  }
): Promise<Product> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const id = payload.id || `prod-${Date.now()}`;
    const images = payload.imageUrls.map((url, idx) => ({
      id: `pimg-${Date.now()}-${idx}`,
      product_id: id,
      image_url: url,
      alt_text: payload.title,
      sort_order: idx,
    }));

    const existingIdx = db.products.findIndex((p) => p.id === id);
    const saved: Product = {
      id,
      category_id: payload.category_id,
      title: payload.title,
      slug: payload.slug,
      description: payload.description,
      price: payload.price,
      sale_price: payload.sale_price,
      stock_quantity: payload.stock_quantity,
      is_published: payload.is_published,
      is_featured: payload.is_featured,
      is_best_seller: payload.is_best_seller,
      is_new_arrival: payload.is_new_arrival,
      seo_title: payload.seo_title,
      seo_description: payload.seo_description,
      images,
      created_at: existingIdx >= 0 ? db.products[existingIdx].created_at : new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      db.products[existingIdx] = saved;
    } else {
      db.products.unshift(saved);
    }
    saveLocalDB(db);
    return saved;
  }

  const productData = {
    category_id: payload.category_id || null,
    title: payload.title,
    slug: payload.slug,
    description: payload.description,
    price: payload.price,
    sale_price: payload.sale_price,
    stock_quantity: payload.stock_quantity,
    is_published: payload.is_published,
    is_featured: payload.is_featured,
    is_best_seller: payload.is_best_seller,
    is_new_arrival: payload.is_new_arrival,
    seo_title: payload.seo_title,
    seo_description: payload.seo_description,
    updated_at: new Date().toISOString(),
  };

  let productId = payload.id;
  if (productId) {
    const { error } = await supabase.from('products').update(productData).eq('id', productId);
    if (error) throw new Error(error.message);
    await supabase.from('product_images').delete().eq('product_id', productId);
  } else {
    const { data, error } = await supabase.from('products').insert(productData).select().single();
    if (error) throw new Error(error.message);
    productId = (data as { id: string }).id;
  }

  if (payload.imageUrls.length > 0 && productId) {
    const imageRows = payload.imageUrls.map((url, idx) => ({
      product_id: productId,
      image_url: url,
      alt_text: payload.title,
      sort_order: idx,
    }));
    const { error: imgErr } = await supabase.from('product_images').insert(imageRows);
    if (imgErr) throw new Error(imgErr.message);
  }

  const { data: fullProduct, error: fetchErr } = await supabase
    .from('products')
    .select('*, images:product_images(*), category:categories(*)')
    .eq('id', productId)
    .single();

  if (fetchErr) throw new Error(fetchErr.message);
  return fullProduct as Product;
}

export async function deleteProductAdmin(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.products = db.products.filter((p) => p.id !== id);
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchAllCategoriesAdmin(): Promise<Category[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...getLocalDB().categories].sort((a, b) => a.sort_order - b.sort_order);
  }
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Category[]) || [];
}

export async function saveCategoryAdmin(
  payload: Omit<Category, 'id'> & { id?: string }
): Promise<Category> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const id = payload.id || `cat-${Date.now()}`;
    const saved: Category = { ...payload, id };
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx >= 0) db.categories[idx] = saved;
    else db.categories.push(saved);
    saveLocalDB(db);
    return saved;
  }

  if (payload.id) {
    const { id, ...rest } = payload;
    const { data, error } = await supabase
      .from('categories')
      .update(rest)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Category;
  }

  const { data, error } = await supabase.from('categories').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as Category;
}

export async function deleteCategoryAdmin(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.categories = db.categories.filter((c) => c.id !== id);
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchApprovedReviews(productId?: string): Promise<Review[]> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const prodMap = new Map(db.products.map((p) => [p.id, p.title]));
    return db.reviews
      .filter((r) => r.is_approved && (!productId || r.product_id === productId))
      .map((r) => ({ ...r, product_title: prodMap.get(r.product_id) || r.product_title }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  let query = supabase
    .from('reviews')
    .select('*, products(title)')
    .eq('is_approved', true)
    .order('created_at', { ascending: false });

  if (productId) {
    query = query.eq('product_id', productId);
  }

  const { data, error } = await query;
  if (error) return SAMPLE_REVIEWS.filter((r) => r.is_approved && (!productId || r.product_id === productId));
  return ((data as Array<Review & { products?: { title: string } }>) || []).map((r) => ({
    ...r,
    product_title: r.products?.title || r.product_title,
  }));
}

export async function fetchAllReviewsAdmin(): Promise<Review[]> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const prodMap = new Map(db.products.map((p) => [p.id, p.title]));
    return db.reviews
      .map((r) => ({ ...r, product_title: prodMap.get(r.product_id) || r.product_title }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  const { data, error } = await supabase
    .from('reviews')
    .select('*, products(title)')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return ((data as Array<Review & { products?: { title: string } }>) || []).map((r) => ({
    ...r,
    product_title: r.products?.title || '',
  }));
}

export async function submitCustomerReview(input: {
  product_id: string;
  customer_name: string;
  rating: number;
  comment: string;
}): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.reviews.unshift({
      id: `rev-${Date.now()}`,
      product_id: input.product_id,
      customer_name: input.customer_name,
      rating: input.rating,
      comment: input.comment,
      is_approved: false,
      is_featured: false,
      created_at: new Date().toISOString(),
    });
    saveLocalDB(db);
    return;
  }

  const { error } = await supabase.from('reviews').insert({
    product_id: input.product_id,
    customer_name: input.customer_name,
    rating: input.rating,
    comment: input.comment,
    is_approved: false,
    is_featured: false,
  });
  if (error) throw new Error(error.message);
}

export async function addReviewAdmin(input: {
  product_id: string;
  customer_name: string;
  rating: number;
  comment: string;
  photo_url?: string;
  is_approved: boolean;
  is_featured: boolean;
}): Promise<Review> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const prod = db.products.find((p) => p.id === input.product_id);
    const created: Review = {
      id: `rev-${Date.now()}`,
      ...input,
      product_title: prod?.title || '',
      created_at: new Date().toISOString(),
    };
    db.reviews.unshift(created);
    saveLocalDB(db);
    return created;
  }

  const { data, error } = await supabase.from('reviews').insert(input).select().single();
  if (error) throw new Error(error.message);
  return data as Review;
}

export async function updateReviewStatusAdmin(
  id: string,
  updates: { is_approved?: boolean; is_featured?: boolean }
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.reviews = db.reviews.map((r) => (r.id === id ? { ...r, ...updates } : r));
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase.from('reviews').update(updates).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteReviewAdmin(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.reviews = db.reviews.filter((r) => r.id !== id);
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase.from('reviews').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function createCustomerOrder(input: {
  customer_name: string;
  customer_phone: string;
  city: string;
  full_address: string;
  notes: string;
  payment_method: 'COD' | 'WhatsApp';
  currency_code: CurrencyCode;
  subtotal_pkr: number;
  shipping_pkr: number;
  total_pkr: number;
  items: OrderItem[];
}): Promise<Order> {
  const orderNumber = generateOrderNumber();

  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      order_number: orderNumber,
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      city: input.city,
      full_address: input.full_address,
      notes: input.notes,
      payment_method: input.payment_method,
      currency_code: input.currency_code,
      subtotal_pkr: input.subtotal_pkr,
      shipping_pkr: input.shipping_pkr,
      total_pkr: input.total_pkr,
      status: 'Pending',
      items: input.items,
      created_at: new Date().toISOString(),
    };
    db.orders.unshift(newOrder);
    saveLocalDB(db);
    return newOrder;
  }

  const orderId = crypto.randomUUID();
  const { error: ordErr } = await supabase.from('orders').insert({
    id: orderId,
    order_number: orderNumber,
    customer_name: input.customer_name,
    customer_phone: input.customer_phone,
    city: input.city,
    full_address: input.full_address,
    notes: input.notes,
    payment_method: input.payment_method,
    currency_code: input.currency_code,
    subtotal_pkr: input.subtotal_pkr,
    shipping_pkr: input.shipping_pkr,
    total_pkr: input.total_pkr,
    status: 'Pending',
  });
  if (ordErr) throw new Error(ordErr.message);

  const itemRows = input.items.map((item) => ({
    order_id: orderId,
    product_id: item.product_id,
    product_title: item.product_title,
    unit_price_pkr: item.unit_price_pkr,
    quantity: item.quantity,
    line_total_pkr: item.line_total_pkr,
  }));

  const { error: itemErr } = await supabase.from('order_items').insert(itemRows);
  if (itemErr) throw new Error(itemErr.message);

  return {
    id: orderId,
    order_number: orderNumber,
    customer_name: input.customer_name,
    customer_phone: input.customer_phone,
    city: input.city,
    full_address: input.full_address,
    notes: input.notes,
    payment_method: input.payment_method,
    currency_code: input.currency_code,
    subtotal_pkr: input.subtotal_pkr,
    shipping_pkr: input.shipping_pkr,
    total_pkr: input.total_pkr,
    status: 'Pending',
    items: input.items,
    created_at: new Date().toISOString(),
  };
}

export async function fetchOrdersAdmin(): Promise<Order[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...getLocalDB().orders].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
  const { data, error } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as Order[]) || [];
}

export async function updateOrderStatusAdmin(id: string, status: OrderStatus): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.orders = db.orders.map((o) => (o.id === id ? { ...o, status } : o));
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchPublishedBlogs(): Promise<BlogPost[]> {
  if (!isSupabaseConfigured || !supabase) {
    return getLocalDB()
      .blog_posts.filter((b) => b.status === 'published')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  if (error) return SAMPLE_BLOG_POSTS;
  return (data as BlogPost[]) || [];
}

export async function fetchAllBlogsAdmin(): Promise<BlogPost[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...getLocalDB().blog_posts].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as BlogPost[]) || [];
}

export async function saveBlogAdmin(
  payload: Omit<BlogPost, 'id' | 'created_at'> & { id?: string }
): Promise<BlogPost> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const id = payload.id || `blog-${Date.now()}`;
    const existing = db.blog_posts.find((b) => b.id === id);
    const saved: BlogPost = {
      ...payload,
      id,
      published_at:
        payload.status === 'published'
          ? payload.published_at || new Date().toISOString()
          : null,
      created_at: existing?.created_at || new Date().toISOString(),
    };
    const idx = db.blog_posts.findIndex((b) => b.id === id);
    if (idx >= 0) db.blog_posts[idx] = saved;
    else db.blog_posts.unshift(saved);
    saveLocalDB(db);
    return saved;
  }

  const record = {
    ...payload,
    published_at:
      payload.status === 'published' ? payload.published_at || new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  if (payload.id) {
    const { id, ...rest } = record;
    const { data, error } = await supabase
      .from('blog_posts')
      .update(rest)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as BlogPost;
  }

  const { data, error } = await supabase.from('blog_posts').insert(record).select().single();
  if (error) throw new Error(error.message);
  return data as BlogPost;
}

export async function deleteBlogAdmin(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.blog_posts = db.blog_posts.filter((b) => b.id !== id);
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase.from('blog_posts').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchAllBannersAdmin(): Promise<Banner[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...getLocalDB().banners].sort((a, b) => a.sort_order - b.sort_order);
  }
  const { data, error } = await supabase
    .from('banners')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Banner[]) || [];
}

export async function saveBannerAdmin(
  payload: Omit<Banner, 'id'> & { id?: string }
): Promise<Banner> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    const id = payload.id || `banner-${Date.now()}`;
    const saved: Banner = { ...payload, id };
    const idx = db.banners.findIndex((b) => b.id === id);
    if (idx >= 0) db.banners[idx] = saved;
    else db.banners.push(saved);
    saveLocalDB(db);
    return saved;
  }
  if (payload.id) {
    const { id, ...rest } = payload;
    const { data, error } = await supabase
      .from('banners')
      .update(rest)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Banner;
  }
  const { data, error } = await supabase.from('banners').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as Banner;
}

export async function deleteBannerAdmin(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.banners = db.banners.filter((b) => b.id !== id);
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase.from('banners').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.messages.unshift({
      id: `msg-${Date.now()}`,
      ...input,
      is_read: false,
      created_at: new Date().toISOString(),
    });
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase.from('contact_messages').insert(input);
  if (error) throw new Error(error.message);
}

export async function fetchMessagesAdmin(): Promise<ContactMessage[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...getLocalDB().messages].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ContactMessage[]) || [];
}

export async function markMessageReadAdmin(id: string, is_read: boolean): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.messages = db.messages.map((m) => (m.id === id ? { ...m, is_read } : m));
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase.from('contact_messages').update({ is_read }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteMessageAdmin(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.messages = db.messages.filter((m) => m.id !== id);
    saveLocalDB(db);
    return;
  }
  const { error } = await supabase.from('contact_messages').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function subscribeNewsletter(email: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    if (!db.newsletter.includes(email.toLowerCase())) {
      db.newsletter.push(email.toLowerCase());
      saveLocalDB(db);
    }
    return;
  }
  const { error } = await supabase
    .from('newsletter_subscribers')
    .upsert({ email: email.toLowerCase().trim() }, { onConflict: 'email' });
  if (error) throw new Error(error.message);
}

export async function saveSettingsAdmin(
  settings: StoreSettings,
  rates: CurrencyRate[]
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const db = getLocalDB();
    db.settings = settings;
    db.currency_rates = rates;
    saveLocalDB(db);
    return;
  }

  const { error: setErr } = await supabase
    .from('settings')
    .upsert({ ...settings, id: 1, updated_at: new Date().toISOString() });
  if (setErr) throw new Error(setErr.message);

  for (const r of rates) {
    const { error: rErr } = await supabase
      .from('currency_rates')
      .upsert({ ...r, updated_at: new Date().toISOString() }, { onConflict: 'code' });
    if (rErr) throw new Error(rErr.message);
  }
}

export async function uploadImageToStorage(
  file: File,
  bucket: 'product-images' | 'blog-images' | 'banners'
): Promise<string> {
  if (!isSupabaseConfigured || !supabase) {
    // In local preview without Supabase, convert to Object URL / base64 Data URL for preview
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.readAsDataURL(file);
    });
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: uploadErr } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, { cacheControl: '3600', upsert: false });

  if (uploadErr) throw new Error(uploadErr.message);

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
}
