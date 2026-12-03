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
  return (
    <div
      role="region"
      aria-label="Circuit playback and sampling controls"
      className="qsb-glass rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-lg"
    >
      {/* Left: Transport Playback Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onStepPrev}
          aria-label="Step back (Left Arrow)"
          title="Step back (←)"
          className="qsb-btn-press min-h-[44px] px-2.5 rounded-xl bg-white/90 hover:bg-[#F6FBF8] border border-[#CFE3E2] text-[#123A57] inline-flex items-center gap-1 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57]"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Step Back</span>
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause simulation (Space)' : 'Play simulation (Space)'}
          title="Play / Pause (Space)"
          className={`qsb-btn-press min-h-[44px] px-4 rounded-xl inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] ${
            isPlaying
              ? 'bg-[#A8DADC]/55 border border-[#457B9D] text-[#123A57]'
              : 'bg-[#123A57] hover:bg-[#457B9D] text-white'
          }`}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </button>

        <button
          type="button"
          onClick={onStepNext}
          aria-label="Step forward (Right Arrow)"
          title="Step forward (→)"
          className="qsb-btn-press min-h-[44px] px-2.5 rounded-xl bg-white/90 hover:bg-[#F6FBF8] border border-[#CFE3E2] text-[#123A57] inline-flex items-center gap-1 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57]"
        >
          <span className="hidden sm:inline">Step Forward</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onJumpFinal}
          className={`qsb-btn-press min-h-[44px] px-3 rounded-xl border text-xs font-mono cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] ${
            stepCursor === null
              ? 'bg-[#A8DADC]/40 border-[#457B9D]/60 text-[#123A57] font-bold'
              : 'bg-white/90 border-[#CFE3E2] text-[#457B9D] hover:text-[#123A57]'
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <SkipForward className="w-3.5 h-3.5" />
            <span>Final</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset circuit (R)"
          title="Reset circuit (R)"
          className="qsb-btn-press min-h-[44px] px-3 rounded-xl bg-white/90 hover:border-[#E63946]/50 border border-[#CFE3E2] text-xs font-semibold text-[#457B9D] hover:text-[#E63946] inline-flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Center Step Indicator */}
      <div className="hidden xl:flex items-center gap-3 text-[11px] font-mono text-[#457B9D] tabular-nums">
        <span>
          {stepCursor === null
            ? 'Final State'
            : stepCursor < 0
            ? 'Initial |0…0⟩'
            : `Step t${stepCursor + 1} / ${maxSteps}`}
        </span>
        <span aria-hidden="true" className="text-[#CFE3E2]">
          ·
        </span>
        <span>Keys: 1–8 gates · Space play · ←/→ step · R reset</span>
      </div>

      {/* Right: Primary Action */}
      <button
        type="button"
        onClick={onRunShots}
        className="qsb-btn-press min-h-[44px] px-4 rounded-xl bg-[#123A57] hover:bg-[#457B9D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A66A]"
      >
        <Zap className="w-3.5 h-3.5 text-[#C7A66A]" />
        <span>Run 1,000 Shots</span>
      </button>
    </div>
  );
};
