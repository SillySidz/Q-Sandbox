import React from 'react';
import { ArrowRight, CheckCircle2, Clock, Cpu, Eye } from 'lucide-react';
import { BootcampModule } from '../lib/quantumEngine';

interface LabCardProps {
  mod: BootcampModule;
  isPassed: boolean;
  isRevealed: boolean;
  isSelected: boolean;
  onSelect: (mod: BootcampModule) => void;
  delayMs?: number;
}

export const LabCard: React.FC<LabCardProps> = ({
  mod,
  isPassed,
  isRevealed,
  isSelected,
  onSelect,
  delayMs = 0,
}) => {
  const levelText = mod.track === 'advanced' ? 'Level 3 · Advanced' : 'Level 2 · Core';
  const statusText = isPassed ? 'Completed' : isRevealed ? 'Hint viewed' : 'Ready';

  return (
    <button
      type="button"
      onClick={() => onSelect(mod)}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`qsb-glass qsb-card-interactive text-left rounded-[22px] p-5 flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A66A] ${
        isSelected ? 'border-[#C7A66A] ring-2 ring-[#C7A66A]/20' : ''
      }`}
    >
      <div className="space-y-2.5">
        {/* Zero-pill quiet metadata */}
        <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#457B9D]">
          <span className="inline-flex items-center gap-1.5">
            <span>
              {levelText} · {mod.numQubits}Q
            </span>
            {mod.track === 'advanced' && (
              <span
                title="Included in your Pro track"
                className="px-1.5 py-0.2 rounded bg-[#C7A66A]/20 border border-[#C7A66A]/55 text-[10px] font-bold text-[#123A57] leading-tight"
              >
                Pro
              </span>
            )}
          </span>
          <span
            className={`inline-flex items-center gap-1 font-medium ${
              isPassed
                ? 'text-[#123A57]'
                : isRevealed
                ? 'text-[#E63946]'
                : 'text-[#457B9D]'
            }`}
          >
            {isPassed && <CheckCircle2 className="w-3.5 h-3.5 text-[#457B9D]" />}
            {!isPassed && isRevealed && <Eye className="w-3.5 h-3.5 text-[#E63946]" />}
            <span>{statusText}</span>
          </span>
        </div>

        <h3 className="font-display text-base font-bold text-[#123A57] leading-snug">
          {mod.title}
        </h3>

        <p className="text-xs sm:text-sm text-[#457B9D] leading-relaxed line-clamp-2">
          {mod.summary}
        </p>
      </div>

      <div className="pt-3 border-t border-[#CFE3E2]/70 flex items-center justify-between text-xs text-[#457B9D]">
        <div className="flex items-center gap-3 font-mono tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{mod.duration}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5" />
            <span>{mod.numQubits} Qubits</span>
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-semibold text-[#123A57]">
          <span>Inspect</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A]" />
        </span>
      </div>
    </button>
  );
};
