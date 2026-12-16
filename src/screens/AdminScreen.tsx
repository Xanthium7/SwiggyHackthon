import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Layers, ShieldCheck, TrendingUp } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { ADMIN_CANDIDATE_RESTAURANTS } from '../data/restaurants';
import { HOSTELS } from '../data/students';
import { useSwarmStore } from '../store/useSwarmStore';

export const AdminScreen: React.FC = () => {
  const { swarm, updateSwarmFromAdmin } = useSwarmStore();

  const [hostel, setHostel] = useState(swarm.hostel);
  const [slotLabel, setSlotLabel] = useState(swarm.slotLabel);
  const [dropTimeLabel, setDropTimeLabel] = useState(swarm.dropTimeLabel);
  const [minStudents, setMinStudents] = useState(swarm.minStudentsToRun);
  const [selectedIds, setSelectedIds] = useState<string[]>(swarm.restaurants);

  const selectedList = ADMIN_CANDIDATE_RESTAURANTS.filter((r) => selectedIds.includes(r.id));
  const clusters = new Set(selectedList.map((r) => r.cluster));
  const cuisines = new Set(selectedList.map((r) => r.cuisine));

  const validCount = selectedList.length >= 2 && selectedList.length <= 3;
  const sameCluster = clusters.size <= 1;
  const coversAllCuisines =
    cuisines.has('Veg') && cuisines.has('Non-veg') && cuisines.has('Chinese');
  const isRuleValid = validCount && sameCluster && coversAllCuisines;

  const toggleRestaurant = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRuleValid) return;
    updateSwarmFromAdmin({
      hostel,
      slotLabel,
      dropTimeLabel,
      minStudentsToRun: minStudents,
      restaurants: selectedIds,
    });
  };

  return (
    <div className="min-h-screen flex flex-col pb-12">
      <TopBar title="Swiggy Ops Dashboard" subtitle="Swarm Batch & Unit Economics" showBack />

      <div className="p-4 space-y-4">
        {/* Funding stack & unit economics (Section 6.3) */}
        <section
          className="rounded-2xl p-4 border space-y-3"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#FC8019]" />
            <h2 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
              Funding Stack (per ₹200 order @ top tier)
            </h2>
          </div>

          <div className="space-y-2 text-xs">
            {[
              { label: 'Restaurant (15% batch discount)', val: '₹30', note: 'Prepaid volume & planned cooking window' },
              { label: 'Brand sponsor (10+ students)', val: '₹10', note: 'Snack / beverage sampling spend' },
              { label: 'Swiggy contribution', val: '₹10', note: 'Funded from rider batching savings' },
            ].map((row) => (
              <div
                key={row.label}
                className="rounded-xl p-2.5 flex items-center justify-between gap-2"
                style={{ backgroundColor: 'var(--color-surface-muted)' }}
              >
                <div>
                  <p className="font-bold" style={{ color: 'var(--color-text)' }}>
                    {row.label}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                    {row.note}
                  </p>
                </div>
                <span className="font-extrabold text-sm tabular-nums text-[#1BA672]">{row.val}</span>
              </div>
            ))}
          </div>

          <div
            className="rounded-xl p-3 border text-[11px] leading-relaxed"
            style={{
              backgroundColor: 'var(--color-green-soft)',
              borderColor: 'var(--color-green-border)',
              color: 'var(--color-text)',
            }}
          >
            <strong>Why fees are waived:</strong> Batching drops rider cost from ~₹55 to ~₹12/order (₹120 per 10-order trip). Revenue: 20% commission + 5% Swarm Pick fee.
          </div>

          <div className="pt-1">
            <p className="text-xs font-extrabold mb-2 flex items-center gap-1.5" style={{ color: 'var(--color-text)' }}>
              <TrendingUp className="w-4 h-4 text-[#1BA672]" />
              Illustrative Swiggy Batch Profit
            </p>
            <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
              {[
                { size: '8 students', profit: '~₹60' },
                { size: '20 students', profit: '~₹100' },
                { size: '40 students', profit: '~₹290' },
              ].map((b) => (
                <div
                  key={b.size}
                  className="rounded-xl p-2.5 border"
                  style={{
                    backgroundColor: 'var(--color-surface-muted)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                    {b.size}
                  </p>
                  <p className="text-sm font-extrabold text-[#1BA672]">{b.profit}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Create / configure swarm with Section 6.4 validation */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl p-4 border space-y-3"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#FC8019]" />
            <h2 className="text-sm font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
              Configure Hostel Swarm Batch
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="admin-hostel" className="block text-[11px] font-bold mb-1">
                Hostel
              </label>
              <select
                id="admin-hostel"
                value={hostel}
                onChange={(e) => setHostel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border text-xs min-h-[40px]"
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
            <div>
              <label htmlFor="admin-min" className="block text-[11px] font-bold mb-1">
                Min Students
              </label>
              <input
                id="admin-min"
                type="number"
                min={1}
                max={10}
                value={minStudents}
                onChange={(e) => setMinStudents(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border text-xs min-h-[40px]"
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="admin-slot" className="block text-[11px] font-bold mb-1">
                Slot Label
              </label>
              <input
                id="admin-slot"
                type="text"
                value={slotLabel}
                onChange={(e) => setSlotLabel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border text-xs min-h-[40px]"
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              />
            </div>
            <div>
              <label htmlFor="admin-drop" className="block text-[11px] font-bold mb-1">
                Drop Time
              </label>
              <input
                id="admin-drop"
                type="text"
                value={dropTimeLabel}
                onChange={(e) => setDropTimeLabel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border text-xs min-h-[40px]"
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              />
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold mb-1.5" style={{ color: 'var(--color-text)' }}>
              Pick 2–3 Restaurants (Same Cluster + Veg, Non-veg &amp; Chinese)
            </p>
            <div className="space-y-1.5">
              {ADMIN_CANDIDATE_RESTAURANTS.map((r) => {
                const checked = selectedIds.includes(r.id);
                return (
                  <label
                    key={r.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer text-xs"
                    style={{
                      backgroundColor: checked ? 'var(--color-primary-soft)' : 'var(--color-surface-muted)',
                      borderColor: checked ? 'var(--color-primary)' : 'var(--color-border)',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRestaurant(r.id)}
                        className="accent-[#FC8019]"
                      />
                      <span>{r.emoji}</span>
                      <div>
                        <p className="font-bold">{r.name}</p>
                        <p className="text-[10px]" style={{ color: 'var(--color-text-secondary)' }}>
                          {r.cuisine} • {r.cluster} • ★{r.rating}
                        </p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {!isRuleValid ? (
            <div
              role="alert"
              className="rounded-xl p-2.5 text-[11px] font-bold flex items-start gap-2"
              style={{
                backgroundColor: 'var(--color-danger-soft)',
                color: 'var(--color-danger)',
              }}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Rule violation:{' '}
                {!validCount
                  ? 'Select 2–3 restaurants. '
                  : !sameCluster
                  ? 'All restaurants must be in the same cluster (Food Street). '
                  : 'Selection must cover Veg, Non-veg, and Chinese.'}
              </span>
            </div>
          ) : (
            <div
              className="rounded-xl p-2.5 text-[11px] font-bold flex items-center gap-2"
              style={{
                backgroundColor: 'var(--color-green-soft)',
                color: 'var(--color-green)',
              }}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Valid Food Street cluster &amp; full cuisine coverage!
            </div>
          )}

          <button
            type="submit"
            disabled={!isRuleValid}
            className="w-full py-3 rounded-xl font-extrabold text-sm text-white min-h-[44px] disabled:opacity-40"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Save Swarm Batch
          </button>
        </form>
      </div>
    </div>
  );
};
