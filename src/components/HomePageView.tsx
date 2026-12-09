import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  Cpu,
  Instagram,
  Linkedin,
  Play,
  RotateCw,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Waves,
  X,
} from 'lucide-react';
import {
  ExperienceLevel,
  LastActivitySnapshot,
  PlacementChoice,
  StreakState,
  UserUxPreferences,
} from '../lib/deviceCredential';
import { useRevealOnScroll } from '../lib/useRevealOnScroll';
import { Hero } from './Hero';
import { GlossaryConceptKey, GlossaryTooltip } from './GlossaryTooltip';
import { LINKEDIN_URL, INSTAGRAM_URL } from './Footer';
import { ClassroomLabSvg } from './QuantumIllustrations';
import { SHARED_FAQ } from '../lib/seo';
import { TOPIC_GUIDES } from '../lib/topicGuides';

interface HomePageViewProps {
  experienceLevel: ExperienceLevel | null;
  placementChoice: PlacementChoice | null;
  completedLabsCount: number;
  lastActivity: LastActivitySnapshot | null;
  streakState?: StreakState;
  isReturningUser?: boolean;
  returningLevelNumber?: number;
  returningPath?: string;
  uxPrefs: UserUxPreferences;
  onUpdateUxPrefs: (patch: Partial<UserUxPreferences>) => void;
  onResumeActivity: () => void;
  onNavigate: (path: string) => void;
  onSelectPlacement: (choice: PlacementChoice, goNow?: boolean) => void;
  onOpenLevelSelector: () => void;
  onLaunchClassroomDemo: () => void;
  onLaunchPreset: (presetId: 'superposition' | 'bell' | 'teleportation') => void;
}

const PLACEMENT_OPTIONS: {
  choice: PlacementChoice;
  title: string;
  desc: string;
  targetPath: string;
  cta: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    choice: 'nothing',
    title: 'I know nothing',
    desc: 'Begin with Level 0 everyday visual analogies.',
    targetPath: '/basics',
    cta: 'Start Level 0',
    icon: Compass,
  },
  {
    choice: 'bits',
    title: 'I know bits and 0/1',
    desc: 'Follow our guided Level 1–8 path and mini labs.',
    targetPath: '/learn',
    cta: 'Open Learning Path',
    icon: BookOpen,
  },
  {
    choice: 'gates',
    title: 'I already know gates',
    desc: 'Jump directly into Circuit Studio and 10 Labs.',
    targetPath: '/studio',
    cta: 'Open Studio',
    icon: Cpu,
  },
];

export const HomePageView: React.FC<HomePageViewProps> = ({
  experienceLevel,
  placementChoice,
  completedLabsCount,
  lastActivity,
  streakState,
  isReturningUser = false,
  returningLevelNumber = 0,
  returningPath = '/learn',
  uxPrefs,
  onUpdateUxPrefs,
  onResumeActivity,
  onNavigate,
  onSelectPlacement,
  onOpenLevelSelector,
  onLaunchClassroomDemo,
  onLaunchPreset,
}) => {
  const pathsReveal = useRevealOnScroll<HTMLElement>();
  const toysReveal = useRevealOnScroll<HTMLElement>();
  const schoolsReveal = useRevealOnScroll<HTMLElement>();

  // Dismissible placement card
  const [placementDismissed, setPlacementDismissed] = useState(false);

  // Interactive Mini Experiments state
  const [toySwitchBit, setToySwitchBit] = useState<0 | 1>(0);
  const [toyCoinMeasured, setToyCoinMeasured] = useState<0 | 1 | null>(null);
  const [toyWavePhase, setToyWavePhase] = useState<number>(0); // 0 = aligned, 100 = opposite
  const [shotCount, setShotCount] = useState<{ zeros: number; ones: number } | null>(null);

  // FAQ accordion state
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const toyWavePaths = useMemo(() => {
    const phaseRad = (toyWavePhase / 100) * Math.PI;
    const ptsA: string[] = [];
    const ptsSum: string[] = [];
    const width = 220;
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 3.5;
      const x = (i / steps) * width;
      const yA = Math.sin(t);
      const yB = Math.sin(t + phaseRad);
      const sum = (yA + yB) / 2;
      ptsA.push(`${x.toFixed(1)},${(22 - yA * 10).toFixed(1)}`);
      ptsSum.push(`${x.toFixed(1)},${(22 - sum * 16).toFixed(1)}`);
    }
    return {
      a: `M ${ptsA.join(' L ')}`,
      sum: `M ${ptsSum.join(' L ')}`,
    };
  }, [toyWavePhase]);

  const handleRunMiniShots = () => {
    const z = 485 + Math.floor(Math.random() * 31);
    setShotCount({ zeros: z, ones: 1000 - z });
  };

  const handleMarkGlossarySeen = (term: GlossaryConceptKey) => {
    if (uxPrefs.seenGlossaryTerms.includes(term)) return;
    onUpdateUxPrefs({
      seenGlossaryTerms: [...uxPrefs.seenGlossaryTerms, term],
    });
  };

  return (
    <div>
      {/* 1. Beginner-First Hero */}
      <Hero
        experienceLevel={experienceLevel}
        isReturningUser={isReturningUser}
        returningLevelNumber={returningLevelNumber}
        returningPath={returningPath}
        onContinueReturning={() => onNavigate(returningPath)}
        onOpenStudio={() => onNavigate('/studio')}
        onStartBasics={() => onNavigate('/basics')}
        onOpenLevelSelector={onOpenLevelSelector}
      />

      {/* Quiet "Welcome back" Resume Chip when prior level/lesson/lab exists */}
      {lastActivity && (
        <section
          aria-label="Resume where you left off"
          className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-6"
        >
          <div className="rounded-2xl bg-white/90 dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#457B9D] dark:text-[#9CC3D5]">
              <span className="font-semibold text-[#123A57] dark:text-[#EBF5F7]">Welcome back</span>
              <span aria-hidden="true" className="text-[#CFE3E2] dark:text-[#2A4964]">
                ·
              </span>
              <span className="font-mono text-[#123A57] dark:text-[#EBF5F7]">
                {lastActivity.lastTitle}
              </span>
              {lastActivity.lastLevel && (
                <span className="px-2 py-0.5 rounded-md bg-[#F6FBF8] dark:bg-[#142B3E] border border-[#CFE3E2] dark:border-[#233D54] font-mono text-[11px] uppercase text-[#457B9D] dark:text-[#9CC3D5]">
                  {lastActivity.lastLevel}
                </span>
              )}
              {lastActivity.lastLessonId !== null && (
                <span className="px-2 py-0.5 rounded-md bg-[#F6FBF8] dark:bg-[#142B3E] border border-[#CFE3E2] dark:border-[#233D54] font-mono text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                  Lesson {lastActivity.lastLessonId}
                </span>
              )}
              {lastActivity.lastLabId !== null && (
                <span className="px-2 py-0.5 rounded-md bg-[#FFE7A8]/45 dark:bg-[#3B3018] border border-[#C7A66A]/50 font-mono text-[11px] text-[#123A57] dark:text-[#FFE7A8]">
                  Lab {lastActivity.lastLabId}
                </span>
              )}
              {streakState && streakState.currentDays > 0 && (
                <span className="font-mono text-[11px] text-[#457B9D] dark:text-[#9CC3D5] tabular-nums">
                  · {Math.max(0, 30 - streakState.currentDays)} days to your 30-day badge ·{' '}
                  {streakState.freezesLeft}{' '}
                  {streakState.freezesLeft === 1 ? 'freeze' : 'freezes'} left
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onResumeActivity}
                className="qsb-btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold cursor-pointer"
              >
                <span>Resume</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 2. Non-blocking, Dismissible 30-Second Placement Card */}
      {!placementDismissed && (
        <section
          aria-labelledby="placement-heading"
          className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-10"
        >
          <div className="qsb-glass rounded-[26px] p-6 sm:p-7 space-y-5 relative">
            <button
              type="button"
              onClick={() => setPlacementDismissed(true)}
              aria-label="Dismiss placement helper"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] hover:bg-white/80 dark:hover:bg-[#152D42] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pr-8">
              <div>
                <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                  30-Second Placement
                </p>
                <h2
                  id="placement-heading"
                  className="font-display text-xl sm:text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]"
                >
                  Where should you begin?
                </h2>
              </div>
              {placementChoice && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                  <CheckCircle2 className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
                  <span>Saved to this browser</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLACEMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = placementChoice === opt.choice;
                return (
                  <a
                    key={opt.choice}
                    href={opt.targetPath}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectPlacement(opt.choice, true);
                    }}
                    className={`qsb-card-interactive qsb-btn-press text-left rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0F2030] border flex flex-col justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] ${
                      active
                        ? 'border-[#C7A66A] dark:border-[#DFBF84] ring-2 ring-[#C7A66A]/25'
                        : 'border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] dark:hover:border-[#DFBF84]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-[#F6FBF8] dark:bg-[#142B3E] border border-[#CFE3E2] dark:border-[#233D54] flex items-center justify-center">
                          <Icon className="w-4 h-4 text-[#123A57] dark:text-[#7FD1D8]" />
                        </div>
                        {active && (
                          <CheckCircle2 className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                        {opt.title}
                      </h3>
                      <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-snug">
                        {opt.desc}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[#CFE3E2]/60 dark:border-[#233D54] flex items-center justify-between text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]">
                      <span>{opt.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3. Mini Interactive Experiments Linked to Studio */}
      <section
        ref={toysReveal.ref}
        aria-labelledby="mini-toys-heading"
        className={`max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-6 qsb-reveal ${
          toysReveal.visible ? 'qsb-reveal-visible' : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">Hands-On Preview</p>
            <h2
              id="mini-toys-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#123A57] dark:text-[#EBF5F7]"
            >
              Try Quantum Ideas in 10 Seconds
            </h2>
          </div>
          <a
            href="/basics"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/basics');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer self-start sm:self-auto"
          >
            <span>Open full Level 0 playground</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Toy 1: Switch vs Spinning Coin */}
          <div className="qsb-glass rounded-[22px] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <RotateCw className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                <span>Switch vs. Coin</span>
                <GlossaryTooltip
                  term="Superposition"
                  label="?"
                  isFirstUseUnseen={!uxPrefs.seenGlossaryTerms.includes('Superposition')}
                  onMarkSeen={handleMarkGlossarySeen}
                />
              </div>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Flip a frozen wall switch or catch a spinning 50/50 qubit coin.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] rounded-xl p-3">
              <button
                type="button"
                onClick={() => setToySwitchBit((b) => (b === 0 ? 1 : 0))}
                className="rounded-lg bg-white dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-2.5 flex flex-col items-center gap-1 cursor-pointer hover:border-[#457B9D] dark:hover:border-[#7FD1D8]"
              >
                <span className="font-mono text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  {toySwitchBit}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#457B9D] dark:text-[#9CC3D5]">
                  {toySwitchBit === 1 ? (
                    <ToggleRight className="w-3.5 h-3.5" />
                  ) : (
                    <ToggleLeft className="w-3.5 h-3.5" />
                  )}
                  <span>Flip Bit</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setToyCoinMeasured(Math.random() < 0.5 ? 0 : 1)}
                className="qsb-btn-press rounded-lg bg-[#A8DADC]/35 dark:bg-[#183850] border border-[#457B9D]/45 dark:border-[#396280] p-2.5 flex flex-col items-center gap-1 cursor-pointer hover:bg-[#A8DADC]/55 dark:hover:bg-[#1E4764]"
              >
                <span className="font-mono text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  {toyCoinMeasured === null ? '0/1' : `|${toyCoinMeasured}⟩`}
                </span>
                <span className="text-[11px] font-bold text-[#123A57] dark:text-[#7FD1D8]">
                  Catch Coin
                </span>
              </button>
            </div>

            <a
              href="/basics"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/basics');
              }}
              className="text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Explore Level 0</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
            </a>
          </div>

          {/* Toy 2: Wave Interference Slider */}
          <div className="qsb-glass rounded-[22px] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <Waves className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span>Wave Interference</span>
              </div>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Slide two quantum waves out of sync to cancel wrong answers.
              </p>
            </div>

            <div className="bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] rounded-xl p-3 space-y-2">
              <svg viewBox="0 0 220 44" className="w-full h-11">
                <line x1="0" y1="22" x2="220" y2="22" className="stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeDasharray="3 3" />
                <path d={toyWavePaths.a} fill="none" className="stroke-[#A8DADC] dark:stroke-[#457B9D]" strokeWidth="2" />
                <path
                  d={toyWavePaths.sum}
                  fill="none"
                  className={
                    toyWavePhase > 80
                      ? 'stroke-[#E63946] dark:stroke-[#F26D78]'
                      : 'stroke-[#123A57] dark:stroke-[#7FD1D8]'
                  }
                  strokeWidth="2.5"
                />
              </svg>
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <span>Aligned</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={toyWavePhase}
                  aria-label="Wave interference phase offset"
                  onChange={(e) => setToyWavePhase(Number(e.target.value))}
                  className="flex-1 accent-[#123A57] dark:accent-[#7FD1D8] cursor-pointer"
                />
                <span>Cancelled</span>
              </div>
            </div>

            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                onLaunchPreset('bell');
              }}
              className="text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Open in Studio</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
            </a>
          </div>

          {/* Toy 3: One-Gate Circuit + 1,000 Shots */}
          <div className="qsb-glass rounded-[22px] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <Play className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                <span>One-Gate Sampler</span>
              </div>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Place an H gate on |0⟩ and sample 1,000 live outcomes.
              </p>
            </div>

            <div className="bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="px-1.5 py-0.5 rounded bg-white dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] text-[#123A57] dark:text-[#EBF5F7]">
                    |0⟩
                  </span>
                  <span className="text-[#457B9D] dark:text-[#9CC3D5]">—</span>
                  <span className="px-2.5 py-0.5 rounded bg-[#A8DADC]/50 dark:bg-[#193A52] border border-[#457B9D]/45 dark:border-[#396280] font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    H
                  </span>
                  <span className="text-[#457B9D] dark:text-[#9CC3D5]">—</span>
                  <span className="px-2 py-0.5 rounded bg-[#123A57] dark:bg-[#2F6F95] font-bold text-white">
                    M
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRunMiniShots}
                  className="qsb-btn-press px-2.5 py-1 rounded-lg bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-[11px] font-bold cursor-pointer"
                >
                  Run 1,000 shots
                </button>
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#457B9D] dark:text-[#9CC3D5]">
                {shotCount
                  ? `Result: ${shotCount.zeros} zeros · ${shotCount.ones} ones`
                  : 'Expect ~500 zeros · ~500 ones'}
              </div>
            </div>

            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                onLaunchPreset('superposition');
              }}
              className="text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Open in Studio</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
            </a>
          </div>
        </div>
      </section>

      {/* 4. Three Clear Stages Along Your Journey */}
      <section
        ref={pathsReveal.ref}
        aria-labelledby="paths-heading"
        className={`max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-6 qsb-reveal ${
          pathsReveal.visible ? 'qsb-reveal-visible' : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">Guided Curriculum</p>
            <h2
              id="paths-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#123A57] dark:text-[#EBF5F7]"
            >
              Your Step-by-Step Quantum Path
            </h2>
          </div>
          <a
            href="/learn"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/learn');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer self-start sm:self-auto"
          >
            <span>View Level 0–8 Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <a
            href="/basics"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/basics');
            }}
            className="qsb-glass qsb-card-interactive text-left rounded-[24px] p-6 flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <span>Level 0 · First Contact</span>
                <Compass className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Plain-English Foundations
              </h3>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Spinning coins, canceling ripples, and twin boxes — built for absolute beginners.
              </p>
            </div>
            <div className="pt-3 border-t border-[#CFE3E2]/70 dark:border-[#233D54] flex items-center justify-between text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7]">
              <span>Start Level 0</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
            </div>
          </a>

          <a
            href="/learn"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/learn');
            }}
            className="qsb-glass qsb-card-interactive text-left rounded-[24px] p-6 flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <span>Levels 1–7 · Library &amp; Studio</span>
                <BookOpen className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Videos, Notes &amp; Circuit Drawer
              </h3>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                24 short lessons, ruled physics summaries, glossary tips, and live 2–4 qubit wires.
              </p>
            </div>
            <div className="pt-3 border-t border-[#CFE3E2]/70 dark:border-[#233D54] flex items-center justify-between text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7]">
              <span>Open Lesson Library</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
            </div>
          </a>

          <a
            href="/labs"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/labs');
            }}
            className="qsb-glass qsb-card-interactive text-left rounded-[24px] p-6 flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <span>Level 8 · {completedLabsCount}/10 Verified</span>
                <Award className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Hands-On Labs &amp; Credentials
              </h3>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Solve circuit missions verified directly in browser to unlock printable certificates.
              </p>
            </div>
            <div className="pt-3 border-t border-[#CFE3E2]/70 dark:border-[#233D54] flex items-center justify-between text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7]">
              <span>View 10-Lab Bootcamp</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
            </div>
          </a>
        </div>
      </section>

      {/* 5. For Schools & Institutions Preview Banner */}
      <section
        ref={schoolsReveal.ref}
        aria-labelledby="home-schools-heading"
        className={`max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pb-14 qsb-reveal ${
          schoolsReveal.visible ? 'qsb-reveal-visible' : ''
        }`}
      >
        <div className="qsb-glass rounded-[28px] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
              <Building2 className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
              <span>For Schools, Colleges &amp; Training Centres</span>
            </div>
            <h2
              id="home-schools-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#123A57] dark:text-[#EBF5F7] leading-snug"
            >
              Bring QSandbox to your institution.
            </h2>
            <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
              Zero-install quantum workshops for CBSE Class 9–12, colleges, and training centres — ready in one browser click.
            </p>
            <div className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
              Browser-based · No install · Student-friendly · Certificate-ready
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="/institutions"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/institutions');
                }}
                className="qsb-btn-press inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-sm font-bold cursor-pointer whitespace-nowrap shadow-xs"
              >
                <span>Request a workshop demo</span>
                <ArrowRight className="w-4 h-4 text-[#C7A66A] dark:text-[#FFE7A8]" />
              </a>
              <button
                type="button"
                onClick={onLaunchClassroomDemo}
                className="qsb-btn-press px-5 py-3 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#152D42] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] dark:hover:border-[#DFBF84] text-[#123A57] dark:text-[#EBF5F7] text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Try 45-Min Class Demo
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ClassroomLabSvg className="w-full max-w-md mx-auto rounded-2xl shadow-sm" />
          </div>
        </div>
      </section>

      {/* 6. Beginner Topic Guides & Project Ideas */}
      <section
        aria-labelledby="home-guides-heading"
        className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">Plain-English Study Guides</p>
            <h2
              id="home-guides-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#123A57] dark:text-[#EBF5F7]"
            >
              Core Concepts &amp; Project Ideas
            </h2>
          </div>
          <a
            href="/quantum-computing-for-beginners"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/quantum-computing-for-beginners');
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]"
          >
            <span>Read beginner roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.values(TOPIC_GUIDES).map((guide) => (
            <a
              key={guide.slug}
              href={`/${guide.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/${guide.slug}`);
              }}
              className="qsb-glass qsb-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">{guide.eyebrow}</span>
                <h3 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  {guide.h1}
                </h3>
                <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed line-clamp-2">
                  {guide.subtitle}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]">
                <span>Read guide</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 7. 5-Question Beginner & Institution FAQ */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
            Quick Questions Answered
          </h2>
          <Sparkles className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SHARED_FAQ.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/85 dark:bg-[#0F2030] overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer hover:bg-[#F6FBF8] dark:hover:bg-[#142B3E]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#457B9D] dark:text-[#9CC3D5] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#C7A66A] dark:text-[#DFBF84]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-4 text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed border-t border-[#CFE3E2]/50 dark:border-[#233D54] pt-3">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Compact Founder Attribution Strip */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/80 dark:bg-[#0F2030] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
              BS
            </div>
            <div>
              <div className="text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                B P K Siddharth · Founder, QSandbox
              </div>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Making quantum intuition calm, visual, and accessible for students before heavy math.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] bg-white dark:bg-[#13283B]"
            >
              <Linkedin className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
              <span>LinkedIn</span>
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#E63946]/50 text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] bg-white dark:bg-[#13283B]"
            >
              <Instagram className="w-3.5 h-3.5 text-[#E63946] dark:text-[#F26D78]" />
              <span>@qsandbox.in</span>
            </a>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/about');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#F6FBF8] dark:bg-[#13283B] hover:bg-[#A8DADC]/35 dark:hover:bg-[#193A52] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
            >
              About →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
