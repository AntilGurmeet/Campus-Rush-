import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { useRef, useState } from 'react';
import type { DirectionVector } from '../game/types';

interface TouchDpadProps {
  onChange: (dir: DirectionVector) => void;
}

export function TouchDpad({ onChange }: TouchDpadProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [activeDir, setActiveDir] = useState<DirectionVector>({ x: 0, y: 0 });

  const updateFromPointer = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const deadZone = 10;

    if (dist < deadZone) {
      setActiveDir({ x: 0, y: 0 });
      onChange({ x: 0, y: 0 });
      return;
    }

    const nx = dx / dist;
    const ny = dy / dist;
    setActiveDir({ x: nx, y: ny });
    onChange({ x: nx, y: ny });
  };

  const reset = () => {
    activePointerId.current = null;
    setActiveDir({ x: 0, y: 0 });
    onChange({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    reset();
  };

  const pressedUp = activeDir.y < -0.35;
  const pressedDown = activeDir.y > 0.35;
  const pressedLeft = activeDir.x < -0.35;
  const pressedRight = activeDir.x > 0.35;

  return (
    <div className="flex w-full shrink-0 items-center justify-center pt-1 pb-1">
      <div
        ref={padRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={reset}
        role="application"
        aria-label="Movement directional pad"
        className="relative grid h-36 w-36 touch-none select-none grid-cols-3 grid-rows-3 gap-1.5 rounded-full bg-white/90 p-2 shadow-md ring-1 ring-emerald-950/10"
      >
        <div />
        <div
          className={`flex items-center justify-center rounded-xl transition-colors ${
            pressedUp
              ? 'bg-emerald-600 text-white shadow-inner'
              : 'bg-emerald-50 text-emerald-800'
          }`}
        >
          <ArrowUp className="h-5 w-5" strokeWidth={2.5} />
        </div>
        <div />

        <div
          className={`flex items-center justify-center rounded-xl transition-colors ${
            pressedLeft
              ? 'bg-emerald-600 text-white shadow-inner'
              : 'bg-emerald-50 text-emerald-800'
          }`}
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
        </div>
        <div className="flex items-center justify-center rounded-full bg-slate-100">
          <div
            className="h-5 w-5 rounded-full bg-emerald-600 transition-transform duration-75"
            style={{
              transform: `translate(${activeDir.x * 9}px, ${activeDir.y * 9}px)`,
            }}
          />
        </div>
        <div
          className={`flex items-center justify-center rounded-xl transition-colors ${
            pressedRight
              ? 'bg-emerald-600 text-white shadow-inner'
              : 'bg-emerald-50 text-emerald-800'
          }`}
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
        </div>

        <div />
        <div
          className={`flex items-center justify-center rounded-xl transition-colors ${
            pressedDown
              ? 'bg-emerald-600 text-white shadow-inner'
              : 'bg-emerald-50 text-emerald-800'
          }`}
        >
          <ArrowDown className="h-5 w-5" strokeWidth={2.5} />
        </div>
        <div />
      </div>
    </div>
  );
}
