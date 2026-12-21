# 06 — Business & Website Flow Questions (Decision Checklist)

> **Connected Docs:** [README / Master Index](./README.md) · [01 Business Analysis](./01-business-analysis.md) · [02 User Roles & Flows](./02-user-roles-and-flows.md) · [03 Features & Scope](./03-features-and-scope.md) · [04 Tech Stack & App Strategy](./04-tech-stack-and-app-strategy.md) · [05 Security & Operations](./05-security-and-operations.md)

Before writing production code, answering these questions will lock in the exact database schema, payment flow, and UI behavior.

---

## A. Business & Operations Questions

1. **Partner Types at Launch:**
   - Will you onboard **both** physical **Barber Shops** AND **Freelance/Home-only Barbers**, or start with physical salons only?
2. **Commission & Pricing Control:**
   - Should salons set their **own service prices**, or must everyone follow fixed platform prices (like `Rs. 300` Classic Haircut)?
   - What exact **commission %** will you charge (e.g., `15%`), and is the **Home Visit Fee** (`Rs. 150`) fixed or based on Google Maps distance (e.g., `Rs. 100` up to 2 km + `Rs. 25/km`)?
3. **Cash Order Settlement:**
   - When a customer pays **Cash** to the barber, how will you collect your commission? *(Weekly eSewa transfer from barber, or prepaid "Partner Wallet" where commission is auto-deducted?)*
4. **Target Audience (Gender / Services):**
   - Is `con-nect` **Men's Grooming only** at launch, or **Unisex** (including women's salon/parlor services)?
5. **Launch Geography:**
   - Confirm launch is **Lalitpur only** first (Jawalakhel, Pulchowk, Jhamsikhel, Patan, Sanepa, Lagankhel), before expanding to Kathmandu & Bhaktapur?

---

## B. Website & Booking Flow Questions

6. **Booking Confirmation Mode:**
   - Should bookings be **Instant Auto-Confirmed** (if the barber's time slot is free and they are Online), OR **Manual Accept** (barber has 3–5 minutes to tap Accept)?
7. **Barber Selection in Home Service:**
   - Does the customer **pick a specific barber/salon** (like Pathao Food/Daraz), OR does the system **auto-assign the nearest available barber** (like Pathao/Uber ride)? *(Or allow both?)*
8. **Guest Browsing vs. Login:**
   - Should customers browse all services, salons, and map freely without logging in, and only verify **Phone OTP** right before clicking "Confirm Booking"? *(Recommended for higher conversion!)*
9. **Cancellation & Rescheduling Policy:**
   - Up to how many minutes/hours before the slot can a customer cancel for free (e.g., `2 hours before`)? What happens if they paid via `eSewa`/`Khalti`—refund to wallet or original account?
10. **Customer & Barber Verification (KYC):**
    - What documents do you require from a barber before approving them (Citizenship/National ID, Shop PAN/Registration, Hygiene kit photo)?

---

## C. Technical & App Questions

11. **Web + Mobile App Priority:**
    - Do you want to launch **Mobile-First Web + PWA + Capacitor Android APK** first (1 codebase, fastest), or build a **separate React Native/Expo app** from Day 1?
12. **Payment Merchant Accounts:**
    - Do you already have registered business/merchant accounts for **eSewa**, **Khalti**, and **Fonepay** (requires company registration + PAN/VAT), or will you start with **Cash + Manual QR verification** during the first 2-week pilot?
13. **SMS / WhatsApp Provider:**
    - Which Nepal SMS gateway do you prefer for OTPs (**Sparrow SMS** or **Aakash SMS**)?
