import { useMemo, useState } from 'react';

interface ChartCourseTaskProps {
  onComplete: () => void;
  onTap: () => void;
  onError: () => void;
}

const X_POINTS = [36, 102, 168, 234, 300];
const STOP_NAMES = ['Gate 1', 'Admin', 'LP Quad', 'Library', 'Class'];

export function ChartCourseTask({ onComplete, onTap, onError }: ChartCourseTaskProps) {
  const points = useMemo(
    () =>
      X_POINTS.map((x, idx) => ({
        x,
        y: 44 + Math.floor(Math.random() * 96),
        name: STOP_NAMES[idx],
      })),
    [],
  );

  const [step, setStep] = useState(0);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);

  const handlePoint = (idx: number) => {
    if (idx < step) return;
    if (idx !== step) {
      onError();
      setWrongIdx(idx);
      setTimeout(() => setWrongIdx(null), 240);
      return;
    }
    onTap();
    const next = step + 1;
    setStep(next);
    if (next === points.length) {
      setTimeout(onComplete, 260);
    }
  };

  const currentPos = points[Math.max(0, step - 1)];

  return (
    <div className="rounded-2xl border-2 border-slate-700 bg-slate-900 p-3">
      <p className="mb-2 text-center text-xs font-semibold text-cyan-200">
        Tap waypoints 1 → 5 to plot your campus route
      </p>

      <div className="relative h-[180px] w-full overflow-hidden rounded-xl border border-cyan-500/30 bg-[#0c233a]">
        <svg viewBox="0 0 336 180" className="h-full w-full">
          {/* Radar grid lines */}
          {[36, 72, 108, 144].map((gy) => (
            <line
              key={gy}
              x1="0"
              y1={gy}
              x2="336"
              y2={gy}
              stroke="rgba(56,189,248,0.16)"
              strokeWidth="1"
            />
          ))}
          {/* Dotted route line */}
          <polyline
            points={points.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />
          {/* Completed route segment */}
          {step > 1 && (
            <polyline
              points={points
                .slice(0, step)
                .map((p) => `${p.x},${p.y}`)
                .join(' ')}
              fill="none"
              stroke="#34D399"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Waypoint nodes */}
          {points.map((p, i) => {
            const done = i < step;
            const isNext = i === step;
            const isWrong = wrongIdx === i;
            return (
              <g
                key={p.name}
                onClick={() => handlePoint(i)}
                className="cursor-pointer"
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isNext ? 19 : 16}
                  fill={done ? '#10B981' : isWrong ? '#EF4444' : isNext ? '#F59E0B' : '#1E293B'}
                  stroke="#FFFFFF"
                  strokeWidth={isNext ? 3 : 2}
                />
                <text
                  x={p.x}
                  y={p.y + 4.5}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="12"
                  fontWeight="800"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {done ? '✓' : i + 1}
                </text>
                <text
                  x={p.x}
                  y={p.y + 30}
                  textAnchor="middle"
                  fill="#BAE6FD"
                  fontSize="9"
                  fontWeight="700"
                >
                  {p.name}
                </text>
              </g>
            );
          })}

          {/* Progress marker */}
          {step > 0 && (
            <circle cx={currentPos.x} cy={currentPos.y} r="5" fill="#FEF08A" />
          )}
        </svg>
      </div>
    </div>
  );
}
