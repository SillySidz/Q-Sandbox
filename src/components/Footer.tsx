import React from 'react';
import { AppView } from './Navbar';

interface FooterProps {
  onSelectView: (view: AppView) => void;
  onLoadPreset: (presetId: 'superposition' | 'bell' | 'teleportation') => void;
  onLaunchModuleById: (moduleId: number) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectView,
  onLoadPreset,
  onLaunchModuleById,
}) => {
  return (
    <footer className="bg-[#E8F4EB] py-12 text-xs text-[#3B5875]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column with original Q-Sandbox Logo */}
          <div className="lg:col-span-1 space-y-3">
            <button
              type="button"
              onClick={() => onSelectView('simulator')}
              className="flex items-center gap-2 text-left cursor-pointer"
              aria-label="Q-Sandbox Home"
            >
              <img
                src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
                alt="Q-Sandbox Logo"
                className="h-10 w-auto object-contain"
              />
            </button>
            <p className="text-xs text-[#3B5875] leading-relaxed">
              Browser-based visual quantum circuit simulator, curated video masterclasses, and zero-install bootcamp for high school students and CBSE classrooms.
            </p>
          </div>

          {/* Group 1: Simulator Tools */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1D3557]">
              Simulator Tools
            </h3>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onLoadPreset('superposition')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Superposition Circuit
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
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('videos')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Curated Video Masterclass
                </button>
              </li>
            </ul>
          </div>

          {/* Group 2: Student Bootcamp */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1D3557]">
              Student Bootcamp
            </h3>
            <ul className="space-y-2">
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
                  onClick={() => onLaunchModuleById(2)}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Lab 2: Phase Kickback &amp; Rotations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onLaunchModuleById(3)}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Lab 3: Bell States &amp; Entanglement
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onLaunchModuleById(5)}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Lab 5: Portfolio Capstone
                </button>
              </li>
            </ul>
          </div>

          {/* Group 3: School & CBSE Curriculum */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1D3557]">
              School &amp; CBSE Curriculum
            </h3>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('schools')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  CBSE Class 9–12 Quantum Lab
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('schools')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  45-Min Classroom Workshop
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('videos')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Ruled Notes &amp; Transcripts
                </button>
              </li>
            </ul>
          </div>

          {/* Group 4: Post-AI Career Guide */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1D3557]">
              Post-AI Career Guide
            </h3>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('post-ai')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Future Tech Skills After AI Bubble
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('post-ai')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  Quantum Computing vs AI Career
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('post-ai')}
                  className="hover:text-[#1D3557] hover:underline transition-colors cursor-pointer text-left"
                >
                  The 15-Minute Cognitive Gym
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#CFE3E2] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#4A6884]">
          <p>&copy; 2026 Q-Sandbox (q-sandbox1.ai.studio). All rights reserved.</p>
          <p className="font-mono text-[#1D3557]">Client-side Statevector Engine · 2–4 Qubits</p>
        </div>
      </div>
    </footer>
  );
};
