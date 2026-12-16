import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FastForward,
  RotateCcw,
  ShieldCheck,
  StepForward,
  Store,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useSwarmStore } from '../store/useSwarmStore';

export const DemoPanel: React.FC = () => {
  const navigate = useNavigate();
  const {
    demoOpen,
    setDemoOpen,
    swarm,
    addStudents,
    fastForwardToClose,
    advanceSwarmStatus,
    resetDemo,
    activeOrderId,
  } = useSwarmStore();

  return (
    <>
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={() => setDemoOpen(true)}
        aria-label="Open Demo Control Panel"
        className="fixed bottom-20 right-4 z-40 flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-extrabold text-white shadow-lg min-h-[44px]"
        style={{
          background: 'linear-gradient(135deg, #1C1E2B 0%, #34384E 100%)',
          boxShadow: 'var(--shadow-float)',
          border: '1px solid rgba(255,255,255,0.16)',
        }}
      >
        <Zap className="w-3.5 h-3.5 text-[#FC8019]" />
        <span>Demo</span>
      </motion.button>

      <AnimatePresence>
        {demoOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDemoOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 260 }}
              dragElastic={0.15}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90) setDemoOpen(false);
              }}
              role="dialog"
              aria-modal="true"
              aria-label="Judge Demo Control Panel"
              className="relative w-full max-w-[430px] rounded-t-3xl p-5 pb-7 border-t touch-pan-y"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-float)',
              }}
            >
              <div className="w-10 h-1.5 rounded-full mx-auto mb-4 cursor-grab" style={{ backgroundColor: 'var(--color-border)' }} />

              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                    Judge Demo Controls
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    Live swarm: <strong className="tabular-nums">{swarm.joined}/{swarm.goal}</strong> • Status: <strong>{swarm.status}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDemoOpen(false)}
                  aria-label="Close demo panel"
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--color-surface-muted)',
                    color: 'var(--color-text)',
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <button
                  type="button"
                  onClick={() => addStudents(1)}
                  className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-extrabold text-white active:scale-95 transition-transform min-h-[44px]"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  <UserPlus className="w-4 h-4" />
                  +1 student join
                </button>
                <button
                  type="button"
                  onClick={() => addStudents(3)}
                  className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-extrabold text-white active:scale-95 transition-transform min-h-[44px]"
                  style={{ backgroundColor: 'var(--color-green)' }}
                >
                  <Users className="w-4 h-4" />
                  +3 students join
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mb-4">
                <button
                  type="button"
                  onClick={fastForwardToClose}
                  className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold border active:scale-95 transition-transform min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--color-surface-muted)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  <FastForward className="w-4 h-4 text-[#FC8019]" />
                  Fast-forward (10s)
                </button>
                <button
                  type="button"
                  onClick={advanceSwarmStatus}
                  className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold border active:scale-95 transition-transform min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--color-surface-muted)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  <StepForward className="w-4 h-4 text-[#1BA672]" />
                  Advance status
                </button>
              </div>

              <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                Quick Jump Views
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  { label: 'Swarm Hero', path: `/swarm/${swarm.id}` },
                  { label: 'Verify ID', path: '/verify' },
                  { label: 'Admin Ops', path: '/admin', icon: ShieldCheck },
                  { label: 'Kitchen KDS', path: '/restaurant', icon: Store },
                  ...(activeOrderId ? [{ label: 'Live Tracker', path: `/track/${activeOrderId}` }] : []),
                  ...(activeOrderId ? [{ label: 'Pickup QR', path: `/pickup/${activeOrderId}` }] : []),
                ].map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setDemoOpen(false);
                      navigate(item.path);
                    }}
                    className="px-3 py-2 rounded-lg text-xs font-bold border min-h-[36px]"
                    style={{
                      backgroundColor: 'var(--color-surface-muted)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text)',
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  resetDemo();
                  setDemoOpen(false);
                  navigate('/home');
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-extrabold border min-h-[44px]"
                style={{
                  borderColor: 'var(--color-danger)',
                  color: 'var(--color-danger)',
                  backgroundColor: 'var(--color-danger-soft)',
                }}
              >
                <RotateCcw className="w-4 h-4" />
                Reset demo state
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
