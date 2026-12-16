import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Lock,
  Navigation,
  Share2,
  Users,
  XCircle,
} from 'lucide-react';
import { CancelOrderSheet } from '../components/CancelOrderSheet';
import { FlowStepper } from '../components/FlowStepper';
import { Hive } from '../components/Hive';
import { LivePriceStatusCard } from '../components/LivePriceStatusCard';
import { ShareSheet } from '../components/ShareSheet';
import { TopBar } from '../components/TopBar';
import { formatRupees, getNextTier } from '../logic/pricing';
import { useSwarmStore } from '../store/useSwarmStore';

export const JoinedScreen: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { orders, swarm } = useSwarmStore();

  const order = orders.find((o) => o.id === orderId) ?? orders[0];

  const [showSpotModal, setShowSpotModal] = useState<boolean>(() => {
    if (!order) return false;
    return sessionStorage.getItem(`dismissed-spot-${order.id}`) !== '1';
  });
  const [shareOpen, setShareOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const dismissSpotModal = () => {
    if (order) {
      sessionStorage.setItem(`dismissed-spot-${order.id}`, '1');
    }
    setShowSpotModal(false);
  };

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopBar title="Swarm Joined" showBack />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <p className="text-sm font-bold mb-3">Order not found.</p>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="px-5 py-3 rounded-xl font-extrabold text-sm text-white"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const { nextTier, studentsNeeded } = getNextTier(swarm.joined);

  // Determine real step states for "What happens next"
  const step1State: 'done' | 'active' | 'pending' =
    swarm.status === 'OPEN' ? 'active' : 'done';
  const step2State: 'done' | 'active' | 'pending' =
    swarm.status === 'OPEN'
      ? 'pending'
      : swarm.status === 'LOCKED'
      ? 'active'
      : 'done';
  const step3State: 'done' | 'active' | 'pending' =
    swarm.status === 'OPEN' || swarm.status === 'LOCKED'
      ? 'pending'
      : swarm.status === 'COOKING' || swarm.status === 'PICKED_UP'
      ? 'active'
      : 'done';
  const step4State: 'done' | 'active' | 'pending' =
    swarm.status === 'COMPLETED'
      ? 'done'
      : swarm.status === 'AT_DROP_POINT'
      ? 'active'
      : 'pending';

  const nextSteps = [
    {
      state: step1State,
      title: 'More students join',
      desc: 'As your hostel hits higher tiers, your final price drops live.',
    },
    {
      state: step2State,
      title: `Order batch goes out at ${swarm.dropTimeLabel}`,
      desc: 'Final tier locks at dispatch and price difference refunds to Swarm Cash.',
    },
    {
      state: step3State,
      title: 'Live rider map activates',
      desc: 'Track your Food Street batch on the live campus map to your hostel.',
    },
    {
      state: step4State,
      title: `QR unlocks on arrival at ${swarm.dropPoint}`,
      desc: 'Your pickup QR & 4-digit OTP appear as soon as the rider reaches the gate.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-28">
      <TopBar
        title="You're in the Swarm!"
        subtitle={`Order ${order.id} • ${swarm.hostel}`}
        showBack
        onBack={() => navigate('/home')}
      />
      <FlowStepper currentStep={4} />

      {/* Dismissible Spot Reserved Celebration Modal */}
      <AnimatePresence>
        {showSpotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={dismissSpotModal}
              className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 12 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              role="dialog"
              aria-modal="true"
              aria-label="Spot reserved in Swarm"
              className="relative w-full max-w-[340px] rounded-3xl p-6 text-center border shadow-2xl"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-green-border)',
              }}
            >
              <div
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-white shadow-md"
                style={{ backgroundColor: 'var(--color-green)' }}
              >
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <h2 className="text-xl font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                Spot Reserved in {swarm.hostel} Swarm!
              </h2>
              <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                You paid <strong className="tabular-nums">{formatRupees(order.paidTotal)}</strong> at{' '}
                {order.paidJoinedCount} {order.paidJoinedCount === 1 ? 'student' : 'students'}. Watch your price drop as more friends join!
              </p>

              <button
                type="button"
                onClick={dismissSpotModal}
                className="mt-5 w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white shadow-md active:scale-[0.97] transition-transform min-h-[48px]"
                style={{
                  background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 100%)',
                }}
              >
                Yayy! 🎉
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="p-4 space-y-4">
        {/* 1. Live Hive & Bees FIRST */}
        <div
          className="rounded-2xl p-4 border"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                Live Swarm Status
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                Dispatches at {swarm.dropTimeLabel} • {swarm.dropPoint}
              </p>
            </div>
            <span className="text-xs font-extrabold tabular-nums" style={{ color: 'var(--color-primary)' }}>
              {swarm.joined}/{swarm.goal} joined
            </span>
          </div>
          <Hive joined={swarm.joined} goal={swarm.goal} userHasJoined />
        </div>

        {/* 2. Live Price Status & Refund Explanation */}
        <LivePriceStatusCard order={order} swarm={swarm} />

        {/* 3. Invite Friends for More Discount */}
        <div
          className="rounded-2xl p-4 border space-y-3"
          style={{
            backgroundColor: 'var(--color-primary-soft)',
            borderColor: 'var(--color-primary-border)',
          }}
        >
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
              style={{ background: 'linear-gradient(135deg, #FC8019 0%, #FF5200 100%)' }}
            >
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                {nextTier
                  ? `Invite ${studentsNeeded} more for ${Math.round(nextTier.discountPct * 100)}% OFF!`
                  : 'Invite friends so everyone saves!'}
              </h3>
              <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                Share with hostel mates — every new student lowers the tier price for everyone in this batch.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="w-full py-3 px-4 rounded-xl font-extrabold text-xs text-white flex items-center justify-center gap-2 min-h-[44px]"
            style={{
              background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 100%)',
            }}
          >
            <Share2 className="w-4 h-4" />
            Invite Hostel Friends for More Discount
          </button>
        </div>

        {/* 4. Locked QR notice */}
        <div
          className="rounded-2xl p-4 border flex items-center gap-3"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--color-surface-muted)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-extrabold" style={{ color: 'var(--color-text)' }}>
              Pickup QR unlocks on arrival
            </p>
            <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
              Your QR code &amp; 4-digit OTP appear once the rider reaches {swarm.dropPoint}.
            </p>
          </div>
        </div>

        {/* 5. What happens next with active orange vs upcoming gray status dots */}
        <div
          className="rounded-2xl p-4 border"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h3 className="text-sm font-extrabold font-display mb-3" style={{ color: 'var(--color-text)' }}>
            What happens next
          </h3>
          <div className="space-y-1">
            {nextSteps.map((step, i) => {
              const isDone = step.state === 'done';
              const isActive = step.state === 'active';
              return (
                <div key={step.title} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 transition-colors"
                      style={{
                        backgroundColor: isDone
                          ? 'var(--color-green)'
                          : isActive
                          ? 'var(--color-primary)'
                          : 'var(--color-surface-muted)',
                        color: isDone || isActive ? '#FFFFFF' : 'var(--color-text-muted)',
                        border: !isDone && !isActive ? '1.5px solid var(--color-border)' : 'none',
                      }}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : i + 1}
                    </span>
                    {i < nextSteps.length - 1 && (
                      <span
                        className="h-6 my-1"
                        style={{
                          borderLeft: isDone
                            ? '2px solid var(--color-green)'
                            : '2px dashed var(--color-border)',
                        }}
                      />
                    )}
                  </div>
                  <div className="pb-2">
                    <div className="flex items-center gap-2">
                      <p
                        className="text-xs font-bold"
                        style={{
                          color: isActive || isDone ? 'var(--color-text)' : 'var(--color-text-muted)',
                        }}
                      >
                        {step.title}
                      </p>
                      {isActive && (
                        <span
                          className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: 'var(--color-primary-soft)',
                            color: 'var(--color-primary)',
                          }}
                        >
                          In progress
                        </span>
                      )}
                    </div>
                    <p
                      className="text-[11px]"
                      style={{
                        color: isActive || isDone ? 'var(--color-text-secondary)' : 'var(--color-text-muted)',
                      }}
                    >
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {!order.collected && order.status !== 'CANCELLED' && (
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
            <span>Changed your mind? Opt out of Swarm &amp; refund</span>
            <XCircle className="w-4 h-4 shrink-0" />
          </button>
        )}
      </div>

      {/* Bottom buttons */}
      <div
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 border-t z-20 flex gap-2.5"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="flex-1 py-3.5 px-4 rounded-xl font-extrabold text-sm border flex items-center justify-center gap-2 min-h-[48px]"
          style={{
            backgroundColor: 'var(--color-surface-muted)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text)',
          }}
        >
          <Share2 className="w-4 h-4 text-[#FC8019]" />
          Invite friends
        </button>
        <button
          type="button"
          onClick={() => navigate(`/track/${order.id}`)}
          className="flex-1 py-3.5 px-4 rounded-xl font-extrabold text-sm text-white flex items-center justify-center gap-2 min-h-[48px]"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          <Navigation className="w-4 h-4" />
          Track swarm
        </button>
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
