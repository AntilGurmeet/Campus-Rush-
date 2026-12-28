import { useEffect, useRef, useState } from 'react';

interface CalibrateTaskProps {
  taskTier: 0 | 1 | 2;
  onComplete: () => void;
  onTap: () => void;
  onError: () => void;
}

const RING_COLORS = ['#FACC15', '#38BDF8', '#A78BFA'];

export function CalibrateTask({ taskTier, onComplete, onTap, onError }: CalibrateTaskProps) {
  const speeds = useRef(
    taskTier === 0 ? [120, 145, 165] : taskTier === 1 ? [160, 195, 225] : [205, 240, 275],
  );
  const tolerance = taskTier === 0 ? 38 : taskTier === 1 ? 30 : 24;

  const [activeIdx, setActiveIdx] = useState(0);
  const [angles, setAngles] = useState([20, 150, 260]);
  const [locked, setLocked] = useState([false, false, false]);
  const anglesRef = useRef([20, 150, 260]);
  const lockedRef = useRef([false, false, false]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const next = [...anglesRef.current];
      for (let i = 0; i < 3; i++) {
        if (!lockedRef.current[i]) {
          next[i] = (next[i] + speeds.current[i] * dt) % 360;
        }
      }
      anglesRef.current = next;
      setAngles(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleLock = () => {
    const idx = activeIdx;
    if (idx > 2) return;
    const angle = anglesRef.current[idx];
    // Target right-side connector is at angle 0 / 360
    const dist = Math.min(angle, 360 - angle);
    if (dist <= tolerance) {
      onTap();
      const nextLocked = [...lockedRef.current];
      nextLocked[idx] = true;
      anglesRef.current[idx] = 0;
      lockedRef.current = nextLocked;
      setLocked(nextLocked);
      if (idx === 2) {
        setActiveIdx(3);
        setTimeout(onComplete, 260);
      } else {
        setActiveIdx(idx + 1);
      }
    } else {
      onError();
      // Classic Among Us reset to ring 0 on miss only in Hard; otherwise gentle retry!
      if (taskTier === 2) {
        lockedRef.current = [false, false, false];
        setLocked([false, false, false]);
        setActiveIdx(0);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-slate-700 bg-slate-900 p-4">
      <p className="text-xs font-semibold text-slate-300">
        Lock each ring when the notch hits the right arrow
      </p>

      <div className="flex w-full flex-col gap-2.5">
        {[0, 1, 2].map((i) => {
          const isCurrent = activeIdx === i;
          const isDone = locked[i];
          return (
            <div
              key={i}
              className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
                isDone
                  ? 'border-emerald-500/60 bg-emerald-950/40'
                  : isCurrent
                    ? 'border-white/60 bg-slate-800'
                    : 'border-slate-700 bg-slate-900 opacity-60'
              }`}
            >
              <div className="relative h-12 w-12 shrink-0">
                <svg viewBox="0 0 60 60" className="h-full w-full">
                  <circle cx="30" cy="30" r="22" fill="none" stroke="#334155" strokeWidth="6" />
                  <g transform={`rotate(${angles[i]} 30 30)`}>
                    <line
                      x1="30"
                      y1="30"
                      x2="52"
                      y2="30"
                      stroke={RING_COLORS[i]}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </g>
                  <circle cx="30" cy="30" r="6" fill={isDone ? '#10B981' : '#94A3B8'} />
                </svg>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-amber-300">◀ TARGET</span>
                <button
                  type="button"
                  disabled={!isCurrent}
                  onClick={handleLock}
                  className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-bold transition-all active:scale-95 ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                        ? 'bg-sky-500 text-white hover:bg-sky-400'
                        : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {isDone ? 'LOCKED' : 'LOCK'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
