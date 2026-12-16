import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RESTAURANTS } from '../data/restaurants';
import { DEFAULT_STUDENT } from '../data/students';
import { createInitialSwarm } from '../data/swarm';
import { getTierForCount, normalBill, swarmBill } from '../logic/pricing';
import { getNextSwarmStatus } from '../logic/stateMachine';
import { MenuItem, Order, OrderLine, Student, Swarm, SwarmStatus, ThemeMode } from '../types';

export interface ToastPayload {
  id: number;
  message: string;
  tone?: 'success' | 'info' | 'warning';
}

interface SwarmStoreState {
  theme: ThemeMode;
  hasSeenSplash: boolean;
  student: Student;
  swarm: Swarm;
  cart: Record<string, number>;
  orders: Order[];
  activeOrderId: string | null;
  userHasJoined: boolean;
  userBeeIndex: number | null;
  demoOpen: boolean;
  toast: ToastPayload | null;
  lastTierId: string;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setHasSeenSplash: (seen: boolean) => void;
  verifyStudent: (data: { email: string; college: string; hostel: string; name?: string }) => void;

  addToCart: (itemId: string) => void;
  decrementFromCart: (itemId: string) => void;
  clearCart: () => void;

  setDemoOpen: (open: boolean) => void;
  showToast: (message: string, tone?: 'success' | 'info' | 'warning') => void;
  dismissToast: () => void;

  addStudents: (count: number) => void;
  fastForwardToClose: () => void;
  advanceSwarmStatus: () => void;
  lockSwarmAtCutoff: () => void;

  placeOrder: (paymentMethod: string, useSwarmCash?: boolean) => Order;
  cancelOrder: (orderId: string, reason: string) => void;
  collectOrder: (orderId: string) => void;
  rateOrder: (orderId: string, rating: number, issues: string[]) => void;

  updateSwarmFromAdmin: (updates: Partial<Pick<Swarm, 'hostel' | 'slotLabel' | 'dropTimeLabel' | 'minStudentsToRun' | 'restaurants'>>) => void;
  startSwarm: (params: {
    startedBy: string;
    hostel: string;
    slotLabel: string;
    closesAt: number;
    dropTimeLabel: string;
    restaurants?: string[];
  }) => Swarm;
  resetDemo: () => void;
}

const ALL_ITEMS_MAP: Record<string, MenuItem & { restaurantName: string }> = {};
for (const r of RESTAURANTS) {
  for (const item of r.items) {
    ALL_ITEMS_MAP[item.id] = { ...item, restaurantName: r.name };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function settleSwarmOrders(
  orders: Order[],
  swarm: Swarm,
  student: Student
): { orders: Order[]; student: Student; totalRefunded: number } {
  let totalRefunded = 0;
  const updatedOrders = orders.map((order) => {
    if (order.swarmId !== swarm.id || order.finalTotal !== undefined) {
      return order;
    }
    const finalBill = swarmBill(order.foodSubtotal, swarm.joined);
    const refund = Math.max(0, round2(order.paidTotal - finalBill.total));
    totalRefunded = round2(totalRefunded + refund);
    return {
      ...order,
      finalTotal: finalBill.total,
      refund,
      status: 'LOCKED' as SwarmStatus,
    };
  });

  return {
    orders: updatedOrders,
    student: {
      ...student,
      swarmCash: round2(student.swarmCash + totalRefunded),
      totalSaved: round2(student.totalSaved + totalRefunded),
    },
    totalRefunded,
  };
}

export const useSwarmStore = create<SwarmStoreState>()(
  persist(
    (set, get) => {
      const initialSwarm = createInitialSwarm();
      return {
        theme: 'light',
        hasSeenSplash: false,
        student: DEFAULT_STUDENT,
        swarm: initialSwarm,
        cart: {},
        orders: [],
        activeOrderId: null,
        userHasJoined: false,
        userBeeIndex: null,
        demoOpen: false,
        toast: null,
        lastTierId: getTierForCount(initialSwarm.joined).id,

        setTheme: (theme) => set({ theme }),
        toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
        setHasSeenSplash: (seen) => set({ hasSeenSplash: seen }),

        verifyStudent: ({ email, college, hostel, name }) =>
          set((s) => ({
            student: {
              ...s.student,
              email,
              college,
              hostel,
              name: name?.trim() ? name.trim() : s.student.name,
              verified: true,
            },
            swarm: {
              ...s.swarm,
              hostel,
              dropPoint: `${hostel} Gate`,
            },
          })),

        addToCart: (itemId) =>
          set((s) => ({
            cart: {
              ...s.cart,
              [itemId]: (s.cart[itemId] ?? 0) + 1,
            },
          })),

        decrementFromCart: (itemId) =>
          set((s) => {
            const current = s.cart[itemId] ?? 0;
            if (current <= 1) {
              const { [itemId]: _, ...rest } = s.cart;
              return { cart: rest };
            }
            return { cart: { ...s.cart, [itemId]: current - 1 } };
          }),

        clearCart: () => set({ cart: {} }),

        setDemoOpen: (open) => set({ demoOpen: open }),

        showToast: (message, tone = 'info') =>
          set({ toast: { id: Date.now(), message, tone } }),

        dismissToast: () => set({ toast: null }),

        addStudents: (count) => {
          const state = get();
          if (state.swarm.status !== 'OPEN') {
            set({
              toast: {
                id: Date.now(),
                message: 'Swarm is already locked. Reset demo to add more students.',
                tone: 'warning',
              },
            });
            return;
          }
          const prevTier = getTierForCount(state.swarm.joined);
          const nextJoined = state.swarm.joined + count;
          const nextTier = getTierForCount(nextJoined);
          const tierUnlocked = nextTier.id !== prevTier.id;

          set({
            swarm: { ...state.swarm, joined: nextJoined },
            lastTierId: nextTier.id,
            toast: {
              id: Date.now(),
              message: tierUnlocked
                ? `Tier unlocked: ${nextTier.label}!`
                : `+${count} student${count > 1 ? 's' : ''} joined (${nextJoined} in swarm)`,
              tone: tierUnlocked ? 'success' : 'info',
            },
          });
        },

        fastForwardToClose: () =>
          set((s) => ({
            swarm: {
              ...s.swarm,
              status: 'OPEN',
              closesAt: Date.now() + 10_000,
            },
            toast: {
              id: Date.now(),
              message: 'Cutoff fast-forwarded to 10 seconds!',
              tone: 'warning',
            },
          })),

        lockSwarmAtCutoff: () => {
          const state = get();
          if (state.swarm.status !== 'OPEN') return;

          if (state.swarm.joined < state.swarm.minStudentsToRun) {
            set({
              swarm: { ...state.swarm, status: 'FAILED' },
              orders: state.orders.map((o) =>
                o.swarmId === state.swarm.id ? { ...o, status: 'FAILED' } : o
              ),
              toast: {
                id: Date.now(),
                message: 'Swarm below minimum size — full refund triggered.',
                tone: 'warning',
              },
            });
            return;
          }

          const settled = settleSwarmOrders(state.orders, state.swarm, state.student);
          set({
            swarm: { ...state.swarm, status: 'LOCKED' },
            orders: settled.orders,
            student: settled.student,
            toast: {
              id: Date.now(),
              message:
                settled.totalRefunded > 0
                  ? `Swarm closed! ₹${settled.totalRefunded} refunded to Swarm Cash.`
                  : 'Swarm closed & locked! Kitchens are starting your batch.',
              tone: 'success',
            },
          });
        },

        advanceSwarmStatus: () => {
          const state = get();
          if (state.swarm.status === 'OPEN') {
            get().lockSwarmAtCutoff();
            return;
          }
          const next = getNextSwarmStatus(
            state.swarm.status,
            state.swarm.joined,
            state.swarm.minStudentsToRun
          );
          set({
            swarm: { ...state.swarm, status: next },
            orders: state.orders.map((o) =>
              o.swarmId === state.swarm.id
                ? { ...o, status: next, collected: next === 'COMPLETED' ? true : o.collected }
                : o
            ),
            toast: {
              id: Date.now(),
              message: `Swarm status → ${next.replace(/_/g, ' ')}`,
              tone: 'info',
            },
          });
        },

        placeOrder: (paymentMethod, useSwarmCash = false) => {
          const state = get();
          const lines: OrderLine[] = Object.entries(state.cart)
            .filter(([, qty]) => qty > 0)
            .map(([itemId, qty]) => {
              const item = ALL_ITEMS_MAP[itemId];
              return {
                itemId,
                restaurantId: item.restaurantId,
                restaurantName: item.restaurantName,
                name: item.name,
                price: item.price,
                veg: item.veg,
                qty,
                emoji: item.emoji,
              };
            });

          const foodSubtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
          const nextJoined = state.userHasJoined ? state.swarm.joined : state.swarm.joined + 1;
          const bill = swarmBill(foodSubtotal, nextJoined);
          const normal = normalBill(foodSubtotal);
          const instantSaved = Math.max(0, round2(normal.total - bill.total));

          const cashUsed = useSwarmCash ? Math.min(state.student.swarmCash, bill.total) : 0;
          const orderId = `SWM-${Math.floor(100000 + Math.random() * 900000)}`;
          const otp = String(Math.floor(1000 + Math.random() * 9000));

          const newOrder: Order = {
            id: orderId,
            swarmId: state.swarm.id,
            hostel: state.swarm.hostel,
            slotLabel: `${state.swarm.slotLabel} • ${state.swarm.dropTimeLabel}`,
            dropPoint: state.swarm.dropPoint,
            lines,
            foodSubtotal,
            paidTotal: bill.total,
            paidJoinedCount: nextJoined,
            qrCode: `SWIGGY-SWARM|${orderId}|${state.swarm.hostel}|OTP:${otp}`,
            otp,
            status: state.swarm.status,
            paymentMethod,
            createdAt: Date.now(),
            collected: false,
          };

          const prevTier = getTierForCount(state.swarm.joined);
          const nextTier = getTierForCount(nextJoined);

          set({
            swarm: { ...state.swarm, joined: nextJoined },
            userHasJoined: true,
            userBeeIndex: state.userBeeIndex ?? nextJoined - 1,
            cart: {},
            orders: [newOrder, ...state.orders],
            activeOrderId: newOrder.id,
            lastTierId: nextTier.id,
            student: {
              ...state.student,
              swarmCash: round2(state.student.swarmCash - cashUsed),
              totalSaved: round2(state.student.totalSaved + instantSaved),
            },
            toast: {
              id: Date.now(),
              message:
                nextTier.id !== prevTier.id
                  ? `Joined & unlocked ${nextTier.label}!`
                  : 'Joined the swarm! Your bag is reserved.',
              tone: 'success',
            },
          });

          return newOrder;
        },

        collectOrder: (orderId) =>
          set((s) => ({
            swarm: { ...s.swarm, status: 'COMPLETED' },
            orders: s.orders.map((o) =>
              o.id === orderId ? { ...o, collected: true, status: 'COMPLETED' } : o
            ),
            toast: {
              id: Date.now(),
              message: 'Bag marked as collected! Enjoy your meal.',
              tone: 'success',
            },
          })),

        cancelOrder: (orderId, reason) =>
          set((s) => {
            const target = s.orders.find((o) => o.id === orderId);
            if (!target || target.status === 'CANCELLED' || target.collected) {
              return s;
            }
            const isCookingOrLater =
              s.swarm.status === 'COOKING' ||
              s.swarm.status === 'PICKED_UP' ||
              s.swarm.status === 'AT_DROP_POINT';
            const paidAmount = target.finalTotal ?? target.paidTotal;
            const refundAmount = isCookingOrLater
              ? round2(paidAmount * 0.5)
              : round2(paidAmount);

            const updatedOrders = s.orders.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    status: 'CANCELLED' as SwarmStatus,
                    cancelledReason: reason,
                    refund: refundAmount,
                  }
                : o
            );

            const stillHasActiveInSwarm = updatedOrders.some(
              (o) =>
                o.swarmId === s.swarm.id &&
                o.status !== 'CANCELLED' &&
                o.status !== 'REFUNDED' &&
                !o.collected
            );

            const nextActiveOrder = updatedOrders.find(
              (o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED' && !o.collected
            );

            return {
              orders: updatedOrders,
              activeOrderId: nextActiveOrder ? nextActiveOrder.id : null,
              userHasJoined: stillHasActiveInSwarm,
              userBeeIndex: stillHasActiveInSwarm ? s.userBeeIndex : null,
              swarm: {
                ...s.swarm,
                joined:
                  s.swarm.id === target.swarmId && !stillHasActiveInSwarm
                    ? Math.max(0, s.swarm.joined - 1)
                    : s.swarm.joined,
              },
              student: {
                ...s.student,
                swarmCash: round2(s.student.swarmCash + refundAmount),
              },
              toast: {
                id: Date.now(),
                message: `Opted out of Swarm • ₹${refundAmount} refunded to Swarm Cash`,
                tone: 'info',
              },
            };
          }),

        rateOrder: (orderId, rating, issues) =>
          set((s) => ({
            orders: s.orders.map((o) =>
              o.id === orderId ? { ...o, rating, feedbackIssues: issues } : o
            ),
            toast: {
              id: Date.now(),
              message: 'Thanks for your feedback!',
              tone: 'success',
            },
          })),

        updateSwarmFromAdmin: (updates) =>
          set((s) => ({
            swarm: {
              ...s.swarm,
              ...updates,
              dropPoint: updates.hostel ? `${updates.hostel} Gate` : s.swarm.dropPoint,
            },
            toast: {
              id: Date.now(),
              message: 'Swarm batch configuration updated!',
              tone: 'success',
            },
          })),

        startSwarm: ({ startedBy, hostel, slotLabel, closesAt, dropTimeLabel, restaurants }) => {
          const newSwarm: Swarm = {
            id: `${hostel.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`,
            hostel,
            college: get().student.college,
            startedBy: startedBy.trim() || get().student.name,
            dropPoint: `${hostel} Gate`,
            slotLabel: slotLabel.trim() || 'Dinner Swarm',
            dropTimeLabel,
            closesAt,
            goal: 25,
            joined: 0,
            restaurants:
              restaurants && restaurants.length >= 2
                ? restaurants
                : ['green-bowl', 'biryani-junction', 'wok-and-roll'],
            status: 'OPEN',
            minStudentsToRun: 3,
            riderName: 'Suresh K.',
          };

          set({
            swarm: newSwarm,
            cart: {},
            userHasJoined: false,
            userBeeIndex: null,
            lastTierId: getTierForCount(1).id,
            toast: {
              id: Date.now(),
              message: `${newSwarm.startedBy} started ${hostel} Swarm (dispatches at ${dropTimeLabel})! Pick a meal to join.`,
              tone: 'success',
            },
          });

          return newSwarm;
        },

        resetDemo: () => {
          const freshSwarm = createInitialSwarm();
          set({
            swarm: freshSwarm,
            cart: {},
            orders: [],
            activeOrderId: null,
            userHasJoined: false,
            userBeeIndex: null,
            student: { ...DEFAULT_STUDENT },
            lastTierId: getTierForCount(freshSwarm.joined).id,
            toast: {
              id: Date.now(),
              message: 'Demo reset to 14/25 students & 02:14:00 timer.',
              tone: 'info',
            },
          });
        },
      };
    },
    {
      name: 'swiggy-swarm-demo-v2',
      partialize: (state) => ({
        theme: state.theme,
        hasSeenSplash: state.hasSeenSplash,
        student: state.student,
        swarm: state.swarm,
        cart: state.cart,
        orders: state.orders,
        activeOrderId: state.activeOrderId,
        userHasJoined: state.userHasJoined,
        userBeeIndex: state.userBeeIndex,
        lastTierId: state.lastTierId,
      }),
    }
  )
);

export function getCartTotals(cart: Record<string, number>) {
  let itemCount = 0;
  let foodSubtotal = 0;
  const restaurantIds = new Set<string>();

  for (const [itemId, qty] of Object.entries(cart)) {
    if (qty <= 0) continue;
    const item = ALL_ITEMS_MAP[itemId];
    if (!item) continue;
    itemCount += qty;
    foodSubtotal += item.price * qty;
    restaurantIds.add(item.restaurantId);
  }

  return { itemCount, foodSubtotal, restaurantCount: restaurantIds.size };
}
