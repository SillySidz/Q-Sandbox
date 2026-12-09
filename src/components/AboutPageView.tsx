import React from 'react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  ExternalLink,
  Instagram,
  Linkedin,
} from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { PageShell } from './PageShell';
import { INSTAGRAM_URL, LINKEDIN_URL } from './Footer';

interface AboutPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}

export const AboutPageView: React.FC<AboutPageViewProps> = ({
  breadcrumbs,
  onNavigate,
}) => {
  return (
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="About Founder"
      heading="B P K Siddharth"
      subtitle="Founder of QSandbox — making quantum mechanics and circuit intuition visual for students and CBSE classrooms."
      primaryAction={{
        label: 'Read Newsletter Dispatches',
        href: '/careers',
        onClick: () => onNavigate('/careers'),
      }}
      secondaryAction={{
        label: 'Open Circuit Studio',
        href: '/studio',
        onClick: () => onNavigate('/studio'),
      }}
    >
      <div className="qsb-glass rounded-[28px] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Identity & Links */}
        <aside className="lg:col-span-4 rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#123A57] dark:bg-[#2F6F95] text-white flex items-center justify-center font-display text-2xl font-bold shrink-0">
              BS
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                B P K Siddharth
              </h2>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">Founder, QSandbox</p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#CFE3E2] dark:border-[#233D54] text-xs text-[#457B9D] dark:text-[#9CC3D5]">
            <div className="flex items-center gap-2 text-[#123A57] dark:text-[#EBF5F7]">
              <Atom className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
              <span>Quantum Computing Educator &amp; Builder</span>
            </div>
            <div className="flex items-center gap-2 text-[#123A57] dark:text-[#EBF5F7]">
              <BookOpen className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
              <span>Author, QSandbox Quantum Newsletter</span>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn Connections</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0B1826] hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Instagram className="w-4 h-4 text-[#E63946] dark:text-[#F26D78]" />
                <span>Instagram · @qsandbox.in</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
            </a>
          </div>
        </aside>

        {/* Right Narrative & Credentials */}
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
              Why QSandbox Exists
            </h2>
            <p className="text-sm sm:text-base text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
              Hi, I’m <strong className="text-[#123A57] dark:text-[#EBF5F7]">B P K Siddharth</strong>. I created QSandbox so high schoolers, CBSE classrooms, and independent learners can build intuition for superposition, phase interference, entanglement, and error correction directly in a calm browser workspace—before facing steep setup tools or dense equations.
            </p>
            <p className="text-sm sm:text-base text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
              Alongside the interactive 2–4 qubit statevector workbench and 10-lab credential curriculum, I publish the QSandbox Quantum Careers &amp; Research Newsletter to help students map out university tracks and hardware/software roles.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-4 space-y-1">
              <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#7FD1D8]">Simulator</span>
              <div className="text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                2–4 Qubit Browser Engine
              </div>
            </div>
            <div className="rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-4 space-y-1">
              <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#7FD1D8]">Curriculum</span>
              <div className="text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                10 Verified Labs · 24 Videos
              </div>
            </div>
            <div className="rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-4 space-y-1">
              <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#7FD1D8]">Classrooms</span>
              <div className="text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                Turnkey CBSE Class 9–12
              </div>
            </div>
          </div>

          <div className="pt-2">
            <a
              href="/labs"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/labs');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8] transition-colors cursor-pointer"
            >
              <span>Explore the 10-Lab Quantum Bootcamp</span>
              <ArrowRight className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
            </a>
          </div>
        </div>
      </div>
    </PageShell>
  );
};
