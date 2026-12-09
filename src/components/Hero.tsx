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
  const [visualStage, setVisualStage] = useState<'coin' | 'bloch'>('coin');
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setVisualStage((p) => (p === 'coin' ? 'bloch' : 'coin'));
    }, 2800);
    return () => clearInterval(timer);
  }, []);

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

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden border-b border-[#CFE3E2]/70 dark:border-[#233D54]"
    >
      {/* Soft Orbital Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-28 -right-24 w-[480px] h-[480px] rounded-full border border-[#A8DADC]/55 dark:border-[#2A4964]/70 opacity-75 transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${parallaxOffset.x}px, ${parallaxOffset.y}px, 0)`,
          }}
        />
        <div
          className="absolute -bottom-36 -left-24 w-[380px] h-[380px] rounded-full border border-[#C7A66A]/35 dark:border-[#DFBF84]/25 opacity-80 transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${-parallaxOffset.x * 0.7}px, ${parallaxOffset.y * 0.7}px, 0)`,
          }}
        />
      </div>

      <div className="relative max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Beginner-First Messaging + 2 Clear CTAs */}
        <div className="lg:col-span-7 space-y-6">
          <button
            type="button"
            onClick={onOpenLevelSelector}
            className="qsb-btn-press min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/90 dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#152D42] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] dark:hover:border-[#DFBF84] text-xs text-[#123A57] dark:text-[#EBF5F7] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
            <span className="font-medium">
              {experienceLevel
                ? LEVEL_NAMES[experienceLevel]
                : 'Level 0 · Zero prior knowledge needed'}
            </span>
          </button>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#123A57] dark:text-[#EBF5F7] leading-[1.09] [text-wrap:balance]">
            Never heard of quantum computing? Start here.
          </h1>

          <p className="text-base sm:text-lg text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed max-w-xl">
            No physics, maths or coding required — begin with visuals, then build real circuits.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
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
              className="qsb-btn-press min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-sm font-bold cursor-pointer whitespace-nowrap shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
            >
              <Compass className="w-4 h-4 text-[#A8DADC]" />
              <span>{isReturningUser ? `Continue · Level ${returningLevelNumber}` : 'Start Level 0'}</span>
              <ArrowRight className="w-4 h-4 text-[#C7A66A] dark:text-[#FFE7A8]" />
            </a>

            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                onOpenStudio();
              }}
              className="qsb-btn-press min-h-[44px] inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/90 dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#152D42] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7] text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
            >
              <Cpu className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
              <span>I already know the basics</span>
            </a>
          </div>
        </div>

        {/* Right Visual Card: Qubit Coin Morphing into Bloch Sphere + Circuit Preview */}
        <div className="lg:col-span-5 animate-page-enter">
          <div className="qsb-glass rounded-[26px] p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                {visualStage === 'coin'
                  ? 'Step 1 · Spinning Qubit Coin'
                  : 'Step 2 · Live Bloch Sphere'}
              </div>
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setVisualStage('coin')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                    visualStage === 'coin'
                      ? 'bg-white dark:bg-[#152D42] text-[#123A57] dark:text-[#EBF5F7] font-bold shadow-2xs border border-[#CFE3E2] dark:border-[#2A4964]'
                      : 'text-[#457B9D] dark:text-[#9CC3D5]'
                  }`}
                >
                  Coin
                </button>
                <button
                  type="button"
                  onClick={() => setVisualStage('bloch')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                    visualStage === 'bloch'
                      ? 'bg-white dark:bg-[#152D42] text-[#123A57] dark:text-[#EBF5F7] font-bold shadow-2xs border border-[#CFE3E2] dark:border-[#2A4964]'
                      : 'text-[#457B9D] dark:text-[#9CC3D5]'
                  }`}
                >
                  Sphere
                </button>
              </div>
            </div>

            {/* Interactive SVG Coin -> Bloch Sphere + Mini Circuit */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Animated Morph Sphere / Coin */}
              <div className="sm:col-span-5 flex flex-col items-center justify-center">
                <svg
                  viewBox="0 0 130 130"
                  className="w-32 h-32"
                  aria-label="Animated qubit coin turning into Bloch sphere"
                >
                  <circle
                    cx="65"
                    cy="65"
                    r="48"
                    className="fill-[#F6FBF8] dark:fill-[#0B1826]"
                    stroke={visualStage === 'coin' ? '#C7A66A' : '#457B9D'}
                    strokeWidth="1.6"
                  />

                  <g className="animate-orbit-slow">
                    <ellipse
                      cx="65"
                      cy="65"
                      rx={visualStage === 'coin' ? '18' : '48'}
                      ry={visualStage === 'coin' ? '48' : '15'}
                      fill={visualStage === 'coin' ? '#A8DADC' : 'none'}
                      fillOpacity={visualStage === 'coin' ? '0.35' : '0'}
                      className="stroke-[#457B9D] dark:stroke-[#7FD1D8]"
                      strokeWidth="1.6"
                      style={{ transition: 'all 500ms cubic-bezier(0.2, 0.8, 0.2, 1)' }}
                    />
                  </g>

                  <g className="animate-orbit-reverse">
                    <ellipse
                      cx="65"
                      cy="65"
                      rx="18"
                      ry="48"
                      fill="none"
                      stroke="#C7A66A"
                      strokeOpacity="0.65"
                      strokeWidth="1.2"
                      strokeDasharray={visualStage === 'coin' ? '0' : '3 3'}
                    />
                  </g>

                  {visualStage === 'coin' ? (
                    <g>
                      <circle
                        cx="65"
                        cy="65"
                        r="26"
                        className="fill-white dark:fill-[#13283B] stroke-[#123A57] dark:stroke-[#7FD1D8]"
                        strokeWidth="2"
                      />
                      <text
                        x="65"
                        y="70"
                        textAnchor="middle"
                        className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-sm font-bold"
                      >
                        0 / 1
                      </text>
                    </g>
                  ) : (
                    <g>
                      <line
                        x1="65"
                        y1="65"
                        x2="103"
                        y2="47"
                        className="stroke-[#123A57] dark:stroke-[#EBF5F7]"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="103"
                        cy="47"
                        r="5"
                        fill="#C7A66A"
                        className="stroke-[#123A57] dark:stroke-[#EBF5F7]"
                        strokeWidth="1.6"
                      />
                    </g>
                  )}
                </svg>
              </div>

              {/* Compact 2-Wire Bell Circuit Strip */}
              <div className="sm:col-span-7 space-y-3.5">
                <div className="relative flex items-center gap-3">
                  <span className="font-mono text-xs text-[#457B9D] dark:text-[#9CC3D5] w-9 shrink-0">q[0]</span>
                  <div className="relative flex-1 h-9 flex items-center gap-3">
                    <div className="absolute inset-x-0 top-1/2 h-px bg-[#CFE3E2] dark:bg-[#2A4964]" />
                    <span
                      className={`relative z-10 w-8 h-8 rounded-xl border font-mono text-xs font-bold flex items-center justify-center transition-all duration-300 ${
                        visualStage === 'coin'
                          ? 'bg-[#A8DADC]/55 dark:bg-[#193A52] border-[#457B9D] dark:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7] scale-105'
                          : 'bg-white dark:bg-[#0F2030] border-[#CFE3E2] dark:border-[#233D54] text-[#123A57] dark:text-[#EBF5F7]'
                      }`}
                    >
                      H
                    </span>
                    <span
                      className={`relative z-10 w-7 h-7 rounded-full border-2 flex items-center justify-center bg-white dark:bg-[#0F2030] transition-all duration-300 ${
                        visualStage === 'bloch'
                          ? 'border-[#C7A66A] dark:border-[#DFBF84] scale-105'
                          : 'border-[#123A57] dark:border-[#7FD1D8]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#123A57] dark:bg-[#EBF5F7]" />
                    </span>
                  </div>
                </div>

                <div className="relative flex items-center gap-3">
                  <span className="font-mono text-xs text-[#457B9D] dark:text-[#9CC3D5] w-9 shrink-0">q[1]</span>
                  <div className="relative flex-1 h-9 flex items-center gap-3">
                    <div className="absolute inset-x-0 top-1/2 h-px bg-[#CFE3E2] dark:bg-[#2A4964]" />
                    <span className="relative z-10 w-8 h-8" aria-hidden="true" />
                    <span
                      className={`relative z-10 w-7 h-7 rounded-full border-2 bg-white dark:bg-[#0F2030] font-mono text-xs font-bold flex items-center justify-center transition-all duration-300 ${
                        visualStage === 'bloch'
                          ? 'border-[#C7A66A] dark:border-[#DFBF84] text-[#123A57] dark:text-[#FFE7A8] scale-105'
                          : 'border-[#457B9D] dark:border-[#7FD1D8] text-[#457B9D] dark:text-[#7FD1D8]'
                      }`}
                    >
                      +
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-snug pt-1">
                  {visualStage === 'coin'
                    ? 'A qubit spins between 0 and 1 until you catch it flat.'
                    : 'Every circuit block gently turns the sphere toward your answer.'}
                </p>
              </div>
            </div>

            <div className="pt-3.5 border-t border-[#CFE3E2]/70 dark:border-[#233D54] flex items-center justify-between text-xs font-mono tabular-nums text-[#457B9D] dark:text-[#9CC3D5]">
              <span>|00⟩ 50.0%</span>
              <span>|11⟩ 50.0%</span>
              <span className="text-[#123A57] dark:text-[#EBF5F7] font-semibold">1,000 shots live</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
