export type SwarmStatus =
  | 'OPEN'
  | 'LOCKED'
  | 'COOKING'
  | 'PICKED_UP'
  | 'AT_DROP_POINT'
  | 'COMPLETED'
  | 'FAILED'
  | 'REFUNDED'
  | 'CANCELLED';

export interface Tier {
  id: string;
  min: number;
  max: number;
  feeBundle: number;
  discountPct: number;
  label: string;
  perks: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  price: number;
  veg: boolean;
  description: string;
  emoji: string;
  bestseller?: boolean;
  category: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: 'Veg' | 'Non-veg' | 'Chinese';
  cuisineDetail: string;
  rating: number;
  cluster: string;
  distanceMins: number;
  prepTimeMins: number;
  trendingScore: number;
  emoji: string;
  accentBg: string;
  items: MenuItem[];
}

export interface Swarm {
  id: string;
  hostel: string;
  college: string;
  startedBy: string;
  dropPoint: string;
  slotLabel: string;
  dropTimeLabel: string;
  closesAt: number;
  goal: number;
  joined: number;
  restaurants: string[];
  status: SwarmStatus;
  minStudentsToRun: number;
  riderName: string;
}

export interface OrderLine {
  itemId: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  price: number;
  veg: boolean;
  qty: number;
  emoji: string;
}

export interface Order {
  id: string;
  swarmId: string;
  hostel: string;
  slotLabel: string;
  dropPoint: string;
  lines: OrderLine[];
  foodSubtotal: number;
  paidTotal: number;
  paidJoinedCount: number;
  finalTotal?: number;
  refund?: number;
  qrCode: string;
  otp: string;
  status: SwarmStatus;
  paymentMethod: string;
  createdAt: number;
  collected?: boolean;
  cancelledReason?: string;
  rating?: number;
  feedbackIssues?: string[];
}

export interface Student {
  name: string;
  email: string;
  college: string;
  hostel: string;
  verified: boolean;
  swarmCash: number;
  totalSaved: number;
  referralCode: string;
}

export type ThemeMode = 'light' | 'dark';
