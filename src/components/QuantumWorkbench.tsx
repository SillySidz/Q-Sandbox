import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  HelpCircle,
  Layers,
  Lightbulb,
  Pause,
  Play,
  Sliders,
  SkipForward,
  Target,
  Trash2,
  Video,
  X,
  Zap,
} from 'lucide-react';
import {
  BootcampModule,
  BootcampVerificationResult,
  CircuitGrid,
  MAX_STEPS,
  WORKBENCH_GATES,
  WorkbenchGateType,
  createEmptyGrid,
  evaluateCircuitSteps,
  getLastActiveStep,
  runMonteCarloShots,
} from '../lib/quantumEngine';
import { BlochSphereSVG } from './BlochSphereSVG';

interface QuantumWorkbenchProps {
  compactHero?: boolean;
  numQubits: number;
  grid: CircuitGrid;
  inspectQubit: number;
  activeBannerMessage: string | null;
  activeTestModule: BootcampModule | null;
  isCurrentTestPassed: boolean;
  isCurrentAnswerRevealed: boolean;
  testFeedback: BootcampVerificationResult | null;
  allTestsCompleted: boolean;
  onChangeNumQubits: (count: number) => void;
  onChangeGrid: (next: CircuitGrid) => void;
  onChangeInspectQubit: (q: number) => void;
  onLoadPreset: (presetId: 'superposition' | 'bell' | 'teleportation') => void;
  onVerifyTest: () => void;
  onGiveUpTest: () => void;
  onApplyTestSolution: () => void;
  onExitTest: () => void;
  onOpenCertificate: () => void;
  onJumpToVideos: () => void;
  onJumpToBootcamp: () => void;
  onJumpToBasics?: () => void;
}

export const QuantumWorkbench: React.FC<QuantumWorkbenchProps> = ({
  compactHero = false,
  numQubits,
  grid,
  inspectQubit,
  activeBannerMessage,
  activeTestModule,
  isCurrentTestPassed,
  isCurrentAnswerRevealed,
  testFeedback,
  allTestsCompleted,
  onChangeNumQubits,
  onChangeGrid,
  onChangeInspectQubit,
  onLoadPreset,
  onVerifyTest,
  onGiveUpTest,
  onApplyTestSolution,
  onExitTest,
  onOpenCertificate,
  onJumpToVideos,
  onJumpToBootcamp,
  onJumpToBasics,
}) => {
  const [selectedGate, setSelectedGate] = useState<WorkbenchGateType>('H');
  const [hoveredGate, setHoveredGate] = useState<WorkbenchGateType | null>(null);
  const [dragTargetCell, setDragTargetCell] = useState<{ q: number; s: number } | null>(null);

  const [stepCursor, setStepCursor] = useState<number | null>(null);
  const [isSteppingPlay, setIsSteppingPlay] = useState<boolean>(false);

  const [shotResults, setShotResults] = useState<{
    counts: Record<string, number>;
    lastCollapsedLabel: string;
    totalShots: number;
  } | null>(null);

  const snapshots = useMemo(() => evaluateCircuitSteps(grid, numQubits), [grid, numQubits]);
  const lastActiveStep = useMemo(() => getLastActiveStep(grid), [grid]);

  useEffect(() => {
    setStepCursor(null);
    setIsSteppingPlay(false);
    setShotResults(null);
  }, [grid, numQubits]);

  useEffect(() => {
    if (!isSteppingPlay) return;
    const maxStep = Math.max(0, lastActiveStep);
    const timer = setInterval(() => {
      setStepCursor((prev) => {
        const current = prev === null ? -1 : prev;
        if (current >= maxStep) {
          setIsSteppingPlay(false);
          return null;
        }
        return current + 1;
      });
    }, 650);
    return () => clearInterval(timer);
  }, [isSteppingPlay, lastActiveStep]);

  const effectiveSnapshotIdx =
    stepCursor === null
      ? Math.max(0, lastActiveStep + 1)
      : Math.min(snapshots.length - 1, Math.max(0, stepCursor + 1));

  const activeSnapshot = snapshots[effectiveSnapshotIdx] || snapshots[snapshots.length - 1];
  const activeBloch =
    activeSnapshot.blochVectors[inspectQubit] || activeSnapshot.blochVectors[0];

  const activeGateInfo =
    WORKBENCH_GATES.find((g) => g.type === (hoveredGate || selectedGate)) || WORKBENCH_GATES[0];

  const displayedProbabilities = useMemo(() => {
    if (numQubits <= 2) return activeSnapshot.probabilities;
    const nonZero = activeSnapshot.probabilities.filter((p) => p.probability > 0.001);
    if (nonZero.length >= 4) return nonZero.slice(0, 8);
    const seen = new Set(nonZero.map((p) => p.label));
    const padded = [...nonZero];
    for (const p of activeSnapshot.probabilities) {
      if (!seen.has(p.label)) {
        padded.push(p);
      }
      if (padded.length >= 6) break;
    }
    return padded;
  }, [activeSnapshot.probabilities, numQubits]);

  const placeGateAt = (q: number, s: number, gateType: WorkbenchGateType) => {
    const next = grid.map((row) => row.map((c) => (c ? { ...c } : null)));
    if (gateType === 'CNOT') {
      const defaultTarget = q + 1 < numQubits ? q + 1 : q - 1 >= 0 ? q - 1 : 0;
      next[q][s] = { type: 'CNOT', targetQubit: defaultTarget };
      if (next[defaultTarget]?.[s]) {
        next[defaultTarget][s] = null;
      }
    } else {
      next[q][s] = { type: gateType };
    }
    onChangeGrid(next);
  };

  const removeGateAt = (q: number, s: number) => {
    const next = grid.map((row) => row.map((c) => (c ? { ...c } : null)));
    next[q][s] = null;
    onChangeGrid(next);
  };

  const cycleCnotTarget = (q: number, s: number) => {
    const cell = grid[q]?.[s];
    if (!cell || cell.type !== 'CNOT' || numQubits < 2) return;
    const currentTarget = cell.targetQubit ?? (q + 1 < numQubits ? q + 1 : 0);
    let nextTarget = (currentTarget + 1) % numQubits;
    if (nextTarget === q) {
      nextTarget = (nextTarget + 1) % numQubits;
    }
    const next = grid.map((row) => row.map((c) => (c ? { ...c } : null)));
    next[q][s] = { type: 'CNOT', targetQubit: nextTarget };
    if (next[nextTarget]?.[s]) {
      next[nextTarget][s] = null;
    }
    onChangeGrid(next);
  };

  const handleQuickAppend = (gateType: WorkbenchGateType) => {
    setSelectedGate(gateType);
    for (let s = 0; s < MAX_STEPS; s++) {
      const isTargetedByCnot = grid.some(
        (row, otherQ) =>
          otherQ !== inspectQubit &&
          row[s]?.type === 'CNOT' &&
          row[s]?.targetQubit === inspectQubit
      );
      if (!grid[inspectQubit]?.[s] && !isTargetedByCnot) {
        placeGateAt(inspectQubit, s, gateType);
        return;
      }
    }
  };

  const handleRunShots = () => {
    const res = runMonteCarloShots(activeSnapshot.probabilities, 1000);
    setShotResults({
      counts: res.counts,
      lastCollapsedLabel: res.lastCollapsedLabel,
      totalShots: 1000,
    });
  };

  const handleClear = () => {
    onChangeGrid(createEmptyGrid(numQubits));
    setShotResults(null);
    setStepCursor(null);
  };

  const handleStepPrev = () => {
    setIsSteppingPlay(false);
    setStepCursor((prev) => {
      if (prev === null) return Math.max(-1, lastActiveStep - 1);
      return Math.max(-1, prev - 1);
    });
  };

  const handleStepNext = () => {
    setIsSteppingPlay(false);
    setStepCursor((prev) => {
      if (prev === null) return -1;
      if (prev >= lastActiveStep) return null;
      return prev + 1;
    });
  };

  const handleTogglePlay = () => {
    if (isSteppingPlay) {
      setIsSteppingPlay(false);
      return;
    }
    if (stepCursor === null || stepCursor >= lastActiveStep) {
      setStepCursor(-1);
    }
    setIsSteppingPlay(true);
  };

  const scrollToWorkbench = () => {
    const el = document.getElementById('workbench');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="simulator"
      aria-labelledby="simulator-heading"
      className={`${compactHero ? 'pt-6 sm:pt-8 pb-12' : 'pt-8 sm:pt-12 pb-14'} border-b border-[#CFE3E2]`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {compactHero ? (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D6E9E8] pb-5">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#457B9D]/30 bg-[#A8DADC]/35 text-[11px] font-mono font-semibold tracking-wider text-[#1D3557]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E63946]" aria-hidden="true" />
                <span>ONLINE QUANTUM CIRCUIT SIMULATOR • 2–4 QUBITS</span>
              </div>
              <h1
                id="simulator-heading"
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3557]"
              >
                Quantum Circuit Drawer &amp; 3D Bloch Sphere Workbench
              </h1>
              <p className="text-xs sm:text-sm text-[#3B5875] leading-relaxed">
                Drag and drop quantum logic gates onto live qubit wires, step forward column by column, and sample 1,000 Monte Carlo shots directly in your browser.
              </p>
            </div>

            <button
              type="button"
              onClick={onJumpToBootcamp}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-[#A8DADC]/30 text-[#1D3557] border border-[#CFE3E2] text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>Open 10-Lab Bootcamp Tests &rarr;</span>
            </button>
          </div>
        ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              {/* Eyebrow Badge with ultra-subtle red accent dot */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#457B9D]/30 bg-[#A8DADC]/35 text-[11px] font-mono font-semibold tracking-wider text-[#1D3557]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E63946]" aria-hidden="true" />
                <span>ZERO-INSTALL • REAL-TIME STATEVECTOR ENGINE</span>
              </div>

              <h1
                id="simulator-heading"
                className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-[#1D3557] leading-[1.12] [text-wrap:balance]"
              >
                The Browser-Based{' '}
                <span className="text-[#457B9D] underline decoration-[#A8DADC] decoration-4 underline-offset-4">
                  Quantum Circuit Simulator
                </span>{' '}
                Built for Students
              </h1>

              <div className="space-y-3 max-w-3xl">
                <p className="text-sm sm:text-base text-[#2B4666] leading-relaxed">
                  Thousands of students are already building quantum circuits in their browser—don’t get left behind with outdated textbooks. Use our free quantum circuit builder and quantum circuit drawer online to learn quantum computing without coding—a visual quantum simulator, no install required.
                </p>

                <p className="text-xs sm:text-sm text-[#4A6884] leading-relaxed">
                  Q-Sandbox combines an instant 2-to-4 qubit statevector simulator, an interactive 3D Bloch sphere visualizer, 1,000-shot Monte Carlo probability sampling, and a structured high school &amp; CBSE Class 9–12 curriculum—turning abstract superposition, phase kickback, and Bell-state entanglement into hands-on visual intuition.
                </p>
              </div>

              {/* Subtle Action Strip */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToWorkbench}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <span>Build in the Circuit Drawer</span>
                  <ArrowDown className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onJumpToVideos}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-[#A8DADC]/25 text-[#1D3557] border border-[#CFE3E2] hover:border-[#457B9D] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Video className="w-4 h-4 text-[#457B9D]" />
                  <span>Watch 24 Curated Video Lessons</span>
                </button>

                {onJumpToBasics && (
                  <button
                    type="button"
                    onClick={onJumpToBasics}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#A8DADC]/45 hover:bg-[#A8DADC]/70 text-[#1D3557] border border-[#457B9D]/30 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Level 1: New to Quantum?</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onJumpToBootcamp}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#457B9D] hover:text-[#1D3557] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Levels 2–3 Labs &rarr;</span>
                </button>
              </div>
            </div>

            {/* Right Hero Highlight Panel: What You Can Do Inside Q-Sandbox */}
            <div className="lg:col-span-4 bg-white border border-[#CFE3E2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#E3F0EF] pb-3">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1D3557]">
                  Inside Q-Sandbox
                </span>
                <span className="text-[11px] font-mono font-semibold text-[#E63946] bg-[#E63946]/8 border border-[#E63946]/20 px-2 py-0.5 rounded">
                  100% Free
                </span>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#A8DADC]/40 border border-[#457B9D]/25 flex items-center justify-center text-[#1D3557] shrink-0">
                    <Cpu className="w-4 h-4 text-[#457B9D]" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[#1D3557]">
                      Visual Quantum Gate Workbench
                    </h2>
                    <p className="text-[#4A6884] leading-snug mt-0.5">
                      Drag Hadamard, Pauli-X/Y/Z, S, T, CNOT, and Measurement gates onto live qubit wires.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#A8DADC]/40 border border-[#457B9D]/25 flex items-center justify-center text-[#1D3557] shrink-0">
                    <Sliders className="w-4 h-4 text-[#457B9D]" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[#1D3557]">
                      Live Bloch Sphere &amp; 1,000-Shot Sampler
                    </h2>
                    <p className="text-[#4A6884] leading-snug mt-0.5">
                      Inspect single-qubit phase rotations and run empirical Monte Carlo collapses in one click.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#A8DADC]/40 border border-[#457B9D]/25 flex items-center justify-center text-[#1D3557] shrink-0">
                    <Layers className="w-4 h-4 text-[#457B9D]" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[#1D3557]">
                      Video Masterclasses &amp; Portfolio Labs
                    </h2>
                    <p className="text-[#4A6884] leading-snug mt-0.5">
                      Guided labs built for CBSE Class 9–12 workshops, self-paced teens, and summer applications.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* =====================================================================
            THE LIVE WORKBENCH (Left Gate Palette | Center Circuit | Right Visuals)
           ===================================================================== */}
        <div id="workbench" className="scroll-mt-20 space-y-4">
          {/* Active Bootcamp Lab Test Runner Card */}
          {activeTestModule && (
            <div className="bg-white border-2 border-[#457B9D] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4 animate-panel-enter">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#1D3557] text-white">
                      <Target className="w-3.5 h-3.5" />
                      <span>
                        {activeTestModule.track === 'advanced' ? 'Advanced Lab' : 'Lab Test'}{' '}
                        {activeTestModule.id} / 10
                      </span>
                    </span>
                    <span className="text-sm font-display font-bold text-[#1D3557]">
                      {activeTestModule.title}
                    </span>
                    {isCurrentTestPassed && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#A8DADC]/55 text-[#1D3557] border border-[#457B9D]/30">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#457B9D]" />
                        <span>Verified Complete</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#2B4666] leading-relaxed">
                    {activeTestModule.testPrompt}
                  </p>
                </div>

                {/* Test Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onVerifyTest}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify Solution</span>
                  </button>

                  <button
                    type="button"
                    onClick={onGiveUpTest}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFF5F5] hover:bg-[#E63946]/12 text-[#E63946] border border-[#E63946]/35 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{isCurrentAnswerRevealed ? 'Answer Shown' : 'Give Up'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExitTest}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#F7FCF9] hover:bg-[#E3F0EF] text-[#3B5875] border border-[#CFE3E2] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Exit Test</span>
                  </button>
                </div>
              </div>

              {/* Verification Result Banner */}
              {testFeedback && (
                <div
                  className={`rounded-xl p-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                    testFeedback.passed
                      ? 'bg-[#A8DADC]/35 border-[#457B9D] text-[#1D3557]'
                      : 'bg-[#FFF5F5] border-[#E63946]/35 text-[#1D3557]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {testFeedback.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#457B9D] shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-[#E63946] shrink-0 mt-0.5" />
                    )}
                    <span className="font-medium leading-relaxed">{testFeedback.feedback}</span>
                  </div>

                  {allTestsCompleted && testFeedback.passed && (
                    <button
                      type="button"
                      onClick={onOpenCertificate}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Open Device Credential Certificate</span>
                    </button>
                  )}
                </div>
              )}

              {/* Give Up Solution + Explanation Drawer */}
              {isCurrentAnswerRevealed && (
                <div className="bg-[#F7FCF9] border border-[#CFE3E2] rounded-xl p-4 space-y-3 animate-panel-enter">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCECEB] pb-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1D3557]">
                      <Lightbulb className="w-4 h-4 text-[#457B9D]" />
                      <span>Official Solution &amp; Quantum Explanation</span>
                    </div>

                    <button
                      type="button"
                      onClick={onApplyTestSolution}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#457B9D] hover:bg-[#1D3557] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3 h-3" />
                      <span>Load Answer Gates onto Workbench</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1.5">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#457B9D] block">
                        How to Build It Step-by-Step
                      </span>
                      <ul className="space-y-1 text-[#1D3557]">
                        {activeTestModule.answerSteps.map((step, i) => (
                          <li key={i} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#457B9D] block">
                        Why This Works
                      </span>
                      <p className="text-[#3B5875] leading-relaxed">
                        {activeTestModule.answerExplanation}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Workbench Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1D3557]">
                Interactive Quantum Circuit Drawer
              </span>
              {activeBannerMessage && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#A8DADC]/45 border border-[#457B9D]/30 text-[11px] text-[#1D3557] font-medium animate-panel-enter">
                  {activeBannerMessage}
                </span>
              )}
            </div>

            <span className="text-[11px] font-mono text-[#457B9D]">
              Drag gates onto wires or click any cell &ldquo;+&rdquo;
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* LEFT PALETTE: Draggable / Clickable Quantum Gates */}
            <aside
              aria-label="Quantum Gate Palette"
              className="lg:col-span-3 bg-white border border-[#CFE3E2] rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-[#1D3557] uppercase tracking-wider font-mono">
                    Quantum Gates
                  </h2>
                  <span className="text-[11px] text-[#457B9D]">Drag or click</span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-2 gap-2">
                  {WORKBENCH_GATES.map((gate) => {
                    const isSelected = selectedGate === gate.type;
                    return (
                      <button
                        key={gate.type}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('application/x-qsandbox-gate', gate.type);
                          e.dataTransfer.effectAllowed = 'copy';
                          setSelectedGate(gate.type);
                        }}
                        onClick={() => setSelectedGate(gate.type)}
                        onDoubleClick={() => handleQuickAppend(gate.type)}
                        onMouseEnter={() => setHoveredGate(gate.type)}
                        onMouseLeave={() => setHoveredGate(null)}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#457B9D] ${
                          isSelected
                            ? 'border-[#457B9D] bg-[#A8DADC]/30 ring-1 ring-[#457B9D]/40 text-[#1D3557]'
                            : 'border-[#DCECEB] bg-[#F7FCF9] text-[#1D3557] hover:border-[#457B9D]/60 hover:bg-white'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-md border flex items-center justify-center font-mono text-xs font-bold shrink-0 ${gate.accentClass}`}
                        >
                          {gate.symbol}
                        </span>
                        <div className="min-w-0 hidden sm:block">
                          <div className="text-xs font-semibold text-[#1D3557] truncate">
                            {gate.name}
                          </div>
                          <div className="text-[10px] text-[#4A6884] font-mono truncate">
                            {gate.type}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Gate Reference Readout + Quick Add */}
              <div className="pt-3 border-t border-[#E3F0EF] space-y-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1D3557]">
                      {activeGateInfo.name} ({activeGateInfo.symbol})
                    </span>
                    <span className="font-mono text-[10px] text-[#457B9D]">
                      Active tool
                    </span>
                  </div>
                  <p className="text-[11px] text-[#3B5875] leading-snug">
                    {activeGateInfo.shortRole}
                  </p>
                  <p className="text-[10px] font-mono text-[#4A6884]">
                    {activeGateInfo.matrixHint}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuickAppend(selectedGate)}
                  className="w-full py-2 px-3 rounded-lg bg-[#A8DADC]/45 hover:bg-[#A8DADC]/70 border border-[#457B9D]/30 text-xs font-semibold text-[#1D3557] transition-colors cursor-pointer whitespace-nowrap"
                >
                  + Place {activeGateInfo.symbol} on q[{inspectQubit}]
                </button>
              </div>
            </aside>

            {/* CENTER CANVAS: Interactive 2-to-4 Qubit Circuit Drawer */}
            <div className="lg:col-span-5 bg-white border border-[#CFE3E2] rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-4">
              {/* Top Controls: Qubit Count + Presets */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Qubit count segmented control */}
                  <div className="flex items-center gap-1 p-1 bg-[#F1FAEE] border border-[#CFE3E2] rounded-lg">
                    <span className="text-[11px] text-[#3B5875] px-2 font-mono font-medium">Qubits</span>
                    {[2, 3, 4].map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => onChangeNumQubits(count)}
                        className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                          numQubits === count
                            ? 'bg-[#1D3557] text-white font-semibold'
                            : 'text-[#3B5875] hover:text-[#1D3557]'
                        }`}
                      >
                        {count}Q
                      </button>
                    ))}
                  </div>

                  {/* Clear circuit (ultra-subtle red hover) */}
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#3B5875] hover:text-[#E63946] bg-[#F7FCF9] border border-[#CFE3E2] hover:border-[#E63946]/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                </div>

                {/* 1-Click Preset Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onLoadPreset('superposition')}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#A8DADC]/45 hover:bg-[#A8DADC]/75 text-[#1D3557] border border-[#457B9D]/25 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Load Superposition
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadPreset('bell')}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#457B9D]/12 hover:bg-[#457B9D]/22 text-[#1D3557] border border-[#457B9D]/30 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Load Bell State
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadPreset('teleportation')}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#1D3557]/8 hover:bg-[#1D3557]/16 text-[#1D3557] border border-[#1D3557]/20 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Load Quantum Teleportation
                  </button>
                </div>
              </div>

              {/* Interactive Quantum Wire Grid */}
              <div className="bg-[#F7FCF9] border border-[#CFE3E2] rounded-xl p-3 overflow-x-auto">
                <div className="min-w-[440px] space-y-2.5">
                  {/* Column Step Indicator Header */}
                  <div className="grid grid-cols-[56px_repeat(8,minmax(38px,1fr))] items-center gap-1.5 text-[10px] font-mono text-[#4A6884]">
                    <span>Wire</span>
                    {Array.from({ length: MAX_STEPS }, (_, s) => {
                      const isActiveStep = stepCursor !== null && stepCursor === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setStepCursor(s)}
                          className={`text-center py-0.5 rounded transition-colors cursor-pointer ${
                            isActiveStep
                              ? 'bg-[#1D3557] text-white font-bold'
                              : 'hover:text-[#1D3557]'
                          }`}
                          title={`Inspect state after step t=${s + 1}`}
                        >
                          t{s + 1}
                        </button>
                      );
                    })}
                  </div>

                  {/* Qubit Rows */}
                  {Array.from({ length: numQubits }, (_, q) => (
                    <div
                      key={q}
                      className="grid grid-cols-[56px_repeat(8,minmax(38px,1fr))] items-center gap-1.5 relative py-1"
                    >
                      {/* Qubit Wire Label */}
                      <button
                        type="button"
                        onClick={() => onChangeInspectQubit(q)}
                        className={`text-left font-mono text-xs px-1.5 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
                          inspectQubit === q
                            ? 'text-[#1D3557] font-bold bg-[#A8DADC]/55'
                            : 'text-[#3B5875] hover:text-[#1D3557]'
                        }`}
                        title={`Inspect q[${q}] on Bloch sphere`}
                      >
                        q[{q}] |0⟩
                      </button>

                      {/* Horizontal Quantum Wire Line */}
                      <div
                        aria-hidden="true"
                        className="absolute left-[60px] right-2 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#B8D4D6] pointer-events-none z-0"
                      />

                      {/* Step Cells */}
                      {Array.from({ length: MAX_STEPS }, (_, s) => {
                        const cell = grid[q]?.[s];
                        const cnotControlRow = grid.findIndex(
                          (row, rIdx) =>
                            rIdx !== q && row[s]?.type === 'CNOT' && row[s]?.targetQubit === q
                        );
                        const isTargetOfCnot = cnotControlRow >= 0;
                        const isStepEvaluated = stepCursor === null || s <= stepCursor;
                        const isDragOver = dragTargetCell?.q === q && dragTargetCell?.s === s;

                        let connectorStyle: React.CSSProperties | undefined;
                        if (cell?.type === 'CNOT' && cell.targetQubit !== undefined) {
                          const targetRow = cell.targetQubit;
                          const deltaRows = targetRow - q;
                          const rowPitchPx = 50;
                          if (deltaRows > 0) {
                            connectorStyle = {
                              top: '50%',
                              height: `${deltaRows * rowPitchPx}px`,
                            };
                          } else if (deltaRows < 0) {
                            connectorStyle = {
                              bottom: '50%',
                              height: `${Math.abs(deltaRows) * rowPitchPx}px`,
                            };
                          }
                        }

                        return (
                          <div
                            key={s}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = 'copy';
                              if (dragTargetCell?.q !== q || dragTargetCell?.s !== s) {
                                setDragTargetCell({ q, s });
                              }
                            }}
                            onDragLeave={() => {
                              if (dragTargetCell?.q === q && dragTargetCell?.s === s) {
                                setDragTargetCell(null);
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragTargetCell(null);
                              const droppedGate = e.dataTransfer.getData(
                                'application/x-qsandbox-gate'
                              ) as WorkbenchGateType;
                              if (droppedGate) {
                                placeGateAt(q, s, droppedGate);
                              }
                            }}
                            className={`relative z-10 h-10 flex items-center justify-center rounded-lg border transition-all ${
                              isDragOver
                                ? 'border-[#457B9D] bg-[#A8DADC]/50 scale-105'
                                : cell
                                ? 'border-transparent'
                                : isTargetOfCnot
                                ? 'border-transparent'
                                : 'border-[#D5E7E6] bg-white/80 hover:border-[#457B9D] hover:bg-[#A8DADC]/25'
                            } ${!isStepEvaluated ? 'opacity-35' : ''}`}
                          >
                            {/* Vertical CNOT Entanglement Line */}
                            {connectorStyle && (
                              <div
                                aria-hidden="true"
                                style={connectorStyle}
                                className="absolute left-1/2 -translate-x-1/2 w-[2px] bg-[#457B9D] pointer-events-none z-0"
                              />
                            )}

                            {cell ? (
                              cell.type === 'CNOT' ? (
                                <div className="relative group z-10 flex items-center justify-center">
                                  <button
                                    type="button"
                                    onClick={() => cycleCnotTarget(q, s)}
                                    title="CNOT Control (Click to change target wire)"
                                    className="w-8 h-8 rounded-full bg-white border-2 border-[#1D3557] flex items-center justify-center cursor-pointer shadow-xs hover:scale-105 transition-transform"
                                  >
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#1D3557]" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removeGateAt(q, s);
                                    }}
                                    aria-label={`Remove CNOT at q[${q}] step ${s + 1}`}
                                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-white border border-[#CFE3E2] text-[#3B5875] hover:text-[#E63946] hover:border-[#E63946] flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                                  >
                                    <X className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="relative group z-10">
                                  <button
                                    type="button"
                                    onClick={() => removeGateAt(q, s)}
                                    title={`${cell.type} gate on q[${q}] (Click to remove)`}
                                    className={`w-9 h-9 rounded-lg border font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-transform hover:scale-105 shadow-2xs ${
                                      cell.type === 'M'
                                        ? 'border-[#E63946]/45 bg-[#FFF5F5] text-[#1D3557]'
                                        : cell.type === 'H'
                                        ? 'border-[#457B9D] bg-[#A8DADC]/50 text-[#1D3557]'
                                        : 'border-[#1D3557]/35 bg-[#1D3557] text-white'
                                    }`}
                                  >
                                    {cell.type}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeGateAt(q, s)}
                                    aria-label={`Remove ${cell.type} gate at q[${q}] step ${s + 1}`}
                                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-white border border-[#CFE3E2] text-[#3B5875] hover:text-[#E63946] hover:border-[#E63946] flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                                  >
                                    <X className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              )
                            ) : isTargetOfCnot ? (
                              <button
                                type="button"
                                onClick={() => cycleCnotTarget(cnotControlRow, s)}
                                title={`CNOT Target on q[${q}] (Click to cycle target wire)`}
                                className="relative z-10 w-8 h-8 rounded-full border-2 border-[#457B9D] bg-white text-[#1D3557] font-mono text-sm font-bold flex items-center justify-center cursor-pointer hover:bg-[#A8DADC]/40"
                              >
                                ⊕
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => placeGateAt(q, s, selectedGate)}
                                aria-label={`Place ${selectedGate} on q[${q}] step ${s + 1}`}
                                className="w-full h-full flex items-center justify-center text-[#8FB4B8] hover:text-[#457B9D] text-xs font-mono cursor-pointer"
                              >
                                +
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Step-by-Step Execution Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E3F0EF] text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleStepPrev}
                    className="p-1.5 rounded-lg bg-[#F7FCF9] border border-[#CFE3E2] hover:border-[#457B9D] text-[#1D3557] cursor-pointer"
                    title="Previous step"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7FCF9] border border-[#CFE3E2] hover:border-[#457B9D] text-[#1D3557] font-medium cursor-pointer"
                  >
                    {isSteppingPlay ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-[#457B9D]" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-[#457B9D]" />
                        <span>Step Play</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleStepNext}
                    className="p-1.5 rounded-lg bg-[#F7FCF9] border border-[#CFE3E2] hover:border-[#457B9D] text-[#1D3557] cursor-pointer"
                    title="Next step"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSteppingPlay(false);
                      setStepCursor(null);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F7FCF9] border border-[#CFE3E2] hover:border-[#457B9D] text-[#3B5875] hover:text-[#1D3557] cursor-pointer"
                    title="Jump to final circuit state"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Final</span>
                  </button>
                </div>

                <span className="font-mono text-[11px] text-[#3B5875] tabular-nums">
                  {stepCursor === null
                    ? `Final State (t=${Math.max(0, lastActiveStep + 1)})`
                    : stepCursor < 0
                    ? 'Initial |0…0⟩'
                    : `Evaluating Step t${stepCursor + 1}`}
                </span>
              </div>
            </div>

            {/* RIGHT VISUALIZER: 3D SVG Bloch Sphere + Live Probability Chart + 1,000-Shot Sampler */}
            <div className="lg:col-span-4 bg-white border border-[#CFE3E2] rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-4">
              <BlochSphereSVG
                vector={activeBloch}
                numQubits={numQubits}
                selectedQubit={inspectQubit}
                onSelectQubit={onChangeInspectQubit}
              />

              {/* Measurement Probability Bar Chart + Monte Carlo 1,000 Shots */}
              <div className="pt-3 border-t border-[#E3F0EF] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-[#1D3557]">
                      Measurement Probabilities
                    </h3>
                    <p className="text-[11px] text-[#4A6884]">
                      {shotResults
                        ? `1,000 Monte Carlo shots · Collapse: ${shotResults.lastCollapsedLabel}`
                        : 'Theoretical amplitudes (live statevector)'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRunShots}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#457B9D] hover:bg-[#1D3557] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-2xs"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Run 1,000 Shots</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-[176px] overflow-y-auto pr-1">
                  {displayedProbabilities.map((item) => {
                    const pct = Math.round(item.probability * 1000) / 10;
                    const shotCount = shotResults?.counts[item.label] ?? null;
                    const shotPct =
                      shotCount !== null ? Math.round((shotCount / 1000) * 1000) / 10 : null;

                    return (
                      <div key={item.label} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#1D3557]">{item.label}</span>
                            <span className="text-[10px] text-[#64829E]">
                              ψ={item.amplitudeText}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[#457B9D] font-semibold">{pct.toFixed(1)}%</span>
                            {shotCount !== null && shotPct !== null && (
                              <span className="text-[#1D3557] font-semibold">
                                ({shotCount} / {shotPct.toFixed(1)}%)
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="h-2 bg-[#F1FAEE] border border-[#CFE3E2] rounded-full overflow-hidden relative">
                          <div
                            className="h-full bg-gradient-to-r from-[#A8DADC] to-[#457B9D] rounded-full transition-all duration-200"
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                          {shotPct !== null && (
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-[#E63946]"
                              style={{ left: `${Math.min(99.5, shotPct)}%` }}
                              title={`Empirical 1,000-shot frequency: ${shotPct}%`}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
