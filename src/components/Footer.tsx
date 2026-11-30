import React from 'react';
import { Instagram, Linkedin } from 'lucide-react';
import { ROUTES, SITE_ORIGIN } from '../lib/routes';
import { INSTAGRAM_URL, LINKEDIN_URL } from './AboutFounderSection';

interface FooterProps {
  onNavigate: (path: string) => void;
  onLoadPreset: (presetId: 'superposition' | 'bell' | 'teleportation') => void;
  onLaunchModuleById: (moduleId: number) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onLoadPreset,
  onLaunchModuleById,
}) => {
  const handleNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#E8F4EB] py-12 text-xs text-[#3B5875]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column with Q-Sandbox Logo */}
          <div className="lg:col-span-1 space-y-3">
            <a
              href={`${SITE_ORIGIN}/`}
              onClick={(e) => handleNav(e, '/')}
              className="inline-flex items-center gap-2 text-left cursor-pointer"
              aria-label="Q-Sandbox Home"
            >
              <img
                src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
                alt="Q-Sandbox Logo"
                className="h-10 w-auto object-contain"
              />
            </a>
            <p className="text-xs text-[#3B5875] leading-relaxed">
              Browser-based visual quantum circuit simulator, curated video masterclasses, and zero-install bootcamp founded by <strong className="text-[#1D3557]">B.P.K. Siddharth</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#CFE3E2] hover:border-[#457B9D] text-[11px] font-semibold text-[#1D3557] transition-colors"
              >
                <Linkedin className="w-3 h-3 text-[#457B9D]" />
                <span>LinkedIn</span>
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#CFE3E2] hover:border-[#457B9D] text-[11px] font-semibold text-[#1D3557] transition-colors"
              >
                <Instagram className="w-3 h-3 text-[#E63946]" />
                <span>@asidic.mp3</span>
              </a>
            </div>
            <p className="font-mono text-[11px] text-[#457B9D]">
              q-sandbox.vercel.app
            </p>
          </div>

          {/* Group 1: Simulator Tools */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1D3557]">
              Simulator Tools
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href={`${SITE_ORIGIN}/simulator/quantum-circuit-drawer`}
                  onClick={(e) => handleNav(e, '/simulator/quantum-circuit-drawer')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer"
                >
                  Online Quantum Circuit Simulator
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onLoadPreset('superposition')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Superposition Circuit Preset
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onLoadPreset('bell')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Bell State Entanglement
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onLoadPreset('teleportation')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Quantum Teleportation
                </button>
              </li>
            </ul>
          </div>

          {/* Group 2: Student Bootcamp */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1D3557]">
              Student Bootcamp &amp; Skills
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href={`${SITE_ORIGIN}/bootcamp/self-paced-quantum-labs`}
                  onClick={(e) => handleNav(e, '/bootcamp/self-paced-quantum-labs')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer"
                >
                  10-Lab Bootcamp &amp; Skills Hub
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onLaunchModuleById(1)}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Lab 1: Superposition &amp; H Gates
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onLaunchModuleById(6)}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Lab 6: Deutsch-Jozsa Oracle
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onLaunchModuleById(10)}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Lab 10: 4Q Quantum Repeater
                </button>
              </li>
            </ul>
          </div>

          {/* Group 3: School & CBSE Curriculum */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1D3557]">
              Lessons &amp; CBSE Schools
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href={`${SITE_ORIGIN}/schools/cbse-quantum-computing-lab`}
                  onClick={(e) => handleNav(e, '/schools/cbse-quantum-computing-lab')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer"
                >
                  CBSE Class 9–12 Quantum Lab
                </a>
              </li>
              <li>
                <a
                  href={`${SITE_ORIGIN}/lessons/quantum-video-masterclass`}
                  onClick={(e) => handleNav(e, '/lessons/quantum-video-masterclass')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer"
                >
                  24-Video Quantum Masterclass
                </a>
              </li>
              <li>
                <a
                  href={`${SITE_ORIGIN}/lessons/quantum-video-masterclass`}
                  onClick={(e) => handleNav(e, '/lessons/quantum-video-masterclass')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer"
                >
                  Ruled Notes &amp; Transcripts
                </a>
              </li>
            </ul>
          </div>

          {/* Group 4: Post-AI Career Guide & Sitemap */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1D3557]">
              Guides &amp; Pages
            </h3>
            <ul className="space-y-2">
              {ROUTES.map((route) => (
                <li key={route.id}>
                  <a
                    href={
                      route.canonicalPath === '/'
                        ? `${SITE_ORIGIN}/`
                        : `${SITE_ORIGIN}${route.canonicalPath}`
                    }
                    onClick={(e) => handleNav(e, route.canonicalPath)}
                    className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer"
                  >
                    {route.navLabel}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#CFE3E2] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#4A6884]">
          <p>&copy; 2026 Q-Sandbox (q-sandbox.vercel.app). All rights reserved.</p>
          <p className="font-mono text-[#1D3557]">Client-side Statevector Engine · 2–4 Qubits</p>
        </div>
      </div>
    </footer>
  );
};
