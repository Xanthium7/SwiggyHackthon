import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { calculateSavings, formatRupees } from '../logic/pricing';
import { getCartTotals, useSwarmStore } from '../store/useSwarmStore';

export const StickyCartBar: React.FC<{ bottomOffsetClass?: string }> = ({
  bottomOffsetClass = 'bottom-4',
}) => {
  const navigate = useNavigate();
  const { cart, swarm } = useSwarmStore();
  const { itemCount, foodSubtotal, restaurantCount } = getCartTotals(cart);
  const { swarm: sBill, saved } = calculateSavings(foodSubtotal, swarm.joined);

  return (
    <AnimatePresence>
      {itemCount > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 80, opacity: 0, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className={`fixed ${bottomOffsetClass} left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[398px] z-30`}
        >
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="w-full rounded-2xl px-4 py-3 flex items-center justify-between shadow-2xl min-h-[58px] active:scale-[0.985] transition-transform"
            style={{
              backgroundColor: 'var(--color-cart-bar)',
              color: 'var(--color-cart-bar-text)',
              boxShadow: 'var(--shadow-float)',
            }}
          >
            <div className="flex items-center gap-3 text-left min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
              >
                <ShoppingBag className="w-4 h-4 text-[#FC8019]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-85">
                    {itemCount} {itemCount === 1 ? 'Item' : 'Items'} • {restaurantCount}{' '}
                    {restaurantCount === 1 ? 'Pick' : 'Picks'}
                  </span>
                  {saved > 0 && (
                    <span
                      className="inline-flex items-center text-[10px] font-extrabold px-1.5 py-0.5 rounded-md"
                      style={{ backgroundColor: '#1BA672', color: '#FFFFFF' }}
                    >
                      Save {formatRupees(saved, false)}
                    </span>
                  )}
                </div>
                <p className="text-sm font-extrabold tabular-nums">
                  Swarm Total {formatRupees(sBill.total)}
                </p>
              </div>
            </div>

            <span className="flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide shrink-0 pl-2">
              View Cart
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
