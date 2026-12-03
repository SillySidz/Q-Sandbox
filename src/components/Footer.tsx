import React from 'react';
import { ArrowRight, Instagram, Linkedin } from 'lucide-react';
import { SITE_ORIGIN } from '../lib/routes';

export const LINKEDIN_URL = 'https://www.linkedin.com/in/siddharth-bpk';
export const INSTAGRAM_URL = 'https://www.instagram.com/asidic.mp3/';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="border-t border-[#CFE3E2] bg-white/75 backdrop-blur-md">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand Statement */}
          <div className="md:col-span-5 space-y-3.5">
            <a
              href={`${SITE_ORIGIN}/`}
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center gap-2.5 whitespace-nowrap"
            >
              <img
                src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
                alt=""
                className="h-8 w-auto object-contain"
              />
              <span className="font-display text-lg font-bold text-[#123A57]">
                Q-Sandbox
              </span>
            </a>
            <p className="text-sm text-[#457B9D] leading-relaxed max-w-sm">
              A beginner-first visual quantum circuit simulator built for curious learners, schools, and colleges by <strong className="text-[#123A57] font-semibold">B.P.K. Siddharth</strong>.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/careers')}
                className="qsb-btn-press inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F6FBF8] hover:bg-[#A8DADC]/35 border border-[#CFE3E2] hover:border-[#C7A66A] text-xs font-bold text-[#123A57] cursor-pointer"
              >
                <span>Join Quantum Newsletter</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A]" />
              </button>
            </div>
          </div>

          {/* 3 Compact Link Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#457B9D]">
                Start &amp; Build
              </h3>
              <ul className="space-y-2 text-[#123A57]">
                <li>
                  <a
                    href={`${SITE_ORIGIN}/basics`}
                    onClick={(e) => handleLink(e, '/basics')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Level 0: First Contact
                  </a>
                </li>
                <li>
                  <a
                    href={`${SITE_ORIGIN}/studio`}
                    onClick={(e) => handleLink(e, '/studio')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Circuit Studio
                  </a>
                </li>
                <li>
                  <a
                    href={`${SITE_ORIGIN}/labs`}
                    onClick={(e) => handleLink(e, '/labs')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    10-Lab Bootcamp
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#457B9D]">
                Learn &amp; Teach
              </h3>
              <ul className="space-y-2 text-[#123A57]">
                <li>
                  <a
                    href={`${SITE_ORIGIN}/learn`}
                    onClick={(e) => handleLink(e, '/learn')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Lesson Library
                  </a>
                </li>
                <li>
                  <a
                    href={`${SITE_ORIGIN}/institutions`}
                    onClick={(e) => handleLink(e, '/institutions')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Schools &amp; Institutions
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#457B9D]">
                Connect
              </h3>
              <ul className="space-y-2 text-[#123A57]">
                <li>
                  <a
                    href={`${SITE_ORIGIN}/careers`}
                    onClick={(e) => handleLink(e, '/careers')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Careers &amp; Blog
                  </a>
                </li>
                <li>
                  <a
                    href={`${SITE_ORIGIN}/about`}
                    onClick={(e) => handleLink(e, '/about')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    About Founder
                  </a>
                </li>
                <li className="flex items-center gap-3 pt-1">
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="B.P.K. Siddharth on LinkedIn"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#457B9D] hover:text-[#123A57]"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="@asidic.mp3 on Instagram"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#457B9D] hover:text-[#123A57]"
                  >
                    <Instagram className="w-3.5 h-3.5 text-[#E63946]" />
                    <span>@asidic.mp3</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#CFE3E2]/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#457B9D]">
          <p>&copy; 2026 Q-Sandbox · Founded by B.P.K. Siddharth</p>
          <p className="font-mono">q-sandbox.vercel.app</p>
        </div>
      </div>
    </footer>
  );
};
