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
}

interface DropdownGroup {
  key: 'start' | 'explore' | 'foryou';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: DropdownItem[];
}

const NAV_GROUPS: DropdownGroup[] = [
  {
    key: 'start',
    label: 'Start',
    icon: Compass,
    items: [
      {
        id: 'basics',
        label: 'Level 0: First Contact',
        desc: 'What even is quantum computing? Start with zero math or code.',
        path: '/basics',
        icon: Compass,
      },
      {
        id: 'quiz',
        label: '30s Placement Quiz',
        desc: 'Pick your comfort level in 3 quick choices.',
        action: 'quiz',
        icon: HelpCircle,
      },
      {
        id: 'learn',
        label: 'Guided Learning Path',
        desc: 'Follow the connected Level 0 to Level 8 map at your pace.',
        path: '/learn',
        icon: Map,
      },
    ],
  },
  {
    key: 'explore',
    label: 'Explore',
    icon: Cpu,
    items: [
      {
        id: 'studio',
        label: 'Circuit Studio',
        desc: 'Interactive 2–4 qubit gate drawer & live Bloch sphere.',
        path: '/studio',
        icon: Cpu,
      },
      {
        id: 'labs',
        label: '10-Lab Bootcamp',
        desc: 'Hands-on verified missions & printable Device Credentials.',
        path: '/labs',
        icon: Award,
      },
      {
        id: 'learn',
        label: 'Lesson Library',
        desc: 'Search 24 curated video lessons & ruled physics summaries.',
        path: '/learn',
        icon: Video,
      },
      {
        id: 'tools',
        label: 'Free Quantum Tools',
        desc: 'Browser calculators and OpenQASM converters with zero install.',
        path: '/tools',
        icon: Wrench,
      },
      {
        id: 'quantum-password-checker',
        label: 'Password Quantum Checker',
        desc: 'Estimate Grover & Shor impact on your password length locally.',
        path: '/tools/quantum-password-checker',
        icon: ShieldCheck,
      },
      {
        id: 'openqasm-visualizer',
        label: 'OpenQASM Visualizer',
        desc: 'Convert OpenQASM 2.0 code into live gates & 3D Bloch spheres.',
        path: '/tools/openqasm-visualizer',
        icon: Code2,
      },
    ],
  },
  {
    key: 'foryou',
    label: 'For You',
    icon: Building2,
    items: [
      {
        id: 'schools',
        label: 'Schools & Institutions',
        desc: 'Zero-install 45-min workshops for CBSE Class 9–12 & colleges.',
        path: '/institutions',
        icon: Building2,
      },
      {
        id: 'careers',
        label: 'Quantum Careers',
        desc: '5 career tracks & dispatches written by B P K Siddharth.',
        path: '/careers',
        icon: Briefcase,
      },
      {
        id: 'about',
        label: 'About Founder',
        desc: 'B P K Siddharth’s mission, LinkedIn & @qsandbox.in.',
        path: '/about',
        icon: User,
      },
    ],
  },
];

const HEADER_AVATAR_BG: Record<AvatarStyle, string> = {
  navy: 'bg-[#123A57] dark:bg-[#2F6F95] text-white',
  cyan: 'bg-[#457B9D] dark:bg-[#7FD1D8] text-white dark:text-[#08131E]',
  gold: 'bg-[#B38A47] dark:bg-[#FFE7A8] text-white dark:text-[#08131E]',
  violet: 'bg-[#6455A6] dark:bg-[#C4B5FD] text-white dark:text-[#08131E]',
  emerald: 'bg-[#1B7A5C] dark:bg-[#6EE7B7] text-white dark:text-[#08131E]',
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

  const hasCustomName = Boolean(holderName && holderName.trim() && holderName.trim() !== 'Quantum Explorer');
  const initials = getInitialsFromName(holderName);
  const compactHeader = scrolled && activePageId !== 'studio';

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b backdrop-blur-lg transition-all duration-200 ${
        compactHeader
          ? 'border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8]/95 dark:bg-[#08131E]/95 shadow-xs'
          : 'border-[#CFE3E2]/80 dark:border-[#233D54]/80 bg-[#F6FBF8]/90 dark:bg-[#08131E]/90'
      }`}
    >
      <div
        className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 transition-all duration-200 ${
          compactHeader ? 'h-14' : 'h-16'
        }`}
      >
        {/* Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
          aria-label="QSandbox Home"
        >
          <img
            src="/qsandbox-favicon.png"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover border border-[#CFE3E2]/80 dark:border-[#2A4964] shadow-2xs"
          />
          <span className="font-display text-lg font-bold tracking-tight text-[#123A57] dark:text-[#EBF5F7]">
            QSandbox
          </span>
        </a>

        {/* Desktop Navigation: 3 Rich Dropdown Areas */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-4">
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
                  className={`qsb-btn-press inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] ${
                    hasActiveChild || isOpen
                      ? 'text-[#123A57] dark:text-[#EBF5F7] font-semibold bg-white/80 dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#2A4964]'
                      : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] hover:bg-white/60 dark:hover:bg-[#13283B]/70 border border-transparent'
                  }`}
                >
                  <GroupIcon className="w-3.5 h-3.5 text-[#123A57] dark:text-[#7FD1D8]" />
                  <span>{group.label}</span>
                  {group.key === 'foryou' && isTeacherRole && (
                    <span
                      aria-hidden="true"
                      title="Educator tools inside"
                      className="w-1.5 h-1.5 rounded-full bg-[#C7A66A]"
                    />
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#C7A66A]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    role="menu"
                    aria-label={`${group.label} navigation`}
                    className="absolute left-0 top-full mt-2 w-80 rounded-2xl bg-white/96 dark:bg-[#0F2030]/98 backdrop-blur-xl border border-[#CFE3E2] dark:border-[#233D54] p-2.5 shadow-xl animate-panel-enter"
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
                          className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] ${
                            active
                              ? 'bg-[#A8DADC]/35 dark:bg-[#183850] text-[#123A57] dark:text-[#EBF5F7]'
                              : 'hover:bg-[#F6FBF8] dark:hover:bg-[#142B3E] text-[#123A57] dark:text-[#EBF5F7]'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-xl bg-[#F6FBF8] dark:bg-[#142B3E] border border-[#CFE3E2] dark:border-[#233D54] flex items-center justify-center shrink-0 mt-0.5">
                            <ItemIcon className="w-4 h-4 text-[#123A57] dark:text-[#7FD1D8]" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold">{item.label}</span>
                              {active && (
                                <span className="text-[11px] font-mono font-bold text-[#123A57] dark:text-[#08131E] bg-[#FFE7A8] px-1.5 py-0.5 rounded">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] mt-0.5 leading-snug">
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
            className={`qsb-btn-press inline-flex items-center gap-2 py-1.5 px-3 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] ${
              activePageId === 'profile'
                ? 'text-[#123A57] dark:text-[#EBF5F7] font-semibold bg-white/85 dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#2A4964]'
                : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] hover:bg-white/60 dark:hover:bg-[#13283B]/70 border border-transparent'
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
              <User className="w-3.5 h-3.5 text-[#123A57] dark:text-[#7FD1D8]" />
            )}
            <span>Profile</span>
          </a>
        </nav>

        {/* Right Zone: Snug Dark Mode Toggle + Open Studio + Start Level 0 */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {savedIndicatorVisible && (
            <span
              role="status"
              aria-live="polite"
              className="animate-success-pop hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#A8DADC]/30 dark:bg-[#163448] border border-[#457B9D]/35 dark:border-[#396280] text-[11px] font-semibold text-[#123A57] dark:text-[#EBF5F7]"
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
              className={`qsb-btn-press min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] ${
                isDark
                  ? 'border-[#C7A66A]/65 bg-[#13283B] hover:border-[#FFE7A8] text-[#FFE7A8]'
                  : 'border-[#CFE3E2] bg-white/85 hover:border-[#C7A66A] text-[#123A57]'
              }`}
            >
              <Moon className={`w-4 h-4 ${isDark ? 'fill-[#FFE7A8]/30' : ''}`} />
            </button>
          )}

          <a
            href="/studio"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/studio');
            }}
            className={`qsb-btn-press min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] ${
              activePageId === 'studio'
                ? 'bg-[#A8DADC]/35 dark:bg-[#193A52] border-[#457B9D] dark:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7] shadow-2xs'
                : 'border-[#CFE3E2] dark:border-[#233D54] bg-white/90 dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#152D42] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7]'
            }`}
          >
            <span>{activePageId === 'studio' ? 'Studio Active' : 'Open Studio'}</span>
          </a>

          <a
            href="/basics"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/basics');
            }}
            className="qsb-btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
          >
            <span>Start Level 0</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
          </a>
        </div>

        {/* Mobile Menu Trigger + Snug Crescent Toggle */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Dark mode · Switch to light mode' : 'Switch to dark mode'}
              className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border cursor-pointer ${
                isDark
                  ? 'border-[#C7A66A]/65 bg-[#13283B] text-[#FFE7A8]'
                  : 'border-[#CFE3E2] bg-white text-[#123A57]'
              }`}
            >
              <Moon className={`w-4 h-4 ${isDark ? 'fill-[#FFE7A8]/30' : ''}`} />
            </button>
          )}
          <a
            href="/basics"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/basics');
            }}
            className="min-h-[44px] inline-flex items-center px-3 py-1.5 rounded-lg bg-[#123A57] dark:bg-[#2F6F95] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            Start Level 0
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Accordion Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8] dark:bg-[#08131E] px-4 py-4 space-y-2 shadow-lg">
          {NAV_GROUPS.map((group) => {
            const expanded = mobileAccordion === group.key;
            const GroupIcon = group.icon;
            return (
              <div
                key={group.key}
                className="rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/90 dark:bg-[#0F2030] overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setMobileAccordion(expanded ? null : group.key)}
                  className="w-full px-4 py-3 flex items-center justify-between text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <GroupIcon className="w-4 h-4 text-[#123A57] dark:text-[#7FD1D8]" />
                    <span>{group.label}</span>
                    {group.key === 'foryou' && isTeacherRole && (
                      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#C7A66A]" />
                    )}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#457B9D] dark:text-[#9CC3D5] transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <div className="border-t border-[#CFE3E2]/70 dark:border-[#233D54] px-2 py-2 space-y-1 bg-[#F6FBF8]/75 dark:bg-[#0B1826]">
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
                          className={`flex items-start gap-2.5 rounded-lg px-3 py-2 text-xs transition-colors ${
                            activePageId === item.id
                              ? 'bg-[#A8DADC]/35 dark:bg-[#193A52] text-[#123A57] dark:text-[#EBF5F7] font-semibold'
                              : 'text-[#123A57] dark:text-[#EBF5F7] hover:bg-white dark:hover:bg-[#13283B]'
                          }`}
                        >
                          <ItemIcon className="w-3.5 h-3.5 text-[#123A57] dark:text-[#7FD1D8] shrink-0 mt-0.5" />
                          <div>
                            <div className="font-semibold">{item.label}</div>
                            <div className="text-[#457B9D] dark:text-[#9CC3D5] mt-0.5">{item.desc}</div>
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
              className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-semibold text-center inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                activePageId === 'profile'
                  ? 'border-[#457B9D] dark:border-[#7FD1D8] bg-[#A8DADC]/30 dark:bg-[#193A52] text-[#123A57] dark:text-[#EBF5F7]'
                  : 'border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] text-[#123A57] dark:text-[#EBF5F7]'
              }`}
            >
              <User className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
              <span>Profile &amp; Stats</span>
            </a>
            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/studio');
              }}
              className="flex-1 py-2.5 px-3 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] text-xs font-bold text-white text-center cursor-pointer"
            >
              Open Studio
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
