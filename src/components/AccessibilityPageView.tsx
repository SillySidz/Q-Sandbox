import React from 'react';
import { Accessibility, CheckCircle2, Keyboard, Mail, ShieldCheck } from 'lucide-react';
import { PRIMARY_CREATOR_EMAIL } from '../lib/firebase';
import { BreadcrumbItem } from '../lib/routes';
import { Breadcrumbs } from './Breadcrumbs';

interface AccessibilityPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}

const COMMITMENTS = [
  'Skip to main content and Skip to Studio keyboard links as the first focusable controls on every page.',
  'Full keyboard support inside Circuit Studio: keys 1–8 select quantum gates, Tab navigates wire slots, and Space/Enter places or removes gates.',
  '44px minimum touch targets across primary navigation, gate palettes, tabs, and mobile action sheets.',
  'Respects system prefers-reduced-motion settings plus an optional Calm / Off motion preference inside Profile & Personalization.',
  'Semantic HTML landmarks (header, nav, main, section, footer), clear focus rings, and plain-English descriptions before math.',
  'High-contrast palette pairing deep ink and crisp surfaces across both Daylight Canvas and Night Observatory modes.',
];

export const AccessibilityPageView: React.FC<AccessibilityPageViewProps> = ({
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
              <span className="inline-block font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-lilac text-on-pastel uppercase font-semibold">
                Inclusive Design · QSandbox
              </span>
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Accessibility Statement
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                QSandbox is built so students, teachers, and keyboard users can explore quantum
                computing smoothly on school hardware and assistive tools.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/studio');
                }}
                className="min-h-[42px] inline-flex items-center px-5 py-1.5 rounded-full bg-pastel-mint text-on-pastel font-label text-label-md font-bold whitespace-nowrap shrink-0"
              >
                Open Circuit Studio
              </a>
              <a
                href="/basics"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/basics');
                }}
                className="min-h-[42px] inline-flex items-center px-4 py-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md font-semibold hover:border-pastel-sky whitespace-nowrap shrink-0"
              >
                Start Level 0 Basics
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center gap-2 font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
              <Accessibility className="w-4 h-4" />
              <span>WCAG-Aligned Learning Environment</span>
            </div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Built-In Accessibility Features
            </h2>
            <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {COMMITMENTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 py-4 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  <CheckCircle2 className="w-4 h-4 text-pastel-mint shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-mono text-mono-sm text-light-secondary dark:text-pastel-sky">
                <Keyboard className="w-4 h-4" />
                <span>Studio Shortcuts</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Press keys <strong>1–8</strong> to switch gates, <strong>Ctrl/Cmd+Z</strong> to
                undo circuit edits, and <strong>Escape</strong> to close menus or dialogs.
              </p>
            </div>

            <div className="pt-5 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-3">
              <div className="flex items-center gap-2 font-mono text-mono-sm text-light-secondary dark:text-pastel-butter">
                <ShieldCheck className="w-4 h-4" />
                <span>Report an Accessibility Issue</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                If any screen reader label, contrast ratio, or keyboard shortcut blocks your
                classroom, write directly to B P K Siddharth.
              </p>
              <a
                href={`mailto:${PRIMARY_CREATOR_EMAIL}?subject=QSandbox%20Accessibility%20Feedback`}
                className="min-h-[42px] w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-light-primary dark:bg-pastel-mint text-white dark:text-on-pastel font-label text-label-md font-bold"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email Accessibility Support</span>
              </a>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
