import React from 'react';
import { Accessibility, CheckCircle2, Keyboard, Mail, ShieldCheck } from 'lucide-react';
import { PRIMARY_CREATOR_EMAIL } from '../lib/firebase';
import { BreadcrumbItem } from '../lib/routes';
import { PageShell } from './PageShell';

interface AccessibilityPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}

const COMMITMENTS = [
  'Skip to main content and Skip to Studio keyboard links as the first focusable controls on every page.',
  'Full keyboard support inside Circuit Studio: keys 1–8 select quantum gates, Tab navigates wire slots, and Space/Enter places or removes gates.',
  '44px minimum touch targets across primary navigation, gate palettes, tabs, and mobile action sheets.',
  'Respects system prefers-reduced-motion settings plus an optional Calm / Off motion preference inside Studio.',
  'Semantic HTML landmarks (header, nav, main, section, footer), clear focus rings, and plain-English descriptions before math.',
  'Contrast ratios designed around deep navy ink (#123A57) on porcelain (#F6FBF8) and crisp white surfaces.',
];

export const AccessibilityPageView: React.FC<AccessibilityPageViewProps> = ({
  breadcrumbs,
  onNavigate,
}) => {
  return (
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="Inclusive Design · QSandbox"
      heading="Accessibility Statement"
      subtitle="QSandbox is built so students, teachers, and keyboard users can explore quantum computing smoothly on school hardware and assistive tools."
      primaryAction={{
        label: 'Open Circuit Studio',
        href: '/studio',
        onClick: () => onNavigate('/studio'),
      }}
      secondaryAction={{
        label: 'Start Level 0 Basics',
        href: '/basics',
        onClick: () => onNavigate('/basics'),
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 qsb-glass rounded-[24px] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
            <Accessibility className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
            <span>WCAG-Aligned Learning Environment</span>
          </div>
          <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
            Built-In Accessibility Features
          </h2>
          <ul className="space-y-3">
            {COMMITMENTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] px-4 py-3 text-sm text-[#123A57] dark:text-[#EBF5F7]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-[22px] bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
              <Keyboard className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
              <span>Studio Shortcuts</span>
            </div>
            <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
              Press keys <strong>1–8</strong> to switch gates, <strong>Ctrl/Cmd+Z</strong> to undo circuit edits, and <strong>Escape</strong> to close menus or dialogs.
            </p>
          </div>

          <div className="rounded-[22px] bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
              <ShieldCheck className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
              <span>Report an Accessibility Issue</span>
            </div>
            <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
              If any screen reader label, contrast ratio, or keyboard shortcut blocks your classroom, write directly to B P K Siddharth.
            </p>
            <a
              href={`mailto:${PRIMARY_CREATOR_EMAIL}?subject=QSandbox%20Accessibility%20Feedback`}
              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Accessibility Support</span>
            </a>
          </div>
        </aside>
      </div>
    </PageShell>
  );
};
