import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface ShadedBeeProps {
  facing?: 1 | -1;
  isUser?: boolean;
  mood?: 'idle' | 'cheering';
  flapDuration?: number;
  size?: number;
}

/**
 * Bold outlined orange-amber Bee matching the user's reference vector illustration,
 * with independent flapping front/back wings and left/right facing flip.
 */
export const ShadedBee: React.FC<ShadedBeeProps> = ({
  facing = 1,
  isUser = false,
  mood = 'idle',
  flapDuration = 0.18,
  size = 36,
}) => {
  const clipId = `ref-bee-clip-${useId().replace(/:/g, '')}`;
  const fillColor = isUser ? '#22C55E' : '#FF9800';
  const wingFill = isUser ? '#4ADE80' : '#FFA726';

  return (
    <motion.div
      animate={
        mood === 'cheering'
          ? { y: [0, -6, 0, -4, 0], rotate: [0, -6, 6, -3, 0] }
          : undefined
      }
      transition={
        mood === 'cheering'
          ? { duration: 0.7, ease: 'easeOut' }
          : undefined
      }
      className="inline-flex items-center justify-center"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        style={{ transform: facing === -1 ? 'scaleX(-1)' : undefined }}
        aria-hidden="true"
        className="overflow-visible drop-shadow-[0_2px_4px_rgba(0,0,0,0.16)]"
      >
        {/* Antennae (facing right) */}
        <path
          d="M42 22 C43 17, 46 14, 49 14"
          stroke="#0A0A0A"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M45.5 23.5 C47 19.5, 49.5 18, 51.5 18.5"
          stroke="#0A0A0A"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Back Wing (flaps smoothly) */}
        <motion.path
          d="M32 28 C21 27, 13 21, 15 14 C17 8, 28 11, 33 25 Z"
          fill={wingFill}
          stroke="#0A0A0A"
          strokeWidth="2.8"
          strokeLinejoin="round"
          style={{ transformOrigin: '32px 27px' }}
          animate={{
            scaleY: [1, 0.38, 1],
            rotate: [-14, 18, -14],
          }}
          transition={{
            duration: flapDuration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Bee Body with pointed stinger on bottom-left and rounded head on top-right */}
        <g transform="rotate(-32 34 36)">
          <defs>
            <clipPath id={clipId}>
              <path d="M12 36 C17 31, 23 26, 34 26 C44 26, 51 30, 51 36 C51 42, 44 46, 34 46 C23 46, 17 41, 12 36 Z" />
            </clipPath>
          </defs>

          <path
            d="M12 36 C17 31, 23 26, 34 26 C44 26, 51 30, 51 36 C51 42, 44 46, 34 46 C23 46, 17 41, 12 36 Z"
            fill={fillColor}
            stroke="#0A0A0A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {/* Bold Black Stripes */}
          <g clipPath={`url(#${clipId})`}>
            <rect x="24" y="24" width="5.5" height="24" fill="#0A0A0A" />
            <rect x="33.5" y="24" width="5.5" height="24" fill="#0A0A0A" />
          </g>
        </g>

        {/* Front Wing (rapid flutter) */}
        <motion.path
          d="M34 27 C23 20, 20 8, 28 5 C35 2, 41 12, 36 26 Z"
          fill={fillColor}
          stroke="#0A0A0A"
          strokeWidth="2.8"
          strokeLinejoin="round"
          style={{ transformOrigin: '34px 26px' }}
          animate={{
            scaleY: [0.42, 1, 0.42],
            rotate: [16, -18, 16],
          }}
          transition={{
            duration: flapDuration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </svg>
    </motion.div>
  );
};
