import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Flame, PackageCheck, Users } from 'lucide-react';
import { useSwarmStore } from '../store/useSwarmStore';

const SLIDES = [
  {
    id: 'order-together',
    title: 'Order together',
    subtitle: 'Join your hostel’s scheduled dinner or lunch swarm before cutoff. Pick from Food Street favourites.',
    icon: Users,
    emoji: '🐝🍛',
    pill: 'Batch the delivery, not the food',
  },
  {
    id: 'watch-meter',
    title: 'Watch the meter fill',
    subtitle: 'As more hostel mates join the 5×5 Hive, delivery fees drop to ₹0 and food discounts climb to 25%.',
    icon: Flame,
    emoji: '📉💚',
    pill: 'Up to ₹115+ saved per meal',
  },
  {
    id: 'collect-bag',
    title: 'Collect your own bag',
    subtitle: 'One rider drops individually labeled bags at your hostel gate. Show QR or OTP — zero bill splitting.',
    icon: PackageCheck,
    emoji: '🛍️📱',
    pill: 'Labeled bags • Hostel gate drop',
  },
];

export const SplashScreen: React.FC = () => {
  const navigate = useNavigate();
  const { setHasSeenSplash, student } = useSwarmStore();
  const [slideIdx, setSlideIdx] = useState(0);

  const slide = SLIDES[slideIdx];
  const Icon = slide.icon;

  const handleGetStarted = () => {
    setHasSeenSplash(true);
    navigate(student.verified ? '/home' : '/verify');
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between p-5 pb-8"
      style={{ backgroundColor: 'var(--color-surface)' }}
    >
      {/* Top wordmark (text wordmark + bee, no real Swiggy logo) */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            🐝
          </div>
          <div>
            <span className="text-lg font-extrabold font-display tracking-tight block leading-none" style={{ color: 'var(--color-text)' }}>
              Swiggy <span style={{ color: 'var(--color-primary)' }}>Swarm</span>
            </span>
            <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              Campus Group Batches
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setHasSeenSplash(true);
            navigate('/home');
          }}
          className="text-xs font-bold px-3 py-2 rounded-full min-h-[36px]"
          style={{
            backgroundColor: 'var(--color-surface-muted)',
            color: 'var(--color-text-secondary)',
          }}
        >
          Skip to app
        </button>
      </div>

      {/* Swipeable / interactive card */}
      <div className="my-6 flex-1 flex flex-col justify-center">
        <div className="mb-6 text-center">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full mb-3"
            style={{
              backgroundColor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
            }}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Student-only Hostel Delivery
          </span>
          <h1 className="text-2xl font-extrabold font-display leading-tight" style={{ color: 'var(--color-text)' }}>
            The bigger the swarm,
            <br />
            <span style={{ color: 'var(--color-primary)' }}>the smaller the bill.</span>
          </h1>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -40 && slideIdx < SLIDES.length - 1) {
                setSlideIdx((i) => i + 1);
              } else if (info.offset.x > 40 && slideIdx > 0) {
                setSlideIdx((i) => i - 1);
              }
            }}
            className="rounded-3xl p-6 border text-center cursor-grab active:cursor-grabbing"
            style={{
              backgroundColor: 'var(--color-surface-muted)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="text-5xl mb-4" aria-hidden="true">
              {slide.emoji}
            </div>
            <div
              className="w-10 h-10 rounded-full mx-auto mb-3 flex items-center justify-center text-white"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <Icon className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold font-display mb-2" style={{ color: 'var(--color-text)' }}>
              {slide.title}
            </h2>
            <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-text-secondary)' }}>
              {slide.subtitle}
            </p>
            <span
              className="inline-block text-xs font-bold px-3 py-1 rounded-full"
              style={{
                backgroundColor: 'var(--color-green-soft)',
                color: 'var(--color-green)',
              }}
            >
              {slide.pill}
            </span>
          </motion.div>
        </AnimatePresence>

        {/* Dots + Prev/Next */}
        <div className="flex items-center justify-center gap-2 mt-5">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`View slide ${idx + 1}: ${s.title}`}
              className="h-2.5 rounded-full transition-all min-w-[10px]"
              style={{
                width: idx === slideIdx ? 28 : 10,
                backgroundColor:
                  idx === slideIdx ? 'var(--color-primary)' : 'var(--color-border)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Bottom CTAs */}
      <div className="space-y-2.5">
        {slideIdx < SLIDES.length - 1 ? (
          <button
            type="button"
            onClick={() => setSlideIdx((i) => i + 1)}
            className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white flex items-center justify-center gap-2 active:scale-[0.98] transition-transform min-h-[48px]"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Next
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleGetStarted}
            className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white flex items-center justify-center gap-2 active:scale-[0.98] transition-transform min-h-[48px]"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Get started
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={handleGetStarted}
          className="w-full py-2.5 text-xs font-bold min-h-[40px]"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {student.verified ? 'Continue as Verified Student →' : 'Verify student ID (.edu / .ac.in) →'}
        </button>
      </div>
    </div>
  );
};
