import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  Clock,
  Flame,
  Mic,
  Minus,
  Plus,
  Search,
  Star,
} from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { FoodArtwork } from '../components/FoodArtwork';
import { ShareSheet } from '../components/ShareSheet';
import { StartSwarmSheet } from '../components/StartSwarmSheet';
import { StickyCartBar } from '../components/StickyCartBar';
import { SwiggyPromoBanner } from '../components/SwiggyPromoBanner';
import { TopBar } from '../components/TopBar';
import { VegBadge } from '../components/VegBadge';
import { RESTAURANTS } from '../data/restaurants';
import { getTierForCount } from '../logic/pricing';
import { getCartTotals, useSwarmStore } from '../store/useSwarmStore';

const CATEGORY_CHIPS = [
  { id: 'all', label: 'All Food', emoji: '🍽️', photo: '/assets/rest-biryani-junction.jpg' },
  { id: 'biryani', label: 'Biryani', emoji: '🍗', photo: '/assets/rest-biryani-junction.jpg' },
  { id: 'bowls', label: 'Bowls', emoji: '🥗', photo: '/assets/rest-green-bowl.jpg' },
  { id: 'chinese', label: 'Chinese', emoji: '🥡', photo: '/assets/rest-wok-roll.jpg' },
  { id: 'rolls', label: 'Wraps', emoji: '🌯', photo: '/assets/rest-green-bowl.jpg' },
];

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { swarm, cart, addToCart, decrementFromCart } = useSwarmStore();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [vegOnly, setVegOnly] = useState(false);
  const [nonVegOnly, setNonVegOnly] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [startOpen, setStartOpen] = useState(false);

  const { itemCount } = getCartTotals(cart);
  const currentTier = getTierForCount(swarm.joined);

  const filteredRestaurants = useMemo(() => {
    return RESTAURANTS.filter((r) => swarm.restaurants.includes(r.id)).filter((r) => {
      if (vegOnly && !nonVegOnly && r.cuisine !== 'Veg' && !r.items.some((i) => i.veg)) {
        return false;
      }
      if (nonVegOnly && !vegOnly && r.cuisine === 'Veg') {
        return false;
      }
      if (selectedCategory === 'biryani' && r.id !== 'biryani-junction') return false;
      if (selectedCategory === 'bowls' && r.id !== 'green-bowl') return false;
      if (selectedCategory === 'chinese' && r.id !== 'wok-and-roll') return false;
      if (
        selectedCategory === 'rolls' &&
        !r.items.some((i) => i.name.toLowerCase().includes('wrap') || i.name.toLowerCase().includes('roll'))
      ) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        const nameMatch = r.name.toLowerCase().includes(q) || r.cuisineDetail.toLowerCase().includes(q);
        const itemMatch = r.items.some((i) => i.name.toLowerCase().includes(q));
        return nameMatch || itemMatch;
      }
      return true;
    });
  }, [swarm.restaurants, vegOnly, nonVegOnly, selectedCategory, query]);

  const popularDishes = useMemo(() => {
    return filteredRestaurants
      .flatMap((r) =>
        r.items
          .filter((item) => {
            if (vegOnly && !item.veg) return false;
            if (nonVegOnly && item.veg) return false;
            if (query.trim() && !item.name.toLowerCase().includes(query.toLowerCase())) {
              return r.name.toLowerCase().includes(query.toLowerCase());
            }
            return true;
          })
          .slice(0, 2)
          .map((item) => ({ ...item, restaurantName: r.name }))
      )
      .slice(0, 6);
  }, [filteredRestaurants, vegOnly, nonVegOnly, query]);

  return (
    <div className={`min-h-screen flex flex-col ${itemCount > 0 ? 'pb-40' : 'pb-24'}`}>
      <TopBar isHome />

      <div className="p-4 space-y-4">
        {/* Normal Swiggy Search Bar */}
        <div
          className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--color-text-muted)' }} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for 'Biryani', 'Paneer Bowl', 'Momos'..."
            aria-label="Search dishes or restaurants"
            className="flex-1 bg-transparent text-sm outline-none min-h-[32px]"
            style={{ color: 'var(--color-text)' }}
          />
          <Mic className="w-4 h-4 shrink-0" style={{ color: 'var(--color-primary)' }} />
        </div>

        {/* Rich Swiggy-style Graphic Promo Banner for Alvin's Hostel A Swarm */}
        <SwiggyPromoBanner
          onShare={() => setShareOpen(true)}
          onStartSwarm={() => setStartOpen(true)}
        />

        {/* Swiggy "What's on your mind?" horizontal lane with orange-accented food badges */}
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider mb-2 px-0.5" style={{ color: 'var(--color-text-secondary)' }}>
            What&apos;s on your mind?
          </p>
          <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar py-1">
            {CATEGORY_CHIPS.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setSelectedCategory(cat.id)}
                  className="flex flex-col items-center gap-1.5 shrink-0 min-w-[60px]"
                >
                  <div
                    className="w-14 h-14 rounded-full overflow-hidden flex items-center justify-center transition-all shadow-sm"
                    style={{
                      border: active ? '2.5px solid var(--color-primary)' : '1.5px solid var(--color-border)',
                      transform: active ? 'scale(1.06)' : 'scale(1)',
                    }}
                  >
                    <img
                      src={cat.photo}
                      alt={cat.label}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span
                    className="text-[11px] font-bold"
                    style={{
                      color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                    }}
                  >
                    {cat.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Veg / Non-Veg toggle pills */}
        <div className="flex items-center gap-5 px-1">
          <button
            type="button"
            role="switch"
            aria-checked={vegOnly}
            onClick={() => {
              setVegOnly((v) => !v);
              if (!vegOnly) setNonVegOnly(false);
            }}
            className="flex items-center gap-2 min-h-[36px]"
          >
            <span className="text-xs font-extrabold tracking-wide" style={{ color: 'var(--color-text)' }}>
              VEG
            </span>
            <span
              className="w-10 h-5 rounded-full p-0.5 flex items-center transition-colors"
              style={{
                backgroundColor: vegOnly ? 'var(--color-primary)' : 'var(--color-border)',
                justifyContent: vegOnly ? 'flex-end' : 'flex-start',
              }}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={nonVegOnly}
            onClick={() => {
              setNonVegOnly((v) => !v);
              if (!nonVegOnly) setVegOnly(false);
            }}
            className="flex items-center gap-2 min-h-[36px]"
          >
            <span className="text-xs font-extrabold tracking-wide" style={{ color: 'var(--color-text)' }}>
              NON VEG
            </span>
            <span
              className="w-10 h-5 rounded-full p-0.5 flex items-center transition-colors"
              style={{
                backgroundColor: nonVegOnly ? 'var(--color-primary)' : 'var(--color-border)',
                justifyContent: nonVegOnly ? 'flex-end' : 'flex-start',
              }}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
            </span>
          </button>
        </div>

        {/* Swiggy Horizontal "Top Rated Near You" Lane */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
              Top Picks Near {swarm.hostel}
            </h3>
            <button
              type="button"
              onClick={() => navigate(`/swarm/${swarm.id}/restaurants`)}
              className="text-xs font-extrabold inline-flex items-center gap-0.5"
              style={{ color: 'var(--color-primary)' }}
            >
              See all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {filteredRestaurants.map((r) => (
              <motion.button
                key={`carousel-${r.id}`}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(`/swarm/${swarm.id}/restaurant/${r.id}`)}
                className="w-36 shrink-0 text-left rounded-2xl p-2.5 border"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="mb-2 flex justify-center">
                  <FoodArtwork
                    id={r.id}
                    emoji={r.emoji}
                    size="lg"
                    badgeText={`${Math.round(currentTier.discountPct * 100)}% OFF`}
                  />
                </div>
                <p className="text-xs font-extrabold font-display truncate" style={{ color: 'var(--color-text)' }}>
                  {r.name}
                </p>
                <p className="text-[11px] font-bold flex items-center gap-1 mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                  <span className="inline-flex items-center gap-0.5 text-[#1BA672] font-extrabold">
                    <Star className="w-3 h-3 fill-current" />
                    {r.rating}
                  </span>
                  • {r.prepTimeMins + 10}m
                </p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Normal Swiggy Restaurants Feed */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
              Restaurants to Explore
            </h3>
          </div>

          {filteredRestaurants.length === 0 ? (
            <div
              className="rounded-2xl p-6 border text-center"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <p className="text-sm font-bold mb-1" style={{ color: 'var(--color-text)' }}>
                No matching restaurants
              </p>
              <p className="text-xs mb-3" style={{ color: 'var(--color-text-secondary)' }}>
                Try clearing your search or Veg/Non-veg filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('all');
                  setVegOnly(false);
                  setNonVegOnly(false);
                }}
                className="text-xs font-extrabold px-4 py-2 rounded-xl text-white"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRestaurants.map((r) => (
                <motion.button
                  key={r.id}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => navigate(`/swarm/${swarm.id}/restaurant/${r.id}`)}
                  className="w-full text-left rounded-2xl p-3.5 border flex items-center gap-3.5"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <FoodArtwork
                    id={r.id}
                    emoji={r.emoji}
                    size="md"
                    badgeText={`${r.prepTimeMins + 10}-${r.prepTimeMins + 15} MINS`}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <h4 className="text-base font-extrabold font-display truncate" style={{ color: 'var(--color-text)' }}>
                        {r.name}
                      </h4>
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-extrabold text-white shrink-0"
                        style={{ backgroundColor: 'var(--color-green)' }}
                      >
                        <Star className="w-3 h-3 fill-current" />
                        {r.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs truncate mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                      {r.cuisineDetail} • {r.cluster}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1" style={{ color: 'var(--color-text-secondary)' }}>
                        <Clock className="w-3 h-3" />
                        ₹180 for one
                      </span>
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor: 'var(--color-primary-soft)',
                          color: 'var(--color-primary)',
                        }}
                      >
                        <Flame className="w-3 h-3" />
                        Swarm Eligible
                      </span>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>

        {/* Normal Swiggy Menu Highlights right on Home */}
        {popularDishes.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                Popular Menu Items
              </h3>
              <button
                type="button"
                onClick={() => navigate(`/swarm/${swarm.id}`)}
                className="text-xs font-extrabold"
                style={{ color: 'var(--color-green)' }}
              >
                Get Swarm discount →
              </button>
            </div>

            <div
              className="rounded-2xl border divide-y px-4"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              {popularDishes.map((dish) => {
                const qty = cart[dish.id] ?? 0;
                return (
                  <div
                    key={dish.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                    style={{ borderColor: 'var(--color-divider)' }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <VegBadge veg={dish.veg} size="sm" />
                        <span className="text-[11px] font-semibold truncate" style={{ color: 'var(--color-text-secondary)' }}>
                          {dish.restaurantName}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold font-display truncate" style={{ color: 'var(--color-text)' }}>
                        {dish.name}
                      </h4>
                      <p className="text-xs font-extrabold tabular-nums mt-0.5" style={{ color: 'var(--color-text)' }}>
                        ₹{dish.price}
                      </p>
                    </div>

                    <div className="flex flex-col items-center shrink-0">
                      <FoodArtwork id={dish.id} emoji={dish.emoji} size="sm" />
                      <div className="-mt-3 z-10">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => addToCart(dish.id)}
                            className="w-18 py-1 rounded-lg text-[11px] font-extrabold uppercase border shadow-sm min-h-[30px]"
                            style={{
                              backgroundColor: 'var(--color-surface)',
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-green)',
                            }}
                          >
                            ADD
                          </button>
                        ) : (
                          <div
                            className="w-18 py-0.5 px-1 rounded-lg border flex items-center justify-between shadow-sm min-h-[30px]"
                            style={{
                              backgroundColor: 'var(--color-surface)',
                              borderColor: 'var(--color-green)',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => decrementFromCart(dish.id)}
                              aria-label={`Remove ${dish.name}`}
                              className="w-5 h-5 flex items-center justify-center"
                              style={{ color: 'var(--color-green)' }}
                            >
                              <Minus className="w-3 h-3" strokeWidth={3} />
                            </button>
                            <span className="text-[11px] font-extrabold tabular-nums" style={{ color: 'var(--color-green)' }}>
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => addToCart(dish.id)}
                              aria-label={`Add ${dish.name}`}
                              className="w-5 h-5 flex items-center justify-center"
                              style={{ color: 'var(--color-green)' }}
                            >
                              <Plus className="w-3 h-3" strokeWidth={3} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <StickyCartBar bottomOffsetClass="bottom-20" />
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} />
      <StartSwarmSheet open={startOpen} onClose={() => setStartOpen(false)} />
      <BottomNav />
    </div>
  );
};
