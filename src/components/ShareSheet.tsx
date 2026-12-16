import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, MessageCircle, Share2, X } from 'lucide-react';
import { getNextTier } from '../logic/pricing';
import { useSwarmStore } from '../store/useSwarmStore';

interface ShareSheetProps {
  open: boolean;
  onClose: () => void;
}

export const ShareSheet: React.FC<ShareSheetProps> = ({ open, onClose }) => {
  const { swarm, student, showToast } = useSwarmStore();
  const [copied, setCopied] = useState(false);

  const { nextTier, studentsNeeded } = getNextTier(swarm.joined);
  const inviteLink = `${window.location.origin}/swarm/${swarm.id}?ref=${student.referralCode}`;
  const whatsappMsg = `🐝 Join ${swarm.hostel} ${swarm.slotLabel} on Swiggy Swarm! ${swarm.joined}/${swarm.goal} students are in — ${
    nextTier
      ? `just ${studentsNeeded} more unlock ${Math.round(nextTier.discountPct * 100)}% off + ₹0 delivery!`
      : '25% off + ₹0 delivery is unlocked!'
  } Order before ${swarm.dropTimeLabel}: ${inviteLink}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
    } catch {
      // Fallback ignored offline
    }
    setCopied(true);
    showToast('Swarm invite link copied!', 'success');
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 240 }}
            dragElastic={0.15}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90) onClose();
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Invite hostel friends"
            className="relative w-full max-w-[430px] rounded-t-3xl p-5 pb-8 border-t"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="w-10 h-1.5 rounded-full mx-auto mb-3" style={{ backgroundColor: 'var(--color-border)' }} />

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Share2 className="w-5 h-5 text-[#FC8019]" />
                <h3 className="text-base font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                  Invite {swarm.hostel} Friends
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share sheet"
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs mb-3" style={{ color: 'var(--color-text-secondary)' }}>
              Share in your hostel WhatsApp group — every student who joins drops the bill for everyone! Earn ₹25 Swarm Cash per referral.
            </p>

            <div
              className="rounded-xl p-3 text-xs leading-relaxed mb-4 border"
              style={{
                backgroundColor: 'var(--color-surface-muted)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              {whatsappMsg}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold border min-h-[48px]"
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              >
                {copied ? <Check className="w-4 h-4 text-[#1BA672]" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy link'}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(whatsappMsg)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white min-h-[48px]"
                style={{ backgroundColor: '#1BA672' }}
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
