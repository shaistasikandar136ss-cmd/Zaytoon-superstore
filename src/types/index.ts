export type CurrencyCode = 'PKR' | 'USD' | 'AED' | 'SAR';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export type BlogStatus = 'draft' | 'published';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'customer';
  created_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string;
  sort_order: number;
}

export interface Product {
  id: string;
  category_id: string | null;
  category?: Category;
  title: string;
  slug: string;
  description: string;
  price: number;
  sale_price: number | null;
  stock_quantity: number;
  is_published: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  seo_title: string;
  seo_description: string;
  images: ProductImage[];
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  product_title?: string;
  customer_name: string;
  rating: number;
  comment: string;
  photo_url?: string;
  is_approved: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string | null;
  product_title: string;
  unit_price_pkr: number;
  quantity: number;
  line_total_pkr: number;
}

export interface Order {
  id: string;
  order_number: string;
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
  status: OrderStatus;
  items?: OrderItem[];
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  author_name: string;
  seo_title: string;
  seo_description: string;
  status: BlogStatus;
  published_at: string | null;
  created_at: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_link: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  tagline: string;
  logo_url: string;
  announcement_text: string;
  phone: string;
  whatsapp_number: string;
  email: string;
  country: string;
  free_shipping_threshold_pkr: number;
  flat_shipping_pkr: number;
  facebook_url: string;
  instagram_url: string;
  tiktok_url: string;
}

export interface CurrencyRate {
  code: CurrencyCode;
  symbol: string;
  rate_from_pkr: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
