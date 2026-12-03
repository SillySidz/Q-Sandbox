import React from 'react';
import { ChevronRight } from 'lucide-react';
import { BreadcrumbItem, SITE_ORIGIN } from '../lib/routes';

interface PageShellProps {
  breadcrumbs?: BreadcrumbItem[];
  showBreadcrumb?: boolean;
  onNavigate: (path: string) => void;
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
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
        <div className="border-b border-[#CFE3E2]/60 bg-white/50">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                const href =
                  crumb.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${crumb.path}`;
                return (
                  <React.Fragment key={`${crumb.label}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight
                        className="w-3.5 h-3.5 text-[#CFE3E2]"
                        aria-hidden="true"
                      />
                    )}
                    {isLast ? (
                      <span
                        aria-current="page"
                        className="font-semibold text-[#123A57]"
                      >
                        {crumb.label}
                      </span>
                    ) : (
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(crumb.path);
                        }}
                        className="text-[#457B9D] hover:text-[#123A57] transition-colors"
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
        <section className="pt-10 pb-8 sm:pt-12 sm:pb-10 border-b border-[#CFE3E2]/70">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-4">
              {eyebrow && (
                <p className="text-xs font-mono tracking-wider uppercase text-[#457B9D]">
                  {eyebrow}
                </p>
              )}
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#123A57] leading-[1.14] [text-wrap:balance]">
                {heading}
              </h1>
              {subtitle && (
                <p className="text-base text-[#457B9D] leading-relaxed max-w-2xl">
                  {subtitle}
                </p>
              )}
              {(primaryAction || secondaryAction) && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {primaryAction && (
                    <button
                      type="button"
                      onClick={primaryAction.onClick}
                      className="qsb-btn-press px-5 py-2.5 rounded-xl bg-[#123A57] hover:bg-[#457B9D] text-white text-sm font-bold cursor-pointer whitespace-nowrap shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57]"
                    >
                      {primaryAction.label}
                    </button>
                  )}
                  {secondaryAction && (
                    <button
                      type="button"
                      onClick={secondaryAction.onClick}
                      className="qsb-btn-press px-5 py-2.5 rounded-xl bg-white/90 hover:bg-[#F6FBF8] border border-[#CFE3E2] hover:border-[#C7A66A] text-[#123A57] text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57]"
                    >
                      {secondaryAction.label}
                    </button>
                  )}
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
