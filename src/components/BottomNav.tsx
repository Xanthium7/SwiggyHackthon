import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Home, Receipt, User } from 'lucide-react';
import { useSwarmStore } from '../store/useSwarmStore';

export const BottomNav: React.FC = () => {
  const swarmId = useSwarmStore((s) => s.swarm.id);
  const ordersCount = useSwarmStore((s) => s.orders.length);

  const tabs = [
    { to: '/home', label: 'Home', icon: Home },
    { to: `/swarm/${swarmId}`, label: 'Swarm', icon: Flame },
    { to: '/orders', label: 'Orders', icon: Receipt, badge: ordersCount > 0 ? ordersCount : undefined },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] border-t z-30 backdrop-blur-md"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="grid grid-cols-4 h-16 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className="flex flex-col items-center justify-center gap-1 min-h-[44px] relative transition-colors"
              style={({ isActive }) => ({
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              })}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute top-0 w-10 h-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    />
                  )}
                  <div className="relative">
                    <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />
                    {tab.badge !== undefined && (
                      <span
                        className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center tabular-nums"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </div>
                  <span className={`text-[11px] ${isActive ? 'font-extrabold' : 'font-medium'}`}>
                    {tab.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
