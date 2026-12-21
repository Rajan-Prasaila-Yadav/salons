# con-nect — Services, Connected.

A modern, mobile-responsive salon and barber appointment booking platform built for **Lalitpur, Nepal**.

- **Currency:** NPR (Nepalese Rupees)
- **Phone Format:** `+977` followed by 10 digits matching `^(97|98)[0-9]{8}$`
- **Timezone:** `Asia/Kathmandu`
- **Payment Method:** Cash After Service
- **User Roles:** Customer (no account/login required) & Super Admin (protected dashboard)

---

## Features

### Customer Website
- **Homepage** — Hero with Lalitpur area selector, **10 Popular Services** with unique photos and live NPR starting prices, Featured Salons, At-Home Grooming callout, How It Works, and FAQ accordion.
- **Explore Salons (`/salons`)** — Search by salon name or service, filter by Lalitpur area & service mode (Salon Visit / Home Service), sort by price, and clear filters.
- **Salon Details (`/salons/[slug]`)** — Cover photo, address, opening hours, service menu with estimated durations, multi-service selection, running subtotal, and sticky mobile booking bar.
- **Booking Form (`/book`)** — Simple 6-section single-page request form with `+977` phone validation, `Asia/Kathmandu` date/time slot rules (today through +14 days), group booking (`1–5 People`), flat home-service travel fee (`NPR 150` charged once per booking), independent server-side price recalculation, duplicate-submission prevention, and animated submitting overlay.
- **Booking Confirmation (`/book/success`)** — Celebration confirmation screen with unique booking reference code (`CN-YYYY-XXXXXX`), copy button, status badge, and session-persisted summary (no customer PII leaked in URLs).
- **Info & Legal Pages** — `/about`, `/contact`, `/privacy`, and `/terms`.

### Super Admin Dashboard (`/admin`)
- Protected by **Supabase Auth** (`@supabase/ssr`) + `admin_users` role check (`super_admin` only). No public registration page and no hardcoded credentials.
- **Overview** — Live booking metrics, recent requests, and upcoming appointments.
- **Bookings** — Search/filter, confirm, reject, reschedule, complete, mark no-show, record cash payment (`Unpaid`/`Paid`), private admin notes, and CSV export.
- **Salons** — Add, edit, activate/deactivate salons and toggle Salon Visit / Home Service / Featured.
- **Services & Pricing** — Add services and configure salon-specific NPR prices and durations.
- **Customers** — Directory of customer records and booking history.
- **Settings** — Branding, contact info, travel fee, allowed service areas, slot interval, advance booking window, hero copy, and Terms/Privacy text.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + Plus Jakarta Sans
- **Forms & Validation:** React Hook Form + Zod
- **Icons:** Lucide React
- **Database:** Supabase PostgreSQL (server-side `pg` pool + Row Level Security enabled)
- **Authentication:** Supabase Auth (`@supabase/ssr`)
- **Storage:** Supabase Storage (`connect-media` bucket)

---

## Project Structure

```text
├── .env.example              # Safe environment variable template
├── .gitignore                # Excludes secrets, node_modules, .next, local data
├── public/images/            # Licensed salon, service, and brand logo assets
├── supabase/
│   ├── migrations/
│   │   └── 0001_initial_schema.sql
│   └── seed.sql
├── scripts/
│   ├── setup-db.mjs          # Applies schema migration & seed to PostgreSQL
│   └── create-admin.mjs      # Creates/links Super Admin in admin_users
└── src/
    ├── app/
    │   ├── (public)/         # Customer website routes
    │   ├── admin/            # Super Admin login & protected dashboard
    │   ├── api/              # Public & protected Admin API routes
    │   └── icon.svg          # App favicon (Linked Chain Infinity mark)
    ├── components/           # Reusable UI, layout, booking, salon, and admin components
    ├── lib/                  # DB layer, auth, validation, constants, utils, types
    └── middleware.ts         # Protects /admin/* routes
```

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` *(and/or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)*
   - `DATABASE_URL` *(server-only direct PostgreSQL connection string)*
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-only — for Storage uploads & admin creation script)*
   - `NEXT_PUBLIC_APP_URL` *(e.g. `http://localhost:3000`)*

3. **Apply database schema & seed data**
   ```bash
   npm run db:setup
   ```

4. **Create a Super Admin account**
   ```bash
   node scripts/create-admin.mjs admin@yourdomain.com "YourStrongPassword123!" "Super Admin"
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```
   - Customer website: `http://localhost:3000`
   - Super Admin login: `http://localhost:3000/admin/login`

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm run build` | Build production bundle (stop `npm run dev` first) |
| `npm run start` | Start production server |
| `npm run db:setup` | Apply Supabase PostgreSQL migration and seed data |

---

## Deployment

1. Push this repository to GitHub (`.env.local` is gitignored — never commit real secrets).
2. Import the repository into **Vercel** (or another Next.js host).
3. Configure all environment variables from `.env.example` in the hosting dashboard.
4. Set `NEXT_PUBLIC_APP_URL` to your deployed domain and deploy.
5. Before going live, ensure your Supabase keys and Super Admin password are strong and freshly rotated if previously shared.

---

## Contact

- **Phone:** `+977 9825713535`
- **WhatsApp:** `https://wa.me/9779825713535`
- **Email:** `aurahi794@gmail.com`
