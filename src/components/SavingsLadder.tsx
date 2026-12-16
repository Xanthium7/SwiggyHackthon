import React from 'react';
import { Check, Lock } from 'lucide-react';
import { TIERS } from '../data/tiers';
import { getTierForCount, swarmBill } from '../logic/pricing';

interface SavingsLadderProps {
  joined: number;
  sampleSubtotal?: number;
}

export const SavingsLadder: React.FC<SavingsLadderProps> = ({
  joined,
  sampleSubtotal = 200,
}) => {
  const activeTier = getTierForCount(joined);
  const activeIndex = TIERS.findIndex((t) => t.id === activeTier.id);

  return (
    <div
      className="rounded-2xl p-4 border"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
          Savings Ladder
        </h3>
        <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
          For a ₹{sampleSubtotal} meal
        </span>
      </div>

      <div className="space-y-2">
        {TIERS.map((tier, idx) => {
          const isCurrent = idx === activeIndex;
          const isUnlocked = idx < activeIndex;
          const isLocked = idx > activeIndex;
          const sample = swarmBill(sampleSubtotal, tier.min);

          return (
            <div
              key={tier.id}
              className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 border transition-all"
              style={{
                backgroundColor: isCurrent
                  ? 'var(--color-primary-soft)'
                  : isUnlocked
                  ? 'var(--color-green-soft)'
                  : 'var(--color-surface-muted)',
                borderColor: isCurrent
                  ? 'var(--color-primary)'
                  : isUnlocked
                  ? 'var(--color-green-border)'
                  : 'transparent',
                opacity: isLocked ? 0.65 : 1,
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold"
                  style={{
                    backgroundColor: isCurrent
                      ? 'var(--color-primary)'
                      : isUnlocked
                      ? 'var(--color-green)'
                      : 'var(--color-text-muted)',
                  }}
                >
                  {isUnlocked ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : isCurrent ? (
                    idx + 1
                  ) : (
                    <Lock className="w-3 h-3" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold truncate" style={{ color: 'var(--color-text)' }}>
                      {tier.max >= 999 ? `${tier.min}+ students` : `${tier.min}–${tier.max} students`}
                    </span>
                    {isCurrent && (
                      <span
                        className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: 'var(--color-primary)',
                          color: '#fff',
                        }}
                      >
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] truncate" style={{ color: 'var(--color-text-secondary)' }}>
                    {tier.feeBundle === 0 ? 'Free delivery & fees' : `₹${tier.feeBundle} fee bundle`} • {Math.round(tier.discountPct * 100)}% off
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p
                  className="text-sm font-extrabold tabular-nums"
                  style={{
                    color: isCurrent
                      ? 'var(--color-primary)'
                      : isUnlocked
                      ? 'var(--color-green)'
                      : 'var(--color-text)',
                  }}
                >
                  ₹{sample.total % 1 === 0 ? sample.total : sample.total.toFixed(2)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
