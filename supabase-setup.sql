-- ============================================================
-- TOP HAT CLEANERS — SUPABASE SETUP
-- Run this entire file in Supabase → SQL Editor → New query
-- ============================================================

-- 1. BOOKINGS TABLE
create table if not exists bookings (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  customer_name text not null,
  phone text not null,
  email text not null,
  zip_code text,
  service text not null,
  pickup_date date not null,
  pickup_time text,
  address text not null,
  notes text default '',
  status text default 'pending',
  deposit_paid boolean default false
);

-- 2. REVIEWS TABLE
create table if not exists reviews (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  author text not null,
  location text,
  rating integer default 5,
  review text not null,
  service text,
  verified boolean default false,
  featured boolean default false
);

-- 3. LOCATIONS TABLE
create table if not exists locations (
  id uuid default gen_random_uuid() primary key,
  city text not null,
  state text default 'TX',
  zip_codes text,
  has_kiosk boolean default false,
  has_pickup boolean default true,
  google_maps_url text,
  active boolean default true
);

-- 4. SUBSCRIPTIONS TABLE
create table if not exists subscriptions (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  customer_email text not null,
  customer_name text,
  stripe_session_id text,
  status text default 'active',
  start_date timestamp with time zone default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table bookings enable row level security;
alter table reviews enable row level security;
alter table locations enable row level security;
alter table subscriptions enable row level security;

-- Bookings: anyone can insert (booking form), service role can read/update
create policy "Public can insert bookings" on bookings
  for insert with check (true);

create policy "Service role can read bookings" on bookings
  for select using (true);

create policy "Service role can update bookings" on bookings
  for update using (true);

-- Reviews: anyone can read
create policy "Public can read reviews" on reviews
  for select using (true);

-- Locations: anyone can read
create policy "Public can read locations" on locations
  for select using (true);

-- ============================================================
-- SEED DATA — DFW Locations
-- ============================================================

insert into locations (city, zip_codes, has_kiosk, has_pickup) values
  ('Frisco',       '75033, 75034, 75035', true,  true),
  ('Plano',        '75024, 75025, 75093', true,  true),
  ('Flower Mound', '75022, 75028',        false, true),
  ('Southlake',    '76092',               false, true),
  ('Grapevine',    '76051, 76099',        true,  true),
  ('Keller',       '76248, 76262',        false, true),
  ('Roanoke',      '76262',               false, true),
  ('Trophy Club',  '76262',               false, true),
  ('Coppell',      '75019, 75099',        true,  true),
  ('Irving',       '75038, 75039, 75063', true,  true),
  ('Lewisville',   '75056, 75065, 75067', false, true),
  ('Allen',        '75002, 75013',        false, true),
  ('McKinney',     '75069, 75070, 75071', false, true),
  ('The Colony',   '75056',               false, true),
  ('Carrollton',   '75006, 75007, 75010', true,  true),
  ('Dallas',       '75201, 75225, 75240', true,  true),
  ('Fort Worth',   '76101, 76107, 76109', true,  true),
  ('Arlington',    '76001, 76010, 76017', false, true);

-- ============================================================
-- SEED DATA — Sample Reviews
-- ============================================================

insert into reviews (author, location, rating, review, service, verified, featured) values
  ('Sarah M.',  'Frisco TX',       5, 'Super convenient pickup and delivery. My dry cleaning always comes back perfect. Never going to another cleaner!', 'Dry Cleaning', true, true),
  ('Priya S.',  'Plano TX',        5, 'Best saree cleaning service in DFW. My wedding Kanjivaram looked brand new. The zari was absolutely stunning!', 'Saree Cleaning', true, true),
  ('James R.',  'Flower Mound TX', 5, 'Saves me 5 hours every week. The monthly subscription plan is the best value in DFW. Always on time!', 'Laundry Service', true, true),
  ('Anita K.',  'Southlake TX',    5, 'Trusted them with my mother''s 40-year-old Banarasi saree. Returned it in pristine condition. Cannot recommend enough!', 'Saree Cleaning', true, false),
  ('Michael T.','Keller TX',       5, 'Professional, reliable, and on time every single pickup. My suits always come back perfectly pressed.', 'Dry Cleaning', true, false),
  ('Deepa M.',  'Irving TX',       5, 'My daughter''s wedding lehenga was cleaned and pressed to perfection. The team handled the heavy embroidery so carefully.', 'Bridal Lehenga', true, true);
