# 03 — Features, Dynamic Config, Maps, Time Slots & Bilingual Spec

> **Connected Docs:** [README / Master Index](./README.md) · [01 Business Analysis](./01-business-analysis.md) · [02 User Roles & Flows](./02-user-roles-and-flows.md) · [04 Tech Stack & App Strategy](./04-tech-stack-and-app-strategy.md) · [05 Security & Operations](./05-security-and-operations.md) · [06 Open Questions](./06-open-questions.md)

---

## 1. Feature Prioritization: Keep vs. Add vs. Remove

To launch fast without drowning in complexity, features are split into **MVP (Must-Have)**, **Phase 2 (Growth)**, and **Removed / Deferred (Bloat)**.

### ✅ Must-Have MVP (Launch Features)
1. **Phone OTP Login (No Password Friction):** Customers & barbers log in with Nepal mobile number (`+977 98XXXXXXXX`) + OTP.
2. **Dual-Mode Booking (`Home Service` & `Salon Visit`):** Clear toggle, dynamic fee calculation (`Rs. 0` for Salon Visit, dynamic fee for Home Service).
3. **Google Maps Location & Service Area Check:** Interactive map pin picker, GPS auto-detect, distance calculation, and "Get Directions" for Salon Visit.
4. **Real-Time Slot Booking Engine:** Date picker + 30-min time slots with double-booking prevention (database-level lock).
5. **100% Dynamic Admin CMS:** Super Admin can edit Areas, Services, Categories, Base Prices, Home Fees, Commission %, Promo Codes, and EN/NE text without touching code.
6. **Full Bilingual Mode (`EN / ने`):** Every screen (Customer, Partner, Admin, Modals, SMS/Notifications) switches cleanly between English and Nepali.
7. **Partner Portal:** Online/Offline toggle, Accept/Decline/Complete orders, working hours, shop map pin, and earnings ledger.
8. **Payments (`Cash` + `eSewa` / `Khalti`):** Server-verified `eSewa` & `Khalti` checkout + `Cash on Service`.
9. **Basic Notifications:** In-app + SMS / WhatsApp alerts for booking confirmation, barber on the way, and cancellation.

### 🚀 Phase 2 (After First 500 Bookings)
- **Live Moving Barber GPS Tracking** (Uber/Pathao-style live dot on map while barber travels).
- **Multi-Chair Staff Assignment** (assigning bookings to specific barbers inside a big salon).
- **Loyalty Points / Referral Credits** ("Refer a friend, get Rs. 100 off").
- **Recurring / Favorite Barber Re-booking** ("Book Amit again in 2 taps").
- **In-App Chat** (with masked phone numbers).

### ❌ Features to REMOVE or DEFER (Do NOT Build in MVP)
| Idea / Feature | Why Remove / Defer for MVP |
|---|---|
| **Live GPS Streaming Every 5 Seconds** | Expensive battery/server cost & complex WebSockets; simple status buttons (`On the Way` + `Call/WhatsApp` + `ETA`) work 95% as well for MVP. |
| **In-App Video/Voice Calling** | Unnecessary; standard phone/WhatsApp call button is faster and reliable in Nepal. |
| **AI Haircut Try-On / AR Filter** | Gimmick that delays launch by months; customers just want a reliable barber. |
| **Complex Multi-Vendor Inventory / Product Shop** | Selling shampoos/wax adds shipping & warehouse complexity—stay focused on **bookings** first. |
| **Custom Static Personal QR Code** | Replace the hardcoded personal eSewa QR (`9825713535`) with official eSewa/Khalti Merchant APIs so payments auto-verify. |
| **Social Feed / Reels** | Too heavy; 3–5 clean portfolio photos per salon are enough. |

---

## 2. Making Everything Dynamic (Zero Hardcoding)

In the current `index.html`, areas, services, and fees are hardcoded in JS. In the real app, **everything lives in the database** and is editable from the **Super Admin Dashboard**:

| Dynamic Entity | What Super Admin Can Change Anytime |
|---|---|
| **Service Areas / Zones** | Add/enable/disable cities & areas (e.g., `Jawalakhel`, `Pulchowk`, `Kathmandu - Baneshwor`), center lat/lng, radius (km), or polygon boundary. |
| **Service Categories & Services** | Name (`EN` & `NE`), description (`EN` & `NE`), icon/image, duration (mins), default base price, min/max price guardrails. |
| **Pricing & Fee Rules** | Home Visit base fee (e.g., `Rs. 150`), per-km extra fee (optional), free-delivery threshold, surge/peak-hour multiplier (optional). |
| **Commission & Tax Rules** | Global default commission % (e.g., `15%`), or custom commission % per salon/barber. |
| **App Settings & Banners** | Hero banner text (`EN` & `NE`), maintenance mode toggle, support WhatsApp number, cancellation cutoff time (e.g., `2 hours before`). |
| **Promo Codes** | Code (e.g., `LALITPUR50`), flat/percentage discount, max uses, expiry date, first-time-user only flag. |

---

## 3. Time Slot Booking Engine (How It Must Work)

1. **Schedule Template:** Each Salon/Barber sets weekly working hours (e.g., `Sun–Fri: 8:00 AM – 8:00 PM`, `Sat: 9:00 AM – 6:00 PM`) + lunch break (`1:00 PM – 1:30 PM`).
2. **Slot Generation:** Slots are generated dynamically in **30-minute intervals** (or based on service duration: `30 min`, `45 min`, `60 min`).
3. **Capacity Check:**
   - **Independent Barber / 1-Chair Shop:** `capacity = 1` (only 1 booking per slot).
   - **Multi-Chair Salon:** `capacity = N` (e.g., 3 chairs = up to 3 simultaneous Salon Visit bookings).
   - **Home Service Buffer:** Automatically adds **+30 min travel buffer** before/after a Home Service booking so the barber isn't double-booked while traveling.
4. **Concurrency Lock (Anti-Double-Booking):** When a customer clicks "Confirm", the database uses an atomic transaction / unique slot constraint so two customers cannot book the exact same barber at `5:00 PM`.
5. **"Book Now (ASAP)" Option:** Checks if the barber is `Online` and has no booking in the next `45–60 mins`.

---

## 4. Google Maps & Location Architecture

1. **Customer Location Picker (Home Service):**
   - Uses **Google Maps JavaScript API + Places Autocomplete** (plus browser GPS "Use My Current Location").
   - Customer drags pin to exact house/gate + types Landmark (e.g., *"Near Bhatbhateni, 2nd gate"*).
   - Stores `{ lat, lng, formattedAddress, areaId, landmark }`.
2. **Area & Radius Matching (PostGIS / Haversine):**
   - Checks if customer `{ lat, lng }` falls within an active `ServiceArea` and within a barber's `homeServiceRadiusKm` (e.g., 5 km).
   - Calculates road/straight-line distance (`0.8 km`, `1.2 km`) dynamically—never hardcoded.
3. **Salon Visit Map & Directions:**
   - Toggle between **List View** and **Map View** of nearby salons with price/rating pins.
   - Confirmed booking includes a **"Open in Google Maps"** button (`https://www.google.com/maps/dir/?api=1&destination=LAT,LNG`) for zero-cost turn-by-turn navigation for both customer (to salon) and barber (to customer's home).
4. **Cost-Saving Tip for Nepal:** Use **Google Maps Places + Maps JS** for accurate Nepal street/tole search, and use **Haversine formula in SQL/PostGIS** for distance sorting to minimize paid Google Distance Matrix API calls.

---

## 5. Bilingual Mode (English & Nepali `EN / ने`)

To fix the partial translation in `index.html` and support **100% bilingual mode**:

1. **UI Chrome (Static Labels):** Store all UI strings in structured JSON dictionaries (`locales/en.json` and `locales/ne.json`), covering Customer, Partner, Admin, Errors, and Email/SMS templates.
2. **Database Content (Dynamic Data):** Every admin/partner-editable text field uses a JSONB column or bilingual fields:
   ```json
   {
     "name": { "en": "Classic Haircut", "ne": "क्लासिक हेयरकट" },
     "desc": { "en": "Clean modern cut & styling.", "ne": "सफा र आधुनिक हेयरकट र स्टाइलिङ।" }
   }
   ```
3. **Fallback Rule:** If a salon owner only enters Nepali (or only English), automatically fall back to the available language so the UI never shows `undefined` or blank text.
4. **Numbers & Currency:** Use a clean formatter helper—e.g. `रू 450` / `Rs. 450` (keep Arabic numerals `0-9` optional or selectable, as Nepali users on mobile often prefer `रू 450` for quick reading, or full Devanagari `रू ४५०`).
5. **Persistence:** Save user's language choice in `localStorage` + User Profile DB (`preferredLang: 'ne' | 'en'`) so SMS/push notifications also arrive in their chosen language.
