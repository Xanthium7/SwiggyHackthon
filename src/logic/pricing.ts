import { GST_FOOD, MAX_FOOD_DISCOUNT, MIN_FOOD_SUBTOTAL, TIERS } from '../data/tiers';
import { Tier } from '../types';

export interface SwarmBillBreakdown {
  tier: Tier;
  foodSubtotal: number;
  discount: number;
  foodAfter: number;
  gst: number;
  fees: number;
  total: number;
}

export interface NormalBillBreakdown {
  foodSubtotal: number;
  gst: number;
  delivery: number;
  deliveryGst: number;
  platform: number;
  packaging: number;
  total: number;
}

export function getTierForCount(joined: number): Tier {
  const effectiveCount = Math.max(1, Math.floor(joined));
  return TIERS.find((t) => effectiveCount >= t.min && effectiveCount <= t.max) ?? TIERS[TIERS.length - 1];
}

export function getNextTier(joined: number): { nextTier: Tier | null; studentsNeeded: number } {
  const current = getTierForCount(joined);
  const idx = TIERS.findIndex((t) => t.id === current.id);
  if (idx === -1 || idx === TIERS.length - 1) {
    return { nextTier: null, studentsNeeded: 0 };
  }
  const nextTier = TIERS[idx + 1];
  return {
    nextTier,
    studentsNeeded: Math.max(0, nextTier.min - Math.floor(joined)),
  };
}

export function swarmBill(foodSubtotal: number, joined: number): SwarmBillBreakdown {
  const tier = getTierForCount(joined);
  const discount = Math.min(foodSubtotal * tier.discountPct, MAX_FOOD_DISCOUNT);
  const foodAfter = foodSubtotal - discount;
  const gst = foodAfter * GST_FOOD;
  const fees = tier.feeBundle; // already tax inclusive
  const total = foodAfter + gst + fees;

  return {
    tier,
    foodSubtotal,
    discount: round2(discount),
    foodAfter: round2(foodAfter),
    gst: round2(gst),
    fees: round2(fees),
    total: round2(total),
  };
}

export function normalBill(foodSubtotal: number): NormalBillBreakdown {
  const gst = foodSubtotal * GST_FOOD;
  const delivery = 30;
  const deliveryGst = delivery * 0.18;
  const platform = 17.58; // includes GST
  const packaging = 10;
  const total = foodSubtotal + gst + delivery + deliveryGst + platform + packaging;

  return {
    foodSubtotal,
    gst: round2(gst),
    delivery,
    deliveryGst: round2(deliveryGst),
    platform,
    packaging,
    total: round2(total),
  };
}

export function calculateSavings(foodSubtotal: number, joined: number) {
  const normal = normalBill(foodSubtotal);
  const swarm = swarmBill(foodSubtotal, joined);
  const saved = Math.max(0, round2(normal.total - swarm.total));
  const savedPct = normal.total > 0 ? Math.round((saved / normal.total) * 100) : 0;

  // Funding stack attribution for the savings breakdown card
  const restaurantOffer = round2(Math.min(swarm.discount, foodSubtotal * 0.15));
  const brandSponsor = joined >= 10 && swarm.discount > restaurantOffer ? Math.min(10, round2(swarm.discount - restaurantOffer)) : 0;
  const swiggyCoupon = Math.max(0, round2(swarm.discount - restaurantOffer - brandSponsor));
  const feeSaving = Math.max(
    0,
    round2(normal.delivery + normal.deliveryGst + normal.platform + normal.packaging - swarm.fees)
  );
  const gstSaving = Math.max(0, round2(normal.gst - swarm.gst));

  return {
    normal,
    swarm,
    saved,
    savedPct,
    breakdown: {
      restaurantOffer,
      swiggyCoupon,
      deliveryAndFeeSaving: round2(feeSaving + gstSaving),
      brandSponsor,
    },
  };
}

export function meetsMinOrder(foodSubtotal: number): boolean {
  return foodSubtotal >= MIN_FOOD_SUBTOTAL;
}

export function formatRupees(amount: number, showDecimalsIfNeeded = true): string {
  const rounded = round2(amount);
  if (!showDecimalsIfNeeded || Number.isInteger(rounded)) {
    return `₹${Math.round(rounded)}`;
  }
  return `₹${rounded.toFixed(2).replace(/\.00$/, '')}`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
