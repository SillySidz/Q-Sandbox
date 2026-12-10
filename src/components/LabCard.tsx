import React from 'react';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { BootcampModule } from '../lib/quantumEngine';

interface LabCardProps {
  mod: BootcampModule;
  isPassed: boolean;
  isRevealed: boolean;
  isSelected: boolean;
  onSelect: (mod: BootcampModule) => void;
  delayMs?: number;
}

const PASTEL_RING = [
  'bg-pastel-mint text-on-pastel',
  'bg-pastel-sky text-on-pastel',
  'bg-pastel-butter text-on-pastel',
  'bg-pastel-lilac text-on-pastel',
  'bg-pastel-peach text-on-pastel',
];

export const LabCard: React.FC<LabCardProps> = ({
  mod,
  isPassed,
  isRevealed,
  isSelected,
  onSelect,
  delayMs = 0,
}) => {
  const numStr = String(mod.id).padStart(2, '0');
  const badgeColor = isPassed
    ? 'bg-pastel-mint text-on-pastel'
    : isSelected
    ? 'bg-pastel-sky text-on-pastel'
    : PASTEL_RING[(mod.id - 1) % PASTEL_RING.length];

  return (
    <button
      type="button"
      onClick={() => onSelect(mod)}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`w-full text-left py-4 px-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
        isSelected
          ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-l-2 border-l-pastel-mint'
          : 'hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`w-8 h-8 rounded-full ${badgeColor} font-mono text-mono-sm font-bold flex items-center justify-center shrink-0 tabular-nums`}
        >
          {numStr}
        </span>
        <div className="min-w-0">
          <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
            {mod.title.replace(/^Module \d+:\s*/, '')}
          </div>
          <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {mod.skillTag} · {mod.numQubits}Q · {mod.duration}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isPassed ? (
          <CheckCircle2 className="w-4 h-4 text-light-primary dark:text-pastel-mint" />
        ) : isRevealed ? (
          <span className="font-mono text-mono-sm text-light-tertiary dark:text-pastel-butter">
            Hint
          </span>
        ) : (
          <ChevronRight className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
        )}
      </div>
    </button>
  );
};
