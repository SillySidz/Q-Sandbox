import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppView = 'simulator' | 'videos' | 'bootcamp' | 'schools' | 'post-ai';

interface NavbarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onJumpToWorkbench: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'simulator', label: 'Simulator (Home)' },
  { id: 'videos', label: 'Video Masterclass' },
  { id: 'bootcamp', label: '5-Lab Bootcamp' },
  { id: 'schools', label: 'For Schools & CBSE' },
  { id: 'post-ai', label: 'Post-AI Guide' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onSelectView,
  onJumpToWorkbench,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onSelectView(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#CFE3E2] bg-[#F1FAEE]/95 backdrop-blur-md">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Q-Sandbox Logo from previous version */}
        <button
          type="button"
          onClick={() => handleNav('simulator')}
          className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#457B9D] rounded-lg"
          aria-label="Q-Sandbox Home"
        >
          <img
            src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
            alt="Q-Sandbox Logo"
            className="h-10 sm:h-11 w-auto object-contain"
          />
        </button>

        {/* Zone 2: Single-line view switchers */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-xs font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:text-[#1D3557] ${
                  isActive
                    ? 'text-[#1D3557] font-semibold'
                    : 'text-[#3B5875] hover:text-[#1D3557]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#457B9D] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJumpToWorkbench();
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#1D3557] hover:bg-[#457B9D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#457B9D]"
          >
            Open Circuit Drawer
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded-lg border border-[#CFE3E2] bg-white text-[#1D3557] hover:border-[#457B9D] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#CFE3E2] bg-[#F1FAEE] px-4 py-3 space-y-1.5 shadow-md">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#A8DADC]/45 text-[#1D3557] border border-[#457B9D]/40 font-semibold'
                    : 'text-[#3B5875] hover:bg-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJumpToWorkbench();
            }}
            className="w-full mt-2 px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#1D3557] text-white hover:bg-[#457B9D] transition-colors cursor-pointer"
          >
            Open Circuit Drawer
          </button>
        </div>
      )}
    </header>
  );
};
