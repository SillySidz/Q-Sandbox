import React from 'react';
import { BarChart3, CircleDot, Coins, History } from 'lucide-react';

export type InspectorTabId =
  | 'probabilities'
  | 'bloch'
  | 'coin'
  | 'statevector'
  | 'history';

interface InspectorTabsProps {
  activeTab: InspectorTabId;
  historyCount?: number;
  onSelectTab: (tab: InspectorTabId) => void;
}

const TABS: {
  id: InspectorTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'probabilities', label: 'Probabilities', icon: BarChart3 },
  { id: 'bloch', label: 'Bloch Sphere', icon: CircleDot },
  { id: 'coin', label: 'Coin Lab', icon: Coins },
  { id: 'statevector', label: 'State Vector', icon: BarChart3 },
  { id: 'history', label: 'Recent Runs', icon: History },
];

export const InspectorTabs: React.FC<InspectorTabsProps> = ({
  activeTab,
  historyCount = 0,
  onSelectTab,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Result views"
      className="flex items-center gap-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant pb-2 overflow-x-auto"
    >
      {TABS.map((tab) => {
        const selected = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelectTab(tab.id)}
            className={`pb-2 -mb-2.5 border-b-2 font-label text-label-md sm:text-label-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
              selected
                ? 'border-light-primary dark:border-pastel-mint text-light-on-surface dark:text-dark-on-surface'
                : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span>{tab.label}</span>
            {tab.id === 'history' && historyCount > 0 && (
              <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky tabular-nums">
                {historyCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
