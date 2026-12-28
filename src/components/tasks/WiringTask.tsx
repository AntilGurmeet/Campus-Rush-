import { useMemo, useRef, useState } from 'react';

interface WiringTaskProps {
  onComplete: () => void;
  onWireSnap: () => void;
  onError: () => void;
}

const COLORS = [
  { id: 'red', hex: '#EF4444' },
  { id: 'blue', hex: '#3B82F6' },
  { id: 'yellow', hex: '#FACC15' },
  { id: 'pink', hex: '#EC4899' },
];

export function WiringTask({ onComplete, onWireSnap, onError }: WiringTaskProps) {
  const rightOrder = useMemo(
    () => [...COLORS].sort(() => Math.random() - 0.5),
    [],
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [connected, setConnected] = useState<Record<string, number>>({});
  const [errorFlash, setErrorFlash] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const rowY = (idx: number) => 36 + idx * 54;

  const tryConnect = (leftId: string, rightIdx: number) => {
    const rightColor = rightOrder[rightIdx];
    if (!rightColor) return;
    if (leftId === rightColor.id) {
      onWireSnap();
      const next = { ...connected, [leftId]: rightIdx };
      setConnected(next);
      setSelectedLeft(null);
      if (Object.keys(next).length === COLORS.length) {
        setTimeout(onComplete, 260);
      }
    } else {
      onError();
      setErrorFlash(true);
      setSelectedLeft(null);
      setTimeout(() => setErrorFlash(false), 240);
    }
  };

  return (
    <div
      className={`relative rounded-2xl border-2 bg-slate-900 p-3 transition-colors ${
        errorFlash ? 'border-red-500' : 'border-slate-700'
      }`}
    >
      <p className="mb-2 text-center text-xs font-semibold text-slate-300">
        Tap a left wire, then tap its matching right terminal
      </p>

      <div className="relative h-[236px] w-full select-none">
        <svg
          ref={svgRef}
          viewBox="0 0 320 236"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Draw connected Bezier wires */}
          {COLORS.map((c, lIdx) => {
            const rIdx = connected[c.id];
            if (rIdx === undefined) return null;
            const y1 = rowY(lIdx);
            const y2 = rowY(rIdx);
            return (
              <g key={c.id}>
                <path
                  d={`M 36 ${y1} C 130 ${y1}, 190 ${y2}, 284 ${y2}`}
                  stroke="#0F172A"
                  strokeWidth="16"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d={`M 36 ${y1} C 130 ${y1}, 190 ${y2}, 284 ${y2}`}
                  stroke={c.hex}
                  strokeWidth="11"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </svg>

        {/* Left terminal buttons */}
        <div className="absolute left-0 top-0 flex h-full flex-col justify-between py-4">
          {COLORS.map((c) => {
            const isConnected = connected[c.id] !== undefined;
            const isSelected = selectedLeft === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  if (!isConnected) setSelectedLeft(c.id);
                }}
                aria-label={`Left ${c.id} wire`}
                className={`flex h-10 w-12 cursor-pointer items-center justify-center rounded-r-xl border-2 transition-transform active:scale-95 ${
                  isSelected
                    ? 'scale-105 border-white shadow-[0_0_12px_rgba(255,255,255,0.7)]'
                    : isConnected
                      ? 'border-emerald-400 opacity-90'
                      : 'border-slate-950 hover:scale-105'
                }`}
                style={{ backgroundColor: c.hex }}
              >
                <span className="h-2 w-5 rounded bg-white/40" />
              </button>
            );
          })}
        </div>

        {/* Right terminal buttons */}
        <div className="absolute right-0 top-0 flex h-full flex-col justify-between py-4">
          {rightOrder.map((c, rIdx) => {
            const isConnected = Object.values(connected).includes(rIdx);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  if (selectedLeft && !isConnected) {
                    tryConnect(selectedLeft, rIdx);
                  }
                }}
                aria-label={`Right ${c.id} socket`}
                className={`flex h-10 w-12 cursor-pointer items-center justify-center rounded-l-xl border-2 transition-transform active:scale-95 ${
                  isConnected
                    ? 'border-emerald-400'
                    : selectedLeft
                      ? 'border-white/80 hover:scale-105'
                      : 'border-slate-950'
                }`}
                style={{ backgroundColor: c.hex }}
              >
                <span className="h-3 w-3 rounded-full bg-slate-900/50" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
