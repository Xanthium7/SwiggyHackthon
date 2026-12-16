import React from 'react';
import { motion } from 'framer-motion';
import { Clock, MapPin, Star } from 'lucide-react';
import { Restaurant } from '../types';
import { FoodArtwork } from './FoodArtwork';

interface RestaurantCardProps {
  restaurant: Restaurant;
  dropTimeLabel: string;
  discountPct?: number;
  freeDelivery?: boolean;
  onClick: () => void;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({
  restaurant,
  dropTimeLabel,
  discountPct = 20,
  freeDelivery = true,
  onClick,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.985 }}
      className="w-full text-left rounded-2xl p-3.5 border flex items-center gap-3.5 transition-shadow hover:shadow-md"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <FoodArtwork
        id={restaurant.id}
        emoji={restaurant.emoji}
        size="lg"
        badgeText={`${discountPct}% OFF${freeDelivery ? ' • FREE' : ''}`}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <h3 className="text-base font-extrabold font-display truncate" style={{ color: 'var(--color-text)' }}>
            {restaurant.name}
          </h3>
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-extrabold text-white shrink-0"
            style={{ backgroundColor: 'var(--color-green)' }}
          >
            <Star className="w-3 h-3 fill-current" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>

        <p className="text-xs font-medium truncate mb-2" style={{ color: 'var(--color-text-secondary)' }}>
          {restaurant.cuisine} • {restaurant.cuisineDetail}
        </p>

        <div className="swiggy-dotted-divider pt-2 flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1 text-[11px] font-bold"
            style={{ color: 'var(--color-primary)' }}
          >
            <Clock className="w-3 h-3" />
            Ready before {dropTimeLabel}
          </span>
          <span
            className="inline-flex items-center gap-1 text-[11px] font-medium"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <MapPin className="w-3 h-3" />
            {restaurant.cluster} ({restaurant.distanceMins} min)
          </span>
        </div>
      </div>
    </motion.button>
  );
};
