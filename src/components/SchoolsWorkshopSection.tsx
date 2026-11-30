import React from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  GraduationCap,
  Laptop,
  School,
  Users,
} from 'lucide-react';
import { SITE_ORIGIN } from '../lib/routes';

interface SchoolsWorkshopSectionProps {
  onLaunchClassroomDemo: () => void;
  onNavigate: (path: string) => void;
}

const LESSON_TIMELINE = [
  {
    step: '00–10 min',
    title: 'Classical Bits vs. Superposition Coins',
    desc: 'Teachers open Q-Sandbox directly on classroom projectors or student Chromebooks with zero logins. Students compare binary switches against a spinning coin.',
  },
  {
    step: '10–25 min',
    title: 'Interactive Hadamard & Pauli Gate Lab',
    desc: 'Students place H, X, and Z gates on q[0], watching the live Bloch sphere arrow rotate from |0⟩ to |+⟩ and testing 1,000 Monte Carlo shots.',
  },
  {
    step: '25–38 min',
    title: 'Bell-State Quantum Entanglement Demo',
    desc: 'Pair H and CNOT gates across 2 qubits to observe correlated |00⟩ and |11⟩ outcomes—showing quantum linkage without advanced linear algebra.',
  },
  {
    step: '38–45 min',
    title: 'CBSE Physics Debrief & Self-Paced Lab Test',
    desc: 'Connect probability amplitudes to Class 9–12 wave optics and encourage students to verify Module 1–5 tests for their own Device Credential Certificate.',
  },
];

export const SchoolsWorkshopSection: React.FC<SchoolsWorkshopSectionProps> = ({
  onLaunchClassroomDemo,
  onNavigate,
}) => {
  return (
    <section
      aria-labelledby="schools-page-heading"
      className="py-10 sm:py-14 border-b border-[#CFE3E2]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Hero Header */}
        <div className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-10 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
              <School className="w-3.5 h-3.5 text-[#457B9D]" />
              CLASSROOM-READY INFRASTRUCTURE · CBSE CLASS 9 TO 12
            </span>

            <h1
              id="schools-page-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D3557] leading-tight"
            >
              Quantum Computing Lab for CBSE Students &amp; Turnkey School Workshops
            </h1>

            <p className="text-sm sm:text-base text-[#3B5875] leading-relaxed max-w-3xl">
              Designed specifically for quantum computing for high school students and teachers who want intuition before heavy linear algebra. Deploy an instant quantum computing lab for CBSE students on any school computer—no Python setup, pip installs, or cloud queues.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onLaunchClassroomDemo}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <span>Launch 45-Min Class Demo in Simulator</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <a
                href={`${SITE_ORIGIN}/lessons/quantum-video-masterclass`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/lessons/quantum-video-masterclass');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#F7FCF9] hover:bg-[#A8DADC]/35 text-[#1D3557] border border-[#CFE3E2] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#457B9D]" />
                <span>View Ruled Notes &amp; Videos</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#F7FCF9] border border-[#D6E9E8] rounded-xl p-5 space-y-3.5 text-xs">
            <div className="font-mono font-bold uppercase tracking-wider text-[#1D3557] border-b border-[#CFE3E2] pb-2">
              School Deployment Specs
            </div>
            <div className="flex items-start gap-2.5">
              <Laptop className="w-4 h-4 text-[#457B9D] shrink-0 mt-0.5" />
              <span className="text-[#2B4666]">
                Runs 100% locally in Chrome, Edge, or Safari on school Chromebooks and lab PCs.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Users className="w-4 h-4 text-[#457B9D] shrink-0 mt-0.5" />
              <span className="text-[#2B4666]">
                Each student workstation saves independent test progress and earns its own Device Credential.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <GraduationCap className="w-4 h-4 text-[#457B9D] shrink-0 mt-0.5" />
              <span className="text-[#2B4666]">
                Structured modules tailored for Class 9–12 Physics, Computer Science, and ATL labs.
              </span>
            </div>
          </div>
        </div>

        {/* 45-Minute Turnkey Workshop Plan */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1D3557]">
              45-Minute Classroom Workshop Schedule
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#457B9D]">
              <Clock className="w-3.5 h-3.5" />
              <span>Single Physics Period</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {LESSON_TIMELINE.map((block) => (
              <div
                key={block.step}
                className="bg-white border border-[#CFE3E2] rounded-2xl p-5 shadow-2xs space-y-2.5"
              >
                <span className="inline-block font-mono text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#A8DADC]/45 text-[#1D3557]">
                  {block.step}
                </span>
                <h3 className="font-display text-base font-bold text-[#1D3557]">
                  {block.title}
                </h3>
                <p className="text-xs text-[#3B5875] leading-relaxed">{block.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
