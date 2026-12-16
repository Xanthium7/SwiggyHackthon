import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useSwarmStore } from '../store/useSwarmStore';
import { DemoPanel } from './DemoPanel';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    theme,
    swarm,
    toast,
    dismissToast,
    lockSwarmAtCutoff,
    advanceSwarmStatus,
  } = useSwarmStore();

  // Sync light/dark CSS variables on documentElement
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Monitor cutoff timer every second
  useEffect(() => {
    if (swarm.status !== 'OPEN') return;
    const id = window.setInterval(() => {
      if (Date.now() >= swarm.closesAt) {
        lockSwarmAtCutoff();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [swarm.status, swarm.closesAt, lockSwarmAtCutoff]);

  // Demo mode auto-progression after cutoff (LOCKED -> COOKING -> PICKED_UP -> AT_DROP_POINT every 14s)
  useEffect(() => {
    if (
      swarm.status === 'LOCKED' ||
      swarm.status === 'COOKING' ||
      swarm.status === 'PICKED_UP'
    ) {
      const id = window.setTimeout(() => {
        advanceSwarmStatus();
      }, 14_000);
      return () => window.clearTimeout(id);
    }
  }, [swarm.status, advanceSwarmStatus]);

  // Auto-dismiss toast after 3.2 seconds
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => {
      dismissToast();
    }, 3200);
    return () => window.clearTimeout(id);
  }, [toast, dismissToast]);

  return (
    <div
      className="min-h-screen w-full max-w-[430px] mx-auto relative flex flex-col shadow-2xl overflow-x-clip"
      style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }}
    >
      {/* Live Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            role="status"
            aria-live="polite"
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-[398px] rounded-2xl px-4 py-3 flex items-center gap-2.5 text-xs font-bold text-white shadow-xl"
            style={{
              backgroundColor:
                toast.tone === 'success'
                  ? 'var(--color-green)'
                  : toast.tone === 'warning'
                  ? '#D97706'
                  : '#1C1E2B',
            }}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : toast.tone === 'warning' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <Info className="w-4 h-4 shrink-0 text-[#FC8019]" />
            )}
            <span className="flex-1">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col">{children}</main>

      {/* Global Demo Control Panel available on every screen */}
      <DemoPanel />
    </div>
  );
};
