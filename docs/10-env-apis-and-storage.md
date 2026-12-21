# 10 — Startup `.env` Keys, APIs, Secrets & Storage Architecture

> **Connected Docs:** [README / Master Index](./README.md) · [04 Tech Stack & App Strategy](./04-tech-stack-and-app-strategy.md) · [05 Security & Operations](./05-security-and-operations.md) · [09 Pricing, Commission & Net Earnings](./09-pricing-commission-tax-and-net-earnings.md)

---

## 1. Complete `.env.local` Checklist for Production Launch

When launching `con-nect` for real users and real earnings, here is every API key, URL, ID, and secret you need—strictly separated into **Public (`NEXT_PUBLIC_`)** and **Server-Only Secrets**.

> **Golden Security Rule:** Never put `SECRET`, `SERVICE_ROLE`, `PRIVATE_KEY`, or `TOKEN` inside a `NEXT_PUBLIC_*` variable, and **never commit `.env` / `.env.local` to Git**.

```env
# ==========================================
# 1. APP & SECURITY
# ==========================================
NEXT_PUBLIC_APP_URL="https://con-nect.com"
NEXTAUTH_SECRET="your-64-char-random-secret"          # Server-only: JWT / session signing
CRON_SECRET="your-random-cron-secret"                # Server-only: protects scheduled expiry/cleanup jobs

# ==========================================
# 2. DATABASE & STORAGE (Supabase)
# ==========================================
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."               # Safe for browser (protected by RLS)
SUPABASE_SERVICE_ROLE_KEY="eyJ..."                   # SECRET! Server-only (bypasses RLS)

# ==========================================
# 3. GOOGLE MAPS & LOCATION
# ==========================================
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIza..."            # Restrict by HTTP referrer (https://con-nect.com/*)
GOOGLE_MAPS_SERVER_KEY="AIza..."                     # Server-only: Geocoding/Place verification (restrict by IP)

# ==========================================
# 4. NEPAL SMS OTP GATEWAY (Choose Sparrow OR Aakash)
# ==========================================
SMS_PROVIDER="sparrow"                               # "sparrow" | "aakash"
SPARROW_SMS_TOKEN="your-sparrow-api-token"           # Server-only
SPARROW_SMS_FROM="con-nect"                          # Or shared Sender ID during pilot
# AAKASH_SMS_AUTH_TOKEN="your-aakash-token"          # Alternative if using Aakash SMS

# ==========================================
# 5. NEPAL PAYMENTS (Merchant APIs)
# ==========================================
# eSewa ePay v2
ESEWA_ENV="production"                               # "uat" for testing, "production" for live
ESEWA_MERCHANT_CODE="EPAYTEST"                       # Replace with your live eSewa Merchant Code
ESEWA_SECRET_KEY="8gBm/:&EnhH.1/q"                   # Replace with your live eSewa HMAC Secret Key

# Khalti ePayment v2
KHALTI_ENV="production"                              # "sandbox" | "production"
KHALTI_SECRET_KEY="live_secret_key_..."              # Server-only: used to initiate & verify pidx

# Fonepay (Optional at launch — add once Dynamic QR merchant is approved)
# FONEPAY_MERCHANT_CODE=""
# FONEPAY_SECRET_KEY=""

# ==========================================
# 6. BOT PROTECTION, RATE LIMIT & ERROR TRACKING
# ==========================================
NEXT_PUBLIC_TURNSTILE_SITE_KEY="0x4..."              # Cloudflare Turnstile (Free CAPTCHA)
TURNSTILE_SECRET_KEY="0x4..."                        # Server-only verification
UPSTASH_REDIS_REST_URL="https://...upstash.io"       # Rate-limiting OTP & booking spam (Free tier)
UPSTASH_REDIS_REST_TOKEN="AX..."                     # Server-only
NEXT_PUBLIC_SENTRY_DSN="https://...@sentry.io/..."   # Error & crash tracking (Free tier)

# ==========================================
# 7. CLOUDFLARE R2 STORAGE (S3-Compatible, Zero Egress)
# ==========================================
R2_ACCOUNT_ID="your-cloudflare-account-id"
R2_ACCESS_KEY_ID="your-r2-access-key-id"             # Server-only
R2_SECRET_ACCESS_KEY="your-r2-secret-access-key"     # Server-only
R2_PUBLIC_BUCKET="connect-public-media"
R2_PRIVATE_BUCKET="connect-kyc-private"
NEXT_PUBLIC_CDN_URL="https://cdn.con-nect.com"       # Custom domain mapped to R2 public bucket

# ==========================================
# 8. PUSH NOTIFICATIONS & EMAIL (Optional for Day 1, Recommended)
# ==========================================
NEXT_PUBLIC_FIREBASE_VAPID_KEY="B..."                # Web/PWA Push Notifications (Free)
FIREBASE_SERVICE_ACCOUNT_JSON='{"type":...}'         # Server-only: sends FCM push to Partner app
RESEND_API_KEY="re_..."                              # Email receipts & admin alerts (Free 3k emails/mo)
```

---

## 2. Which APIs Are Required on Day 1 vs. Later?

| API / Service | Needed on Day 1? | Free Tier Available? | Purpose |
|---|---|---|---|
| **Supabase (DB + Storage)** | ✅ **Yes** | ✅ Yes (Free → \$25/mo) | Stores users, salons, slots, bookings, images & KYC docs |
| **Google Maps Platform** | ✅ **Yes** | ✅ Yes (\$200/mo free credit) | Map pin picker, Places search, salon markers |
| **Sparrow / Aakash SMS** | ✅ **Yes** | ❌ Prepaid (~Rs. 1/SMS) | Mobile OTP login & booking SMS alerts |
| **eSewa & Khalti APIs** | ✅ **Yes** *(or Cash + QR for 2-week pilot)* | ✅ No monthly fee (pay per txn) | Verified online payments |
| **Sentry + Upstash + Turnstile** | ✅ **Yes** | ✅ Yes (Free tiers) | Stops OTP bombing, fake bots, and tracks live crashes |
| **Firebase FCM** | ⚠️ **Recommended** | ✅ Yes (Free) | Instant pop-up push alerts on Partner phones |
| **Fonepay Dynamic QR** | ⏳ **Phase 2** | Business KYC required | Can add after eSewa & Khalti are live |

---

## 3. What Storage Should You Choose?

In `con-nect`, you will store two very different types of files:
1. **Public Images:** Salon cover photos, barber profile avatars, service thumbnails, portfolio haircut photos.
2. **Private Sensitive Documents:** Barber Citizenship / National ID photos, Shop PAN/Registration certificates.

### Storage Comparison for a Startup

| Option | Pros | Cons | Best For |
|---|---|---|---|
| **Supabase Storage** *(Recommended)* | Already built into your Supabase project; zero extra setup; supports **Public buckets** (with CDN) AND **Private buckets** (signed URLs for KYC). | Free tier is `1 GB` storage / `2 GB` egress (Pro gives `100 GB` storage / `250 GB` egress). | **Best for Startup MVP** |
| **Cloudflare R2** | **Zero egress (bandwidth) fees**, very cheap (`$0.015/GB`). | Separate S3 setup + need to build signed URLs yourself. | **Best if you scale to 50,000+ photos/videos** |
| **Cloudinary** | Automatic image resizing & filters. | Free bandwidth runs out fast; gets expensive quickly. | Not needed if you compress on upload |

### ⭐ Chosen Storage Setup: Cloudflare R2 + Cloudflare CDN
1. **Two R2 Buckets:**
   - `connect-public-media` *(Mapped to `https://cdn.con-nect.com`)*: Salon photos, barber avatars, service thumbnails. **Zero egress fees** even at 10,000+ concurrent users!
   - `connect-kyc-private` *(No public URL)*: Citizenship & PAN documents. Super Admin views them via short-lived **60-second S3 Presigned URLs** generated on the server.
2. **Flipkart / Amazon-Speed Image Pipeline:**
   - **Pre-generate 2 WebP sizes on upload** (using `sharp` on server or client canvas): `thumb.webp` (`400px` wide, ~20–35 KB for salon cards) + `full.webp` (`1200px` wide, ~120 KB for gallery zoom).
   - **Immutable CDN Caching:** Upload with unique content-hashed filenames and set `Cache-Control: public, max-age=31536000, immutable`. Cloudflare Edge caches images close to Nepal so repeat views load in **< 20ms** with **0 server/DB calls**.
   - **Lazy Loading + Blur Placeholder:** Load above-the-fold hero images immediately (`priority`), and lazy-load salon/gallery cards below the fold.
3. **Never Store Base64 in HTML/DB:**
   - Unlike the current [index.html](../index.html) prototype (which has 1 MB of inline base64 images), store only the **CDN URL/key** in PostgreSQL.

---

## 4. Handling 1,000 to 10,000+ Simultaneous Users Without Crashing

At **1,000–10,000 simultaneous users**, images are **never** what crashes a website—**uncached database queries and exhausted DB connections** are what crash websites. Here is how to engineer Amazon/Flipkart-grade speed and stability:

| Layer | What Happens at 1,000–10,000 Concurrent Users | How We Prevent Crashes & Keep < 50ms Speed |
|---|---|---|
| **1. Images & Static Assets** | 10,000 users × 10 images = 100,000 image requests (~3–5 GB burst). | **Cloudflare CDN + R2** absorbs 100% of image traffic at the Edge (`$0` egress, **0** origin server hits). |
| **2. Catalog & Area Reads** | 95% of users are just browsing services, areas, and nearby salons. | **Never hit PostgreSQL per page load!** Cache Services, Areas, and Salon Cards in **Upstash Redis** (60s TTL) + **Next.js ISR (`stale-while-revalidate`)**. Response time: **10–40ms**. |
| **3. Instant Search & Filtering** | Users typing `"fade"` or filtering `"Jawalakhel"` rapidly. | **Debounce search (300ms)** + filter pre-cached city/zone JSON in memory or use **PostgreSQL GIN Trigram + PostGIS GIST indexes**. |
| **4. Database Connections** | Direct Postgres crashes at ~100–200 simultaneous connections. | Use **Supabase Transaction Pooler (PgBouncer on port `6543`)** so 10,000 serverless requests share a small, safe pool of ~20–50 DB connections. |
| **5. Real-Time WebSockets** | Opening 10,000 WebSockets for browsing customers wastes quota & crashes sockets. | **Only Online Barbers/Salons** (e.g., 50–500 partners) hold an open Realtime WebSocket for incoming booking pop-ups. Customers poll/fetch status only on their active booking page. |
| **6. Booking Slot Writes** | Only ~1–5% of concurrent users click "Confirm Booking" at the same second (~50–200 writes/sec). | Atomic PostgreSQL transaction + unique constraint on `(partner_id, slot_start_time)` guarantees zero double-bookings even under heavy spikes. |
| **7. Abuse / Bot Spikes** | Bots or scrapers hitting `/api/otp` or `/api/bookings`. | **Cloudflare WAF + Turnstile + Upstash Rate Limiter** blocks bad traffic *before* it ever touches your database. |
