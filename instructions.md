# Build Brief: Swiggy Swarm (mobile web app)

Give this whole file to the LLM that will write the code. Attach the Swiggy design screenshots in the same message and label them (for example "Image 1: Swiggy home screen"). The LLM must treat the screenshots as the visual reference and this file as the product and logic specification.

---

## 0. Master prompt (paste this first)

> You are a senior product engineer and UI designer. Build a clickable, working mobile web prototype called **Swiggy Swarm**, following the brief below exactly. Copy the look and feel of the attached Swiggy screenshots (colors, type, spacing, card style, bottom navigation, buttons). Do not use real Swiggy logos or image assets; use a simple text wordmark and emoji or placeholder images. Build the screens in section 5, the logic in section 6 and the data in section 8. Work in the milestones in section 12 and tell me when each is done. When you finish, give me run instructions and a 90-second demo script.

---

## 1. Context

- **Event:** Swiggy "Food for Thought 2.0" case challenge. The submission needs a case deck and a **working prototype or MVP**.
- **Problem we fix:** Swiggy adds high delivery and service charges to every individual order. A student paying for a ₹200 meal often ends up paying about ₹270 after delivery fee, platform fee, packaging and GST.
- **Idea:** **Swiggy Swarm** is a student-only group order. Swiggy opens one scheduled delivery run per hostel per time slot. Students join, order from 2-3 featured restaurants that sit close together, and pay their own share. At the cutoff all orders go out as one batch to one drop point. **The more students join, the bigger the discount and the lower the fees**, down to zero delivery charges from 6 students onward.
- **Tagline:** "The bigger the swarm, the smaller the bill."
- **Core principle:** Batch the delivery, not the food. Each student still gets their own labeled bag, so nobody splits food or money afterward.

## 2. Existing Swiggy features to differentiate from

Swiggy already has **Group Ordering** (a shared cart link, up to 40 people, one person pays) and **multi-restaurant ordering** (up to 5 restaurants, one checkout, one platform fee). Swarm is different because it is scheduled, hostel-wide, asynchronous, pays per student, and unlocks **bigger discounts as more people join**. Mention this difference in the About screen.

## 3. Tech stack (choose one, default to A)

**A. React + Vite + TypeScript + Tailwind CSS** (recommended). Use `framer-motion` for animation, `zustand` for state and `react-router-dom` for routing. No backend; all data is mocked in `/src/data`. Persist state in `localStorage` so a refresh does not reset the demo.

**B. Single HTML file** with vanilla JS, if only a quick demo is needed.

Requirements for both:
- Mobile first at **390 x 844**. On desktop, center the app in a phone-width frame (max width 430px).
- Works offline once loaded. No API keys.
- Light and dark theme support using CSS variables.
- Deployable to Vercel or Netlify with one command.

## 4. Design system (extract from the screenshots)

Before coding, study the attached images and write down a short token list. If the images are unclear, use these defaults:

| Token | Default |
|---|---|
| Primary orange | `#FC8019` |
| Primary text | `#1B1B1B` |
| Secondary text | `#686B78` |
| Background | `#F1F1F6` (cards on white) |
| Success green | `#1BA672` |
| Card radius | 12-16px, soft shadow or 1px border |
| Button | Full width, 12px radius, 16px bold label |
| Font | Closest free match to the screenshots, for example Inter or Nunito Sans |

Components to build once and reuse: top app bar with location, bottom nav (Home, Swarm, Orders, Profile), restaurant card, menu item row with ADD button and quantity stepper, chip, progress bar, bottom sheet, toast, sticky CTA bar, status stepper, QR block.

**The one signature visual: the Hive.** A 5 x 5 grid of circles. Each joined student fills a circle in orange with a bee emoji, and the current user's circle has a ring. Filling a circle plays a short scale animation. Reaching a new tier plays a brief confetti or pulse animation and a toast ("Tier unlocked: free delivery").

## 5. Screens (windows) to build

Use routes in brackets. Every screen must work at 390px wide.

### 5.1 Splash and onboarding `[/]`
- Wordmark "Swiggy Swarm" with a bee, tagline, "Get started" button.
- 3 swipeable cards: "Order together", "Watch the meter fill", "Collect your own bag".

### 5.2 Student verification `[/verify]`
- Input for college email (accept any `.edu`, `.ac.in` or `.edu.in` domain; show an error otherwise).
- "Send OTP", then a 4-box OTP input (accept `1234` as the demo code).
- Pick college and hostel from dropdowns (mock data). Success state: "You are a verified student".

### 5.3 Home `[/home]`
- Mimic the Swiggy home layout from the screenshots: location bar, search, category chips.
- A prominent **Swarm banner card**: "Hostel B dinner swarm closes in 02:14:00, 14 of 25 joined", with the mini hive and a "Join" button.
- A "You saved ₹X with Swarm" tile once the user has an order.

### 5.4 Swarm detail `[/swarm/:id]` (the hero screen)
- Header: hostel, slot ("Dinner, drops at 8:30 PM"), countdown that updates every second.
- The **Hive** with "14 of 25 students in".
- **Savings ladder**: a vertical list of the 5 tiers (section 6.1). The current tier is highlighted, locked tiers are dimmed, and the text "6 more students unlock free delivery" is shown.
- **Price preview card**: "A ₹200 meal costs about ₹273 on a normal order. In this swarm it costs ₹X right now." Show both numbers with a strikethrough on the old one.
- **Swarm Picks**: 3 restaurant chips with cuisine (Veg, Non-veg, Chinese) and the note "All three on the same food street, so one rider collects everything."
- Sticky CTA: "Join the swarm". After joining, it changes to "Invite friends" which opens a share sheet (copy link, WhatsApp text).

### 5.5 Restaurant list `[/swarm/:id/restaurants]`
- Three cards with name, cuisine tags, rating, "Ready before 8:30 PM", and the distance cluster label ("Food Street, 3 min apart").

### 5.6 Menu `[/swarm/:id/restaurant/:rid]`
- Item list with veg or non-veg dot, price, ADD button and stepper. Sticky cart bar at the bottom: "2 items, ₹X, View cart".
- Users may add items from more than one Swarm Pick into the same cart.

### 5.7 Cart and bill `[/cart]`
- Item lines.
- **Side-by-side bill comparison** (the persuasive part): left column "Normal Swiggy order", right column "Swarm order", with rows: Food, GST on food, Delivery fee, Platform fee, Packaging, GST on fees, **Total**. Show the saving in a green pill: "You save ₹115 (42%)".
- Note: "If more students join, your price drops and the difference is refunded automatically."
- CTA: "Pay and join swarm".

### 5.8 Payment `[/pay]`
- Mock payment sheet with UPI, card and Swarm Cash balance. A fake 2-second processing state, then success.

### 5.9 Swarm joined `[/joined/:orderId]`
- Success animation, the hive with the user's circle ringed, the QR code and a 4-digit OTP for pickup, and the "What happens next" 4-step list.
- Buttons: "Invite friends", "Track swarm".

### 5.10 Live tracker `[/track/:orderId]`
- A status stepper driven by the swarm state machine (section 7): Open, Closed, Cooking, Picked up, At Drop Point, Collected.
- A simple map-less progress visual (a line with a bike icon moving along it), ETA text, and the rider's name (mock).
- Final tier banner: "Swarm closed with 22 students. You paid ₹X and got ₹Y refunded."

### 5.11 Pickup `[/pickup/:orderId]`
- Large QR and OTP, the drop point name ("Hostel B gate"), and a "Mark as collected" button that shows a thank-you and the rating prompt.

### 5.12 Orders `[/orders]`
- List of past and active swarm orders with status and savings.

### 5.13 Profile and wallet `[/profile]`
- Verified student badge, college and hostel, total saved, **Swarm Cash** balance (refunds and referral rewards), referral code.

### 5.14 Demo control panel `[/demo]` (essential for judges)
Floating button on every screen opens a bottom sheet with:
- "+3 students join" and "+1 student join" buttons.
- "Fast-forward to close" (sets the countdown to 10 seconds).
- "Advance swarm status".
- "Reset demo".
This lets a judge watch the hive fill and the price drop live.

### 5.15 Admin and restaurant views (optional, build last)
- `/admin`: Swiggy ops dashboard to create a swarm (hostel, slot, minimum size), pick restaurants (must be from one cluster and cover veg, non-veg and Chinese), and see the projected batch and the **funding stack** (section 6.3).
- `/restaurant`: partner view showing the incoming batch ("21 orders, ready by 8:15 PM") with item totals to cook.

## 6. Business logic (implement exactly)

### 6.1 Savings ladder (price for a ₹200 menu meal, all in)

| Students joined | Delivery, platform and packaging fees | Food discount | Student pays | Saves vs normal ₹273 |
|---|---|---|---|---|
| 1-3 | ₹30 combined | 5% | ₹229.50 | ₹43.50 |
| 4-5 | ₹15 combined | 10% | ₹204 | ₹69 |
| 6-9 | ₹0 (free delivery) | 15% | ₹178.50 | ₹94.50 |
| 10-15 | ₹0 | 20% | ₹168 | ₹105 |
| 16 or more | ₹0 | 25% | ₹157.50 | ₹115.50 |

Rules:
- Tier is chosen from the **current number of joined students**.
- Student pays at the current tier. At close, the final tier applies to everyone, and **the difference is refunded to Swarm Cash**.
- Food discount is a percentage of the food subtotal, **capped at ₹60 per order**. Minimum food subtotal to join is ₹120.
- Hive goal is 25 circles. If more than 25 join, keep counting but show "25+".

### 6.2 Price calculation

```ts
const GST_FOOD = 0.05;

function swarmBill(foodSubtotal: number, joined: number) {
  const tier = TIERS.find(t => joined >= t.min && joined <= t.max)!;
  const discount = Math.min(foodSubtotal * tier.discountPct, 60);
  const foodAfter = foodSubtotal - discount;
  const gst = foodAfter * GST_FOOD;
  const fees = tier.feeBundle;            // already tax inclusive
  return { discount, foodAfter, gst, fees, total: foodAfter + gst + fees };
}

// Typical normal Swiggy bill used only for the comparison column
function normalBill(foodSubtotal: number) {
  const gst = foodSubtotal * GST_FOOD;
  const delivery = 30, deliveryGst = delivery * 0.18;
  const platform = 17.58;                 // includes GST
  const packaging = 10;
  return { gst, delivery, deliveryGst, platform, packaging,
           total: foodSubtotal + gst + delivery + deliveryGst + platform + packaging };
}
```

For a ₹200 order, `normalBill` gives about ₹273 and `swarmBill` at 16 or more students gives ₹157.50. Show these as "estimated, assumptions" in a small info tooltip.

### 6.3 Who funds the discount (show in the admin screen)

For each ₹200 order at the top tier (₹50 discount):
- **Restaurant:** 15% batch discount (₹30), in return for guaranteed prepaid volume, a planned cooking window and featured placement.
- **Brand sponsor:** ₹10 per order from 10 students and above (sampling or coupon spend by a snack or beverage brand).
- **Swiggy:** the remaining ₹10 per order, paid from savings.

Why Swiggy can afford waiving the fees: batching cuts rider cost per order from roughly ₹55 to about ₹12 (one trip of up to 10 orders at about ₹120), which offsets the delivery and platform fees given up.

Swiggy revenue per order is 20% commission on the food the student pays plus a 5% Swarm Pick fee from the restaurant. Cost lines per swarm are rider trips (₹120 per 10 orders), 2% payment processing, ₹100 campus coordinator, ₹5 per student incentives, and the Swiggy-funded discount. Show an illustrative result in the admin screen: about ₹60 profit at 8 students, about ₹100 at 20 and about ₹290 at 40.

### 6.4 Restaurant selection rule (admin and mock data)
1. Restaurants must be within one cluster (same food street).
2. The set of 2-3 must cover veg, non-veg and Chinese.
3. Within those rules rank by trending score and rating.
4. Paid priority only reorders restaurants inside the cluster and cuisine rules.

### 6.5 Cancellations and edge cases
- Swarm below 4 students at close: runs at the lowest tier price, or is cancelled with a full refund if below 3 (configurable).
- Restaurant declines: students from that restaurant get a full refund or a swap offer.
- Student misses pickup: bag held 30 minutes at the drop point, then marked unclaimed.
- Block joining after the cutoff; show "Swarm closed, join the next one".

## 7. Swarm state machine

`OPEN -> LOCKED -> COOKING -> PICKED_UP -> AT_DROP_POINT -> COMPLETED`

Failure path: `OPEN -> FAILED -> REFUNDED`.

- `OPEN`: students can join and edit carts.
- `LOCKED`: at 8:30 PM the final tier is computed and refunds issued.
- Demo timing: each later state advances automatically after 10-20 seconds in demo mode, or on the "Advance swarm status" button.

## 8. Data model and mock data

```ts
type Tier = { min: number; max: number; feeBundle: number; discountPct: number; label: string };
type Restaurant = { id: string; name: string; cuisine: 'Veg'|'Non-veg'|'Chinese'; rating: number; cluster: string; items: MenuItem[] };
type MenuItem = { id: string; name: string; price: number; veg: boolean };
type Swarm = { id: string; hostel: string; slotLabel: string; closesAt: number; goal: 25; joined: number; restaurants: string[]; status: SwarmStatus };
type Order = { id: string; swarmId: string; lines: { itemId: string; qty: number }[]; paidTotal: number; finalTotal?: number; refund?: number; qrCode: string; otp: string; status: string };
type Student = { name: string; email: string; college: string; hostel: string; swarmCash: number; totalSaved: number };
```

Mock data to include:
- 1 college and 3 hostels ("Hostel A", "Hostel B", "Hostel C").
- 3 restaurants in one cluster ("Food Street"): **Green Bowl** (Veg, North Indian), **Biryani Junction** (Non-veg, Hyderabadi), **Wok and Roll** (Chinese, street style), each with 6-8 items priced ₹120-₹250.
- A swarm for Hostel B, dinner at 8:30 PM, starting with 14 students joined and 2 hours 14 minutes left.
- 20 dummy student names for the hive.

## 9. Interactions and animation details
- Countdown ticks every second and turns orange then red in the last 10 minutes.
- Price preview and savings numbers animate (count up or down) when the tier changes.
- Joining plays a hive fill animation, haptic-style button press scale, and a toast.
- Every state needs a loading, empty and error version (no network, swarm closed, empty cart).
- Honor `prefers-reduced-motion`.

## 10. Accessibility and quality
- Minimum tap target 44px, text contrast at least 4.5:1, visible focus rings.
- Labels on all inputs, `aria-label` on icon buttons and on the hive ("14 of 25 students joined").
- No layout shift when numbers change (use tabular numbers).
- No console errors. Keep the bundle small.

## 11. Suggested folder structure

```
src/
  main.tsx, App.tsx, routes.tsx
  data/ restaurants.ts, swarm.ts, tiers.ts
  store/ useSwarmStore.ts          // joined count, cart, order, status, demo controls
  logic/ pricing.ts, tiers.ts, stateMachine.ts
  components/ Hive.tsx, SavingsLadder.tsx, BillCompare.tsx, StatusStepper.tsx, QrBlock.tsx, BottomNav.tsx, DemoPanel.tsx
  screens/ Splash, Verify, Home, SwarmDetail, Restaurants, Menu, Cart, Pay, Joined, Track, Pickup, Orders, Profile, Admin, Restaurant
  styles/ tokens.css
```

## 12. Build order (ask the LLM to report after each milestone)

1. Design tokens and shared components copied from the screenshots (app bar, bottom nav, cards, buttons).
2. Mock data, pricing logic and unit tests for `swarmBill` at every tier boundary (3, 4, 5, 6, 9, 10, 15, 16).
3. Swarm detail screen with Hive, countdown, savings ladder and the demo panel.
4. Restaurants, menu and cart with the side-by-side bill comparison.
5. Payment, joined screen with QR and OTP, and refunds on close.
6. Live tracker, pickup and orders.
7. Onboarding, verification and profile.
8. Admin and restaurant views, polish and animations.
9. Responsive and accessibility pass, README with run steps.

## 13. Acceptance checklist
- [ ] Pressing "+3 students" visibly fills the hive and changes the tier and the price in under 300 ms.
- [ ] At 6 students the delivery and fees line shows "Free".
- [ ] A ₹200 order shows about ₹273 normal vs ₹157.50 at 16 or more students.
- [ ] Closing the swarm at a higher tier produces a refund in Swarm Cash.
- [ ] QR and OTP appear after joining and on the pickup screen.
- [ ] Layout is correct at 360, 390 and 430px wide.
- [ ] A new person can complete the whole flow in under 90 seconds.

## 14. 90-second demo script (include in README)
1. Open Home and tap the Swarm banner.
2. On Swarm detail show the hive, countdown and savings ladder. Say: "Normal order, ₹273. Swarm order right now, ₹179."
3. Join: pick food from two Swarm Picks, open the bill comparison, pay.
4. Open the demo panel and press "+3 students" twice. The hive fills, a tier unlocks, the price drops.
5. Press "Fast-forward to close". Show the refund notice and the tracker moving to "At Drop Point".
6. Open Pickup, show the QR and tap "Collected". End on the "You saved ₹115" screen.

## 15. Things the LLM must not do
- Do not use real Swiggy logos, fonts or image files. Match the style only.
- Do not add a real backend, payments or maps for the prototype.
- Do not invent extra features. If something is unclear, make a simple choice and list the assumption at the end.
- Do not hard-code the demo values inside components; keep them in `/data` and `/logic`.

## 16. Notes for the person using this brief
- Paste the screenshots with short labels, and ask the LLM to first reply with a summary of the design tokens it extracted from them, then approve it before it codes.
- All money values are illustrative assumptions (₹200 meal, ₹273 normal bill, ₹120 per rider trip, 20% commission). Replace them with real Swiggy data if you have it.