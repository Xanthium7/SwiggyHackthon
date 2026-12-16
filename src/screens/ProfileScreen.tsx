import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  Info,
  Moon,
  ShieldCheck,
  Store,
  Sun,
  Wallet,
} from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { TopBar } from '../components/TopBar';
import { useSwarmStore } from '../store/useSwarmStore';

export const ProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const { student, theme, toggleTheme, showToast } = useSwarmStore();
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(student.referralCode);
    } catch {
      // Offline fallback
    }
    setCopied(true);
    showToast(`Copied referral code ${student.referralCode}`, 'success');
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col pb-24">
      <TopBar title="Profile & Swarm Wallet" subtitle="Verified Campus Account" />

      <div className="p-4 space-y-4">
        {/* Student identity card */}
        <div
          className="rounded-2xl p-4 border"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-extrabold text-white shrink-0"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                {student.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                    {student.name}
                  </h2>
                  {student.verified && (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: 'var(--color-green-soft)',
                        color: 'var(--color-green)',
                      }}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Verified Student
                    </span>
                  )}
                </div>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {student.email}
                </p>
                <p className="text-[11px] font-semibold mt-0.5 flex items-center gap-1" style={{ color: 'var(--color-text-secondary)' }}>
                  <GraduationCap className="w-3.5 h-3.5 text-[#FC8019]" />
                  {student.hostel} • {student.college}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/verify')}
              className="text-xs font-extrabold px-3 py-1.5 rounded-lg border min-h-[36px]"
              style={{
                borderColor: 'var(--color-border)',
                color: 'var(--color-primary)',
              }}
            >
              Edit
            </button>
          </div>
        </div>

        {/* Swarm Cash & Total Saved tiles */}
        <div className="grid grid-cols-2 gap-3">
          <div
            className="rounded-2xl p-4 border"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
              <Wallet className="w-4 h-4 text-[#1BA672]" />
              Swarm Cash
            </div>
            <p className="text-2xl font-extrabold font-display tabular-nums" style={{ color: 'var(--color-green)' }}>
              ₹{Math.round(student.swarmCash)}
            </p>
            <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
              Tier refunds &amp; rewards
            </p>
          </div>

          <div
            className="rounded-2xl p-4 border"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="text-xs font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
              Total Saved
            </div>
            <p className="text-2xl font-extrabold font-display tabular-nums" style={{ color: 'var(--color-primary)' }}>
              ₹{Math.round(student.totalSaved)}
            </p>
            <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
              vs normal orders
            </p>
          </div>
        </div>

        {/* Referral Code */}
        <div
          className="rounded-2xl p-4 border flex items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--color-primary-soft)',
            borderColor: 'var(--color-primary-border)',
          }}
        >
          <div>
            <p className="text-xs font-extrabold" style={{ color: 'var(--color-text)' }}>
              Refer Hostel Friends • Earn ₹25
            </p>
            <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
              Share code <strong className="font-mono">{student.referralCode}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="px-3.5 py-2 rounded-xl text-xs font-extrabold text-white inline-flex items-center gap-1.5 min-h-[40px]"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* Theme Preference */}
        <div
          className="rounded-2xl p-4 border flex items-center justify-between"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center gap-2.5">
            {theme === 'dark' ? <Moon className="w-4 h-4 text-[#FC8019]" /> : <Sun className="w-4 h-4 text-[#FC8019]" />}
            <div>
              <p className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>
                Appearance
              </p>
              <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                Currently {theme === 'dark' ? 'Dark' : 'Light'} mode
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="px-3.5 py-2 rounded-xl text-xs font-extrabold border min-h-[40px]"
            style={{
              backgroundColor: 'var(--color-surface-muted)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            Switch to {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        {/* About Swiggy Swarm differentiation (Section 2) */}
        <div
          className="rounded-2xl p-4 border space-y-2"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h3 className="text-sm font-extrabold font-display flex items-center gap-1.5" style={{ color: 'var(--color-text)' }}>
            <Info className="w-4 h-4 text-[#FC8019]" />
            About Swiggy Swarm
          </h3>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <strong>How Swarm differs from Swiggy Group Ordering &amp; Multi-restaurant carts:</strong> Group Ordering uses one shared cart link where one person pays. Swarm is <strong>scheduled, hostel-wide, and asynchronous</strong> — every student pays their own share, receives their own labeled bag, and unlocks <strong>bigger tiered discounts as more hostel mates join</strong>.
          </p>
        </div>

        {/* Judge links to Admin & Partner views */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="py-3 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 min-h-[44px]"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            <ShieldCheck className="w-4 h-4 text-[#FC8019]" />
            Swiggy Ops (/admin)
          </button>
          <button
            type="button"
            onClick={() => navigate('/restaurant')}
            className="py-3 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 min-h-[44px]"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            <Store className="w-4 h-4 text-[#1BA672]" />
            Partner KDS
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};
