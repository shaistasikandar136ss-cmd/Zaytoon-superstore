# Zaytoon Superstore — Complete Setup & Deployment Guide

Follow these steps in order to connect **Supabase**, push to **GitHub**, deploy on **Vercel**, and link your custom domain via **Cloudflare**.

---

## Step 1: Supabase Project & Database Setup

1. Go to [supabase.com](https://supabase.com), sign in, and click **New Project**.
2. Choose a strong database password and pick the region closest to Pakistan (for example **Singapore** `ap-southeast-1` or **Mumbai** `ap-south-1`).
3. Wait ~1–2 minutes for provisioning, then open **SQL Editor → New Query**.
4. Copy the entire contents of `supabase/schema.sql` from this repository, paste it into the SQL Editor, and click **Run**.
   - This creates all tables (`profiles`, `categories`, `products`, `product_images`, `reviews`, `orders`, `order_items`, `blog_posts`, `banners`, `contact_messages`, `newsletter_subscribers`, `settings`, `currency_rates`), Row Level Security policies, the `product-images` / `blog-images` / `banners` storage buckets, and sample seed data.
5. **Create Your Admin User**:
   - In Supabase Dashboard, go to **Authentication → Providers → Email** and ensure Email sign-in is enabled.
   - Go to **Authentication → Users → Add User → Create New User** and enter:
     - Email: `shaista.sikandar136.ss@gmail.com`
     - Password: *(your strong password)*
     - Check **Auto Confirm User**.
   - Confirm your admin role by running in **SQL Editor**:
     ```sql
     UPDATE public.profiles
     SET role = 'admin', updated_at = NOW()
     WHERE lower(email) = lower('shaista.sikandar136.ss@gmail.com');
     ```
6. **Copy Your Public Keys**:
   - Go to **Project Settings → API**.
   - Copy **Project URL** (`VITE_SUPABASE_URL`) and **anon public key** (`VITE_SUPABASE_ANON_KEY`).
   - *(Note: Never put `service_role` keys in frontend `.env` files!)*

---

## Step 2: Local Environment Verification

1. Duplicate `.env.example` as `.env.local` in your project root:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   VITE_SITE_URL=https://your-domain.com
   ```
2. Install dependencies and run locally:
   ```bash
   npm install
   npm run dev
   ```
3. Visit `/admin` in your browser and sign in with your Supabase Auth email & password.

---

## Step 3: Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Zaytoon Superstore e-commerce app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

---

## Step 4: Deploy to Vercel

1. Log in to [vercel.com](https://vercel.com) and click **Add New → Project**.
2. Import your GitHub repository.
3. Vercel automatically detects **Vite** (`vercel.json` is already included with SPA rewrites so `/shop`, `/product/...`, `/blog/...`, and `/admin` work on refresh).
4. Expand **Environment Variables** and add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase `anon` key
   - `VITE_SITE_URL` = your production domain (e.g. `https://zaytoonsuperstore.pk`)
5. Click **Deploy**.

---

## Step 5: Connect Custom Domain via Cloudflare (DNS & CDN)

1. Add your domain in [dash.cloudflare.com](https://dash.cloudflare.com) and update your domain registrar's nameservers to the two nameservers Cloudflare provides.
2. In Vercel, open your project → **Settings → Domains** and add both:
   - `yourdomain.com`
   - `www.yourdomain.com`
3. Vercel will show the exact DNS records to enter in Cloudflare (**DNS → Records**):
   - **A record**: Name `@` → Value `76.76.21.21` (Proxy status: **Proxied / Orange Cloud** or **DNS Only** during initial SSL verification, then Proxied).
   - **CNAME record**: Name `www` → Value `cname.vercel-dns.com`.
4. In Cloudflare **SSL/TLS → Overview**, set encryption mode to **Full (strict)** once Vercel issues the certificate.
5. In Cloudflare **Speed / Caching**, enable **Auto Minify** or default Brotli compression, and optionally add a **Page Rule / Cache Rule** to bypass cache on `/admin*`.
6. Finally, in **Supabase → Authentication → URL Configuration**, add `https://yourdomain.com` and `https://www.yourdomain.com` to **Site URL** and **Redirect URLs**.
