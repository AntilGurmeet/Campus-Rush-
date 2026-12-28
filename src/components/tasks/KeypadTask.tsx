import { useMemo, useState } from 'react';

interface KeypadTaskProps {
  taskTier: 0 | 1 | 2;
  onComplete: () => void;
  onTap: () => void;
  onError: () => void;
}

export function KeypadTask({ taskTier, onComplete, onTap, onError }: KeypadTaskProps) {
  const len = taskTier === 0 ? 4 : taskTier === 1 ? 5 : 6;
  const code = useMemo(() => {
    let s = '';
    for (let i = 0; i < len; i++) s += String(Math.floor(Math.random() * 9) + 1);
    return s;
  }, [len]);

  const [entered, setEntered] = useState('');
  const [status, setStatus] = useState<'idle' | 'ok' | 'err'>('idle');

  const press = (d: string) => {
    if (status === 'ok') return;
    if (d !== code[entered.length]) {
      onError();
      setStatus('err');
      setTimeout(() => {
        setStatus('idle');
        setEntered('');
      }, 280);
      return;
    }
    onTap();
    const next = entered + d;
    setEntered(next);
    if (next.length === code.length) {
      setStatus('ok');
      setTimeout(onComplete, 260);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3.5 rounded-2xl border-2 border-slate-700 bg-slate-800 p-4 sm:flex-row sm:items-stretch sm:justify-center">
      {/* Yellow sticky note with passcode */}
      <div className="flex shrink-0 flex-col items-center justify-center rounded-xl bg-amber-200 px-5 py-3 text-slate-900 shadow-md sm:w-36 sm:-rotate-2">
        <span className="text-[10px] font-bold text-amber-900">TODAY&apos;S CODE</span>
        <span className="mt-1 font-mono text-2xl font-extrabold tracking-[0.18em]">
          {code}
        </span>
      </div>

      {/* Keypad */}
      <div className="flex w-full max-w-[220px] flex-col gap-2">
        <div
          className={`flex h-10 items-center justify-center rounded-lg border font-mono text-lg font-bold tracking-[0.2em] ${
            status === 'ok'
              ? 'border-emerald-400 bg-emerald-950 text-emerald-300'
              : status === 'err'
                ? 'border-red-400 bg-red-950 text-red-300'
                : 'border-slate-600 bg-slate-950 text-cyan-300'
          }`}
        >
          {entered || '—'.repeat(len)}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => press(d)}
              className="h-11 cursor-pointer rounded-lg bg-slate-600 font-mono text-lg font-bold text-white shadow-sm transition-all hover:bg-slate-500 active:scale-95"
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
