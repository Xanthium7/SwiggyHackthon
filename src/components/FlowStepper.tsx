import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useSwarmStore } from '../store/useSwarmStore';

interface FlowStepperProps {
  currentStep: 1 | 2 | 3 | 4;
}

/**
 * Authentic Swiggy-styled horizontal step rail:
 * clean flat white strip, Swiggy orange active tab underline + dot, green checkmarks on completed
 * steps, dashed connectors for upcoming steps, and 1-tap back-navigation to completed steps.
 */
export const FlowStepper: React.FC<FlowStepperProps> = ({ currentStep }) => {
  const navigate = useNavigate();
  const { swarm, activeOrderId } = useSwarmStore();

  const steps = [
    { id: 1 as const, label: 'Swarm', to: `/swarm/${swarm.id}` },
    { id: 2 as const, label: 'Menu', to: `/swarm/${swarm.id}/restaurants` },
    { id: 3 as const, label: 'Cart & Pay', to: '/cart' },
    { id: 4 as const, label: 'Pickup', to: activeOrderId ? `/track/${activeOrderId}` : '/orders' },
  ];

  return (
    <nav
      aria-label="Swiggy Swarm flow progress"
      className="px-3 pt-2.5 pb-0 border-b grid grid-cols-4 gap-1"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-divider)',
      }}
    >
      {steps.map((step) => {
        const isDone = step.id < currentStep;
        const isActive = step.id === currentStep;
        const canNavigate = isDone && step.id < 4;

        return (
          <button
            key={step.id}
            type="button"
            disabled={!canNavigate}
            onClick={() => canNavigate && navigate(step.to)}
            className="flex flex-col items-center pb-2 relative disabled:cursor-default group"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span
                className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors"
                style={{
                  backgroundColor: isDone
                    ? 'var(--color-green)'
                    : isActive
                    ? 'var(--color-primary)'
                    : 'var(--color-border)',
                }}
              >
                {isDone ? (
                  <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.2} />
                ) : (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor: isActive ? '#FFFFFF' : 'var(--color-text-muted)',
                    }}
                  />
                )}
              </span>

              <span
                className="text-[11px] tracking-tight truncate"
                style={{
                  fontWeight: isActive || isDone ? 800 : 600,
                  color: isActive
                    ? 'var(--color-text)'
                    : isDone
                    ? 'var(--color-green)'
                    : 'var(--color-text-muted)',
                }}
              >
                {step.label}
              </span>
            </div>

            {/* Swiggy signature bottom active orange underline */}
            <span
              className="h-[2.5px] w-full rounded-full transition-colors"
              style={{
                backgroundColor: isActive
                  ? 'var(--color-primary)'
                  : isDone
                  ? 'var(--color-green-border)'
                  : 'transparent',
              }}
            />
          </button>
        );
      })}
    </nav>
  );
};
