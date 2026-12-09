import React from 'react';

/**
 * Beginner-friendly Level 0 -> Level 8 curriculum structure.
 * Keeps technical terms (Hadamard, Pauli-X/Z, Phase S, Measurement Dilemma)
 * as subtle tooltips / secondary subtitles rather than intimidating headlines.
 */
export interface BeginnerLevelNode {
  level: number;
  friendlyTitle: string;
  shortHook: string;
  outcome: string;
  duration: string;
  technicalHint: string;
  sketchKey:
    | 'first_contact'
    | 'coin_vs_qubit'
    | 'superposition'
    | 'measurement'
    | 'interference'
    | 'gates'
    | 'circuits'
    | 'open_lab'
    | 'capstone';
  recommendedRoute: '/basics' | '/learn' | '/studio' | '/labs';
}

export const BEGINNER_LEVEL_PATH: BeginnerLevelNode[] = [
  {
    level: 0,
    friendlyTitle: 'First Contact',
    shortHook: 'What even is quantum computing?',
    outcome: 'See how quantum beats brute force with everyday analogies.',
    duration: '5 min',
    technicalHint: 'Conceptual Foundation · Zero prior knowledge needed',
    sketchKey: 'first_contact',
    recommendedRoute: '/basics',
  },
  {
    level: 1,
    friendlyTitle: 'Bits vs Qubits',
    shortHook: 'The switch and the spinning coin.',
    outcome: 'Compare fixed 0/1 switches against spinning qubits.',
    duration: '15 min',
    technicalHint: 'Statevector |ψ⟩ = a|0⟩ + b|1⟩ & Normalization',
    sketchKey: 'coin_vs_qubit',
    recommendedRoute: '/learn',
  },
  {
    level: 2,
    friendlyTitle: 'Superposition',
    shortHook: 'A qubit can hold many possibilities.',
    outcome: 'Split a qubit evenly and run 1,000-shot probability tests.',
    duration: '20 min',
    technicalHint: 'Hadamard Gate (H) & Law of Large Numbers',
    sketchKey: 'superposition',
    recommendedRoute: '/learn',
  },
  {
    level: 3,
    friendlyTitle: 'Measurement',
    shortHook: 'Looking gives one clear answer.',
    outcome: 'Watch a spinning probability wave snap to 0 or 1.',
    duration: '20 min',
    technicalHint: 'Pauli-X (Bit Flip) & Pauli-Z (Phase Flip)',
    sketchKey: 'measurement',
    recommendedRoute: '/learn',
  },
  {
    level: 4,
    friendlyTitle: 'Interference',
    shortHook: 'Waves cancel and amplify answers.',
    outcome: 'Cancel wrong answers out using aligned and opposite ripples.',
    duration: '25 min',
    technicalHint: 'Constructive & Destructive Quantum Interference',
    sketchKey: 'interference',
    recommendedRoute: '/learn',
  },
  {
    level: 5,
    friendlyTitle: 'Gates',
    shortHook: 'Tiny instructions for steering qubits.',
    outcome: 'Spin phase rotations to steer outcomes deterministically.',
    duration: '30 min',
    technicalHint: 'S Phase Rotation & Meyer-David Quantum Coin Game',
    sketchKey: 'gates',
    recommendedRoute: '/learn',
  },
  {
    level: 6,
    friendlyTitle: 'Circuits',
    shortHook: 'Build sequences with quantum LEGO.',
    outcome: 'Notice why instruction order and mid-wire checks matter.',
    duration: '30 min',
    technicalHint: 'Non-Commutative Gates & Measurement Dilemma',
    sketchKey: 'circuits',
    recommendedRoute: '/learn',
  },
  {
    level: 7,
    friendlyTitle: 'Open Lab',
    shortHook: 'Try multi-qubit wires in Studio.',
    outcome: 'Link two wires together and rotate 3D Bloch spheres.',
    duration: '35 min',
    technicalHint: 'Multi-Gate Circuit Drawer & Bell Entanglement',
    sketchKey: 'open_lab',
    recommendedRoute: '/studio',
  },
  {
    level: 8,
    friendlyTitle: 'Capstone',
    shortHook: 'Solve a mission and earn a certificate.',
    outcome: 'Verify circuit tests to unlock your printable Device Credential.',
    duration: '40 min',
    technicalHint: '10-Lab Bootcamp Assessment & Credential Seal',
    sketchKey: 'capstone',
    recommendedRoute: '/labs',
  },
];

export interface GlossaryEntry {
  term: string;
  plainTitle: string;
  definition: string;
  analogy: string;
}

export const PLAIN_ENGLISH_GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Qubit',
    plainTitle: 'Spinning Coin Bit',
    definition: 'The basic unit of quantum information that holds amplitudes for both 0 and 1.',
    analogy: 'Like a spinning coin before your hand catches it flat.',
  },
  {
    term: 'Superposition',
    plainTitle: 'Balanced Possibilities',
    definition: 'A combined state holding weighted chances for multiple outcomes simultaneously.',
    analogy: 'Like a musical chord blending two notes into one wave.',
  },
  {
    term: 'Entanglement',
    plainTitle: 'Linked Twin Coins',
    definition: 'A shared bond between qubits so measuring one immediately fixes the other.',
    analogy: 'Twin boxes that always show matching numbers when opened anywhere.',
  },
  {
    term: 'Gate',
    plainTitle: 'Quantum Instruction Block',
    definition: 'A reversible rotation applied to one or more qubits along a circuit wire.',
    analogy: 'Like a LEGO instruction tile changing the spin direction of a qubit.',
  },
  {
    term: 'Phase',
    plainTitle: 'Hidden Wave Timing',
    definition: 'The internal angle of a probability wave that controls whether waves add or cancel.',
    analogy: 'Like pushing a swing in sync (boost) versus out of sync (stop).',
  },
  {
    term: 'Measurement',
    plainTitle: 'Catch & Readout',
    definition: 'Observing a qubit so its spinning wave settles permanently into a single 0 or 1.',
    analogy: 'Snapping a photo of a spinning top — you see one clear side.',
  },
];

export const LessonThumbnailSvg: React.FC<{
  sketchKey: BeginnerLevelNode['sketchKey'];
  className?: string;
}> = ({ sketchKey, className = 'w-full h-full' }) => {
  return (
    <svg
      viewBox="0 0 240 135"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`thumbBg-${sketchKey}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F6FBF8" />
          <stop offset="65%" stopColor="#E6F4F3" />
          <stop offset="100%" stopColor="#A8DADC" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`thumbBgDark-${sketchKey}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0B1826" />
          <stop offset="65%" stopColor="#112436" />
          <stop offset="100%" stopColor="#193A52" />
        </linearGradient>
      </defs>
      <rect
        width="240"
        height="135"
        rx="12"
        className={`fill-[url(#thumbBg-${sketchKey})] dark:fill-[url(#thumbBgDark-${sketchKey})]`}
      />

      {/* Subtle blueprint grid */}
      <line x1="24" y1="67.5" x2="216" y2="67.5" className="stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="195" cy="28" r="18" fill="none" className="stroke-[#C7A66A] dark:stroke-[#DFBF84]" strokeOpacity="0.28" strokeWidth="1" />

      {sketchKey === 'first_contact' && (
        <g>
          <rect x="44" y="47" width="40" height="40" rx="10" className="fill-white dark:fill-[#13283B] stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeWidth="1.5" />
          <text x="64" y="73" textAnchor="middle" className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-sm font-bold">0/1</text>
          <path d="M 94 67.5 L 136 67.5" className="stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="168" cy="67.5" r="24" className="fill-[#A8DADC] dark:fill-[#193A52] stroke-[#123A57] dark:stroke-[#7FD1D8]" fillOpacity="0.45" strokeWidth="1.8" />
          <ellipse cx="168" cy="67.5" rx="24" ry="8" fill="none" className="stroke-[#C7A66A] dark:stroke-[#DFBF84]" strokeWidth="1.5" />
        </g>
      )}

      {sketchKey === 'coin_vs_qubit' && (
        <g>
          <rect x="40" y="45" width="44" height="44" rx="10" className="fill-[#123A57] dark:fill-[#2F6F95]" />
          <text x="62" y="73" textAnchor="middle" className="fill-white font-mono text-sm font-bold">0 | 1</text>
          <circle cx="165" cy="67.5" r="26" className="fill-white dark:fill-[#13283B] stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="2" />
          <ellipse cx="165" cy="67.5" rx="26" ry="9" fill="none" className="stroke-[#457B9D] dark:stroke-[#9CC3D5]" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="165" cy="41.5" r="4" className="fill-[#C7A66A] dark:fill-[#DFBF84]" />
        </g>
      )}

      {sketchKey === 'superposition' && (
        <g>
          <line x1="36" y1="67.5" x2="204" y2="67.5" className="stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="2" />
          <rect x="94" y="45" width="44" height="44" rx="12" className="fill-[#A8DADC] dark:fill-[#193A52] stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="2" />
          <text x="116" y="73" textAnchor="middle" className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-base font-bold">H</text>
          <text x="174" y="54" textAnchor="middle" className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-[10px] font-bold">50%</text>
          <text x="174" y="88" textAnchor="middle" className="fill-[#457B9D] dark:fill-[#9CC3D5] font-mono text-[10px] font-bold">50%</text>
        </g>
      )}

      {sketchKey === 'measurement' && (
        <g>
          <rect x="52" y="72" width="36" height="34" rx="6" className="fill-[#123A57] dark:fill-[#2F6F95]" />
          <rect x="102" y="44" width="36" height="62" rx="6" className="fill-[#457B9D] dark:fill-[#5CBAC4]" />
          <rect x="152" y="62" width="36" height="44" rx="6" className="fill-[#A8DADC] dark:fill-[#193A52] stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="1.5" />
          <circle cx="120" cy="28" r="6" className="fill-[#C7A66A] dark:fill-[#DFBF84]" />
        </g>
      )}

      {sketchKey === 'interference' && (
        <g fill="none" strokeLinecap="round">
          <path d="M 32 67 Q 58 32 84 67 T 136 67 T 188 67" className="stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="2.8" />
          <path d="M 32 67 Q 58 102 84 67 T 136 67 T 188 67" className="stroke-[#E63946] dark:stroke-[#F26D78]" strokeOpacity="0.65" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="32" y1="67.5" x2="208" y2="67.5" className="stroke-[#C7A66A] dark:stroke-[#DFBF84]" strokeWidth="2" />
        </g>
      )}

      {sketchKey === 'gates' && (
        <g>
          <line x1="32" y1="67.5" x2="208" y2="67.5" className="stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="2" />
          <rect x="52" y="47" width="38" height="40" rx="10" className="fill-[#A8DADC] dark:fill-[#193A52] stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="1.8" />
          <text x="71" y="72" textAnchor="middle" className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-sm font-bold">H</text>
          <rect x="106" y="47" width="38" height="40" rx="10" className="fill-[#123A57] dark:fill-[#2F6F95]" />
          <text x="125" y="72" textAnchor="middle" className="fill-white font-mono text-sm font-bold">S</text>
          <rect x="160" y="47" width="38" height="40" rx="10" className="fill-white dark:fill-[#2A2413] stroke-[#C7A66A] dark:stroke-[#DFBF84]" strokeWidth="2" />
          <text x="179" y="72" textAnchor="middle" className="fill-[#123A57] dark:fill-[#FFE7A8] font-mono text-sm font-bold">M</text>
        </g>
      )}

      {sketchKey === 'circuits' && (
        <g>
          <line x1="34" y1="48" x2="206" y2="48" className="stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="1.8" />
          <line x1="34" y1="88" x2="206" y2="88" className="stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="1.8" />
          <rect x="64" y="34" width="28" height="28" rx="8" className="fill-[#A8DADC] dark:fill-[#193A52] stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="1.5" />
          <text x="78" y="53" textAnchor="middle" className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-xs font-bold">H</text>
          <line x1="138" y1="48" x2="138" y2="88" className="stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="2" />
          <circle cx="138" cy="48" r="7" className="fill-[#123A57] dark:fill-[#7FD1D8]" />
          <circle cx="138" cy="88" r="10" className="fill-white dark:fill-[#193A52] stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="2" />
          <text x="138" y="92" textAnchor="middle" className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-xs font-bold">+</text>
        </g>
      )}

      {sketchKey === 'open_lab' && (
        <g>
          <circle cx="88" cy="67.5" r="32" className="fill-white dark:fill-[#13283B] stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="1.5" />
          <ellipse cx="88" cy="67.5" rx="32" ry="10" fill="none" className="stroke-[#A8DADC] dark:stroke-[#5CBAC4]" strokeWidth="1.5" />
          <line x1="88" y1="67.5" x2="112" y2="46" className="stroke-[#123A57] dark:stroke-[#EBF5F7]" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="112" cy="46" r="4" className="fill-[#C7A66A] dark:fill-[#DFBF84]" />
          <rect x="142" y="42" width="58" height="50" rx="10" className="fill-white dark:fill-[#13283B] stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeWidth="1.5" />
          <rect x="152" y="56" width="38" height="6" rx="3" className="fill-[#123A57] dark:fill-[#7FD1D8]" />
          <rect x="152" y="68" width="26" height="6" rx="3" className="fill-[#457B9D] dark:fill-[#9CC3D5]" />
        </g>
      )}

      {sketchKey === 'capstone' && (
        <g>
          <circle cx="120" cy="64" r="32" className="fill-white dark:fill-[#13283B] stroke-[#C7A66A] dark:stroke-[#DFBF84]" strokeWidth="2.5" />
          <circle cx="120" cy="64" r="24" fill="none" className="stroke-[#A8DADC] dark:stroke-[#7FD1D8]" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M 108 64 L 116 72 L 134 54" fill="none" className="stroke-[#123A57] dark:stroke-[#FFE7A8]" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

export const ClassroomLabSvg: React.FC<{ className?: string }> = ({
  className = 'w-full h-auto',
}) => (
  <svg viewBox="0 0 360 220" className={className} role="img" aria-label="Q-Sandbox interactive classroom demonstration illustration">
    <defs>
      <linearGradient id="classroomBoardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E6F4F3" />
      </linearGradient>
      <linearGradient id="classroomBoardGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0F2030" />
        <stop offset="100%" stopColor="#13283B" />
      </linearGradient>
    </defs>
    <rect x="12" y="16" width="336" height="188" rx="22" className="fill-[url(#classroomBoardGrad)] dark:fill-[url(#classroomBoardGradDark)] stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeWidth="1.5" />
    {/* Top Browser Bar */}
    <circle cx="34" cy="36" r="4" className="fill-[#A8DADC] dark:fill-[#7FD1D8]" />
    <circle cx="48" cy="36" r="4" className="fill-[#CFE3E2] dark:fill-[#2F6F95]" />
    <circle cx="62" cy="36" r="4" className="fill-[#C7A66A] dark:fill-[#DFBF84]" />
    <line x1="26" y1="50" x2="334" y2="50" className="stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeWidth="1" />

    {/* Classroom Projector Circuit Wires */}
    <text x="34" y="88" className="fill-[#457B9D] dark:fill-[#9CC3D5] font-mono text-[11px] font-semibold">q[0]</text>
    <line x1="68" y1="84" x2="215" y2="84" className="stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="1.8" />
    <text x="34" y="136" className="fill-[#457B9D] dark:fill-[#9CC3D5] font-mono text-[11px] font-semibold">q[1]</text>
    <line x1="68" y1="132" x2="215" y2="132" className="stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="1.8" />

    <rect x="92" y="68" width="32" height="32" rx="9" className="fill-[#A8DADC] dark:fill-[#193A52] stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="1.6" />
    <text x="108" y="89" textAnchor="middle" className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-xs font-bold">H</text>

    <line x1="162" y1="84" x2="162" y2="132" className="stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="2" />
    <circle cx="162" cy="84" r="7" className="fill-[#123A57] dark:fill-[#7FD1D8]" />
    <circle cx="162" cy="132" r="10" className="fill-white dark:fill-[#193A52] stroke-[#123A57] dark:stroke-[#7FD1D8]" strokeWidth="2" />
    <text x="162" y="136" textAnchor="middle" className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-xs font-bold">+</text>

    {/* Mini Bloch Sphere Readout */}
    <circle cx="282" cy="108" r="38" className="fill-[#F6FBF8] dark:fill-[#0B1826] stroke-[#457B9D] dark:stroke-[#7FD1D8]" strokeWidth="1.5" />
    <ellipse cx="282" cy="108" rx="38" ry="12" fill="none" className="stroke-[#A8DADC] dark:stroke-[#5CBAC4]" strokeWidth="1.5" strokeDasharray="3 3" />
    <line x1="282" y1="108" x2="306" y2="82" className="stroke-[#123A57] dark:stroke-[#EBF5F7]" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="306" cy="82" r="4.5" fill="#C7A66A" className="stroke-white dark:stroke-[#0B1826]" strokeWidth="1.5" />

    {/* Footer Status Bar inside SVG */}
    <rect x="34" y="164" width="292" height="24" rx="8" className="fill-white dark:fill-[#0B1826] stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeWidth="1" />
    <text x="48" y="180" className="fill-[#123A57] dark:fill-[#EBF5F7] font-mono text-[10px] font-semibold">Bell State Live · |00⟩ 50% · |11⟩ 50%</text>
  </svg>
);
