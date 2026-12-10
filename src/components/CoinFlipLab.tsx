import React, { useEffect, useState } from 'react';
import { RotateCw, Sparkles } from 'lucide-react';

export type CoinMode = 'classical' | 'qubit' | 'measured';

interface CoinFlipLabProps {
  probZeroOnQ0: number;
  isHActiveOnQ0: boolean;
}

export const CoinFlipLab: React.FC<CoinFlipLabProps> = ({
  probZeroOnQ0,
  isHActiveOnQ0,
}) => {
  const [mode, setMode] = useState<CoinMode>(isHActiveOnQ0 ? 'qubit' : 'classical');
  const [coinFace, setCoinFace] = useState<0 | 1>(probZeroOnQ0 < 0.2 ? 1 : 0);
  const [spinDegrees, setSpinDegrees] = useState<number>(0);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);

  useEffect(() => {
    if (isHActiveOnQ0) {
      setMode('qubit');
    }
  }, [isHActiveOnQ0]);

  const handleFlipCoin = () => {
    if (isFlipping) return;

    if (mode === 'classical') {
      const nextFace: 0 | 1 = coinFace === 0 ? 1 : 0;
      setCoinFace(nextFace);
      setSpinDegrees((prev) => prev + 180);
      return;
    }

    setIsFlipping(true);
    const outcome: 0 | 1 = Math.random() < probZeroOnQ0 ? 0 : 1;

    setSpinDegrees((prev) => {
      const base = Math.ceil(prev / 360) * 360 + 1080;
      return outcome === 0 ? base : base + 180;
    });

    setTimeout(() => {
      setCoinFace(outcome);
      setIsFlipping(false);
      if (mode === 'qubit') {
        setMode('measured');
      }
    }, 820);
  };

  const handleSelectMode = (nextMode: CoinMode) => {
    setMode(nextMode);
    if (nextMode === 'classical') {
      setCoinFace(0);
      setSpinDegrees(0);
    } else if (nextMode === 'measured') {
      const collapsed: 0 | 1 = Math.random() < probZeroOnQ0 ? 0 : 1;
      setCoinFace(collapsed);
      setSpinDegrees(collapsed === 0 ? 0 : 180);
    }
  };

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
        {(
          [
            { key: 'classical', label: 'Classical bit' },
            { key: 'qubit', label: 'Qubit |+⟩' },
            { key: 'measured', label: 'After measure' },
          ] as const
        ).map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => handleSelectMode(m.key)}
            className={`px-3 py-1 rounded-full font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
              mode === m.key
                ? 'bg-pastel-sky text-on-pastel'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {isHActiveOnQ0 && (
        <div className="inline-flex items-center gap-2 font-mono text-mono-sm text-light-primary dark:text-pastel-mint">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>H gate active on q[0] — qubit coin ready to spin 50/50</span>
        </div>
      )}

      <div className="border-y border-light-outline-variant dark:border-dark-outline-variant py-5 flex flex-col sm:flex-row items-center justify-between gap-5">
        <button
          type="button"
          onClick={handleFlipCoin}
          aria-label={`Flip 3D quantum coin. Current mode: ${mode}. Click to flip or collapse.`}
          className="coin-perspective w-24 h-24 cursor-pointer rounded-full shrink-0"
        >
          <div
            className={`coin-3d-inner ${
              mode === 'qubit' && !isFlipping ? 'animate-coin-idle' : ''
            }`}
            style={
              mode === 'qubit' && !isFlipping
                ? undefined
                : { transform: `rotateY(${spinDegrees}deg)` }
            }
          >
            <div className="coin-face rounded-full bg-pastel-mint border-2 border-light-primary dark:border-dark-surface flex flex-col items-center justify-center text-on-pastel">
              <span className="font-mono text-xl font-bold">|0⟩</span>
              <span className="text-[10px] font-mono">Heads · 0</span>
            </div>

            <div className="coin-face coin-face-back rounded-full bg-pastel-lilac border-2 border-pastel-butter flex flex-col items-center justify-center text-on-pastel">
              <span className="font-mono text-xl font-bold">|1⟩</span>
              <span className="text-[10px] font-mono">Tails · 1</span>
            </div>
          </div>
        </button>

        <div className="flex-1 space-y-2 text-center sm:text-left">
          <div className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
            {mode === 'qubit' && !isFlipping ? (
              <span>State: Spinning |+⟩</span>
            ) : (
              <span>
                Showing: <strong>|{coinFace}⟩</strong>
              </span>
            )}
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            A qubit is not literally a coin, but the coin helps you picture 50/50 until you look.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFlipCoin}
          className="min-h-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-pastel-butter text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform cursor-pointer shrink-0"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>{mode === 'classical' ? 'Flip Bit' : 'Flip & Catch'}</span>
        </button>
      </div>
    </div>
  );
};
