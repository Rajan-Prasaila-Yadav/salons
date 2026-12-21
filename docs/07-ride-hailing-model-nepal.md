# 07 — How Ride-Hailing Works in Kathmandu (Pathao, inDrive, Yango) & Lessons for `con-nect`

> **Connected Docs:** [README / Master Index](./README.md) · [01 Business Analysis](./01-business-analysis.md) · [02 User Roles & Flows](./02-user-roles-and-flows.md) · [03 Features & Scope](./03-features-and-scope.md) · [04 Tech Stack & App Strategy](./04-tech-stack-and-app-strategy.md) · [05 Security & Operations](./05-security-and-operations.md) · [06 Open Questions](./06-open-questions.md)

---

## 1. End-to-End Ride-Hailing Flow (Scooter, Bike, Taxi, Car)

Platforms like **Pathao**, **inDrive**, and **Yango** in Kathmandu Valley follow a real-time **two-sided dispatch loop** between a **Rider App** and a **Driver/Captain App**:

```
1. FROM & TO (Location)
   Customer sets Pickup ("From") via GPS/Map Pin + Destination ("To") via Google Maps Places.
   │
   ▼
2. VEHICLE CLASS & FARE
   Customer picks: Scooter / Motorcycle (Bike) / Taxi (Meter/Cab) / Private Car.
   • Pathao & Yango: App calculates fare automatically (Base Fare + Distance/km + Time/min + Surge).
   • inDrive: App suggests a recommended fare; Customer & Driver bid/negotiate an agreed price upfront.
   │
   ▼
3. PAYMENT MODE SELECTION
   Customer selects: Cash, eSewa, Khalti, Fonepay, or In-App Wallet.
   │
   ▼
4. LIVE MATCHING & DRIVER ONLINE STATUS
   • Only drivers who toggled "ONLINE" (and have positive wallet balance for commission) receive the ping.
   • Broadcast goes to nearest drivers (e.g., within 1–3 km radius).
   │
   ▼
5. LIVE TRACKING & STATUS STATES
   Once accepted, Customer sees Driver's real-time GPS dot moving on the map + vehicle plate + photo + ETA:
   [Searching] → [Accepted / On the Way] → [Arrived at Pickup] → [Trip Started] → [Completed]
```

---

## 2. How Waiting Charges & No-Show Fees Work

In Kathmandu traffic and narrow gallis, drivers often reach the pickup pin while the customer is still coming downstairs. Apps handle this with a **Wait Timer**:

1. **Driver Taps "Arrived":**
   - Triggered when the driver's GPS is within ~50–100m of the pickup pin.
   - Customer gets an instant push notification: *"Your rider has arrived!"*
2. **Free Waiting Grace Period (3–5 Minutes):**
   - A countdown timer starts (typically **3 to 5 minutes free**).
3. **Paid Waiting Charge (After Free Period):**
   - If the customer still hasn't boarded after the free window, the app automatically switches to **Paid Waiting Time** (e.g., **NPR 2–5 per minute** depending on Bike vs. Car), which is added to the final fare.
   - *(Note: On **inDrive**, because the price is pre-agreed via bidding, extreme delays usually lead to driver cancellation or mutual adjustment rather than an automatic meter.)*
4. **Customer No-Show / Cancellation Fee:**
   - If the driver waits past the threshold (e.g., **5–10 minutes**) and the customer doesn't answer calls/messages, the driver can cancel as **"Customer No-Show"**.
   - The customer is charged a **cancellation/no-show fee** (deducted from wallet or added as a pending due on their next ride) to compensate the driver's fuel and time.

---

## 3. How Pathao, inDrive & Yango Earn Commission

Because **Cash** is still heavily used in Kathmandu, ride-hailing apps cannot rely only on taking a cut from online payments. Instead, they use a **Prepaid Driver Wallet (Credit Ledger)** system:

### How the Driver Wallet Works (The Secret Behind Cash Commissions)
1. Driver tops up their **App Wallet** (e.g., loads `Rs. 500` via eSewa/Khalti).
2. Suppose a ride costs `Rs. 200` and the customer pays **Cash** directly to the driver.
3. The driver keeps the `Rs. 200` cash, and the platform **instantly deducts its commission** (e.g., `Rs. 20` or `Rs. 12`) from the driver's **App Wallet**.
4. **Auto-Block Rule:** If the driver's App Wallet drops below a minimum threshold (e.g., `Rs. 0` or `-Rs. 100`), the app **stops sending them new ride requests** until they top up via eSewa/Khalti.
5. **Digital Payments (eSewa / Khalti):** If the customer pays digitally, the money goes to the platform first; the platform keeps its commission and credits the driver's net share into their withdrawable balance.

### Kathmandu Player Comparison

| Platform | Vehicle Types | Pricing Model | Commission Model in Nepal | Waiting Charge |
|---|---|---|---|---|
| **Pathao** | Bike, Scooter, Car/Taxi | App-calculated (Distance + Time + Surge) | Fixed platform fee (~NPR 12 on bikes) / variable % by tier & cars | Free 3–5 min at pickup, then per-minute wait fee |
| **inDrive** | Bike, Scooter, Car/Taxi | Peer-to-peer **Bidding** (Customer & Driver agree) | ~10% service fee (incl. VAT) deducted from driver balance | Factored into agreed bid; no-show leads to cancel |
| **Yango** | Bike, Car/Taxi | App-calculated (often aggressive promo pricing) | ~3% low entry commission (direct or via fleet partners) | Free grace period, then auto per-minute wait fee |

---

## 4. How `con-nect` Should Apply These Mechanics (Barber & Salon Platform)

`con-nect` is essentially **"Pathao for Haircuts & Grooming"** (`पठाओ जस्तै सहज बुकिङ!` in [index.html](../index.html)). Here is what to **copy** and what to **adapt**:

| Ride-Hailing Concept | How `con-nect` Should Use It |
|---|---|
| **Vehicle Classes (Bike/Car)** | **Service Modes:** `Home Service` (घरमै सेवा) vs. `Salon Visit` (सैलुन भिजिट). |
| **From → To** | **Home Service:** Only needs **1 Location** (Customer's Home Pin). **Salon Visit:** Barber's Shop Pin is destination. |
| **Driver Online Toggle + Live GPS** | Barber toggles **Online** to accept instant Home Service orders. In MVP, show status (`Confirmed` → `On the Way` → `Arrived` → `In Progress` → `Completed`); add live moving GPS dot in Phase 2. |
| **Free Wait + Waiting / No-Show Fee** | **Crucial for Home Service & Salon Slots:** Give a **10-minute grace period**. If customer isn't home after 10 mins (or misses salon slot), charge a **No-Show / Late Cancel Fee** (e.g., `Rs. 100` or forfeit Home Visit fee) so barbers don't lose time. |
| **Driver Prepaid Wallet (Cash Commission)** | **Exact same solution for `con-nect`!** When a customer pays `Cash` to a barber, deduct `con-nect`'s `15%` commission from the **Barber's Partner Wallet**. Pause Cash orders if wallet balance goes below `-Rs. 500` until they top up via eSewa/Khalti. |
| **Bidding (inDrive) vs Fixed Price (Pathao)** | **Use Fixed/Transparent Menu Prices (Pathao style)**—not bidding. Customers hate haggling over a haircut price; transparent `Rs. 300` / `Rs. 450` builds trust. |
