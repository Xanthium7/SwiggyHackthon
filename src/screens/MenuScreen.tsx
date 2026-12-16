import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, MapPin, Minus, Plus, Star } from 'lucide-react';
import { FlowStepper } from '../components/FlowStepper';
import { FoodArtwork } from '../components/FoodArtwork';
import { StickyCartBar } from '../components/StickyCartBar';
import { TopBar } from '../components/TopBar';
import { VegBadge } from '../components/VegBadge';
import { RESTAURANTS } from '../data/restaurants';
import { useSwarmStore } from '../store/useSwarmStore';

export const MenuScreen: React.FC = () => {
  const { rid } = useParams<{ id: string; rid: string }>();
  const navigate = useNavigate();
  const { swarm, cart, addToCart, decrementFromCart } = useSwarmStore();

  const [vegFilter, setVegFilter] = useState<'all' | 'veg'>('all');
  const [loadingMenu, setLoadingMenu] = useState(true);

  useEffect(() => {
    setLoadingMenu(true);
    const id = window.setTimeout(() => setLoadingMenu(false), 180);
    return () => window.clearTimeout(id);
  }, [rid]);

  const restaurant = RESTAURANTS.find((r) => r.id === rid) ?? RESTAURANTS[0];
  const otherRestaurants = RESTAURANTS.filter(
    (r) => swarm.restaurants.includes(r.id) && r.id !== restaurant.id
  );

  const items = restaurant.items.filter((i) => (vegFilter === 'veg' ? i.veg : true));
  const isClosed = swarm.status !== 'OPEN';

  return (
    <div className="min-h-screen flex flex-col pb-28">
      <TopBar
        title={restaurant.name}
        subtitle={`${restaurant.cuisineDetail} • ${restaurant.cluster}`}
        showBack
      />
      <FlowStepper currentStep={2} />

      <div className="p-4 space-y-4">
        {/* Restaurant summary card */}
        <div
          className="rounded-2xl p-4 border"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl" aria-hidden="true">
                  {restaurant.emoji}
                </span>
                <h2 className="text-lg font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                  {restaurant.name}
                </h2>
              </div>
              <p className="text-xs mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                {restaurant.cuisineDetail}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#FC8019]" />
                  Ready before {swarm.dropTimeLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#1BA672]" />
                  {restaurant.cluster} ({restaurant.distanceMins} min apart)
                </span>
              </div>
            </div>

            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-extrabold text-white shrink-0"
              style={{ backgroundColor: 'var(--color-green)' }}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              {restaurant.rating.toFixed(1)}
            </span>
          </div>

          <div className="mt-3 pt-3 swiggy-dotted-divider flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold shrink-0" style={{ color: 'var(--color-text-secondary)' }}>
              Mix with:
            </span>
            {otherRestaurants.map((other) => (
              <button
                key={other.id}
                type="button"
                onClick={() => navigate(`/swarm/${swarm.id}/restaurant/${other.id}`)}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border shrink-0 min-h-[32px]"
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              >
                {other.emoji} {other.name}
              </button>
            ))}
          </div>
        </div>

        {/* Veg toggle matching Image 2 */}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
            Recommended ({items.length})
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={vegFilter === 'veg'}
            onClick={() => setVegFilter((v) => (v === 'all' ? 'veg' : 'all'))}
            className="flex items-center gap-2 min-h-[36px]"
          >
            <span className="text-xs font-extrabold" style={{ color: 'var(--color-text)' }}>
              VEG ONLY
            </span>
            <span
              className="w-10 h-5 rounded-full p-0.5 flex items-center transition-colors"
              style={{
                backgroundColor: vegFilter === 'veg' ? 'var(--color-green)' : 'var(--color-border)',
                justifyContent: vegFilter === 'veg' ? 'flex-end' : 'flex-start',
              }}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
            </span>
          </button>
        </div>

        {/* Swiggy Shimmer placeholders while switching restaurants */}
        {loadingMenu ? (
          <div className="space-y-3">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="rounded-2xl p-4 border flex items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-16 rounded swiggy-shimmer" />
                  <div className="h-4 w-40 rounded swiggy-shimmer" />
                  <div className="h-3 w-full rounded swiggy-shimmer" />
                </div>
                <div className="w-20 h-20 rounded-2xl swiggy-shimmer shrink-0" />
              </div>
            ))}
          </div>
        ) : (
          /* Swiggy-style Menu List with overlapping ADD -> Stepper morph */
          <div
            className="rounded-2xl border divide-y px-4"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {items.map((item) => {
              const qty = cart[item.id] ?? 0;
              return (
                <div
                  key={item.id}
                  className="py-4 flex items-start justify-between gap-4"
                  style={{ borderColor: 'var(--color-divider)' }}
                >
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center gap-2 mb-1">
                      <VegBadge veg={item.veg} />
                      {item.bestseller && (
                        <span
                          className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: 'var(--color-primary-soft)',
                            color: 'var(--color-primary)',
                          }}
                        >
                          ★ Bestseller
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                      {item.name}
                    </h3>
                    <p className="text-sm font-extrabold tabular-nums mt-0.5" style={{ color: 'var(--color-text)' }}>
                      ₹{item.price}
                    </p>
                    <p className="text-xs leading-relaxed mt-1.5 line-clamp-2" style={{ color: 'var(--color-text-secondary)' }}>
                      {item.description}
                    </p>
                  </div>

                  {/* Thumbnail + overlapping ADD / stepper pill */}
                  <div className="flex flex-col items-center shrink-0 pb-1">
                    <FoodArtwork id={item.id} emoji={item.emoji} size="lg" />

                    <div className="-mt-4 z-10">
                      <AnimatePresence mode="wait" initial={false}>
                        {qty === 0 ? (
                          <motion.button
                            key="add-btn"
                            type="button"
                            disabled={isClosed}
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            whileTap={{ scale: 0.92 }}
                            transition={{ duration: 0.14 }}
                            onClick={() => addToCart(item.id)}
                            className="w-22 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wider border shadow-md disabled:opacity-50 min-h-[36px]"
                            style={{
                              backgroundColor: 'var(--color-surface)',
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-green)',
                            }}
                          >
                            ADD
                          </motion.button>
                        ) : (
                          <motion.div
                            key="stepper"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                            className="w-22 py-1 px-1.5 rounded-xl border flex items-center justify-between shadow-md min-h-[36px]"
                            style={{
                              backgroundColor: 'var(--color-surface)',
                              borderColor: 'var(--color-green)',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => decrementFromCart(item.id)}
                              aria-label={`Remove one ${item.name}`}
                              className="w-6 h-6 rounded-lg flex items-center justify-center active:scale-90"
                              style={{ color: 'var(--color-green)' }}
                            >
                              <Minus className="w-3.5 h-3.5" strokeWidth={3} />
                            </button>
                            <span className="text-xs font-extrabold tabular-nums" style={{ color: 'var(--color-green)' }}>
                              {qty}
                            </span>
                            <button
                              type="button"
                              disabled={isClosed}
                              onClick={() => addToCart(item.id)}
                              aria-label={`Add one more ${item.name}`}
                              className="w-6 h-6 rounded-lg flex items-center justify-center active:scale-90 disabled:opacity-40"
                              style={{ color: 'var(--color-green)' }}
                            >
                              <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <StickyCartBar />
    </div>
  );
};
