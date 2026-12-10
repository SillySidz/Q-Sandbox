import React from 'react';
import { ChevronRight, Globe, Home } from 'lucide-react';
import { BreadcrumbItem, SITE_ORIGIN } from '../lib/routes';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  canonicalPath?: string;
  onNavigate: (path: string) => void;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  canonicalPath,
  onNavigate,
}) => {
  const effectivePath = canonicalPath ?? items[items.length - 1]?.path ?? '/';
  const fullUrl = `${SITE_ORIGIN}${effectivePath === '/' ? '/' : effectivePath}`;

  return (
    <div className="pb-3 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-wrap items-center justify-between gap-2 text-xs">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            const href = item.path === '/' ? '/' : item.path;

            return (
              <React.Fragment key={item.path}>
                {idx > 0 && (
                  <ChevronRight
                    className="w-3.5 h-3.5 text-light-outline dark:text-dark-outline shrink-0"
                    aria-hidden="true"
                  />
                )}
                {isLast ? (
                  <span
                    aria-current="page"
                    className="font-semibold text-light-on-surface dark:text-dark-on-surface inline-flex items-center gap-1"
                  >
                    {idx === 0 && <Home className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-mint" />}
                    <span>{item.label}</span>
                  </span>
                ) : (
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className="text-light-secondary dark:text-pastel-sky hover:underline transition-colors inline-flex items-center gap-1 font-medium"
                  >
                    {idx === 0 && <Home className="w-3.5 h-3.5" />}
                    <span>{item.label}</span>
                  </a>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-0.5 rounded-md">
          <Globe className="w-3 h-3 text-light-secondary dark:text-pastel-sky" />
          <span className="truncate max-w-[260px] sm:max-w-none">{fullUrl}</span>
        </div>
    </div>
  );
};
