import { SwarmStatus } from '../types';

export const SWARM_FLOW: SwarmStatus[] = [
  'OPEN',
  'LOCKED',
  'COOKING',
  'PICKED_UP',
  'AT_DROP_POINT',
  'COMPLETED',
];

export interface StatusStepMeta {
  status: SwarmStatus;
  label: string;
  shortLabel: string;
  description: string;
  etaText: string;
  progressPct: number;
}

export const STATUS_STEPS: StatusStepMeta[] = [
  {
    status: 'OPEN',
    label: 'Swarm Open',
    shortLabel: 'Open',
    description: 'Students are joining and adding meals to the batch.',
    etaText: 'Closes at 8:30 PM',
    progressPct: 10,
  },
  {
    status: 'LOCKED',
    label: 'Cutoff Locked & Refunds Issued',
    shortLabel: 'Closed',
    description: 'Final tier locked! Refunds credited to Swarm Cash.',
    etaText: 'Dispatching to kitchens',
    progressPct: 28,
  },
  {
    status: 'COOKING',
    label: 'Restaurants Cooking Batch',
    shortLabel: 'Cooking',
    description: 'Food Street kitchens are preparing all labeled student bags.',
    etaText: 'Ready in ~12 mins',
    progressPct: 50,
  },
  {
    status: 'PICKED_UP',
    label: 'Rider Picked Up Batch',
    shortLabel: 'Picked up',
    description: 'One rider collected all 3 Food Street picks and is heading to your hostel.',
    etaText: 'Arriving in ~8 mins',
    progressPct: 75,
  },
  {
    status: 'AT_DROP_POINT',
    label: 'Arrived at Hostel Drop Point',
    shortLabel: 'At Drop Point',
    description: 'Show your QR or 4-digit OTP to collect your labeled bag.',
    etaText: 'At drop point now',
    progressPct: 95,
  },
  {
    status: 'COMPLETED',
    label: 'Collected & Completed',
    shortLabel: 'Collected',
    description: 'Bag collected! Thanks for ordering with Swiggy Swarm.',
    etaText: 'Delivered',
    progressPct: 100,
  },
];

export function getNextSwarmStatus(current: SwarmStatus, joined: number, minStudents = 3): SwarmStatus {
  if (current === 'FAILED') return 'REFUNDED';
  if (current === 'REFUNDED' || current === 'COMPLETED') return current;
  if (current === 'OPEN' && joined < minStudents) {
    return 'FAILED';
  }
  const idx = SWARM_FLOW.indexOf(current);
  if (idx === -1 || idx >= SWARM_FLOW.length - 1) return current;
  return SWARM_FLOW[idx + 1];
}

export function getStatusMeta(status: SwarmStatus): StatusStepMeta {
  if (status === 'FAILED') {
    return {
      status: 'FAILED',
      label: 'Swarm Cancelled',
      shortLabel: 'Cancelled',
      description: 'Minimum student threshold was not reached before cutoff.',
      etaText: 'Processing refund',
      progressPct: 0,
    };
  }
  if (status === 'REFUNDED') {
    return {
      status: 'REFUNDED',
      label: 'Full Refund Credited',
      shortLabel: 'Refunded',
      description: '100% of your payment was returned to Swarm Cash.',
      etaText: 'Refunded',
      progressPct: 0,
    };
  }
  if (status === 'CANCELLED') {
    return {
      status: 'CANCELLED',
      label: 'Opted Out & Cancelled',
      shortLabel: 'Cancelled',
      description: 'You opted out of this Swarm. Refund credited to Swarm Cash.',
      etaText: 'Refunded',
      progressPct: 0,
    };
  }
  return STATUS_STEPS.find((s) => s.status === status) ?? STATUS_STEPS[0];
}
