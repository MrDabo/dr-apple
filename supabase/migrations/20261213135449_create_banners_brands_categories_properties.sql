/*
# Add banners, brands, categories, and properties

1. New Tables
- `banners` — homepage hero banners. title (required), subtitle, image_url (required),
  cta_product_slug (links the banner button to an existing product page), sort_order.
  Limited to max 8 rows by trigger; deletion blocked below 4 rows by trigger.
- `brands` — product brands, manageable from admin. name unique (prevents duplicates).
- `categories` — product categories. slug unique (used by products.category), label shown in UI.
- `properties` — Dr. Apple Homes real-estate listings, fully separate from products.
  slug, title, location, price, property_type, description, images text[], available boolean.

2. Security
- RLS enabled on all four tables.
- Public (anon + authenticated) can SELECT banners, brands, categories, and available properties.
- Staff (owner/admin via is_staff()) can INSERT/UPDATE; owner can DELETE.
- Grants match policies: SELECT for anon+authenticated on all; INSERT/UPDATE/DELETE for authenticated only.
- Two new public storage buckets: `banner-images` and `homes-images` (public read, staff write).

3. Data integrity triggers
- `enforce_banner_limits()`: rejects INSERT when 8 banners already exist; rejects DELETE
  when only 4 would remain. Error messages are plain-language for the admin UI.

4. Seed data
- 8 brands, 5 categories (matching the current hardcoded frontend lists), 4 sample banners
  linked to existing product slugs, and 6 sample property listings across property types.
*/

-- ============================================================
-- Tables
-- ============================================================
CREATE TABLE IF NOT EXISTS banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  image_url text NOT NULL,
  cta_product_slug text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  label text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  location text NOT NULL,
  price numeric NOT NULL,
  property_type text NOT NULL,
  description text,
  images text[] NOT NULL DEFAULT '{}',
  available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_banners_sort ON banners(sort_order);
CREATE INDEX IF NOT EXISTS idx_properties_type ON properties(property_type);
CREATE INDEX IF NOT EXISTS idx_properties_available ON properties(available);

-- ============================================================
-- Banner limit trigger (max 8, min 4)
-- ============================================================
CREATE OR REPLACE FUNCTION enforce_banner_limits()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  n integer;
BEGIN
  SELECT count(*) INTO n FROM banners;
  IF TG_OP = 'INSERT' THEN
    IF n >= 8 THEN
      RAISE EXCEPTION 'Banner limit reached. A maximum of 8 banners is allowed. Delete one before adding another.';
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF n <= 4 THEN
      RAISE EXCEPTION 'Cannot delete this banner. A minimum of 4 banners is required.';
    END IF;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_banner_insert_limit ON banners;
CREATE TRIGGER trg_banner_insert_limit
  BEFORE INSERT ON banners
  FOR EACH ROW EXECUTE FUNCTION enforce_banner_limits();

DROP TRIGGER IF EXISTS trg_banner_delete_limit ON banners;
CREATE TRIGGER trg_banner_delete_limit
  BEFORE DELETE ON banners
  FOR EACH ROW EXECUTE FUNCTION enforce_banner_limits();

-- ============================================================
-- RLS
-- ============================================================
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- banners
DROP POLICY IF EXISTS "banners_public_select" ON banners;
CREATE POLICY "banners_public_select" ON banners
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "banners_staff_insert" ON banners;
CREATE POLICY "banners_staff_insert" ON banners
  FOR INSERT TO authenticated
  WITH CHECK (is_staff());

DROP POLICY IF EXISTS "banners_staff_update" ON banners;
CREATE POLICY "banners_staff_update" ON banners
  FOR UPDATE TO authenticated
  USING (is_staff()) WITH CHECK (is_staff());

DROP POLICY IF EXISTS "banners_owner_delete" ON banners;
CREATE POLICY "banners_owner_delete" ON banners
  FOR DELETE TO authenticated
  USING (is_owner());

-- brands
DROP POLICY IF EXISTS "brands_public_select" ON brands;
CREATE POLICY "brands_public_select" ON brands
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "brands_staff_insert" ON brands;
CREATE POLICY "brands_staff_insert" ON brands
  FOR INSERT TO authenticated
  WITH CHECK (is_staff());

DROP POLICY IF EXISTS "brands_staff_update" ON brands;
CREATE POLICY "brands_staff_update" ON brands
  FOR UPDATE TO authenticated
  USING (is_staff()) WITH CHECK (is_staff());

DROP POLICY IF EXISTS "brands_staff_delete" ON brands;
CREATE POLICY "brands_staff_delete" ON brands
  FOR DELETE TO authenticated
  USING (is_staff());

-- categories
DROP POLICY IF EXISTS "categories_public_select" ON categories;
CREATE POLICY "categories_public_select" ON categories
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "categories_staff_insert" ON categories;
CREATE POLICY "categories_staff_insert" ON categories
  FOR INSERT TO authenticated
  WITH CHECK (is_staff());

DROP POLICY IF EXISTS "categories_staff_update" ON categories;
CREATE POLICY "categories_staff_update" ON categories
  FOR UPDATE TO authenticated
  USING (is_staff()) WITH CHECK (is_staff());

DROP POLICY IF EXISTS "categories_staff_delete" ON categories;
CREATE POLICY "categories_staff_delete" ON categories
  FOR DELETE TO authenticated
  USING (is_staff());

-- properties
DROP POLICY IF EXISTS "properties_public_select" ON properties;
CREATE POLICY "properties_public_select" ON properties
  FOR SELECT TO anon, authenticated
  USING (available = true OR is_staff());

DROP POLICY IF EXISTS "properties_staff_insert" ON properties;
CREATE POLICY "properties_staff_insert" ON properties
  FOR INSERT TO authenticated
  WITH CHECK (is_staff());

DROP POLICY IF EXISTS "properties_staff_update" ON properties;
CREATE POLICY "properties_staff_update" ON properties
  FOR UPDATE TO authenticated
  USING (is_staff()) WITH CHECK (is_staff());

DROP POLICY IF EXISTS "properties_owner_delete" ON properties;
CREATE POLICY "properties_owner_delete" ON properties
  FOR DELETE TO authenticated
  USING (is_owner());

-- ============================================================
-- Grants
-- ============================================================
GRANT SELECT ON banners, brands, categories, properties TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON banners, brands, categories TO authenticated;
GRANT INSERT, UPDATE, DELETE ON properties TO authenticated;

-- ============================================================
-- Storage buckets
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('banner-images', 'banner-images', true),
       ('homes-images', 'homes-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "banner_images_public_read" ON storage.objects;
CREATE POLICY "banner_images_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'banner-images');

DROP POLICY IF EXISTS "banner_images_staff_write" ON storage.objects;
CREATE POLICY "banner_images_staff_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'banner-images' AND is_staff());

DROP POLICY IF EXISTS "banner_images_staff_update" ON storage.objects;
CREATE POLICY "banner_images_staff_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'banner-images' AND is_staff())
  WITH CHECK (bucket_id = 'banner-images' AND is_staff());

DROP POLICY IF EXISTS "banner_images_staff_delete" ON storage.objects;
CREATE POLICY "banner_images_staff_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'banner-images' AND is_staff());

DROP POLICY IF EXISTS "homes_images_public_read" ON storage.objects;
CREATE POLICY "homes_images_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'homes-images');

DROP POLICY IF EXISTS "homes_images_staff_upload" ON storage.objects;
CREATE POLICY "homes_images_staff_upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'homes-images' AND is_staff());

DROP POLICY IF EXISTS "homes_images_staff_update" ON storage.objects;
CREATE POLICY "homes_images_staff_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'homes-images' AND is_staff())
  WITH CHECK (bucket_id = 'homes-images' AND is_staff());

DROP POLICY IF EXISTS "homes_images_staff_delete" ON storage.objects;
CREATE POLICY "homes_images_staff_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'homes-images' AND is_staff());

-- ============================================================
-- Seed: brands
-- ============================================================
INSERT INTO brands (name) VALUES
  ('Apple'), ('Samsung'), ('Google'), ('Vivo'),
  ('Tecno'), ('Realme'), ('Anker'), ('JBL')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- Seed: categories
-- ============================================================
INSERT INTO categories (slug, label) VALUES
  ('phones', 'Phones'),
  ('laptops', 'Laptops'),
  ('chargers', 'Chargers & Power'),
  ('audio', 'Audio'),
  ('accessories', 'Accessories')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- Seed: banners (4, linked to existing products)
-- ============================================================
INSERT INTO banners (title, subtitle, image_url, cta_product_slug, sort_order) VALUES
  ('iPhone 18', 'Now in stock at Dr Apple.', 'https://images.pexels.com/photos/6373126/pexels-photo-6373126.jpeg?auto=compress&cs=tinysrgb&w=1600', 'iphone-18', 0),
  ('MacBook Neo', 'Just hit the shelves.', 'https://images.pexels.com/photos/10655906/pexels-photo-10655906.jpeg?auto=compress&cs=tinysrgb&w=1600', 'macbook-neo', 1),
  ('Samsung Galaxy S25 Ultra', 'The ultimate Galaxy, ready for you.', 'https://images.pexels.com/photos/26761342/pexels-photo-26761342.jpeg?auto=compress&cs=tinysrgb&w=1600', 'samsung-galaxy-s25-ultra', 2),
  ('AirPods 4', 'Now with active noise cancellation.', 'https://images.pexels.com/photos/16703782/pexels-photo-16703782.jpeg?auto=compress&cs=tinysrgb&w=1600', 'airpods-4', 3);

-- ============================================================
-- Seed: sample property listings
-- ============================================================
INSERT INTO properties (slug, title, location, price, property_type, description, images, available) VALUES
  ('modern-duplex-gwarinpa', 'Modern 4-Bedroom Duplex', 'Gwarinpa, Abuja', 185000000, 'Duplex',
   'Spacious modern duplex with fitted kitchen, guest chalet, and ample parking in a secure estate.',
   ARRAY['https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1200','https://images.pexels.com/photos/1643384/pexels-photo-1643384.jpeg?auto=compress&cs=tinysrgb&w=1200'], true),
  ('luxury-penthouse-ikoyi', 'Luxury 3-Bedroom Penthouse', 'Ikoyi, Lagos', 350000000, 'Penthouse',
   'Skyline penthouse with private elevator access, panoramic views, and premium finishes throughout.',
   ARRAY['https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200','https://images.pexels.com/photos/1571468/pexels-photo-1571468.jpeg?auto=compress&cs=tinysrgb&w=1200'], true),
  ('cozy-mini-flat-yaba', 'Cozy Mini Flat', 'Yaba, Lagos', 1200000, 'Mini Flat',
   'Well-maintained mini flat with prepaid meter, water supply, and 24/7 security. Perfect for young professionals.',
   ARRAY['https://images.pexels.com/photos/2724749/pexels-photo-2724749.jpeg?auto=compress&cs=tinysrgb&w=1200'], true),
  ('family-bungalow-gwarinpa', 'Family 3-Bedroom Bungalow', 'Gwarinpa, Abuja', 95000000, 'Bungalow',
   'Detached bungalow on a full plot with compound space for children, borehole, and standby generator.',
   ARRAY['https://images.pexels.com/photos/186077/pexels-photo-186077.jpeg?auto=compress&cs=tinysrgb&w=1200','https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg?auto=compress&cs=tinysrgb&w=1200'], true),
  ('studio-apartment-wuse', 'Serviced Studio Apartment', 'Wuse 2, Abuja', 900000, 'Studio Apartment',
   'Fully serviced studio in the heart of Wuse 2 with gym access, stable power, and restaurant delivery.',
   ARRAY['https://images.pexels.com/photos/1648776/pexels-photo-1648776.jpeg?auto=compress&cs=tinysrgb&w=1200'], true),
  ('grand-mansion-banana-island', 'Grand Mansion', 'Banana Island, Lagos', 1200000000, 'Mansion',
   'Architectural masterpiece with cinema room, swimming pool, smart home system, and staff quarters.',
   ARRAY['https://images.pexels.com/photos/32870/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1200','https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg?auto=compress&cs=tinysrgb&w=1200'], true)
ON CONFLICT (slug) DO NOTHING;
