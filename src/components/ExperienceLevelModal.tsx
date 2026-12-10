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
  badgeClass: string;
  kicker: string;
  title: string;
  summary: string;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    level: 'level0',
    placement: 'nothing',
    badgeClass: 'bg-pastel-mint text-on-pastel',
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
    badgeClass: 'bg-pastel-sky text-on-pastel',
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
    badgeClass: 'bg-pastel-lilac text-on-pastel',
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-primary/55 dark:bg-dark-surface-container-lowest/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="choose-level-heading"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden my-auto animate-panel-enter"
      >
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
              30-Second Placement · Switch Anytime
            </p>
            <h2
              id="choose-level-heading"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Where should you begin?
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close placement modal"
            className="p-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant dark:divide-dark-outline-variant">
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
                className={`text-left p-6 flex flex-col justify-between gap-5 cursor-pointer transition-colors hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-low/70 ${
                  active ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                      {choice.kicker}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${choice.badgeClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface leading-snug">
                    {choice.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {choice.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between font-label text-label-md font-bold text-light-primary dark:text-pastel-sky">
                  <span>{choice.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
