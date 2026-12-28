import { useEffect, useRef } from 'react';
import {
  CRICKET_FIELD_SPOT,
  HANSRAJ_BUILDINGS,
  HANSRAJ_PATHS,
  SPORTS_COURT_SPOT,
} from '../game/campusData';
import { GAME_CONFIG } from '../game/config';
import type { MinimapState } from '../game/types';

interface MinimapProps {
  state: MinimapState;
}

const MAP_W = 164;
const MAP_H = 123;

export function Minimap({ state }: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const toX = (wx: number) => ((wx + GAME_CONFIG.worldHalfW) / (GAME_CONFIG.worldHalfW * 2)) * MAP_W;
    const toY = (wz: number) => ((wz + GAME_CONFIG.worldHalfD) / (GAME_CONFIG.worldHalfD * 2)) * MAP_H;
    const scaleX = MAP_W / (GAME_CONFIG.worldHalfW * 2);
    const scaleY = MAP_H / (GAME_CONFIG.worldHalfD * 2);

    ctx.clearRect(0, 0, MAP_W, MAP_H);

    // Grass background
    ctx.fillStyle = '#73B962';
    ctx.fillRect(0, 0, MAP_W, MAP_H);

    // Paths
    ctx.fillStyle = '#EFE3C6';
    for (const p of HANSRAJ_PATHS) {
      ctx.fillRect(
        toX(p.x - p.w / 2),
        toY(p.z - p.d / 2),
        Math.max(1.5, p.w * scaleX),
        Math.max(1.5, p.d * scaleY),
      );
    }

    // Cricket oval & basketball court
    ctx.fillStyle = '#5CA44B';
    ctx.beginPath();
    ctx.ellipse(
      toX(CRICKET_FIELD_SPOT.x),
      toY(CRICKET_FIELD_SPOT.z),
      CRICKET_FIELD_SPOT.rx * scaleX,
      CRICKET_FIELD_SPOT.rz * scaleY,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    ctx.fillStyle = '#C96A3B';
    ctx.fillRect(
      toX(SPORTS_COURT_SPOT.x - SPORTS_COURT_SPOT.w / 2),
      toY(SPORTS_COURT_SPOT.z - SPORTS_COURT_SPOT.d / 2),
      SPORTS_COURT_SPOT.w * scaleX,
      SPORTS_COURT_SPOT.d * scaleY,
    );

    // Campus buildings
    for (const b of HANSRAJ_BUILDINGS) {
      ctx.fillStyle = b.mapColorHex;
      ctx.fillRect(
        toX(b.x - b.w / 2),
        toY(b.z - b.d / 2),
        Math.max(3, b.w * scaleX),
        Math.max(3, b.d * scaleY),
      );
    }

    // Task dots
    for (const t of state.tasks) {
      if (t.completed) continue;
      const tx = toX(t.x);
      const ty = toY(t.z);
      ctx.beginPath();
      ctx.arc(tx, ty, t.locked ? 3.2 : t.isFinal ? 5 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = t.locked ? '#64748B' : t.isFinal ? '#FACC15' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = t.locked ? '#E2E8F0' : t.accentColor;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Principal Rama Madam vision cone + marker (for tactical sneaking!)
    const prx = toX(state.principalX);
    const pry = toY(state.principalZ);
    const pAngle = Math.atan2(state.principalFacingZ, state.principalFacingX);
    const coneRadius = state.principalSightRange * ((scaleX + scaleY) * 0.5);
    const isFurious = state.principalChasing || state.principalAnger === 'furious';
    const isAnnoyed = !isFurious && state.principalAnger === 'annoyed';

    ctx.beginPath();
    ctx.moveTo(prx, pry);
    ctx.arc(
      prx,
      pry,
      coneRadius,
      pAngle - state.principalHalfAngleRad,
      pAngle + state.principalHalfAngleRad,
    );
    ctx.closePath();
    ctx.fillStyle = state.principalChasing
      ? 'rgba(220, 38, 38, 0.42)'
      : isFurious
        ? 'rgba(239, 68, 68, 0.30)'
        : isAnnoyed
          ? 'rgba(249, 115, 22, 0.25)'
          : 'rgba(245, 158, 11, 0.22)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(prx, pry, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = isFurious ? '#DC2626' : isAnnoyed ? '#EA580C' : '#9F1239';
    ctx.fill();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Player marker with heading arrow
    const px = toX(state.playerX);
    const py = toY(state.playerZ);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + state.facingX * 8, py + state.facingZ * 8);
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, py, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = '#0284C7';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }, [state]);

  return (
    <div className="pointer-events-none select-none overflow-hidden rounded-xl border-2 border-white/90 bg-white shadow-md">
      <div className="bg-slate-900 px-2 py-0.5 text-center font-display text-[10px] font-bold tracking-wide text-white">
        HANSRAJ MAP
      </div>
      <canvas
        ref={canvasRef}
        width={MAP_W}
        height={MAP_H}
        className="block h-[96px] w-[128px] sm:h-[123px] sm:w-[164px]"
        aria-label="Campus minimap"
      />
    </div>
  );
}
