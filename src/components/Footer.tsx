import React from 'react';
import { ArrowRight, Instagram, Linkedin } from 'lucide-react';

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
          <div className="md:col-span-4 space-y-3.5">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center gap-2.5 whitespace-nowrap"
            >
              <img
                src="/qsandbox-favicon.png"
                alt=""
                width={32}
                height={32}
                loading="lazy"
                className="h-8 w-8 rounded-full object-cover border border-[#CFE3E2]/80"
              />
              <span className="font-display text-lg font-bold text-[#123A57]">
                QSandbox
              </span>
            </a>
            <p className="text-sm text-[#457B9D] leading-relaxed max-w-sm">
              A beginner-first visual quantum circuit simulator built for curious learners, schools, and colleges by <strong className="text-[#123A57] font-semibold">B.P.K. Siddharth</strong>.
            </p>
            <div className="pt-1">
              <a
                href="/careers"
                onClick={(e) => handleLink(e, '/careers')}
                className="qsb-btn-press inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F6FBF8] hover:bg-[#A8DADC]/35 border border-[#CFE3E2] hover:border-[#C7A66A] text-xs font-bold text-[#123A57] cursor-pointer"
              >
                <span>Join Quantum Newsletter</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A]" />
              </a>
            </div>
          </div>

          {/* 4 Compact Crawlable Link Columns */}
          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#457B9D]">
                Start &amp; Build
              </h3>
              <ul className="space-y-2 text-[#123A57]">
                <li>
                  <a
                    href="/basics"
                    onClick={(e) => handleLink(e, '/basics')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Level 0: First Contact
                  </a>
                </li>
                <li>
                  <a
                    href="/studio"
                    onClick={(e) => handleLink(e, '/studio')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Circuit Studio
                  </a>
                </li>
                <li>
                  <a
                    href="/labs"
                    onClick={(e) => handleLink(e, '/labs')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    10-Lab Bootcamp
                  </a>
                </li>
                <li>
                  <a
                    href="/learn"
                    onClick={(e) => handleLink(e, '/learn')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Lesson Library
                  </a>
                </li>
                <li>
                  <a
                    href="/tools"
                    onClick={(e) => handleLink(e, '/tools')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Free Quantum Tools
                  </a>
                </li>
                <li>
                  <a
                    href="/tools/quantum-password-checker"
                    onClick={(e) => handleLink(e, '/tools/quantum-password-checker')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Password Quantum Checker
                  </a>
                </li>
                <li>
                  <a
                    href="/tools/openqasm-visualizer"
                    onClick={(e) => handleLink(e, '/tools/openqasm-visualizer')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    OpenQASM Visualizer
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#457B9D]">
                Beginner Guides
              </h3>
              <ul className="space-y-2 text-[#123A57]">
                <li>
                  <a
                    href="/what-is-a-qubit"
                    onClick={(e) => handleLink(e, '/what-is-a-qubit')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    What Is a Qubit?
                  </a>
                </li>
                <li>
                  <a
                    href="/superposition-explained"
                    onClick={(e) => handleLink(e, '/superposition-explained')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Superposition Explained
                  </a>
                </li>
                <li>
                  <a
                    href="/quantum-computing-for-beginners"
                    onClick={(e) => handleLink(e, '/quantum-computing-for-beginners')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    For Beginners Guide
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#457B9D]">
                Schools &amp; Labs
              </h3>
              <ul className="space-y-2 text-[#123A57]">
                <li>
                  <a
                    href="/institutions"
                    onClick={(e) => handleLink(e, '/institutions')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Schools &amp; Institutions
                  </a>
                </li>
                <li>
                  <a
                    href="/quantum-computing-for-schools"
                    onClick={(e) => handleLink(e, '/quantum-computing-for-schools')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    CBSE &amp; ATL Schools
                  </a>
                </li>
                <li>
                  <a
                    href="/online-quantum-circuit-simulator"
                    onClick={(e) => handleLink(e, '/online-quantum-circuit-simulator')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Simulator Guide
                  </a>
                </li>
                <li>
                  <a
                    href="/quantum-computing-project-ideas"
                    onClick={(e) => handleLink(e, '/quantum-computing-project-ideas')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Project Ideas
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
                    href="/careers"
                    onClick={(e) => handleLink(e, '/careers')}
                    className="hover:text-[#457B9D] transition-colors"
                  >
                    Careers &amp; Blog
                  </a>
                </li>
                <li>
                  <a
                    href="/about"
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
          <p>&copy; 2026 QSandbox · Founded by B.P.K. Siddharth</p>
          <p className="font-mono text-[11px] text-[#123A57]/80">
            No install · Works offline · Data stays in your browser
          </p>
          <div className="flex items-center gap-4">
            <a
              href="/accessibility"
              onClick={(e) => handleLink(e, '/accessibility')}
              className="hover:text-[#123A57] underline-offset-2 hover:underline transition-colors"
            >
              Accessibility Statement
            </a>
            <span className="font-mono">qsandbox.in</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
