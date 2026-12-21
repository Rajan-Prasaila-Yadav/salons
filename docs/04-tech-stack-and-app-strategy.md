# 04 — Web vs. App Strategy, Tech Stack, Hosting, Domain & Docker

> **Connected Docs:** [README / Master Index](./README.md) · [01 Business Analysis](./01-business-analysis.md) · [02 User Roles & Flows](./02-user-roles-and-flows.md) · [03 Features & Scope](./03-features-and-scope.md) · [05 Security & Operations](./05-security-and-operations.md) · [06 Open Questions](./06-open-questions.md)

---

## 1. Web & Mobile App: One Codebase or Separate?

For a two-sided local marketplace (`con-nect`), **customers** often discover you via Google/Facebook/WhatsApp links on the **Web**, while **barbers/salons** need **instant mobile notifications** (ringtone/push when a new order arrives) so they don't miss bookings.

### Comparison of Approaches

| Approach | How It Works | Pros | Cons | Verdict |
|---|---|---|---|---|
| **Option A: 1 Codebase (Web + PWA + Capacitor)** | Build with **Next.js (React + Tailwind)** → deploy as Website + PWA, and wrap with **Capacitor** for Play Store / App Store APK/IPA. | Fastest to build (1 codebase, 1 team), instant updates, very cheap. | Push notifications & background ringtones for barbers need extra Capacitor plugin setup; slightly less "native" feel than React Native. | **Best for Ultra-Fast Solo MVP** |
| **Option B: Shared Monorepo (Next.js Web + Expo React Native App)** | 1 Git repo (`Turborepo`): `apps/web` (Next.js for Customer SEO, Admin Panel) + `apps/mobile` (Expo React Native for Customer & Partner App) + `packages/shared` (types, validation, API client, i18n). | True native mobile UX, reliable push notifications/GPS for barbers, strong SEO on web, shared business logic. | Slightly more UI work (Web UI + Native UI). | **Best Long-Term Architecture** |
| **Option C: Completely Separate Web & Native Apps (Swift/Kotlin)** | 3 separate codebases (Web, iOS, Android). | Maximum native control. | 3x cost, 3x bugs, 3x slower. | **Avoid** (Overkill) |

### ⭐ Recommended Strategy for `con-nect`
Start with **Option A (Next.js + Tailwind + PWA + Capacitor)** to launch in **3–5 weeks** with 1 codebase:
- **Customer:** Uses the mobile-first Web / PWA (opens instantly from Instagram/WhatsApp/Google without downloading an app) OR installs from Play Store via Capacitor.
- **Partner (Barber/Salon):** Uses the same codebase wrapped in **Capacitor Android APK** (distributed via Play Store or direct APK during Lalitpur pilot) for reliable Push Notifications & GPS.
- **Super Admin:** Uses `/admin` route on Desktop Web.
- *Upgrade Path:* Because the backend API & database are cleanly separated, you can later add an **Expo (React Native)** mobile app without rewriting your backend.

---

## 2. Recommended Fast & Easy Tech Stack

Designed for **maximum speed of development, low cost, and high reliability**:

| Layer | Recommended Choice | Why It Fits `con-nect` |
|---|---|---|
| **Frontend + Backend API** | **Next.js (App Router, TypeScript)** + **Tailwind CSS** | Directly evolves your existing Tailwind UI in `index.html`; built-in API routes / Server Actions; great SEO for "haircut in Lalitpur". |
| **UI Components** | **shadcn/ui** + **Lucide Icons** | Matches your current Lucide icons & clean modern aesthetic; accessible modals, calendars, and tables out of the box. |
| **Bilingual (EN / NE)** | **next-intl** | Clean URL/cookie-based switching (`EN / ने`), TypeScript-safe translation keys, and dynamic DB fallback. |
| **Database + Auth + Storage** | **Supabase (PostgreSQL + PostGIS)** | Gives you: (1) Postgres + **PostGIS** for accurate Google Maps radius/distance queries, (2) **Phone OTP Auth**, (3) **Realtime** subscriptions for Partner live order alerts, (4) **Storage** for salon photos & KYC docs. |
| **ORM / DB Access** | **Prisma** or **Drizzle ORM** | Type-safe queries, easy schema migrations, and atomic transactions for time-slot locking. |
| **Maps & Location** | **Google Maps Platform** (Maps JS + Places Autocomplete + Geocoding) | Best street/tole accuracy in Lalitpur & Kathmandu. |
| **Payments (Nepal)** | **eSewa ePay v2**, **Khalti ePayment v2**, **Fonepay** (via merchant API or aggregator) + **Cash** | Official server-to-server verification (replaces the static QR). |
| **SMS / WhatsApp Alerts** | **Sparrow SMS** or **Aakash SMS** (Nepal) + **WhatsApp Business Cloud API** | Reliable OTP & booking alerts for Nepali numbers (`98...`). |
| **Push Notifications** | **Firebase Cloud Messaging (FCM)** | Free, reliable instant alerts for Partner Android/PWA orders. |

---

## 3. Best Hosting & Domain Setup

### Domain Strategy
1. **Primary Brand Domain:** `con-nect.com` or `connectnepal.com` / `con-nect.app` (check availability; short, memorable, works for future expansion).
2. **Official Nepal Domain (Free!):** Register **`connect.com.np`** or **`con-nect.com.np`** via Mercantile (`register.com.np`) — **free** with Nepal company/personal citizenship registration, builds huge local trust.
3. **DNS & CDN:** Point domain through **Cloudflare (Free Plan)** for free SSL, DDoS protection, caching, and fast edge routing in South Asia.

### Hosting Strategy (Low Cost, Zero DevOps)
- **Web App & API:** **Vercel** (Free Hobby for dev → **Pro \$20/mo** for production) OR **Railway / Render** (\$5–\$15/mo).
  - *Location Tip:* Set Serverless/Compute region to **Mumbai (`bom1`)** or **Singapore (`sin1`)** for the lowest latency (~35–60ms) to Nepal!
- **Database & Auth & Storage:** **Supabase** (Free tier for dev/pilot → **Pro \$25/mo** for production with daily backups & higher connections).
- **Total Monthly Infra Cost for MVP:** **~\$0 during development**, **~\$25–\$45/month** at production launch (plus SMS/Google Maps pay-as-you-go).

---

## 4. Is Docker Needed or Not?

### Short Answer: **NO — Do NOT use Docker for MVP.**

| Scenario | Need Docker? | Reason |
|---|---|---|
| **MVP / Solo or Small Team on Vercel + Supabase** | ❌ **No** | Vercel & Supabase handle builds, scaling, SSL, and Postgres automatically. Adding Docker only slows you down with container config, networking, and server maintenance. |
| **Self-Hosting on a VPS (DigitalOcean / AWS EC2 / Linode)** | ✅ **Yes** | If you later rent a raw Ubuntu VPS to save money or host custom background workers, `Dockerfile` + `docker-compose.yml` makes deployment repeatable and safe. |
| **Multi-Developer Team with Custom Microservices** | ✅ **Yes** | Ensures every developer has the exact same local Postgres/PostGIS/Redis environment. |

**Practical Recommendation:** Skip Docker in Phase 1. Keep your Next.js app stateless and clean so that if you ever want to move off Vercel to a VPS in Phase 2, adding a `Dockerfile` takes just 15 minutes.
