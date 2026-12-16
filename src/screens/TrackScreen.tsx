import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, Lock, MapPin, QrCode, Share2, XCircle } from 'lucide-react';
import { CancelOrderSheet } from '../components/CancelOrderSheet';
import { CountdownTimer } from '../components/CountdownTimer';
import { FlowStepper } from '../components/FlowStepper';
import { Hive } from '../components/Hive';
import { LivePriceStatusCard } from '../components/LivePriceStatusCard';
import { ShareSheet } from '../components/ShareSheet';
import { StatusStepper } from '../components/StatusStepper';
import { SwiggyLiveMap } from '../components/SwiggyLiveMap';
import { TopBar } from '../components/TopBar';
import { formatRupees, swarmBill } from '../logic/pricing';
import { useSwarmStore } from '../store/useSwarmStore';

export const TrackScreen: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { orders, swarm } = useSwarmStore();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const order = orders.find((o) => o.id === orderId) ?? orders[0];

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopBar title="Live Swarm Tracker" showBack />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <p className="text-sm font-bold mb-3">No active swarm order to track yet.</p>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="px-5 py-3 rounded-xl font-extrabold text-sm text-white"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  const isCancelled = order.status === 'CANCELLED' || order.status === 'REFUNDED';
  const liveBill = swarmBill(order.foodSubtotal, swarm.joined);
  const effectiveFinal = order.finalTotal ?? liveBill.total;
  const effectiveRefund = order.refund ?? Math.max(0, Math.round((order.paidTotal - effectiveFinal) * 100) / 100);
  const isDispatched =
    !isCancelled &&
    (swarm.status === 'LOCKED' ||
      swarm.status === 'COOKING' ||
      swarm.status === 'PICKED_UP' ||
      swarm.status === 'AT_DROP_POINT' ||
      swarm.status === 'COMPLETED');
  const hasArrived = swarm.status === 'AT_DROP_POINT' || swarm.status === 'COMPLETED';

  return (
    <div className="min-h-screen flex flex-col pb-32">
      <TopBar
        title="Live Swarm Tracker"
        subtitle={`${order.hostel} • ${order.id}`}
        showBack
        rightSlot={<CountdownTimer closesAt={swarm.closesAt} status={swarm.status} compact />}
      />
      <FlowStepper currentStep={4} />

      <div className="p-4 space-y-4">
        {isCancelled ? (
          <div
            className="rounded-2xl p-4 border flex items-start gap-3"
            style={{
              backgroundColor: 'var(--color-danger-soft)',
              borderColor: 'var(--color-danger)',
            }}
          >
            <XCircle className="w-5 h-5 text-[#E23744] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-extrabold" style={{ color: 'var(--color-text)' }}>
                You opted out of this Swarm
              </p>
              <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                {formatRupees(order.refund ?? 0)} has been credited to your Swarm Cash wallet.
              </p>
            </div>
          </div>
        ) : isDispatched ? (
          <>
            <div
              className="rounded-2xl p-4 border flex items-start gap-3"
              style={{
                backgroundColor: 'var(--color-green-soft)',
                borderColor: 'var(--color-green-border)',
              }}
            >
              <CheckCircle2 className="w-5 h-5 text-[#1BA672] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-extrabold" style={{ color: 'var(--color-text)' }}>
                  Order sent! Swarm locked with {swarm.joined} students
                </p>
                <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                  You paid {formatRupees(order.paidTotal)} → final price {formatRupees(effectiveFinal)}
                  {effectiveRefund > 0
                    ? ` and got ${formatRupees(effectiveRefund)} refunded to Swarm Cash!`
                    : '.'}
                </p>
              </div>
            </div>

            {/* Google-Map-style Swiggy live rider map shown after order is sent */}
            <SwiggyLiveMap
              status={swarm.status}
              dropPoint={swarm.dropPoint}
              riderName={swarm.riderName}
            />
          </>
        ) : (
          <>
            <div
              className="rounded-2xl p-4 border flex items-start justify-between gap-3"
              style={{
                backgroundColor: 'var(--color-primary-soft)',
                borderColor: 'var(--color-primary-border)',
              }}
            >
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#FC8019] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-extrabold" style={{ color: 'var(--color-text)' }}>
                    Dispatches at {swarm.dropTimeLabel} ({swarm.joined}/{swarm.goal} in)
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                    Live delivery map activates when the order goes out at {swarm.dropTimeLabel}. Invite more friends until then!
                  </p>
                </div>
              </div>
            </div>

            {/* Show live Hive + Invite CTA while waiting for send time */}
            <div
              className="rounded-2xl p-4 border space-y-3"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--color-text)' }}>
                  <MapPin className="w-3.5 h-3.5 text-[#FC8019]" />
                  Waiting for {swarm.dropTimeLabel} dispatch
                </span>
                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold"
                  style={{ color: 'var(--color-primary)' }}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Invite
                </button>
              </div>
              <Hive joined={swarm.joined} goal={swarm.goal} userHasJoined />
            </div>
          </>
        )}

        {!isCancelled && <LivePriceStatusCard order={order} swarm={swarm} />}

        <StatusStepper
          status={isCancelled ? 'CANCELLED' : swarm.status}
          dropPoint={swarm.dropPoint}
          riderName={swarm.riderName}
        />

        {!isCancelled && !order.collected && (
          <button
            type="button"
            onClick={() => setCancelOpen(true)}
            className="w-full rounded-2xl p-3.5 border flex items-center justify-between text-xs font-bold min-h-[48px]"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-danger)',
            }}
          >
            <span>Need to leave? Opt out &amp; cancel order</span>
            <XCircle className="w-4 h-4 shrink-0" />
          </button>
        )}
      </div>

      <div
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 border-t z-20"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        {isCancelled ? (
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white min-h-[48px]"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Back to Home
          </button>
        ) : hasArrived ? (
          <button
            type="button"
            onClick={() => navigate(`/pickup/${order.id}`)}
            className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white flex items-center justify-center gap-2 min-h-[48px]"
            style={{ backgroundColor: 'var(--color-green)' }}
          >
            <QrCode className="w-4 h-4" />
            Show Pickup QR &amp; Collect Bag
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate(`/pickup/${order.id}`)}
            className="w-full py-3.5 px-5 rounded-xl font-extrabold text-sm border flex items-center justify-center gap-2 min-h-[48px]"
            style={{
              backgroundColor: 'var(--color-surface-muted)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <Lock className="w-4 h-4" />
            Pickup QR unlocks when order arrives
          </button>
        )}
      </div>

      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} />
      <CancelOrderSheet
        order={cancelOpen ? order : null}
        onClose={() => setCancelOpen(false)}
        onCancelled={() => navigate('/orders')}
      />
    </div>
  );
};
