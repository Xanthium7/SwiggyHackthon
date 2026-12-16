import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, Lock, MapPin, Navigation, Package, Utensils } from 'lucide-react';
import { FlowStepper } from '../components/FlowStepper';
import { QrBlock } from '../components/QrBlock';
import { TopBar } from '../components/TopBar';
import { formatRupees } from '../logic/pricing';
import { getStatusMeta } from '../logic/stateMachine';
import { useSwarmStore } from '../store/useSwarmStore';

const RATING_FACES = [
  { score: 1, emoji: '😠', label: 'Bad' },
  { score: 2, emoji: '🙁', label: 'Poor' },
  { score: 3, emoji: '😐', label: 'Okay' },
  { score: 4, emoji: '😊', label: 'Good' },
  { score: 5, emoji: '🤩', label: 'Loved it' },
];

const FEEDBACK_CHIPS = [
  { id: 'Taste', label: 'Taste', icon: Utensils },
  { id: 'Packaging', label: 'Packaging', icon: Package },
  { id: 'Delivery time', label: 'Delivery time', icon: Clock },
];

export const PickupScreen: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { orders, swarm, collectOrder, rateOrder, student } = useSwarmStore();

  const order = orders.find((o) => o.id === orderId) ?? orders[0];
  const [rating, setRating] = useState<number>(order?.rating ?? 5);
  const [selectedIssues, setSelectedIssues] = useState<string[]>(order?.feedbackIssues ?? []);
  const [submittedRating, setSubmittedRating] = useState(Boolean(order?.rating));

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopBar title="Pickup Pass" showBack />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <p className="text-sm font-bold mb-3">No pickup order found.</p>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="px-5 py-3 rounded-xl font-extrabold text-sm text-white"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const finalPaid = order.finalTotal ?? order.paidTotal;
  const savedTotal = Math.round(student.totalSaved);
  const hasArrived =
    swarm.status === 'AT_DROP_POINT' ||
    swarm.status === 'COMPLETED' ||
    Boolean(order.collected);
  const statusMeta = getStatusMeta(swarm.status);

  const toggleIssue = (id: string) => {
    setSelectedIssues((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen flex flex-col pb-28">
      <TopBar title="Pickup Pass" subtitle={`${order.dropPoint} • ${order.id}`} showBack />
      <FlowStepper currentStep={4} />

      <div className="p-4 space-y-4">
        {!hasArrived ? (
          /* QR is gated until rider arrives at drop point */
          <div
            className="rounded-2xl p-6 border text-center space-y-4"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
              style={{
                backgroundColor: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
              }}
            >
              <Lock className="w-8 h-8" />
            </div>
            <div>
              <span
                className="inline-block text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full mb-2"
                style={{
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                }}
              >
                {statusMeta.shortLabel} • {statusMeta.etaText}
              </span>
              <h2 className="text-lg font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                QR unlocks when your order arrives
              </h2>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                Your pickup QR code and 4-digit OTP will appear here as soon as {swarm.riderName} arrives at <strong>{order.dropPoint}</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/track/${order.id}`)}
              className="w-full py-3.5 px-5 rounded-xl font-extrabold text-sm text-white flex items-center justify-center gap-2 min-h-[48px]"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <Navigation className="w-4 h-4" />
              Back to Live Tracker
            </button>
          </div>
        ) : !order.collected ? (
          <>
            <div
              className="rounded-2xl p-4 border flex items-center gap-3"
              style={{
                backgroundColor: 'var(--color-green-soft)',
                borderColor: 'var(--color-green-border)',
              }}
            >
              <MapPin className="w-5 h-5 text-[#1BA672] shrink-0" />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--color-green)' }}>
                  Arrived at Drop Point
                </p>
                <p className="text-base font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                  {order.dropPoint}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                  Show this QR or OTP for bag #{order.id.slice(-4)}. Held for 30 minutes.
                </p>
              </div>
            </div>

            <div
              className="rounded-2xl p-6 border text-center"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <QrBlock value={order.qrCode} otp={order.otp} size={184} />
              <div className="mt-4 pt-4 border-t text-left" style={{ borderColor: 'var(--color-divider)' }}>
                <p className="text-[11px] font-extrabold uppercase tracking-wider mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                  Your Labeled Bag Contents
                </p>
                {order.lines.map((l) => (
                  <p key={l.itemId} className="text-xs font-semibold flex justify-between py-0.5">
                    <span>
                      {l.qty}× {l.name} ({l.restaurantName})
                    </span>
                    <span className="tabular-nums">₹{l.price * l.qty}</span>
                  </p>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div
              className="rounded-2xl p-5 border text-center"
              style={{
                backgroundColor: 'var(--color-green-soft)',
                borderColor: 'var(--color-green-border)',
              }}
            >
              <div
                className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center text-white"
                style={{ backgroundColor: 'var(--color-green)' }}
              >
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                Bag Collected! You saved ₹{savedTotal > 0 ? savedTotal : 115}
              </h2>
              <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                Final bill: {formatRupees(finalPaid)} • Swarm Cash balance: ₹{student.swarmCash}
              </p>
            </div>

            <div
              className="rounded-2xl p-5 border text-center space-y-4"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Rate your Swarm delivery
                </p>
                <h3 className="text-lg font-extrabold font-display mt-0.5" style={{ color: 'var(--color-text)' }}>
                  {order.lines[0]?.restaurantName ?? 'Food Street Batch'}
                </h3>
                <p className="text-[11px] tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                  Delivered / {order.lines.reduce((s, l) => s + l.qty, 0)} item(s) / {formatRupees(finalPaid)}
                </p>
              </div>

              <div className="flex items-center justify-center gap-3">
                {RATING_FACES.map((face) => {
                  const active = rating === face.score;
                  return (
                    <button
                      key={face.score}
                      type="button"
                      onClick={() => {
                        setRating(face.score);
                        setSubmittedRating(false);
                      }}
                      aria-label={`Rate ${face.label}`}
                      className="w-11 h-11 rounded-full text-2xl flex items-center justify-center transition-transform"
                      style={{
                        backgroundColor: active ? 'var(--color-primary-soft)' : 'var(--color-surface-muted)',
                        border: active ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                        transform: active ? 'scale(1.12)' : 'scale(1)',
                      }}
                    >
                      {face.emoji}
                    </button>
                  );
                })}
              </div>

              <div>
                <p className="text-xs font-extrabold mb-3" style={{ color: 'var(--color-text)' }}>
                  {rating <= 3 ? 'What Went Wrong?' : 'What stood out?'}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {FEEDBACK_CHIPS.map((chip) => {
                    const Icon = chip.icon;
                    const active = selectedIssues.includes(chip.id);
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => toggleIssue(chip.id)}
                        className="flex flex-col items-center gap-1.5 p-2 rounded-xl"
                      >
                        <span
                          className="w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--color-primary-soft)' : 'var(--color-surface-muted)',
                            borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                            color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                          }}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="text-[11px] font-bold" style={{ color: 'var(--color-text)' }}>
                          {chip.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  rateOrder(order.id, rating, selectedIssues);
                  setSubmittedRating(true);
                }}
                className="w-full py-3 rounded-xl font-extrabold text-sm text-white min-h-[44px]"
                style={{ backgroundColor: submittedRating ? 'var(--color-green)' : 'var(--color-primary)' }}
              >
                {submittedRating ? 'Feedback saved ✓' : 'Submit rating'}
              </button>
            </div>
          </div>
        )}
      </div>

      {hasArrived && (
        <div
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 border-t z-20"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          {!order.collected ? (
            <button
              type="button"
              onClick={() => collectOrder(order.id)}
              className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white min-h-[48px] active:scale-[0.98] transition-transform"
              style={{ backgroundColor: 'var(--color-green)' }}
            >
              Mark as collected
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white min-h-[48px]"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              View all orders
            </button>
          )}
        </div>
      )}
    </div>
  );
};
