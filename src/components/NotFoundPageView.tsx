import React from 'react';
import { ArrowRight, Award, BookOpen, Compass, Cpu, Home } from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { Breadcrumbs } from './Breadcrumbs';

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
    pill: 'bg-pastel-mint text-on-pastel',
  },
  {
    label: 'Circuit Studio',
    desc: 'Simulate 2–4 qubit gates, Bloch spheres, and 1,000 shots live.',
    path: '/studio',
    icon: Cpu,
    pill: 'bg-pastel-sky text-on-pastel',
  },
  {
    label: 'Level 0 Basics',
    desc: 'No physics or coding needed — explore spinning coin analogies.',
    path: '/basics',
    icon: Compass,
    pill: 'bg-pastel-butter text-on-pastel',
  },
  {
    label: '10-Lab Bootcamp',
    desc: 'Complete guided missions and earn a printable Device Credential.',
    path: '/labs',
    icon: Award,
    pill: 'bg-pastel-peach text-on-pastel',
  },
  {
    label: 'Lesson Library',
    desc: 'Browse 24 curated videos, ruled notes, and beginner guides.',
    path: '/learn',
    icon: BookOpen,
    pill: 'bg-pastel-lilac text-on-pastel',
  },
];

export const NotFoundPageView: React.FC<NotFoundPageViewProps> = ({
  breadcrumbs,
  onNavigate,
}) => {
  return (
    <div className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-8 sm:py-10 space-y-5">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-block font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-coral text-on-pastel uppercase font-semibold">
                HTTP 404 · Route Not Found
              </span>
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Page not found (404)
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                That URL does not exist on QSandbox. Jump directly back to Circuit Studio, Level 0
                Basics, or one of our learning paths below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="min-h-[42px] inline-flex items-center px-5 py-1.5 rounded-full bg-pastel-mint text-on-pastel font-label text-label-md font-bold whitespace-nowrap shrink-0"
              >
                Return to Home
              </a>
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/studio');
                }}
                className="min-h-[42px] inline-flex items-center px-4 py-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md font-semibold hover:border-pastel-sky whitespace-nowrap shrink-0"
              >
                Open Circuit Studio
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 border-y border-light-outline-variant dark:border-dark-outline-variant">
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
                className="p-5 flex flex-col justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center ${dest.pill}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {dest.label}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-snug">
                    {dest.desc}
                  </p>
                </div>
                <div className="flex items-center justify-between font-label text-label-md font-bold text-light-primary dark:text-pastel-sky">
                  <span>Open {dest.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
};
