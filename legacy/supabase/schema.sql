-- ============================================================================
-- Kantgh — Ghanaian Shoe Marketplace
-- Supabase schema: tables, indexes, row-level security, and seed data.
--
-- Run this in: Supabase Dashboard → SQL Editor → New query → Run.
-- Safe to re-run (drops are guarded / idempotent where practical).
-- ============================================================================

-- Extensions ---------------------------------------------------------------
create extension if not exists "pgcrypto";  -- gen_random_uuid()

-- ============================================================================
-- ENUMS
-- ============================================================================
do $$ begin
  create type subscription_tier as enum ('basic', 'pro', 'premium');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum ('new', 'contacted', 'sourcing', 'dispatched', 'delivered', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type shoe_category as enum ('sneakers', 'running', 'basketball', 'casual', 'formal', 'sandals', 'boots', 'kids');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- VENDORS
-- A vendor is a shop that pays a monthly subscription to list shoes.
-- ============================================================================
create table if not exists public.vendors (
  id                 uuid primary key default gen_random_uuid(),
  owner_id           uuid references auth.users (id) on delete set null,
  name               text not null,
  whatsapp_number    text not null,                 -- E.164, e.g. 233241234567
  subscription_tier  subscription_tier not null default 'basic',
  active             boolean not null default true,  -- paid & visible
  created_at         timestamptz not null default now()
);

comment on column public.vendors.whatsapp_number is 'E.164 without +, e.g. 233241234567';
comment on column public.vendors.active is 'False when subscription lapses — hides their products.';

-- ============================================================================
-- PRODUCTS
-- Zero-inventory listings. Vendor sources the shoe once an order comes in.
-- ============================================================================
create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  vendor_id    uuid not null references public.vendors (id) on delete cascade,
  name         text not null,
  brand        text not null,                  -- Nike, Adidas, Puma, New Balance...
  category     shoe_category not null default 'sneakers',
  price        numeric(10, 2) not null check (price >= 0),  -- in GHS
  description  text,
  image_url    text,
  sizes        int[] not null default '{}',    -- EU sizes available, e.g. {40,41,42}
  featured     boolean not null default false,
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);

create index if not exists products_brand_idx     on public.products (brand);
create index if not exists products_category_idx  on public.products (category);
create index if not exists products_price_idx     on public.products (price);
create index if not exists products_vendor_idx    on public.products (vendor_id);
create index if not exists products_featured_idx  on public.products (featured) where featured;

-- ============================================================================
-- ORDERS
-- Created when a buyer taps "Order via WhatsApp". buyer_id may be null
-- (guests can order; the WhatsApp handoff carries the details).
-- ============================================================================
create table if not exists public.orders (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  buyer_id    uuid references auth.users (id) on delete set null,
  size        int not null,
  status      order_status not null default 'new',
  buyer_name  text,
  buyer_phone text,
  note        text,
  created_at  timestamptz not null default now()
);

create index if not exists orders_product_idx on public.orders (product_id);
create index if not exists orders_buyer_idx   on public.orders (buyer_id);
create index if not exists orders_status_idx  on public.orders (status);

-- ============================================================================
-- WISHLISTS
-- One row per (user, product). Requires auth.
-- ============================================================================
create table if not exists public.wishlists (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists wishlists_user_idx on public.wishlists (user_id);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.vendors   enable row level security;
alter table public.products  enable row level security;
alter table public.orders    enable row level security;
alter table public.wishlists enable row level security;

-- VENDORS ------------------------------------------------------------------
-- Anyone can read active vendors (needed to show shop name / WhatsApp).
drop policy if exists "vendors are publicly readable" on public.vendors;
create policy "vendors are publicly readable"
  on public.vendors for select
  using (active = true);

-- A vendor owner manages their own vendor record.
drop policy if exists "owners manage their vendor" on public.vendors;
create policy "owners manage their vendor"
  on public.vendors for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- PRODUCTS -----------------------------------------------------------------
-- Public can browse active products from active vendors.
drop policy if exists "active products are public" on public.products;
create policy "active products are public"
  on public.products for select
  using (
    active = true
    and exists (
      select 1 from public.vendors v
      where v.id = products.vendor_id and v.active = true
    )
  );

-- Vendor owners manage their own products.
drop policy if exists "owners manage their products" on public.products;
create policy "owners manage their products"
  on public.products for all
  using (
    exists (
      select 1 from public.vendors v
      where v.id = products.vendor_id and v.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.vendors v
      where v.id = products.vendor_id and v.owner_id = auth.uid()
    )
  );

-- ORDERS -------------------------------------------------------------------
-- Anyone (incl. guests) can create an order.
drop policy if exists "anyone can place an order" on public.orders;
create policy "anyone can place an order"
  on public.orders for insert
  with check (true);

-- Buyers see their own orders.
drop policy if exists "buyers read own orders" on public.orders;
create policy "buyers read own orders"
  on public.orders for select
  using (auth.uid() = buyer_id);

-- Vendor owners read orders for their products.
drop policy if exists "vendors read their orders" on public.orders;
create policy "vendors read their orders"
  on public.orders for select
  using (
    exists (
      select 1
      from public.products p
      join public.vendors v on v.id = p.vendor_id
      where p.id = orders.product_id and v.owner_id = auth.uid()
    )
  );

-- Vendor owners update status on their orders.
drop policy if exists "vendors update their orders" on public.orders;
create policy "vendors update their orders"
  on public.orders for update
  using (
    exists (
      select 1
      from public.products p
      join public.vendors v on v.id = p.vendor_id
      where p.id = orders.product_id and v.owner_id = auth.uid()
    )
  );

-- WISHLISTS ----------------------------------------------------------------
-- Users fully manage their own wishlist rows.
drop policy if exists "users manage own wishlist" on public.wishlists;
create policy "users manage own wishlist"
  on public.wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- SEED DATA  (demo vendors + products with stock imagery)
-- Idempotent: clears existing demo rows by stable ids first.
-- ============================================================================
insert into public.vendors (id, name, whatsapp_number, subscription_tier, active) values
  ('11111111-1111-1111-1111-111111111111', 'SolePlug Accra',   '233241112233', 'pro',     true),
  ('22222222-2222-2222-2222-222222222222', 'Osu Kicks',        '233205556677', 'premium', true),
  ('33333333-3333-3333-3333-333333333333', 'East Legon Drip',  '233277889900', 'basic',   true)
on conflict (id) do update
  set name = excluded.name,
      whatsapp_number = excluded.whatsapp_number,
      subscription_tier = excluded.subscription_tier,
      active = excluded.active;

insert into public.products
  (id, vendor_id, name, brand, category, price, description, image_url, sizes, featured) values
  ('a0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
   'Air Max 270', 'Nike', 'sneakers', 950.00,
   'Iconic Nike Air cushioning with a breathable mesh upper. All-day comfort for the Accra streets.',
   'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', '{40,41,42,43,44}', true),

  ('a0000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111',
   'Ultraboost Light', 'Adidas', 'running', 1100.00,
   'Responsive Boost midsole built for distance. Lightweight Primeknit upper hugs the foot.',
   'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80', '{39,40,41,42,43,44,45}', true),

  ('a0000000-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222',
   'RS-X Suede', 'Puma', 'casual', 720.00,
   'Bold chunky silhouette with retro running DNA. A statement everyday sneaker.',
   'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80', '{40,41,42,43}', true),

  ('a0000000-0000-0000-0000-000000000004', '22222222-2222-2222-2222-222222222222',
   '574 Core', 'New Balance', 'casual', 680.00,
   'The timeless 574. Suede and mesh with ENCAP cushioning for all-day support.',
   'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80', '{39,40,41,42,43,44}', true),

  ('a0000000-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111',
   'Air Force 1 ''07', 'Nike', 'sneakers', 890.00,
   'The hoops original. Crisp leather, classic cupsole, clean all-white finish.',
   'https://images.unsplash.com/photo-1597248881519-db089d3744a5?w=800&q=80', '{38,39,40,41,42,43,44,45}', true),

  ('a0000000-0000-0000-0000-000000000006', '33333333-3333-3333-3333-333333333333',
   'Suede Classic XXI', 'Puma', 'casual', 540.00,
   'A street-culture icon since 1968. Soft suede upper and signature formstrip.',
   'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80', '{40,41,42,43,44}', false),

  ('a0000000-0000-0000-0000-000000000007', '22222222-2222-2222-2222-222222222222',
   'LeBron Witness 8', 'Nike', 'basketball', 1250.00,
   'Court-ready cushioning and lockdown support. Built for explosive play.',
   'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=800&q=80', '{41,42,43,44,45,46}', false),

  ('a0000000-0000-0000-0000-000000000008', '33333333-3333-3333-3333-333333333333',
   'Forum Low', 'Adidas', 'sneakers', 760.00,
   'Basketball heritage meets everyday style. Adjustable ankle strap, premium leather.',
   'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80', '{39,40,41,42,43}', false),

  ('a0000000-0000-0000-0000-000000000009', '11111111-1111-1111-1111-111111111111',
   'Fresh Foam X 1080', 'New Balance', 'running', 1180.00,
   'Plush Fresh Foam X cushioning for long, smooth miles. Premium daily trainer.',
   'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&q=80', '{40,41,42,43,44,45}', false),

  ('a0000000-0000-0000-0000-000000000010', '22222222-2222-2222-2222-222222222222',
   'Chuck 70 Hi', 'Converse', 'casual', 590.00,
   'Vintage details, premium canvas, and a cushioned OrthoLite insole. A wardrobe staple.',
   'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800&q=80', '{38,39,40,41,42,43,44}', false),

  ('a0000000-0000-0000-0000-000000000011', '33333333-3333-3333-3333-333333333333',
   'Gazelle Bold', 'Adidas', 'casual', 700.00,
   'Elevated platform twist on the terrace classic. Suede upper, bold colour blocking.',
   'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&q=80', '{37,38,39,40,41,42}', false),

  ('a0000000-0000-0000-0000-000000000012', '11111111-1111-1111-1111-111111111111',
   'Pegasus 41', 'Nike', 'running', 1020.00,
   'The workhorse trainer. ReactX foam and dual Air Zoom units for a springy ride.',
   'https://images.unsplash.com/photo-1543508282-6319a3e2621f?w=800&q=80', '{40,41,42,43,44,45,46}', false)
on conflict (id) do update
  set name = excluded.name,
      brand = excluded.brand,
      category = excluded.category,
      price = excluded.price,
      description = excluded.description,
      image_url = excluded.image_url,
      sizes = excluded.sizes,
      featured = excluded.featured;

-- Done.
