import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { FlowStepper } from '../components/FlowStepper';
import { RestaurantCard } from '../components/RestaurantCard';
import { StickyCartBar } from '../components/StickyCartBar';
import { TopBar } from '../components/TopBar';
import { RESTAURANTS } from '../data/restaurants';
import { getTierForCount } from '../logic/pricing';
import { useSwarmStore } from '../store/useSwarmStore';

export const RestaurantsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { swarm } = useSwarmStore();
  const picks = RESTAURANTS.filter((r) => swarm.restaurants.includes(r.id));
  const currentTier = getTierForCount(swarm.joined);

  return (
    <div className="min-h-screen flex flex-col pb-28">
      <TopBar
        title="Swarm Picks"
        subtitle={`${swarm.hostel} • Ready before ${swarm.dropTimeLabel}`}
        showBack
      />
      <FlowStepper currentStep={2} />

      <div className="p-4 space-y-3.5">
        <div
          className="rounded-2xl p-3.5 border flex items-start gap-2.5"
          style={{
            backgroundColor: 'var(--color-green-soft)',
            borderColor: 'var(--color-green-border)',
          }}
        >
          <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#1BA672]" />
          <p className="text-xs font-medium leading-relaxed" style={{ color: 'var(--color-text)' }}>
            Mix &amp; match items from any of these <strong>Food Street</strong> restaurants into one cart — one rider picks up the entire batch!
          </p>
        </div>

        <div className="space-y-3.5">
          {picks.map((r) => (
            <RestaurantCard
              key={r.id}
              restaurant={r}
              dropTimeLabel={swarm.dropTimeLabel}
              discountPct={Math.round(currentTier.discountPct * 100)}
              freeDelivery={currentTier.feeBundle === 0}
              onClick={() => navigate(`/swarm/${swarm.id}/restaurant/${r.id}`)}
            />
          ))}
        </div>
      </div>

      <StickyCartBar />
    </div>
  );
};
