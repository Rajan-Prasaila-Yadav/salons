# 02 — User Roles, Permissions & End-to-End Flows

> **Connected Docs:** [README / Master Index](./README.md) · [01 Business Analysis](./01-business-analysis.md) · [03 Features & Scope](./03-features-and-scope.md) · [04 Tech Stack & App Strategy](./04-tech-stack-and-app-strategy.md) · [05 Security & Operations](./05-security-and-operations.md) · [06 Open Questions](./06-open-questions.md)

---

## 1. Complete User Types (Role-Based Access Control)

To run `con-nect` as a real, dynamic platform, we need **4 core roles** (with an optional 5th role for larger multi-chair salons in Phase 2):

### Role 1: Super Admin (Platform Owner — You)
- **Who:** Platform founder/operations team.
- **Responsibilities:**
  - Approve, suspend, or verify new Salons & Freelance Barbers (KYC check).
  - Dynamically manage **Service Areas / Zones** (add/edit cities, wards, polygons, service radius).
  - Dynamically manage **Master Service Catalog**, base prices, home-visit fee rules, and **Commission %**.
  - Manage **Translations (EN / NE)**, banners, announcements, and promo codes.
  - Monitor all live bookings, handle disputes/cancellations, and manage **Partner Payouts & Cash Ledger**.
  - View platform analytics (GMV, revenue, top areas, barber ratings, error/fraud alerts).

### Role 2: Normal User (Customer)
- **Who:** Anyone booking a haircut/grooming service.
- **Responsibilities & Capabilities:**
  - Browse services & nearby verified salons/barbers in **English or Nepali**.
  - Choose **Home Service** (pin exact location on Google Maps) or **Salon Visit** (view salon on Google Maps + get directions).
  - Select date & real-time **available time slot**.
  - Pay via `eSewa`, `Khalti`, `Fonepay`, or `Cash`.
  - Track booking status (`Pending` → `Confirmed` → `On the Way` → `In Progress` → `Completed`).
  - Cancel/reschedule (within policy), rate & review barber, and view booking history.

### Role 3: Barber Shop / Salon Owner (Partner Admin)
- **Who:** Physical salon owner (e.g., *Patan Cuts Studio*).
- **Responsibilities & Capabilities:**
  - Manage salon profile, photos, **Google Map shop pin**, opening/closing hours, and weekly off-days.
  - Toggle **Online / Offline** (accepting instant bookings or not) and **Home Service Enabled / Disabled**.
  - Customize their own service menu & prices (within platform rules) and set **chair/capacity count** (e.g., 3 chairs = 3 simultaneous salon bookings).
  - Accept/Decline incoming bookings, mark service as `On the Way` / `Started` / `Completed`.
  - View daily/monthly earnings, commission deducted, and pending cash/digital settlement.
  - *(Phase 2)* Add & assign individual **Salon Staff / Stylists** under their shop.

### Role 4: Independent / Freelance Home-Visit Barber (Mobile Partner)
- **Who:** Skilled barbers without a physical shop who only do **Home Visits**.
- **Capabilities:** Same as Salon Owner, except:
  - `Salon Visit` mode is disabled for them (Home Service only).
  - They set a **Base Location + Max Travel Radius** (e.g., 5 km around Patan) on Google Maps.
  - Must pass stricter KYC (Citizenship/National ID + Hygiene Kit verification).

### Role 5: Salon Staff / Stylist *(Phase 2 — Optional for MVP)*
- **Who:** Individual barbers working inside a multi-chair salon.
- **Capabilities:** View only their own assigned bookings, mark jobs complete, and block their personal break hours. *(In MVP, the Salon Owner manages all bookings for their shop.)*

---

## 2. Permissions Matrix

| Capability | Customer | Freelance Barber | Salon Owner | Super Admin |
|---|:---:|:---:|:---:|:---:|
| Browse Salons, Services, Map | ✅ | ✅ | ✅ | ✅ |
| Book & Pay | ✅ | ❌ | ❌ | ❌ |
| Manage Own Profile & Slots | ❌ | ✅ | ✅ | ✅ |
| Accept/Reject/Complete Orders | ❌ | ✅ | ✅ | ✅ (Override) |
| Add/Edit Service Areas & Global Config | ❌ | ❌ | ❌ | ✅ |
| Approve/Ban Partners (KYC) | ❌ | ❌ | ❌ | ✅ |
| View All Users, Orders & Revenue | ❌ | ❌ | ❌ | ✅ |
| Manage Payouts & Settlements | ❌ | View Own | View Own | ✅ Full |

---

## 3. Core End-to-End Flows

### Flow A: Home Service Booking (`घरमै सेवा`)
```
Customer selects "Home Service"
   │
   ▼
Drops Pin on Google Map (or uses GPS) + enters Landmark/House No.
   │
   ▼
System checks: Is pin inside an active Service Area?
   ├── NO  ──▶ Show "Coming soon to your area" + Waitlist/Notify Me
   └── YES ──▶ Filter Barbers whose Home Radius covers this pin
   │
   ▼
Customer picks Service(s) + Barber (or "Auto-Assign Nearest") + Date & Time Slot
   │
   ▼
Price Breakdown: Service Price + Dynamic Home Fee (base or distance-based) - Promo
   │
   ▼
Customer selects Payment (eSewa / Khalti / Fonepay / Cash) & Confirms
   │
   ▼
Booking created as PENDING_ACCEPTANCE → Push/SMS/WhatsApp alert to Barber
   │
   ├── Barber Declines / 5-min Timeout ──▶ Auto-offer to next nearest barber OR notify customer
   └── Barber Accepts ──▶ Status: CONFIRMED (Slot locked!)
   │
   ▼
Barber taps "On the Way" → Customer sees ETA & Google Maps route/status
   │
   ▼
Barber arrives, completes haircut, taps "Completed" (optional 4-digit OTP from customer)
   │
   ▼
Payment settled (Cash collected or Digital captured) → Customer rates 1–5 ★
```

### Flow B: Salon Visit Booking (`सैलुन भिजिट`)
```
Customer selects "Salon Visit"
   │
   ▼
Browses Nearby Salons on List or Google Map View (sorted by distance & rating)
   │
   ▼
Selects Salon → Sees Salon's Services, Photos, Reviews & Google Maps Distance
   │
   ▼
Picks Service(s) + Date + Available Time Slot (e.g., 4:30 PM)
   │
   ▼
Home Fee = Rs. 0 → Confirms Booking (Instant Confirm or Partner Accept)
   │
   ▼
Customer taps "Get Directions" → Opens Google Maps Navigation to Salon Pin
   │
   ▼
Customer arrives at Salon → Barber marks "In Progress" → "Completed" → Rating
```

### Flow C: Partner Onboarding & Verification
1. Barber/Salon submits application (Name, Shop/Home-only, Phone, Area, Google Map Pin, Citizenship photo).
2. Status = `PENDING_KYC`. Cannot receive bookings yet.
3. Super Admin reviews details, verifies phone/WhatsApp & documents, and clicks **Approve**.
4. Partner receives SMS/WhatsApp confirmation and can immediately toggle **Online** to accept bookings.
