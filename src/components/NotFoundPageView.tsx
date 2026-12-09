import React from 'react';
import { ArrowRight, Award, BookOpen, Compass, Cpu, Home } from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { PageShell } from './PageShell';

interface NotFoundPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}

const HELPFUL_DESTINATIONS = [
  {
    label: 'Home',
    desc: 'Start with Level 0 visuals and quick mini experiments.',
    path: '/',
    icon: Home,
  },
  {
    label: 'Circuit Studio',
    desc: 'Simulate 2–4 qubit gates, Bloch spheres, and 1,000 shots live.',
    path: '/studio',
    icon: Cpu,
  },
  {
    label: 'Level 0 Basics',
    desc: 'No physics or coding needed — explore spinning coin analogies.',
    path: '/basics',
    icon: Compass,
  },
  {
    label: '10-Lab Bootcamp',
    desc: 'Complete guided missions and earn a printable Device Credential.',
    path: '/labs',
    icon: Award,
  },
  {
    label: 'Lesson Library',
    desc: 'Browse 24 curated videos, ruled notes, and beginner guides.',
    path: '/learn',
    icon: BookOpen,
  },
];

export const NotFoundPageView: React.FC<NotFoundPageViewProps> = ({
  breadcrumbs,
  onNavigate,
}) => {
  return (
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="HTTP 404 · Route Not Found"
      heading="Page not found (404)"
      subtitle="That URL does not exist on QSandbox. Jump directly back to Circuit Studio, Level 0 Basics, or one of our learning paths below."
      primaryAction={{
        label: 'Return to Home',
        href: '/',
        onClick: () => onNavigate('/'),
      }}
      secondaryAction={{
        label: 'Open Circuit Studio',
        href: '/studio',
        onClick: () => onNavigate('/studio'),
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {HELPFUL_DESTINATIONS.map((dest) => {
          const Icon = dest.icon;
          return (
            <a
              key={dest.path}
              href={dest.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(dest.path);
              }}
              className="qsb-glass qsb-card-interactive rounded-[22px] p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#F6FBF8] dark:bg-[#142B3E] border border-[#CFE3E2] dark:border-[#233D54] flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#123A57] dark:text-[#7FD1D8]" />
                </div>
                <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  {dest.label}
                </h2>
                <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-snug">{dest.desc}</p>
              </div>
              <div className="pt-2 border-t border-[#CFE3E2]/70 dark:border-[#233D54] flex items-center justify-between text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]">
                <span>Open {dest.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
              </div>
            </a>
          );
        })}
      </div>
    </PageShell>
  );
};
