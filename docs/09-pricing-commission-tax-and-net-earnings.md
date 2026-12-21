# 09 — Pricing, Platform Fee, Commission, Tax/VAT & Net Earnings

> **Connected Docs:** [README / Master Index](./README.md) · [01 Business Analysis](./01-business-analysis.md) · [03 Features & Scope](./03-features-and-scope.md) · [07 Ride-Hailing Model](./07-ride-hailing-model-nepal.md) · [08 Catalog, Onboarding & Booking Engine](./08-catalog-onboarding-and-booking-engine.md)

---

## 1. Core Principle: Different Views for Customer vs. Barber vs. Admin

To keep checkout simple for customers while keeping accounting 100% transparent for barbers/salons, **each role sees only the numbers relevant to them**:

| Line Item | Customer Sees? | Barber / Salon Sees? | Super Admin Sees? |
|---|:---:|:---:|:---:|
| **Service Price** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Home Visit Fee** *(if Home Service)* | ✅ Yes | ✅ Yes *(shows travel share)* | ✅ Yes |
| **Customer Platform Fee** *(optional, fixed or %)* | ✅ Yes | ❌ No *(internal)* | ✅ Yes |
| **Waiting / No-Show Charge** *(if triggered)* | ✅ Yes | ✅ Yes | ✅ Yes |
| **Discount / Promo** | ✅ Yes | ✅ Yes *(noted as Platform/Partner funded)* | ✅ Yes |
| **VAT / Tax** *(13% if VAT-registered)* | ✅ Yes *(if charged to customer)* | ✅ Yes *(on commission / invoice)* | ✅ Yes |
| **Platform Commission** *(Fixed NPR or %)* | ❌ **Hidden** *(customers shouldn't see your B2B margin)* | ✅ **Yes** *(clearly itemized)* | ✅ Yes |
| **Partner Net Earning** | ❌ Hidden | ✅ **Yes (Highlighted!)** | ✅ Yes |

---

## 2. Dynamic Admin Configuration (Fixed NPR or Percentage %)

In the **Super Admin Settings**, every charge and tax must support `mode: 'FIXED' | 'PERCENTAGE'` and `isActive: true | false`:

```json
{
  "customerPlatformFee": { "isActive": true, "mode": "FIXED", "value": 15 },
  "homeVisitFee":        { "isActive": true, "mode": "FIXED", "value": 150, "partnerSharePct": 80 },
  "partnerCommission":   { "isActive": true, "mode": "PERCENTAGE", "value": 15 },
  "vatOnCommission":     { "isActive": false, "mode": "PERCENTAGE", "value": 13 },
  "vatOnCustomerBill":   { "isActive": false, "mode": "PERCENTAGE", "value": 13 }
}
```

> **Nepal Tax/VAT Tip:** In Nepal, **13% VAT** only applies once your business crosses the IRD VAT registration threshold (or registers voluntarily). Keeping `vatOnCommission` / `vatOnCustomerBill` as an **Admin toggle (`isActive: false` at launch, `true` when VAT-registered)** lets you start simple and turn on 13% VAT later with zero code changes.

---

## 3. Worked Example (Step-by-Step Math)

Assume a customer books **Haircut + Beard Combo (`Rs. 450`)** as a **Home Service**:
- **Home Visit Fee:** `Rs. 150` (80% = `Rs. 120` goes to Barber for travel; 20% = `Rs. 30` to Platform)
- **Customer Platform Fee:** `Rs. 15` (Fixed)
- **Partner Commission:** `15%` of Service Price (`15% of 450 = Rs. 67.50`)
- **VAT (13%)** *(shown below for when VAT-registered)*: `13%` on Platform's revenue (`Commission + Platform Fee`) or on full bill depending on business setup.

### A. What the Customer Sees (Checkout & Receipt)
```
Service: Haircut + Beard Combo          Rs. 450.00
Home Visit Fee                          Rs. 150.00
Platform / Booking Fee                  Rs.  15.00
--------------------------------------------------
Subtotal                                Rs. 615.00
Promo Discount (LALITPUR50)            -Rs.  50.00
Tax / VAT (if applicable)               Rs.   0.00
==================================================
TOTAL PAYABLE                           Rs. 565.00
Payment Mode: eSewa / Khalti / Cash
```

### B. What the Barber / Salon Sees (Order Pop-Up & Earnings Screen)
```
Service Price                           Rs. 450.00
Home Visit Travel Share (80%)          +Rs. 120.00
--------------------------------------------------
Gross Partner Amount                    Rs. 570.00
Platform Commission (15% of 450)       -Rs.  67.50
VAT on Commission (13%, if enabled)    -Rs.   8.78  (Rs. 0 if VAT off)
==================================================
NET PARTNER EARNING                     Rs. 502.50  (or Rs. 493.72 w/ VAT)
```

### C. Digital Payment vs. Cash Settlement (How Net Earning Moves)

1. **If Customer Paid Online (`eSewa` / `Khalti` / `Fonepay`):**
   - `con-nect` receives `Rs. 565.00` (plus `Rs. 50` promo absorbed by platform if platform-funded).
   - `con-nect` credits **`+Rs. 502.50`** directly to the Barber's **Withdrawable Balance**.
2. **If Customer Paid `Cash` to the Barber:**
   - Barber collects `Rs. 565.00` cash in hand (if promo was platform-funded, `con-nect` credits `Rs. 50` to barber's wallet).
   - `con-nect` deducts its share (`Commission Rs. 67.50 + Platform Fee Rs. 15 + Home Fee Share Rs. 30 = Rs. 112.50`) from the Barber's **Prepaid Partner Wallet**.
   - Barber's net cash kept = `Rs. 502.50` (same exact net earning!).

---

## 4. Database Snapshot Rule (Very Important!)

**Never recalculate old receipts using today's settings.**  
Every `Booking` record in PostgreSQL must save an immutable **price snapshot** at the exact moment of booking:
- `servicePrice`, `homeVisitFee`, `platformFee`, `discountAmount`, `vatRate`, `vatAmount`, `commissionMode`, `commissionRate`, `commissionAmount`, `partnerNetEarning`, `platformNetRevenue`.

That way, if Super Admin changes commission from `15%` to `12%` next month, all past invoices and partner ledgers remain 100% accurate.
