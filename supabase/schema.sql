-- Supabase schema for fashionstyle app
-- Run in Supabase SQL Editor

-- Profiles (auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  first_name text,
  last_name text,
  role text default 'customer',
  status text default 'active',
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "profiles readable" on public.profiles for select using (true);
create policy "profiles self write" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);

-- Categories
create table if not exists public.categories (
  id bigserial primary key,
  name text not null unique,
  description text,
  image text,
  item_count int default 0,
  created_at timestamptz default now()
);
alter table public.categories enable row level security;
create policy "categories readable" on public.categories for select using (true);
create policy "categories admin write" on public.categories for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- Brands
create table if not exists public.brands (
  id bigserial primary key,
  name text not null unique,
  description text,
  image text,
  created_at timestamptz default now()
);
alter table public.brands enable row level security;
create policy "brands readable" on public.brands for select using (true);
create policy "brands admin write" on public.brands for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- Products
create table if not exists public.products (
  id bigserial primary key,
  name text not null,
  description text,
  price numeric(10,2) not null default 0,
  original_price numeric(10,2),
  category text,
  brand text,
  image text,
  images text[] default '{}',
  stock int default 0,
  sku text,
  sizes text[] default '{}',
  colors text[] default '{}',
  materials text[] default '{}',
  patterns text[] default '{}',
  occasions text[] default '{}',
  genders text[] default '{}',
  is_new boolean default false,
  is_sale boolean default false,
  rating numeric(3,2) default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.products enable row level security;
create policy "products readable" on public.products for select using (true);
create policy "products admin write" on public.products for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- Orders
create table if not exists public.orders (
  id bigserial primary key,
  user_id uuid references auth.users(id),
  email text,
  status text default 'pending',
  total numeric(10,2) default 0,
  shipping_address jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.orders enable row level security;
create policy "orders owner read" on public.orders for select using (auth.uid() = user_id or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role='admin'));
create policy "orders owner insert" on public.orders for insert with check (auth.uid() = user_id);
create policy "orders admin write" on public.orders for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role='admin')
);

-- Order items
create table if not exists public.order_items (
  id bigserial primary key,
  order_id bigint references public.orders(id) on delete cascade,
  product_id bigint references public.products(id),
  name text,
  price numeric(10,2),
  quantity int default 1,
  size text,
  color text,
  image text
);
alter table public.order_items enable row level security;
create policy "order_items readable" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role='admin')))
);
create policy "order_items admin write" on public.order_items for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role='admin')
);

-- Settings (key/value)
create table if not exists public.settings (
  key text primary key,
  value jsonb,
  updated_at timestamptz default now()
);
alter table public.settings enable row level security;
create policy "settings readable" on public.settings for select using (true);
create policy "settings admin write" on public.settings for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role='admin')
);

-- CMS: generic content sections stored as jsonb
create table if not exists public.cms_sections (
  id bigserial primary key,
  section text not null unique,
  content jsonb,
  updated_at timestamptz default now()
);
alter table public.cms_sections enable row level security;
create policy "cms readable" on public.cms_sections for select using (true);
create policy "cms admin write" on public.cms_sections for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role='admin')
);
