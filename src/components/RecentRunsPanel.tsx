import React, { useMemo } from 'react';
import { ArrowRight, GitCompare, History, Trash2, X } from 'lucide-react';
import { StudioRunHistoryEntry } from '../lib/deviceCredential';
import { BasisProbability } from '../lib/quantumEngine';

interface RecentRunsPanelProps {
  history: StudioRunHistoryEntry[];
  currentProbabilities: BasisProbability[];
  comparingId: string | null;
  onToggleCompare: (id: string | null) => void;
  onRestoreRun: (entry: StudioRunHistoryEntry) => void;
  onDeleteRun: (id: string) => void;
  onClearHistory: () => void;
  onRunNow: () => void;
}

function formatRunTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '';
  }
}

export const RecentRunsPanel: React.FC<RecentRunsPanelProps> = ({
  history,
  currentProbabilities,
  comparingId,
  onToggleCompare,
  onRestoreRun,
  onDeleteRun,
  onClearHistory,
  onRunNow,
}) => {
  const comparingEntry = useMemo(
    () => history.find((item) => item.id === comparingId) ?? null,
    [comparingId, history]
  );

  const comparisonRows = useMemo(() => {
    if (!comparingEntry) return [];
    const currentMap = new Map<string, number>();
    currentProbabilities.forEach((p) => {
      currentMap.set(p.label, Math.round(p.probability * 100));
    });
    const prevMap = new Map<string, number>();
    comparingEntry.topOutcomes.forEach((o) => {
      prevMap.set(o.label, o.pct);
    });
    const labels = Array.from(new Set([...currentMap.keys(), ...prevMap.keys()])).sort();
    return labels.slice(0, 8).map((label) => {
      const curr = currentMap.get(label) ?? 0;
      const prev = prevMap.get(label) ?? 0;
      return { label, curr, prev, delta: curr - prev };
    });
  }, [comparingEntry, currentProbabilities]);

  if (history.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40 p-5 text-center space-y-2.5">
        <div className="w-9 h-9 mx-auto rounded-lg bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center text-light-secondary dark:text-pastel-sky">
          <History className="w-4 h-4" />
        </div>
        <div className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
          No saved runs yet
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs mx-auto">
          Run 1,000 shots to record snapshots automatically in this browser so you can revisit or compare outputs.
        </p>
        <button
          type="button"
          onClick={onRunNow}
          className="min-h-[36px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer"
        >
          <span>Run First Simulation</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {history.length} saved {history.length === 1 ? 'run' : 'runs'} in browser
        </span>
        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-pastel-coral cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear all</span>
        </button>
      </div>

      {comparingEntry && (
        <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container p-3 space-y-2 animate-panel-enter">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <GitCompare className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky shrink-0" />
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                Comparing vs. {comparingEntry.label} ({formatRunTime(comparingEntry.timestamp)})
              </span>
            </div>
            <button
              type="button"
              onClick={() => onToggleCompare(null)}
              aria-label="Close comparison"
              className="p-1 rounded-md hover:bg-light-surface-container dark:hover:bg-dark-surface cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant border-b border-light-outline-variant dark:border-dark-outline-variant pb-1">
            <span>State</span>
            <span className="text-right">Saved</span>
            <span className="text-right">Current</span>
            <span className="text-right">Delta</span>
          </div>
          <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
            {comparisonRows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-4 gap-2 font-mono text-mono-sm tabular-nums items-center"
              >
                <span className="text-light-on-surface dark:text-dark-on-surface">{row.label}</span>
                <span className="text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {row.prev}%
                </span>
                <span className="text-right text-light-on-surface dark:text-dark-on-surface">
                  {row.curr}%
                </span>
                <span
                  className={`text-right font-bold ${
                    row.delta > 0
                      ? 'text-light-secondary dark:text-pastel-mint'
                      : row.delta < 0
                      ? 'text-light-error dark:text-pastel-coral'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {row.delta > 0 ? `+${row.delta}%` : `${row.delta}%`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden max-h-[260px] overflow-y-auto">
        {history.map((entry) => {
          const isComparing = comparingId === entry.id;
          return (
            <div
              key={entry.id}
              className={`px-3 py-2.5 flex flex-col gap-1.5 transition-colors ${
                isComparing
                  ? 'bg-pastel-sky/20 dark:bg-pastel-sky/10'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex items-center gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {entry.label}
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0 tabular-nums">
                    · {entry.numQubits}Q · {entry.gateCount}G
                  </span>
                </div>
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0 tabular-nums">
                  {formatRunTime(entry.timestamp)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-pastel-mint tabular-nums truncate max-w-[260px]">
                  {entry.topOutcomes
                    .slice(0, 3)
                    .map((o) => `${o.label} ${o.pct}%`)
                    .join(' · ')}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleCompare(isComparing ? null : entry.id)}
                    className={`font-mono text-[11px] cursor-pointer hover:underline ${
                      isComparing
                        ? 'text-light-primary dark:text-pastel-butter font-bold'
                        : 'text-light-secondary dark:text-pastel-sky'
                    }`}
                  >
                    {isComparing ? 'Hide diff' : 'Compare'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRestoreRun(entry)}
                    className="font-mono text-[11px] font-bold text-light-primary dark:text-pastel-mint cursor-pointer hover:underline"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRun(entry.id)}
                    aria-label={`Remove run ${entry.label}`}
                    className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-pastel-coral cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
