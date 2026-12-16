import React from 'react';
import { motion } from 'framer-motion';
import { Bike, MapPin, MessageCircle, Phone, Star, Store } from 'lucide-react';
import { getStatusMeta } from '../logic/stateMachine';
import { useSwarmStore } from '../store/useSwarmStore';
import { SwarmStatus } from '../types';

interface SwiggyLiveMapProps {
  status: SwarmStatus;
  dropPoint: string;
  riderName: string;
}

function getRiderPoint(status: SwarmStatus): { x: number; y: number; rotation: number } {
  switch (status) {
    case 'LOCKED':
      return { x: 58, y: 158, rotation: -35 };
    case 'COOKING':
      return { x: 86, y: 136, rotation: -30 };
    case 'PICKED_UP':
      return { x: 196, y: 90, rotation: -12 };
    case 'AT_DROP_POINT':
    case 'COMPLETED':
      return { x: 296, y: 58, rotation: 0 };
    default:
      return { x: 58, y: 158, rotation: 0 };
  }
}

/**
 * Swiggy-styled interactive Google-Map-like campus delivery tracker
 * rendered after the order batch has been dispatched (LOCKED -> COOKING -> PICKED_UP -> AT_DROP_POINT).
 */
export const SwiggyLiveMap: React.FC<SwiggyLiveMapProps> = ({
  status,
  dropPoint,
  riderName,
}) => {
  const { showToast } = useSwarmStore();
  const meta = getStatusMeta(status);
  const rider = getRiderPoint(status);

  return (
    <div
      className="rounded-2xl overflow-hidden border"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Google-Maps style vector campus canvas */}
      <div className="relative h-[220px] w-full overflow-hidden bg-[#EAEFF5]">
        <svg
          viewBox="0 0 360 200"
          className="w-full h-full object-cover"
          aria-label={`Live map showing ${riderName} riding from Food Street to ${dropPoint}`}
        >
          {/* Campus park green zones */}
          <rect x="0" y="0" width="360" height="200" fill="#E9EEF4" />
          <path d="M18 18 L120 18 L110 78 L18 78 Z" fill="#D5ECD9" rx="10" />
          <path d="M210 118 L342 118 L342 186 L210 186 Z" fill="#D5ECD9" rx="10" />
          {/* Campus blocks */}
          <rect x="140" y="18" width="60" height="44" rx="6" fill="#DCE3EC" />
          <rect x="26" y="102" width="52" height="40" rx="6" fill="#DCE3EC" />
          <rect x="135" y="132" width="62" height="44" rx="6" fill="#DCE3EC" />

          {/* Road network */}
          <path d="M0 92 L360 92" stroke="#FFFFFF" strokeWidth="14" />
          <path d="M126 0 L126 200" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M242 0 L242 200" stroke="#FFFFFF" strokeWidth="12" />
          <path
            d="M52 162 C 110 162, 132 108, 194 92 C 236 82, 265 62, 304 56"
            stroke="#FFFFFF"
            strokeWidth="16"
            fill="none"
            strokeLinecap="round"
          />

          {/* Road labels */}
          <text x="20" y="88" fontSize="8" fontWeight="700" fill="#64748B">
            Food Street Rd
          </text>
          <text x="150" y="112" fontSize="8" fontWeight="700" fill="#64748B">
            Campus Main Ave
          </text>

          {/* Planned route polyline (dashed muted) */}
          <path
            d="M52 162 C 110 162, 132 108, 194 92 C 236 82, 265 62, 304 56"
            stroke="#94A3B8"
            strokeWidth="4"
            strokeDasharray="6 6"
            fill="none"
            strokeLinecap="round"
          />

          {/* Active Swiggy Orange route polyline */}
          <motion.path
            d="M52 162 C 110 162, 132 108, 194 92 C 236 82, 265 62, 304 56"
            stroke="#FC8019"
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0.15 }}
            animate={{
              pathLength:
                status === 'LOCKED'
                  ? 0.08
                  : status === 'COOKING'
                  ? 0.25
                  : status === 'PICKED_UP'
                  ? 0.65
                  : 1,
            }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
          />

          {/* Origin Marker: Food Street */}
          <g transform="translate(52, 162)">
            <circle r="13" fill="#1C1E2B" />
            <circle r="10" fill="#FC8019" />
          </g>

          {/* Destination Geofence Pulse: Hostel Drop Point */}
          <g transform="translate(304, 56)">
            <circle r="20" fill="#1BA672" fillOpacity="0.18" />
            <circle r="11" fill="#1BA672" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        </svg>

        {/* HTML Overlay Labels for crisp pins */}
        <div className="absolute left-3 bottom-3 px-2 py-1 rounded-lg bg-[#1C1E2B] text-white text-[10px] font-extrabold flex items-center gap-1 shadow">
          <Store className="w-3 h-3 text-[#FC8019]" />
          Food Street
        </div>

        <div className="absolute right-3 top-3 px-2.5 py-1 rounded-lg bg-[#1BA672] text-white text-[10px] font-extrabold flex items-center gap-1 shadow">
          <MapPin className="w-3 h-3" />
          {dropPoint}
        </div>

        {/* Moving Swiggy Delivery Rider Scooter Pin */}
        <motion.div
          animate={{
            left: `${(rider.x / 360) * 100}%`,
            top: `${(rider.y / 200) * 100}%`,
            rotate: rider.rotation,
          }}
          transition={{ type: 'spring', stiffness: 90, damping: 16 }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
        >
          <div className="w-10 h-10 rounded-full bg-[#FF5200] border-2 border-white shadow-lg flex items-center justify-center text-white">
            <Bike className="w-5 h-5" />
          </div>
        </motion.div>
      </div>

      {/* Swiggy-style Floating ETA & Delivery Executive Bottom Card */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                {meta.etaText}
              </span>
              <span
                className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: 'var(--color-green-soft)',
                  color: 'var(--color-green)',
                }}
              >
                On Time
              </span>
            </div>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
              {meta.description}
            </p>
          </div>
        </div>

        <div className="swiggy-dotted-divider pt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm text-white shrink-0"
              style={{ backgroundColor: '#1C1E2B' }}
            >
              {riderName.slice(0, 1)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-extrabold truncate" style={{ color: 'var(--color-text)' }}>
                  {riderName} • Swiggy Partner
                </p>
                <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#1BA672]">
                  <Star className="w-3 h-3 fill-current" />
                  4.8
                </span>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                Carrying {dropPoint} labeled batch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => showToast(`Calling ${riderName} (masked campus line)...`, 'info')}
              aria-label="Call delivery partner"
              className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--color-surface-muted)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-primary)',
              }}
            >
              <Phone className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => showToast(`Chatting with ${riderName}...`, 'info')}
              aria-label="Chat with delivery partner"
              className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--color-surface-muted)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-green)',
              }}
            >
              <MessageCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
