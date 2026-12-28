import { useRef, useState } from 'react';

interface CardSwipeTaskProps {
  taskTier: 0 | 1 | 2;
  onComplete: () => void;
  onSuccess: () => void;
  onError: () => void;
}

export function CardSwipeTask({ taskTier, onComplete, onSuccess, onError }: CardSwipeTaskProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const startTimeRef = useRef<number>(0);
  const draggingRef = useRef(false);
  const [cardX, setCardX] = useState(0); // 0 to 100 percentage across slot
  const [status, setStatus] = useState<string>('SWIPE HANSRAJ ID CARD →');
  const [led, setLed] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [done, setDone] = useState(false);

  // Friendly speed window scaled gently by difficulty
  const minMs = taskTier === 2 ? 320 : 250;
  const maxMs = taskTier === 0 ? 1850 : taskTier === 1 ? 1400 : 1050;

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (done) return;
    draggingRef.current = true;
    startTimeRef.current = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
    setStatus('SWIPING...');
    setLed('idle');
    updatePosition(e.clientX);
  };

  const updatePosition = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setCardX(pct);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || done) return;
    updatePosition(e.clientX);
  };

  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || done) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const elapsed = performance.now() - startTimeRef.current;
    if (cardX < 80) {
      onError();
      setStatus('BAD READ. SWIPE ALL THE WAY!');
      setLed('bad');
      setCardX(0);
      return;
    }

    if (elapsed < minMs) {
      onError();
      setStatus('TOO FAST. TRY AGAIN.');
      setLed('bad');
      setCardX(0);
    } else if (elapsed > maxMs) {
      onError();
      setStatus('TOO SLOW. TRY AGAIN.');
      setLed('bad');
      setCardX(0);
    } else {
      onSuccess();
      setDone(true);
      setStatus('ACCEPTED. THANK YOU!');
      setLed('ok');
      setTimeout(onComplete, 360);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-slate-700 bg-slate-800 p-4">
      {/* Digital reader screen */}
      <div className="flex w-full items-center justify-between rounded-xl border border-slate-600 bg-slate-950 px-3 py-2.5">
        <span
          className={`font-mono text-xs font-bold tracking-wide sm:text-sm ${
            led === 'ok'
              ? 'text-emerald-400'
              : led === 'bad'
                ? 'text-red-400'
                : 'text-amber-300'
          }`}
        >
          {status}
        </span>
        <div className="flex items-center gap-1.5">
          <span
            className={`h-3 w-3 rounded-full ${
              led === 'bad' ? 'bg-red-500' : 'bg-red-950'
            }`}
          />
          <span
            className={`h-3 w-3 rounded-full ${
              led === 'ok' ? 'bg-emerald-400' : 'bg-emerald-950'
            }`}
          />
        </div>
      </div>

      {/* Magnetic swipe track */}
      <div
        ref={trackRef}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        className="relative h-28 w-full touch-none select-none overflow-hidden rounded-xl border border-slate-600 bg-slate-900"
      >
        {/* Reader slot rail */}
        <div className="absolute left-2 right-2 top-3 h-2.5 rounded-full bg-slate-950 ring-1 ring-slate-700" />
        <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center font-mono text-[10px] font-bold text-slate-400">
          DRAG CARD LEFT → RIGHT
        </div>

        {/* Hansraj Student ID Card */}
        <div
          className="absolute top-4 flex h-[76px] w-[124px] -translate-x-1/2 cursor-grab flex-col justify-between rounded-xl border border-amber-700/40 bg-amber-50 p-2 shadow-lg active:cursor-grabbing"
          style={{
            left: `calc(62px + ${(cardX / 100)} * (100% - 124px))`,
          }}
        >
          <div className="flex items-center justify-between border-b border-red-800/20 pb-0.5">
            <span className="text-[9px] font-extrabold text-red-800">HANSRAJ DU</span>
            <span className="text-[10px]">🎓</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-7 w-7 rounded bg-sky-600/25 text-center text-sm leading-7">
              🧑
            </div>
            <div className="text-[8px] font-bold leading-tight text-slate-700">
              <p>STUDENT ID</p>
              <p className="font-mono text-slate-500">HRC-2026</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
