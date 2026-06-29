-- ============================================================
-- VELORA — Full Database Setup for xywxnwvawrzlbamcrjjd
-- Run this entire file in the Supabase SQL Editor
-- ============================================================

-- Roles enum
do $$ begin
  create type public.app_role as enum ('admin', 'user');
exception when duplicate_object then null; end $$;

-- Order status enum
do $$ begin
  create type public.order_status as enum ('pending','paid','shipped','delivered','cancelled');
exception when duplicate_object then null; end $$;

-- user_roles
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

drop policy if exists "Users can view own roles" on public.user_roles;
drop policy if exists "Admins view all roles" on public.user_roles;

-- has_role function
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users can view own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);
create policy "Admins view all roles" on public.user_roles for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

drop policy if exists "Profiles viewable by everyone" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Profiles viewable by everyone" on public.profiles for select to authenticated using (true);
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);

-- auto profile + role on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;

  if lower(new.email) = 'admin@velora.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  else
    insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  old_price numeric(10,2),
  image_url text,
  category text not null,
  stock int not null default 0 check (stock >= 0),
  rating numeric(2,1) default 4.5,
  reviews int default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;

drop policy if exists "Products viewable by everyone" on public.products;
drop policy if exists "Admins manage products" on public.products;
create policy "Products viewable by everyone" on public.products for select using (true);
create policy "Admins manage products" on public.products for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  total numeric(10,2) not null,
  status order_status not null default 'pending',
  shipping_name text not null,
  shipping_address text not null,
  shipping_city text not null,
  shipping_zip text not null,
  shipping_country text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;

drop policy if exists "Users view own orders" on public.orders;
drop policy if exists "Users create own orders" on public.orders;
drop policy if exists "Admins view all orders" on public.orders;
drop policy if exists "Admins update orders" on public.orders;
create policy "Users view own orders" on public.orders for select to authenticated using (auth.uid() = user_id);
create policy "Users create own orders" on public.orders for insert to authenticated with check (auth.uid() = user_id);
create policy "Admins view all orders" on public.orders for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins update orders" on public.orders for update to authenticated using (public.has_role(auth.uid(), 'admin'));

-- order_items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  product_name text not null,
  price numeric(10,2) not null,
  quantity int not null check (quantity > 0)
);
grant select, insert on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;

drop policy if exists "Users view own order items" on public.order_items;
drop policy if exists "Users insert own order items" on public.order_items;
create policy "Users view own order items" on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.has_role(auth.uid(), 'admin')))
);
create policy "Users insert own order items" on public.order_items for insert to authenticated with check (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);

-- updated_at trigger
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;

drop trigger if exists trg_products_updated on public.products;
drop trigger if exists trg_orders_updated on public.orders;
drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_products_updated before update on public.products for each row execute function public.touch_updated_at();
create trigger trg_orders_updated before update on public.orders for each row execute function public.touch_updated_at();
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.touch_updated_at();

-- ============================================================
-- Seed: sample products
-- ============================================================
insert into public.products (name, description, price, old_price, image_url, category, stock, rating, reviews, featured) values
  ('Noise Cancelling Headphones', 'Premium wireless headphones with active noise cancellation.', 59.99, 99.99, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', 'Electronics', 50, 4.8, 128, true),
  ('Smart Watch Series 9', 'Track fitness, notifications and more on your wrist.', 129.99, 199.99, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600', 'Electronics', 30, 4.7, 96, true),
  ('Nike Air Max 270', 'Lightweight men''s running shoes with max cushioning.', 89.99, 119.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', 'Fashion', 80, 4.8, 88, true),
  ('Leather Backpack Premium', 'Full-grain leather backpack with laptop compartment.', 79.99, 99.99, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600', 'Fashion', 40, 4.6, 75, false),
  ('Bloom Perfume', 'Fresh floral fragrance for everyday wear.', 49.99, 69.99, 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=600', 'Beauty', 60, 4.7, 43, false),
  ('Wireless Earbuds Pro', 'True wireless earbuds with 30h total battery life.', 79.99, 109.99, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600', 'Electronics', 45, 4.6, 210, true),
  ('Yoga Mat Premium', 'Non-slip 6mm thick yoga mat with carry strap.', 34.99, 49.99, 'https://images.unsplash.com/photo-1601925228813-f5a890a0c0c6?w=600', 'Sports', 100, 4.5, 67, false),
  ('Ceramic Coffee Mug Set', 'Set of 4 hand-crafted ceramic mugs, 350ml each.', 29.99, null, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600', 'Home & Living', 75, 4.4, 32, false)
on conflict do nothing;
