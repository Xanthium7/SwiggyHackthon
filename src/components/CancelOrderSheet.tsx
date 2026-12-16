import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { formatRupees } from '../logic/pricing';
import { useSwarmStore } from '../store/useSwarmStore';
import { Order } from '../types';

interface CancelOrderSheetProps {
  order: Order | null;
  onClose: () => void;
  onCancelled?: () => void;
}

const CANCEL_REASONS = [
  'Want to edit or add different items',
  'Hostel delivery time is too late',
  'Ordered by mistake',
  'Found another plan with friends',
];

export const CancelOrderSheet: React.FC<CancelOrderSheetProps> = ({
  order,
  onClose,
  onCancelled,
}) => {
  const { swarm, cancelOrder } = useSwarmStore();
  const [reason, setReason] = useState(CANCEL_REASONS[0]);

  if (!order) return null;

  const isCookingOrLater =
    swarm.status === 'COOKING' ||
    swarm.status === 'PICKED_UP' ||
    swarm.status === 'AT_DROP_POINT';
  const paidAmount = order.finalTotal ?? order.paidTotal;
  const refundAmount = isCookingOrLater
    ? Math.round(paidAmount * 50) / 100
    : paidAmount;

  const handleConfirm = () => {
    cancelOrder(order.id, reason);
    onClose();
    onCancelled?.();
  };

  return (
    <AnimatePresence>
      {order && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 260 }}
            dragElastic={0.15}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90) onClose();
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Opt out of Swarm and cancel order"
            className="relative w-full max-w-[430px] rounded-t-3xl p-5 pb-7 border-t"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-float)',
            }}
          >
            <div className="w-10 h-1.5 rounded-full mx-auto mb-3" style={{ backgroundColor: 'var(--color-border)' }} />

            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-base font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                  Opt out of Swarm?
                </h2>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  Order {order.id} • {order.hostel}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cancel order sheet"
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Swiggy-style cancellation fee / instant refund banner */}
            <div
              className="rounded-2xl p-3.5 border mb-4 flex items-start gap-2.5"
              style={{
                backgroundColor: isCookingOrLater
                  ? 'var(--color-danger-soft)'
                  : 'var(--color-green-soft)',
                borderColor: isCookingOrLater
                  ? 'var(--color-danger)'
                  : 'var(--color-green-border)',
              }}
            >
              {isCookingOrLater ? (
                <AlertCircle className="w-4 h-4 text-[#E23744] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#1BA672] shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-xs font-extrabold" style={{ color: 'var(--color-text)' }}>
                  {isCookingOrLater
                    ? `Kitchen started cooking — 50% refund (${formatRupees(refundAmount)})`
                    : `100% Free Cancellation — ${formatRupees(refundAmount)} instant refund`}
                </p>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                  {isCookingOrLater
                    ? 'A 50% fee covers Food Street prep already underway.'
                    : 'Your spot leaves the Hive and your full amount returns to Swarm Cash immediately.'}
                </p>
              </div>
            </div>

            {/* Swiggy radio reason selector */}
            <p className="text-[11px] font-extrabold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Tell us why (optional)
            </p>
            <div className="space-y-2 mb-5">
              {CANCEL_REASONS.map((item) => {
                const selected = reason === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setReason(item)}
                    className="w-full px-3.5 py-2.5 rounded-xl border flex items-center gap-2.5 text-left text-xs font-semibold min-h-[42px]"
                    style={{
                      backgroundColor: selected ? 'var(--color-primary-soft)' : 'var(--color-surface-muted)',
                      borderColor: selected ? 'var(--color-primary)' : 'var(--color-border)',
                      color: 'var(--color-text)',
                    }}
                  >
                    <span
                      className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                      style={{
                        borderColor: selected ? 'var(--color-primary)' : 'var(--color-text-muted)',
                      }}
                    >
                      {selected && (
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: 'var(--color-primary)' }}
                        />
                      )}
                    </span>
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>

            {/* Swiggy keep vs confirm opt-out action row */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="py-3.5 px-4 rounded-xl text-sm font-extrabold text-white min-h-[48px]"
                style={{
                  background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 100%)',
                }}
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="py-3.5 px-4 rounded-xl text-sm font-extrabold border min-h-[48px]"
                style={{
                  backgroundColor: 'var(--color-danger-soft)',
                  borderColor: 'var(--color-danger)',
                  color: 'var(--color-danger)',
                }}
              >
                Opt Out &amp; Refund
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
