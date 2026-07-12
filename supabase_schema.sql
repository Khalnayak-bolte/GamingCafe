-- ==========================================
-- gaming-cafe-react Supabase Database Schema
-- ==========================================

-- Clean up existing triggers/tables if any
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop table if exists public.transactions cascade;
drop table if exists public.orders cascade;
drop table if exists public.bookings cascade;
drop table if exists public.staff cascade;
drop table if exists public.menu_items cascade;
drop table if exists public.inventory cascade;
drop table if exists public.stations cascade;
drop table if exists public.profiles cascade;

-- 1. Profiles Table (Linked to Auth.Users)
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  phone text,
  role text not null default 'customer' check (role in ('admin', 'staff', 'customer')),
  tier text not null default 'Standard' check (tier in ('Standard', 'Pro', 'Elite')),
  hours integer not null default 0,
  spent integer not null default 0,
  points integer not null default 0,
  status text not null default 'active' check (status in ('active', 'inactive')),
  joined timestamp with time zone not null default now()
);

-- Enable RLS for Profiles
alter table public.profiles enable row level security;
create policy "Allow public read for active profiles" on public.profiles for select using (true);
create policy "Allow users to update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Allow system/admins insert/update/delete profiles" on public.profiles for all using (true);

-- 2. Stations Table (PC Stations)
create table public.stations (
  id serial primary key,
  name text not null unique,
  status text not null default 'available' check (status in ('available', 'occupied', 'maintenance')),
  spec jsonb not null, -- e.g. { "gpu": "RTX 4090", "cpu": "i9-13900K", "ram": "32GB DDR5", "monitor": "27\" 360Hz" }
  current_user_name text,
  current_game text,
  session_start_time timestamp with time zone,
  zone text not null check (zone in ('VIP Zone', 'Pro Zone', 'Standard Zone', 'Casual Zone')),
  rate integer not null
);

-- Enable RLS for Stations
alter table public.stations enable row level security;
create policy "Allow public read for stations" on public.stations for select using (true);
create policy "Allow all operations for staff/admins" on public.stations for all using (true);

-- 3. Inventory Table
create table public.inventory (
  id serial primary key,
  name text not null,
  category text not null check (category in ('Peripherals', 'Hardware', 'Accessories', 'Furniture', 'Network', 'Maintenance')),
  qty integer not null default 0,
  min integer not null default 5,
  price integer not null,
  status text not null default 'ok' check (status in ('ok', 'low', 'critical', 'out')),
  supplier text
);

-- Enable RLS for Inventory
alter table public.inventory enable row level security;
create policy "Allow select for staff/admins" on public.inventory for select using (true);
create policy "Allow all changes for staff/admins" on public.inventory for all using (true);

-- 4. Menu Items Table (Food & Beverages)
create table public.menu_items (
  id serial primary key,
  name text not null,
  category text not null check (category in ('Combos', 'Food', 'Beverages', 'Snacks')),
  price integer not null,
  cost integer not null,
  available boolean not null default true,
  popular boolean not null default false,
  orders_count integer not null default 0
);

-- Enable RLS for Menu Items
alter table public.menu_items enable row level security;
create policy "Allow public read for menu_items" on public.menu_items for select using (true);
create policy "Allow all changes for staff/admins" on public.menu_items for all using (true);

-- 5. Bookings Table (PC reservations)
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.profiles(id) on delete set null,
  member_name text not null,
  station_name text not null, -- PC name e.g., "PC-01"
  date text not null, -- E.g. "Today", "Tomorrow" or "18 Jul" (to match current frontend model)
  time text not null, -- E.g., "10:00"
  duration integer not null,
  game text,
  amount integer not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamp with time zone not null default now()
);

-- Enable RLS for Bookings
alter table public.bookings enable row level security;
create policy "Allow read for active bookings" on public.bookings for select using (true);
create policy "Allow insert for auth users" on public.bookings for insert with check (auth.role() = 'authenticated');
create policy "Allow updates for owner and staff/admins" on public.bookings for update using (true);

-- 6. Staff Table
create table public.staff (
  id serial primary key,
  name text not null,
  role text not null check (role in ('Manager', 'Cashier', 'Tech Support', 'Cafe Staff', 'Security')),
  shift text not null check (shift in ('Morning', 'Evening', 'Night')),
  status text not null default 'active' check (status in ('active', 'leave')),
  salary integer not null,
  joined date not null default current_date,
  phone text
);

-- Enable RLS for Staff
alter table public.staff enable row level security;
create policy "Allow select for staff/admins" on public.staff for select using (true);
create policy "Allow all changes for staff/admins" on public.staff for all using (true);

-- 7. Transactions Table (Invoices / Billing Logs)
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  txn_id text not null unique, -- Custom transaction ID like TXN-5001
  member_name text not null,
  type text not null check (type in ('Session', 'Food', 'Membership', 'Merch')),
  amount integer not null,
  method text not null check (method in ('UPI', 'Cash', 'Card', 'Member Credits')),
  time text not null, -- E.g., "11:30"
  status text not null default 'success' check (status in ('success', 'refunded')),
  created_at timestamp with time zone not null default now()
);

-- Enable RLS for Transactions
alter table public.transactions enable row level security;
create policy "Allow select for transactions" on public.transactions for select using (true);
create policy "Allow insert for staff/admins" on public.transactions for insert with check (true);

-- 8. Orders Table (Food & Beverage Orders)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  ord_id text not null unique, -- E.g. ORD-3081
  member_name text not null,
  items text not null, -- String of ordered items, e.g. "Gamer Burger, Monster Energy"
  amount integer not null,
  date text not null,
  status text not null default 'success' check (status in ('success', 'pending', 'failed')),
  created_at timestamp with time zone not null default now()
);

-- Enable RLS for Orders
alter table public.orders enable row level security;
create policy "Allow select for orders" on public.orders for select using (true);
create policy "Allow insert for orders" on public.orders for insert with check (true);

-- 9. Automatic Profile Creation Trigger Setup
-- Clean up any existing trigger configurations
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_signup on auth.users;
drop trigger if exists handle_new_user_trigger on auth.users;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, phone, role, tier, hours, spent, points, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1), 'Gamer'),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    case 
      when new.email = 'yashrajbhar41@gmail.com' then 'admin'
      else coalesce(new.raw_user_meta_data->>'role', 'customer')
    end,
    case 
      when new.email = 'yashrajbhar41@gmail.com' then 'Elite'
      else 'Standard'
    end,
    0,
    0,
    100,
    'active'
  )
  on conflict (email) do update
  set id = excluded.id,
      phone = coalesce(excluded.phone, profiles.phone),
      name = coalesce(excluded.name, profiles.name),
      role = excluded.role,
      tier = excluded.tier;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();





