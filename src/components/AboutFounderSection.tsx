import React from 'react';
import {
  ArrowUpRight,
  Atom,
  BookOpen,
  ExternalLink,
  Instagram,
  Linkedin,
  UserCheck,
} from 'lucide-react';

interface AboutFounderSectionProps {
  compact?: boolean;
  onOpenNewsletter?: () => void;
}

export const LINKEDIN_URL = 'https://www.linkedin.com/in/siddharth-bpk';
export const INSTAGRAM_URL = 'https://www.instagram.com/qsandbox.in/';

export const AboutFounderSection: React.FC<AboutFounderSectionProps> = ({
  compact = false,
  onOpenNewsletter,
}) => {
  return (
    <section
      id="about-founder"
      aria-labelledby="about-founder-heading"
      className={compact ? '' : 'py-12 sm:py-16 border-b border-[#CFE3E2]'}
    >
      <div className={compact ? '' : 'max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8'}>
        <div className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Founder Monogram / Profile Badge */}
          <div className="lg:col-span-4 flex flex-col items-start justify-between gap-5 p-5 sm:p-6 rounded-2xl bg-[#F7FCF9] border border-[#DCECEB]">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#1D3557] text-white flex items-center justify-center font-display font-bold text-xl tracking-tight shrink-0 shadow-xs">
                BS
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#457B9D]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E63946]" aria-hidden="true" />
                  <span>ABOUT ME · FOUNDER</span>
                </span>
                <h2
                  id="about-founder-heading"
                  className="font-display text-xl font-bold text-[#1D3557] leading-snug"
                >
                  B.P.K. Siddharth
                </h2>
                <p className="text-xs font-medium text-[#457B9D]">
                  Founder, Q-Sandbox
                </p>
              </div>
            </div>

            <div className="w-full space-y-2 pt-2 border-t border-[#DCECEB] text-xs text-[#3B5875]">
              <div className="flex items-center gap-2">
                <Atom className="w-4 h-4 text-[#457B9D] shrink-0" />
                <span>Quantum Computing Educator &amp; Builder</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#457B9D] shrink-0" />
                <span>Author, Q-Sandbox Quantum Newsletter</span>
              </div>
            </div>

            {/* Social Connections Row */}
            <div className="w-full flex flex-col sm:flex-row lg:flex-col gap-2.5 pt-1">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs font-semibold transition-colors shadow-2xs"
              >
                <span className="inline-flex items-center gap-2">
                  <Linkedin className="w-4 h-4" />
                  <span>LinkedIn Connections</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#A8DADC]/30 text-[#1D3557] border border-[#CFE3E2] hover:border-[#457B9D] text-xs font-semibold transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-[#E63946]" />
                  <span>Instagram · @qsandbox.in</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[#457B9D]" />
              </a>
            </div>
          </div>

          {/* Right Bio & Vision */}
          <div className="lg:col-span-8 space-y-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
                <UserCheck className="w-3.5 h-3.5" />
                <span>WHY I BUILT Q-SANDBOX</span>
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3557] leading-snug">
                Making Quantum Mechanics &amp; Circuit Logic Visual for Every Student
              </h3>
            </div>

            <div className="space-y-3 text-sm text-[#3B5875] leading-relaxed">
              <p>
                Hi, I’m <strong className="text-[#1D3557]">B.P.K. Siddharth</strong>, the founder of <strong className="text-[#1D3557]">Q-Sandbox</strong>. I created this platform so high schoolers, CBSE classrooms, and self-learners can experiment with superposition, phase interference, entanglement, and quantum algorithms directly in their browser—before ever needing complex setup or heavyweight code.
              </p>
              <p>
                Alongside building Q-Sandbox’s interactive statevector workbench and 10-lab assessment curriculum, I write the <strong className="text-[#1D3557]">Q-Sandbox Quantum Careers &amp; Research Newsletter</strong> to help students map out real future opportunities across quantum mechanics, hardware physics, and quantum computing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-[#F7FCF9] border border-[#DCECEB]">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#457B9D] block">
                  Platform Focus
                </span>
                <span className="text-xs font-semibold text-[#1D3557] mt-1 block">
                  Browser Quantum Simulator &amp; 10 Verified Labs
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F7FCF9] border border-[#DCECEB]">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#457B9D] block">
                  LinkedIn Profile
                </span>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#457B9D] hover:text-[#1D3557] hover:underline mt-1 block truncate"
                >
                  linkedin.com/in/siddharth-bpk
                </a>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F7FCF9] border border-[#DCECEB]">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#457B9D] block">
                  Instagram Page
                </span>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#457B9D] hover:text-[#1D3557] hover:underline mt-1 block truncate"
                >
                  @qsandbox.in
                </a>
              </div>
            </div>

            {onOpenNewsletter && (
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenNewsletter}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#A8DADC]/45 hover:bg-[#A8DADC]/70 border border-[#457B9D]/30 text-xs font-semibold text-[#1D3557] transition-colors cursor-pointer"
                >
                  <span>Read Newsletter Written by B.P.K. Siddharth</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
