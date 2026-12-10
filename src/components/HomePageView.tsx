import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  Cpu,
  Play,
  RotateCw,
  Sparkles,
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
  circleClass: string;
  linkColorClass: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    choice: 'nothing',
    title: 'I know nothing',
    desc: 'Begin with Level 0 everyday visual analogies.',
    targetPath: '/basics',
    cta: 'Start Level 0',
    circleClass: 'bg-pastel-mint text-on-pastel',
    linkColorClass: 'text-light-primary dark:text-pastel-mint',
    icon: Compass,
  },
  {
    choice: 'bits',
    title: 'I know bits and 0/1',
    desc: 'Follow our guided Level 1–8 path and mini labs.',
    targetPath: '/learn',
    cta: 'Open Learning Path',
    circleClass: 'bg-pastel-sky text-on-pastel',
    linkColorClass: 'text-light-primary dark:text-pastel-sky',
    icon: BookOpen,
  },
  {
    choice: 'gates',
    title: 'I already know gates',
    desc: 'Jump directly into Circuit Studio and 10 Labs.',
    targetPath: '/studio',
    cta: 'Open Studio',
    circleClass: 'bg-pastel-lilac text-on-pastel',
    linkColorClass: 'text-light-primary dark:text-pastel-lilac',
    icon: Cpu,
  },
];

const GUIDE_PASTEL_CYCLE = [
  { badge: 'bg-pastel-mint text-on-pastel', arrow: 'text-light-primary dark:text-pastel-mint' },
  { badge: 'bg-pastel-sky text-on-pastel', arrow: 'text-light-primary dark:text-pastel-sky' },
  { badge: 'bg-pastel-butter text-on-pastel', arrow: 'text-light-primary dark:text-pastel-butter' },
  { badge: 'bg-pastel-lilac text-on-pastel', arrow: 'text-light-primary dark:text-pastel-lilac' },
  { badge: 'bg-pastel-peach text-on-pastel', arrow: 'text-light-primary dark:text-pastel-peach' },
  { badge: 'bg-pastel-coral text-on-pastel', arrow: 'text-light-primary dark:text-pastel-coral' },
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
  const [toyWavePhase, setToyWavePhase] = useState<number>(0);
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
      ptsA.push(`${x.toFixed(1)},${(28 - yA * 14).toFixed(1)}`);
      ptsSum.push(`${x.toFixed(1)},${(28 - sum * 22).toFixed(1)}`);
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

      {/* 2. Welcome Back Horizontal Hairline Strip */}
      {lastActivity && (
        <section
          aria-label="Resume where you left off"
          className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60"
        >
          <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-3 flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="w-2 h-2 rounded-full bg-pastel-butter" />
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Welcome back
              </span>
              <span className="font-mono text-mono-md text-light-secondary dark:text-pastel-sky">
                {lastActivity.lastTitle}
              </span>
              {lastActivity.lastLevel && (
                <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-mint text-on-pastel uppercase">
                  {lastActivity.lastLevel}
                </span>
              )}
              {lastActivity.lastLessonId !== null && (
                <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-sky text-on-pastel">
                  Lesson {lastActivity.lastLessonId}
                </span>
              )}
              {lastActivity.lastLabId !== null && (
                <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-butter text-on-pastel">
                  Lab {lastActivity.lastLabId}
                </span>
              )}
              {streakState && streakState.currentDays > 0 && (
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-pastel-butter tabular-nums">
                  · {Math.max(0, 30 - streakState.currentDays)} days to your 30-day badge ·{' '}
                  {streakState.freezesLeft}{' '}
                  {streakState.freezesLeft === 1 ? 'freeze' : 'freezes'} left
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onResumeActivity}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel hover:opacity-90 active:scale-95 transition-transform duration-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">Resume</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* 3. Dismissible 30-Second Placement (Open Circuit-Wire Flow) */}
      {!placementDismissed && (
        <section
          aria-labelledby="placement-heading"
          className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl pt-section pb-gutter-lg"
        >
          <div className="flex items-start justify-between gap-gutter-md pb-gutter-lg">
            <div className="space-y-1">
              <p className="font-mono text-mono-sm text-light-secondary dark:text-pastel-butter">
                30-Second Placement
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <h2
                  id="placement-heading"
                  className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Where should you begin?
                </h2>
                {placementChoice && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-mint text-on-pastel">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Saved to browser</span>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPlacementDismissed(true)}
              aria-label="Dismiss placement helper"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Continuous Quantum Wire Connecting 3 Open Columns */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-6 left-6 right-6 h-px bg-light-outline-variant dark:bg-dark-outline-variant"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl">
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
                    className="group relative flex flex-col justify-between gap-gutter-md pt-1 transition-transform duration-state-change hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-mint rounded-xl"
                  >
                    <div className="space-y-gutter-sm">
                      <div className="flex items-center justify-between">
                        <div
                          className={`relative z-10 w-12 h-12 rounded-full ${opt.circleClass} flex items-center justify-center ring-4 ring-light-surface dark:ring-dark-surface`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        {active && (
                          <CheckCircle2 className="w-4 h-4 text-light-tertiary dark:text-pastel-butter" />
                        )}
                      </div>
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface pt-1">
                        {opt.title}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {opt.desc}
                      </p>
                    </div>
                    <div className={`inline-flex items-center gap-1.5 ${opt.linkColorClass}`}>
                      <span className="font-label text-label-lg">{opt.cta}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-1" />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. Hands-On Preview: Asymmetric Interactive Lab Band */}
      <section
        ref={toysReveal.ref}
        aria-labelledby="mini-toys-heading"
        className={`border-y border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 qsb-reveal ${
          toysReveal.visible ? 'qsb-reveal-visible' : ''
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-section space-y-gutter-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="space-y-1">
              <p className="font-mono text-mono-sm text-light-secondary dark:text-pastel-peach">
                Hands-On Preview
              </p>
              <h2
                id="mini-toys-heading"
                className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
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
              className="inline-flex items-center gap-1.5 text-light-secondary dark:text-pastel-mint hover:underline cursor-pointer self-start sm:self-auto"
            >
              <span className="font-label text-label-lg">Open full Level 0 playground</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 5 cols: Stacked Switch vs Coin + One-Gate Sampler */}
            <div className="lg:col-span-5 divide-y divide-light-outline-variant dark:divide-dark-outline-variant space-y-gutter-lg">
              {/* Toy 1: Switch vs Spinning Coin */}
              <div className="pb-gutter-lg space-y-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-pastel-butter text-on-pastel flex items-center justify-center">
                      <RotateCw className="w-4 h-4" />
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface dark:text-pastel-butter">
                      Switch vs. Coin
                    </span>
                  </span>
                  <GlossaryTooltip
                    term="Superposition"
                    label="?"
                    isFirstUseUnseen={!uxPrefs.seenGlossaryTerms.includes('Superposition')}
                    onMarkSeen={handleMarkGlossarySeen}
                  />
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Flip a frozen wall switch or catch a spinning 50/50 qubit coin.
                </p>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setToySwitchBit((b) => (b === 0 ? 1 : 0))}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {toySwitchBit}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-pastel-sky">
                      Flip Bit
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setToyCoinMeasured(Math.random() < 0.5 ? 0 : 1)}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-pastel-butter text-on-pastel inline-flex items-center gap-2 hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                  >
                    <span className="font-mono text-mono-md tabular-nums">
                      {toyCoinMeasured === null ? '0/1' : `|${toyCoinMeasured}⟩`}
                    </span>
                    <span className="font-label text-label-md">Catch Coin</span>
                  </button>

                  <a
                    href="/basics"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/basics');
                    }}
                    className="inline-flex items-center gap-1 ml-auto text-light-primary dark:text-pastel-butter hover:underline cursor-pointer"
                  >
                    <span className="font-label text-label-md">Explore Level 0</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Toy 3: One-Gate Sampler */}
              <div className="pt-gutter-lg space-y-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-pastel-lilac text-on-pastel flex items-center justify-center">
                      <Play className="w-4 h-4" />
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface dark:text-pastel-lilac">
                      One-Gate Sampler
                    </span>
                  </span>
                  <a
                    href="/studio"
                    onClick={(e) => {
                      e.preventDefault();
                      onLaunchPreset('superposition');
                    }}
                    className="inline-flex items-center gap-1 text-light-primary dark:text-pastel-lilac hover:underline cursor-pointer"
                  >
                    <span className="font-label text-label-md">Open in Studio</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Place an H gate on |0⟩ and sample 1,000 live outcomes.
                </p>
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-1.5 font-mono text-mono-sm">
                    <span className="px-2 py-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface">
                      |0⟩
                    </span>
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      —
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-pastel-mint text-on-pastel">H</span>
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      —
                    </span>
                    <span className="px-2 py-1 rounded-full bg-pastel-lilac text-on-pastel">M</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunMiniShots}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-pastel-lilac text-on-pastel hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                  >
                    <span className="font-label text-label-md">Run 1,000 shots</span>
                  </button>
                </div>
                <div className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-pastel-lilac">
                  {shotCount
                    ? `Result: ${shotCount.zeros} zeros · ${shotCount.ones} ones`
                    : 'Expect ~500 zeros · ~500 ones'}
                </div>
              </div>
            </div>

            {/* Right 7 cols: Wide Open Wave Interference Oscilloscope */}
            <div className="lg:col-span-7 lg:pl-gutter-xl lg:border-l border-light-outline-variant dark:border-dark-outline-variant space-y-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-pastel-sky text-on-pastel flex items-center justify-center">
                    <Waves className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-pastel-sky">
                    Wave Interference
                  </span>
                </span>
                <a
                  href="/studio"
                  onClick={(e) => {
                    e.preventDefault();
                    onLaunchPreset('bell');
                  }}
                  className="inline-flex items-center gap-1 text-light-primary dark:text-pastel-sky hover:underline cursor-pointer"
                >
                  <span className="font-label text-label-md">Open in Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Slide two quantum waves out of sync to see how interference amplifies right answers and cancels wrong ones.
              </p>
              <div className="py-gutter-md space-y-gutter-md">
                <svg viewBox="0 0 220 56" className="w-full h-28">
                  <line
                    x1="0"
                    y1="28"
                    x2="220"
                    y2="28"
                    className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                    strokeDasharray="3 3"
                  />
                  <path
                    d={toyWavePaths.a}
                    fill="none"
                    className="stroke-pastel-mint"
                    strokeWidth="1.8"
                  />
                  <path
                    d={toyWavePaths.sum}
                    fill="none"
                    className={toyWavePhase > 80 ? 'stroke-pastel-coral' : 'stroke-pastel-sky'}
                    strokeWidth="2.8"
                  />
                </svg>
                <div className="flex items-center justify-between gap-gutter-md">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-pastel-mint">
                    Aligned (100%)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={toyWavePhase}
                    aria-label="Wave interference phase offset"
                    onChange={(e) => setToyWavePhase(Number(e.target.value))}
                    className="flex-1 cursor-pointer accent-light-secondary dark:accent-pastel-sky"
                  />
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-pastel-coral">
                    Cancelled (0%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Three Clear Stages Along Your Journey (Continuous Timeline Track) */}
      <section
        ref={pathsReveal.ref}
        aria-labelledby="paths-heading"
        className={`max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-section space-y-gutter-xl qsb-reveal ${
          pathsReveal.visible ? 'qsb-reveal-visible' : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="space-y-1">
            <p className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky">
              Guided Curriculum
            </p>
            <h2
              id="paths-heading"
              className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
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
            className="inline-flex items-center gap-1.5 text-light-secondary dark:text-pastel-sky hover:underline cursor-pointer self-start sm:self-auto"
          >
            <span className="font-label text-label-lg">View Level 0–8 Map</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-5 left-5 right-5 h-px bg-light-outline-variant dark:bg-dark-outline-variant"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl">
            <a
              href="/basics"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/basics');
              }}
              className="group relative space-y-gutter-md transition-transform duration-state-change hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="relative z-10 w-10 h-10 rounded-full bg-pastel-mint text-on-pastel font-mono text-mono-md flex items-center justify-center ring-4 ring-light-surface dark:ring-dark-surface">
                  00
                </span>
                <span className="relative z-10 bg-light-surface dark:bg-dark-surface px-2 font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                  First Contact
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Plain-English Foundations
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Spinning coins, canceling ripples, and twin boxes — built for absolute beginners.
              </p>
              <div className="inline-flex items-center gap-1.5 text-light-primary dark:text-pastel-mint">
                <span className="font-label text-label-lg">Start Level 0</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-1" />
              </div>
            </a>

            <a
              href="/learn"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/learn');
              }}
              className="group relative space-y-gutter-md transition-transform duration-state-change hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="relative z-10 w-10 h-10 rounded-full bg-pastel-sky text-on-pastel font-mono text-mono-md flex items-center justify-center ring-4 ring-light-surface dark:ring-dark-surface">
                  1–7
                </span>
                <span className="relative z-10 bg-light-surface dark:bg-dark-surface px-2 font-mono text-mono-sm text-light-secondary dark:text-pastel-sky">
                  Library &amp; Studio
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Videos, Notes &amp; Circuit Drawer
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                24 short lessons, ruled physics summaries, glossary tips, and live 2–4 qubit wires.
              </p>
              <div className="inline-flex items-center gap-1.5 text-light-primary dark:text-pastel-sky">
                <span className="font-label text-label-lg">Open Lesson Library</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-1" />
              </div>
            </a>

            <a
              href="/labs"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/labs');
              }}
              className="group relative space-y-gutter-md transition-transform duration-state-change hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="relative z-10 w-10 h-10 rounded-full bg-pastel-peach text-on-pastel font-mono text-mono-md flex items-center justify-center ring-4 ring-light-surface dark:ring-dark-surface">
                  08
                </span>
                <span className="relative z-10 bg-light-surface dark:bg-dark-surface px-2 font-mono text-mono-sm text-light-secondary dark:text-pastel-peach tabular-nums">
                  {completedLabsCount}/10 Verified
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Hands-On Labs &amp; Credentials
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Solve circuit missions verified directly in browser to unlock printable certificates.
              </p>
              <div className="inline-flex items-center gap-1.5 text-light-primary dark:text-pastel-peach">
                <span className="font-label text-label-lg">View 10-Lab Bootcamp</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-1" />
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* 6. For Schools & Institutions (Full-Bleed Tonal Split Band) */}
      <section
        ref={schoolsReveal.ref}
        aria-labelledby="home-schools-heading"
        className={`border-y border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/70 dark:bg-dark-surface-container-low qsb-reveal ${
          schoolsReveal.visible ? 'qsb-reveal-visible' : ''
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 space-y-gutter-md">
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-mono-sm px-2 py-0.5 rounded-full bg-pastel-butter text-on-pastel">
                04
              </span>
              <Building2 className="w-4 h-4 text-light-secondary dark:text-pastel-butter" />
              <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-butter">
                For Schools, Colleges &amp; Training Centres
              </span>
            </div>

            <h2
              id="home-schools-heading"
              className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Bring QSandbox to your institution.
            </h2>

            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl">
              Zero-install quantum workshops for CBSE Class 9–12, colleges, and training centres — ready in one browser click.
            </p>

            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-pastel-mint">
              Browser-based · No install · Student-friendly · Certificate-ready
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <a
                href="/institutions"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/institutions');
                }}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 rounded-full bg-light-primary-container dark:bg-pastel-butter text-light-on-primary dark:text-on-pastel hover:opacity-90 active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
              >
                <span className="font-label text-label-lg">Request a workshop demo</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={onLaunchClassroomDemo}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 rounded-full border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-butter text-light-on-surface dark:text-dark-on-surface whitespace-nowrap cursor-pointer transition-colors"
              >
                <span className="font-label text-label-lg">Try 45-Min Class Demo</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <svg viewBox="0 0 320 170" className="w-full h-auto" aria-label="Classroom quantum lab preview">
              <line
                x1="20"
                y1="62"
                x2="296"
                y2="62"
                className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                strokeWidth="2"
              />
              <line
                x1="20"
                y1="112"
                x2="296"
                y2="112"
                className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                strokeWidth="2"
              />
              <text
                x="16"
                y="48"
                className="fill-light-on-surface-variant dark:fill-pastel-sky font-mono text-[11px]"
              >
                q[0]
              </text>
              <text
                x="16"
                y="98"
                className="fill-light-on-surface-variant dark:fill-pastel-lilac font-mono text-[11px]"
              >
                q[1]
              </text>
              <rect x="64" y="46" width="34" height="34" rx="17" className="fill-pastel-mint" />
              <text
                x="81"
                y="68"
                textAnchor="middle"
                className="fill-on-pastel font-mono text-[13px] font-bold"
              >
                H
              </text>
              <line x1="152" y1="62" x2="152" y2="112" className="stroke-pastel-sky" strokeWidth="2.5" />
              <circle cx="152" cy="62" r="6.5" className="fill-pastel-sky" />
              <circle
                cx="152"
                cy="112"
                r="12"
                className="fill-light-surface dark:fill-dark-surface stroke-pastel-lilac"
                strokeWidth="2.5"
              />
              <text
                x="152"
                y="117"
                textAnchor="middle"
                className="fill-light-on-surface dark:fill-pastel-lilac font-mono text-[15px] font-bold"
              >
                +
              </text>
              <rect x="224" y="50" width="56" height="24" rx="12" className="fill-pastel-butter" />
              <text
                x="252"
                y="66"
                textAnchor="middle"
                className="fill-on-pastel font-mono text-[11px] font-bold"
              >
                50%
              </text>
              <rect x="224" y="100" width="56" height="24" rx="12" className="fill-pastel-peach" />
              <text
                x="252"
                y="116"
                textAnchor="middle"
                className="fill-on-pastel font-mono text-[11px] font-bold"
              >
                50%
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* 7. Core Concepts & Project Ideas (Editorial Hairline Index) */}
      <section
        aria-labelledby="home-guides-heading"
        className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-section space-y-gutter-lg"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
          <div className="space-y-1">
            <p className="font-mono text-mono-sm text-light-secondary dark:text-pastel-lilac">
              Plain-English Study Guides
            </p>
            <h2
              id="home-guides-heading"
              className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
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
            className="inline-flex items-center gap-1.5 text-light-secondary dark:text-pastel-lilac hover:underline cursor-pointer"
          >
            <span className="font-label text-label-lg">Read beginner roadmap</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-gutter-xl divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
          {Object.values(TOPIC_GUIDES).map((guide, index) => {
            const palette = GUIDE_PASTEL_CYCLE[index % GUIDE_PASTEL_CYCLE.length];
            return (
              <a
                key={guide.slug}
                href={`/${guide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/${guide.slug}`);
                }}
                className="group py-gutter-lg flex items-center justify-between gap-gutter-md cursor-pointer"
              >
                <div className="space-y-1.5">
                  <span
                    className={`inline-block font-mono text-mono-sm px-2.5 py-0.5 rounded-full ${palette.badge}`}
                  >
                    {guide.eyebrow}
                  </span>
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:underline">
                    {guide.h1}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                    {guide.subtitle}
                  </p>
                </div>
                <ArrowRight
                  className={`w-5 h-5 shrink-0 transition-transform duration-state-change group-hover:translate-x-1 ${palette.arrow}`}
                />
              </a>
            );
          })}
        </div>
      </section>

      {/* 8. Quick Questions Answered (Editorial 2-Column Split) */}
      <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl pb-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-4 space-y-2">
          <div className="inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-light-tertiary dark:text-pastel-butter" />
            <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-butter">
              FAQ
            </span>
          </div>
          <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Quick Questions Answered
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Everything students and teachers ask before opening their first qubit.
          </p>
        </div>

        <div className="lg:col-span-8 divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
          {SHARED_FAQ.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="py-gutter-md">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform ${
                      isOpen
                        ? 'rotate-180 text-light-primary dark:text-pastel-mint'
                        : 'text-light-secondary dark:text-pastel-sky'
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. Compact Founder Attribution Strip */}
      <section className="border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-11 h-11 rounded-full bg-pastel-mint text-on-pastel font-headline text-label-lg flex items-center justify-center shrink-0">
              BS
            </div>
            <div>
              <div className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                B P K Siddharth · Founder, QSandbox
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Making quantum intuition calm, visual, and accessible for students before heavy math.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky text-light-on-surface dark:text-dark-on-surface transition-colors"
            >
              <span className="font-label text-label-md">LinkedIn</span>
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-coral text-light-on-surface dark:text-dark-on-surface transition-colors"
            >
              <span className="font-label text-label-md">@qsandbox.in</span>
            </a>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/about');
              }}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-pastel-sky text-on-pastel hover:opacity-90 cursor-pointer"
            >
              <span className="font-label text-label-md">About</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
