-- con-nect Demonstration Seed Data
-- Note: Listed salons are public reference listings for demonstration purposes only.
-- They are NOT confirmed partners and no real bookings are sent to them.

-- 1. Global Settings
INSERT INTO settings (
  id, site_name, tagline, contact_email, contact_phone, contact_address,
  home_service_travel_fee_npr, allowed_areas, booking_interval_minutes,
  max_advance_days, working_hours_start, working_hours_end,
  hero_heading, hero_subheading, terms_content, privacy_content, demo_mode
)
VALUES (
  1,
  'con-nect',
  'Services, Connected.',
  'aurahi794@gmail.com',
  '+977 9825713535',
  'Lalitpur, Bagmati Province, Nepal',
  150,
  '["Jawalakhel","Pulchowk","Jhamsikhel","Patan","Sanepa","Kupondole","Lagankhel","Satdobato","Imadol"]'::jsonb,
  30,
  14,
  '09:00',
  '19:00',
  'Your next great haircut starts here.',
  'Discover salons in Lalitpur and request your appointment at the salon or in the comfort of your home.',
  'This platform is a private demonstration of the con-nect booking experience. All booking submissions are requests only and require administrator confirmation. Prices marked as sample data are illustrative estimates. Payment is Cash After Service only. No online payments are processed. Listed salons are reference listings for demonstration and are not confirmed partners.',
  'When you submit a booking request on con-nect, we collect your name, phone number, email address, and service address solely to process and manage your appointment request. Customer information is restricted to authorized Super Admin staff and is never exposed through public URLs. During demonstration mode, please use test contact information.',
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 2. Global Services (10 popular + additional reference services)
INSERT INTO services (slug, name, category, description, image_url, default_duration_minutes, is_popular, is_active, sort_order)
VALUES
  ('mens-haircut', 'Men''s Haircut', 'Haircuts', 'Clean tailored haircut finished to suit your style and hair texture.', '/images/service-haircut.jpg', 30, TRUE, TRUE, 1),
  ('beard-trim', 'Beard Trim', 'Beard & Shave', 'Precision beard shaping, line-up, and length balancing.', '/images/service-beard.jpg', 20, TRUE, TRUE, 2),
  ('haircut-and-beard-combo', 'Haircut and Beard Combo', 'Combos', 'Complete haircut paired with a sharp beard trim and outline.', '/images/service-combo.jpg', 45, TRUE, TRUE, 3),
  ('clean-shave', 'Clean Shave', 'Beard & Shave', 'Classic close shave with warm steam towel preparation.', '/images/service-shave.jpg', 25, TRUE, TRUE, 4),
  ('hair-wash', 'Hair Wash', 'Hair Care', 'Refreshing shampoo wash and conditioning rinse.', '/images/service-wash.jpg', 15, TRUE, TRUE, 5),
  ('head-massage', 'Head Massage', 'Wellness', 'Relaxing scalp and neck massage to relieve daily tension.', '/images/service-head-massage.jpg', 30, TRUE, TRUE, 6),
  ('facial', 'Facial', 'Skin Care', 'Deep cleansing facial care for refreshed, healthy skin.', '/images/service-facial.jpg', 60, TRUE, TRUE, 7),
  ('hair-coloring', 'Hair Coloring', 'Color & Styling', 'Full or subtle hair color treatment tailored to your look.', '/images/service-coloring.jpg', 60, TRUE, TRUE, 8),
  ('womens-haircut', 'Women''s Haircut', 'Haircuts', 'Consultation, layered or blunt cut, and blow-dry finish.', '/images/service-womens.jpg', 45, TRUE, TRUE, 9),
  ('hair-spa', 'Hair Spa', 'Hair Care', 'Nourishing deep-conditioning hair spa treatment.', '/images/service-hair-spa.jpg', 45, TRUE, TRUE, 10),
  ('haircut-without-wash', 'Haircut without wash', 'Haircuts', 'Precision dry or mist haircut without shampoo wash.', '/images/service-haircut.jpg', 30, FALSE, TRUE, 11),
  ('haircut-with-wash', 'Haircut with wash', 'Haircuts', 'Precision haircut including refreshing wash and style finish.', '/images/service-haircut.jpg', 40, FALSE, TRUE, 12),
  ('clean-shave-with-steam', 'Clean shave with steam', 'Beard & Shave', 'Traditional razor shave with soothing warm steam towel.', '/images/service-shave.jpg', 30, FALSE, TRUE, 13),
  ('haircut-and-shave', 'Haircut and shave', 'Combos', 'Full haircut combined with a classic clean shave.', '/images/service-shave.jpg', 55, FALSE, TRUE, 14),
  ('ladies-haircut-blow-dry', 'Ladies Haircut with Blow Dry', 'Haircuts', 'Custom women''s cut completed with a smooth blow dry.', '/images/service-womens.jpg', 50, FALSE, TRUE, 15),
  ('hair-trim', 'Hair Trim', 'Haircuts', 'Neat maintenance trim to keep ends clean and healthy.', '/images/service-womens.jpg', 25, FALSE, TRUE, 16),
  ('classic-face-cleanup', 'Classic Face Cleanup', 'Skin Care', 'Gentle cleansing, exfoliation, and hydration cleanup.', '/images/service-facial.jpg', 40, FALSE, TRUE, 17),
  ('classic-manicure', 'Classic Manicure', 'Nails & Care', 'Nail shaping, cuticle care, and hand hydration.', '/images/service-facial.jpg', 35, FALSE, TRUE, 18),
  ('classic-pedicure', 'Classic Pedicure', 'Nails & Care', 'Foot soak, nail grooming, exfoliation, and moisturizing.', '/images/service-facial.jpg', 45, FALSE, TRUE, 19),
  ('signature-haircut', 'Signature Haircut', 'Haircuts', 'Studio signature cut with detailed finishing and styling.', '/images/service-haircut.jpg', 40, FALSE, TRUE, 20)
ON CONFLICT (slug) DO NOTHING;

-- 3. Reference Demonstration Salons
INSERT INTO salons (
  slug, name, area, address, description, image_url, opening_hours,
  working_hours_verified, source_url, is_demo, demo_note,
  supports_salon_visit, supports_home_service, is_active, is_featured, sort_order
)
VALUES
  (
    'clippers-and-cue',
    'Clippers & Cue',
    'Jhamsikhel',
    'Jhamsikhel, Lalitpur',
    'Contemporary men''s grooming studio in Jhamsikhel offering precision haircuts, steam shaves, head massages, and facial care.',
    '/images/salon-clippers.jpg',
    NULL,
    FALSE,
    'https://www.clippersandcue.com/',
    TRUE,
    'Reference listing using publicly listed service prices. Not a confirmed partner; durations and home service availability are sample data.',
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    1
  ),
  (
    'aura-unisex-salon',
    'AURA Unisex Salon',
    'Imadol',
    'Near Bhadrakali Petrol Pump, Gwarko-Lamatar Road, Imadol, Lalitpur',
    'Full-service unisex salon in Imadol providing haircuts, grooming combos, skin cleanup, and manicure/pedicure services.',
    '/images/salon-aura.jpg',
    '10 AM to 7 PM',
    TRUE,
    'https://www.auraunisexsalon.com/',
    TRUE,
    'Reference listing using publicly listed service prices and opening hours. Not a confirmed partner; durations and home service availability are sample data.',
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    2
  ),
  (
    'kaarigar-studio',
    'KAARIGAR Studio',
    'Jhamsikhel',
    'Jhamsikhel, Lalitpur',
    'Boutique grooming studio in Jhamsikhel focused on crafted signature haircuts and modern men''s styling.',
    '/images/salon-kaarigar.jpg',
    NULL,
    FALSE,
    'https://kaarigar-1wp.pages.dev/services',
    TRUE,
    'Reference listing using publicly listed Signature Haircut price. Not a confirmed partner; durations and opening hours are sample data.',
    TRUE,
    FALSE,
    TRUE,
    TRUE,
    3
  ),
  (
    'cuts-and-coffee',
    'Cuts and Coffee',
    'Kupondole',
    'Kupondole Heights Road, Lalitpur',
    'Relaxed neighborhood barber lounge on Kupondole Heights Road combining grooming care with a welcoming lounge atmosphere.',
    '/images/salon-coffee.jpg',
    NULL,
    FALSE,
    'https://cutsandcoffee.com.np/',
    TRUE,
    'Reference listing. Service prices and durations shown below are clearly marked sample data because verified public prices were not listed.',
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    4
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Salon-Specific Services & Pricing
-- SALON 1: Clippers & Cue (Verified publicly listed prices; durations are sample)
INSERT INTO salon_services (salon_id, service_id, price_npr, duration_minutes, is_price_verified, is_duration_verified, is_sample, notes)
SELECT s.id, sv.id, v.price_npr, v.duration_minutes, TRUE, FALSE, FALSE, 'Publicly listed price (duration is sample)'
FROM salons s
JOIN (VALUES
  ('haircut-without-wash', 800, 30),
  ('haircut-with-wash', 1000, 40),
  ('clean-shave-with-steam', 500, 30),
  ('haircut-and-shave', 1400, 55),
  ('head-massage', 1200, 30),
  ('facial', 4000, 60)
) AS v(slug, price_npr, duration_minutes) ON TRUE
JOIN services sv ON sv.slug = v.slug
WHERE s.slug = 'clippers-and-cue'
ON CONFLICT (salon_id, service_id) DO NOTHING;

-- SALON 2: AURA Unisex Salon (Verified publicly listed prices; durations are sample)
INSERT INTO salon_services (salon_id, service_id, price_npr, duration_minutes, is_price_verified, is_duration_verified, is_sample, notes)
SELECT s.id, sv.id, v.price_npr, v.duration_minutes, TRUE, FALSE, FALSE, 'Publicly listed price (duration is sample)'
FROM salons s
JOIN (VALUES
  ('mens-haircut', 350, 30),
  ('haircut-and-beard-combo', 500, 45),
  ('ladies-haircut-blow-dry', 800, 50),
  ('hair-trim', 500, 25),
  ('classic-face-cleanup', 1500, 40),
  ('classic-manicure', 1200, 35),
  ('classic-pedicure', 1800, 45)
) AS v(slug, price_npr, duration_minutes) ON TRUE
JOIN services sv ON sv.slug = v.slug
WHERE s.slug = 'aura-unisex-salon'
ON CONFLICT (salon_id, service_id) DO NOTHING;

-- SALON 3: KAARIGAR Studio (Verified Signature Haircut price)
INSERT INTO salon_services (salon_id, service_id, price_npr, duration_minutes, is_price_verified, is_duration_verified, is_sample, notes)
SELECT s.id, sv.id, 700, 40, TRUE, FALSE, FALSE, 'Publicly listed price (duration is sample)'
FROM salons s
JOIN services sv ON sv.slug = 'signature-haircut'
WHERE s.slug = 'kaarigar-studio'
ON CONFLICT (salon_id, service_id) DO NOTHING;

-- SALON 4: Cuts and Coffee (Clearly marked SAMPLE services & prices)
INSERT INTO salon_services (salon_id, service_id, price_npr, duration_minutes, is_price_verified, is_duration_verified, is_sample, notes)
SELECT s.id, sv.id, v.price_npr, v.duration_minutes, FALSE, FALSE, TRUE, 'Sample placeholder price — not verified from salon'
FROM salons s
JOIN (VALUES
  ('mens-haircut', 600, 30),
  ('beard-trim', 300, 20),
  ('haircut-and-beard-combo', 850, 45),
  ('hair-wash', 250, 15),
  ('head-massage', 700, 30)
) AS v(slug, price_npr, duration_minutes) ON TRUE
JOIN services sv ON sv.slug = v.slug
WHERE s.slug = 'cuts-and-coffee'
ON CONFLICT (salon_id, service_id) DO NOTHING;
