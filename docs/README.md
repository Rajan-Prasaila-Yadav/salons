# `con-nect` — Complete Product, Business & Technical Blueprint

> **Tagline:** *Services, Connected.*  
> **Target Launch:** Lalitpur, Nepal (Expanding to Kathmandu Valley & Major Cities)  
> **Languages:** Nepali (`नेपाली`) & English (`EN`)

---

## 🌟 Vision, Mission & Core Idea

- **Core Idea:** `con-nect` is an on-demand grooming & salon booking platform that connects customers with verified local barbers and salons for either **Home Service (`घरमै सेवा`)** or **Zero-Wait Salon Visits (`सैलुन भिजिट`)**, powered by real-time time-slot scheduling, Google Maps location matching, and Nepali digital payments (`eSewa`, `Khalti`, `Fonepay`, `Cash`).
- **Vision:** To become Nepal's most trusted hyper-local personal grooming network where every neighborhood barber is digitally discoverable and every customer enjoys hygienic, wait-free grooming.
- **Mission:** Empower local barbers and salon owners with simple digital booking, slot management, and transparent digital payments, while giving customers verified quality, clear pricing, and location convenience in both **Nepali** and **English**.

---

## 📚 Documentation Map (`docs/`)

Every document in this folder connects to the shared vision and covers one complete pillar of the platform:

| Document | What It Covers |
|---|---|
| **[01 Business Analysis](./01-business-analysis.md)** | Audit of [index.html](../index.html), Nepal market pain points, revenue & commission model, unit economics, SWOT, and Lalitpur launch GTM. |
| **[02 User Roles & Flows](./02-user-roles-and-flows.md)** | Super Admin, Normal Customer, Salon Owner, Freelance Barber, and Salon Staff roles + RBAC matrix + end-to-end Home Service, Salon Visit & KYC flows. |
| **[03 Features & Scope](./03-features-and-scope.md)** | MVP Must-Haves vs. Phase 2 vs. **Features to Remove/Defer**, 100% Dynamic Admin CMS, Time Slot Engine, Google Maps integration, and full EN/NE localization. |
| **[04 Tech Stack & App Strategy](./04-tech-stack-and-app-strategy.md)** | 1 Codebase vs. Separate Web/App comparison, recommended stack (Next.js + Supabase/PostGIS + Capacitor), Nepal hosting & `.com.np`/`.com` domain, and **Docker: Needed or Not?**. |
| **[05 Security & Operations](./05-security-and-operations.md)** | Server-side RBAC, IDOR prevention, eSewa/Khalti payment verification, OTP/booking rate-limiting, fraud prevention, PII privacy, Sentry error tracking, and backups. |
| **[06 Open Questions](./06-open-questions.md)** | 13 critical business, booking-flow, and technical questions to finalize before starting production development. |
| **[07 Ride-Hailing Model (Nepal)](./07-ride-hailing-model-nepal.md)** | How Pathao, inDrive & Yango work in Kathmandu (vehicles, live GPS, waiting/no-show fees, cash wallet commissions) and how `con-nect` adapts them. |
| **[08 Catalog, Onboarding & Booking Engine](./08-catalog-onboarding-and-booking-engine.md)** | Master Catalog vs. Partner customization, Customer vs. Partner onboarding, Google Map discovery, real-time pop-ups, cancellation tracking & risks. |
| **[09 Pricing, Commission, Tax/VAT & Net Earnings](./09-pricing-commission-tax-and-net-earnings.md)** | Fixed vs. % platform fees, commissions, Nepal 13% VAT rules, role-based receipt views, net earnings math & cash/digital settlement. |
| **[10 Startup .env, APIs & Storage](./10-env-apis-and-storage.md)** | Exact `.env` keys, secrets, URLs, Nepal payment/SMS/Maps APIs, and Supabase Storage (public media vs. private KYC) setup. |

---

## 🔍 Quick Summary of Prototype Audit (`index.html`)

The existing [index.html](../index.html) prototype (1,021 lines) successfully establishes the **brand identity** (`#14213D` Navy & `#F77F00` Orange), **dual-mode booking** (Home Service +Rs. 150 vs. Salon Visit Rs. 0), and **Partner Dashboard concept**. However, to go live as a real business, it must evolve from static hardcoded JS arrays into a **database-backed, dynamic, secure, Google Maps-enabled, fully bilingual platform** as detailed across `01`–`06`.
