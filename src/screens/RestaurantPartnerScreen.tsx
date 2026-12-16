import React from 'react';
import { Clock, Flame, Store } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { RESTAURANTS } from '../data/restaurants';
import { useSwarmStore } from '../store/useSwarmStore';

export const RestaurantPartnerScreen: React.FC = () => {
  const { swarm, orders } = useSwarmStore();

  // Combine mock batch kitchen prep quantities + live user orders
  const userItemCounts: Record<string, number> = {};
  for (const order of orders) {
    for (const line of order.lines) {
      userItemCounts[line.itemId] = (userItemCounts[line.itemId] ?? 0) + line.qty;
    }
  }

  return (
    <div className="min-h-screen flex flex-col pb-12">
      <TopBar title="Partner Kitchen View" subtitle="Food Street Batch KDS" showBack />

      <div className="p-4 space-y-4">
        <div
          className="rounded-2xl p-4 border flex items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--color-primary-soft)',
            borderColor: 'var(--color-primary-border)',
          }}
        >
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>
              Incoming Scheduled Batch
            </p>
            <h2 className="text-lg font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
              {swarm.joined} orders • Ready by 8:15 PM
            </h2>
            <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
              Drop: {swarm.hostel} ({swarm.dropTimeLabel}) • Rider: {swarm.riderName}
            </p>
          </div>
          <Clock className="w-6 h-6 text-[#FC8019] shrink-0" />
        </div>

        <div className="space-y-3">
          {RESTAURANTS.filter((r) => swarm.restaurants.includes(r.id)).map((r, rIdx) => {
            const kitchenItems = r.items.slice(0, 4).map((item, idx) => {
              const baseBatchQty = Math.max(1, Math.floor((swarm.joined / 3) * (idx === 0 ? 0.55 : 0.25)) - (rIdx % 2));
              const totalQty = baseBatchQty + (userItemCounts[item.id] ?? 0);
              return { ...item, totalQty };
            });

            return (
              <div
                key={r.id}
                className="rounded-2xl p-4 border space-y-2.5"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{r.emoji}</span>
                    <div>
                      <h3 className="text-sm font-extrabold font-display flex items-center gap-1.5" style={{ color: 'var(--color-text)' }}>
                        <Store className="w-3.5 h-3.5 text-[#FC8019]" />
                        {r.name}
                      </h3>
                      <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                        Label each bag with Student OTP
                      </p>
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: 'var(--color-green-soft)',
                      color: 'var(--color-green)',
                    }}
                  >
                    <Flame className="w-3 h-3" />
                    Batch Prep
                  </span>
                </div>

                <div className="divide-y text-xs" style={{ borderColor: 'var(--color-divider)' }}>
                  {kitchenItems.map((ki) => (
                    <div key={ki.id} className="py-2 flex items-center justify-between">
                      <span className="font-semibold" style={{ color: 'var(--color-text)' }}>
                        {ki.name}
                      </span>
                      <span
                        className="font-extrabold px-2.5 py-0.5 rounded-lg tabular-nums"
                        style={{
                          backgroundColor: 'var(--color-surface-muted)',
                          color: 'var(--color-primary)',
                        }}
                      >
                        × {ki.totalQty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
