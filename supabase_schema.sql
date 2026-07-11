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

-- Seed initial data for Stations
insert into public.stations (id, name, status, spec, current_user_name, current_game, session_start_time, zone, rate) values
(1, 'PC-01', 'available', '{"gpu": "RTX 4090", "cpu": "i9-13900K", "ram": "32GB DDR5", "monitor": "27\" 360Hz"}', 'Alex M.', 'Valorant', null, 'VIP Zone', 120),
(2, 'PC-02', 'occupied', '{"gpu": "RTX 4080", "cpu": "i7-13700K", "ram": "32GB DDR5", "monitor": "24\" 240Hz"}', 'Sarah K.', 'CS2', now() - interval '2 hours', 'VIP Zone', 120),
(3, 'PC-03', 'occupied', '{"gpu": "RTX 4070 Ti", "cpu": "R9 7900X", "ram": "32GB DDR4", "monitor": "27\" 165Hz"}', 'Raj P.', 'Apex Legends', now() - interval '1 hour', 'VIP Zone', 120),
(4, 'PC-04', 'occupied', '{"gpu": "RTX 4070", "cpu": "i5-13600K", "ram": "16GB DDR4", "monitor": "24\" 144Hz"}', 'Nina V.', 'Fortnite', now() - interval '3 hours', 'VIP Zone', 120),
(5, 'PC-05', 'available', '{"gpu": "RTX 4090", "cpu": "i9-13900K", "ram": "32GB DDR5", "monitor": "27\" 360Hz"}', null, null, null, 'Pro Zone', 100),
(6, 'PC-06', 'maintenance', '{"gpu": "RTX 4080", "cpu": "i7-13700K", "ram": "32GB DDR5", "monitor": "24\" 240Hz"}', null, null, null, 'Pro Zone', 100),
(7, 'PC-07', 'occupied', '{"gpu": "RTX 4070 Ti", "cpu": "R9 7900X", "ram": "32GB DDR4", "monitor": "27\" 165Hz"}', 'Tom H.', 'FIFA 24', now() - interval '1 hour 5 minutes', 'Pro Zone', 100),
(8, 'PC-08', 'available', '{"gpu": "RTX 4070", "cpu": "i5-13600K", "ram": "16GB DDR4", "monitor": "24\" 144Hz"}', null, null, null, 'Pro Zone', 100),
(9, 'PC-09', 'available', '{"gpu": "RTX 4090", "cpu": "i9-13900K", "ram": "32GB DDR5", "monitor": "27\" 360Hz"}', 'Alex M.', 'Valorant', null, 'Standard Zone', 80),
(10, 'PC-10', 'occupied', '{"gpu": "RTX 4080", "cpu": "i7-13700K", "ram": "32GB DDR5", "monitor": "24\" 240Hz"}', 'Sarah K.', 'CS2', now() - interval '2 hours', 'Standard Zone', 80),
(11, 'PC-11', 'occupied', '{"gpu": "RTX 4070 Ti", "cpu": "R9 7900X", "ram": "32GB DDR4", "monitor": "27\" 165Hz"}', 'Raj P.', 'Apex Legends', now() - interval '1 hour', 'Standard Zone', 80),
(12, 'PC-12', 'occupied', '{"gpu": "RTX 4070", "cpu": "i5-13600K", "ram": "16GB DDR4", "monitor": "24\" 144Hz"}', 'Nina V.', 'Fortnite', now() - interval '3 hours', 'Standard Zone', 80),
(13, 'PC-13', 'available', '{"gpu": "RTX 4090", "cpu": "i9-13900K", "ram": "32GB DDR5", "monitor": "27\" 360Hz"}', null, null, null, 'Casual Zone', 70),
(14, 'PC-14', 'maintenance', '{"gpu": "RTX 4080", "cpu": "i7-13700K", "ram": "32GB DDR5", "monitor": "24\" 240Hz"}', null, null, null, 'Casual Zone', 70),
(15, 'PC-15', 'occupied', '{"gpu": "RTX 4070 Ti", "cpu": "R9 7900X", "ram": "32GB DDR4", "monitor": "27\" 165Hz"}', 'Tom H.', 'FIFA 24', now() - interval '1 hour 5 minutes', 'Casual Zone', 70),
(16, 'PC-16', 'available', '{"gpu": "RTX 4070", "cpu": "i5-13600K", "ram": "16GB DDR4", "monitor": "24\" 144Hz"}', null, null, null, 'Casual Zone', 70);

-- Seed initial data for Inventory
insert into public.inventory (id, name, category, qty, min, price, status, supplier) values
(1, 'RGB Gaming Mouse', 'Peripherals', 24, 5, 2499, 'ok', 'Razer India'),
(2, 'Mechanical Keyboard', 'Peripherals', 3, 5, 4999, 'low', 'HyperX Delhi'),
(3, 'Gaming Headset 7.1', 'Peripherals', 18, 8, 3499, 'ok', 'Cosmic Byte'),
(4, 'Mousepad XL', 'Accessories', 12, 5, 799, 'ok', 'Redgear'),
(5, 'RTX 4090 GPU', 'Hardware', 2, 1, 189999, 'ok', 'Nvidia Authorized Store'),
(6, 'HDMI Cables 2m', 'Accessories', 1, 10, 399, 'critical', 'Local Supplier'),
(7, 'USB Hub 7-port', 'Accessories', 7, 5, 1199, 'ok', 'TP-Link Distributor'),
(8, '27" IPS Monitor', 'Hardware', 0, 2, 34999, 'out', 'BenQ India'),
(9, 'Gaming Chair', 'Furniture', 5, 2, 24999, 'ok', 'Green Soul'),
(10, 'Thermal Paste', 'Maintenance', 4, 3, 249, 'ok', 'Noctua India'),
(11, 'Controller PS5', 'Peripherals', 8, 4, 6499, 'ok', 'Sony India'),
(12, 'LAN Switch 24-port', 'Network', 1, 1, 12999, 'ok', 'D-Link Store');

-- Seed initial data for Menu Items
insert into public.menu_items (id, name, category, price, cost, available, popular, orders_count) values
(1, 'Energy Boost Pack', 'Combos', 299, 110, true, true, 243),
(2, 'Gamer Burger', 'Food', 189, 65, true, true, 189),
(3, 'Monster Energy (Can)', 'Beverages', 99, 45, true, true, 512),
(4, 'Loaded Nachos', 'Snacks', 149, 55, true, false, 134),
(5, 'Cold Brew Coffee', 'Beverages', 120, 40, true, false, 98),
(6, 'Chicken Wings (6pc)', 'Food', 229, 85, false, false, 76),
(7, 'Red Bull', 'Beverages', 110, 50, true, false, 287),
(8, 'Pizza Slice', 'Food', 99, 35, true, false, 156),
(9, 'Cheese Fries', 'Snacks', 129, 48, true, false, 201),
(10, 'PC + Meal Combo (1hr)', 'Combos', 299, 115, true, true, 320),
(11, 'Iced Lemonade', 'Beverages', 79, 25, true, false, 167),
(12, 'Mango Lassi', 'Beverages', 89, 30, true, false, 89);

-- Seed initial data for Staff
insert into public.staff (id, name, role, shift, status, salary, phone) values
(1, 'Vikram Nair', 'Manager', 'Morning', 'active', 35000, '+91 98001 12345'),
(2, 'Deepa Rao', 'Cashier', 'Morning', 'active', 18000, '+91 98001 23456'),
(3, 'Arjun Dev', 'Tech Support', 'Evening', 'active', 22000, '+91 98001 34567'),
(4, 'Pooja Menon', 'Cafe Staff', 'Morning', 'active', 15000, '+91 98001 45678'),
(5, 'Rohit Gupta', 'Tech Support', 'Night', 'active', 22000, '+91 98001 56789'),
(6, 'Ananya Iyer', 'Cashier', 'Evening', 'leave', 18000, '+91 98001 67890'),
(7, 'Suresh Kumar', 'Cafe Staff', 'Evening', 'active', 15000, '+91 98001 78901'),
(8, 'Meena Pillai', 'Security', 'Night', 'active', 16000, '+91 98001 89012');

-- Seed initial data for Transactions
insert into public.transactions (txn_id, member_name, type, amount, method, time, status) values
('TXN-5001', 'Alex Mehta', 'Session', 200, 'UPI', '09:00', 'success'),
('TXN-5002', 'Sarah Khan', 'Food', 299, 'Cash', '10:15', 'success'),
('TXN-5003', 'Raj Patel', 'Membership', 999, 'Card', '11:30', 'success'),
('TXN-5004', 'Nina Verma', 'Session', 150, 'UPI', '12:45', 'success'),
('TXN-5005', 'Tom Huang', 'Food', 149, 'Cash', '13:00', 'success'),
('TXN-5006', 'Priya Singh', 'Session', 400, 'Card', '14:15', 'success'),
('TXN-5007', 'Karan Roy', 'Merch', 599, 'UPI', '15:30', 'success'),
('TXN-5008', 'Walk-in', 'Session', 100, 'UPI', '16:45', 'success');

-- Seed initial data for Orders
insert into public.orders (ord_id, member_name, items, amount, date, status) values
('ORD-3081', 'Alex Mehta', 'Gamer Burger, Monster Energy', 288, 'Today', 'success'),
('ORD-3054', 'Priya Singh', 'PC + Meal Combo (1hr)', 299, '05 Jul', 'success');



