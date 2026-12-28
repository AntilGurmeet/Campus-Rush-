import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CaughtPoseSnapshot } from '../game/types';

export interface CaughtDialogueLine {
  speaker: 'principal' | 'student';
  text: string;
}

export const CAUGHT_DIALOGUE_LINES: CaughtDialogueLine[] = [
  { speaker: 'principal', text: "Stop right there! Where do you think you're going?" },
  { speaker: 'student', text: 'Sorry, Madam! I was rushing to finish my tasks.' },
  { speaker: 'principal', text: 'Rushing? The bell is not a suggestion!' },
  { speaker: 'student', text: "Sorry, Madam. It won't happen again." },
  { speaker: 'principal', text: 'Keep doing those sit-ups while you think about it.' },
  { speaker: 'student', text: 'Yes, Madam. Sorry, Madam!' },
];

export const CAUGHT_LINE_DURATION_MS = 2500;

interface CaughtSceneOverlayProps {
  playerName: string;
  poseRef: React.MutableRefObject<CaughtPoseSnapshot>;
  onRetry: () => void;
}

export function CaughtSceneOverlay({
  playerName,
  poseRef,
  onRetry,
}: CaughtSceneOverlayProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const sorryBubbleRef = useRef<HTMLDivElement | null>(null);

  // Sync bubble position smoothly at display refresh rate without React re-renders
  useEffect(() => {
    let rafId = 0;
    let lastLine = -1;

    const updatePositions = () => {
      const pose = poseRef.current;
      if (pose.lineIndex !== lastLine) {
        lastLine = pose.lineIndex;
        setLineIndex(pose.lineIndex);
      }

      if (sorryBubbleRef.current) {
        // Keep cleanly below upper dialogue zone so Sorry! never overlaps dialogue bubbles
        const clampedX = Math.max(16, Math.min(84, pose.sorryX));
        const clampedY = Math.max(32, Math.min(70, pose.sorryY));
        sorryBubbleRef.current.style.left = `${clampedX}%`;
        sorryBubbleRef.current.style.top = `${clampedY}%`;
      }

      rafId = requestAnimationFrame(updatePositions);
    };

    rafId = requestAnimationFrame(updatePositions);
    return () => cancelAnimationFrame(rafId);
  }, [poseRef]);

  const currentLine = CAUGHT_DIALOGUE_LINES[lineIndex] ?? CAUGHT_DIALOGUE_LINES[0];
  const isPrincipal = currentLine.speaker === 'principal';

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-hidden">
      {/* Upper dedicated speech bubble zone (cleanly separated above both heads & Sorry! bubble) */}
      <div className="relative mx-auto mt-[68px] w-full max-w-[660px] px-3 sm:mt-[76px]">
        <div
          key={lineIndex}
          className={`animate-pop-in relative max-w-[440px] rounded-2xl border-2 px-4 py-2.5 shadow-xl sm:px-5 sm:py-3 ${
            isPrincipal
              ? 'mr-auto border-red-600 bg-rose-50 text-rose-950'
              : 'ml-auto border-sky-600 bg-white text-slate-900'
          }`}
        >
          <p
            className={`font-display text-[11px] font-extrabold uppercase tracking-wide ${
              isPrincipal ? 'text-red-700' : 'text-sky-700'
            }`}
          >
            {isPrincipal ? 'Rama Madam (Principal)' : playerName}
          </p>
          <p className="mt-0.5 text-sm font-bold leading-snug sm:text-base">
            &ldquo;{currentLine.text}&rdquo;
          </p>

          {/* Pointer tail anchored cleanly inside the active bubble toward the speaker */}
          <span
            className={`absolute -bottom-2.5 h-4 w-4 rotate-45 border-r-2 border-b-2 ${
              isPrincipal
                ? 'left-16 border-red-600 bg-rose-50 sm:left-24'
                : 'right-16 border-sky-600 bg-white sm:right-24'
            }`}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Bobbing "Sorry!" bubble riding cleanly above/beside the squatting student */}
      <div
        ref={sorryBubbleRef}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 select-none"
        style={{ left: '66%', top: '42%' }}
      >
        <div className="relative rounded-full border-2 border-sky-600 bg-white px-3 py-1 font-display text-xs font-extrabold text-sky-900 shadow-lg sm:px-3.5 sm:text-sm">
          Sorry!
          <span
            className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-sky-600 bg-white"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Always-visible Retry bar anchored cleanly at the bottom */}
      <div className="pointer-events-auto flex flex-col items-center gap-1.5 pb-4 pt-2 sm:pb-6">
        <div className="rounded-full bg-slate-900/80 px-3.5 py-1 text-[11px] font-bold text-white shadow-sm">
          Caught by Rama Madam · Uthak-Baithak Punishment
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-700 px-8 py-3 font-display text-base font-extrabold text-white shadow-xl shadow-red-900/30 ring-2 ring-white/80 transition-all hover:bg-red-800 active:scale-[0.97]"
        >
          <RotateCcw className="h-5 w-5" />
          <span>Retry</span>
        </button>
      </div>
    </div>
  );
}
