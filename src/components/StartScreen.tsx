import { Play, Sliders, User } from 'lucide-react';
import { useState } from 'react';
import {
  DIFFICULTIES,
  DIFFICULTY_LIST,
  PLAYER_OUTFITS,
  type DifficultyId,
  type PlayerGender,
  type PlayerOutfitId,
} from '../game/config';
import { HANSRAJ_BUILDING_MAP } from '../game/campusData';
import { HANSRAJ_LEVELS } from '../game/levels';
import type { PlayerCustomization } from '../game/types';

interface StartScreenProps {
  isTouchDevice: boolean;
  initialDifficulty: DifficultyId;
  initialLevelIndex: number;
  playerProfile: PlayerCustomization;
  onProfileChange: (profile: PlayerCustomization) => void;
  onStart: (levelIndex: number, difficulty: DifficultyId) => void;
}

export function StartScreen({
  isTouchDevice,
  initialDifficulty,
  initialLevelIndex,
  playerProfile,
  onProfileChange,
  onStart,
}: StartScreenProps) {
  const [tab, setTab] = useState<'setup' | 'customize'>('setup');
  const [difficulty, setDifficulty] = useState<DifficultyId>(initialDifficulty);
  const [levelIndex, setLevelIndex] = useState<number>(initialLevelIndex);
  const [draftName, setDraftName] = useState<string>(playerProfile.name);

  const selectedLevel = HANSRAJ_LEVELS[levelIndex];
  const diffSettings = DIFFICULTIES[difficulty];
  const adjustedSeconds = Math.round(selectedLevel.baseTimeSeconds * diffSettings.timeMultiplier);
  const timeLabel = `${Math.floor(adjustedSeconds / 60)}:${String(adjustedSeconds % 60).padStart(
    2,
    '0',
  )}`;
  const principalSpeedPct = Math.round(selectedLevel.principal.speedMultiplier * 100);
  const principalSight = Math.round(
    diffSettings.principal.sightRange + selectedLevel.principal.sightBonus,
  );

  const handleNameChange = (val: string) => {
    const trimmed = val.slice(0, 18);
    setDraftName(trimmed);
    onProfileChange({
      ...playerProfile,
      name: trimmed.trim() || 'Student',
    });
  };

  const handleGenderChange = (gender: PlayerGender) => {
    onProfileChange({
      ...playerProfile,
      gender,
    });
  };

  const handleOutfitChange = (outfitId: PlayerOutfitId) => {
    onProfileChange({
      ...playerProfile,
      outfitId,
    });
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-slate-950/35 p-3 sm:p-6">
      <div className="animate-pop-in flex max-h-full w-full max-w-xl flex-col overflow-y-auto rounded-3xl bg-white/97 p-5 text-center shadow-2xl ring-1 ring-slate-900/15 sm:p-6">
        <div className="mx-auto mb-1.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-2xl">
          🏛️
        </div>

        <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Campus Rush 3D: Hansraj College
        </h2>

        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
          Sneak past Principal <strong>Rama Madam</strong> (in her saree &amp; sports shoes!) and
          complete campus tasks before the bell rings. She gets faster and angrier as time runs out.
        </p>

        {/* Setup vs Customize tabs */}
        <div className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('setup')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all sm:text-sm ${
              tab === 'setup'
                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/10'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Levels &amp; Difficulty</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('customize')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all sm:text-sm ${
              tab === 'customize'
                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/10'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>Customize ({playerProfile.name})</span>
          </button>
        </div>

        {tab === 'setup' ? (
          <>
            {/* Difficulty selector */}
            <div className="mt-3 text-left">
              <div className="mb-1 flex items-baseline justify-between">
                <span className="text-xs font-bold text-slate-700">Difficulty</span>
                <span className="text-[11px] font-medium text-slate-500">
                  {diffSettings.description}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                {DIFFICULTY_LIST.map((opt) => {
                  const active = difficulty === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDifficulty(opt.id)}
                      className={`cursor-pointer rounded-lg px-2 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                        active
                          ? 'bg-white text-red-700 shadow-sm ring-1 ring-red-600/20'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Starting level selector (5 levels!) */}
            <div className="mt-3 text-left">
              <div className="mb-1 flex items-baseline justify-between">
                <span className="text-xs font-bold text-slate-700">Select Level</span>
                <span className="font-mono text-[11px] font-semibold tabular-nums text-emerald-700">
                  {timeLabel} timer · +{diffSettings.bonusPointsPerSecond}/s bonus
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 rounded-xl bg-slate-100 p-1">
                {HANSRAJ_LEVELS.map((lvl, idx) => {
                  const active = levelIndex === idx;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setLevelIndex(idx)}
                      className={`cursor-pointer rounded-lg px-1.5 py-2 text-center transition-all ${
                        active
                          ? 'bg-white text-slate-900 shadow-sm ring-1 ring-red-600/20'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <p className="font-display text-xs font-extrabold leading-tight">L{lvl.id}</p>
                      <p className="truncate text-[10px] font-medium text-slate-500">
                        {lvl.tasks.length - 1}t
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rama Madam threat readout for chosen Difficulty + Level */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-900 ring-1 ring-rose-200/80">
              <span>Rama Madam ({diffSettings.label} · L{selectedLevel.id})</span>
              <span className="font-mono tabular-nums text-rose-700">
                Speed {principalSpeedPct}% · Sight {principalSight}m · Cone{' '}
                {diffSettings.principal.sightHalfAngleDeg * 2}°
              </span>
            </div>

            {/* Level task list preview */}
            <div className="mt-2.5 max-h-36 overflow-y-auto rounded-2xl bg-slate-50 px-3.5 py-2 text-left ring-1 ring-slate-200/70">
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="font-display text-xs font-bold text-slate-800">
                  Level {selectedLevel.id}: {selectedLevel.title}
                </span>
                <span className="text-[10px] text-slate-500">{selectedLevel.subtitle}</span>
              </div>
              <ul className="divide-y divide-slate-200/70 text-xs">
                {selectedLevel.tasks.map((task) => {
                  const b = HANSRAJ_BUILDING_MAP[task.buildingId];
                  return (
                    <li key={task.id} className="flex items-center justify-between gap-2 py-1">
                      <span className="flex min-w-0 items-center gap-1.5 font-medium text-slate-800">
                        <span aria-hidden="true">{task.emoji}</span>
                        <span className="truncate">
                          {task.title}{' '}
                          <span className="text-slate-500">
                            · {b.shortName}
                            {task.requiresOthers ? ' (last)' : ''}
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-emerald-700">
                        +{task.points}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </>
        ) : (
          <div className="mt-3 space-y-3 text-left">
            {/* Player Name input */}
            <div>
              <label
                htmlFor="student-name-input"
                className="mb-1 flex items-baseline justify-between text-xs font-bold text-slate-700"
              >
                <span>Name Above Head</span>
                <span className="font-mono text-[10px] font-medium text-slate-400">
                  {draftName.length}/18
                </span>
              </label>
              <input
                id="student-name-input"
                type="text"
                maxLength={18}
                value={draftName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-600/20"
              />
            </div>

            {/* Gender toggle */}
            <div>
              <span className="mb-1 block text-xs font-bold text-slate-700">Character Gender</span>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                {(['boy', 'girl'] as const).map((g) => {
                  const active = playerProfile.gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleGenderChange(g)}
                      className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-bold transition-all sm:text-sm ${
                        active
                          ? 'bg-white text-red-700 shadow-sm ring-1 ring-red-600/20'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {g === 'boy' ? '👦 Boy' : '👧 Girl'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Outfit selector (6 campus styles!) */}
            <div>
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Campus Outfit</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {PLAYER_OUTFITS.map((outfit) => {
                  const active = playerProfile.outfitId === outfit.id;
                  return (
                    <button
                      key={outfit.id}
                      type="button"
                      onClick={() => handleOutfitChange(outfit.id)}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-all ring-1 ${
                        active
                          ? 'bg-red-50/70 text-slate-900 ring-2 ring-red-600'
                          : 'bg-slate-50 text-slate-700 ring-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg shadow-inner"
                        style={{ backgroundColor: outfit.topHex }}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: outfit.accentHex }}
                        />
                      </span>
                      <span className="truncate text-xs font-bold">{outfit.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <p className="mt-2.5 text-[11px] font-medium text-slate-500">
          {isTouchDevice
            ? 'Move with D-pad · Hide behind buildings to dodge Rama Madam · Drag to look.'
            : 'WASD / Arrows to move · Drag mouse to orbit POV · Scroll to zoom · C for 3rd / 1st / Aerial.'}
        </p>

        <button
          type="button"
          onClick={() => onStart(levelIndex, difficulty)}
          className="mt-3.5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-700 px-6 py-3 font-display text-base font-bold text-white shadow-md shadow-red-700/25 transition-all hover:bg-red-800 active:scale-[0.98]"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>Start Level {selectedLevel.id}</span>
        </button>
      </div>
    </div>
  );
}
