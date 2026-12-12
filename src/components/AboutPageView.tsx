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
import { Breadcrumbs } from './Breadcrumbs';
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
    <div className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* 1. Editorial Hero */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-8 sm:py-10 space-y-5">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-mono-sm uppercase font-semibold">
                <span className="text-light-secondary dark:text-pastel-mint">
                  About Founder
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                <span className="lowercase font-normal text-light-secondary dark:text-pastel-sky">
                  @qsandbox.in
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                B P K Siddharth
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                Founder of QSandbox — making quantum mechanics and circuit intuition visual for
                students and CBSE classrooms.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="/careers"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/careers');
                }}
                className="min-h-[42px] inline-flex items-center px-5 py-1.5 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md font-bold whitespace-nowrap shrink-0"
              >
                Read Newsletter Dispatches
              </a>
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/studio');
                }}
                className="min-h-[42px] inline-flex items-center px-4 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md font-semibold hover:border-pastel-sky whitespace-nowrap shrink-0"
              >
                Open Circuit Studio
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Open 12-Col Bio + Links */}
      <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left Identity */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-pastel-mint text-on-pastel flex items-center justify-center font-headline text-2xl font-bold shrink-0">
                BS
              </div>
              <div>
                <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  B P K Siddharth
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Founder, QSandbox
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm">
              <div className="flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface">
                <Atom className="w-4 h-4 text-light-secondary dark:text-pastel-mint shrink-0" />
                <span>Quantum Computing Educator &amp; Builder</span>
              </div>
              <div className="flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface">
                <BookOpen className="w-4 h-4 text-light-secondary dark:text-pastel-sky shrink-0" />
                <span>Author, QSandbox Quantum Newsletter</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-light-primary dark:bg-pastel-sky text-white dark:text-on-pastel font-label text-label-md font-semibold transition hover:brightness-95"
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
                className="w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-coral font-label text-label-md font-semibold text-light-on-surface dark:text-dark-on-surface transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-pastel-coral" />
                  <span>Instagram · @qsandbox.in</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-mint" />
              </a>
            </div>
          </aside>

          {/* Right Narrative */}
          <div className="lg:col-span-8 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-6">
            <div className="space-y-3">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Why QSandbox Exists
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Hi, I’m <strong className="text-light-on-surface dark:text-dark-on-surface">B P K Siddharth</strong>.
                I created QSandbox so high schoolers, CBSE classrooms, and independent learners can
                build intuition for superposition, phase interference, entanglement, and error
                correction directly in a calm browser workspace—before facing steep setup tools or
                dense equations.
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Alongside the interactive 2–4 qubit statevector workbench and 10-lab credential
                curriculum, I publish the QSandbox Quantum Careers &amp; Research Newsletter to help
                students map out university tracks and hardware/software roles.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              <div className="py-4 sm:pr-5 space-y-1">
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                  Simulator
                </span>
                <div className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  2–4 Qubit Browser Engine
                </div>
              </div>
              <div className="py-4 sm:px-5 space-y-1">
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky">
                  Curriculum
                </span>
                <div className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  10 Verified Labs · 24 Videos
                </div>
              </div>
              <div className="py-4 sm:pl-5 space-y-1">
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-peach">
                  Classrooms
                </span>
                <div className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Turnkey CBSE Class 9–12
                </div>
              </div>
            </div>

            <a
              href="/labs"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/labs');
              }}
              className="inline-flex items-center gap-2 font-label text-label-md font-bold text-light-primary dark:text-pastel-sky hover:underline cursor-pointer"
            >
              <span>Explore the 10-Lab Quantum Bootcamp</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
