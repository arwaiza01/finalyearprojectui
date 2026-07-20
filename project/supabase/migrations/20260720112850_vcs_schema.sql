/*
# Virtual Car Showroom (VCS) Schema

1. Overview
- Creates the full data model for a car showroom: cars, mechanics, reviews,
  wishlist, comparisons, chat messages, and a profiles table linked to auth.users.
- Supports role-based access (buyer / seller / admin) via a role column on profiles.

2. New Tables
- profiles: extends auth.users with full_name, role, phone, avatar_url.
- cars: car listings owned by sellers; includes specs, price (PKR), features, status.
- mechanics: verified mechanic listings with location, rating, hours.
- reviews: ratings + comments on cars by buyers.
- wishlist: saved cars per buyer.
- comparisons: saved comparison sets per buyer (car_ids array).
- chat_messages: chatbot conversation history per user.

3. Security
- RLS enabled on every table.
- profiles: owner can read/update own row; admins read all.
- cars: public read (anon+authenticated); sellers insert/update/delete own; admins all.
- mechanics: public read; admins manage.
- reviews: public read; buyer inserts own; owner/admin can delete.
- wishlist / comparisons / chat_messages: owner-scoped CRUD (authenticated).
*/

-- Profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  role text NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer','seller','admin')),
  phone text,
  avatar_url text,
  city text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Cars
CREATE TABLE IF NOT EXISTS cars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  brand text NOT NULL,
  model text NOT NULL,
  variant text,
  year int NOT NULL,
  mileage text,
  fuel text,
  transmission text,
  engine text,
  horsepower text,
  torque text,
  color text,
  body_type text,
  top_speed text,
  seats int,
  price numeric NOT NULL,
  dealer text,
  description text,
  features text[],
  rating numeric DEFAULT 0,
  status text NOT NULL DEFAULT 'approved' CHECK (status IN ('pending','approved','sold','rejected')),
  image_url text,
  images text[],
  created_at timestamptz DEFAULT now()
);
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS cars_brand_idx ON cars(brand);
CREATE INDEX IF NOT EXISTS cars_price_idx ON cars(price);
CREATE INDEX IF NOT EXISTS cars_status_idx ON cars(status);

DROP POLICY IF EXISTS "cars_select_public" ON cars;
CREATE POLICY "cars_select_public" ON cars FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "cars_insert_seller" ON cars;
CREATE POLICY "cars_insert_seller" ON cars FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = seller_id);
DROP POLICY IF EXISTS "cars_update_seller" ON cars;
CREATE POLICY "cars_update_seller" ON cars FOR UPDATE
  TO authenticated USING (auth.uid() = seller_id OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))
  WITH CHECK (auth.uid() = seller_id OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
DROP POLICY IF EXISTS "cars_delete_seller" ON cars;
CREATE POLICY "cars_delete_seller" ON cars FOR DELETE
  TO authenticated USING (auth.uid() = seller_id OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- Mechanics
CREATE TABLE IF NOT EXISTS mechanics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  experience int,
  specialization text,
  rating numeric DEFAULT 0,
  phone text,
  email text,
  workshop_address text,
  city text,
  lat numeric,
  lng numeric,
  availability text DEFAULT 'Mon-Sat 9am-7pm',
  image_url text,
  verified boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE mechanics ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS mechanics_city_idx ON mechanics(city);

DROP POLICY IF EXISTS "mechanics_select_public" ON mechanics;
CREATE POLICY "mechanics_select_public" ON mechanics FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "mechanics_insert_admin" ON mechanics;
CREATE POLICY "mechanics_insert_admin" ON mechanics FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
DROP POLICY IF EXISTS "mechanics_update_admin" ON mechanics;
CREATE POLICY "mechanics_update_admin" ON mechanics FOR UPDATE
  TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
DROP POLICY IF EXISTS "mechanics_delete_admin" ON mechanics;
CREATE POLICY "mechanics_delete_admin" ON mechanics FOR DELETE
  TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id uuid REFERENCES cars(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_name text,
  rating int CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS reviews_car_idx ON reviews(car_id);

DROP POLICY IF EXISTS "reviews_select_public" ON reviews;
CREATE POLICY "reviews_select_public" ON reviews FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "reviews_insert_owner" ON reviews;
CREATE POLICY "reviews_insert_owner" ON reviews FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "reviews_delete_owner" ON reviews;
CREATE POLICY "reviews_delete_owner" ON reviews FOR DELETE
  TO authenticated USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- Wishlist
CREATE TABLE IF NOT EXISTS wishlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  car_id uuid REFERENCES cars(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, car_id)
);
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "wishlist_select_own" ON wishlist;
CREATE POLICY "wishlist_select_own" ON wishlist FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "wishlist_insert_own" ON wishlist;
CREATE POLICY "wishlist_insert_own" ON wishlist FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "wishlist_delete_own" ON wishlist;
CREATE POLICY "wishlist_delete_own" ON wishlist FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Comparisons
CREATE TABLE IF NOT EXISTS comparisons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  car_ids uuid[] NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE comparisons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "comparisons_select_own" ON comparisons;
CREATE POLICY "comparisons_select_own" ON comparisons FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "comparisons_insert_own" ON comparisons;
CREATE POLICY "comparisons_insert_own" ON comparisons FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "comparisons_update_own" ON comparisons;
CREATE POLICY "comparisons_update_own" ON comparisons FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "comparisons_delete_own" ON comparisons;
CREATE POLICY "comparisons_delete_own" ON comparisons FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Chat messages
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','assistant')),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS chat_user_idx ON chat_messages(user_id, created_at);

DROP POLICY IF EXISTS "chat_select_own" ON chat_messages;
CREATE POLICY "chat_select_own" ON chat_messages FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "chat_insert_own" ON chat_messages;
CREATE POLICY "chat_insert_own" ON chat_messages FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "chat_delete_own" ON chat_messages;
CREATE POLICY "chat_delete_own" ON chat_messages FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), COALESCE(NEW.raw_user_meta_data->>'role', 'buyer'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
