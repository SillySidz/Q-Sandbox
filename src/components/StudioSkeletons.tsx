import React from 'react';
import { ArrowUpRight, Lock, Sparkles } from 'lucide-react';
import { STUDIO_PRESETS_META, StudioPresetId } from '../lib/quantumEngine';

export const InspectorPanelSkeleton: React.FC<{ variant?: 'bars' | 'sphere' | 'coin' }> = ({
  variant = 'bars',
}) => {
  if (variant === 'sphere') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading Bloch sphere"
        className="flex flex-col sm:flex-row items-center gap-6 py-4 animate-pulse"
      >
        <div className="w-44 h-44 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shrink-0" />
        <div className="flex-1 w-full space-y-3">
          <div className="h-4 w-28 rounded bg-light-surface-container dark:bg-dark-surface-container" />
          <div className="h-5 w-44 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
          <div className="h-3.5 w-full rounded bg-light-surface-container dark:bg-dark-surface-container" />
          <div className="h-3.5 w-4/5 rounded bg-light-surface-container dark:bg-dark-surface-container" />
        </div>
      </div>
    );
  }

  if (variant === 'coin') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading coin flip lab"
        className="flex items-center gap-5 py-4 animate-pulse"
      >
        <div className="w-24 h-24 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-36 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
          <div className="h-3.5 w-full rounded bg-light-surface-container dark:bg-dark-surface-container" />
          <div className="h-9 w-28 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      aria-label="Sampling quantum probabilities"
      className="space-y-3 py-2 animate-pulse"
    >
      <div className="flex items-center justify-between">
        <div className="h-4 w-40 rounded bg-light-surface-container dark:bg-dark-surface-container" />
        <div className="h-8 w-32 rounded-lg bg-light-surface-container-high dark:bg-dark-surface-container-high" />
      </div>
      {[82, 34, 24, 76].map((w, i) => (
        <div key={i} className="grid grid-cols-[54px_1fr_64px] items-center gap-3">
          <div className="h-4 w-10 rounded bg-light-surface-container dark:bg-dark-surface-container" />
          <div className="h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high"
              style={{ width: `${w}%` }}
            />
          </div>
          <div className="h-4 w-10 ml-auto rounded bg-light-surface-container dark:bg-dark-surface-container" />
        </div>
      ))}
    </div>
  );
};

interface QuickStartGalleryProps {
  onSelectPreset: (presetId: StudioPresetId) => void;
  onStartBlankGate: () => void;
  isGuestDemo?: boolean;
  unlockedPresetId?: StudioPresetId;
  onRequireAuth?: () => void;
}

export const QuickStartGallery: React.FC<QuickStartGalleryProps> = ({
  onSelectPreset,
  onStartBlankGate,
  isGuestDemo = false,
  unlockedPresetId = 'bell',
  onRequireAuth,
}) => {
  return (
    <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/70 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-light-tertiary dark:text-pastel-butter shrink-0" />
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            {isGuestDemo ? 'Free Demo Circuit' : 'Quick-Start Templates'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onStartBlankGate}
          className="font-label text-label-md text-light-secondary dark:text-pastel-mint hover:underline cursor-pointer whitespace-nowrap"
        >
          Or drop H on q[0] →
        </button>
      </div>

      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {isGuestDemo
          ? 'Load the free Bell State demo circuit in one click, or sign in to unlock all 5 templates.'
          : 'Load a working quantum circuit in one click, or pick a gate from the sidebar to build from scratch.'}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
        {STUDIO_PRESETS_META.map((preset) => {
          const isLocked = isGuestDemo && preset.id !== unlockedPresetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                if (isLocked) {
                  onRequireAuth?.();
                } else {
                  onSelectPreset(preset.id);
                }
              }}
              className={`text-left p-3 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container transition-colors cursor-pointer group flex flex-col justify-between gap-1.5 ${
                isLocked
                  ? 'opacity-75 hover:border-pastel-butter'
                  : 'hover:border-light-secondary dark:hover:border-pastel-mint'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                  {preset.shortLabel}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-secondary dark:text-pastel-sky shrink-0">
                  {isLocked ? (
                    <>
                      <Lock className="w-3 h-3 text-light-tertiary dark:text-pastel-butter" />
                      <span className="text-light-tertiary dark:text-pastel-butter">Sign in</span>
                    </>
                  ) : (
                    <>
                      <span>{isGuestDemo ? 'Free' : `${preset.qubits}Q`}</span>
                      <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                    </>
                  )}
                </span>
              </div>
              <p className="font-body text-[12px] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {preset.summary}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
