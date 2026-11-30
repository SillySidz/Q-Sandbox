import React from 'react';
import { ChevronRight, Globe, Home } from 'lucide-react';
import { BreadcrumbItem, SITE_ORIGIN } from '../lib/routes';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  canonicalPath: string;
  onNavigate: (path: string) => void;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  canonicalPath,
  onNavigate,
}) => {
  const fullUrl = `${SITE_ORIGIN}${canonicalPath === '/' ? '/' : canonicalPath}`;

  return (
    <div className="bg-white/75 border-b border-[#CFE3E2]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            const href = item.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${item.path}`;

            return (
              <React.Fragment key={item.path}>
                {idx > 0 && (
                  <ChevronRight
                    className="w-3.5 h-3.5 text-[#8FB4B8] shrink-0"
                    aria-hidden="true"
                  />
                )}
                {isLast ? (
                  <span
                    aria-current="page"
                    className="font-semibold text-[#1D3557] inline-flex items-center gap-1"
                  >
                    {idx === 0 && <Home className="w-3.5 h-3.5 text-[#457B9D]" />}
                    <span>{item.label}</span>
                  </span>
                ) : (
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className="text-[#457B9D] hover:text-[#1D3557] hover:underline transition-colors inline-flex items-center gap-1 font-medium"
                  >
                    {idx === 0 && <Home className="w-3.5 h-3.5" />}
                    <span>{item.label}</span>
                  </a>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#3B5875] bg-[#F1FAEE] border border-[#CFE3E2] px-2.5 py-0.5 rounded-md">
          <Globe className="w-3 h-3 text-[#457B9D]" />
          <span className="truncate max-w-[260px] sm:max-w-none">{fullUrl}</span>
        </div>
      </div>
    </div>
  );
};
