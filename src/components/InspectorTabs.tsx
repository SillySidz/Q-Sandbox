import React from 'react';
import { BarChart3, CircleDot, Coins } from 'lucide-react';

export type InspectorTabId = 'probabilities' | 'bloch' | 'coin' | 'statevector';

interface InspectorTabsProps {
  activeTab: InspectorTabId;
  onSelectTab: (tab: InspectorTabId) => void;
}

const TABS: {
  id: InspectorTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'probabilities', label: 'Probabilities', icon: BarChart3 },
  { id: 'bloch', label: 'Bloch Sphere', icon: CircleDot },
  { id: 'coin', label: '1,000 Shots / Coin', icon: Coins },
  { id: 'statevector', label: 'State Vector', icon: BarChart3 },
];

export const InspectorTabs: React.FC<InspectorTabsProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Result views"
      className="flex flex-wrap items-center gap-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant pb-2"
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
            className={`pb-2 -mb-2.5 border-b-2 font-label text-label-lg transition-colors whitespace-nowrap cursor-pointer ${
              selected
                ? 'border-light-primary dark:border-pastel-mint text-light-on-surface dark:text-dark-on-surface'
                : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
