import { ArrowRight, Home, RotateCcw } from 'lucide-react';
import { DIFFICULTIES } from '../game/config';
import type { HudSnapshot } from '../game/types';

interface EndModalProps {
  hud: HudSnapshot;
  onNextLevel: () => void;
  onReplay: () => void;
  onHome: () => void;
}

export function EndModal({ hud, onNextLevel, onReplay, onHome }: EndModalProps) {
  const isLevelWin = hud.phase === 'level_win';
  const isCampaignWin = hud.phase === 'campaign_win';
  const isWin = isLevelWin || isCampaignWin;
  const isCaught = hud.phase === 'lose' && hud.loseReason === 'caught';
  const diffLabel = DIFFICULTIES[hud.difficulty].label;

  return (
    <div className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6">
      <div className="animate-pop-in flex max-h-full w-full max-w-md flex-col overflow-y-auto rounded-3xl bg-white p-6 text-center shadow-2xl ring-1 ring-slate-900/10 sm:p-7">
        <div
          className={`mx-auto mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${
            isWin ? 'bg-amber-100' : 'bg-red-100'
          }`}
          aria-hidden="true"
        >
          {isCampaignWin ? '🏆' : isLevelWin ? '🎓' : isCaught ? '😤' : '🔔'}
        </div>

        <p className="text-xs font-semibold text-slate-500">
          Level {hud.levelNumber} of {hud.totalLevels} · {diffLabel}
        </p>

        <h2 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {isCampaignWin
            ? 'Hansraj Champion!'
            : isLevelWin
              ? 'Level Complete!'
              : isCaught
                ? 'Caught by Rama Madam!'
                : "Time's Up!"}
        </h2>

        <p className="mt-1.5 text-sm text-slate-600">
          {isCampaignWin
            ? `You conquered all ${hud.totalLevels} levels across Hansraj College with ${hud.secondsLeftOnWin}s left.`
            : isLevelWin
              ? `You beat the bell on ${hud.levelTitle} with ${hud.secondsLeftOnWin} ${
                  hud.secondsLeftOnWin === 1 ? 'second' : 'seconds'
                } to spare.`
              : isCaught
                ? `Principal Rama Madam caught up in her sports shoes on ${hud.levelTitle}! Sneak behind campus buildings next time (${hud.completedCount}/${hud.totalTasks} tasks done).`
                : `The bell rang before you finished ${hud.levelTitle}. You completed ${hud.completedCount} of ${hud.totalTasks} tasks.`}
        </p>

        <div className="mt-5 rounded-2xl bg-slate-50 px-5 py-3.5 text-sm ring-1 ring-slate-200/70">
          <div className="flex items-center justify-between py-1 text-slate-600">
            <span>Task points</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {hud.baseScore}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 text-slate-600">
            <span>
              Time bonus{' '}
              {isWin && (
                <span className="text-xs text-slate-400">
                  ({hud.secondsLeftOnWin}s × {hud.bonusRate})
                </span>
              )}
            </span>
            <span className="font-mono font-semibold tabular-nums text-emerald-700">
              +{hud.timeBonus}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
            <span>Level score</span>
            <span className="font-mono text-2xl tabular-nums text-emerald-700">
              {hud.levelScore}
            </span>
          </div>

          {hud.totalCampaignScore > hud.levelScore && isWin && (
            <div className="mt-1.5 flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Total run score</span>
              <span className="font-mono tabular-nums text-slate-800">
                {hud.totalCampaignScore}
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-2">
          {isLevelWin ? (
            <button
              type="button"
              onClick={onNextLevel}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-700 px-6 py-3 font-display text-base font-bold text-white shadow-md transition-all hover:bg-red-800 active:scale-[0.98]"
            >
              <span>Next Level</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={isCampaignWin ? onHome : onReplay}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-700 px-6 py-3 font-display text-base font-bold text-white shadow-md transition-all hover:bg-red-800 active:scale-[0.98]"
            >
              <RotateCcw className="h-4.5 w-4.5" />
              <span>{isCampaignWin ? 'Play Again' : 'Try Again'}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            {isLevelWin && (
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay</span>
              </button>
            )}
            <button
              type="button"
              onClick={onHome}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-200 ${
                isLevelWin ? '' : 'col-span-2'
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              <span>Levels &amp; Difficulty</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
