import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, PackageCheck, Receipt, XCircle } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { CancelOrderSheet } from '../components/CancelOrderSheet';
import { TopBar } from '../components/TopBar';
import { formatRupees, normalBill } from '../logic/pricing';
import { useSwarmStore } from '../store/useSwarmStore';
import { Order } from '../types';

export const OrdersScreen: React.FC = () => {
  const navigate = useNavigate();
  const { orders, swarm } = useSwarmStore();
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);

  return (
    <div className="min-h-screen flex flex-col pb-24">
      <TopBar title="Swarm Orders" subtitle="Active and past hostel deliveries" />

      <div className="p-4 space-y-3 flex-1">
        {orders.length === 0 ? (
          <div
            className="rounded-2xl p-8 border text-center mt-6"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div
              className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}
            >
              <Receipt className="w-7 h-7" />
            </div>
            <h2 className="text-base font-extrabold font-display mb-1" style={{ color: 'var(--color-text)' }}>
              No Swarm orders yet
            </h2>
            <p className="text-xs mb-4" style={{ color: 'var(--color-text-secondary)' }}>
              Join today’s {swarm.hostel} {swarm.slotLabel} to save up to 42% on dinner!
            </p>
            <button
              type="button"
              onClick={() => navigate(`/swarm/${swarm.id}`)}
              className="px-5 py-3 rounded-xl font-extrabold text-xs text-white min-h-[44px]"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              View {swarm.hostel} Swarm
            </button>
          </div>
        ) : (
          orders.map((order) => {
            const normal = normalBill(order.foodSubtotal);
            const finalAmt = order.finalTotal ?? order.paidTotal;
            const totalSaved = Math.max(0, Math.round(normal.total - finalAmt));
            const isCancelled = order.status === 'CANCELLED' || order.status === 'REFUNDED';
            const canCancel = !isCancelled && !order.collected;

            return (
              <div
                key={order.id}
                className="rounded-2xl p-4 border space-y-3"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  boxShadow: 'var(--shadow-card)',
                  opacity: isCancelled ? 0.85 : 1,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                        {order.hostel} • {order.id}
                      </span>
                      <span
                        className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: isCancelled
                            ? 'var(--color-danger-soft)'
                            : order.collected
                            ? 'var(--color-green-soft)'
                            : 'var(--color-primary-soft)',
                          color: isCancelled
                            ? 'var(--color-danger)'
                            : order.collected
                            ? 'var(--color-green)'
                            : 'var(--color-primary)',
                        }}
                      >
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                      {order.slotLabel} • Drop at {order.dropPoint}
                    </p>
                  </div>

                  <span
                    className="text-xs font-extrabold px-2.5 py-1 rounded-full tabular-nums"
                    style={{
                      backgroundColor: isCancelled
                        ? 'var(--color-surface-muted)'
                        : 'var(--color-green-soft)',
                      color: isCancelled
                        ? 'var(--color-text-secondary)'
                        : 'var(--color-green)',
                    }}
                  >
                    {isCancelled
                      ? `Refunded ${formatRupees(order.refund ?? 0)}`
                      : `Saved ₹${totalSaved}`}
                  </span>
                </div>

                <div className="text-xs space-y-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                  {order.lines.map((l) => (
                    <p key={l.itemId}>
                      {l.qty}× {l.name} ({l.restaurantName})
                    </p>
                  ))}
                  {isCancelled && order.cancelledReason && (
                    <p className="text-[11px] pt-1" style={{ color: 'var(--color-danger)' }}>
                      Opted out: {order.cancelledReason}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 swiggy-dotted-divider flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-xs tabular-nums">
                    <span style={{ color: 'var(--color-text-secondary)' }}>
                      {isCancelled ? 'Paid: ' : 'Final: '}
                    </span>
                    <strong style={{ color: 'var(--color-text)' }}>{formatRupees(finalAmt)}</strong>
                    {!isCancelled && (order.refund ?? 0) > 0 && (
                      <span className="ml-2 font-bold" style={{ color: 'var(--color-green)' }}>
                        (+{formatRupees(order.refund ?? 0)} refunded)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(order)}
                        className="px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1 min-h-[36px]"
                        style={{
                          backgroundColor: 'var(--color-danger-soft)',
                          borderColor: 'var(--color-danger)',
                          color: 'var(--color-danger)',
                        }}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Opt Out
                      </button>
                    )}

                    {!isCancelled && (
                      <button
                        type="button"
                        onClick={() => navigate(`/pickup/${order.id}`)}
                        className="px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1 min-h-[36px]"
                        style={{
                          backgroundColor: 'var(--color-surface-muted)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text)',
                        }}
                      >
                        <PackageCheck className="w-3.5 h-3.5" />
                        {order.collected ? 'Receipt' : 'QR'}
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => navigate(`/track/${order.id}`)}
                        className="px-3 py-2 rounded-xl text-xs font-extrabold text-white inline-flex items-center gap-1 min-h-[36px]"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                      >
                        Track
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <CancelOrderSheet order={cancelTarget} onClose={() => setCancelTarget(null)} />
      <BottomNav />
    </div>
  );
};
