import React from 'react';
import { motion } from 'framer-motion';
import { Bike, Check, MapPin } from 'lucide-react';
import { STATUS_STEPS, SWARM_FLOW, getStatusMeta } from '../logic/stateMachine';
import { SwarmStatus } from '../types';

interface StatusStepperProps {
  status: SwarmStatus;
  dropPoint: string;
  riderName: string;
}

export const StatusStepper: React.FC<StatusStepperProps> = ({
  status,
  dropPoint,
  riderName,
}) => {
  const meta = getStatusMeta(status);
  const currentIdx = SWARM_FLOW.indexOf(status);

  return (
    <div className="space-y-4">
      {/* Swiggy "Orange Thread" live delivery tracker */}
      <div
        className="rounded-2xl p-4 border"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 relative"
              style={{
                backgroundColor: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
              }}
            >
              <MapPin className="w-5 h-5" />
              {status !== 'COMPLETED' && status !== 'CANCELLED' && status !== 'REFUNDED' && (
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#1BA672] animate-ping" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                Towards
              </p>
              <p className="text-base font-extrabold truncate font-display" style={{ color: 'var(--color-text)' }}>
                {dropPoint}...
              </p>
            </div>
          </div>

          <div
            className="text-right pl-3 border-l shrink-0"
            style={{ borderColor: 'var(--color-divider)' }}
          >
            <p className="text-xs font-extrabold tabular-nums" style={{ color: 'var(--color-primary)' }}>
              {meta.shortLabel}
            </p>
            <p className="text-[11px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              {meta.etaText}
            </p>
          </div>
        </div>

        {/* Animated Orange Thread progress line */}
        <div className="relative pt-6 pb-2">
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--color-surface-muted)' }}
          >
            <motion.div
              animate={{ width: `${meta.progressPct}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 60%, #1BA672 100%)',
              }}
            />
          </div>

          <motion.div
            animate={{ left: `${Math.max(8, Math.min(92, meta.progressPct))}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            className="absolute top-0 -translate-x-1/2"
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <Bike className="w-4 h-4" />
            </div>
          </motion.div>

          <div className="flex justify-between text-[11px] font-semibold mt-2" style={{ color: 'var(--color-text-secondary)' }}>
            <span>Food Street</span>
            <span>Rider: {riderName}</span>
            <span>{dropPoint}</span>
          </div>
        </div>
      </div>

      {/* Vertical step list */}
      <div
        className="rounded-2xl p-4 border"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <h3 className="text-sm font-extrabold font-display mb-3" style={{ color: 'var(--color-text)' }}>
          Batch Timeline
        </h3>
        <div className="space-y-3">
          {STATUS_STEPS.map((step, idx) => {
            const done = currentIdx > idx || status === 'COMPLETED';
            const active = currentIdx === idx && status !== 'COMPLETED';
            return (
              <div key={step.status} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <motion.span
                    animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                    transition={active ? { repeat: Infinity, duration: 1.8 } : undefined}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{
                      backgroundColor: done
                        ? 'var(--color-green)'
                        : active
                        ? 'var(--color-primary)'
                        : 'var(--color-surface-muted)',
                      color: done || active ? '#FFFFFF' : 'var(--color-text-muted)',
                    }}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </motion.span>
                  {idx < STATUS_STEPS.length - 1 && (
                    <span
                      className="h-5 mt-1 transition-colors duration-300"
                      style={{
                        borderLeft: done
                          ? '2px solid var(--color-green)'
                          : '2px dashed var(--color-border)',
                      }}
                    />
                  )}
                </div>
                <div className="pt-0.5">
                  <p
                    className="text-xs font-bold"
                    style={{
                      color: active || done ? 'var(--color-text)' : 'var(--color-text-muted)',
                    }}
                  >
                    {step.label}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
