# Swiggy Swarm — Campus Group Delivery Prototype

> **"The bigger the swarm, the smaller the bill."**
> Student-only scheduled hostel batch ordering prototype built for the Swiggy "Food for Thought 2.0" case challenge.

## Run Instructions

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (usually `http://localhost:5173`).
The app is mobile-first at **390 × 844** and centered in a 430px phone frame on desktop.

### Run Unit Tests & Production Build

```bash
npm test
npm run build
```

### Deploy in One Command

- **Vercel:** `npx vercel --prod` (SPA rewrites included in `vercel.json`)
- **Netlify:** `npx netlify deploy --prod --dir=dist`

---

## 90-Second Demo Script

1. **Open Home (`/home`):** Show the Swiggy-inspired location header, category chips, Veg/Non-veg toggles, and tap the **Hostel B Dinner Swarm** banner (`14 of 25 joined`).
2. **Swarm Detail Hero (`/swarm/hostel-b-dinner`):** Show the **5×5 Hive**, live countdown, **Swarm Meter** savings breakdown, and **Savings Ladder**. Say: *"Normal order, ~₹273. Swarm order right now, ₹168."*
3. **Join & Order:** Tap **Join the swarm**, add dishes from two **Swarm Picks** (e.g., Green Bowl + Biryani Junction), open **View cart** to show the side-by-side bill comparison, and tap **Pay and join swarm** (`1234` for verification OTP if testing `/verify`).
4. **Watch Tiers Unlock Live:** Tap the floating **Demo** button and press **+3 students join** twice. The Hive fills with animated bee circles, the active tier unlocks, and the final price drops.
5. **Fast-forward Cutoff & Refund:** Tap **Fast-forward (10s)** (or **Advance status**) to close the swarm. Show the automatic refund notice credited to **Swarm Cash** and the live tracker advancing to **At Drop Point**.
6. **Pickup & Collect (`/pickup/:orderId`):** Show the generated **QR code and 4-digit OTP**, tap **Mark as collected**, and finish on the **"Bag Collected! You saved ₹..."** screen with delivery rating chips.

---

## Key Assumptions

- Illustrative meal assumptions: ₹200 menu subtotal, normal Swiggy checkout ~₹272.98 (`5%` GST, `₹30` delivery + `18%` GST, `₹17.58` platform fee, `₹10` packaging).
- Food discount is capped at `₹60` per order; minimum food subtotal to join is `₹120`.
- Demo verification accepts any `.edu`, `.ac.in`, or `.edu.in` email with OTP `1234`.
- All persistence is local via `localStorage` (`swiggy-swarm-demo-v1`), working 100% offline with zero external API keys or real payments.
