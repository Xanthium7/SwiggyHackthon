import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Flame, MapPin, PlusCircle, Share2, Utensils } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { CountdownTimer } from '../components/CountdownTimer';
import { FlowStepper } from '../components/FlowStepper';
import { Hive } from '../components/Hive';
import { SavingsLadder } from '../components/SavingsLadder';
import { ShareSheet } from '../components/ShareSheet';
import { StartSwarmSheet } from '../components/StartSwarmSheet';
import { SwarmMeterCard } from '../components/SwarmMeterCard';
import { TopBar } from '../components/TopBar';
import { RESTAURANTS } from '../data/restaurants';
import { getNextTier } from '../logic/pricing';
import { getCartTotals, useSwarmStore } from '../store/useSwarmStore';

export const SwarmDetailScreen: React.FC = () => {
  const navigate = useNavigate();
  const { swarm, userHasJoined, activeOrderId, cart } = useSwarmStore();
  const [shareOpen, setShareOpen] = useState(false);
  const [startOpen, setStartOpen] = useState(false);

  const { itemCount } = getCartTotals(cart);
  const { nextTier, studentsNeeded } = getNextTier(swarm.joined);
  const picks = RESTAURANTS.filter((r) => swarm.restaurants.includes(r.id));
  const isClosed = swarm.status !== 'OPEN';

  return (
    <div className="min-h-screen flex flex-col pb-40">
      <TopBar
        title={`${swarm.startedBy}’s ${swarm.hostel} Swarm`}
        subtitle={`Drops at ${swarm.dropTimeLabel} • ${swarm.dropPoint}`}
        showBack
        rightSlot={
          <CountdownTimer closesAt={swarm.closesAt} status={swarm.status} compact />
        }
      />
      <FlowStepper currentStep={1} />

      <div className="p-4 space-y-4">
        {/* Starter attribution + Start your own Swarm quick pill */}
        <div
          className="rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 text-xs"
          style={{
            backgroundColor: 'var(--color-primary-soft)',
            borderColor: 'var(--color-primary-border)',
          }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Flame className="w-4 h-4 text-[#FC8019] shrink-0" />
            <span className="font-bold truncate" style={{ color: 'var(--color-text)' }}>
              Started by <strong>{swarm.startedBy}</strong> ({swarm.hostel})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setStartOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold text-white shrink-0"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <PlusCircle className="w-3 h-3" />
            New Swarm
          </button>
        </div>

        {/* Closed banner if cutoff passed */}
        {isClosed && (
          <div
            className="rounded-2xl p-3.5 border flex items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--color-primary-soft)',
              borderColor: 'var(--color-primary-border)',
            }}
          >
            <div>
              <p className="text-xs font-extrabold" style={{ color: 'var(--color-primary)' }}>
                Swarm closed — {swarm.status.replace(/_/g, ' ')}
              </p>
              <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                {activeOrderId
                  ? 'Your order is in the batch! Track live progress.'
                  : 'Swarm closed, start a new one or join the next slot.'}
              </p>
            </div>
            {activeOrderId && (
              <button
                type="button"
                onClick={() => navigate(`/track/${activeOrderId}`)}
                className="px-3 py-2 rounded-xl text-xs font-extrabold text-white shrink-0"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                Track
              </button>
            )}
          </div>
        )}

        {/* Signature Floating Bubble-Bobbing Hive */}
        <section
          aria-label="Swarm Hive"
          className="rounded-2xl p-4 border"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                The Hostel Hive
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                <strong className="tabular-nums" style={{ color: 'var(--color-primary)' }}>
                  {swarm.joined > swarm.goal ? `${swarm.goal}+` : swarm.joined} of {swarm.goal}
                </strong>{' '}
                bees buzzing
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <span
                className="text-[11px] font-bold px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: 'var(--color-green-soft)',
                  color: 'var(--color-green)',
                }}
              >
                {nextTier
                  ? `${studentsNeeded} more → ${nextTier.feeBundle === 0 && swarm.joined < 6 ? 'Free Delivery' : `${Math.round(nextTier.discountPct * 100)}% off`}`
                  : 'Max tier unlocked!'}
              </span>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                aria-label="Share swarm with students"
                className="w-8 h-8 rounded-full flex items-center justify-center border"
                style={{
                  backgroundColor: 'var(--color-primary-soft)',
                  borderColor: 'var(--color-primary-border)',
                  color: 'var(--color-primary)',
                }}
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <Hive
            joined={swarm.joined}
            goal={swarm.goal}
            userHasJoined={userHasJoined}
          />
        </section>

        {/* Swarm Meter Card */}
        <SwarmMeterCard
          hostel={swarm.hostel}
          joined={swarm.joined}
          goal={swarm.goal}
          sampleSubtotal={200}
          isLive={!isClosed}
        />

        {/* Savings Ladder (5 tiers) */}
        <SavingsLadder joined={swarm.joined} sampleSubtotal={200} />

        {/* Swarm Picks: 3 restaurant chips */}
        <section
          className="rounded-2xl p-4 border"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center gap-2 mb-2.5">
            <Utensils className="w-4 h-4 text-[#FC8019]" />
            <h3 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
              Swarm Picks (Order from any or mix!)
            </h3>
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            {picks.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => navigate(`/swarm/${swarm.id}/restaurant/${r.id}`)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold min-h-[40px]"
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              >
                <span>{r.emoji}</span>
                <span>{r.name}</span>
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded font-bold"
                  style={{
                    backgroundColor: 'var(--color-primary-soft)',
                    color: 'var(--color-primary)',
                  }}
                >
                  {r.cuisine}
                </span>
              </button>
            ))}
          </div>

          <p className="text-[11px] flex items-center gap-1.5" style={{ color: 'var(--color-text-secondary)' }}>
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#1BA672]" />
            All three on the same food street, so one rider collects everything.
          </p>
        </section>
      </div>

      {/* Sticky Bottom CTA with always-available Share with Students + Join Swarm */}
      <div
        className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-3 border-t z-20"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        {userHasJoined ? (
          <div className="flex gap-2.5">
            {!isClosed && (
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="flex-1 py-3.5 px-4 rounded-xl font-extrabold text-sm text-white flex items-center justify-center gap-2 min-h-[48px] active:scale-[0.98] transition-transform"
                style={{
                  background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 100%)',
                }}
              >
                <Share2 className="w-4 h-4" />
                Share with students
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                navigate(activeOrderId ? `/track/${activeOrderId}` : `/swarm/${swarm.id}/restaurants`)
              }
              className={`${isClosed ? 'flex-1 text-white' : ''} py-3.5 px-4 rounded-xl font-extrabold text-sm border min-h-[48px]`}
              style={
                isClosed
                  ? { backgroundColor: 'var(--color-green)', borderColor: 'var(--color-green)' }
                  : {
                      backgroundColor: 'var(--color-surface-muted)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text)',
                    }
              }
            >
              {activeOrderId ? (isClosed ? 'Track live batch' : 'Track swarm') : 'Order'}
            </button>
          </div>
        ) : (
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label="Share swarm with other students"
              className="py-3.5 px-4 rounded-xl font-extrabold text-sm border flex items-center justify-center gap-1.5 min-h-[48px]"
              style={{
                backgroundColor: 'var(--color-primary-soft)',
                borderColor: 'var(--color-primary-border)',
                color: 'var(--color-primary)',
              }}
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
            <button
              type="button"
              disabled={isClosed}
              onClick={() => navigate(itemCount > 0 ? '/cart' : `/swarm/${swarm.id}/restaurants`)}
              className="flex-1 py-3.5 px-5 rounded-xl font-extrabold text-base text-white flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-50 active:scale-[0.98] transition-transform"
              style={{
                background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 100%)',
              }}
            >
              {isClosed
                ? 'Swarm closed, start new'
                : itemCount > 0
                ? `Review Cart (${itemCount})`
                : 'Pick Food & Join'}
              {!isClosed && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        )}
      </div>

      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} />
      <StartSwarmSheet open={startOpen} onClose={() => setStartOpen(false)} />
      <BottomNav />
    </div>
  );
};
