import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ShadedBee } from '../components/ShadedBee';
import { useSwarmStore } from '../store/useSwarmStore';

const SLIDES = [
  {
    id: 'order-together',
    stepLabel: '1. Join a Hostel Swarm',
    title: 'Order together',
    subtitle:
      'Join your hostel’s scheduled dinner or lunch swarm before cutoff. Pick from Food Street favourites.',
    image: '/assets/onboard-order-together.jpg',
    pill: 'Batch the delivery, not the food',
  },
  {
    id: 'watch-meter',
    stepLabel: '2. Unlock Tier Discounts',
    title: 'Watch the meter fill',
    subtitle:
      'As more hostel mates join the Swarm, delivery fees drop to ₹0 and food discounts climb up to 25%.',
    image: '/assets/onboard-watch-meter.jpg',
    pill: 'Save up to ₹115+ per meal',
  },
  {
    id: 'collect-bag',
    stepLabel: '3. Pickup with QR',
    title: 'Collect your own bag',
    subtitle:
      'One rider drops individually labeled bags at your hostel gate. Unlock QR on arrival — zero bill splitting.',
    image: '/assets/onboard-collect-bag.jpg',
    pill: 'Labeled bags • Hostel gate drop',
  },
];

export const SplashScreen: React.FC = () => {
  const navigate = useNavigate();
  const { setHasSeenSplash, student } = useSwarmStore();
  const [slideIdx, setSlideIdx] = useState(0);

  const slide = SLIDES[slideIdx];

  const handleGetStarted = () => {
    setHasSeenSplash(true);
    navigate(student.verified ? '/home' : '/verify');
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between p-5 pb-7"
      style={{ backgroundColor: 'var(--color-surface)' }}
    >
      {/* Top Bar: Swiggy Swarm wordmark + discreet Skip */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: 'var(--color-primary-soft)', border: '1px solid var(--color-primary-border)' }}
          >
            <ShadedBee facing={1} size={28} flapDuration={0.22} />
          </div>
          <div>
            <span
              className="text-lg font-extrabold font-display tracking-tight block leading-none"
              style={{ color: 'var(--color-text)' }}
            >
              Swiggy <span style={{ color: 'var(--color-primary)' }}>Swarm</span>
            </span>
            <span className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              The bigger the swarm, the smaller the bill
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setHasSeenSplash(true);
            navigate('/home');
          }}
          className="text-xs font-extrabold px-3 py-2 rounded-full min-h-[36px] transition-opacity hover:opacity-80"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Skip
        </button>
      </div>

      {/* Hero Spot Illustration + Copy (Swiggy onboarding layout) */}
      <div className="flex-1 flex flex-col justify-center my-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -40 && slideIdx < SLIDES.length - 1) {
                setSlideIdx((i) => i + 1);
              } else if (info.offset.x > 40 && slideIdx > 0) {
                setSlideIdx((i) => i - 1);
              }
            }}
            className="cursor-grab active:cursor-grabbing select-none"
          >
            {/* Large flat-vector spot illustration card */}
            <div
              className="w-full aspect-[4/3.6] rounded-3xl overflow-hidden border mb-6 shadow-sm relative"
              style={{
                backgroundColor: '#FFF6ED',
                borderColor: 'var(--color-primary-border)',
              }}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              <span
                className="absolute top-3 left-3 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.92)',
                  color: '#FC8019',
                }}
              >
                {slide.stepLabel}
              </span>
            </div>

            {/* Clean Editorial Copy */}
            <div className="text-center px-2">
              <h1
                className="text-2xl font-extrabold font-display tracking-tight mb-2"
                style={{ color: 'var(--color-text)' }}
              >
                {slide.title}
              </h1>
              <p
                className="text-sm leading-relaxed mb-3.5 max-w-[320px] mx-auto"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {slide.subtitle}
              </p>
              <span
                className="inline-block text-[11px] font-extrabold px-3 py-1 rounded-full"
                style={{
                  backgroundColor: 'var(--color-green-soft)',
                  color: 'var(--color-green)',
                }}
              >
                {slide.pill}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Control Deck: Swiggy elongated orange dot stepper + CTA */}
      <div className="space-y-4">
        <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Onboarding steps">
          {SLIDES.map((s, idx) => {
            const isActive = idx === slideIdx;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSlideIdx(idx)}
                aria-label={`Step ${idx + 1}: ${s.title}`}
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: isActive ? 26 : 8,
                  backgroundColor: isActive ? '#FC8019' : 'var(--color-border)',
                }}
              />
            );
          })}
        </div>

        <div className="space-y-2">
          {slideIdx < SLIDES.length - 1 ? (
            <button
              type="button"
              onClick={() => setSlideIdx((i) => i + 1)}
              className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white flex items-center justify-center gap-2 active:scale-[0.98] transition-transform min-h-[50px] shadow-md"
              style={{
                background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 100%)',
              }}
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGetStarted}
              className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white flex items-center justify-center gap-2 active:scale-[0.98] transition-transform min-h-[50px] shadow-md"
              style={{
                background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 100%)',
              }}
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={handleGetStarted}
            className="w-full py-2 text-xs font-bold min-h-[38px]"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {student.verified ? 'Continue as Verified Student →' : 'Verify student ID (.edu / .ac.in) →'}
          </button>
        </div>
      </div>
    </div>
  );
};
