import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Info, Minus, Plus, ShieldCheck, ShoppingBag } from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { FlowStepper } from '../components/FlowStepper';
import { TopBar } from '../components/TopBar';
import { VegBadge } from '../components/VegBadge';
import { RESTAURANTS } from '../data/restaurants';
import { MIN_FOOD_SUBTOTAL } from '../data/tiers';
import { calculateSavings, formatRupees, meetsMinOrder } from '../logic/pricing';
import { useSwarmStore } from '../store/useSwarmStore';

export const CartScreen: React.FC = () => {
  const navigate = useNavigate();
  const { swarm, cart, addToCart, decrementFromCart } = useSwarmStore();
  const [showTooltip, setShowTooltip] = useState(false);

  const allItems = RESTAURANTS.flatMap((r) =>
    r.items.map((item) => ({ ...item, restaurantName: r.name }))
  );
  const cartLines = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([itemId, qty]) => {
      const item = allItems.find((i) => i.id === itemId);
      return item ? { ...item, qty } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const foodSubtotal = cartLines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const { normal, swarm: sBill, saved, savedPct } = calculateSavings(foodSubtotal, swarm.joined);
  const minOk = meetsMinOrder(foodSubtotal);
  const isClosed = swarm.status !== 'OPEN';

  return (
    <div className="min-h-screen flex flex-col pb-28">
      <TopBar
        title="Order Details & Bill"
        subtitle={`${swarm.hostel} ${swarm.slotLabel} • ${swarm.joined} students in`}
        showBack
      />
      <FlowStepper currentStep={3} />

      {cartLines.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}
          >
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-extrabold font-display mb-1" style={{ color: 'var(--color-text)' }}>
            Your swarm cart is empty
          </h2>
          <p className="text-xs mb-5 max-w-[260px]" style={{ color: 'var(--color-text-secondary)' }}>
            Add meals from Green Bowl, Biryani Junction, or Wok and Roll to unlock swarm savings.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/swarm/${swarm.id}/restaurants`)}
            className="px-6 py-3 rounded-xl font-extrabold text-sm text-white min-h-[48px]"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Browse Swarm Picks
          </button>
        </div>
      ) : (
        <div className="p-4 space-y-4">
          {/* Green Coupon/Swarm savings pill matching Image 2 */}
          <div
            className="rounded-2xl px-4 py-3 flex items-center justify-between text-white"
            style={{ backgroundColor: 'var(--color-green)' }}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-extrabold text-xs">
                %
              </span>
              <span className="text-xs font-extrabold">
                You save <AnimatedNumber value={saved} prefix="₹" /> ({savedPct}%) with Swarm!
              </span>
            </div>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          </div>

          {/* ORDER DETAILS card matching Image 2 */}
          <div
            className="rounded-2xl p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                ORDER DETAILS
              </span>
              <button
                type="button"
                onClick={() => navigate(`/swarm/${swarm.id}/restaurants`)}
                className="text-xs font-extrabold"
                style={{ color: 'var(--color-primary)' }}
              >
                + Add more
              </button>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--color-divider)' }}>
              {cartLines.map((line) => (
                <div key={line.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <VegBadge veg={line.veg} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate" style={{ color: 'var(--color-text)' }}>
                        {line.name}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                        {line.restaurantName} • ₹{line.price}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div
                      className="px-1.5 py-1 rounded-lg border flex items-center gap-2"
                      style={{
                        backgroundColor: 'var(--color-surface-muted)',
                        borderColor: 'var(--color-border)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => decrementFromCart(line.id)}
                        aria-label={`Decrease ${line.name}`}
                        className="w-6 h-6 flex items-center justify-center"
                        style={{ color: 'var(--color-green)' }}
                      >
                        <Minus className="w-3 h-3" strokeWidth={3} />
                      </button>
                      <span className="text-xs font-extrabold tabular-nums w-4 text-center" style={{ color: 'var(--color-text)' }}>
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(line.id)}
                        aria-label={`Increase ${line.name}`}
                        className="w-6 h-6 flex items-center justify-center"
                        style={{ color: 'var(--color-green)' }}
                      >
                        <Plus className="w-3 h-3" strokeWidth={3} />
                      </button>
                    </div>
                    <span className="text-xs font-extrabold tabular-nums w-12 text-right" style={{ color: 'var(--color-text)' }}>
                      ₹{line.price * line.qty}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Minimum order guard */}
          {!minOk && (
            <div
              role="alert"
              className="rounded-xl p-3 border text-xs font-bold flex items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--color-danger-soft)',
                borderColor: 'var(--color-danger)',
                color: 'var(--color-danger)',
              }}
            >
              <span>
                Add ₹{MIN_FOOD_SUBTOTAL - foodSubtotal} more to reach the ₹{MIN_FOOD_SUBTOTAL} minimum food subtotal to join this swarm.
              </span>
              <button
                type="button"
                onClick={() => navigate(`/swarm/${swarm.id}/restaurants`)}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold text-white shrink-0"
                style={{ backgroundColor: 'var(--color-danger)' }}
              >
                Add items
              </button>
            </div>
          )}

          {/* Side-by-side Bill Comparison (Section 5.7) */}
          <div
            className="rounded-2xl p-4 border"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                Bill Comparison
              </h2>
              <button
                type="button"
                onClick={() => setShowTooltip((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                <Info className="w-3.5 h-3.5" />
                Assumptions
              </button>
            </div>

            {showTooltip && (
              <p
                className="text-[11px] leading-relaxed p-2.5 rounded-xl mb-3"
                style={{
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                Estimated normal Swiggy checkout assumptions: 5% food GST, ₹30 delivery + 18% GST, ₹17.58 platform fee, ₹10 packaging.
              </p>
            )}

            <div className="grid grid-cols-12 text-[11px] font-extrabold uppercase tracking-wider pb-2 border-b" style={{ borderColor: 'var(--color-divider)' }}>
              <span className="col-span-5" style={{ color: 'var(--color-text-secondary)' }}>
                Item
              </span>
              <span className="col-span-3 text-right" style={{ color: 'var(--color-text-secondary)' }}>
                Normal
              </span>
              <span className="col-span-4 text-right" style={{ color: 'var(--color-green)' }}>
                Swarm
              </span>
            </div>

            <div className="divide-y text-xs tabular-nums" style={{ borderColor: 'var(--color-divider)' }}>
              {[
                {
                  label: 'Food subtotal',
                  n: formatRupees(normal.foodSubtotal),
                  s: formatRupees(sBill.foodSubtotal),
                },
                {
                  label: `Swarm discount (${Math.round(sBill.tier.discountPct * 100)}%)`,
                  n: '—',
                  s: `-${formatRupees(sBill.discount)}`,
                  highlightGreen: true,
                },
                {
                  label: 'GST on food (5%)',
                  n: formatRupees(normal.gst),
                  s: formatRupees(sBill.gst),
                },
                {
                  label: 'Delivery fee',
                  n: formatRupees(normal.delivery),
                  s: sBill.fees === 0 ? 'Free' : formatRupees(sBill.fees),
                  highlightGreen: sBill.fees === 0,
                },
                {
                  label: 'Platform fee',
                  n: formatRupees(normal.platform),
                  s: sBill.fees === 0 ? 'Free' : 'Included',
                  highlightGreen: sBill.fees === 0,
                },
                {
                  label: 'Packaging',
                  n: formatRupees(normal.packaging),
                  s: sBill.fees === 0 ? 'Free' : 'Included',
                  highlightGreen: sBill.fees === 0,
                },
                {
                  label: 'GST on fees',
                  n: formatRupees(normal.deliveryGst),
                  s: '₹0',
                  highlightGreen: true,
                },
              ].map((row) => (
                <div key={row.label} className="grid grid-cols-12 py-2.5 items-center">
                  <span className="col-span-5 font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                    {row.label}
                  </span>
                  <span className="col-span-3 text-right font-semibold line-through opacity-75" style={{ color: 'var(--color-text-secondary)' }}>
                    {row.n}
                  </span>
                  <span
                    className="col-span-4 text-right font-extrabold"
                    style={{ color: row.highlightGreen ? 'var(--color-green)' : 'var(--color-text)' }}
                  >
                    {row.s}
                  </span>
                </div>
              ))}

              <div className="grid grid-cols-12 pt-3 items-center text-sm font-extrabold">
                <span className="col-span-5" style={{ color: 'var(--color-text)' }}>
                  Total
                </span>
                <span className="col-span-3 text-right line-through opacity-70" style={{ color: 'var(--color-text-secondary)' }}>
                  {formatRupees(normal.total)}
                </span>
                <span className="col-span-4 text-right text-base" style={{ color: 'var(--color-green)' }}>
                  {formatRupees(sBill.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Automatic refund promise */}
          <div
            className="rounded-2xl p-3.5 border flex items-start gap-2.5"
            style={{
              backgroundColor: 'var(--color-primary-soft)',
              borderColor: 'var(--color-primary-border)',
            }}
          >
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#1BA672]" />
            <p className="text-xs font-medium leading-relaxed" style={{ color: 'var(--color-text)' }}>
              If more students join before {swarm.dropTimeLabel}, your price drops automatically and the difference is refunded to <strong>Swarm Cash</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Sticky Pay CTA */}
      {cartLines.length > 0 && (
        <div
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 border-t z-20"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <button
            type="button"
            disabled={!minOk || isClosed}
            onClick={() => navigate('/pay')}
            className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white flex items-center justify-center justify-between min-h-[48px] disabled:opacity-50 active:scale-[0.98] transition-transform"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <span>{isClosed ? 'Swarm closed' : 'Pay and join swarm'}</span>
            <span className="tabular-nums">{formatRupees(sBill.total)}</span>
          </button>
        </div>
      )}
    </div>
  );
};
