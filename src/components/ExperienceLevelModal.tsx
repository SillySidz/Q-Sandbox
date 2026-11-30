import React, { useEffect } from 'react';
import { ArrowRight, Compass, Cpu, HelpCircle, Sparkles, X } from 'lucide-react';
import { ExperienceLevel } from '../lib/deviceCredential';

interface ExperienceLevelModalProps {
  isOpen: boolean;
  currentLevel: ExperienceLevel | null;
  onSelectLevel: (level: ExperienceLevel) => void;
  onClose: () => void;
}

interface LevelChoice {
  level: ExperienceLevel;
  badgeText: string;
  title: string;
  questionAnswer: string;
  details: string;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LEVEL_CHOICES: LevelChoice[] = [
  {
    level: 'level1',
    badgeText: 'Level 1 · Complete Beginner',
    title: 'Completely new — I have never heard of quantum computing',
    questionAnswer: 'No background in qubits, physics, or circuits',
    details:
      'Start from absolute zero with visual toys: compare a light switch to a spinning coin, see waves cancel wrong answers, test twin entangled coins, and try your very first 1-wire circuit.',
    ctaLabel: 'Start Level 1: Basics From Zero',
    icon: Compass,
  },
  {
    level: 'level2',
    badgeText: 'Level 2 · Core Circuits & Labs',
    title: 'Curious or know a little — ready to build core circuits',
    questionAnswer: 'Familiar with 0s and 1s or ready for H, X, and CNOT gates',
    details:
      'Jump straight into the interactive 2–4 qubit Circuit Drawer, watch live 3D Bloch spheres rotate, and complete Foundations Labs 1–5 to earn your first Device Credential.',
    ctaLabel: 'Enter Level 2: Circuit Drawer',
    icon: Cpu,
  },
  {
    level: 'level3',
    badgeText: 'Level 3 · Advanced & Careers',
    title: 'Experienced — ready for multi-qubit algorithms & careers',
    questionAnswer: 'Comfortable with superposition, entanglement, and gate circuits',
    details:
      'Tackle Advanced Modules 6–10 (Deutsch-Jozsa Oracles, Superdense Coding, Error Syndromes, 4-Qubit Repeaters) and unlock the Quantum Careers roadmap & newsletter.',
    ctaLabel: 'Jump to Level 3: Advanced Track',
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
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D3557]/55 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="experience-level-heading"
    >
      <div className="w-full max-w-4xl bg-[#F1FAEE] border border-[#CFE3E2] rounded-2xl shadow-2xl overflow-hidden my-auto animate-panel-enter">
        {/* Header */}
        <div className="bg-white border-b border-[#CFE3E2] px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#457B9D]">
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>Welcome to Q-Sandbox · Choose Your Starting Level</span>
            </div>
            <h2
              id="experience-level-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#1D3557] tracking-tight"
            >
              How new are you to quantum computing?
            </h2>
            <p className="text-xs sm:text-sm text-[#3B5875] leading-relaxed">
              Tell us where you are starting from so we can open the right level for you. You can switch between Levels 1, 2, and 3 anytime.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close level selector"
            className="p-2 rounded-lg border border-[#CFE3E2] bg-[#F7FCF9] hover:bg-white text-[#4A6884] hover:text-[#1D3557] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Level Options */}
        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {LEVEL_CHOICES.map((choice) => {
            const Icon = choice.icon;
            const isSelected = currentLevel === choice.level;

            return (
              <button
                key={choice.level}
                type="button"
                onClick={() => onSelectLevel(choice.level)}
                className={`group text-left rounded-xl border p-5 flex flex-col justify-between gap-5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#457B9D] ${
                  isSelected
                    ? 'bg-white border-[#457B9D] ring-2 ring-[#457B9D]/20 shadow-sm'
                    : 'bg-white border-[#CFE3E2] hover:border-[#457B9D] hover:shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#457B9D]">
                      {choice.badgeText}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 ${
                        choice.level === 'level1'
                          ? 'bg-[#A8DADC]/45 border-[#457B9D]/30 text-[#1D3557]'
                          : choice.level === 'level2'
                          ? 'bg-[#457B9D]/12 border-[#457B9D]/30 text-[#1D3557]'
                          : 'bg-[#1D3557] border-[#1D3557] text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <h3 className="font-display text-base font-bold text-[#1D3557] leading-snug">
                    {choice.title}
                  </h3>

                  <p className="text-[11px] font-mono text-[#457B9D]">
                    {choice.questionAnswer}
                  </p>

                  <p className="text-xs text-[#3B5875] leading-relaxed">
                    {choice.details}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E3F0EF] flex items-center justify-between gap-2 text-xs font-semibold text-[#1D3557] group-hover:text-[#457B9D]">
                  <span>{choice.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Skip */}
        <div className="bg-white border-t border-[#CFE3E2] px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4A6884]">
          <span>Zero install · Free for students &amp; schools</span>
          <button
            type="button"
            onClick={onClose}
            className="font-semibold text-[#457B9D] hover:text-[#1D3557] hover:underline cursor-pointer"
          >
            Skip and explore freely &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};
