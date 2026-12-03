-- ============================================================================
-- Zaytoon Superstore — Complete Supabase PostgreSQL Schema, RLS & Seed Data
-- Run this entire script inside the Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

-- User Profiles (linked 1:1 to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Products
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  sale_price NUMERIC(12, 2) CHECK (sale_price IS NULL OR sale_price >= 0),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival BOOLEAN NOT NULL DEFAULT TRUE,
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Product Images (multi-image gallery per product)
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Customer Reviews (supports customer submissions + admin manual creation)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  photo_url TEXT DEFAULT '',
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Orders (Cash on Delivery & WhatsApp Orders)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  city TEXT NOT NULL,
  full_address TEXT NOT NULL,
  notes TEXT DEFAULT '',
  payment_method TEXT NOT NULL DEFAULT 'COD' CHECK (payment_method IN ('COD', 'WhatsApp')),
  currency_code TEXT NOT NULL DEFAULT 'PKR',
  subtotal_pkr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  shipping_pkr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_pkr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Order Line Items
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_title TEXT NOT NULL,
  unit_price_pkr NUMERIC(12, 2) NOT NULL CHECK (unit_price_pkr >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total_pkr NUMERIC(12, 2) NOT NULL CHECK (line_total_pkr >= 0)
);

-- Blog Posts
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT DEFAULT '',
  author_name TEXT NOT NULL DEFAULT 'Editorial Team',
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Homepage Hero Banners
CREATE TABLE IF NOT EXISTS public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  cta_label TEXT DEFAULT 'Shop Collection',
  cta_link TEXT DEFAULT '/shop',
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Contact Form Messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  subject TEXT NOT NULL DEFAULT 'General Inquiry',
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Newsletter Subscribers
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Store Settings (single-row config id = 1)
CREATE TABLE IF NOT EXISTS public.settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  store_name TEXT NOT NULL DEFAULT 'Zaytoon Superstore',
  tagline TEXT NOT NULL DEFAULT 'Shop Smart • Live Better',
  logo_url TEXT DEFAULT '',
  announcement_text TEXT NOT NULL DEFAULT 'Free Cash on Delivery across Pakistan on orders above Rs. 5,000 · Order via WhatsApp: 0320 8604933',
  phone TEXT NOT NULL DEFAULT '0320 8604933',
  whatsapp_number TEXT NOT NULL DEFAULT '923208604933',
  email TEXT NOT NULL DEFAULT 'shaista.sikandar136.ss@gmail.com',
  country TEXT NOT NULL DEFAULT 'Pakistan',
  free_shipping_threshold_pkr NUMERIC(12, 2) NOT NULL DEFAULT 5000,
  flat_shipping_pkr NUMERIC(12, 2) NOT NULL DEFAULT 250,
  facebook_url TEXT DEFAULT 'https://facebook.com',
  instagram_url TEXT DEFAULT 'https://instagram.com',
  tiktok_url TEXT DEFAULT 'https://tiktok.com',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Multi-Currency Exchange Rates (Base = PKR 1.00)
CREATE TABLE IF NOT EXISTS public.currency_rates (
  code TEXT PRIMARY KEY CHECK (code IN ('PKR', 'USD', 'AED', 'SAR')),
  symbol TEXT NOT NULL,
  rate_from_pkr NUMERIC(12, 6) NOT NULL CHECK (rate_from_pkr > 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_published ON public.products(is_published);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_approved ON public.reviews(is_approved);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON public.blog_posts(status);

-- ----------------------------------------------------------------------------
-- 2. AUTH HELPER & PROFILE TRIGGER
-- ----------------------------------------------------------------------------

-- Automatically create a profile row when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    CASE
      WHEN lower(COALESCE(NEW.email, '')) = lower('shaista.sikandar136.ss@gmail.com') THEN 'admin'
      ELSE 'customer'
    END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.currency_rates ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "Users can view own profile or admin can view all" ON public.profiles;
CREATE POLICY "Users can view own profile or admin can view all"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can update profiles" ON public.profiles;
CREATE POLICY "Only admins can update profiles"
  ON public.profiles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- CATEGORIES
DROP POLICY IF EXISTS "Public can read active categories" ON public.categories;
CREATE POLICY "Public can read active categories"
  ON public.categories FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories"
  ON public.categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- PRODUCTS
DROP POLICY IF EXISTS "Public can read published products" ON public.products;
CREATE POLICY "Public can read published products"
  ON public.products FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage products" ON public.products;
CREATE POLICY "Admins manage products"
  ON public.products FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- PRODUCT IMAGES
DROP POLICY IF EXISTS "Public can read images of published products" ON public.product_images;
CREATE POLICY "Public can read images of published products"
  ON public.product_images FOR SELECT
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.is_published = TRUE
    )
  );

DROP POLICY IF EXISTS "Admins manage product images" ON public.product_images;
CREATE POLICY "Admins manage product images"
  ON public.product_images FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- REVIEWS
DROP POLICY IF EXISTS "Public can read approved reviews" ON public.reviews;
CREATE POLICY "Public can read approved reviews"
  ON public.reviews FOR SELECT
  USING (is_approved = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Customers can submit pending reviews" ON public.reviews;
CREATE POLICY "Customers can submit pending reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (is_approved = FALSE OR public.is_admin());

DROP POLICY IF EXISTS "Admins update and delete reviews" ON public.reviews;
CREATE POLICY "Admins update and delete reviews"
  ON public.reviews FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins delete reviews" ON public.reviews;
CREATE POLICY "Admins delete reviews"
  ON public.reviews FOR DELETE
  USING (public.is_admin());

-- ORDERS & ORDER ITEMS
DROP POLICY IF EXISTS "Customers can create orders" ON public.orders;
CREATE POLICY "Customers can create orders"
  ON public.orders FOR INSERT
  WITH CHECK (status = 'Pending');

DROP POLICY IF EXISTS "Admins view and manage orders" ON public.orders;
CREATE POLICY "Admins view and manage orders"
  ON public.orders FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins update orders" ON public.orders;
CREATE POLICY "Admins update orders"
  ON public.orders FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins delete orders" ON public.orders;
CREATE POLICY "Admins delete orders"
  ON public.orders FOR DELETE
  USING (public.is_admin());

DROP POLICY IF EXISTS "Customers can create order items" ON public.order_items;
CREATE POLICY "Customers can create order items"
  ON public.order_items FOR INSERT
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admins manage order items" ON public.order_items;
CREATE POLICY "Admins manage order items"
  ON public.order_items FOR SELECT
  USING (public.is_admin());

-- BLOG POSTS
DROP POLICY IF EXISTS "Public can read published blog posts" ON public.blog_posts;
CREATE POLICY "Public can read published blog posts"
  ON public.blog_posts FOR SELECT
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage blog posts" ON public.blog_posts;
CREATE POLICY "Admins manage blog posts"
  ON public.blog_posts FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- BANNERS
DROP POLICY IF EXISTS "Public can read active banners" ON public.banners;
CREATE POLICY "Public can read active banners"
  ON public.banners FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage banners" ON public.banners;
CREATE POLICY "Admins manage banners"
  ON public.banners FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- CONTACT MESSAGES
DROP POLICY IF EXISTS "Anyone can send contact messages" ON public.contact_messages;
CREATE POLICY "Anyone can send contact messages"
  ON public.contact_messages FOR INSERT
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admins manage contact messages" ON public.contact_messages;
CREATE POLICY "Admins manage contact messages"
  ON public.contact_messages FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins update contact messages" ON public.contact_messages;
CREATE POLICY "Admins update contact messages"
  ON public.contact_messages FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins delete contact messages" ON public.contact_messages;
CREATE POLICY "Admins delete contact messages"
  ON public.contact_messages FOR DELETE
  USING (public.is_admin());

-- NEWSLETTER
DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to newsletter"
  ON public.newsletter_subscribers FOR INSERT
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admins view newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Admins view newsletter subscribers"
  ON public.newsletter_subscribers FOR SELECT
  USING (public.is_admin());

-- SETTINGS & CURRENCY RATES
DROP POLICY IF EXISTS "Public can read settings" ON public.settings;
CREATE POLICY "Public can read settings"
  ON public.settings FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins update settings" ON public.settings;
CREATE POLICY "Admins update settings"
  ON public.settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public can read currency rates" ON public.currency_rates;
CREATE POLICY "Public can read currency rates"
  ON public.currency_rates FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins manage currency rates" ON public.currency_rates;
CREATE POLICY "Admins manage currency rates"
  ON public.currency_rates FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. STORAGE BUCKETS & POLICIES
-- ----------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('product-images', 'product-images', TRUE),
  ('blog-images', 'blog-images', TRUE),
  ('banners', 'banners', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Public read access for storefront buckets
DROP POLICY IF EXISTS "Public read store buckets" ON storage.objects;
CREATE POLICY "Public read store buckets"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('product-images', 'blog-images', 'banners'));

-- Admin-only upload/update/delete for storefront buckets
DROP POLICY IF EXISTS "Admins upload store buckets" ON storage.objects;
CREATE POLICY "Admins upload store buckets"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('product-images', 'blog-images', 'banners')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins update store buckets" ON storage.objects;
CREATE POLICY "Admins update store buckets"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('product-images', 'blog-images', 'banners')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins delete store buckets" ON storage.objects;
CREATE POLICY "Admins delete store buckets"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('product-images', 'blog-images', 'banners')
    AND public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- 5. MAKE YOUR ACCOUNT ADMIN
-- Sign up via Supabase Auth first, or run this anytime to promote your email:
-- ----------------------------------------------------------------------------
UPDATE public.profiles
SET role = 'admin', updated_at = NOW()
WHERE lower(email) = lower('shaista.sikandar136.ss@gmail.com');

-- ----------------------------------------------------------------------------
-- 6. REALISTIC SEED DATA
-- ----------------------------------------------------------------------------

INSERT INTO public.settings (
  id, store_name, tagline, announcement_text, phone, whatsapp_number, email, country, free_shipping_threshold_pkr, flat_shipping_pkr
) VALUES (
  1,
  'Zaytoon Superstore',
  'Shop Smart • Live Better',
  'Free Cash on Delivery across Pakistan on orders above Rs. 5,000 · Order via WhatsApp: 0320 8604933',
  '0320 8604933',
  '923208604933',
  'shaista.sikandar136.ss@gmail.com',
  'Pakistan',
  5000,
  250
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.currency_rates (code, symbol, rate_from_pkr) VALUES
  ('PKR', 'Rs.', 1.000000),
  ('USD', '$',   0.003600),
  ('AED', 'AED', 0.013200),
  ('SAR', 'SAR', 0.013500)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.categories (id, name, slug, description, image_url, sort_order) VALUES
  ('11111111-1111-1111-1111-111111111101', 'Clothing', 'clothing', 'Breathable Pakistani cotton lawn, embroidered unstitched suits, and everyday menswear.', '/src/assets/images/cat_clothing_cotton_1795629880594.jpg', 1),
  ('11111111-1111-1111-1111-111111111102', 'Accessories', 'accessories', 'Full-grain leather totes, handcrafted wallets, minimalist watches, and silk scarves.', '/src/assets/images/cat_accessories_leather_1795629882644.jpg', 2),
  ('11111111-1111-1111-1111-111111111103', 'Food', 'food', 'Pure raw Sidr honey, Kashmiri saffron, Medjool dates, organic spices, and dry fruits.', '/src/assets/images/cat_food_organic_1795629881595.jpg', 3),
  ('11111111-1111-1111-1111-111111111104', 'Fashion', 'fashion', 'Tailored waistcoats, traditional embroidered khussas, Peshawari chappals, and shawls.', '/src/assets/images/cat_fashion_apparel_1795629883254.jpg', 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (id, category_id, title, slug, description, price, sale_price, stock_quantity, is_published, is_featured, is_best_seller, is_new_arrival, seo_title, seo_description) VALUES
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'Emerald Zardozi 3-Piece Lawn Suit', 'emerald-zardozi-3-piece-lawn-suit', 'Crafted from 100% combed Pakistani cotton lawn with delicate neckline embroidery and a featherlight chiffon dupatta. Ideal for warm weather and festive family gatherings.', 6450, 5290, 24, TRUE, TRUE, TRUE, FALSE, 'Emerald Zardozi 3-Piece Lawn Suit | Zaytoon Superstore', 'Shop breathable 3-piece embroidered Pakistani cotton lawn suit with Cash on Delivery nationwide.'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111101', 'Ivory & Sage Egyptian Cotton Kurta Set', 'ivory-sage-egyptian-cotton-kurta-set', 'Crisp tailored menswear kurta with subtle collar threadwork, wooden buttons, and matching sage shalwar. Soft finish that stays cool all day.', 4800, 4150, 32, TRUE, TRUE, FALSE, TRUE, 'Ivory & Sage Cotton Kurta Set | Menswear Pakistan', 'Premium Egyptian cotton mens kurta shalwar set delivered across Pakistan.'),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111101', 'Classic Botanical Linen Co-ord Set', 'classic-botanical-linen-coord-set', 'Relaxed two-piece breathable linen set in soft olive and cream tones. Pre-washed for zero shrinkage and effortless everyday wear.', 5200, NULL, 18, TRUE, FALSE, FALSE, TRUE, 'Botanical Linen Co-ord Set | Zaytoon Superstore', 'Breathable linen two-piece co-ord set available for COD across Pakistan.'),
  ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111102', 'Sialkot Full-Grain Cognac Leather Tote', 'sialkot-full-grain-cognac-leather-tote', 'Hand-stitched in Sialkot using vegetable-tanned full-grain cowhide with solid brass rivets, internal laptop sleeve, and detachable shoulder strap.', 8900, 7490, 14, TRUE, TRUE, TRUE, FALSE, 'Sialkot Full-Grain Cognac Leather Tote | Accessories', 'Handcrafted Pakistani leather tote bag with solid brass hardware.'),
  ('22222222-2222-2222-2222-222222222205', '11111111-1111-1111-1111-111111111102', 'Forest & Tan Slim Bifold Wallet + Watch Gift Set', 'forest-tan-bifold-wallet-watch-set', 'Paired gift set featuring a slim emerald-and-tan full-grain leather bifold wallet and a brushed brass minimalist quartz wristwatch.', 6800, 5650, 20, TRUE, TRUE, FALSE, TRUE, 'Leather Wallet & Minimalist Watch Gift Set | Pakistan', 'Refined leather bifold wallet and brass wristwatch gift bundle.'),
  ('22222222-2222-2222-2222-222222222206', '11111111-1111-1111-1111-111111111102', 'Pure Mulberry Silk Emerald Scarf & Brass Cuff', 'mulberry-silk-emerald-scarf-brass-cuff', 'Botanical-dyed mulberry silk square scarf paired with a hammered artisanal brass cuff bracelet in a keepsake cream gift box.', 3950, 3400, 27, TRUE, FALSE, TRUE, FALSE, 'Mulberry Silk Scarf & Brass Cuff | Zaytoon Superstore', 'Artisanal silk scarf and hammered brass cuff bracelet.'),
  ('22222222-2222-2222-2222-222222222207', '11111111-1111-1111-1111-111111111103', 'Pure Raw Pakistani Sidr (Beri) Honey — 500g', 'pure-raw-pakistani-sidr-honey-500g', 'Single-origin unfiltered Beri honey harvested from Karak and Potohar valleys. Lab-tested for purity with zero added sugar or heating.', 3400, 2890, 45, TRUE, TRUE, TRUE, FALSE, 'Pure Raw Sidr Beri Honey 500g | Organic Food Pakistan', '100% pure unfiltered Pakistani Sidr honey with nationwide COD.'),
  ('22222222-2222-2222-2222-222222222208', '11111111-1111-1111-1111-111111111103', 'Royal Ajwa & Medjool Dates Gift Box — 1kg', 'royal-ajwa-medjool-dates-box-1kg', 'Hand-selected plump Medjool and authentic Madinah Ajwa dates packed fresh alongside roasted cashews and sun-dried figs.', 3800, 3250, 38, TRUE, TRUE, TRUE, TRUE, 'Royal Ajwa & Medjool Dates 1kg | Zaytoon Superstore', 'Fresh Ajwa and Medjool dates with roasted cashews and figs.'),
  ('22222222-2222-2222-2222-222222222209', '11111111-1111-1111-1111-111111111103', 'Kashmiri Green Cardamom Tea & Haldi Pantry Trio', 'kashmiri-cardamom-tea-haldi-trio', 'Includes a 100g tin of aromatic whole-pod green cardamom tea, 85g stone-ground organic turmeric, and 45g dried Kashmiri rose petals.', 2650, 2290, 50, TRUE, FALSE, FALSE, TRUE, 'Kashmiri Cardamom Tea & Organic Turmeric Trio', 'Gourmet Pakistani pantry tea and spice collection.'),
  ('22222222-2222-2222-2222-222222222210', '11111111-1111-1111-1111-111111111103', 'Cold-Pressed Extra Virgin Olive & Almond Elixir Duo', 'cold-pressed-olive-almond-elixir-duo', 'Cold-pressed Potohar extra virgin olive oil (250ml) paired with botanical herbal sweet-almond hair & skin oil (100ml).', 3100, NULL, 29, TRUE, FALSE, TRUE, FALSE, 'Cold-Pressed Olive & Almond Oil Duo | Pakistan', 'Pure cold-pressed olive oil and herbal almond oil set.'),
  ('22222222-2222-2222-2222-222222222211', '11111111-1111-1111-1111-111111111104', 'Handcrafted Emerald Velvet Tilla Khussa', 'handcrafted-emerald-velvet-tilla-khussa', 'Artisan-stitched pure leather sole khussa topped with emerald plush velvet and traditional gold tilla & pearl embroidery.', 3600, 2990, 22, TRUE, TRUE, TRUE, TRUE, 'Emerald Velvet Tilla Khussa | Pakistani Footwear', 'Traditional handmade emerald velvet and gold tilla khussa flats.'),
  ('22222222-2222-2222-2222-222222222212', '11111111-1111-1111-1111-111111111104', 'Olive Wool-Blend Waistcoat & Peshawari Chappal Set', 'olive-waistcoat-peshawari-chappal-set', 'Structured mandarin-collar olive waistcoat paired with double-sole hand-stitched Peshawari leather chappals and herringbone shawl.', 9500, 8200, 15, TRUE, TRUE, FALSE, TRUE, 'Olive Waistcoat & Peshawari Chappal Bundle', 'Tailored mens waistcoat and authentic Peshawari leather chappals.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.product_images (product_id, image_url, alt_text, sort_order) VALUES
  ('22222222-2222-2222-2222-222222222201', '/src/assets/images/cat_clothing_cotton_1795629880594.jpg', 'Emerald Zardozi 3-Piece Lawn Suit', 0),
  ('22222222-2222-2222-2222-222222222201', '/src/assets/images/hero_zaytoon_collection_1795629880589.jpg', 'Embroidered lawn fabric detail', 1),
  ('22222222-2222-2222-2222-222222222202', '/src/assets/images/prod_mens_kurta_1795629900112.jpg', 'Ivory & Sage Cotton Kurta Set', 0),
  ('22222222-2222-2222-2222-222222222203', '/src/assets/images/hero_pantry_fashion_1795629880883.jpg', 'Botanical linen texture', 0),
  ('22222222-2222-2222-2222-222222222204', '/src/assets/images/cat_accessories_leather_1795629882644.jpg', 'Cognac Full-Grain Leather Tote', 0),
  ('22222222-2222-2222-2222-222222222205', '/src/assets/images/prod_leather_wallet_1795629900293.jpg', 'Forest leather wallet and watch', 0),
  ('22222222-2222-2222-2222-222222222206', '/src/assets/images/cat_accessories_leather_1795629882644.jpg', 'Silk scarf and brass cuff', 0),
  ('22222222-2222-2222-2222-222222222207', '/src/assets/images/cat_food_organic_1795629881595.jpg', 'Pure Raw Pakistani Sidr Honey', 0),
  ('22222222-2222-2222-2222-222222222208', '/src/assets/images/prod_dates_dryfruit_1795629882990.jpg', 'Ajwa and Medjool dates bowl', 0),
  ('22222222-2222-2222-2222-222222222209', '/src/assets/images/prod_spices_tea_1795629882612.jpg', 'Cardamom tea and turmeric jars', 0),
  ('22222222-2222-2222-2222-222222222210', '/src/assets/images/prod_olive_herbal_oil_1795629899754.jpg', 'Cold-pressed olive and almond oil bottles', 0),
  ('22222222-2222-2222-2222-222222222211', '/src/assets/images/prod_ladies_khussa_1795629907628.jpg', 'Emerald velvet embroidered khussa', 0),
  ('22222222-2222-2222-2222-222222222212', '/src/assets/images/cat_fashion_apparel_1795629883254.jpg', 'Olive waistcoat and Peshawari chappal', 0)
ON CONFLICT DO NOTHING;

INSERT INTO public.reviews (product_id, customer_name, rating, comment, is_approved, is_featured) VALUES
  ('22222222-2222-2222-2222-222222222201', 'Ayesha Tariq — Lahore', 5, 'The fabric quality is genuinely soft and breathable, and the embroidery looks even neater in person. Arrived in 2 days via COD.', TRUE, TRUE),
  ('22222222-2222-2222-2222-222222222207', 'Bilal Mahmood — Islamabad', 5, 'Authentic thick Sidr honey with that unmistakable wildflower aroma. Packaging was leak-proof and delivered right on time.', TRUE, TRUE),
  ('22222222-2222-2222-2222-222222222204', 'Sana Khan — Karachi', 5, 'Real full-grain leather smell and sturdy stitching. Fits my 14-inch laptop effortlessly for office commutes.', TRUE, TRUE),
  ('22222222-2222-2222-2222-222222222211', 'Hira Fatima — Rawalpindi', 5, 'Super comfortable cushioned sole — wore these khussas for an entire dholki evening with zero blisters.', TRUE, TRUE),
  ('22222222-2222-2222-2222-222222222208', 'Usman Raza — Faisalabad', 4, 'Fresh, soft Ajwa dates and crisp cashews. Ordered on WhatsApp and received confirmation within five minutes.', TRUE, TRUE),
  ('22222222-2222-2222-2222-222222222202', 'Hamza Sheikh — Multan', 5, 'Crisp cotton collar stays upright even after washing. Great value for money compared to mall brands.', TRUE, FALSE);

INSERT INTO public.blog_posts (title, slug, excerpt, content, cover_image_url, author_name, seo_title, seo_description, status, published_at) VALUES
  (
    'How to Spot Pure Pakistani Sidr (Beri) Honey at Home',
    'how-to-spot-pure-sidr-honey-at-home',
    'Learn the aroma, crystallization, and sourcing cues that distinguish authentic wild Potohar Sidr honey from commercial sugar blends.',
    '<p>Sidr honey—locally celebrated across Pakistan as <strong>Beri honey</strong>—is harvested when bees forage exclusively on wild jujube blossoms in Karak, Kohat, and the Potohar belt.</p><h2>1. Thick Texture and Amber Depth</h2><p>Pure raw Sidr honey carries a rich golden-amber tone and pours in a slow, continuous ribbon. Because it is never flash-heated, delicate pollen enzymes remain intact.</p><h2>2. Warm Woody Aroma</h2><p>Unlike neutral syrup sweeteners, genuine Beri honey opens with a distinct caramel and wildflower fragrance the moment you unseal the glass jar.</p><blockquote>Always store raw honey in a cool pantry away from direct sunlight to preserve its natural antioxidants.</blockquote>',
    '/src/assets/images/cat_food_organic_1795629881595.jpg',
    'Shaista Sikandar',
    'How to Spot Pure Pakistani Sidr Honey | Zaytoon Journal',
    'Simple home checks to verify pure raw Pakistani Beri Sidr honey before you buy.',
    'published',
    NOW() - INTERVAL '12 days'
  ),
  (
    'Building a Breathable Summer Wardrobe with Combed Cotton Lawn',
    'breathable-summer-wardrobe-cotton-lawn',
    'Why thread count, natural dyes, and thoughtful tailoring keep you cool through humid Pakistani summers.',
    '<p>Choosing summer clothing in Pakistan starts with fiber breathability. Long-staple combed cotton allows air to circulate naturally without clinging in peak June heat.</p><h2>Look for Soft Hand-Feel Without Starch</h2><p>Heavy factory starch can disguise loose weaves. Gently rubbing the fabric reveals whether the yarn itself is smooth and tightly spun.</p><ul><li>Pair light cream and sage tones to reflect midday sun.</li><li>Choose natural chiffon or voile dupattas for effortless drape.</li><li>Wash embroidered lawn inside-out in cold water to protect zari threads.</li></ul>',
    '/src/assets/images/cat_clothing_cotton_1795629880594.jpg',
    'Zaytoon Style Desk',
    'Breathable Summer Wardrobe Guide | Zaytoon Superstore',
    'Guide to choosing high-quality combed cotton lawn and linen outfits in Pakistan.',
    'published',
    NOW() - INTERVAL '7 days'
  ),
  (
    'Caring for Handcrafted Full-Grain Leather Bags & Chappals',
    'caring-for-handcrafted-leather-bags-chappals',
    'Three simple conditioning habits that keep Sialkot leather totes and Peshawari chappals supple for decades.',
    '<p>Authentic full-grain Pakistani leather develops a warm patina over years of daily use—provided it is kept dry and lightly nourished.</p><h2>1. Air Dry Naturally</h2><p>If caught in monsoon rain, stuff your leather bag with clean cotton paper and allow it to air dry away from direct heaters.</p><h2>2. Condition Twice a Year</h2><p>A thin coat of natural beeswax balm prevents cracking around straps and bends while deepening the rich cognac color.</p>',
    '/src/assets/images/cat_accessories_leather_1795629882644.jpg',
    'Zaytoon Craft Team',
    'Leather Care Guide for Bags & Footwear | Zaytoon Superstore',
    'How to clean, store, and condition Pakistani full-grain leather goods.',
    'published',
    NOW() - INTERVAL '3 days'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.banners (title, subtitle, cta_label, cta_link, image_url, sort_order, is_active) VALUES
  (
    'Everyday Essentials, Thoughtfully Curated',
    'Breathable Pakistani clothing, handcrafted leather accessories, and pure organic pantry staples delivered nationwide with Cash on Delivery.',
    'Shop All Products',
    '/shop',
    '/src/assets/images/hero_zaytoon_collection_1795629880589.jpg',
    1,
    TRUE
  ),
  (
    'Pure Pantry & Seasonal Fashion Arrivals',
    'From raw Karak Sidr honey and Royal Ajwa dates to hand-embroidered khussas and tailored kurtas — order in seconds via Checkout or WhatsApp.',
    'Explore Organic Food',
    '/category/food',
    '/src/assets/images/hero_pantry_fashion_1795629880883.jpg',
    2,
    TRUE
  )
ON CONFLICT DO NOTHING;
