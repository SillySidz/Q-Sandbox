import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  ChevronDown,
  Code2,
  Compass,
  Cpu,
  HelpCircle,
  Map,
  Menu,
  Moon,
  ShieldCheck,
  User,
  Video,
  Wrench,
  X,
} from 'lucide-react';
import {
  AvatarStyle,
  ExperienceLevel,
  ThemeMode,
  getInitialsFromName,
} from '../lib/deviceCredential';
import { getCurrentAuthRole } from '../lib/storage';
import { PageId } from '../lib/routes';

interface HeaderProps {
  activePageId: PageId;
  completedLabsCount?: number;
  completedChaptersCount?: number;
  totalLabsCount?: number;
  experienceLevel?: ExperienceLevel | null;
  holderName?: string;
  avatarStyle?: AvatarStyle;
  themeMode?: ThemeMode;
  onToggleTheme?: () => void;
  savedIndicatorVisible?: boolean;
  savedNoticeText?: string;
  onNavigate: (path: string) => void;
  onOpenLevelSelector: () => void;
}

interface DropdownItem {
  id: PageId | 'quiz';
  label: string;
  desc: string;
  path?: string;
  action?: 'quiz';
  icon: React.ComponentType<{ className?: string }>;
  badgeBg: string;
}

interface DropdownGroup {
  key: 'start' | 'explore' | 'foryou';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconDarkColor: string;
  items: DropdownItem[];
}

const NAV_GROUPS: DropdownGroup[] = [
  {
    key: 'start',
    label: 'Start',
    icon: Compass,
    iconDarkColor: 'text-light-secondary dark:text-pastel-mint',
    items: [
      {
        id: 'basics',
        label: 'Level 0: First Contact',
        desc: 'What even is quantum computing? Zero math or code.',
        path: '/basics',
        icon: Compass,
        badgeBg: 'bg-pastel-mint text-on-pastel',
      },
      {
        id: 'quiz',
        label: '30s Placement Quiz',
        desc: 'Pick your comfort level in 3 quick choices.',
        action: 'quiz',
        icon: HelpCircle,
        badgeBg: 'bg-pastel-butter text-on-pastel',
      },
      {
        id: 'learn',
        label: 'Guided Learning Path',
        desc: 'Follow the connected Level 0 to Level 8 map.',
        path: '/learn',
        icon: Map,
        badgeBg: 'bg-pastel-sky text-on-pastel',
      },
    ],
  },
  {
    key: 'explore',
    label: 'Explore',
    icon: Cpu,
    iconDarkColor: 'text-light-secondary dark:text-pastel-sky',
    items: [
      {
        id: 'studio',
        label: 'Circuit Studio',
        desc: 'Interactive 2–4 qubit gate drawer & live Bloch sphere.',
        path: '/studio',
        icon: Cpu,
        badgeBg: 'bg-pastel-sky text-on-pastel',
      },
      {
        id: 'labs',
        label: '10-Lab Bootcamp',
        desc: 'Verified missions & printable Device Credentials.',
        path: '/labs',
        icon: Award,
        badgeBg: 'bg-pastel-peach text-on-pastel',
      },
      {
        id: 'learn',
        label: 'Lesson Library',
        desc: 'Search 24 curated video lessons & ruled summaries.',
        path: '/learn',
        icon: Video,
        badgeBg: 'bg-pastel-mint text-on-pastel',
      },
      {
        id: 'tools',
        label: 'Free Quantum Tools',
        desc: 'Password Quantum Checker & OpenQASM Visualizer.',
        path: '/tools',
        icon: Wrench,
        badgeBg: 'bg-pastel-lilac text-on-pastel',
      },
      {
        id: 'quantum-password-checker',
        label: 'Password Quantum Checker',
        desc: 'Estimate Grover & Shor impact on your password locally.',
        path: '/tools/quantum-password-checker',
        icon: ShieldCheck,
        badgeBg: 'bg-pastel-coral text-on-pastel',
      },
      {
        id: 'openqasm-visualizer',
        label: 'OpenQASM Visualizer',
        desc: 'Convert OpenQASM 2.0 code into live gates & Bloch spheres.',
        path: '/tools/openqasm-visualizer',
        icon: Code2,
        badgeBg: 'bg-pastel-butter text-on-pastel',
      },
    ],
  },
  {
    key: 'foryou',
    label: 'For You',
    icon: Building2,
    iconDarkColor: 'text-light-secondary dark:text-pastel-lilac',
    items: [
      {
        id: 'schools',
        label: 'Schools & Institutions',
        desc: 'Zero-install 45-min workshops for Class 9–12 & colleges.',
        path: '/institutions',
        icon: Building2,
        badgeBg: 'bg-pastel-peach text-on-pastel',
      },
      {
        id: 'careers',
        label: 'Quantum Careers',
        desc: '5 career tracks & dispatches by B P K Siddharth.',
        path: '/careers',
        icon: Briefcase,
        badgeBg: 'bg-pastel-butter text-on-pastel',
      },
      {
        id: 'about',
        label: 'About Founder',
        desc: 'B P K Siddharth’s mission & @qsandbox.in.',
        path: '/about',
        icon: User,
        badgeBg: 'bg-pastel-mint text-on-pastel',
      },
    ],
  },
];

const HEADER_AVATAR_BG: Record<AvatarStyle, string> = {
  navy: 'bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel',
  cyan: 'bg-pastel-sky text-on-pastel',
  gold: 'bg-pastel-butter text-on-pastel',
  violet: 'bg-pastel-lilac text-on-pastel',
  emerald: 'bg-pastel-mint text-on-pastel',
};

export const Header: React.FC<HeaderProps> = ({
  activePageId,
  holderName,
  avatarStyle = 'navy',
  themeMode = 'light',
  onToggleTheme,
  savedIndicatorVisible = false,
  savedNoticeText = 'Saved on this device ✓',
  onNavigate,
  onOpenLevelSelector,
}) => {
  const isDark = themeMode === 'dark';
  const [openMenu, setOpenMenu] = useState<'start' | 'explore' | 'foryou' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<'start' | 'explore' | 'foryou' | null>(
    'start'
  );
  const [scrolled, setScrolled] = useState(false);
  const [isTeacherRole, setIsTeacherRole] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setIsTeacherRole(getCurrentAuthRole() === 'teacher');
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (activePageId === 'studio') {
        setScrolled(false);
        return;
      }
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activePageId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLink = (path: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    onNavigate(path);
  };

  const handleItemActivate = (item: DropdownItem) => {
    setOpenMenu(null);
    setMobileOpen(false);
    if (item.action === 'quiz') {
      onOpenLevelSelector();
      return;
    }
    if (item.path) {
      onNavigate(item.path);
    }
  };

  const hasCustomName = Boolean(
    holderName && holderName.trim() && holderName.trim() !== 'Quantum Explorer'
  );
  const initials = getInitialsFromName(holderName);
  const compactHeader = scrolled && activePageId !== 'studio';

  // Match Stitch context primary CTA across screens
  const primaryCta =
    activePageId === 'basics'
      ? { label: 'Enter Level 1', path: '/learn' }
      : activePageId === 'profile' ||
        activePageId === 'tools' ||
        activePageId === 'quantum-password-checker' ||
        activePageId === 'openqasm-visualizer' ||
        activePageId === 'careers'
      ? { label: '10-Lab Bootcamp', path: '/labs' }
      : { label: 'Start Level 0', path: '/basics' };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md transition-all duration-200 ${
        compactHeader ? 'shadow-xs' : ''
      }`}
    >
      <div
        className={`max-w-[1440px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl flex items-center justify-between gap-gutter-md transition-all duration-200 ${
          compactHeader ? 'h-14' : 'h-16'
        }`}
      >
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-sky"
          aria-label="QSandbox Home"
        >
          <img
            src="/qsandbox-favicon.png"
            alt=""
            width={30}
            height={30}
            className="h-7 w-7 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant"
          />
          <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            QSandbox
          </span>
        </a>

        {/* Zone 2: Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-gutter-xs">
          {NAV_GROUPS.map((group) => {
            const isOpen = openMenu === group.key;
            const hasActiveChild = group.items.some((i) => i.id === activePageId);
            const GroupIcon = group.icon;

            return (
              <div key={group.key} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(isOpen ? null : group.key)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' && !isOpen) {
                      e.preventDefault();
                      setOpenMenu(group.key);
                    }
                  }}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-label-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-sky ${
                    hasActiveChild || isOpen
                      ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                      : 'border-transparent hover:border-light-outline-variant dark:hover:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <GroupIcon className={`w-4 h-4 ${group.iconDarkColor}`} />
                  <span className="font-label text-label-lg">{group.label}</span>
                  {group.key === 'foryou' && isTeacherRole && (
                    <span
                      aria-hidden="true"
                      title="Educator tools inside"
                      className="w-1.5 h-1.5 rounded-full bg-pastel-butter"
                    />
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    role="menu"
                    aria-label={`${group.label} navigation`}
                    className="absolute left-0 top-full mt-2 w-80 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-2.5 shadow-xl z-50 space-y-1 animate-panel-enter"
                  >
                    {group.items.map((item) => {
                      const active = item.id === activePageId;
                      const ItemIcon = item.icon;
                      const href = item.path || '#';
                      return (
                        <a
                          key={`${group.key}-${item.label}`}
                          role="menuitem"
                          href={href}
                          onClick={(e) => {
                            e.preventDefault();
                            handleItemActivate(item);
                          }}
                          className={`flex items-start gap-3 rounded-md px-3 py-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-sky ${
                            active
                              ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high'
                              : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-md ${item.badgeBg} flex items-center justify-center shrink-0 mt-0.5`}
                          >
                            <ItemIcon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                                {item.label}
                              </span>
                              {active && (
                                <span className="font-mono text-mono-sm px-1.5 py-0.5 rounded bg-pastel-butter text-on-pastel">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 leading-snug">
                              {item.desc}
                            </p>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <a
            href="/profile"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/profile');
            }}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-label-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-sky ${
              activePageId === 'profile'
                ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                : 'border-transparent hover:border-light-outline-variant dark:hover:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {hasCustomName ? (
              <span
                aria-hidden="true"
                className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] font-bold tracking-tight ${HEADER_AVATAR_BG[avatarStyle]}`}
              >
                {initials}
              </span>
            ) : (
              <User className="w-4 h-4 text-light-secondary dark:text-pastel-peach" />
            )}
            <span className="font-label text-label-lg">Profile</span>
          </a>
        </nav>

        {/* Zone 3: Right Actions */}
        <div className="hidden md:flex items-center gap-gutter-sm shrink-0">
          {savedIndicatorVisible && (
            <span
              role="status"
              aria-live="polite"
              className="animate-success-pop hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-pastel-mint/30 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-pastel-mint"
            >
              {savedNoticeText}
            </span>
          )}

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Dark mode · Switch to light mode' : 'Switch to dark mode'}
              className={`min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-md border cursor-pointer transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-butter ${
                isDark
                  ? 'bg-dark-surface-container border-dark-outline-variant text-pastel-butter hover:border-pastel-butter'
                  : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
              }`}
            >
              <Moon className={`w-4 h-4 ${isDark ? 'fill-pastel-butter/30' : ''}`} />
            </button>
          )}

          <a
            href="/studio"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/studio');
            }}
            className={`min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-sky ${
              activePageId === 'studio'
                ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-primary dark:border-pastel-sky text-light-on-surface dark:text-dark-on-surface'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky'
            }`}
          >
            <span>{activePageId === 'studio' ? 'Studio Active' : 'Open Studio'}</span>
          </a>

          <a
            href={primaryCta.path}
            onClick={(e) => {
              e.preventDefault();
              handleLink(primaryCta.path);
            }}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 active:scale-95 transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-sky"
          >
            <span>{primaryCta.label}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Mobile Menu Trigger + Crescent Toggle */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Dark mode · Switch to light mode' : 'Switch to dark mode'}
              className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md border cursor-pointer ${
                isDark
                  ? 'border-dark-outline-variant bg-dark-surface-container text-pastel-butter'
                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
              }`}
            >
              <Moon className={`w-4 h-4 ${isDark ? 'fill-pastel-butter/30' : ''}`} />
            </button>
          )}
          <a
            href={primaryCta.path}
            onClick={(e) => {
              e.preventDefault();
              handleLink(primaryCta.path);
            }}
            className="min-h-[44px] inline-flex items-center px-3 py-1.5 rounded-md bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md whitespace-nowrap cursor-pointer"
          >
            {primaryCta.label}
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Accordion Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-4 py-4 space-y-2 shadow-lg">
          {NAV_GROUPS.map((group) => {
            const expanded = mobileAccordion === group.key;
            const GroupIcon = group.icon;
            return (
              <div
                key={group.key}
                className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setMobileAccordion(expanded ? null : group.key)}
                  className="w-full px-4 py-3 flex items-center justify-between font-label text-label-lg text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <GroupIcon className={`w-4 h-4 ${group.iconDarkColor}`} />
                    <span>{group.label}</span>
                    {group.key === 'foryou' && isTeacherRole && (
                      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-pastel-butter" />
                    )}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <div className="border-t border-light-outline-variant dark:border-dark-outline-variant px-2 py-2 space-y-1 bg-light-surface dark:bg-dark-surface-container-lowest">
                    {group.items.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <a
                          key={`${group.key}-mob-${item.label}`}
                          href={item.path || '#'}
                          onClick={(e) => {
                            e.preventDefault();
                            handleItemActivate(item);
                          }}
                          className={`flex items-start gap-2.5 rounded-md px-3 py-2 transition-colors ${
                            activePageId === item.id
                              ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high font-semibold'
                              : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded ${item.badgeBg} flex items-center justify-center shrink-0 mt-0.5`}
                          >
                            <ItemIcon className="w-3.5 h-3.5" />
                          </span>
                          <div>
                            <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                              {item.label}
                            </div>
                            <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                              {item.desc}
                            </div>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <div className="pt-2 flex items-center justify-between gap-2">
            <a
              href="/profile"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/profile');
              }}
              className={`flex-1 py-2.5 px-3 rounded-md border font-label text-label-md text-center inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                activePageId === 'profile'
                  ? 'border-light-primary dark:border-pastel-mint bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                  : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              <User className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-peach" />
              <span>Profile &amp; Stats</span>
            </a>
            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/studio');
              }}
              className="flex-1 py-2.5 px-3 rounded-md bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md text-center cursor-pointer"
            >
              Open Studio
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
