import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HIVE_STUDENTS } from '../data/students';
import { getTierForCount } from '../logic/pricing';
import { useSwarmStore } from '../store/useSwarmStore';
import { ShadedBee } from './ShadedBee';

interface HiveProps {
  joined: number;
  goal?: number;
  userHasJoined?: boolean;
  compact?: boolean;
}

const FLIGHT_PATHS: Array<{
  x: number;
  y: number;
  dir: 1 | -1;
  ampX: number;
  ampY: number;
  dur: number;
  delay: number;
}> = [
  { x: 14, y: 17, dir: 1, ampX: 12, ampY: 6, dur: 4.4, delay: 0.0 },
  { x: 38, y: 14, dir: -1, ampX: 14, ampY: 5, dur: 4.9, delay: 0.3 },
  { x: 64, y: 18, dir: 1, ampX: 11, ampY: 7, dur: 4.2, delay: 0.7 },
  { x: 86, y: 15, dir: -1, ampX: 10, ampY: 6, dur: 5.1, delay: 0.2 },

  { x: 24, y: 34, dir: 1, ampX: 13, ampY: 7, dur: 4.6, delay: 0.5 },
  { x: 50, y: 32, dir: -1, ampX: 15, ampY: 6, dur: 4.3, delay: 0.1 },
  { x: 76, y: 36, dir: 1, ampX: 12, ampY: 6, dur: 5.0, delay: 0.8 },
  { x: 11, y: 49, dir: 1, ampX: 10, ampY: 8, dur: 4.7, delay: 0.4 },

  { x: 37, y: 50, dir: -1, ampX: 14, ampY: 6, dur: 4.1, delay: 0.6 },
  { x: 63, y: 48, dir: 1, ampX: 13, ampY: 7, dur: 4.8, delay: 0.2 },
  { x: 88, y: 51, dir: -1, ampX: 9, ampY: 6, dur: 4.5, delay: 0.9 },
  { x: 20, y: 66, dir: -1, ampX: 12, ampY: 6, dur: 5.2, delay: 0.3 },

  { x: 46, y: 67, dir: 1, ampX: 14, ampY: 7, dur: 4.3, delay: 0.7 },
  { x: 73, y: 64, dir: -1, ampX: 11, ampY: 6, dur: 4.6, delay: 0.1 },
  { x: 14, y: 82, dir: 1, ampX: 11, ampY: 5, dur: 4.9, delay: 0.5 },
  { x: 38, y: 83, dir: -1, ampX: 13, ampY: 6, dur: 4.4, delay: 0.8 },

  { x: 61, y: 81, dir: 1, ampX: 12, ampY: 5, dur: 4.7, delay: 0.2 },
  { x: 84, y: 82, dir: -1, ampX: 10, ampY: 6, dur: 4.2, delay: 0.6 },
  { x: 28, y: 23, dir: -1, ampX: 10, ampY: 6, dur: 5.0, delay: 0.4 },
  { x: 54, y: 24, dir: 1, ampX: 11, ampY: 5, dur: 4.5, delay: 0.9 },

  { x: 80, y: 27, dir: -1, ampX: 10, ampY: 6, dur: 4.8, delay: 0.3 },
  { x: 31, y: 58, dir: 1, ampX: 12, ampY: 6, dur: 4.3, delay: 0.7 },
  { x: 56, y: 57, dir: -1, ampX: 11, ampY: 7, dur: 4.9, delay: 0.1 },
  { x: 78, y: 74, dir: 1, ampX: 9, ampY: 5, dur: 4.4, delay: 0.5 },
  { x: 48, y: 75, dir: -1, ampX: 12, ampY: 5, dur: 4.6, delay: 0.8 },
];

const CONFETTI_DOTS = [
  { x: -85, y: -44, color: '#FC8019' },
  { x: 76, y: -48, color: '#1BA672' },
  { x: -58, y: 46, color: '#5134B6' },
  { x: 84, y: 38, color: '#FC8019' },
  { x: 0, y: -62, color: '#22C55E' },
  { x: -94, y: 6, color: '#F59E0B' },
  { x: 96, y: -8, color: '#1BA672' },
];

export const Hive: React.FC<HiveProps> = ({
  joined,
  goal = 25,
  userHasJoined = false,
  compact = false,
}) => {
  const storeUserBeeIndex = useSwarmStore((s) => s.userBeeIndex);
  const filledCount = Math.min(goal, joined);
  const overflow = Math.max(0, joined - goal);
  const openSpots = Math.max(0, goal - joined);
  const userIndex = userHasJoined
    ? storeUserBeeIndex !== null && storeUserBeeIndex < filledCount
      ? storeUserBeeIndex
      : filledCount - 1
    : -1;

  const tier = getTierForCount(joined);
  const prevTierRef = useRef(tier.id);
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    if (prevTierRef.current !== tier.id) {
      prevTierRef.current = tier.id;
      setCelebrating(true);
      const id = window.setTimeout(() => setCelebrating(false), 1000);
      return () => window.clearTimeout(id);
    }
  }, [tier.id]);

  if (compact) {
    const previewCount = Math.min(6, filledCount);
    return (
      <div
        role="img"
        aria-label={`${joined} of ${goal} students joined`}
        className="flex items-center justify-between gap-2"
      >
        <div className="flex items-center -space-x-1">
          {Array.from({ length: previewCount }).map((_, idx) => (
            <motion.div
              key={idx}
              animate={{
                y: [0, idx % 2 === 0 ? -3 : 3, 0],
                rotate: idx % 2 === 0 ? [-4, 4, -4] : [4, -4, 4],
              }}
              transition={{ duration: 2.2 + (idx % 3) * 0.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ShadedBee facing={idx % 2 === 0 ? 1 : -1} size={28} flapDuration={0.18 + (idx % 3) * 0.03} />
            </motion.div>
          ))}
          {joined > previewCount && (
            <span
              className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold"
              style={{ backgroundColor: '#1C1E2B', color: '#FFFFFF' }}
            >
              +{joined - previewCount} buzzing
            </span>
          )}
        </div>
        <span className="text-[11px] font-bold tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
          {openSpots > 0 ? `${openSpots} spots open` : 'Hive full!'}
        </span>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${joined} of ${goal} students joined`}
      className="w-full relative"
    >
      {/* Free-flying 3D-shaded Bee Swarm Sky Window */}
      <div
        className="relative w-full h-[276px] rounded-2xl overflow-hidden border select-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, var(--color-primary-soft) 0%, var(--color-surface-muted) 88%)',
          borderColor: 'var(--color-primary-border)',
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(252,128,25,0.35) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <AnimatePresence>
          {celebrating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center z-20"
            >
              <motion.div
                initial={{ scale: 0.4, opacity: 0.9 }}
                animate={{ scale: 2.1, opacity: 0 }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
                className="w-28 h-28 rounded-full border-4"
                style={{ borderColor: 'var(--color-green)' }}
              />
              {CONFETTI_DOTS.map((dot, i) => (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                  animate={{ x: dot.x, y: dot.y, scale: 1.25, opacity: 0 }}
                  transition={{ duration: 0.78, ease: 'easeOut' }}
                  className="absolute w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: dot.color }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {filledCount === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
            <ShadedBee facing={1} size={46} flapDuration={0.22} />
            <p className="text-xs font-extrabold mt-2" style={{ color: 'var(--color-text)' }}>
              Hive is open!
            </p>
            <p className="text-[11px] mt-0.5 max-w-[210px]" style={{ color: 'var(--color-text-secondary)' }}>
              Pick a meal below to be the first bee in this Swarm.
            </p>
          </div>
        )}

        {Array.from({ length: filledCount }).map((_, idx) => {
          const path = FLIGHT_PATHS[idx % FLIGHT_PATHS.length];
          const isUser = idx === userIndex;
          // Ensure non-user student labels skip index shifts cleanly
          const nonUserNameIdx = userIndex !== -1 && idx > userIndex ? idx - 1 : idx;
          const studentName = isUser ? 'You' : HIVE_STUDENTS[nonUserNameIdx % HIVE_STUDENTS.length];
          const cruiseX = path.dir * path.ampX;

          return (
            <motion.div
              key={`bee-fly-${idx}`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: 1,
                opacity: 1,
                x: [0, cruiseX, -cruiseX * 0.4, 0],
                y: [0, -path.ampY, path.ampY * 0.7, 0],
                rotate: path.dir === 1 ? [-4, 6, -2, -4] : [4, -6, 2, 4],
              }}
              transition={{
                scale: { type: 'spring', stiffness: 320, damping: 20 },
                opacity: { duration: 0.25 },
                x: { duration: path.dur, repeat: Infinity, ease: 'easeInOut', delay: path.delay },
                y: { duration: path.dur * 0.85, repeat: Infinity, ease: 'easeInOut', delay: path.delay },
                rotate: { duration: path.dur * 0.9, repeat: Infinity, ease: 'easeInOut', delay: path.delay },
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
              style={{
                left: `${path.x}%`,
                top: `${path.y}%`,
                zIndex: isUser ? 20 : 10,
              }}
            >
              <ShadedBee
                facing={path.dir}
                isUser={isUser}
                size={isUser ? 40 : 32}
                flapDuration={0.15 + (idx % 4) * 0.025}
              />
              <span
                className="mt-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold whitespace-nowrap shadow-xs"
                style={{
                  backgroundColor: isUser ? '#1BA672' : 'var(--color-surface)',
                  color: isUser ? '#FFFFFF' : 'var(--color-text)',
                  border: isUser ? '1px solid #FFFFFF' : '1px solid var(--color-primary-border)',
                }}
              >
                {studentName}
              </span>
            </motion.div>
          );
        })}

        <div className="absolute bottom-2.5 right-2.5 left-2.5 flex items-center justify-between pointer-events-none">
          <span
            className="text-[10px] font-bold px-2.5 py-1 rounded-full border backdrop-blur-sm"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            Live stream • {joined} students flying in
          </span>
          <span
            className="text-[10px] font-extrabold px-2.5 py-1 rounded-full tabular-nums shadow-sm"
            style={{
              backgroundColor: '#1C1E2B',
              color: '#FFFFFF',
            }}
          >
            {overflow > 0 ? `25+ active (${joined})` : `${openSpots} open`}
          </span>
        </div>
      </div>
    </div>
  );
};
