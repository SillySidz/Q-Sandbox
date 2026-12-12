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
  eyebrowBadgeClass?: string;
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
  eyebrowBadgeClass = 'text-light-secondary dark:text-pastel-sky',
  heading,
  subtitle,
  primaryAction,
  secondaryAction,
  children,
}) => {
  return (
    <div className="animate-page-enter">
      {showBreadcrumb && breadcrumbs.length > 0 && (
        <div className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40">
          <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-2.5">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 font-body text-body-sm">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.label}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight
                        className="w-3.5 h-3.5 text-light-outline dark:text-dark-outline"
                        aria-hidden="true"
                      />
                    )}
                    {isLast ? (
                      <span
                        aria-current="page"
                        className="font-semibold text-light-on-surface dark:text-dark-on-surface"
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
                        className="text-light-secondary dark:text-pastel-sky hover:underline transition-colors"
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
        <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50">
          <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
              <div className="space-y-3 max-w-2xl">
                {eyebrow && (
                  <div className="inline-flex flex-wrap items-center gap-2">
                    <span className={`font-mono text-mono-sm uppercase font-semibold tracking-wider ${eyebrowBadgeClass}`}>
                      {eyebrow}
                    </span>
                  </div>
                )}
                <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                  {heading}
                </h1>
                {subtitle && (
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                    {subtitle}
                  </p>
                )}
              </div>

              {(primaryAction || secondaryAction) && (
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {primaryAction &&
                    (primaryAction.href ? (
                      <a
                        href={primaryAction.href}
                        onClick={(e) => {
                          e.preventDefault();
                          primaryAction.onClick();
                        }}
                        className="min-h-[42px] inline-flex items-center px-4 py-2 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
                      >
                        {primaryAction.label}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={primaryAction.onClick}
                        className="min-h-[42px] inline-flex items-center px-4 py-2 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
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
                        className="min-h-[42px] inline-flex items-center px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky font-label text-label-md whitespace-nowrap cursor-pointer transition-colors"
                      >
                        {secondaryAction.label}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={secondaryAction.onClick}
                        className="min-h-[42px] inline-flex items-center px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky font-label text-label-md whitespace-nowrap cursor-pointer transition-colors"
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

      <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10 sm:py-12">
        {children}
      </div>
    </div>
  );
};
