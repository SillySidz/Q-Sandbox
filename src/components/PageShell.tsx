import React from 'react';
import { ChevronRight } from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';

interface ShellAction {
  label: string;
  href?: string;
  onClick: () => void;
}

interface PageShellProps {
  breadcrumbs?: BreadcrumbItem[];
  showBreadcrumb?: boolean;
  onNavigate: (path: string) => void;
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  primaryAction?: ShellAction;
  secondaryAction?: ShellAction;
  children: React.ReactNode;
}

export const PageShell: React.FC<PageShellProps> = ({
  breadcrumbs = [],
  showBreadcrumb = false,
  onNavigate,
  eyebrow,
  heading,
  subtitle,
  primaryAction,
  secondaryAction,
  children,
}) => {
  return (
    <div className="animate-page-enter">
      {showBreadcrumb && breadcrumbs.length > 0 && (
        <div className="border-b border-[#CFE3E2]/60 dark:border-[#233D54]/80 bg-white/50 dark:bg-[#0B1826]/80">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.label}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight
                        className="w-3.5 h-3.5 text-[#CFE3E2] dark:text-[#2A4964]"
                        aria-hidden="true"
                      />
                    )}
                    {isLast ? (
                      <span
                        aria-current="page"
                        className="font-semibold text-[#123A57] dark:text-[#EBF5F7]"
                      >
                        {crumb.label}
                      </span>
                    ) : (
                      <a
                        href={crumb.path}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(crumb.path);
                        }}
                        className="text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] hover:underline transition-colors"
                      >
                        {crumb.label}
                      </a>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {heading && (
        <section className="pt-10 pb-8 sm:pt-12 sm:pb-10 border-b border-[#CFE3E2]/70 dark:border-[#233D54]">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-4">
              {eyebrow && (
                <p className="text-xs font-mono tracking-wider uppercase text-[#457B9D] dark:text-[#9CC3D5]">
                  {eyebrow}
                </p>
              )}
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#123A57] dark:text-[#EBF5F7] leading-[1.14] [text-wrap:balance]">
                {heading}
              </h1>
              {subtitle && (
                <p className="text-base text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed max-w-2xl">
                  {subtitle}
                </p>
              )}
              {(primaryAction || secondaryAction) && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {primaryAction &&
                    (primaryAction.href ? (
                      <a
                        href={primaryAction.href}
                        onClick={(e) => {
                          e.preventDefault();
                          primaryAction.onClick();
                        }}
                        className="qsb-btn-press min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-sm font-bold cursor-pointer whitespace-nowrap shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
                      >
                        {primaryAction.label}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={primaryAction.onClick}
                        className="qsb-btn-press min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-sm font-bold cursor-pointer whitespace-nowrap shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
                      >
                        {primaryAction.label}
                      </button>
                    ))}
                  {secondaryAction &&
                    (secondaryAction.href ? (
                      <a
                        href={secondaryAction.href}
                        onClick={(e) => {
                          e.preventDefault();
                          secondaryAction.onClick();
                        }}
                        className="qsb-btn-press min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-xl bg-white/90 dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#152D42] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] dark:hover:border-[#DFBF84] text-[#123A57] dark:text-[#EBF5F7] text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
                      >
                        {secondaryAction.label}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={secondaryAction.onClick}
                        className="qsb-btn-press min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-xl bg-white/90 dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#152D42] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] dark:hover:border-[#DFBF84] text-[#123A57] dark:text-[#EBF5F7] text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
                      >
                        {secondaryAction.label}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {children}
      </div>
    </div>
  );
};
