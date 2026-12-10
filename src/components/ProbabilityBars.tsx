import React, { useEffect, useState } from 'react';
import { CheckCircle2, Zap } from 'lucide-react';
import { BasisProbability } from '../lib/quantumEngine';
import { GlossaryConceptKey, GlossaryTooltip } from './GlossaryTooltip';

interface ProbabilityBarsProps {
  probabilities: BasisProbability[];
  shotResults: {
    counts: Record<string, number>;
    lastCollapsedLabel: string;
    totalShots: number;
  } | null;
  showMath?: boolean;
  seenGlossaryTerms?: string[];
  onMarkGlossarySeen?: (term: GlossaryConceptKey) => void;
  onRunShots: () => void;
}

const BAR_PALETTE = [
  'bg-pastel-mint',
  'bg-pastel-sky',
  'bg-pastel-butter',
  'bg-pastel-lilac',
  'bg-pastel-peach',
  'bg-pastel-coral',
];

export const ProbabilityBars: React.FC<ProbabilityBarsProps> = ({
  probabilities,
  shotResults,
  showMath = false,
  seenGlossaryTerms = [],
  onMarkGlossarySeen,
  onRunShots,
}) => {
  const [animatedShotDisplay, setAnimatedShotDisplay] = useState<number>(0);
  const [samplingDone, setSamplingDone] = useState(false);

  useEffect(() => {
    if (!shotResults) {
      setAnimatedShotDisplay(0);
      setSamplingDone(false);
      return;
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setAnimatedShotDisplay(shotResults.totalShots);
      setSamplingDone(true);
      return;
    }

    setSamplingDone(false);
    const start = performance.now();
    const duration = 520;
    let raf = 0;

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setAnimatedShotDisplay(Math.round(eased * shotResults.totalShots));
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setSamplingDone(true);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [shotResults]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {shotResults ? (
            <div className="flex items-center gap-1.5 font-mono tabular-nums text-light-on-surface dark:text-pastel-mint">
              {samplingDone && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              <span>
                {animatedShotDisplay.toLocaleString()}{' '}
                <GlossaryTooltip
                  term="Shots"
                  label="shots"
                  isFirstUseUnseen={!seenGlossaryTerms.includes('Shots')}
                  onMarkSeen={onMarkGlossarySeen}
                />{' '}
                · Last:{' '}
                <span className="px-2 py-0.5 rounded-full bg-pastel-butter text-on-pastel font-mono text-mono-sm">
                  {shotResults.lastCollapsedLabel}
                </span>
              </span>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <span>Exact odds of each outcome if measured right now.</span>
              <GlossaryTooltip
                term="Shots"
                label="Shots?"
                isFirstUseUnseen={!seenGlossaryTerms.includes('Shots')}
                onMarkSeen={onMarkGlossarySeen}
              />
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onRunShots}
          className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform cursor-pointer whitespace-nowrap shrink-0"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Run 1,000 Shots</span>
        </button>
      </div>

      {samplingDone && shotResults && (
        <div className="animate-panel-enter rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 flex items-center justify-between font-mono text-mono-sm text-light-on-surface dark:text-pastel-mint">
          <span>Sampling complete (1,000 simulated readouts)</span>
          <span>Bars = odds · Pin = shots</span>
        </div>
      )}

      <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
        {probabilities.map((item, idx) => {
          const pct = Math.round(item.probability * 1000) / 10;
          const shotCount = shotResults?.counts[item.label] ?? null;
          const shotPct =
            shotCount !== null ? Math.round((shotCount / 1000) * 1000) / 10 : null;
          const barColor = BAR_PALETTE[idx % BAR_PALETTE.length];

          return (
            <div key={item.label} className="grid grid-cols-[54px_1fr_76px] items-center gap-3">
              <div className="flex flex-col">
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {item.label}
                </span>
                {showMath && (
                  <span className="font-mono text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {item.amplitudeText}
                  </span>
                )}
              </div>

              <div className="h-2.5 bg-light-surface-container dark:bg-dark-surface-container rounded-full overflow-hidden relative">
                <div
                  className={`h-full ${barColor} rounded-full transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]`}
                  style={{
                    width: `${Math.min(100, pct)}%`,
                    transitionDelay: `${idx * 35}ms`,
                  }}
                />
                {shotPct !== null && (
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-light-on-surface dark:bg-pastel-butter rounded-full transition-all duration-300"
                    style={{ left: `calc(${Math.min(98, shotPct)}% - 1px)` }}
                    title={`1,000-shot sampled rate: ${shotPct}%`}
                  />
                )}
              </div>

              <div className="text-right font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                <span>{pct.toFixed(0)}%</span>
                {shotCount !== null && <span className="ml-1 opacity-75">({shotCount})</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
