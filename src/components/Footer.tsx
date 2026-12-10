import React from 'react';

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
    <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
      <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl space-y-gutter-lg">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-start">
          {/* Brand Attribution */}
          <div className="md:col-span-5 space-y-gutter-sm">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center gap-2.5 whitespace-nowrap"
            >
              <img
                src="/qsandbox-favicon.png"
                alt="QSandbox"
                width={28}
                height={28}
                loading="lazy"
                className="w-7 h-7 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant"
              />
              <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                QSandbox
              </span>
            </a>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
              Visual quantum circuit simulator for curious learners, schools, and colleges by B P K Siddharth.
            </p>
            <div className="flex items-center gap-gutter-md pt-1">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="B P K Siddharth on LinkedIn"
                className="font-label text-label-md text-light-secondary dark:text-pastel-sky hover:underline"
              >
                LinkedIn
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="@qsandbox.in on Instagram"
                className="font-label text-label-md text-light-secondary dark:text-pastel-coral hover:underline"
              >
                @qsandbox.in
              </a>
            </div>
          </div>

          {/* Clean 3-Column Site Links */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-gutter-lg">
            <div className="space-y-2">
              <h3 className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-mint">
                Learn &amp; Simulate
              </h3>
              <ul className="space-y-1.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                <li>
                  <a href="/basics" onClick={(e) => handleLink(e, '/basics')} className="hover:underline">
                    Level 0 Basics
                  </a>
                </li>
                <li>
                  <a href="/studio" onClick={(e) => handleLink(e, '/studio')} className="hover:underline">
                    Circuit Studio
                  </a>
                </li>
                <li>
                  <a href="/labs" onClick={(e) => handleLink(e, '/labs')} className="hover:underline">
                    10-Lab Bootcamp
                  </a>
                </li>
                <li>
                  <a href="/learn" onClick={(e) => handleLink(e, '/learn')} className="hover:underline">
                    Lesson Library
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-sky">
                Tools &amp; Guides
              </h3>
              <ul className="space-y-1.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                <li>
                  <a href="/tools" onClick={(e) => handleLink(e, '/tools')} className="hover:underline">
                    Free Quantum Tools
                  </a>
                </li>
                <li>
                  <a
                    href="/quantum-computing-for-beginners"
                    onClick={(e) => handleLink(e, '/quantum-computing-for-beginners')}
                    className="hover:underline"
                  >
                    Beginner Guides
                  </a>
                </li>
                <li>
                  <a href="/institutions" onClick={(e) => handleLink(e, '/institutions')} className="hover:underline">
                    Schools &amp; CBSE
                  </a>
                </li>
                <li>
                  <a
                    href="/quantum-computing-project-ideas"
                    onClick={(e) => handleLink(e, '/quantum-computing-project-ideas')}
                    className="hover:underline"
                  >
                    Project Ideas
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-lilac">
                Workspace &amp; About
              </h3>
              <ul className="space-y-1.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                <li>
                  <a href="/profile" onClick={(e) => handleLink(e, '/profile')} className="hover:underline">
                    Profile &amp; Stats
                  </a>
                </li>
                <li>
                  <a href="/careers" onClick={(e) => handleLink(e, '/careers')} className="hover:underline">
                    Careers &amp; Blog
                  </a>
                </li>
                <li>
                  <a href="/about" onClick={(e) => handleLink(e, '/about')} className="hover:underline">
                    About Founder
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row items-center justify-between gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <p className="font-body text-body-sm">&copy; 2026 QSandbox · Founded by B P K Siddharth</p>
          <div className="flex items-center gap-gutter-md">
            <a
              href="/accessibility"
              onClick={(e) => handleLink(e, '/accessibility')}
              className="font-body text-body-sm hover:underline"
            >
              Accessibility
            </a>
            <span className="font-mono text-mono-sm">qsandbox.in</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
