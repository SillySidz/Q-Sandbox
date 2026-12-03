import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface PathCardProps {
  levelLabel: string;
  metaText: string;
  title: string;
  description: string;
  ctaLabel: string;
  onSelect: () => void;
  delayMs?: number;
}

export const PathCard: React.FC<PathCardProps> = ({
  levelLabel,
  metaText,
  title,
  description,
  ctaLabel,
  onSelect,
  delayMs = 0,
}) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      style={{ transitionDelay: `${delayMs}ms` }}
      className="qsb-glass qsb-card-interactive group text-left rounded-[24px] p-7 flex flex-col justify-between gap-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#457B9D]"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono text-[#457B9D]">
          <span className="font-bold text-[#123A57] bg-[#F6FBF8] px-2 py-0.5 rounded-md border border-[#CFE3E2]">
            {levelLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>{metaText}</span>
        </div>

        <h3 className="font-display text-xl font-bold text-[#123A57] tracking-tight leading-snug">
          {title}
        </h3>

        <p className="text-sm text-[#457B9D] leading-relaxed">
          {description}
        </p>
      </div>

      <div className="pt-4 border-t border-[#CFE3E2]/70 flex items-center justify-between text-xs font-semibold text-[#123A57] group-hover:text-[#457B9D] transition-colors">
        <span>{ctaLabel}</span>
        <ArrowUpRight className="w-4 h-4 text-[#C7A66A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </button>
  );
};
