import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Cpu } from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { SHARED_FAQ } from '../lib/seo';
import { TopicGuideContent } from '../lib/topicGuides';
import { PageShell } from './PageShell';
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
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow={`${guide.eyebrow} · ${guide.readingTime}`}
      heading={guide.h1}
      subtitle={guide.subtitle}
      primaryAction={{
        label: 'Open Circuit Studio',
        href: '/studio',
        onClick: () =>
          guide.presetToLaunch ? onLaunchPreset(guide.presetToLaunch) : onNavigate('/studio'),
      }}
      secondaryAction={{
        label: 'Explore 10 Quantum Labs',
        href: '/labs',
        onClick: () => onNavigate('/labs'),
      }}
    >
      <div className="space-y-10">
        {/* Visual Hero Card + Quick Studio Experiment */}
        <div className="qsb-glass rounded-[26px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5">
            {guide.slug === 'quantum-computing-for-schools' ? (
              <ClassroomLabSvg className="w-full rounded-2xl border border-[#CFE3E2] dark:border-[#233D54]" />
            ) : (
              <div role="img" aria-label={guide.imageAlt}>
                <LessonThumbnailSvg
                  sketchKey={guide.sketchKey}
                  className="w-full h-44 rounded-2xl border border-[#CFE3E2] dark:border-[#233D54]"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
              <Clock className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
              <span>Interactive Browser Experiment · Zero Install</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
              {guide.highlightBoxTitle}
            </h2>
            <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">{guide.highlightBoxBody}</p>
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
                className="qsb-btn-press min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Cpu className="w-4 h-4 text-[#A8DADC]" />
                <span>{guide.tryInStudioLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
              </a>

              <a
                href="/basics"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/basics');
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] text-xs sm:text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span>Try Level 0 Analogies</span>
              </a>
            </div>
          </div>
        </div>

        {/* Structured Long-Form Educational Article */}
        <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-7">
            {guide.sections.map((section) => (
              <section
                key={section.heading}
                className="rounded-[22px] bg-white/90 dark:bg-[#0F2030]/90 border border-[#CFE3E2] dark:border-[#233D54] p-6 sm:p-7 space-y-3.5 shadow-2xs"
              >
                <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7] leading-snug">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm sm:text-[15px] text-[#3B5875] dark:text-[#9CC3D5] leading-relaxed">
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-2 pt-1">
                    {section.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 text-sm text-[#123A57] dark:text-[#EBF5F7] bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2]/80 dark:border-[#233D54] rounded-xl px-3.5 py-2.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {guide.showSchoolFaq && (
              <section className="rounded-[22px] bg-white/90 dark:bg-[#0F2030]/90 border border-[#CFE3E2] dark:border-[#233D54] p-6 sm:p-7 space-y-4 shadow-2xs">
                <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  Frequently Asked Questions for Schools &amp; Teachers
                </h2>
                <div className="space-y-3">
                  {SHARED_FAQ.map((item) => (
                    <div
                      key={item.q}
                      className="rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2]/80 dark:border-[#233D54] p-4 space-y-1"
                    >
                      <h3 className="text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">{item.q}</h3>
                      <p className="text-xs sm:text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">{item.a}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Sidebar: Connected Internal Links */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <div className="qsb-glass rounded-[22px] p-5 space-y-3">
              <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Next Steps in QSandbox
              </h2>
              <div className="space-y-2.5">
                {guide.relatedLinks.map((link) => (
                  <a
                    key={link.path}
                    href={link.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.path);
                    }}
                    className="block rounded-xl bg-white dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] p-3.5 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]">
                      <span>{link.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84] shrink-0" />
                    </div>
                    <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] mt-1 leading-snug">{link.note}</p>
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-[22px] bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] p-5 space-y-2.5">
              <h2 className="font-display text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                For CBSE Teachers &amp; Colleges
              </h2>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Run a free 45-minute live quantum computing period in your school lab with zero installations.
              </p>
              <a
                href="/institutions"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/institutions');
                }}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] hover:bg-[#A8DADC]/30 dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]"
              >
                <span>Request a Workshop Demo</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
              </a>
            </div>
          </aside>
        </article>
      </div>
    </PageShell>
  );
};
