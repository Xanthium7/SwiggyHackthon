import { describe, expect, it } from 'vitest';
import { calculateSavings, getNextTier, getTierForCount, normalBill, swarmBill } from './pricing';

describe('swarmBill tier boundaries for a ₹200 meal', () => {
  it('calculates normal Swiggy bill accurately (~₹273)', () => {
    const normal = normalBill(200);
    expect(normal.gst).toBe(10);
    expect(normal.delivery).toBe(30);
    expect(normal.deliveryGst).toBe(5.4);
    expect(normal.platform).toBe(17.58);
    expect(normal.packaging).toBe(10);
    expect(normal.total).toBe(272.98);
  });

  it('handles Tier 1 boundary: 3 students -> ₹229.50', () => {
    const res = swarmBill(200, 3);
    expect(res.tier.id).toBe('tier-1');
    expect(res.fees).toBe(30);
    expect(res.discount).toBe(10);
    expect(res.gst).toBe(9.5);
    expect(res.total).toBe(229.5);
  });

  it('handles Tier 2 boundaries: 4 and 5 students -> ₹204', () => {
    for (const count of [4, 5]) {
      const res = swarmBill(200, count);
      expect(res.tier.id).toBe('tier-2');
      expect(res.fees).toBe(15);
      expect(res.discount).toBe(20);
      expect(res.gst).toBe(9);
      expect(res.total).toBe(204);
    }
  });

  it('handles Tier 3 boundaries: 6 and 9 students -> ₹178.50 (free delivery)', () => {
    for (const count of [6, 9]) {
      const res = swarmBill(200, count);
      expect(res.tier.id).toBe('tier-3');
      expect(res.fees).toBe(0);
      expect(res.discount).toBe(30);
      expect(res.gst).toBe(8.5);
      expect(res.total).toBe(178.5);
    }
  });

  it('handles Tier 4 boundaries: 10 and 15 students -> ₹168', () => {
    for (const count of [10, 15]) {
      const res = swarmBill(200, count);
      expect(res.tier.id).toBe('tier-4');
      expect(res.fees).toBe(0);
      expect(res.discount).toBe(40);
      expect(res.gst).toBe(8);
      expect(res.total).toBe(168);
    }
  });

  it('handles Tier 5 boundary: 16 and 25+ students -> ₹157.50', () => {
    for (const count of [16, 25, 30]) {
      const res = swarmBill(200, count);
      expect(res.tier.id).toBe('tier-5');
      expect(res.fees).toBe(0);
      expect(res.discount).toBe(50);
      expect(res.gst).toBe(7.5);
      expect(res.total).toBe(157.5);
    }
  });

  it('caps food discount at ₹60 per order even for large subtotals', () => {
    const res = swarmBill(500, 20);
    expect(res.discount).toBe(60);
    expect(res.foodAfter).toBe(440);
    expect(res.gst).toBe(22);
    expect(res.total).toBe(462);
  });

  it('computes next tier and savings cleanly', () => {
    expect(getTierForCount(14).id).toBe('tier-4');
    const next = getNextTier(14);
    expect(next.nextTier?.id).toBe('tier-5');
    expect(next.studentsNeeded).toBe(2);

    const savings = calculateSavings(200, 16);
    expect(savings.saved).toBe(115.48);
    expect(savings.savedPct).toBe(42);
  });
});
