import { useEffect, useState } from 'react';

interface UploadTaskProps {
  taskTier: 0 | 1 | 2;
  onComplete: () => void;
  onTap: () => void;
}

export function UploadTask({ taskTier, onComplete, onTap }: UploadTaskProps) {
  const ratePerSec = taskTier === 0 ? 34 : taskTier === 1 ? 26 : 21;
  const [started, setStarted] = useState(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (!started || pct >= 100) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPct((prev) => {
        const next = Math.min(100, prev + ratePerSec * dt);
        if (next >= 100) {
          setTimeout(onComplete, 260);
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, pct, ratePerSec, onComplete]);

  const boost = () => {
    onTap();
    setPct((prev) => {
      const next = Math.min(100, prev + 9);
      if (next >= 100 && prev < 100) {
        setTimeout(onComplete, 260);
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-slate-700 bg-slate-900 p-5 text-white">
      <div className="flex w-full items-center justify-between px-4 text-3xl">
        <span>📁</span>
        <span className="font-mono text-sm font-bold text-cyan-300">
          {started ? '→ → →' : '· · ·'}
        </span>
        <span>🖥️</span>
      </div>

      <div className="w-full overflow-hidden rounded-xl border border-slate-600 bg-slate-950 p-1">
        <div
          className="h-6 rounded-lg bg-emerald-500 transition-all duration-75"
          style={{ width: `${Math.round(pct)}%` }}
        />
      </div>

      <p className="font-mono text-lg font-bold tabular-nums text-emerald-300">
        {Math.round(pct)}% {pct >= 100 ? 'Complete!' : started ? 'Uploading...' : 'Ready'}
      </p>

      {!started ? (
        <button
          type="button"
          onClick={() => {
            onTap();
            setStarted(true);
          }}
          className="w-full cursor-pointer rounded-xl bg-sky-500 px-5 py-3 font-display text-base font-bold text-white transition-all hover:bg-sky-400 active:scale-95"
        >
          Start Upload
        </button>
      ) : pct < 100 ? (
        <button
          type="button"
          onClick={boost}
          className="w-full cursor-pointer rounded-xl bg-amber-500 px-5 py-2.5 font-display text-sm font-bold text-slate-950 transition-all hover:bg-amber-400 active:scale-95"
        >
          Boost Wi-Fi (+9%)
        </button>
      ) : null}
    </div>
  );
}
