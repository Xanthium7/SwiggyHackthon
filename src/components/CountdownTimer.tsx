import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { SwarmStatus } from '../types';

interface CountdownTimerProps {
  closesAt: number;
  status: SwarmStatus;
  compact?: boolean;
}

export function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  closesAt,
  status,
  compact = false,
}) => {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (status !== 'OPEN') {
    return (
      <span
        className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
        style={{
          backgroundColor: 'var(--color-surface-muted)',
          color: 'var(--color-text-secondary)',
        }}
      >
        <Clock className="w-3.5 h-3.5" />
        Cutoff closed
      </span>
    );
  }

  const remaining = Math.max(0, closesAt - now);
  const isRed = remaining <= 2 * 60 * 1000;
  const isOrange = remaining <= 10 * 60 * 1000;

  const badgeBg = isRed
    ? 'var(--color-danger-soft)'
    : isOrange
    ? 'var(--color-primary-soft)'
    : 'var(--color-surface-muted)';
  const badgeColor = isRed
    ? 'var(--color-danger)'
    : isOrange
    ? 'var(--color-primary)'
    : 'var(--color-text)';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-extrabold tabular-nums rounded-full transition-colors ${
        compact ? 'text-xs px-2.5 py-1' : 'text-xs px-3 py-1.5'
      }`}
      style={{ backgroundColor: badgeBg, color: badgeColor }}
      aria-live="off"
    >
      <Clock className="w-3.5 h-3.5" />
      <span>{formatRemaining(remaining)}</span>
    </span>
  );
};
