import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface SimonTaskProps {
  taskTier: 0 | 1 | 2;
  onComplete: () => void;
  onTone: (idx: number) => void;
  onError: () => void;
}

export function SimonTask({ taskTier, onComplete, onTone, onError }: SimonTaskProps) {
  const maxRound = taskTier === 0 ? 3 : taskTier === 1 ? 4 : 5;
  const sequence = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < maxRound; i++) {
      arr.push(Math.floor(Math.random() * 9));
    }
    return arr;
  }, [maxRound]);

  const [round, setRound] = useState(1);
  const [showingIdx, setShowingIdx] = useState<number | null>(null);
  const [isShowing, setIsShowing] = useState(true);
  const [inputStep, setInputStep] = useState(0);
  const [pressedIdx, setPressedIdx] = useState<number | null>(null);
  const [errorFlash, setErrorFlash] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  const playRound = useCallback(
    (len: number) => {
      clearTimers();
      setIsShowing(true);
      setInputStep(0);
      setShowingIdx(null);

      for (let i = 0; i < len; i++) {
        const start = 360 + i * 480;
        timersRef.current.push(
          window.setTimeout(() => {
            setShowingIdx(sequence[i]);
            onTone(sequence[i]);
          }, start),
        );
        timersRef.current.push(
          window.setTimeout(() => {
            setShowingIdx(null);
          }, start + 300),
        );
      }

      timersRef.current.push(
        window.setTimeout(() => {
          setIsShowing(false);
        }, 360 + len * 480 + 80),
      );
    },
    [sequence, onTone],
  );

  useEffect(() => {
    playRound(round);
    return clearTimers;
  }, [round, playRound]);

  const handlePad = (cellIdx: number) => {
    if (isShowing || errorFlash) return;
    setPressedIdx(cellIdx);
    window.setTimeout(() => setPressedIdx(null), 150);

    if (cellIdx !== sequence[inputStep]) {
      onError();
      setErrorFlash(true);
      window.setTimeout(() => {
        setErrorFlash(false);
        playRound(round);
      }, 420);
      return;
    }

    onTone(cellIdx);
    const nextStep = inputStep + 1;
    if (nextStep === round) {
      if (round >= maxRound) {
        setTimeout(onComplete, 260);
      } else {
        setTimeout(() => setRound((r) => r + 1), 320);
      }
    } else {
      setInputStep(nextStep);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-slate-700 bg-slate-900 p-4">
      <div className="flex w-full items-center justify-between text-xs font-bold text-slate-300">
        <span>{isShowing ? 'Watch left panel...' : 'Repeat on right pad!'}</span>
        <span className="font-mono text-cyan-300">
          Round {round}/{maxRound}
        </span>
      </div>

      <div className="grid w-full grid-cols-2 gap-3">
        {/* Left Display Panel */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-700 bg-slate-950 p-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className={`h-9 rounded-md transition-colors ${
                showingIdx === i
                  ? 'bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.85)]'
                  : 'bg-slate-800'
              }`}
            />
          ))}
        </div>

        {/* Right Interactive Keypad */}
        <div
          className={`grid grid-cols-3 gap-1.5 rounded-xl border p-2 transition-colors ${
            errorFlash ? 'border-red-500 bg-red-950/30' : 'border-slate-700 bg-slate-800'
          }`}
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <button
              key={i}
              type="button"
              disabled={isShowing}
              onClick={() => handlePad(i)}
              aria-label={`Pad ${i + 1}`}
              className={`h-9 cursor-pointer rounded-md border transition-all active:scale-95 ${
                pressedIdx === i
                  ? 'border-emerald-300 bg-emerald-400'
                  : isShowing
                    ? 'cursor-not-allowed border-slate-700 bg-slate-700/60'
                    : 'border-slate-600 bg-slate-600 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
