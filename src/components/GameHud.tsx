import {
  Bell,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Home,
  Lock,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DIFFICULTIES, GAME_CONFIG } from '../game/config';
import type { HudSnapshot } from '../game/types';

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

interface GameHudBarProps {
  hud: HudSnapshot;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export function GameHudBar({
  hud,
  onToggleMute,
  onToggleCamera,
  onRestart,
  onHome,
}: GameHudBarProps) {
  const isUrgent =
    hud.phase === 'playing' &&
    hud.timeRemaining > 0 &&
    hud.timeRemaining <= GAME_CONFIG.urgentTimeSeconds;

  const diffLabel = DIFFICULTIES[hud.difficulty].label;

  return (
    <header className="pointer-events-auto flex w-full items-center justify-between gap-2 rounded-2xl bg-white/95 px-3.5 py-2 shadow-md ring-1 ring-slate-900/10 sm:gap-4 sm:px-5">
      <div className="flex min-w-0 items-baseline gap-2">
        <h1 className="truncate font-display text-sm font-extrabold tracking-tight text-slate-900 sm:text-lg">
          Hansraj Rush 3D
        </h1>
        <span className="hidden whitespace-nowrap text-xs font-medium text-slate-500 md:inline">
          · Level {hud.levelNumber}/{hud.totalLevels} · {diffLabel}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {hud.phase === 'playing' && (
          <div
            className={`hidden whitespace-nowrap rounded-lg px-2 py-0.5 text-[11px] font-bold sm:inline-flex sm:items-center sm:gap-1 ${
              hud.principalChasing
                ? 'bg-red-600 text-white'
                : hud.principalAnger === 'furious'
                  ? 'bg-red-100 text-red-800 ring-1 ring-red-300'
                  : hud.principalAnger === 'annoyed'
                    ? 'bg-orange-100 text-orange-800 ring-1 ring-orange-300'
                    : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
            }`}
            title="Principal Rama Madam status"
          >
            <span>
              Rama Madam:{' '}
              {hud.principalChasing
                ? 'Chasing!'
                : hud.principalAnger === 'furious'
                  ? 'Furious'
                  : hud.principalAnger === 'annoyed'
                    ? 'Annoyed'
                    : 'Calm'}
            </span>
          </div>
        )}

        <div
          className={`flex items-center gap-1 font-mono text-base font-bold tabular-nums sm:text-xl ${
            isUrgent ? 'text-red-600' : 'text-slate-900'
          }`}
          aria-live={isUrgent ? 'polite' : 'off'}
          aria-label={`Time remaining: ${hud.timeRemaining} seconds`}
        >
          <Bell
            className={`h-4 w-4 sm:h-5 sm:w-5 ${isUrgent ? 'text-red-600' : 'text-amber-600'}`}
            aria-hidden="true"
          />
          <span>{formatClock(hud.timeRemaining)}</span>
        </div>

        <div className="flex items-baseline gap-1 whitespace-nowrap">
          <span className="hidden text-xs font-semibold text-slate-500 sm:inline">Score</span>
          <span className="font-mono text-base font-bold tabular-nums text-emerald-700 sm:text-xl">
            {hud.levelScore}
          </span>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1">
          {hud.phase === 'playing' && (
            <button
              type="button"
              onClick={onToggleCamera}
              className="flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg bg-slate-100/80 px-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200/80 hover:text-slate-900 sm:h-9 sm:px-2.5"
              aria-label="Switch camera POV"
              title={`POV: ${
                hud.cameraMode === 'chase'
                  ? '3rd Person'
                  : hud.cameraMode === 'first'
                    ? '1st Person'
                    : 'Aerial'
              } (C) · Drag mouse to look, scroll to zoom`}
            >
              <Camera className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">
                {hud.cameraMode === 'chase'
                  ? '3rd POV'
                  : hud.cameraMode === 'first'
                    ? '1st POV'
                    : 'Aerial'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:h-9 sm:w-9"
            aria-label={hud.muted ? 'Unmute sound' : 'Mute sound'}
            title={hud.muted ? 'Unmute sound' : 'Mute sound'}
          >
            {hud.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          {hud.phase === 'playing' && (
            <>
              <button
                type="button"
                onClick={onRestart}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:h-9 sm:w-9"
                aria-label="Restart level"
                title="Restart level"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onHome}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:h-9 sm:w-9"
                aria-label="Back to menu"
                title="Back to menu"
              >
                <Home className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

interface TaskDockProps {
  hud: HudSnapshot;
  open: boolean;
  onToggle: () => void;
}

export function TaskDock({ hud, open, onToggle }: TaskDockProps) {
  return (
    <div className="pointer-events-auto flex w-full max-w-[960px] flex-col items-center">
      <button
        type="button"
        onClick={onToggle}
        className="mb-1 inline-flex cursor-pointer items-center gap-1.5 rounded-t-xl bg-white/95 px-3.5 py-1 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-slate-900/10 transition-colors hover:bg-slate-50"
      >
        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        <span>
          Tasks {hud.completedCount}/{hud.totalTasks} · {hud.levelTitle}
        </span>
      </button>

      {open && (
        <div className="w-full overflow-x-auto rounded-2xl bg-white/95 px-3 py-2 shadow-lg ring-1 ring-slate-900/10">
          <ul className="flex min-w-max items-center justify-start gap-2 sm:min-w-0 sm:flex-wrap sm:justify-center">
            {hud.tasks.map((task) => (
              <li
                key={task.id}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs ring-1 transition-opacity ${
                  task.completed
                    ? 'bg-emerald-50 text-slate-500 ring-emerald-200 opacity-70'
                    : task.locked
                      ? 'bg-slate-100 text-slate-500 ring-slate-200 opacity-80'
                      : 'bg-white text-slate-900 ring-slate-200'
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs">
                  {task.completed ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" strokeWidth={3} />
                  ) : task.locked ? (
                    <Lock className="h-3 w-3 text-slate-500" />
                  ) : (
                    task.emoji
                  )}
                </span>
                <span className={`font-semibold whitespace-nowrap ${task.completed ? 'line-through' : ''}`}>
                  {task.title}
                </span>
                <span className="text-[10px] text-slate-500 whitespace-nowrap">
                  · {task.locationName.split(' ')[0]}
                </span>
                <span className="font-mono text-[10px] font-bold tabular-nums text-emerald-700">
                  +{task.points}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
