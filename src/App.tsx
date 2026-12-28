/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { CaughtSceneOverlay } from './components/CaughtSceneOverlay';
import { EndModal } from './components/EndModal';
import { GameHudBar, TaskDock } from './components/GameHud';
import { Minimap } from './components/Minimap';
import { StartScreen } from './components/StartScreen';
import { MiniTaskModal } from './components/tasks/MiniTaskModal';
import { TouchDpad } from './components/TouchDpad';
import { useIsTouchDevice } from './components/useIsTouchDevice';
import {
  DEFAULT_PLAYER_PROFILE,
  DIFFICULTIES,
  GAME_CONFIG,
  type DifficultyId,
} from './game/config';
import { HansrajEngine3D } from './game/engine3d';
import { HANSRAJ_LEVELS, resolveLevelTasks } from './game/levels';
import type {
  CaughtPoseSnapshot,
  DirectionVector,
  HudSnapshot,
  MinimapState,
  PlayerCustomization,
} from './game/types';

function createInitialHud(): HudSnapshot {
  const firstLevel = HANSRAJ_LEVELS[0];
  const tasks = resolveLevelTasks(firstLevel);
  return {
    phase: 'start',
    loseReason: null,
    difficulty: 'normal',
    levelIndex: 0,
    levelNumber: firstLevel.id,
    totalLevels: HANSRAJ_LEVELS.length,
    levelTitle: firstLevel.title,
    timeRemaining: Math.round(firstLevel.baseTimeSeconds * DIFFICULTIES.normal.timeMultiplier),
    levelScore: 0,
    baseScore: 0,
    timeBonus: 0,
    secondsLeftOnWin: 0,
    bonusRate: DIFFICULTIES.normal.bonusPointsPerSecond,
    totalCampaignScore: 0,
    completedCount: 0,
    totalTasks: tasks.length,
    activeMiniTask: null,
    toast: null,
    muted: false,
    cameraMode: 'chase',
    principalAnger: 'calm',
    principalChasing: false,
    principalAlertPct: 0,
    playerProfile: { ...DEFAULT_PLAYER_PROFILE },
    tasks: tasks.map((t) => ({
      id: t.id,
      buildingId: t.buildingId,
      title: t.title,
      locationName: t.locationName,
      emoji: t.emoji,
      points: t.points,
      completed: false,
      locked: Boolean(t.requiresOthers),
      accentColor: t.accentColor,
    })),
  };
}

function createInitialMinimap(): MinimapState {
  return {
    playerX: GAME_CONFIG.playerSpawnX,
    playerZ: GAME_CONFIG.playerSpawnZ,
    facingX: 0,
    facingZ: -1,
    principalX: -24,
    principalZ: 2.5,
    principalFacingX: 1,
    principalFacingZ: 0,
    principalSightRange: 16.5,
    principalHalfAngleRad: Math.PI / 4,
    principalAnger: 'calm',
    principalChasing: false,
    tasks: [],
  };
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HansrajEngine3D | null>(null);
  const caughtPoseRef = useRef<CaughtPoseSnapshot>({
    sorryX: 66,
    sorryY: 38,
    principalX: 34,
    studentX: 66,
    lineIndex: 0,
  });
  const [hud, setHud] = useState<HudSnapshot>(() => createInitialHud());
  const [minimap, setMinimap] = useState<MinimapState>(() => createInitialMinimap());
  const [tasksOpen, setTasksOpen] = useState(true);
  const isTouchDevice = useIsTouchDevice();

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const engine = new HansrajEngine3D(
      mount,
      (snapshot) => setHud(snapshot),
      (mapState) => setMinimap(mapState),
      (pose) => {
        caughtPoseRef.current = pose;
      },
    );
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleStart = useCallback((levelIndex: number, difficulty: DifficultyId) => {
    engineRef.current?.startGame(levelIndex, difficulty);
  }, []);

  const handleRestart = useCallback(() => {
    engineRef.current?.restartLevel();
  }, []);

  const handleNextLevel = useCallback(() => {
    engineRef.current?.nextLevel();
  }, []);

  const handleHome = useCallback(() => {
    engineRef.current?.returnToMenu();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMuted();
  }, []);

  const handleToggleCamera = useCallback(() => {
    engineRef.current?.toggleCameraMode();
  }, []);

  const handleProfileChange = useCallback((profile: PlayerCustomization) => {
    engineRef.current?.setPlayerProfile(profile);
  }, []);

  const handleDpadChange = useCallback((dir: DirectionVector) => {
    engineRef.current?.setVirtualInput(dir);
  }, []);

  const handleTaskComplete = useCallback(() => {
    engineRef.current?.completeActiveMiniTask();
  }, []);

  const handleTaskCancel = useCallback(() => {
    engineRef.current?.cancelActiveMiniTask();
  }, []);

  const handleTap = useCallback(() => engineRef.current?.playTap(), []);
  const handleWireSnap = useCallback(() => engineRef.current?.playWireSnap(), []);
  const handleCardSuccess = useCallback(() => engineRef.current?.playCardSuccess(), []);
  const handleSimonTone = useCallback((idx: number) => engineRef.current?.playSimonTone(idx), []);
  const handleError = useCallback(() => engineRef.current?.playError(), []);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#cce8fb]">
      {/* Dedicated isolated WebGL canvas container (100% full-viewport 3D campus!) */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Semantic HUD Overlay Layer (zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-4">
        {/* Top Row: HUD Bar + Corner Minimap */}
        <div className="flex flex-col gap-2">
          <div className="mx-auto w-full max-w-[1280px]">
            <GameHudBar
              hud={hud}
              onToggleMute={handleToggleMute}
              onToggleCamera={handleToggleCamera}
              onRestart={handleRestart}
              onHome={handleHome}
            />
          </div>

          {hud.phase === 'playing' && (
            <div className="mx-auto flex w-full max-w-[1280px] items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                {hud.toast && (
                  <div
                    key={hud.toast.id}
                    className="animate-pop-in inline-flex max-w-full items-center gap-2 rounded-xl border-2 bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-900 shadow-md sm:text-sm"
                    style={{ borderColor: hud.toast.accentColor }}
                  >
                    <span className="truncate">{hud.toast.text}</span>
                  </div>
                )}
              </div>
              <Minimap state={minimap} />
            </div>
          )}
        </div>

        {/* Bottom Dock: Collapsible Task Strip + Touch D-pad */}
        {hud.phase === 'playing' && !hud.activeMiniTask && (
          <div className="flex flex-col items-center gap-2">
            {isTouchDevice && <TouchDpad onChange={handleDpadChange} />}
            <TaskDock
              hud={hud}
              open={tasksOpen}
              onToggle={() => setTasksOpen((o) => !o)}
            />
          </div>
        )}
      </div>

      {/* Start Screen */}
      {hud.phase === 'start' && (
        <StartScreen
          isTouchDevice={isTouchDevice}
          initialDifficulty={hud.difficulty}
          initialLevelIndex={hud.levelIndex}
          playerProfile={hud.playerProfile}
          onProfileChange={handleProfileChange}
          onStart={handleStart}
        />
      )}

      {/* Among Us–inspired Building Mini-Task Console */}
      {hud.phase === 'playing' && hud.activeMiniTask && (
        <MiniTaskModal
          task={hud.activeMiniTask}
          timeRemaining={hud.timeRemaining}
          onComplete={handleTaskComplete}
          onCancel={handleTaskCancel}
          onTap={handleTap}
          onWireSnap={handleWireSnap}
          onCardSuccess={handleCardSuccess}
          onSimonTone={handleSimonTone}
          onError={handleError}
        />
      )}

      {/* Looping Caught by the Principal punishment scene (uthak-baithak + dialogue) */}
      {hud.phase === 'lose' && hud.loseReason === 'caught' && (
        <CaughtSceneOverlay
          playerName={hud.playerProfile.name}
          poseRef={caughtPoseRef}
          onRetry={handleRestart}
        />
      )}

      {/* Level Complete / Campaign Champion / Time's Up */}
      {(hud.phase === 'level_win' ||
        hud.phase === 'campaign_win' ||
        (hud.phase === 'lose' && hud.loseReason !== 'caught')) && (
        <EndModal
          hud={hud}
          onNextLevel={handleNextLevel}
          onReplay={handleRestart}
          onHome={handleHome}
        />
      )}
    </div>
  );
}
