import { Tier } from '../types';

export const MIN_FOOD_SUBTOTAL = 120;
export const MAX_FOOD_DISCOUNT = 60;
export const GST_FOOD = 0.05;
export const HIVE_GOAL = 25;

export const TIERS: Tier[] = [
  {
    id: 'tier-1',
    min: 1,
    max: 3,
    feeBundle: 30,
    discountPct: 0.05,
    label: 'Starter Swarm (1–3)',
    perks: '₹30 fee bundle • 5% off food',
  },
  {
    id: 'tier-2',
    min: 4,
    max: 5,
    feeBundle: 15,
    discountPct: 0.10,
    label: 'Warming Up (4–5)',
    perks: '₹15 fee bundle • 10% off food',
  },
  {
    id: 'tier-3',
    min: 6,
    max: 9,
    feeBundle: 0,
    discountPct: 0.15,
    label: 'Free Delivery Unlocked (6–9)',
    perks: '₹0 delivery & fees • 15% off food',
  },
  {
    id: 'tier-4',
    min: 10,
    max: 15,
    feeBundle: 0,
    discountPct: 0.20,
    label: 'Hostel Buzz (10–15)',
    perks: '₹0 fees • 20% off + brand sponsor',
  },
  {
    id: 'tier-5',
    min: 16,
    max: 999,
    feeBundle: 0,
    discountPct: 0.25,
    label: 'Mega Swarm (16+)',
    perks: '₹0 fees • Max 25% off food (up to ₹60)',
  },
];
