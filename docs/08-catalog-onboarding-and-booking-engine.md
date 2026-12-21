# 08 — Master Catalog vs. Partner Customization, Onboarding & Real-Time Booking Engine

> **Connected Docs:** [README / Master Index](./README.md) · [01 Business Analysis](./01-business-analysis.md) · [02 User Roles & Flows](./02-user-roles-and-flows.md) · [03 Features & Scope](./03-features-and-scope.md) · [04 Tech Stack & App Strategy](./04-tech-stack-and-app-strategy.md) · [05 Security & Operations](./05-security-and-operations.md) · [06 Open Questions](./06-open-questions.md) · [07 Ride-Hailing Model](./07-ride-hailing-model-nepal.md)

---

## 1. Master Catalog vs. Partner Customization: Which Way Is Best?

Since not every shop or freelance home barber offers the same services or amenities (e.g., one shop has AC + Hair Spa, while a home barber only does Haircut + Beard), you have two ways to handle services, features, and pricing—and a **Hybrid Model** that is clearly the best.

### Option A: Pure Top-Down (Super Admin Controls Everything)
- Super Admin creates all services, features, fixed prices, platform fees, waiting charges, home-visit fees, and commission (% or fixed).
- Barbers only toggle **ON/OFF** which services/features they offer.
- **Pros:** 100% consistent prices, clean EN/NE translations, easy commission math, zero price-gaming.
- **Cons:** Premium salons in Jhamsikhel/Pulchowk may refuse to join if they cannot charge more than a basic street shop.

### Option B: Pure Bottom-Up (Barbers/Salons Create & Price Everything)
- Barbers verify Phone + Email, fill onboarding forms, and freely create their own service names, features, and prices.
- **Pros:** Maximum freedom for salon owners.
- **Cons (High Risk!):**
  1. **Broken Search & Bilingual Mode:** One barber types `"hair cut"`, another `"kpal katne"`, another `"Men Cut"`—filters and EN/NE switching break.
  2. **Commission Evasion:** A barber lists `"Haircut = Rs. 50"` + `"Custom Styling = Rs. 400"` (or offers cash-only custom add-ons) to dodge platform commission.
  3. **Inconsistent Quality:** Customers don't know what a custom service actually includes.

### ⭐ Best Way: Hybrid "Master Catalog + Controlled Partner Overrides"
1. **Super Admin Owns the Structure:**
   - Creates **Master Categories & Services** (with official **EN & NE** names, descriptions, and default durations).
   - Creates **Master Feature Tags** (e.g., `Home Service`, `Salon Visit`, `Sanitized Kit`, `AC Salon`, `Kids Friendly`, `Parking`, `Beard Specialist`).
   - Sets global/zone rules: **Platform Fee**, **Home Visit Fee** (fixed or per-km), **Waiting Time & Charge**, and **Commission** (% or fixed NPR).
2. **Salons / Barbers Customize Within Guardrails:**
   - During registration (after **Phone OTP + Email verification** + KYC docs), the partner checks **ON/OFF** which Master Services & Feature Tags they offer.
   - For pricing, Super Admin sets a **Min–Max Price Range** per service (e.g., *Classic Haircut: Min Rs. 250 – Max Rs. 600*). The salon can set its own price inside that range (e.g., Rs. 350).
   - If a salon has a truly unique service, they can submit a **"Request New Service"** form → Super Admin approves & translates it once into the Master Catalog.

---

## 2. Customer Onboarding & Profile: What to Ask vs. What to Remove

### ⚠️ Critical UX & Privacy Warning
Asking a new customer for **Permanent Address, Temporary Address, Age, Blood Group, and Email** *before* they can even see nearby salons will cause **70–85% of users to abandon the app**, and storing **Blood Group** creates unnecessary sensitive-data liability (a haircut app does not need medical data).

### ✅ Recommended Customer Flow (Progressive Profiling)
1. **Browse First (No Login Required):**
   - Customer opens app/website → shares GPS (or picks area on Google Map) → immediately sees nearby Salons & Home Barbers, exact distance (`0.8 km`), Google Map pin, services, prices, free/paid features, and ratings.
2. **Verify at Checkout (30 Seconds):**
   - When clicking **"Confirm Booking"**, customer verifies **Mobile Number + OTP**.
   - Collect only what is **actually needed** for the booking:
     - **Full Name** (Required)
     - **Service Location / Map Pin + Landmark** (Required for Home Service; optional for Salon Visit)
     - **Email** (Optional — for digital invoice/receipt)
3. **Drop Completely:** **Blood Group**, **Age**, and **Permanent Address** (unless you have a specific legal/membership reason later, keep them out of MVP).

---

## 3. Nearby Discovery & Salon Detail Page

When a customer clicks **Nearby Salons & Barbers**, the system queries PostGIS using `{ customerLat, customerLng }` and displays:
- **Exact Distance & ETA:** e.g., `0.8 km away • ~12 min drive` (or `~30 min arrival` for Home Service).
- **Address & Google Map Pin:** Interactive map + **"Get Directions"** button.
- **Mode Badges:** `Home Service Available (+Rs. 150)` / `Salon Visit (Rs. 0)`.
- **Verified Features & Amenities:** Icons for `Sanitized Kit`, `AC`, `Parking`, `Kids Friendly`, etc.
- **Transparent Charges Breakdown:**
  - Service Price (e.g., `Rs. 300`)
  - Free items / inclusions (e.g., `Free hair wash / neck shave` if included)
  - Home Visit Fee (`Rs. 150` or `Rs. 0` for Salon Visit)
  - Platform Fee (if any) & Waiting Charge policy (e.g., `10 min free, then Rs. 5/min`).

---

## 4. Real-Time Partner Pop-Up, Slot Locking & Cancellation Tracking

### When a Booking Happens (Partner Side)
1. **Instant Pop-Up Alert:**
   - Via **Supabase Realtime (WebSocket) + FCM Push + Sound Alert**, an incoming order modal pops up on the Barber/Salon screen with a countdown timer (e.g., `3:00` mins to respond).
2. **What the Pop-Up Shows:**
   - **Customer Info:** Full Name, Verified Mobile Number + **Direct Call / WhatsApp button**.
   - **Location:** Exact Address, Landmark, Distance (`1.1 km`), and **"Open in Google Maps"** button.
   - **Booking Details:** Mode (`Home` / `Salon`), Requested Date & Time Slot, Services, Payment Mode (`eSewa Paid` / `Cash`), Total Amount, and **Partner Net Earning** (after commission).
   - **Slot Check:** Highlights the barber's current day timeline so they can immediately see free vs. busy slots.
3. **Actions:** **Confirm Booking** OR **Decline (must select reason)**.

### Status Lifecycle & Cancellation Audit
Every booking tracks exact state + who triggered any cancellation:

```
PENDING_ACCEPTANCE ──▶ CONFIRMED ──▶ ON_THE_WAY (Home) ──▶ ARRIVED ──▶ IN_PROGRESS ──▶ COMPLETED
        │                  │                 │                 │
        ▼                  ▼                 ▼                 ▼
  CANCELLED_BY_PARTNER / CANCELLED_BY_CUSTOMER / EXPIRED_NO_RESPONSE / CUSTOMER_NO_SHOW
```

- **Cancellation Tracking Fields (in DB):**
  - `cancelledBy`: `'CUSTOMER' | 'PARTNER' | 'ADMIN' | 'SYSTEM'`
  - `cancelReason`: Dropdown + note (e.g., *"Barber stuck in traffic"*, *"Customer not at location"*, *"Customer rescheduled"*)
  - `cancelledAt`: Timestamp
  - `penaltyApplied`: Whether a no-show/late-cancel fee or rating penalty was applied.
  - **Abuse Rule:** If a Salon/Barber cancels confirmed bookings `> 3 times/month`, auto-lower their search ranking or pause their account for Admin review.

---

## 5. Key Challenges & Risks to Watch Out For

| Risk / Challenge | Why It Happens | How to Prevent It |
|---|---|---|
| **1. Customer Drop-Off at Signup** | Asking too many fields (Age, Blood Group, Permanent Address) before showing value. | Let users browse freely; ask only **Phone OTP + Name + Map Pin** at checkout. |
| **2. Price & Commission Gaming** | Partners creating fake cheap services or asking customers to cancel and pay cash offline. | Use **Master Catalog + Min/Max price guardrails**; track partner cancellation spikes; reward on-platform rebooking. |
| **3. Double-Booking Race Condition** | Two customers book the same 5:00 PM slot at the exact same second. | Use a PostgreSQL unique constraint / atomic transaction on `(partner_id, slot_start_time)` for active bookings. |
| **4. Partner Misses Pop-Up Alert** | Barber's phone screen is locked or browser tab is closed. | Send **FCM Push Notification (Android APK) + SMS / WhatsApp fallback** if not accepted within 60 seconds. |
| **5. Fake Locations / Unverified Salons** | Anyone registering a fake shop pin. | Require **Phone OTP + Email + Citizenship/Shop Photo** and **Super Admin KYC approval** before going live. |
