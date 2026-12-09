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

  // Sync automatically with Hadamard (H) state on q[0]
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
      setSpinDegrees((prev) => prev + (nextFace === 1 ? 180 : 180));
      return;
    }

    setIsFlipping(true);
    const pZero = mode === 'qubit' ? probZeroOnQ0 : probZeroOnQ0;
    const outcome: 0 | 1 = Math.random() < pZero ? 0 : 1;

    // Spin 3 full rotations plus exact target side (0 deg for |0⟩, 180 deg for |1⟩)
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
    <div className="space-y-3.5">
      {/* Mode Chips */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] text-[11px] font-semibold">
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
            className={`py-1.5 px-1 rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
              mode === m.key
                ? 'bg-white dark:bg-[#193A52] text-[#123A57] dark:text-[#EBF5F7] font-bold border border-[#CFE3E2] dark:border-[#7FD1D8]/50 shadow-2xs'
                : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Circuit H Gate Connection Indicator */}
      {isHActiveOnQ0 && (
        <div className="rounded-xl bg-[#A8DADC]/25 dark:bg-[#193A52]/70 border border-[#457B9D]/40 dark:border-[#7FD1D8]/50 px-3 py-1.5 flex items-center gap-2 text-[11px] font-semibold text-[#123A57] dark:text-[#EBF5F7]">
          <Sparkles className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84] shrink-0" />
          <span>H gate active on q[0] — qubit coin ready to spin 50/50</span>
        </div>
      )}

      {/* 3D Interactive Qubit Coin Stage */}
      <div className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8]/95 dark:bg-[#0B1826]/95 p-4 flex flex-col items-center gap-3.5">
        <button
          type="button"
          onClick={handleFlipCoin}
          aria-label={`Flip 3D quantum coin. Current mode: ${mode}. Click to flip or collapse.`}
          className="coin-perspective w-28 h-28 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] rounded-full"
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
            {/* Front Face: |0⟩ */}
            <div className="coin-face rounded-full bg-gradient-to-br from-white via-[#F6FBF8] to-[#A8DADC]/55 dark:from-[#193A52] dark:via-[#13283B] dark:to-[#0F2030] border-4 border-[#457B9D] dark:border-[#7FD1D8] shadow-[0_8px_22px_rgba(18,58,87,0.14)] flex flex-col items-center justify-center">
              <span className="font-mono text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">|0⟩</span>
              <span className="text-[10px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">Heads · 0</span>
            </div>

            {/* Back Face: |1⟩ */}
            <div className="coin-face coin-face-back rounded-full bg-gradient-to-br from-[#123A57] to-[#23567A] border-4 border-[#C7A66A] dark:border-[#DFBF84] shadow-[0_8px_22px_rgba(18,58,87,0.2)] flex flex-col items-center justify-center text-white">
              <span className="font-mono text-2xl font-bold text-[#FFE7A8]">|1⟩</span>
              <span className="text-[10px] font-mono text-[#A8DADC]">Tails · 1</span>
            </div>
          </div>
        </button>

        <div className="flex items-center justify-between w-full pt-2 border-t border-[#CFE3E2] dark:border-[#233D54]">
          <div className="text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
            {mode === 'qubit' && !isFlipping ? (
              <span>State: Spinning |+⟩</span>
            ) : (
              <span>
                Showing: <strong>|{coinFace}⟩</strong>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleFlipCoin}
            className="qsb-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5 text-[#A8DADC]" />
            <span>{mode === 'classical' ? 'Flip Bit' : 'Flip & Catch'}</span>
          </button>
        </div>
      </div>

      <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-snug text-center px-1">
        A qubit is not literally a coin, but the coin helps you picture 50/50 until you look.
      </p>
    </div>
  );
};
