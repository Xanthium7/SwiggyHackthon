import React from 'react';
import { Wallet } from 'lucide-react';
import { formatRupees, normalBill, swarmBill } from '../logic/pricing';
import { Order, Swarm } from '../types';

interface LivePriceStatusCardProps {
  order: Order;
  swarm: Swarm;
}

export const LivePriceStatusCard: React.FC<LivePriceStatusCardProps> = ({
  order,
  swarm,
}) => {
  const normal = normalBill(order.foodSubtotal);
  const liveBill = swarmBill(order.foodSubtotal, swarm.joined);
  const currentSwarmPrice = order.finalTotal ?? liveBill.total;
  const totalSavedVsNormal = Math.max(0, Math.round((normal.total - currentSwarmPrice) * 100) / 100);
  const priceDropRefund =
    order.refund ?? Math.max(0, Math.round((order.paidTotal - currentSwarmPrice) * 100) / 100);
  const isSettled = swarm.status !== 'OPEN';

  return (
    <div
      className="rounded-2xl p-4 border space-y-3"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
          Live Price &amp; Refund Status
        </h3>
        <span
          className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full tabular-nums"
          style={{
            backgroundColor: 'var(--color-green-soft)',
            color: 'var(--color-green)',
          }}
        >
          Saved {formatRupees(totalSavedVsNormal)}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div
          className="rounded-xl p-2.5 border"
          style={{
            backgroundColor: 'var(--color-surface-muted)',
            borderColor: 'var(--color-border)',
          }}
        >
          <p className="text-[10px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
            Actual Price
          </p>
          <p className="text-sm font-extrabold tabular-nums line-through mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            {formatRupees(normal.total)}
          </p>
        </div>

        <div
          className="rounded-xl p-2.5 border"
          style={{
            backgroundColor: 'var(--color-surface-muted)',
            borderColor: 'var(--color-border)',
          }}
        >
          <p className="text-[10px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
            You Paid
          </p>
          <p className="text-sm font-extrabold tabular-nums mt-0.5" style={{ color: 'var(--color-text)' }}>
            {formatRupees(order.paidTotal)}
          </p>
        </div>

        <div
          className="rounded-xl p-2.5 border"
          style={{
            backgroundColor: 'var(--color-green-soft)',
            borderColor: 'var(--color-green-border)',
          }}
        >
          <p className="text-[10px] font-bold" style={{ color: 'var(--color-green)' }}>
            {isSettled ? 'Final Price' : 'Live Price'}
          </p>
          <p className="text-sm font-extrabold tabular-nums mt-0.5" style={{ color: 'var(--color-green)' }}>
            {formatRupees(currentSwarmPrice)}
          </p>
        </div>
      </div>

      <div className="swiggy-dotted-divider pt-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold flex items-center gap-1.5" style={{ color: 'var(--color-text)' }}>
            <Wallet className="w-4 h-4 text-[#1BA672]" />
            {isSettled ? 'Refunded to Swarm Cash' : 'Pending Swarm Cash Refund'}
          </span>
          <span
            className="font-extrabold tabular-nums"
            style={{ color: priceDropRefund > 0 ? 'var(--color-green)' : 'var(--color-text-secondary)' }}
          >
            {priceDropRefund > 0 ? `+${formatRupees(priceDropRefund)}` : '₹0 so far'}
          </span>
        </div>

        <p
          className="text-[11px] leading-relaxed p-2.5 rounded-xl"
          style={{
            backgroundColor: 'var(--color-surface-muted)',
            color: 'var(--color-text-secondary)',
          }}
        >
          <strong>How refunds work:</strong>{' '}
          {isSettled
            ? `The batch locked at ${swarm.joined} students. Your ${formatRupees(priceDropRefund)} difference (${formatRupees(order.paidTotal)} paid − ${formatRupees(currentSwarmPrice)} final) was automatically credited to your Swarm Cash wallet.`
            : priceDropRefund > 0
            ? `Your price already dropped from ${formatRupees(order.paidTotal)} to ${formatRupees(currentSwarmPrice)}. At ${swarm.dropTimeLabel} dispatch, ${formatRupees(priceDropRefund)} (plus any further drops) auto-refunds to your Swarm Cash wallet.`
            : `When more students join before ${swarm.dropTimeLabel}, the final tier price drops and the difference (${formatRupees(order.paidTotal)} − final price) auto-refunds to your Swarm Cash wallet.`}
        </p>
      </div>
    </div>
  );
};
