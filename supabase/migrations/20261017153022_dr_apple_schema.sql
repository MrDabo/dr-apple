/*
# Dr Apple — Database schema, RLS, storage, and seed data

## Overview
Sets up the full backend for the Dr Apple gadget shop: a public product catalog
read by the website, an admin/owner auth system, an activity log for product
changes, and a storage bucket for product images. Seeds the owner account and
all current placeholder products.

## 1. New tables
- `profiles` — one row per admin/owner account. `id` links to `auth.users`.
  `username` is the login name (mapped to `<username>@drapple.internal` for
  Supabase Auth). `role` is either 'owner' or 'admin'.
- `products` — the public catalog. Has a `slug` for URL routing, standard fields
  (name, brand, category, price in NGN, condition, description, specs jsonb,
  images text[]), and `deleted_at` for soft deletes so the owner can still see
  removed products.
- `activity_log` — audit trail. Each row records which admin did what, when, and
  the old/new product values. Populated automatically by a trigger.

## 2. Helper functions (SECURITY DEFINER, bypass RLS internally)
- `is_staff()` — true if the current user's profile role is 'owner' or 'admin'.
- `is_owner()` — true if the current user's profile role is 'owner'.

## 3. Activity trigger
- `log_product_activity()` — fires AFTER INSERT/UPDATE/DELETE on `products`.

## 4. RLS policies
- `products`: public reads non-deleted; staff reads all; staff insert/update;
  owner-only hard-delete.
- `profiles`: own row or owner-only read.
- `activity_log`: owner-only read; staff insert.

## 5. Storage
- `product-images` bucket (public read, staff-only write/update/delete).

## 6. Seed
- Owner account: username `owner`, password `drapple2025`, role `owner`.
- All current placeholder products.

## 7. Important notes
1. Owner auth email is `owner@drapple.internal`.
2. Username-to-email mapping handled in frontend login.
3. Admin account create/delete via edge function with service-role key.
4. Soft delete sets `deleted_at`; public site never shows soft-deleted rows.
*/

-- ============================================================
-- Tables first (no policies yet)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  brand text NOT NULL,
  category text NOT NULL,
  price numeric NOT NULL,
  condition text NOT NULL DEFAULT 'New' CHECK (condition IN ('New', 'Used')),
  short_description text,
  specs jsonb NOT NULL DEFAULT '[]'::jsonb,
  images text[] NOT NULL DEFAULT '{}',
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_deleted_at ON products(deleted_at);

CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  product_id uuid,
  product_name text,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON activity_log(created_at DESC);

-- ============================================================
-- Helper functions (tables now exist)
-- ============================================================
CREATE OR REPLACE FUNCTION is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role IN ('owner', 'admin')
  );
$$;

CREATE OR REPLACE FUNCTION is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'owner'
  );
$$;

GRANT EXECUTE ON FUNCTION is_staff() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION is_owner() TO anon, authenticated;

-- ============================================================
-- Activity trigger function
-- ============================================================
CREATE OR REPLACE FUNCTION log_product_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor uuid := auth.uid();
  act text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO activity_log (admin_id, action, product_id, product_name, new_values)
    VALUES (actor, 'insert', NEW.id, NEW.name, to_jsonb(NEW) - 'updated_at');
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    act := CASE
      WHEN OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN 'remove'
      WHEN OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL THEN 'restore'
      ELSE 'update'
    END;
    INSERT INTO activity_log (admin_id, action, product_id, product_name, old_values, new_values)
    VALUES (actor, act, NEW.id, NEW.name,
      to_jsonb(OLD) - 'updated_at',
      to_jsonb(NEW) - 'updated_at');
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO activity_log (admin_id, action, product_id, product_name, old_values)
    VALUES (actor, 'delete', OLD.id, OLD.name, to_jsonb(OLD) - 'updated_at');
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_activity ON products;
CREATE TRIGGER trg_product_activity
  AFTER INSERT OR UPDATE OR DELETE ON products
  FOR EACH ROW EXECUTE FUNCTION log_product_activity();

-- ============================================================
-- Enable RLS + policies
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- profiles
DROP POLICY IF EXISTS "profiles_select_own_or_owner" ON profiles;
CREATE POLICY "profiles_select_own_or_owner" ON profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR is_owner());

-- products
DROP POLICY IF EXISTS "products_public_select" ON products;
CREATE POLICY "products_public_select" ON products
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL OR is_staff());

DROP POLICY IF EXISTS "products_staff_insert" ON products;
CREATE POLICY "products_staff_insert" ON products
  FOR INSERT TO authenticated
  WITH CHECK (is_staff());

DROP POLICY IF EXISTS "products_staff_update" ON products;
CREATE POLICY "products_staff_update" ON products
  FOR UPDATE TO authenticated
  USING (is_staff()) WITH CHECK (is_staff());

DROP POLICY IF EXISTS "products_owner_delete" ON products;
CREATE POLICY "products_owner_delete" ON products
  FOR DELETE TO authenticated
  USING (is_owner());

-- activity_log
DROP POLICY IF EXISTS "activity_owner_select" ON activity_log;
CREATE POLICY "activity_owner_select" ON activity_log
  FOR SELECT TO authenticated
  USING (is_owner());

DROP POLICY IF EXISTS "activity_staff_insert" ON activity_log;
CREATE POLICY "activity_staff_insert" ON activity_log
  FOR INSERT TO authenticated
  WITH CHECK (is_staff());

-- ============================================================
-- Storage bucket for product images
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "product_images_public_read" ON storage.objects;
CREATE POLICY "product_images_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "product_images_staff_upload" ON storage.objects;
CREATE POLICY "product_images_staff_upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND is_staff());

DROP POLICY IF EXISTS "product_images_staff_update" ON storage.objects;
CREATE POLICY "product_images_staff_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'product-images' AND is_staff())
  WITH CHECK (bucket_id = 'product-images' AND is_staff());

DROP POLICY IF EXISTS "product_images_staff_delete" ON storage.objects;
CREATE POLICY "product_images_staff_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'product-images' AND is_staff());

-- ============================================================
-- Seed: owner account
-- Note: confirmed_at is a generated column — must NOT be inserted into.
-- ============================================================
DO $$
DECLARE
  owner_id uuid;
BEGIN
  SELECT id INTO owner_id FROM auth.users WHERE email = 'owner@drapple.internal';
  IF owner_id IS NULL THEN
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password,
      email_confirmed_at, role, aud,
      raw_app_meta_data, created_at, updated_at
    ) VALUES (
      gen_random_uuid(),
      '00000000-0000-0000-0000-000000000000',
      'owner@drapple.internal',
      crypt('drapple2025', gen_salt('bf')),
      now(),
      'authenticated', 'authenticated',
      '{"role": "owner"}'::jsonb,
      now(), now()
    )
    RETURNING id INTO owner_id;
  END IF;

  INSERT INTO profiles (id, username, role)
  VALUES (owner_id, 'owner', 'owner')
  ON CONFLICT (id) DO NOTHING;
END $$;

-- ============================================================
-- Seed: products
-- ============================================================
INSERT INTO products (slug, name, brand, category, price, condition, short_description, specs, images) VALUES
('iphone-18', 'iPhone 18', 'Apple', 'phones', 1850000, 'New',
 'The latest iPhone with the all-new A20 chip, a brighter display, and a longer-lasting battery.',
 '[{"label":"Display","value":"6.3″ OLED, 120Hz"},{"label":"Chip","value":"A20 Bionic"},{"label":"Storage","value":"256GB"},{"label":"Camera","value":"48MP main + 12MP ultra-wide"},{"label":"Battery","value":"Up to 33 hours video"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/6373126/pexels-photo-6373126.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/6373187/pexels-photo-6373187.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('iphone-duo', 'iPhone Duo', 'Apple', 'phones', 3200000, 'New',
 'Apple''s first folding phone. A full-size iPhone that folds in half.',
 '[{"label":"Display","value":"7.8″ unfolded / 6.2″ folded"},{"label":"Chip","value":"A20 Pro"},{"label":"Storage","value":"512GB"},{"label":"Camera","value":"48MP triple camera"},{"label":"Hinge","value":"Rated for 500,000 folds"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/21424627/pexels-photo-21424627.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/7068406/pexels-photo-7068406.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('iphone-16-pro', 'iPhone 16 Pro', 'Apple', 'phones', 1450000, 'New',
 'Titanium build, pro camera system, and the powerful A18 Pro chip.',
 '[{"label":"Display","value":"6.3″ Super Retina XDR"},{"label":"Chip","value":"A18 Pro"},{"label":"Storage","value":"256GB"},{"label":"Camera","value":"48MP triple + 5x telephoto"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/7742500/pexels-photo-7742500.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('samsung-galaxy-s25-ultra', 'Samsung Galaxy S25 Ultra', 'Samsung', 'phones', 1650000, 'New',
 'The ultimate Galaxy with a built-in S Pen and a pro-grade 200MP camera.',
 '[{"label":"Display","value":"6.9″ QHD+ AMOLED, 120Hz"},{"label":"Chip","value":"Snapdragon 8 Elite"},{"label":"Storage","value":"512GB"},{"label":"Camera","value":"200MP main + 50x zoom"},{"label":"S Pen","value":"Included"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/26761342/pexels-photo-26761342.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('google-pixel-9-pro', 'Google Pixel 9 Pro', 'Google', 'phones', 1250000, 'New',
 'Google''s smartest phone with the best camera AI and pure Android.',
 '[{"label":"Display","value":"6.3″ LTPO OLED, 120Hz"},{"label":"Chip","value":"Tensor G4"},{"label":"Storage","value":"256GB"},{"label":"Camera","value":"50MP + 48MP + 48MP"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/14541068/pexels-photo-14541068.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('vivo-v40', 'Vivo V40', 'Vivo', 'phones', 420000, 'New',
 'A sleek mid-range phone with a great portrait camera and fast charging.',
 '[{"label":"Display","value":"6.78″ AMOLED, 120Hz"},{"label":"Chip","value":"Snapdragon 7 Gen 3"},{"label":"Storage","value":"256GB"},{"label":"Camera","value":"50MP Zeiss dual"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/8148644/pexels-photo-8148644.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('tecno-camon-30', 'Tecno Camon 30', 'Tecno', 'phones', 280000, 'New',
 'Big battery, big screen, big value — perfect for everyday use.',
 '[{"label":"Display","value":"6.78″ AMOLED, 120Hz"},{"label":"Chip","value":"Helio G99"},{"label":"Storage","value":"256GB"},{"label":"Battery","value":"5000mAh, 70W charge"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/7742507/pexels-photo-7742507.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('realme-13-pro', 'Realme 13 Pro', 'Realme', 'phones', 360000, 'New',
 'Stylish design with a solid camera and dependable all-day battery.',
 '[{"label":"Display","value":"6.7″ AMOLED, 120Hz"},{"label":"Chip","value":"Snapdragon 7s Gen 2"},{"label":"Storage","value":"256GB"},{"label":"Camera","value":"50MP Sony sensor"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/6373120/pexels-photo-6373120.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('macbook-neo', 'MacBook Neo', 'Apple', 'laptops', 2400000, 'New',
 'Apple''s newest thin-and-light MacBook with the M5 chip. All-day battery in a featherweight body.',
 '[{"label":"Display","value":"13.6″ Liquid Retina"},{"label":"Chip","value":"Apple M5"},{"label":"Memory","value":"16GB"},{"label":"Storage","value":"512GB SSD"},{"label":"Battery","value":"Up to 22 hours"},{"label":"Weight","value":"1.24 kg"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/10655906/pexels-photo-10655906.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','https://images.pexels.com/photos/8532637/pexels-photo-8532637.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('macbook-air-m3', 'MacBook Air M3', 'Apple', 'laptops', 1750000, 'New',
 'The reliable everyday MacBook — fast, quiet, and light enough to carry anywhere.',
 '[{"label":"Display","value":"13.6″ Liquid Retina"},{"label":"Chip","value":"Apple M3"},{"label":"Memory","value":"8GB"},{"label":"Storage","value":"256GB SSD"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/4006143/pexels-photo-4006143.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('macbook-pro-14', 'MacBook Pro 14', 'Apple', 'laptops', 3100000, 'Used',
 'Pro-grade performance with a stunning mini-LED display. Gently used, excellent condition.',
 '[{"label":"Display","value":"14.2″ Liquid Retina XDR"},{"label":"Chip","value":"Apple M4 Pro"},{"label":"Memory","value":"18GB"},{"label":"Storage","value":"512GB SSD"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/129208/pexels-photo-129208.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('anker-65w-charger', 'Anker 65W GaN Charger', 'Anker', 'chargers', 32000, 'New',
 'One compact charger for your phone, tablet, and laptop. Three ports, fast charging.',
 '[{"label":"Power","value":"65W total"},{"label":"Ports","value":"2× USB-C, 1× USB-A"},{"label":"Tech","value":"GaN II"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/36012993/pexels-photo-36012993.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('anker-powerbank-20000', 'Anker Power Bank 20,000mAh', 'Anker', 'chargers', 45000, 'New',
 'Keep everything charged on the go. Enough power for several phone charges.',
 '[{"label":"Capacity","value":"20,000mAh"},{"label":"Output","value":"30W USB-C"},{"label":"Ports","value":"1× USB-C, 1× USB-A"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/4072683/pexels-photo-4072683.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('anker-usb-c-cable', 'Anker USB-C to USB-C Cable (6ft)', 'Anker', 'chargers', 9000, 'New',
 'A durable, fast-charging braided cable that lasts.',
 '[{"label":"Length","value":"6 ft / 1.8 m"},{"label":"Power","value":"Up to 100W"},{"label":"Build","value":"Nylon braided"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/216369/pexels-photo-216369.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('jbl-tune-buds', 'JBL Tune Buds', 'JBL', 'audio', 38000, 'New',
 'Punchy JBL bass in comfortable wireless earbuds with all-day battery.',
 '[{"label":"Battery","value":"10h + 30h with case"},{"label":"Noise cancel","value":"Yes"},{"label":"Water","value":"IPX4"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/17810093/pexels-photo-17810093.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('airpods-4', 'AirPods 4', 'Apple', 'audio', 120000, 'New',
 'The familiar AirPods feel, now with active noise cancellation.',
 '[{"label":"Battery","value":"6h + 30h with case"},{"label":"Noise cancel","value":"Active"},{"label":"Charging","value":"USB-C"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/16703782/pexels-photo-16703782.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('jbl-wave-headphones', 'JBL Wave Headphones', 'JBL', 'audio', 52000, 'New',
 'Over-ear comfort with deep bass and a long battery for all-day listening.',
 '[{"label":"Battery","value":"70 hours"},{"label":"Noise cancel","value":"Yes"},{"label":"Connection","value":"Bluetooth 5.3"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/3921817/pexels-photo-3921817.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('apple-watch-se', 'Apple Watch SE', 'Apple', 'accessories', 260000, 'New',
 'Your fitness and notifications companion on the wrist.',
 '[{"label":"Display","value":"Retina LTPO OLED"},{"label":"Case","value":"44mm aluminium"},{"label":"GPS","value":"Yes"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/5349810/pexels-photo-5349810.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('iphone-clear-case', 'iPhone Clear Case', 'Apple', 'accessories', 18000, 'New',
 'Show off your phone while keeping it protected. Fits iPhone 16 & 18.',
 '[{"label":"Material","value":"Polycarbonate + TPU"},{"label":"Drop","value":"Up to 2m"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/2933604/pexels-photo-2933604.jpeg?auto=compress&cs=tinysrgb&h=650&w=940']),
('screen-protector', 'Tempered Glass Screen Protector', 'Anker', 'accessories', 7000, 'New',
 'Crystal-clear protection against scratches and drops. Easy bubble-free install.',
 '[{"label":"Hardness","value":"9H"},{"label":"Fit","value":"Most 6.1″–6.3″ phones"}]'::jsonb,
 ARRAY['https://images.pexels.com/photos/4195333/pexels-photo-4195333.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'])
ON CONFLICT (slug) DO NOTHING;
