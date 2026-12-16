import React from 'react';

interface FoodArtworkProps {
  id: string;
  emoji: string;
  size?: 'sm' | 'md' | 'lg';
  badgeText?: string;
}

const PHOTO_MAP: Record<string, string> = {
  'green-bowl': '/assets/rest-green-bowl.jpg',
  'biryani-junction': '/assets/rest-biryani-junction.jpg',
  'wok-and-roll': '/assets/rest-wok-roll.jpg',
};

function getPhotoSrc(id: string): string | null {
  if (PHOTO_MAP[id]) return PHOTO_MAP[id];
  if (id.startsWith('gb-')) return PHOTO_MAP['green-bowl'];
  if (id.startsWith('bj-')) return PHOTO_MAP['biryani-junction'];
  if (id.startsWith('wr-')) return PHOTO_MAP['wok-and-roll'];
  return null;
}

/**
 * Real studio food photography thumbnail for restaurants & dishes,
 * with Swiggy-style bottom scrim discount/time badge.
 */
export const FoodArtwork: React.FC<FoodArtworkProps> = ({
  id,
  emoji,
  size = 'md',
  badgeText,
}) => {
  const photoSrc = getPhotoSrc(id);
  const dimClass =
    size === 'sm'
      ? 'w-16 h-16 rounded-xl text-2xl'
      : size === 'lg'
      ? 'w-24 h-24 rounded-2xl text-4xl'
      : 'w-20 h-20 rounded-2xl text-3xl';

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center shrink-0 shadow-sm border ${dimClass}`}
      style={{
        borderColor: 'var(--color-border)',
        background: 'linear-gradient(135deg, #FF7A18 0%, #FC8019 60%, #F59E0B 100%)',
      }}
      aria-hidden="true"
    >
      {photoSrc ? (
        <img
          src={photoSrc}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="relative z-10 drop-shadow-sm leading-none">{emoji}</span>
      )}

      {badgeText && (
        <div
          className="absolute inset-x-0 bottom-0 pt-3 pb-1 px-1 text-center"
          style={{
            background: 'linear-gradient(180deg, rgba(2,6,12,0) 0%, rgba(2,6,12,0.92) 55%)',
          }}
        >
          <p className="text-[9px] font-extrabold uppercase tracking-wide text-white leading-tight truncate">
            {badgeText}
          </p>
        </div>
      )}
    </div>
  );
};
