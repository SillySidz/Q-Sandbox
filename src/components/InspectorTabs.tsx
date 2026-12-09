import React from 'react';
import { BarChart3, CircleDot, Coins } from 'lucide-react';

export type InspectorTabId = 'bloch' | 'probabilities' | 'coin';

interface InspectorTabsProps {
  activeTab: InspectorTabId;
  onSelectTab: (tab: InspectorTabId) => void;
}

const TABS: {
  id: InspectorTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'bloch', label: 'Bloch Sphere', icon: CircleDot },
  { id: 'probabilities', label: 'Probabilities', icon: BarChart3 },
  { id: 'coin', label: 'Coin Flip Lab', icon: Coins },
];

export const InspectorTabs: React.FC<InspectorTabsProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const activeIdx = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab)
  );

  return (
    <div
      role="tablist"
      aria-label="Simulation inspector panels"
      className="relative grid grid-cols-3 p-1 rounded-xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] shrink-0"
    >
      {/* Sliding Active Pill Indicator */}
      <div
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/3)] rounded-lg bg-white dark:bg-[#193A52] border border-[#CFE3E2] dark:border-[#7FD1D8]/50 shadow-2xs transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] pointer-events-none"
        style={{ transform: `translateX(${activeIdx * 100}%)` }}
      />

      {TABS.map((tab) => {
        const Icon = tab.icon;
        const selected = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelectTab(tab.id)}
            className={`relative z-10 min-h-[44px] py-2 px-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] ${
              selected
                ? 'text-[#123A57] dark:text-[#EBF5F7]'
                : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
