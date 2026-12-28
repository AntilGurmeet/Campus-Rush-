import { Bell, X } from 'lucide-react';
import { GAME_CONFIG } from '../../game/config';
import type { ActiveMiniTaskSnapshot } from '../../game/types';
import { CalibrateTask } from './CalibrateTask';
import { CardSwipeTask } from './CardSwipeTask';
import { ChartCourseTask } from './ChartCourseTask';
import { KeypadTask } from './KeypadTask';
import { ManifoldsTask } from './ManifoldsTask';
import { ScanTask } from './ScanTask';
import { SimonTask } from './SimonTask';
import { TrashChuteTask } from './TrashChuteTask';
import { UploadTask } from './UploadTask';
import { WiringTask } from './WiringTask';

interface MiniTaskModalProps {
  task: ActiveMiniTaskSnapshot;
  timeRemaining: number;
  onComplete: () => void;
  onCancel: () => void;
  onTap: () => void;
  onWireSnap: () => void;
  onCardSuccess: () => void;
  onSimonTone: (idx: number) => void;
  onError: () => void;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function MiniTaskModal({
  task,
  timeRemaining,
  onComplete,
  onCancel,
  onTap,
  onWireSnap,
  onCardSuccess,
  onSimonTone,
  onError,
}: MiniTaskModalProps) {
  const isUrgent = timeRemaining <= GAME_CONFIG.urgentTimeSeconds;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/60 p-3 sm:p-5">
      <div className="animate-pop-in flex max-h-full w-full max-w-md flex-col overflow-hidden rounded-3xl border-2 border-slate-700 bg-slate-800 shadow-2xl">
        {/* Header bar with building accent color */}
        <div
          className="flex items-center justify-between gap-3 px-4 py-3 text-white"
          style={{ backgroundColor: task.accentColor }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/20 text-xl">
              {task.emoji}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-white/90">
                {task.locationName} · +{task.points} pts
              </p>
              <h2 className="truncate font-display text-base font-extrabold leading-tight sm:text-lg">
                {task.title}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-xs font-bold tabular-nums ${
                isUrgent ? 'bg-red-600 text-white' : 'bg-black/25 text-white'
              }`}
            >
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              {formatClock(timeRemaining)}
            </span>
            <button
              type="button"
              onClick={onCancel}
              aria-label="Close task"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-black/20 text-white transition-colors hover:bg-black/35"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Steel-bezel task panel */}
        <div className="overflow-y-auto p-4">
          <p className="mb-3 text-center text-xs font-medium text-slate-300">
            {task.instruction}
          </p>

          {task.miniTask === 'wires' && (
            <WiringTask
              key={task.instanceKey}
              onComplete={onComplete}
              onWireSnap={onWireSnap}
              onError={onError}
            />
          )}
          {task.miniTask === 'cardSwipe' && (
            <CardSwipeTask
              key={task.instanceKey}
              taskTier={task.taskTier}
              onComplete={onComplete}
              onSuccess={onCardSuccess}
              onError={onError}
            />
          )}
          {task.miniTask === 'keypad' && (
            <KeypadTask
              key={task.instanceKey}
              taskTier={task.taskTier}
              onComplete={onComplete}
              onTap={onTap}
              onError={onError}
            />
          )}
          {task.miniTask === 'calibrate' && (
            <CalibrateTask
              key={task.instanceKey}
              taskTier={task.taskTier}
              onComplete={onComplete}
              onTap={onTap}
              onError={onError}
            />
          )}
          {task.miniTask === 'upload' && (
            <UploadTask
              key={task.instanceKey}
              taskTier={task.taskTier}
              onComplete={onComplete}
              onTap={onTap}
            />
          )}
          {task.miniTask === 'simon' && (
            <SimonTask
              key={task.instanceKey}
              taskTier={task.taskTier}
              onComplete={onComplete}
              onTone={onSimonTone}
              onError={onError}
            />
          )}
          {task.miniTask === 'chart' && (
            <ChartCourseTask
              key={task.instanceKey}
              onComplete={onComplete}
              onTap={onTap}
              onError={onError}
            />
          )}
          {task.miniTask === 'trash' && (
            <TrashChuteTask
              key={task.instanceKey}
              taskTier={task.taskTier}
              onComplete={onComplete}
              onTap={onTap}
            />
          )}
          {task.miniTask === 'manifolds' && (
            <ManifoldsTask
              key={task.instanceKey}
              taskTier={task.taskTier}
              onComplete={onComplete}
              onTap={onTap}
              onError={onError}
            />
          )}
          {task.miniTask === 'scan' && (
            <ScanTask
              key={task.instanceKey}
              taskTier={task.taskTier}
              onComplete={onComplete}
              onTap={onTap}
            />
          )}
        </div>
      </div>
    </div>
  );
}
