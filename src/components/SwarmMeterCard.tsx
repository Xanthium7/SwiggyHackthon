import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info } from 'lucide-react';
import { calculateSavings, getNextTier } from '../logic/pricing';
import { AnimatedNumber } from './AnimatedNumber';
import { ShadedBee } from './ShadedBee';

interface SwarmMeterCardProps {
  hostel: string;
  joined: number;
  goal?: number;
  sampleSubtotal?: number;
  isLive?: boolean;
}

function getMotivationMessage(joined: number, studentsNeeded: number, nextDiscountPct?: number) {
  if (joined < 4) {
    return `Buzzing start! ${4 - joined} more cut fees in half!`;
  }
  if (joined < 6) {
    return `So close! Just ${6 - joined} more unlock FREE delivery!`;
  }
  if (joined < 10) {
    return `Free delivery unlocked! ${studentsNeeded} more for ${nextDiscountPct}% OFF!`;
  }
  if (joined < 16) {
    return `You're on fire! Only ${studentsNeeded} more unlock ${nextDiscountPct}% OFF!`;
  }
  return `MEGA SWARM! Max 25% OFF + ₹0 fees unlocked!`;
}

/**
 * Swarm Meter card with Duolingo-style juicy green spring progress bar,
 * animated 3D-shaded motivation bee, and anchored encouragement speech bubble.
 */
export const SwarmMeterCard: React.FC<SwarmMeterCardProps> = ({
  hostel,
  joined,
  goal = 25,
  sampleSubtotal = 200,
  isLive = true,
}) => {
  const [showAssumptions, setShowAssumptions] = useState(false);
  const [beeMood, setBeeMood] = useState<'idle' | 'cheering'>('idle');
  const prevJoinedRef = useRef(joined);

  useEffect(() => {
    if (prevJoinedRef.current !== joined) {
      prevJoinedRef.current = joined;
      setBeeMood('cheering');
      const id = window.setTimeout(() => setBeeMood('idle'), 900);
      return () => window.clearTimeout(id);
    }
  }, [joined]);

  const { normal, swarm, saved, breakdown } = calculateSavings(sampleSubtotal, joined);
  const { nextTier, studentsNeeded } = getNextTier(joined);
  const progressPct = Math.min(100, Math.round((joined / goal) * 100));
  const motivationCopy = getMotivationMessage(
    joined,
    studentsNeeded,
    nextTier ? Math.round(nextTier.discountPct * 100) : undefined
  );

  return (
    <div
      className="rounded-2xl p-4 border transition-colors"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span
          className="text-xs font-extrabold uppercase tracking-wider"
          style={{ color: 'var(--color-text)' }}
        >
          {hostel.toUpperCase()} SWARM METER
        </span>
        <span
          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
          style={{
            backgroundColor: 'var(--color-green-soft)',
            color: 'var(--color-green)',
          }}
        >
          {isLive ? 'Live swarm' : 'Closed'}
        </span>
      </div>

      {/* Duolingo-style Motivation Bee + Speech Bubble */}
      <div className="flex items-center gap-3 mb-3.5">
        <div className="shrink-0">
          <ShadedBee
            facing={1}
            mood={beeMood}
            size={48}
            flapDuration={beeMood === 'cheering' ? 0.11 : 0.19}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={motivationCopy}
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: [0.92, 1.03, 1], opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="relative flex-1 rounded-2xl px-3.5 py-2.5 border-2"
            style={{
              backgroundColor: 'var(--color-surface-muted)',
              borderColor: 'var(--color-green-border)',
            }}
          >
            {/* Speech bubble anchor tail pointing toward the motivation bee */}
            <span
              aria-hidden="true"
              className="absolute -left-2 top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 border-l-2 border-b-2"
              style={{
                backgroundColor: 'var(--color-surface-muted)',
                borderColor: 'var(--color-green-border)',
              }}
            />
            <p className="text-xs font-extrabold leading-snug" style={{ color: 'var(--color-text)' }}>
              {motivationCopy}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Big count + label */}
      <div className="flex items-baseline justify-between mb-2">
        <div className="text-2xl font-extrabold font-display tabular-nums" style={{ color: 'var(--color-text)' }}>
          {joined > goal ? `${goal}+` : joined}{' '}
          <span className="text-lg font-bold" style={{ color: 'var(--color-text-secondary)' }}>
            / {goal}
          </span>
        </div>
        <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          Students joined
        </span>
      </div>

      {/* Pure Juicy Duolingo-Green Progress Bar with glossy highlight & spring overshoot */}
      <div
        className="w-full h-3.5 rounded-full overflow-hidden mb-1.5 p-0.5"
        style={{ backgroundColor: 'var(--color-surface-muted)' }}
        role="progressbar"
        aria-valuenow={Math.min(joined, goal)}
        aria-valuemin={0}
        aria-valuemax={goal}
      >
        <motion.div
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.45, ease: [0.175, 0.885, 0.32, 1.275] }}
          className="h-full rounded-full relative overflow-hidden"
          style={{
            background: 'linear-gradient(90deg, #1BA672 0%, #22C55E 65%, #58CC02 100%)',
          }}
        >
          {/* Duolingo glossy top shine */}
          <span
            aria-hidden="true"
            className="absolute top-0.5 left-1.5 right-1.5 h-1 rounded-full bg-white/35"
          />
        </motion.div>
      </div>

      <div className="flex justify-between text-[11px] font-medium mb-3.5" style={{ color: 'var(--color-text-secondary)' }}>
        <span className="tabular-nums">{joined} joined</span>
        <span className="tabular-nums">{goal} target</span>
      </div>

      <div className="swiggy-dotted-divider mb-3.5" />

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            Normal checkout
          </p>
          <p className="text-xl font-extrabold tabular-nums line-through decoration-1" style={{ color: 'var(--color-text-secondary)' }}>
            ₹{Math.round(normal.total)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            Your Swarm price
          </p>
          <p className="text-2xl font-extrabold tabular-nums" style={{ color: 'var(--color-green)' }}>
            <AnimatedNumber value={swarm.total} prefix="₹" decimals={swarm.total % 1 === 0 ? 0 : 2} />
          </p>
        </div>
      </div>

      <div
        className="rounded-xl p-3 mb-3"
        style={{
          backgroundColor: 'var(--color-surface-muted)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>
            You save on a ₹{sampleSubtotal} meal
          </span>
          <span className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--color-green)' }}>
            <AnimatedNumber value={saved} prefix="₹" decimals={0} />
          </span>
        </div>
        <p className="text-[11px] leading-relaxed tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
          ₹{Math.round(breakdown.restaurantOffer)} restaurant offer + ₹{Math.round(breakdown.swiggyCoupon)} Swiggy discount + ₹{Math.round(breakdown.deliveryAndFeeSaving)} delivery &amp; fee saving
          {breakdown.brandSponsor > 0 ? ` + ₹${Math.round(breakdown.brandSponsor)} sponsored offer` : ''}.
        </p>
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold" style={{ color: 'var(--color-text)' }}>
          {nextTier
            ? `${studentsNeeded} more student${studentsNeeded === 1 ? '' : 's'} unlock ${
                nextTier.feeBundle === 0 && joined < 6
                  ? 'free delivery!'
                  : `${Math.round(nextTier.discountPct * 100)}% off!`
              }`
            : 'Max Mega Swarm tier (25% off + ₹0 fees) unlocked!'}
        </p>
        <button
          type="button"
          onClick={() => setShowAssumptions((v) => !v)}
          className="p-1 rounded-full shrink-0 min-w-[28px] min-h-[28px] flex items-center justify-center"
          style={{ color: 'var(--color-text-secondary)' }}
          aria-label="Pricing assumptions info"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {showAssumptions && (
        <p
          className="mt-2 text-[11px] leading-relaxed p-2.5 rounded-lg"
          style={{
            backgroundColor: 'var(--color-primary-soft)',
            color: 'var(--color-text-secondary)',
          }}
        >
          Estimated assumptions: ₹200 menu meal, normal checkout ~₹273 (5% GST, ₹30 delivery + 18% GST, ₹17.58 platform fee, ₹10 packaging). Final tier price applies at cutoff; difference refunds to Swarm Cash.
        </p>
      )}
    </div>
  );
};
