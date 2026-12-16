import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, PlusCircle, Share2 } from 'lucide-react';
import { calculateSavings } from '../logic/pricing';
import { useSwarmStore } from '../store/useSwarmStore';
import { CountdownTimer } from './CountdownTimer';

interface SwiggyPromoBannerProps {
  onShare: () => void;
  onStartSwarm: () => void;
}

/**
 * Reusable Swiggy Swarm graphic promo banner using the uploaded artwork
 * (/assets/swarm-banner.jpg) with dynamic overlay text in the center-left cream zone.
 */
export const SwiggyPromoBanner: React.FC<SwiggyPromoBannerProps> = ({
  onShare,
  onStartSwarm,
}) => {
  const navigate = useNavigate();
  const { swarm, userHasJoined } = useSwarmStore();
  const [slide, setSlide] = useState(0);

  const { saved } = calculateSavings(200, swarm.joined);

  const slides = [
    {
      id: 'active-swarm',
      title: `${swarm.startedBy} from ${swarm.hostel} started a Swarm`,
      subtitle: `${swarm.joined}/${swarm.goal} joined • Save ₹${Math.round(saved)} on dinner`,
      cta: userHasJoined ? 'View Swarm' : 'Join Swarm',
      onClick: () => navigate(`/swarm/${swarm.id}`),
    },
    {
      id: 'start-swarm',
      title: `Start a ${swarm.hostel} Swarm`,
      subtitle: `Drop at ${swarm.dropPoint} • Launch a live countdown`,
      cta: 'Start Now',
      onClick: onStartSwarm,
    },
  ];

  const active = slides[slide];

  return (
    <div className="space-y-2">
      <div
        className="relative rounded-2xl overflow-hidden shadow-md border cursor-pointer aspect-[16/8.6]"
        style={{ borderColor: '#FFD6B3' }}
      >
        {/* Uploaded Swiggy Swarm graphic banner background */}
        <img
          src="/assets/swarm-banner.jpg"
          alt="Swiggy Swarm banner"
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />

        {/* Subtle warm-cream readability scrim over the open center-left area only */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,244,230,0.86) 0%, rgba(255,244,230,0.68) 54%, rgba(255,244,230,0) 82%)',
          }}
        />

        {/* Countdown pill tucked cleanly at top-center */}
        <div className="absolute top-2.5 right-3 z-20">
          <CountdownTimer closesAt={swarm.closesAt} status={swarm.status} compact />
        </div>

        {/* Dynamic Reusable Overlay Content inside open center-left space */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            onClick={active.onClick}
            className="relative z-10 h-full flex flex-col justify-end p-4 pr-28"
          >
            <div className="space-y-1">
              <h2 className="text-[15px] font-extrabold font-display leading-snug text-[#1B120C]">
                {active.title}
              </h2>
              <p className="text-xs font-semibold text-[#4A3222] tabular-nums">
                {active.subtitle}
              </p>
            </div>

            <div className="mt-2.5">
              <span
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-extrabold text-white shadow-sm"
                style={{
                  background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 100%)',
                }}
              >
                {active.cta}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots + Share / Start controls */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlide(idx)}
              aria-label={`Banner slide ${idx + 1}`}
              className="rounded-full transition-all"
              style={{
                width: idx === slide ? 16 : 6,
                height: 6,
                backgroundColor: idx === slide ? '#02060C' : 'var(--color-border)',
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-extrabold border min-h-[32px]"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-primary)',
            }}
          >
            <Share2 className="w-3 h-3" />
            Share
          </button>
          <button
            type="button"
            onClick={onStartSwarm}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-extrabold text-white min-h-[32px]"
            style={{ backgroundColor: '#1C1E2B' }}
          >
            <PlusCircle className="w-3 h-3 text-[#FC8019]" />
            Start Swarm
          </button>
        </div>
      </div>
    </div>
  );
};
