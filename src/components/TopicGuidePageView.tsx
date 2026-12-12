import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Cpu } from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { SHARED_FAQ } from '../lib/seo';
import { TopicGuideContent } from '../lib/topicGuides';
import { Breadcrumbs } from './Breadcrumbs';
import { ClassroomLabSvg, LessonThumbnailSvg } from './QuantumIllustrations';

interface TopicGuidePageViewProps {
  breadcrumbs: BreadcrumbItem[];
  guide: TopicGuideContent;
  onNavigate: (path: string) => void;
  onLaunchPreset: (presetId: 'superposition' | 'bell' | 'teleportation') => void;
}

export const TopicGuidePageView: React.FC<TopicGuidePageViewProps> = ({
  breadcrumbs,
  guide,
  onNavigate,
  onLaunchPreset,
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
                <span className="text-light-secondary dark:text-pastel-sky">
                  {guide.eyebrow}
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                <span className="normal-case font-normal text-light-secondary dark:text-pastel-mint">
                  {guide.readingTime}
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                {guide.h1}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                {guide.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  if (guide.presetToLaunch) {
                    onLaunchPreset(guide.presetToLaunch);
                  } else {
                    onNavigate('/studio');
                  }
                }}
                className="min-h-[42px] inline-flex items-center px-5 py-1.5 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md font-bold whitespace-nowrap shrink-0"
              >
                Open Circuit Studio
              </a>
              <a
                href="/labs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/labs');
                }}
                className="min-h-[42px] inline-flex items-center px-4 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md font-semibold hover:border-pastel-sky whitespace-nowrap shrink-0"
              >
                Explore 10 Quantum Labs
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Visual Experiment Preview */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-8 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5">
              {guide.slug === 'quantum-computing-for-schools' ? (
                <ClassroomLabSvg className="w-full rounded-xl border border-light-outline-variant dark:border-dark-outline-variant" />
              ) : (
                <div role="img" aria-label={guide.imageAlt}>
                  <LessonThumbnailSvg
                    sketchKey={guide.sketchKey}
                    className="w-full h-44 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                <Clock className="w-3.5 h-3.5 text-pastel-butter" />
                <span>Interactive Browser Experiment · Zero Install</span>
              </div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {guide.highlightBoxTitle}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                {guide.highlightBoxBody}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="/studio"
                  onClick={(e) => {
                    e.preventDefault();
                    if (guide.presetToLaunch) {
                      onLaunchPreset(guide.presetToLaunch);
                    } else {
                      onNavigate('/studio');
                    }
                  }}
                  className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-light-primary dark:bg-pastel-mint text-white dark:text-on-pastel font-label text-label-md font-bold cursor-pointer hover:brightness-95 transition"
                >
                  <Cpu className="w-4 h-4 shrink-0" />
                  <span>{guide.tryInStudioLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </a>

                <a
                  href="/basics"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/basics');
                  }}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky"
                >
                  <BookOpen className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
                  <span>Try Level 0 Analogies</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Long-Form Educational Article + Connected Internal Links */}
      <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
        <article className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-8 divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {guide.sections.map((section, idx) => (
              <section key={section.heading} className={`${idx === 0 ? 'pb-8' : 'py-8'} space-y-3.5`}>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface leading-snug">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p
                    key={pIdx}
                    className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-2 pt-1">
                    {section.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                      >
                        <CheckCircle2 className="w-4 h-4 text-pastel-mint shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {guide.showSchoolFaq && (
              <section className="pt-8 space-y-4">
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Frequently Asked Questions for Schools &amp; Teachers
                </h2>
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                  {SHARED_FAQ.map((item) => (
                    <div key={item.q} className="py-4 space-y-1">
                      <h3 className="font-body text-body-sm font-bold text-light-on-surface dark:text-dark-on-surface">
                        {item.q}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                        {item.a}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-6 lg:sticky lg:top-24">
            <div className="space-y-3">
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Next Steps in QSandbox
              </h2>
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                {guide.relatedLinks.map((link) => (
                  <a
                    key={link.path}
                    href={link.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.path);
                    }}
                    className="block py-3.5 hover:opacity-80 transition-opacity"
                  >
                    <div className="flex items-center justify-between gap-2 font-body text-body-sm font-bold text-light-on-surface dark:text-dark-on-surface">
                      <span>{link.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-pastel-mint shrink-0" />
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 leading-snug">
                      {link.note}
                    </p>
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 space-y-2.5">
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                For CBSE Teachers &amp; Colleges
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Run a free 45-minute live quantum computing period in your school lab with zero
                installations.
              </p>
              <a
                href="/institutions"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/institutions');
                }}
                className="min-h-[40px] w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-pastel-peach text-on-pastel font-label text-label-md font-bold"
              >
                <span>Request a Workshop Demo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </aside>
        </article>
      </section>
    </div>
  );
};
