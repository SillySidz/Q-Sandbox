import React, { useEffect } from 'react';
import { ArrowRight, Compass, Cpu, Sparkles, X } from 'lucide-react';
import { ExperienceLevel, PlacementChoice } from '../lib/deviceCredential';

interface ExperienceLevelModalProps {
  isOpen: boolean;
  currentLevel: ExperienceLevel | null;
  onSelectLevel: (level: ExperienceLevel, placement?: PlacementChoice) => void;
  onClose: () => void;
}

const LEVEL_CHOICES: {
  level: ExperienceLevel;
  placement: PlacementChoice;
  kicker: string;
  title: string;
  summary: string;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    level: 'level0',
    placement: 'nothing',
    kicker: 'Level 0 · First Contact',
    title: 'I know nothing yet',
    summary:
      'Start with plain-English visual stories — spinning coins, waves, and twin boxes — zero physics or coding needed.',
    ctaLabel: 'Start Level 0',
    icon: Compass,
  },
  {
    level: 'level2',
    placement: 'bits',
    kicker: 'Level 1–2 · Guided Builder',
    title: 'I know bits and 0/1',
    summary:
      'Step through visual lessons, try spinning coins in Circuit Studio, and unlock Foundation Labs 1–5.',
    ctaLabel: 'Open Circuit Studio',
    icon: Cpu,
  },
  {
    level: 'level3',
    placement: 'gates',
    kicker: 'Level 3 · Advanced Track',
    title: 'I already know gates',
    summary:
      'Tackle Deutsch-Jozsa, Superdense Coding, Error Syndromes, and 4-Qubit Repeaters (Labs 6–10).',
    ctaLabel: 'Open 10-Lab Bootcamp',
    icon: Sparkles,
  },
];

export const ExperienceLevelModal: React.FC<ExperienceLevelModalProps> = ({
  isOpen,
  currentLevel,
  onSelectLevel,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123A57]/45 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="choose-level-heading"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-[26px] bg-[#F6FBF8] border border-[#CFE3E2] shadow-2xl overflow-hidden my-auto animate-panel-enter"
      >
        <div className="bg-white/90 border-b border-[#CFE3E2] px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#457B9D]">
              30-Second Placement · Switch Anytime
            </p>
            <h2
              id="choose-level-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#123A57]"
            >
              Where should you begin?
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close placement modal"
            className="p-2 rounded-xl border border-[#CFE3E2] bg-white hover:border-[#C7A66A] text-[#457B9D] hover:text-[#123A57] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {LEVEL_CHOICES.map((choice) => {
            const Icon = choice.icon;
            const active =
              currentLevel === choice.level ||
              (choice.level === 'level0' && currentLevel === 'level1');
            return (
              <button
                key={choice.level}
                type="button"
                onClick={() => onSelectLevel(choice.level, choice.placement)}
                className={`qsb-card-interactive text-left rounded-[22px] p-5 bg-white border flex flex-col justify-between gap-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A66A] ${
                  active
                    ? 'border-[#C7A66A] ring-2 ring-[#C7A66A]/20'
                    : 'border-[#CFE3E2]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[#457B9D]">
                      {choice.kicker}
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-[#F6FBF8] border border-[#CFE3E2] flex items-center justify-center text-[#123A57]">
                      <Icon className="w-4 h-4 text-[#457B9D]" />
                    </div>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#123A57] leading-snug">
                    {choice.title}
                  </h3>
                  <p className="text-xs text-[#457B9D] leading-relaxed">
                    {choice.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#CFE3E2]/70 flex items-center justify-between text-xs font-semibold text-[#123A57]">
                  <span>{choice.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A]" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
