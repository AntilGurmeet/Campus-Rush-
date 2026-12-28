import { useEffect, useRef, useState } from 'react';

interface ScanTaskProps {
  taskTier: 0 | 1 | 2;
  onComplete: () => void;
  onTap: () => void;
}

export function ScanTask({ taskTier, onComplete, onTap }: ScanTaskProps) {
  const speed = taskTier === 0 ? 48 : taskTier === 1 ? 36 : 28;
  const [holding, setHolding] = useState(false);
  const [pct, setPct] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!holding || doneRef.current) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPct((prev) => {
        const next = Math.min(100, prev + speed * dt);
        if (next >= 100 && !doneRef.current) {
          doneRef.current = true;
          setTimeout(onComplete, 260);
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [holding, speed, onComplete]);

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-slate-700 bg-slate-900 p-5">
      <div className="relative h-28 w-full overflow-hidden rounded-xl border-2 border-cyan-500/40 bg-slate-950">
        <div className="flex h-full items-center justify-center gap-3 text-cyan-200">
          <span className="text-4xl">🪪</span>
          <div className="text-left font-mono text-xs">
            <p className="font-bold">HANSRAJ RFID SCAN</p>
            <p className="text-cyan-400">
              {pct >= 100 ? 'VERIFIED' : holding ? 'SCANNING...' : 'HOLD PAD BELOW'}
            </p>
            <p className="mt-1 text-base font-bold text-white">{Math.round(pct)}%</p>
          </div>
        </div>
        {/* Animated cyan laser sweep line */}
        <div
          className="absolute inset-x-0 h-1 bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]"
          style={{ top: `${pct}%` }}
        />
      </div>

      <button
        type="button"
        onPointerDown={() => {
          onTap();
          setHolding(true);
        }}
        onPointerUp={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
        onPointerCancel={() => setHolding(false)}
        className={`w-full cursor-pointer touch-none select-none rounded-2xl px-6 py-3.5 font-display text-base font-bold text-white transition-all ${
          holding
            ? 'bg-cyan-500 shadow-[0_0_18px_rgba(6,182,212,0.5)]'
            : 'bg-teal-600 hover:bg-teal-500'
        }`}
      >
        {pct >= 100 ? 'Verified!' : holding ? 'Keep Holding...' : 'Hold to Scan'}
      </button>
    </div>
  );
}
