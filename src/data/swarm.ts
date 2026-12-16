import { Swarm } from '../types';
import { HIVE_GOAL } from './tiers';

export function createInitialSwarm(): Swarm {
  const twoHoursFourteenMinsMs = (2 * 60 + 14) * 60 * 1000;
  return {
    id: 'hostel-a-alvin-swarm',
    hostel: 'Hostel A',
    college: 'NIT Campus Institute of Technology',
    startedBy: 'Alvin',
    dropPoint: 'Hostel A Gate',
    slotLabel: 'Dinner Swarm',
    dropTimeLabel: '8:30 PM',
    closesAt: Date.now() + twoHoursFourteenMinsMs,
    goal: HIVE_GOAL,
    joined: 14,
    restaurants: ['green-bowl', 'biryani-junction', 'wok-and-roll'],
    status: 'OPEN',
    minStudentsToRun: 3,
    riderName: 'Suresh K.',
  };
}

export const INITIAL_UPCOMING_SWARMS: Omit<Swarm, 'closesAt'>[] = [
  {
    id: 'hostel-b-dinner',
    hostel: 'Hostel B',
    college: 'NIT Campus Institute of Technology',
    startedBy: 'Diya',
    dropPoint: 'Hostel B Gate',
    slotLabel: 'Late Dinner Swarm',
    dropTimeLabel: '10:00 PM',
    goal: 25,
    joined: 8,
    restaurants: ['green-bowl', 'biryani-junction', 'wok-and-roll'],
    status: 'OPEN',
    minStudentsToRun: 3,
    riderName: 'Karthik M.',
  },
];
