import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, LayoutGrid, MapPin, Moon, Sun } from 'lucide-react';
import { useSwarmStore } from '../store/useSwarmStore';

interface TopBarProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  isHome?: boolean;
  rightSlot?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  isHome = false,
  rightSlot,
}) => {
  const navigate = useNavigate();
  const { student, theme, toggleTheme } = useSwarmStore();

  return (
    <header
      className="sticky top-0 z-20 px-4 py-3 border-b"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-divider)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {showBack && (
            <button
              type="button"
              onClick={() => (onBack ? onBack() : navigate(-1))}
              aria-label="Go back"
              className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center shrink-0 hover:opacity-80"
              style={{ color: 'var(--color-text)' }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          {isHome ? (
            <button
              type="button"
              onClick={() => navigate('/verify')}
              className="flex items-center gap-2 min-w-0 text-left min-h-[44px]"
              aria-label="Change hostel or verification"
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                }}
              >
                <MapPin className="w-4 h-4 fill-current" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-extrabold font-display truncate" style={{ color: 'var(--color-text)' }}>
                    {student.hostel}, Campus
                  </span>
                  <ChevronDown className="w-4 h-4 shrink-0" style={{ color: 'var(--color-primary)' }} />
                </div>
                <p className="text-[11px] truncate" style={{ color: 'var(--color-text-secondary)' }}>
                  {student.college}
                </p>
              </div>
            </button>
          ) : (
            <div className="min-w-0">
              <h1 className="text-base font-extrabold font-display truncate" style={{ color: 'var(--color-text)' }}>
                {title ?? 'Swiggy Swarm'}
              </h1>
              {subtitle && (
                <p className="text-[11px] truncate" style={{ color: 'var(--color-text-secondary)' }}>
                  {subtitle}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {rightSlot}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-10 h-10 rounded-xl flex items-center justify-center border transition-colors"
            style={{
              backgroundColor: 'var(--color-surface-muted)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {isHome && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              aria-label="Open Swiggy Ops and Partner views"
              className="w-10 h-10 rounded-xl flex items-center justify-center border transition-colors"
              style={{
                backgroundColor: 'var(--color-surface-muted)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
