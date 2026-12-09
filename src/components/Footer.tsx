import React from 'react';
import { Instagram, Linkedin } from 'lucide-react';

export const LINKEDIN_URL = 'https://www.linkedin.com/in/siddharth-bpk';
export const INSTAGRAM_URL = 'https://www.instagram.com/qsandbox.in/';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="border-t border-[#CFE3E2] dark:border-[#233D54] bg-white/80 dark:bg-[#0B1724]/95 backdrop-blur-md">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand Statement */}
          <div className="md:col-span-5 space-y-3">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center gap-2.5 whitespace-nowrap"
            >
              <img
                src="/qsandbox-favicon.png"
                alt=""
                width={30}
                height={30}
                loading="lazy"
                className="h-7 w-7 rounded-full object-cover border border-[#CFE3E2]/80 dark:border-[#2A4964]"
              />
              <span className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                QSandbox
              </span>
            </a>
            <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed max-w-sm">
              Visual quantum circuit simulator for curious learners, schools, and colleges by{' '}
              <strong className="text-[#123A57] dark:text-[#EBF5F7] font-semibold">
                B P K Siddharth
              </strong>
              .
            </p>
            <div className="flex items-center gap-4 pt-1">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="B P K Siddharth on LinkedIn"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="@qsandbox.in on Instagram"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#E63946] dark:text-[#F26D78]" />
                <span>@qsandbox.in</span>
              </a>
            </div>
          </div>

          {/* Clean 3-Column Site Links */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
            <div className="space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5]">
                Learn &amp; Simulate
              </h3>
              <ul className="space-y-2 text-[#123A57] dark:text-[#EBF5F7] [&_a:hover]:text-[#457B9D] dark:[&_a:hover]:text-[#7FD1D8]">
                <li>
                  <a href="/basics" onClick={(e) => handleLink(e, '/basics')} className="transition-colors">
                    Level 0 Basics
                  </a>
                </li>
                <li>
                  <a href="/studio" onClick={(e) => handleLink(e, '/studio')} className="transition-colors">
                    Circuit Studio
                  </a>
                </li>
                <li>
                  <a href="/labs" onClick={(e) => handleLink(e, '/labs')} className="transition-colors">
                    10-Lab Bootcamp
                  </a>
                </li>
                <li>
                  <a href="/learn" onClick={(e) => handleLink(e, '/learn')} className="transition-colors">
                    Lesson Library
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5]">
                Tools &amp; Guides
              </h3>
              <ul className="space-y-2 text-[#123A57] dark:text-[#EBF5F7] [&_a:hover]:text-[#457B9D] dark:[&_a:hover]:text-[#7FD1D8]">
                <li>
                  <a href="/tools" onClick={(e) => handleLink(e, '/tools')} className="transition-colors">
                    Free Quantum Tools
                  </a>
                </li>
                <li>
                  <a
                    href="/quantum-computing-for-beginners"
                    onClick={(e) => handleLink(e, '/quantum-computing-for-beginners')}
                    className="transition-colors"
                  >
                    Beginner Guides
                  </a>
                </li>
                <li>
                  <a href="/institutions" onClick={(e) => handleLink(e, '/institutions')} className="transition-colors">
                    Schools &amp; CBSE
                  </a>
                </li>
                <li>
                  <a
                    href="/quantum-computing-project-ideas"
                    onClick={(e) => handleLink(e, '/quantum-computing-project-ideas')}
                    className="transition-colors"
                  >
                    Project Ideas
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5]">
                Workspace &amp; About
              </h3>
              <ul className="space-y-2 text-[#123A57] dark:text-[#EBF5F7] [&_a:hover]:text-[#457B9D] dark:[&_a:hover]:text-[#7FD1D8]">
                <li>
                  <a href="/profile" onClick={(e) => handleLink(e, '/profile')} className="transition-colors">
                    Profile &amp; Stats
                  </a>
                </li>
                <li>
                  <a href="/careers" onClick={(e) => handleLink(e, '/careers')} className="transition-colors">
                    Careers &amp; Blog
                  </a>
                </li>
                <li>
                  <a href="/about" onClick={(e) => handleLink(e, '/about')} className="transition-colors">
                    About Founder
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-[#CFE3E2]/80 dark:border-[#233D54] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#457B9D] dark:text-[#9CC3D5]">
          <p>&copy; 2026 QSandbox · Founded by B P K Siddharth</p>
          <div className="flex items-center gap-4">
            <a
              href="/accessibility"
              onClick={(e) => handleLink(e, '/accessibility')}
              className="hover:text-[#123A57] dark:hover:text-[#EBF5F7] underline-offset-2 hover:underline transition-colors"
            >
              Accessibility
            </a>
            <span className="font-mono">qsandbox.in</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
