import { useMemo, useState } from 'react';

interface ManifoldsTaskProps {
  taskTier: 0 | 1 | 2;
  onComplete: () => void;
  onTap: () => void;
  onError: () => void;
}

export function ManifoldsTask({ taskTier, onComplete, onTap, onError }: ManifoldsTaskProps) {
  const total = taskTier === 0 ? 6 : taskTier === 1 ? 8 : 10;
  const grid = useMemo(
    () => Array.from({ length: total }, (_, i) => i + 1).sort(() => Math.random() - 0.5),
    [total],
  );

  const [nextNum, setNextNum] = useState(1);
  const [errorFlash, setErrorFlash] = useState(false);

  const press = (n: number) => {
    if (n < nextNum) return;
    if (n !== nextNum) {
      onError();
      setErrorFlash(true);
      setTimeout(() => setErrorFlash(false), 260);
      return;
    }
    onTap();
    if (n === total) {
      setNextNum(total + 1);
      setTimeout(onComplete, 200);
    } else {
      setNextNum(n + 1);
    }
  };

  return (
    <div
      className={`rounded-2xl border-2 bg-slate-900 p-4 transition-colors ${
        errorFlash ? 'border-red-500' : 'border-slate-700'
      }`}
    >
      <p className="mb-3 text-center font-mono text-xs font-bold text-sky-300">
        TAP 1 → {total} IN ORDER · NEXT: {nextNum <= total ? nextNum : 'OK!'}
      </p>

      <div
        className={`mx-auto grid gap-2 ${
          total === 6 ? 'max-w-[260px] grid-cols-3' : total === 8 ? 'max-w-[300px] grid-cols-4' : 'max-w-[330px] grid-cols-5'
        }`}
      >
        {grid.map((n) => {
          const done = n < nextNum;
          return (
            <button
              key={n}
              type="button"
              onClick={() => press(n)}
              className={`h-14 cursor-pointer rounded-xl border-2 font-mono text-xl font-extrabold transition-all active:scale-95 ${
                done
                  ? 'border-emerald-300 bg-emerald-500 text-white'
                  : 'border-sky-300/60 bg-slate-700 text-sky-100 hover:bg-sky-600'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}
