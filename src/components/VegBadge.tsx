import React from 'react';

export const VegBadge: React.FC<{ veg: boolean; size?: 'sm' | 'md' }> = ({ veg, size = 'md' }) => {
  const dim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const dotDim = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-[4px] border-[1.5px] shrink-0 ${dim}`}
      style={{ borderColor: veg ? 'var(--color-veg)' : 'var(--color-nonveg)' }}
      aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}
      title={veg ? 'Veg' : 'Non-veg'}
    >
      {veg ? (
        <span
          className={`rounded-full ${dotDim}`}
          style={{ backgroundColor: 'var(--color-veg)' }}
        />
      ) : (
        <span
          className="w-0 h-0 border-l-[4px] border-r-[4px] border-b-[7px] border-l-transparent border-r-transparent"
          style={{ borderBottomColor: 'var(--color-nonveg)' }}
        />
      )}
    </span>
  );
};
