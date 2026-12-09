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
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
          {shotResults ? (
            <div className="flex items-center gap-1.5 font-mono tabular-nums text-[#123A57] dark:text-[#EBF5F7]">
              {samplingDone && (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8] animate-success-pop shrink-0" />
              )}
              <span>
                {animatedShotDisplay.toLocaleString()}{' '}
                <GlossaryTooltip
                  term="Shots"
                  label="shots"
                  isFirstUseUnseen={!seenGlossaryTerms.includes('Shots')}
                  onMarkSeen={onMarkGlossarySeen}
                />{' '}
                · Last: <strong>{shotResults.lastCollapsedLabel}</strong>
              </span>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <span>Outcome probabilities</span>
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
          className="qsb-btn-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <Zap className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
          <span>Run 1,000 Shots</span>
        </button>
      </div>

      {samplingDone && shotResults && (
        <div className="animate-panel-enter rounded-xl bg-[#A8DADC]/25 dark:bg-[#193A52]/70 border border-[#457B9D]/35 dark:border-[#7FD1D8]/45 px-3 py-1.5 flex items-center justify-between text-[11px] font-medium text-[#123A57] dark:text-[#EBF5F7]">
          <span>Sampling complete (1,000 simulated readouts)</span>
          <span className="font-mono font-bold">Bars = odds · Pin = shots</span>
        </div>
      )}

      <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
        {probabilities.map((item, idx) => {
          const pct = Math.round(item.probability * 1000) / 10;
          const shotCount = shotResults?.counts[item.label] ?? null;
          const shotPct =
            shotCount !== null ? Math.round((shotCount / 1000) * 1000) / 10 : null;

          return (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#123A57] dark:text-[#EBF5F7]">{item.label}</span>
                  {showMath && (
                    <span className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] animate-panel-enter">
                      ψ={item.amplitudeText}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[#123A57] dark:text-[#EBF5F7] font-bold">{pct.toFixed(1)}%</span>
                  {shotCount !== null && shotPct !== null && (
                    <span className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">({shotCount})</span>
                  )}
                </div>
              </div>

              <div className="h-3 bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] rounded-full overflow-hidden relative">
                {/* Staggered Coastal Aqua Theory Bar */}
                <div
                  className="h-full bg-gradient-to-r from-[#A8DADC] to-[#457B9D] dark:from-[#5CBAC4] dark:to-[#2F6F95] rounded-full transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                  style={{
                    width: `${Math.min(100, pct)}%`,
                    transitionDelay: `${idx * 35}ms`,
                  }}
                />
                {/* Darker Navy / Gold Sampled Marker Pin */}
                {shotPct !== null && (
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-[#123A57] dark:bg-[#FFE7A8] rounded-full transition-all duration-300"
                    style={{ left: `calc(${Math.min(98, shotPct)}% - 1px)` }}
                    title={`1,000-shot sampled rate: ${shotPct}%`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
