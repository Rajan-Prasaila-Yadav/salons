-- con-nect Initial Database Schema
-- Business Location: Lalitpur, Nepal | Currency: NPR | Timezone: Asia/Kathmandu

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Super Admin Users (mapped to Supabase Auth users)
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'super_admin' CHECK (role = 'super_admin'),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Salons
CREATE TABLE IF NOT EXISTS salons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '/images/salon-clippers.jpg',
  opening_hours TEXT,
  working_hours_verified BOOLEAN NOT NULL DEFAULT FALSE,
  source_url TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  demo_note TEXT DEFAULT 'Reference demonstration listing — not a confirmed partner.',
  supports_salon_visit BOOLEAN NOT NULL DEFAULT TRUE,
  supports_home_service BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Global Service Catalogue
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Hair & Grooming',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '/images/service-haircut.jpg',
  default_duration_minutes INTEGER NOT NULL DEFAULT 30 CHECK (default_duration_minutes > 0 AND default_duration_minutes <= 300),
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Salon-Specific Services & Pricing
CREATE TABLE IF NOT EXISTS salon_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  price_npr INTEGER NOT NULL CHECK (price_npr >= 0),
  duration_minutes INTEGER NOT NULL DEFAULT 30 CHECK (duration_minutes > 0 AND duration_minutes <= 300),
  is_price_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_duration_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (salon_id, service_id)
);

-- 5. Customers (collected via booking form — no customer login)
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  mobile_number TEXT NOT NULL UNIQUE CHECK (mobile_number ~ '^(97|98)[0-9]{8}$'),
  email TEXT NOT NULL,
  district TEXT NOT NULL,
  municipality TEXT NOT NULL,
  ward_number TEXT NOT NULL,
  area_tole TEXT NOT NULL,
  complete_address TEXT NOT NULL,
  alternative_phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE RESTRICT,
  service_mode TEXT NOT NULL CHECK (service_mode IN ('salon_visit', 'home_service')),
  preferred_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  customer_count INTEGER NOT NULL CHECK (customer_count >= 1 AND customer_count <= 5),
  district TEXT NOT NULL,
  municipality TEXT NOT NULL,
  ward_number TEXT NOT NULL,
  area_tole TEXT NOT NULL,
  complete_address TEXT NOT NULL,
  nearby_landmark TEXT,
  alternative_phone TEXT,
  special_instructions TEXT,
  service_subtotal_npr INTEGER NOT NULL CHECK (service_subtotal_npr >= 0),
  travel_fee_npr INTEGER NOT NULL DEFAULT 0 CHECK (travel_fee_npr >= 0),
  total_price_npr INTEGER NOT NULL CHECK (total_price_npr >= 0),
  payment_method TEXT NOT NULL DEFAULT 'cash_after_service' CHECK (payment_method = 'cash_after_service'),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'completed', 'cancelled', 'no_show')),
  admin_notes TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  agreed_terms BOOLEAN NOT NULL DEFAULT TRUE,
  agreed_privacy BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Booking Items (snapshot of selected services and prices)
CREATE TABLE IF NOT EXISTS booking_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  salon_service_id UUID REFERENCES salon_services(id) ON DELETE SET NULL,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  unit_price_npr INTEGER NOT NULL CHECK (unit_price_npr >= 0),
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Global Application Settings (singleton row id=1)
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  site_name TEXT NOT NULL DEFAULT 'con-nect',
  tagline TEXT NOT NULL DEFAULT 'Services, Connected.',
  logo_url TEXT,
  contact_email TEXT NOT NULL DEFAULT 'hello@con-nect.example',
  contact_phone TEXT NOT NULL DEFAULT '+977 9800000000',
  contact_address TEXT NOT NULL DEFAULT 'Lalitpur, Bagmati Province, Nepal',
  home_service_travel_fee_npr INTEGER NOT NULL DEFAULT 150 CHECK (home_service_travel_fee_npr >= 0),
  allowed_areas JSONB NOT NULL DEFAULT '["Jawalakhel","Pulchowk","Jhamsikhel","Patan","Sanepa","Kupondole","Lagankhel","Satdobato","Imadol"]'::jsonb,
  booking_interval_minutes INTEGER NOT NULL DEFAULT 30 CHECK (booking_interval_minutes IN (15, 30, 60)),
  max_advance_days INTEGER NOT NULL DEFAULT 14 CHECK (max_advance_days >= 1 AND max_advance_days <= 60),
  working_hours_start TEXT NOT NULL DEFAULT '09:00',
  working_hours_end TEXT NOT NULL DEFAULT '19:00',
  hero_heading TEXT NOT NULL DEFAULT 'Your next great haircut starts here.',
  hero_subheading TEXT NOT NULL DEFAULT 'Discover salons in Lalitpur and request your appointment at the salon or in the comfort of your home.',
  terms_content TEXT NOT NULL DEFAULT '',
  privacy_content TEXT NOT NULL DEFAULT '',
  demo_mode BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Contact Inquiries
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Administrative Activity History
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_salons_area ON salons(area);
CREATE INDEX IF NOT EXISTS idx_salons_active ON salons(is_active);
CREATE INDEX IF NOT EXISTS idx_salon_services_salon ON salon_services(salon_id);
CREATE INDEX IF NOT EXISTS idx_salon_services_service ON salon_services(service_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(preferred_date);
CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_salon ON bookings(salon_id);
CREATE INDEX IF NOT EXISTS idx_booking_items_booking ON booking_items(booking_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);

-- Enable Row Level Security (protect all private tables from anonymous REST access)
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE salon_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Public read-only policies for catalogue & settings
DROP POLICY IF EXISTS "Public read active salons" ON salons;
CREATE POLICY "Public read active salons" ON salons
  FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "Public read active services" ON services;
CREATE POLICY "Public read active services" ON services
  FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "Public read active salon services" ON salon_services;
CREATE POLICY "Public read active salon services" ON salon_services
  FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "Public read settings" ON settings;
CREATE POLICY "Public read settings" ON settings
  FOR SELECT USING (TRUE);
