import React from 'react';

interface QrBlockProps {
  value: string;
  otp: string;
  size?: number;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderModule(r: number, c: number, gridSize: number): boolean | null {
  const checkCorner = (top: number, left: number): boolean | null => {
    const dr = r - top;
    const dc = c - left;
    if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
    if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
    if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
    return false;
  };
  return (
    checkCorner(0, 0) ??
    checkCorner(0, gridSize - 7) ??
    checkCorner(gridSize - 7, 0)
  );
}

/**
 * Deterministic offline SVG QR matrix + 4-digit pickup OTP.
 */
export const QrBlock: React.FC<QrBlockProps> = ({ value, otp, size = 160 }) => {
  const gridSize = 21;
  const seed = hashString(value);

  const cells: boolean[] = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const finder = isFinderModule(r, c, gridSize);
      if (finder !== null) {
        cells.push(finder);
        continue;
      }
      // Separator blank margin around finders
      if (
        (r === 7 && c <= 7) ||
        (c === 7 && r <= 7) ||
        (r === 7 && c >= gridSize - 8) ||
        (c === gridSize - 8 && r <= 7) ||
        (r === gridSize - 8 && c <= 7) ||
        (c === 7 && r >= gridSize - 8)
      ) {
        cells.push(false);
        continue;
      }
      const bitSeed = hashString(`${seed}-${r}-${c}`);
      cells.push(bitSeed % 11 < 5);
    }
  }

  return (
    <div className="flex flex-col items-center">
      <div
        className="p-3 rounded-2xl bg-white border shadow-sm"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${gridSize} ${gridSize}`}
          role="img"
          aria-label={`Pickup QR code for OTP ${otp}`}
          shapeRendering="crispEdges"
        >
          <rect width={gridSize} height={gridSize} fill="#FFFFFF" />
          {cells.map((dark, i) => {
            if (!dark) return null;
            const r = Math.floor(i / gridSize);
            const c = i % gridSize;
            return <rect key={i} x={c} y={r} width={1} height={1} fill="#1B1B1B" />;
          })}
        </svg>
      </div>

      <div className="mt-4 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
          4-Digit Pickup OTP
        </p>
        <div className="flex items-center justify-center gap-2">
          {otp.split('').map((digit, idx) => (
            <span
              key={idx}
              className="w-11 h-12 rounded-xl flex items-center justify-center text-xl font-extrabold font-display tabular-nums border"
              style={{
                backgroundColor: 'var(--color-surface-muted)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              {digit}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
