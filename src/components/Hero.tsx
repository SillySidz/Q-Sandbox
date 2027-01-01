import React, { useEffect, useState } from 'react';
import { ArrowRight, Compass, Cpu, SlidersHorizontal } from 'lucide-react';
import { ExperienceLevel } from '../lib/deviceCredential';

interface HeroProps {
  experienceLevel: ExperienceLevel | null;
  isReturningUser?: boolean;
  returningLevelNumber?: number;
  returningPath?: string;
  onOpenStudio: () => void;
  onStartBasics: () => void;
  onContinueReturning?: () => void;
  onOpenLevelSelector: () => void;
}

const LEVEL_NAMES: Record<ExperienceLevel, string> = {
  level0: 'Level 0 · Absolute Beginner',
  level1: 'Level 1 · Guided Basics',
  level2: 'Level 2 · Circuit Builder',
  level3: 'Level 3 · Advanced Track',
};

type HeroGate = 'H' | 'X' | 'Z' | 'M' | 'R';

export const Hero: React.FC<HeroProps> = ({
  experienceLevel,
  isReturningUser = false,
  returningLevelNumber = 1,
  returningPath = '/learn',
  onOpenStudio,
  onStartBasics,
  onContinueReturning,
  onOpenLevelSelector,
}) => {
  const [visualStage, setVisualStage] = useState<'coin' | 'bloch'>('bloch');
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  const [activeGate, setActiveGate] = useState<HeroGate>('H');
  const [measuredOutcome, setMeasuredOutcome] = useState<'00' | '11'>('00');
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    if (
      userInteracted ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }
    const timer = setInterval(() => {
      setVisualStage((p) => (p === 'coin' ? 'bloch' : 'coin'));
    }, 3200);
    return () => clearInterval(timer);
  }, [userInteracted]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallaxOffset({ x: nx * 16, y: ny * 12 });
  };

  const handleHeroGate = (gate: HeroGate) => {
    setUserInteracted(true);
    setVisualStage('bloch');
    if (gate === 'M') {
      setMeasuredOutcome(Math.random() < 0.5 ? '00' : '11');
      setActiveGate('M');
      return;
    }
    setActiveGate(gate);
  };

  const blochCoords = (() => {
    if (activeGate === 'X') return { x2: 70, y2: 118 }; // |1> South pole
    if (activeGate === 'Z') return { x2: 34, y2: 52 }; // |-> West equator
    if (activeGate === 'M') return measuredOutcome === '11' ? { x2: 70, y2: 118 } : { x2: 70, y2: 22 };
    if (activeGate === 'R') return { x2: 70, y2: 22 }; // |0> North pole
    return { x2: 112, y2: 50 }; // |+> Superposition
  })();

  const gateDisplay = activeGate === 'R' ? 'I' : activeGate;

  const probReadout = (() => {
    if (activeGate === 'X') return { p00: '0.0%', p11: '100.0%' };
    if (activeGate === 'R') return { p00: '100.0%', p11: '0.0%' };
    if (activeGate === 'M') {
      return measuredOutcome === '00'
        ? { p00: '100.0%', p11: '0.0%' }
        : { p00: '0.0%', p11: '100.0%' };
    }
    return { p00: '50.0%', p11: '50.0%' };
  })();

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden border-b border-light-outline-variant dark:border-dark-outline-variant"
    >
      {/* Subtle Pastel Orbital Rings */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="animate-orbit-slow absolute -top-32 -right-24 w-[480px] h-[480px] rounded-full border border-pastel-mint/30 dark:border-pastel-mint/20 transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${parallaxOffset.x}px, ${parallaxOffset.y}px, 0)`,
          }}
        />
        <div
          className="animate-orbit-reverse absolute -bottom-36 -left-24 w-[380px] h-[380px] rounded-full border border-pastel-lilac/35 dark:border-pastel-lilac/20 transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${-parallaxOffset.x * 0.7}px, ${parallaxOffset.y * 0.7}px, 0)`,
          }}
        />
      </div>

      <div className="relative max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        {/* Left Column: Bold Editorial Headline + Quick Tags + 2 CTAs */}
        <div className="lg:col-span-6 space-y-gutter-lg">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-tertiary dark:text-pastel-butter">
              00 · FIRST CONTACT
            </span>
            <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenLevelSelector}
              className="inline-flex items-center gap-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-pastel-butter underline decoration-dotted underline-offset-4 transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-butter rounded-sm"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-light-tertiary dark:text-pastel-butter" />
              <span className="font-label text-label-md">
                {experienceLevel
                  ? LEVEL_NAMES[experienceLevel]
                  : 'Level 0 · Zero prior knowledge'}
              </span>
            </button>
          </div>

          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Never heard of quantum computing?{' '}
            <span className="underline decoration-pastel-mint decoration-4 underline-offset-4">
              Start here.
            </span>
          </h1>

          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl text-pretty">
            No physics, maths or coding required — begin with visuals, then build real circuits.
          </p>

          {/* Pastel Topic Keywords (Unboxed Editorial Line) */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-mono-sm">
            <span className="text-light-secondary dark:text-pastel-mint font-semibold">
              Class 8–12 Friendly
            </span>
            <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
              ·
            </span>
            <span className="text-light-secondary dark:text-pastel-sky font-semibold">
              Live 3D Bloch Sphere
            </span>
            <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
              ·
            </span>
            <span className="text-light-secondary dark:text-pastel-lilac font-semibold">
              100% Browser-Based
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <a
              href={isReturningUser ? returningPath : '/basics'}
              onClick={(e) => {
                e.preventDefault();
                if (isReturningUser && onContinueReturning) {
                  onContinueReturning();
                } else {
                  onStartBasics();
                }
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel hover:opacity-90 active:scale-95 transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-mint whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span className="font-label text-label-lg">
                {isReturningUser ? `Continue · Level ${returningLevelNumber}` : 'Start Level 0'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                onOpenStudio();
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-lilac active:scale-95 transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-lilac whitespace-nowrap cursor-pointer"
            >
              <Cpu className="w-4 h-4 text-light-secondary dark:text-pastel-lilac" />
              <span className="font-label text-label-lg">I already know the basics</span>
            </a>
          </div>

          <a
            href="/studio"
            onClick={(e) => {
              e.preventDefault();
              onOpenStudio();
            }}
            className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-secondary dark:text-pastel-mint hover:underline underline-offset-4 cursor-pointer"
          >
            <span>Try 1 live demo circuit — no login required</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Right Column: Unboxed Open-Canvas Interactive Bloch Sphere & 2-Wire Circuit */}
        <div className="lg:col-span-6 lg:pl-gutter-xl lg:border-l border-light-outline-variant dark:border-dark-outline-variant space-y-gutter-lg animate-page-enter">
          {/* Top Editorial Status Bar + Coin/Sphere Toggle */}
          <div className="flex items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-pastel-mint inline-block" />
              <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-pastel-mint">
                {visualStage === 'coin'
                  ? 'Step 1 · Spinning Qubit Coin'
                  : 'Step 2 · Live Bloch Sphere'}
              </span>
            </div>

            <div className="inline-flex items-center p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setUserInteracted(true);
                  setVisualStage('coin');
                }}
                className={`px-3 py-1 rounded-md font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                  visualStage === 'coin'
                    ? 'bg-pastel-sky text-on-pastel'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Coin
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserInteracted(true);
                  setVisualStage('bloch');
                }}
                className={`px-3 py-1 rounded-md font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                  visualStage === 'bloch'
                    ? 'bg-pastel-sky text-on-pastel'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Sphere
              </button>
            </div>
          </div>

          {/* Open Split: Animated Bloch Sphere / Coin + 2-Wire Bell Circuit */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-lg items-center">
            {/* Animated SVG Bloch Sphere / Coin */}
            <div className="sm:col-span-5 flex flex-col items-center justify-center">
              <svg
                viewBox="0 0 140 140"
                className="w-40 h-40 animate-float-gentle"
                aria-label="Interactive Bloch sphere and qubit coin"
              >
                <circle
                  cx="70"
                  cy="70"
                  r="52"
                  className="fill-light-surface-container-low/70 dark:fill-dark-surface-container/60 stroke-pastel-mint"
                  strokeWidth="1.8"
                />
                <ellipse
                  cx="70"
                  cy="70"
                  rx="52"
                  ry="16"
                  fill="none"
                  className="stroke-pastel-sky"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
                <ellipse
                  cx="70"
                  cy="70"
                  rx="18"
                  ry="52"
                  fill="none"
                  className="stroke-pastel-lilac"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />

                {visualStage === 'coin' ? (
                  <g>
                    <circle
                      cx="70"
                      cy="70"
                      r="28"
                      className="fill-light-surface-container-lowest dark:fill-dark-surface-container stroke-pastel-butter"
                      strokeWidth="2.5"
                    />
                    <text
                      x="70"
                      y="75"
                      textAnchor="middle"
                      className="fill-light-on-surface dark:fill-pastel-butter font-mono text-[15px] font-bold"
                    >
                      0 / 1
                    </text>
                  </g>
                ) : (
                  <g>
                    <line
                      x1="70"
                      y1="70"
                      x2={blochCoords.x2}
                      y2={blochCoords.y2}
                      className="stroke-pastel-butter"
                      strokeWidth="3"
                      strokeLinecap="round"
                      style={{ transition: 'all 350ms cubic-bezier(0.2, 0.8, 0.2, 1)' }}
                    />
                    <circle
                      cx={blochCoords.x2}
                      cy={blochCoords.y2}
                      r="5.5"
                      className="fill-pastel-peach stroke-on-pastel"
                      strokeWidth="1.5"
                      style={{ transition: 'all 350ms cubic-bezier(0.2, 0.8, 0.2, 1)' }}
                    />
                    <text
                      x="70"
                      y="13"
                      textAnchor="middle"
                      className="fill-light-on-surface-variant dark:fill-pastel-mint font-mono text-[10px] font-bold"
                    >
                      |0⟩
                    </text>
                    <text
                      x="70"
                      y="135"
                      textAnchor="middle"
                      className="fill-light-on-surface-variant dark:fill-pastel-coral font-mono text-[10px] font-bold"
                    >
                      |1⟩
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Interactive 2-Wire Circuit Strip */}
            <div className="sm:col-span-7 space-y-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-pastel-sky w-10 shrink-0">
                  q[0]
                </span>
                <div className="relative flex-1 h-9 flex items-center gap-gutter-md">
                  <div className="absolute inset-x-0 top-1/2 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
                  <span
                    className={`relative z-10 w-9 h-9 rounded-md font-mono text-mono-md flex items-center justify-center shadow-sm transition-all duration-300 ${
                      activeGate === 'X'
                        ? 'bg-pastel-coral text-on-pastel'
                        : activeGate === 'Z'
                        ? 'bg-pastel-lilac text-on-pastel'
                        : activeGate === 'M'
                        ? 'bg-pastel-butter text-on-pastel'
                        : 'bg-pastel-mint text-on-pastel'
                    }`}
                  >
                    {gateDisplay}
                  </span>
                  <span className="relative z-10 w-7 h-7 rounded-full border-2 border-pastel-butter bg-light-surface-container-lowest dark:bg-dark-surface flex items-center justify-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-pastel-butter" />
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-pastel-lilac w-10 shrink-0">
                  q[1]
                </span>
                <div className="relative flex-1 h-9 flex items-center gap-gutter-md">
                  <div className="absolute inset-x-0 top-1/2 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
                  <span className="relative z-10 w-9 h-9" aria-hidden="true" />
                  <span className="relative z-10 w-7 h-7 rounded-full border-2 border-pastel-lilac bg-light-surface-container-lowest dark:bg-dark-surface text-light-on-surface dark:text-pastel-lilac font-mono text-mono-md flex items-center justify-center">
                    +
                  </span>
                </div>
              </div>

              {/* Interactive Gate Bar */}
              <div className="pt-1 space-y-1.5">
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {visualStage === 'coin'
                    ? 'A qubit spins between 0 and 1 until you catch it flat.'
                    : 'Tap a gate to rotate the qubit:'}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleHeroGate('H')}
                    className="px-2.5 py-1 rounded-md bg-pastel-mint text-on-pastel font-mono text-mono-sm hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                  >
                    H
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHeroGate('X')}
                    className="px-2.5 py-1 rounded-md bg-pastel-coral text-on-pastel font-mono text-mono-sm hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                  >
                    X
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHeroGate('Z')}
                    className="px-2.5 py-1 rounded-md bg-pastel-lilac text-on-pastel font-mono text-mono-sm hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                  >
                    Z
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHeroGate('M')}
                    className="px-2.5 py-1 rounded-md bg-pastel-butter text-on-pastel font-mono text-mono-sm hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                  >
                    Measure
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHeroGate('R')}
                    className="px-2.5 py-1 rounded-md text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm hover:border-pastel-sky cursor-pointer transition-colors"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Live Probability Footer */}
          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2 tabular-nums">
            <span className="font-mono text-mono-md text-light-on-surface dark:text-pastel-mint">
              |00⟩ {probReadout.p00}
            </span>
            <span className="font-mono text-mono-md text-light-on-surface dark:text-pastel-lilac">
              |11⟩ {probReadout.p11}
            </span>
            <span className="font-mono text-mono-sm text-light-tertiary dark:text-pastel-butter font-semibold">
              1,000 shots live
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
