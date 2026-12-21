# 05 — Security, Anti-Hacking, Fraud Prevention & Error Tracking

> **Connected Docs:** [README / Master Index](./README.md) · [01 Business Analysis](./01-business-analysis.md) · [02 User Roles & Flows](./02-user-roles-and-flows.md) · [03 Features & Scope](./03-features-and-scope.md) · [04 Tech Stack & App Strategy](./04-tech-stack-and-app-strategy.md) · [06 Open Questions](./06-open-questions.md)

---

## 1. Authentication & Access Control (Stopping Unauthorized Access)

1. **Strict Role-Based Access Control (RBAC):**
   - Every API route and server action MUST verify the user's JWT session and role (`CUSTOMER`, `PARTNER`, `SUPER_ADMIN`) on the **server**, never trusting client-side flags.
   - *Fix from prototype:* In `index.html`, anyone can open the Partner Dashboard. In production, `/partner` and `/admin` routes must reject unauthenticated or wrong-role requests with `401/403`.
2. **Prevent IDOR (Insecure Direct Object Reference):**
   - A barber must **only** be able to view/accept/complete bookings where `booking.partnerId === currentUser.partnerId`.
   - A customer must **only** view/cancel bookings where `booking.customerId === currentUser.id`.
3. **Admin Panel Protection:**
   - Require **2FA / Authenticator (TOTP)** for Super Admin accounts.
   - Log every Super Admin action (approving partners, changing commission %, refunding, banning users) in an immutable `AuditLog` table.

---

## 2. Payment Security (eSewa, Khalti, Fonepay)

Never trust a "Payment Success" redirect URL from the browser—hackers can fake URL parameters!
1. **Server-to-Server Verification:**
   - After `eSewa` or `Khalti` redirects back, your backend MUST call eSewa/Khalti's **Verification / Lookup API** with the `transaction_uuid` / `pidx` and verify:
     - `status === 'COMPLETE'`
     - `verified_amount === booking.totalAmount` (prevents paying Rs. 1 for a Rs. 600 haircut!)
2. **Idempotency Keys:** Prevent duplicate charges or double-confirmed bookings if the user refreshes the payment callback page.
3. **Webhook Signature Validation:** Verify HMAC signatures on all payment webhooks.

---

## 3. Anti-Hacking, Abuse & Fraud Prevention

### Platform & API Security (OWASP Top 10)
- **Input Validation:** Validate every request body with **Zod** on the server (reject negative prices, invalid phone formats, or XSS payloads).
- **SQL Injection & XSS:** Use parameterized ORM queries (Prisma/Drizzle); sanitize any user-generated text (reviews, addresses) and avoid `innerHTML` (use React's safe JSX escaping).
- **Rate Limiting & Bot Protection:**
  - Use **Upstash Redis Rate Limiting** (or Cloudflare WAF rules) on:
    - **OTP Send Endpoint:** Max 3 OTPs per phone per 10 minutes (prevents SMS bill draining / SMS bombing!).
    - **Booking Creation Endpoint:** Max 5 pending bookings per user per hour (prevents fake booking spam).
  - Add **Cloudflare Turnstile** (free, privacy-friendly CAPTCHA) on Partner Registration & OTP forms.
- **Security Headers:** Enforce `HTTPS` (HSTS), `Content-Security-Policy (CSP)`, `X-Frame-Options: DENY`, and strict `CORS`.
- **Google Maps API Key Restriction:** Restrict browser Maps API key strictly to your domain (`https://con-nect.com/*`) and server Geocoding key to your server IP/environment so nobody steals your Google Maps quota.

### Marketplace Fraud Prevention
- **Fake Bookings / No-Shows:**
  - Require verified Phone OTP before booking.
  - Limit unpaid `Cash` bookings to 1 active booking at a time for new users.
  - Track customer cancellation/no-show rate; automatically require **online prepayment** for repeat no-show accounts.
- **Cash Commission Evasion:**
  - Use a **4-digit Service Completion PIN** (customer gives PIN to barber when haircut finishes) or mandatory status confirmation.
  - Cap unpaid Cash commission debt (e.g., if a barber owes `> Rs. 1,500` in platform commission from Cash orders, pause new Cash orders until settled via eSewa/Khalti).
- **PII & Location Privacy:**
  - Never expose a customer's exact home address/GPS coordinates to a barber until the barber **accepts** the booking, and hide it again after completion.
  - Store KYC documents (Citizenship/ID) in a **private** Supabase Storage bucket accessed only via short-lived signed URLs by Super Admin.

---

## 4. Error Tracking, Monitoring & Backups

| Tool / Practice | Purpose | Cost |
|---|---|---|
| **Sentry** | Real-time frontend + backend crash & error tracking (with stack traces, user role, and exact failing API route). | Free tier (5k errors/mo) |
| **Better Stack / UptimeRobot** | Pings `/api/health` every 1–5 minutes; sends WhatsApp/Email/Telegram alert if site goes down. | Free tier |
| **Structured JSON Logging** | Log booking state transitions, payment verification results, and SMS failures (never log passwords, OTPs, or tokens). | Built-in (Vercel / Pino) |
| **Automated Daily DB Backups** | Daily automated PostgreSQL snapshots + Point-in-Time Recovery (PITR). | Included in Supabase Pro |
| **Staging Environment** | Test payment & booking updates on `staging.con-nect.com` before pushing to live users. | Free (Vercel Preview + Supabase branch) |

---

## 5. Mobile Number & OTP Verification (Nepal SMS Providers & Flow)

### Why Local Nepali Aggregators (Not Direct Telecom or Global APIs)
- **Direct NTC / Ncell SMPP:** Requires separate contracts, company paperwork, and high minimum commitments with both Nepal Telecom and Ncell.
- **Global APIs (Twilio / Firebase Phone Auth):** Expensive international SMS termination in Nepal (~NPR 5–15+ per OTP).
- **Recommended:** Use a **Nepali 3rd-Party SMS Aggregator** that routes to both NTC & Ncell via a single REST API on **prepaid credit packs** (plus 13% VAT):

| Provider | Typical Rate (excl. 13% VAT) | Notes |
|---|---|---|
| **Sparrow SMS** *(Janaki Technology)* | ~NPR 0.55 – 1.20 / SMS (volume-based) | Most widely used in Nepal; dedicated OTP routing & Unicode support. |
| **Aakash SMS** *(Aakash Tech)* | ~NPR 1.00 – 1.50 / SMS | Developer-friendly REST API for OTP/2FA and alerts. |
| **Bulk SMS Nepal / EK Message** | ~NPR 0.74 – 1.00 / SMS | Low-volume pay-as-you-go starter packs. |
| **WhatsApp Business Cloud API** | Free service replies; low per-template fee | Good **backup/alert** channel, not a full replacement for SMS OTP. |

### Cost & Delivery Rules
1. **Dedicated OTP Route:** Always request a **Transactional / OTP** route (never Promotional, which gets delayed).
2. **Sender ID:** Start with a shared Sender ID for pilot; apply for a branded `con-nect` Sender ID once company/PAN documents are ready.
3. **Keep OTPs in English (`<= 160 chars`):** English GSM-7 allows 160 chars per credit, whereas Nepali Unicode drops to 70 chars per credit.

### Partner (Salon Owner / Barber) Verification Flow
1. **Format + Bot Check:** Validate Nepal mobile format (`^9[678]\d{8}$`) + **Cloudflare Turnstile**.
2. **OTP Generation & Rate Limit:** Generate 6-digit OTP, store **hashed** with 5-min TTL, max **3 requests / 10 mins** per number, max **5 wrong attempts**.
3. **KYC Gate:** After `phoneVerified = true`, Partner submits Shop/Barber Name, Google Map Pin, and Citizenship/Shop photos → stays `PENDING_KYC` until Super Admin approves.
