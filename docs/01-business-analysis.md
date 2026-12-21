# 01 — Complete Business Analysis (`con-nect`)

> **Connected Docs:** [README / Master Index](./README.md) · [02 User Roles & Flows](./02-user-roles-and-flows.md) · [03 Features & Scope](./03-features-and-scope.md) · [04 Tech Stack & App Strategy](./04-tech-stack-and-app-strategy.md) · [05 Security & Operations](./05-security-and-operations.md) · [06 Open Questions](./06-open-questions.md)

---

## 1. Core Idea, Vision & Mission

- **Core Idea:** `con-nect` (*Services, Connected.*) is an on-demand grooming & salon booking marketplace for Nepal—starting in Lalitpur (Jawalakhel, Pulchowk, Jhamsikhel, Patan, Sanepa, Lagankhel)—that connects customers with verified local barbers and salons for **Home Service** (barber visits customer) or **Zero-Wait Salon Visits** (customer books a time slot at the salon).
- **Vision:** To become Nepal's most trusted hyper-local personal grooming and service-booking network, where every neighborhood barber is digitally discoverable and every customer gets reliable, hygienic grooming without waiting in line.
- **Mission:** Empower local barbers and salon owners with simple digital booking, slot management, and transparent digital payments (`eSewa`, `Khalti`, `Fonepay`, `Cash`), while giving customers verified quality, transparent pricing, and real-time location convenience in both **Nepali (नेपाली)** and **English**.

---

## 2. Audit of Current Prototype (`index.html`)

Based on inspection of [index.html](../index.html) (1,021 lines):

### What Already Works Well (Strengths)
1. **Clear Dual-Mode Value Proposition:** Instant toggle between **Home Service** (`घरमै सेवा`, +Rs. 150 fee, ~30 min ETA) and **Salon Visit** (`सैलुन भिजिट`, Rs. 0 fee, Zero Wait).
2. **Local Market Fit:** Targets Lalitpur neighborhoods, uses NPR (`रू`), and includes Nepal's top payment methods (`eSewa`, `Khalti`, `Fonepay`, `Cash`).
3. **Clean Brand Identity:** Navy (`#14213D`) + Orange (`#F77F00`) palette, linked-chain infinity logo, and bilingual (`EN / ने`) toggle.
4. **Partner Portal Concept:** Includes a basic Partner Dashboard view with Online/Offline toggle, KPIs, Incoming Requests (Accept/Decline), and Active Jobs.

### Critical Gaps (Why It Cannot Launch As-Is)
1. **Static Hardcoded Data:** Services, salons, areas, prices, and bookings are hardcoded in JavaScript arrays—nothing is saved to a database.
2. **No Real Time-Slot Engine:** Only 4 static dropdown strings (`तुरुन्तै`, `आज बेलुका ६:०० बजे`, etc.) with no conflict/double-booking prevention or barber availability calendar.
3. **No Real Location / Google Maps:** Areas are a static `<select>` list; there is no map pin, GPS coordinates, distance calculation, service-radius check, or directions to salon.
4. **Incomplete Bilingual Mode:** Clicking `EN / ने` only translates ~30% of the page; Partner Dashboard, Booking Modal, Partner Modal, service descriptions, and footer remain Nepali-only.
5. **No Super Admin or Auth:** Anyone can click "Partner Dashboard" without logging in, and there is no Super Admin panel to manage salons, areas, commissions, or disputes.
6. **Static Payment QR:** Shows a single personal eSewa QR (`9825713535`) with no payment verification, transaction ID tracking, or automatic payout split.
7. **Heavy Single File (1.12 MB):** Inline base64 images bloat `index.html`, hurting mobile load speed on 3G/4G networks in Nepal.

---

## 3. Market & Problem Analysis (Nepal / Kathmandu Valley)

### Customer Pain Points
- **Unpredictable Wait Times:** Walk-in salons in Lalitpur/Kathmandu often have 30–90 minute waits on weekends and evenings.
- **No Price Transparency:** Prices vary arbitrarily by shop or barber.
- **Busy Schedules & Traffic:** Finding parking or traveling in Kathmandu Valley traffic for a 25-minute haircut is frustrating; elderly, kids, and WFH professionals prefer home visits.
- **Hygiene Uncertainty:** Customers want assurance of sanitized tools, especially for home visits.

### Salon & Barber Pain Points
- **Dead Hours (Off-Peak Empty Chairs):** Salons are packed on Fri–Sun and mornings/evenings, but empty 11 AM–4 PM on weekdays.
- **No Digital Presence:** Most local barbers rely on walk-ins or phone calls/WhatsApp, losing younger digital-first customers.
- **No-Shows & Manual Scheduling:** Phone bookings are forgotten or double-booked.

---

## 4. Business & Revenue Model

| Revenue Stream | How It Works | Suggested Starting Rate (Nepal MVP) |
|---|---|---|
| **1. Booking Commission** | Platform takes a % of each completed service | **10% – 15%** on Salon Visits; **15% – 20%** on Home Service |
| **2. Home Visit Convenience Fee** | Paid by customer (currently `Rs. 150` in prototype) | **Rs. 100 – Rs. 150** (split: e.g., Rs. 100 to barber travel, Rs. 50 platform fee, or dynamic by distance) |
| **3. Featured / Boosted Listing** | Salons pay to appear at the top of "Nearby Salons" | **Rs. 500 – Rs. 1,500 / month** (Phase 2) |
| **4. Partner SaaS / Subscription** | Optional monthly fee for multi-chair salon POS & staff management | **Free for MVP** (to onboard fast), Rs. 499/mo in Phase 2 |

### Sample Unit Economics (Per Order)
- **Example Home Haircut + Beard Combo:** Service `Rs. 450` + Home Fee `Rs. 150` = **`Rs. 600` Customer Pays**.
- **Platform Commission (15% of Rs. 450):** `Rs. 67.50` + Platform share of Home Fee (`Rs. 30`) = **`Rs. 97.50` Gross Revenue**.
- **Barber Payout:** `Rs. 382.50` (service) + `Rs. 120` (travel) = **`Rs. 502.50`**.
- *Note on Cash Orders:* For Cash-on-Service orders, the barber collects `Rs. 600` directly and owes `con-nect` `Rs. 97.50` via a **Partner Wallet / Ledger** (settled weekly or deducted from digital eSewa/Khalti payouts).

---

## 5. SWOT Analysis

- **Strengths:** Hyper-local focus (Lalitpur first), bilingual Nepali/English UX, dual mode (Home + Salon), local wallet support (`eSewa`, `Khalti`, `Fonepay`).
- **Weaknesses:** Two-sided marketplace cold-start problem; cash-collection reconciliation risk; quality control of independent barbers.
- **Opportunities:** Expand from Lalitpur → Kathmandu → Bhaktapur → Pokhara; add women's beauty/parlor, bridal, and spa services; corporate/hostel grooming packages.
- **Threats:** Direct re-booking (customer takes barber's phone number after 1st visit to bypass platform); low switching cost if competitors copy.
  - *Mitigation:* Loyalty points/discounts on platform, verified hygiene guarantee, instant rebooking in 2 taps, and digital payment cashback.

---

## 6. Go-To-Market (GTM) Strategy (Lalitpur Launch)

1. **Hyper-Local Density First:** Do not launch all of Nepal at once. Dominate **3–5 clusters** in Lalitpur first (Jawalakhel, Pulchowk, Jhamsikhel, Sanepa, Lagankhel) with **15–25 verified salons/barbers**.
2. **Supply Before Demand:** Onboard barbers in person, take real photos of their shop/kit, verify Citizenship/ID, and set up their service menu & Google Map pin.
3. **Launch Offer:** "First Home Haircut — Free Home Visit Fee" or "Rs. 100 Off via eSewa" for first 200 bookings.
