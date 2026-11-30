import React from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import { KEYWORD_SNIPPETS, SITE_ORIGIN } from '../lib/routes';

interface KeywordSnippetsProps {
  onNavigate: (path: string) => void;
}

export const KeywordSnippets: React.FC<KeywordSnippetsProps> = ({ onNavigate }) => {
  return (
    <section
      aria-labelledby="keyword-snippets-heading"
      className="py-12 sm:py-14 border-b border-[#CFE3E2]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1.5 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
              <Bookmark className="w-3.5 h-3.5 text-[#E63946]" />
              CORE QUANTUM SANDBOX CAPABILITIES
            </span>
            <h2
              id="keyword-snippets-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3557]"
            >
              Quick Guides Across Every Q-Sandbox Learning Track
            </h2>
          </div>

          <span className="text-xs font-mono text-[#457B9D] shrink-0">
            5 Focused Topic Snippets · Dedicated Pages
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {KEYWORD_SNIPPETS.map((snippet, index) => {
            const fullHref = `${SITE_ORIGIN}${snippet.targetPath}`;
            return (
              <article
                key={snippet.keyword}
                className="bg-white border border-[#CFE3E2] hover:border-[#457B9D] rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-[#A8DADC]/45 text-[#1D3557] font-bold">
                      0{index + 1} · {snippet.keyword}
                    </span>
                  </div>

                  <h3 className="font-display text-base font-bold text-[#1D3557]">
                    {snippet.headline}
                  </h3>

                  <p className="text-xs sm:text-[13px] text-[#3B5875] leading-relaxed">
                    {snippet.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E3F0EF] flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-[#4A6884] truncate">
                    {snippet.displayUrl}
                  </span>

                  <a
                    href={fullHref}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(snippet.targetPath);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#457B9D] hover:text-[#1D3557] shrink-0 whitespace-nowrap"
                  >
                    <span>Open Page</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
