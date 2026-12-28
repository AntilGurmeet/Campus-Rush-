import { useEffect, useRef, useState } from 'react';

interface TrashChuteTaskProps {
  taskTier: 0 | 1 | 2;
  onComplete: () => void;
  onTap: () => void;
}

const DEBRIS = ['☕', '📄', '🥤', '🍂', '🍟', '🧃', '🍂', '📄', '☕', '🥤'];

export function TrashChuteTask({ taskTier, onComplete, onTap }: TrashChuteTaskProps) {
  const drainRate = taskTier === 0 ? 52 : taskTier === 1 ? 40 : 32;
  const [holding, setHolding] = useState(false);
  const [fillPct, setFillPct] = useState(100);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!holding || doneRef.current) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setFillPct((prev) => {
        const next = Math.max(0, prev - drainRate * dt);
        if (next <= 0 && !doneRef.current) {
          doneRef.current = true;
          setTimeout(onComplete, 240);
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [holding, drainRate, onComplete]);

  const visibleCount = Math.ceil((fillPct / 100) * DEBRIS.length);

  return (
    <div className="flex items-stretch justify-center gap-4 rounded-2xl border-2 border-slate-700 bg-slate-900 p-4">
      {/* Chute window showing cups/leaves tumbling out */}
      <div className="relative flex h-44 w-44 flex-col justify-end overflow-hidden rounded-xl border-4 border-slate-600 bg-slate-950 p-2">
        <div
          className={`flex flex-wrap-reverse justify-center gap-1.5 text-2xl transition-transform ${
            holding ? 'translate-y-4 duration-100' : ''
          }`}
        >
          {DEBRIS.slice(0, visibleCount).map((icon, idx) => (
            <span key={idx} className={holding ? 'animate-bounce' : ''}>
              {icon}
            </span>
          ))}
        </div>
        {fillPct === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-emerald-950/70 font-mono text-sm font-bold text-emerald-300">
            CHUTE EMPTY!
          </div>
        )}
      </div>

      {/* Hold-to-pull heavy lever */}
      <div className="flex flex-col items-center justify-between py-1">
        <span className="font-mono text-xs font-bold text-slate-300">
          {Math.round(100 - fillPct)}%
        </span>
        <button
          type="button"
          onPointerDown={() => {
            onTap();
            setHolding(true);
          }}
          onPointerUp={() => setHolding(false)}
          onPointerLeave={() => setHolding(false)}
          onPointerCancel={() => setHolding(false)}
          className={`flex h-28 w-20 cursor-pointer touch-none select-none flex-col items-center justify-center rounded-2xl border-2 font-display text-xs font-bold text-white shadow-lg transition-all ${
            holding
              ? 'translate-y-2 border-emerald-400 bg-emerald-600'
              : 'border-red-400 bg-red-600 hover:bg-red-500'
          }`}
        >
          <span className="text-xl">{holding ? '▼' : '▲'}</span>
          <span className="mt-1">{holding ? 'PULLING' : 'HOLD'}</span>
        </button>
        <span className="text-[10px] font-semibold text-slate-400">Hold lever</span>
      </div>
    </div>
  );
}
