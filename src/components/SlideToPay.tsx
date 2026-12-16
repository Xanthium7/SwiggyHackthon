import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { ChevronsRight, Loader2 } from 'lucide-react';

interface SlideToPayProps {
  label: string;
  processing?: boolean;
  onConfirm: () => void;
}

/**
 * Swiggy-inspired Slide-to-Pay interaction pill with accessible tap fallback.
 */
export const SlideToPay: React.FC<SlideToPayProps> = ({
  label,
  processing = false,
  onConfirm,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [completed, setCompleted] = useState(false);
  const x = useMotionValue(0);
  const maxDrag = 240;
  const labelOpacity = useTransform(x, [0, 140], [1, 0.15]);

  const triggerConfirm = () => {
    if (processing || completed) return;
    setCompleted(true);
    onConfirm();
  };

  if (processing) {
    return (
      <div
        className="w-full h-14 rounded-2xl flex items-center justify-center gap-2.5 text-sm font-extrabold text-white"
        style={{ backgroundColor: 'var(--color-green)' }}
      >
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Confirming your Swarm spot...</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        ref={trackRef}
        className="relative w-full h-14 rounded-2xl p-1.5 flex items-center overflow-hidden select-none"
        style={{
          background: 'linear-gradient(90deg, #1BA672 0%, #158F61 100%)',
          boxShadow: '0 6px 20px rgba(27, 166, 114, 0.35)',
        }}
      >
        <motion.div
          style={{ opacity: labelOpacity }}
          className="w-full text-center text-sm font-extrabold text-white tracking-wide pointer-events-none pl-8"
        >
          {label}
        </motion.div>

        <motion.button
          type="button"
          drag="x"
          dragConstraints={{ left: 0, right: maxDrag }}
          dragElastic={0.05}
          style={{ x }}
          onDragEnd={(_, info) => {
            const trackWidth = trackRef.current?.offsetWidth ?? 340;
            if (info.offset.x > trackWidth * 0.45) {
              triggerConfirm();
            }
          }}
          onClick={triggerConfirm}
          aria-label={label}
          whileTap={{ scale: 0.96 }}
          className="absolute left-1.5 top-1.5 bottom-1.5 w-12 rounded-xl bg-white flex items-center justify-center shadow-md cursor-grab active:cursor-grabbing"
        >
          <ChevronsRight className="w-5 h-5 text-[#1BA672]" strokeWidth={2.8} />
        </motion.button>
      </div>
      <p className="text-[10px] text-center font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
        Slide the arrow right or tap it to pay instantly
      </p>
    </div>
  );
};
