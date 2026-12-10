import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Zap,
} from 'lucide-react';

interface TransportBarProps {
  isPlaying: boolean;
  stepCursor: number | null;
  maxSteps: number;
  onStepPrev: () => void;
  onTogglePlay: () => void;
  onStepNext: () => void;
  onJumpFinal: () => void;
  onReset: () => void;
  onRunShots: () => void;
}

export const TransportBar: React.FC<TransportBarProps> = ({
  isPlaying,
  stepCursor,
  maxSteps,
  onStepPrev,
  onTogglePlay,
  onStepNext,
  onJumpFinal,
  onReset,
  onRunShots,
}) => {
  const sliderVal = stepCursor === null ? maxSteps : Math.max(0, stepCursor + 1);

  return (
    <div
      role="region"
      aria-label="Circuit playback and sampling controls"
      className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm"
    >
      {/* Left: Transport Playback Buttons */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause simulation (Space)' : 'Play simulation (Space)'}
          title="Play / Pause (Space)"
          className={`min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-md transition-transform active:scale-95 cursor-pointer ${
            isPlaying
              ? 'bg-pastel-mint text-on-pastel'
              : 'bg-pastel-butter text-on-pastel hover:opacity-90'
          }`}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isPlaying ? 'Pause' : 'Step Play'}</span>
        </button>

        <button
          type="button"
          onClick={onStepPrev}
          aria-label="Step back (Left Arrow)"
          title="Step back (←)"
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-sky hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onStepNext}
          aria-label="Step forward (Right Arrow)"
          title="Step forward (→)"
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-sky hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset circuit (R)"
          title="Reset circuit (R)"
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-coral hover:text-light-error dark:hover:text-pastel-coral transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center Step Range Indicator */}
      <div className="flex-1 min-w-[140px] max-w-xs flex items-center gap-2.5">
        <input
          type="range"
          min={0}
          max={maxSteps}
          value={sliderVal}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (v >= maxSteps) {
              onJumpFinal();
            }
          }}
          aria-label="Playback timeline"
          className="flex-1 accent-pastel-butter cursor-pointer"
        />
        <button
          type="button"
          onClick={onJumpFinal}
          className={`font-mono text-mono-sm tabular-nums cursor-pointer whitespace-nowrap inline-flex items-center gap-1 ${
            stepCursor === null
              ? 'text-light-primary dark:text-pastel-mint font-semibold'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline'
          }`}
        >
          <SkipForward className="w-3 h-3" />
          <span>
            {stepCursor === null
              ? `end · ${maxSteps} steps`
              : stepCursor < 0
              ? 'start'
              : `t${stepCursor + 1} / ${maxSteps}`}
          </span>
        </button>
      </div>

      {/* Right: Quick Run Action */}
      <button
        type="button"
        onClick={onRunShots}
        className="min-h-[36px] px-3.5 rounded-full bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md inline-flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
      >
        <Zap className="w-3.5 h-3.5" />
        <span>Run 1,000</span>
      </button>
    </div>
  );
};
