import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Compass,
  Cpu,
  Home,
  Menu,
  School,
  User,
  Video,
  X,
} from 'lucide-react';
import { PageId, ROUTES, SITE_ORIGIN } from '../lib/routes';

interface NavbarProps {
  activePageId: PageId;
  onNavigate: (path: string) => void;
}

const ROUTE_ICONS: Record<PageId, React.ComponentType<{ className?: string }>> = {
  home: Home,
  basics: Compass,
  simulator: Cpu,
  bootcamp: Award,
  lessons: Video,
  schools: School,
  guides: BookOpen,
  careers: Briefcase,
  about: User,
};

export const Navbar: React.FC<NavbarProps> = ({ activePageId, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    e.preventDefault();
    onNavigate(path);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#CFE3E2] bg-[#F1FAEE]/95 backdrop-blur-md">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Q-Sandbox Logo */}
        <a
          href={`${SITE_ORIGIN}/`}
          onClick={(e) => handleLinkClick(e, '/')}
          className="flex items-center gap-2 text-left cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#457B9D] rounded-lg"
          aria-label="Q-Sandbox Home"
        >
          <img
            src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
            alt="Q-Sandbox Logo"
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </a>

        {/* Zone 2: Single-line icon + label navigation tabs */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 overflow-x-auto py-1"
        >
          {ROUTES.map((route) => {
            const isActive = activePageId === route.id;
            const Icon = ROUTE_ICONS[route.id];
            const fullHref =
              route.canonicalPath === '/'
                ? `${SITE_ORIGIN}/`
                : `${SITE_ORIGIN}${route.canonicalPath}`;

            return (
              <a
                key={route.id}
                href={fullHref}
                onClick={(e) => handleLinkClick(e, route.canonicalPath)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#457B9D] ${
                  isActive
                    ? 'bg-[#A8DADC]/45 text-[#1D3557] font-semibold border border-[#457B9D]/35 shadow-2xs'
                    : 'text-[#3B5875] hover:text-[#1D3557] hover:bg-white/80 border border-transparent font-medium'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-[#1D3557]' : 'text-[#457B9D]'
                  }`}
                />
                <span>{route.navLabel}</span>
              </a>
            );
          })}
        </nav>

        {/* Mobile Menu Toggle */}
        <div className="flex lg:hidden items-center shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CFE3E2] bg-white text-xs font-semibold text-[#1D3557] hover:border-[#457B9D] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#CFE3E2] bg-[#F1FAEE] px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 shadow-md">
          {ROUTES.map((route) => {
            const isActive = activePageId === route.id;
            const Icon = ROUTE_ICONS[route.id];
            const fullHref =
              route.canonicalPath === '/'
                ? `${SITE_ORIGIN}/`
                : `${SITE_ORIGIN}${route.canonicalPath}`;

            return (
              <a
                key={route.id}
                href={fullHref}
                onClick={(e) => handleLinkClick(e, route.canonicalPath)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#A8DADC]/45 text-[#1D3557] border border-[#457B9D]/40 font-semibold'
                    : 'text-[#3B5875] hover:bg-white font-medium'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#1D3557]' : 'text-[#457B9D]'
                  }`}
                />
                <span>{route.navLabel}</span>
              </a>
            );
          })}
        </div>
      )}
    </header>
  );
};
