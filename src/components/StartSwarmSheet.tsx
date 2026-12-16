import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, ChevronUp, Clock, Flame, Play, Star, X } from 'lucide-react';
import { RESTAURANTS } from '../data/restaurants';
import { HOSTELS } from '../data/students';
import { useSwarmStore } from '../store/useSwarmStore';
import { FoodArtwork } from './FoodArtwork';
import { VegBadge } from './VegBadge';

interface StartSwarmSheetProps {
  open: boolean;
  onClose: () => void;
}

const RELATIVE_OPTIONS = [
  { mins: 60, label: '1 hour from now', tag: 'Quick Batch' },
  { mins: 120, label: '2 hours from now', tag: 'Popular' },
  { mins: 180, label: '3 hours from now', tag: 'Plan Ahead' },
  { mins: 1, label: '1 min (Demo)', tag: 'Live Sequence' },
];

const EXACT_SLOTS = [
  { time24: '14:30', label: '2:30 PM', tag: 'Afternoon' },
  { time24: '19:30', label: '7:30 PM', tag: 'Early Dinner' },
  { time24: '20:30', label: '8:30 PM', tag: 'Dinner Peak' },
  { time24: '22:00', label: '10:00 PM', tag: 'Late Night' },
];

const SLOTS = ['Dinner Swarm', 'Lunch Rush', 'Midnight Cravings', 'Evening Snacks'];

function computeExactSlotTimestamp(time24: string): { closesAt: number; label: string } {
  const [hhStr, mmStr] = time24.split(':');
  const hh = Number(hhStr) || 14;
  const mm = Number(mmStr) || 30;
  const target = new Date();
  target.setHours(hh, mm, 0, 0);
  if (target.getTime() <= Date.now() + 60_000) {
    target.setDate(target.getDate() + 1);
  }
  const label = target.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return { closesAt: target.getTime(), label };
}

export const StartSwarmSheet: React.FC<StartSwarmSheetProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { student, startSwarm } = useSwarmStore();

  const [startedBy, setStartedBy] = useState(student.name || 'Praveen');
  const [hostel, setHostel] = useState<string>(student.hostel || 'Hostel A');
  const [slotLabel, setSlotLabel] = useState('Dinner Swarm');
  const [timeMode, setTimeMode] = useState<'relative' | 'exact'>('relative');
  const [relativeMins, setRelativeMins] = useState(60);
  const [exactTime24, setExactTime24] = useState('14:30');
  const [selectedRestaurants, setSelectedRestaurants] = useState<string[]>(
    RESTAURANTS.map((r) => r.id)
  );
  const [expandedMenuId, setExpandedMenuId] = useState<string | null>(RESTAURANTS[0].id);

  const computedPreview = useMemo(() => {
    if (timeMode === 'relative') {
      const target = Date.now() + relativeMins * 60 * 1000;
      const label = new Date(target).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      });
      return { closesAt: target, label };
    }
    return computeExactSlotTimestamp(exactTime24);
  }, [timeMode, relativeMins, exactTime24]);

  const toggleRestaurant = (id: string) => {
    setSelectedRestaurants((prev) => {
      if (prev.includes(id)) {
        // Keep at least 2 Food Street restaurants active
        if (prev.length <= 2) return prev;
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    const created = startSwarm({
      startedBy,
      hostel,
      slotLabel,
      closesAt: computedPreview.closesAt,
      dropTimeLabel: computedPreview.label,
      restaurants: selectedRestaurants,
    });
    onClose();
    navigate(`/swarm/${created.id}`);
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
            dragConstraints={{ top: 0, bottom: 260 }}
            dragElastic={0.15}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90) onClose();
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Start a new Hostel Swarm"
            className="relative w-full max-w-[430px] max-h-[92vh] overflow-y-auto no-scrollbar rounded-t-3xl p-5 pb-7 border-t"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-float)',
            }}
          >
            <div className="w-10 h-1.5 rounded-full mx-auto mb-3" style={{ backgroundColor: 'var(--color-border)' }} />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                  style={{ background: 'linear-gradient(135deg, #FC8019 0%, #FF5200 100%)' }}
                >
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                    Start a New Swarm
                  </h2>
                  <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                    Pick dispatch time &amp; Food Street kitchens
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close start swarm modal"
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleStart} className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="starter-name" className="block text-[11px] font-bold mb-1" style={{ color: 'var(--color-text)' }}>
                    Your Name
                  </label>
                  <input
                    id="starter-name"
                    type="text"
                    required
                    value={startedBy}
                    onChange={(e) => setStartedBy(e.target.value)}
                    placeholder="Alvin"
                    className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold min-h-[42px]"
                    style={{
                      backgroundColor: 'var(--color-surface-muted)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text)',
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="swarm-hostel" className="block text-[11px] font-bold mb-1" style={{ color: 'var(--color-text)' }}>
                    Hostel Drop Point
                  </label>
                  <select
                    id="swarm-hostel"
                    value={hostel}
                    onChange={(e) => setHostel(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold min-h-[42px]"
                    style={{
                      backgroundColor: 'var(--color-surface-muted)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text)',
                    }}
                  >
                    {HOSTELS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold mb-1.5" style={{ color: 'var(--color-text)' }}>
                  Meal Slot
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SLOTS.map((slot) => {
                    const active = slotLabel === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSlotLabel(slot)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors min-h-[34px]"
                        style={{
                          backgroundColor: active ? 'var(--color-primary-soft)' : 'var(--color-surface-muted)',
                          borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                          color: active ? 'var(--color-primary)' : 'var(--color-text)',
                        }}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dispatch Time Mode Switcher */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-bold flex items-center gap-1" style={{ color: 'var(--color-text)' }}>
                    <Clock className="w-3.5 h-3.5 text-[#FC8019]" />
                    When Order Batch Should Go
                  </p>
                  <div
                    className="inline-flex rounded-lg p-0.5 border text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--color-surface-muted)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setTimeMode('relative')}
                      className="px-2.5 py-1 rounded-md transition-colors"
                      style={{
                        backgroundColor: timeMode === 'relative' ? 'var(--color-primary)' : 'transparent',
                        color: timeMode === 'relative' ? '#FFFFFF' : 'var(--color-text-secondary)',
                      }}
                    >
                      In X Hours
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimeMode('exact')}
                      className="px-2.5 py-1 rounded-md transition-colors"
                      style={{
                        backgroundColor: timeMode === 'exact' ? 'var(--color-primary)' : 'transparent',
                        color: timeMode === 'exact' ? '#FFFFFF' : 'var(--color-text-secondary)',
                      }}
                    >
                      Exact Time
                    </button>
                  </div>
                </div>

                {timeMode === 'relative' ? (
                  <div className="grid grid-cols-2 gap-2">
                    {RELATIVE_OPTIONS.map((opt) => {
                      const active = relativeMins === opt.mins;
                      return (
                        <button
                          key={opt.mins}
                          type="button"
                          onClick={() => setRelativeMins(opt.mins)}
                          className="p-2.5 rounded-xl border text-left transition-all min-h-[48px]"
                          style={{
                            backgroundColor: active ? 'var(--color-primary-soft)' : 'var(--color-surface-muted)',
                            borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                          }}
                        >
                          <p className="text-xs font-extrabold" style={{ color: active ? 'var(--color-primary)' : 'var(--color-text)' }}>
                            {opt.label}
                          </p>
                          <p className="text-[10px]" style={{ color: 'var(--color-text-secondary)' }}>
                            {opt.tag}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      {EXACT_SLOTS.map((slot) => {
                        const active = exactTime24 === slot.time24;
                        return (
                          <button
                            key={slot.time24}
                            type="button"
                            onClick={() => setExactTime24(slot.time24)}
                            className="p-2.5 rounded-xl border text-left transition-all min-h-[48px]"
                            style={{
                              backgroundColor: active ? 'var(--color-primary-soft)' : 'var(--color-surface-muted)',
                              borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                            }}
                          >
                            <p className="text-xs font-extrabold tabular-nums" style={{ color: active ? 'var(--color-primary)' : 'var(--color-text)' }}>
                              {slot.label}
                            </p>
                            <p className="text-[10px]" style={{ color: 'var(--color-text-secondary)' }}>
                              {slot.tag}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 border" style={{ backgroundColor: 'var(--color-surface-muted)', borderColor: 'var(--color-border)' }}>
                      <label htmlFor="custom-dispatch-time" className="text-xs font-bold" style={{ color: 'var(--color-text)' }}>
                        Or pick custom time:
                      </label>
                      <input
                        id="custom-dispatch-time"
                        type="time"
                        value={exactTime24}
                        onChange={(e) => setExactTime24(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border text-xs font-extrabold tabular-nums"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text)',
                        }}
                      />
                    </div>
                  </div>
                )}

                <p className="mt-2 text-[11px] font-bold" style={{ color: 'var(--color-green)' }}>
                  Order batch dispatches at {computedPreview.label}
                </p>
              </div>

              {/* Visual Available Restaurants & Signature Food Options */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-bold" style={{ color: 'var(--color-text)' }}>
                    Available Food Street Restaurants ({selectedRestaurants.length}/3 selected)
                  </p>
                  <span className="text-[10px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                    Tap to view dishes
                  </span>
                </div>

                <div className="space-y-2.5">
                  {RESTAURANTS.map((rest) => {
                    const isSelected = selectedRestaurants.includes(rest.id);
                    const isExpanded = expandedMenuId === rest.id;

                    return (
                      <div
                        key={rest.id}
                        className="rounded-2xl border overflow-hidden transition-colors"
                        style={{
                          backgroundColor: isSelected ? 'var(--color-surface)' : 'var(--color-surface-muted)',
                          borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                          opacity: isSelected ? 1 : 0.7,
                        }}
                      >
                        <div className="p-2.5 flex items-center gap-3">
                          <FoodArtwork id={rest.id} emoji={rest.emoji} size="sm" />

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-xs font-extrabold font-display truncate" style={{ color: 'var(--color-text)' }}>
                                {rest.name}
                              </h3>
                              <span
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-extrabold text-white shrink-0"
                                style={{ backgroundColor: 'var(--color-green)' }}
                              >
                                <Star className="w-2.5 h-2.5 fill-current" />
                                {rest.rating}
                              </span>
                            </div>
                            <p className="text-[11px] truncate" style={{ color: 'var(--color-text-secondary)' }}>
                              {rest.cuisine} • {rest.cuisineDetail}
                            </p>
                            <button
                              type="button"
                              onClick={() => setExpandedMenuId(isExpanded ? null : rest.id)}
                              className="mt-1 inline-flex items-center gap-1 text-[10px] font-extrabold"
                              style={{ color: 'var(--color-primary)' }}
                            >
                              {isExpanded ? 'Hide dishes' : `See ${rest.items.length} food options`}
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleRestaurant(rest.id)}
                            aria-label={`${isSelected ? 'Deselect' : 'Select'} ${rest.name}`}
                            className="w-7 h-7 rounded-full flex items-center justify-center border shrink-0 transition-colors"
                            style={{
                              backgroundColor: isSelected ? 'var(--color-primary)' : 'var(--color-surface)',
                              borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                              color: '#FFFFFF',
                            }}
                          >
                            {isSelected && <Check className="w-4 h-4" strokeWidth={3} />}
                          </button>
                        </div>

                        {/* Expandable Signature Dishes Preview */}
                        {isExpanded && (
                          <div
                            className="px-3 pb-2.5 pt-2 swiggy-dotted-divider space-y-1.5"
                            style={{ backgroundColor: 'var(--color-surface-muted)' }}
                          >
                            {rest.items.slice(0, 4).map((dish) => (
                              <div key={dish.id} className="flex items-center justify-between gap-2 text-[11px]">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <VegBadge veg={dish.veg} size="sm" />
                                  <span className="font-semibold truncate" style={{ color: 'var(--color-text)' }}>
                                    {dish.name}
                                  </span>
                                </div>
                                <span className="font-extrabold tabular-nums shrink-0" style={{ color: 'var(--color-text)' }}>
                                  ₹{dish.price}
                                </span>
                              </div>
                            ))}
                            {rest.items.length > 4 && (
                              <p className="text-[10px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                                +{rest.items.length - 4} more dishes available inside menu
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl font-extrabold text-sm text-white flex items-center justify-center gap-2 min-h-[48px] active:scale-[0.98] transition-transform"
                style={{
                  background: 'linear-gradient(90deg, #FC8019 0%, #FF5200 100%)',
                }}
              >
                <Play className="w-4 h-4 fill-current" />
                Start Swarm ({computedPreview.label})
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
