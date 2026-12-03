import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Cpu,
  Eye,
  HelpCircle,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  StepBack,
  StepForward,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  BootcampModule,
  BootcampVerificationResult,
  CircuitGrid,
  MAX_STEPS,
  StepSnapshot,
  WORKBENCH_GATES,
  WorkbenchGateType,
  buildPreset,
  cloneGrid,
  createEmptyGrid,
  evaluateCircuitSteps,
  getLastActiveStep,
  runMonteCarloShots,
} from '../lib/quantumEngine';
import { BreadcrumbItem } from '../lib/routes';
import { GateTile } from './GateButton';
import { CircuitCanvas } from './CircuitCanvas';
import { BlochSphere } from './BlochSphere';
import { ProbabilityBars } from './ProbabilityBars';
import { CoinFlipLab } from './CoinFlipLab';
import { InspectorTabId, InspectorTabs } from './InspectorTabs';
import { TransportBar } from './TransportBar';
import { StudioToast } from './StudioToast';

interface StudioPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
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
  onChangeGrid: (grid: CircuitGrid) => void;
  onChangeInspectQubit: (q: number) => void;
  onLoadPreset: (presetId: 'superposition' | 'bell' | 'teleportation') => void;
  onVerifyTest: () => void;
  onGiveUpTest: () => void;
  onApplyTestSolution: () => void;
  onExitTest: () => void;
  onOpenCertificate: () => void;
}

type MobileSheetTab = 'gates' | 'circuit' | 'results';

function describeCircuitState(
  grid: CircuitGrid,
  snapshot: StepSnapshot,
  inspectQubit: number
): string {
  const hasGates = grid.some((row) => row.some((c) => c !== null));
  if (!hasGates) {
    return 'Circuit empty — pick a gate or preset to begin.';
  }

  const bloch = snapshot.blochVectors[inspectQubit] || snapshot.blochVectors[0];
  if (bloch?.isEntangled) {
    return `Entanglement active — q[${inspectQubit}] is linked with another wire.`;
  }

  if (bloch && Math.abs(bloch.prob0 - 0.5) < 0.03) {
    return `Superposition ready — q[${inspectQubit}] has a 50/50 chance of |0⟩ or |1⟩.`;
  }

  if (bloch && bloch.z <= -0.95) {
    return `Flipped to |1⟩ — q[${inspectQubit}] now points to the South Pole.`;
  }

  return `Active state on q[${inspectQubit}] — P(|0⟩) ${(bloch.prob0 * 100).toFixed(0)}% · P(|1⟩) ${(bloch.prob1 * 100).toFixed(0)}%.`;
}

export const StudioPageView: React.FC<StudioPageViewProps> = ({
  onNavigate,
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
  onVerifyTest,
  onGiveUpTest,
  onApplyTestSolution,
  onExitTest,
  onOpenCertificate,
}) => {
  const [selectedGate, setSelectedGate] = useState<WorkbenchGateType>('H');
  const [hoveredGate, setHoveredGate] = useState<WorkbenchGateType | null>(null);
  const [shortcutFlashKey, setShortcutFlashKey] = useState<WorkbenchGateType | null>(null);
  const [stepCursor, setStepCursor] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTabId>('bloch');
  const [mobileTab, setMobileTab] = useState<MobileSheetTab>('circuit');

  const [lastRippleKey, setLastRippleKey] = useState<string | null>(null);
  const [dissolvingKey, setDissolvingKey] = useState<string | null>(null);
  const [focusedSlot, setFocusedSlot] = useState<{ q: number; s: number } | null>({
    q: 0,
    s: 0,
  });

  const [collapsePulseKey, setCollapsePulseKey] = useState<number>(0);
  const [shotResults, setShotResults] = useState<{
    counts: Record<string, number>;
    lastCollapsedLabel: string;
    totalShots: number;
  } | null>(null);

  const [toast, setToast] = useState<{ message: string; tone?: 'mint' | 'gold' } | null>(
    activeBannerMessage ? { message: activeBannerMessage, tone: 'mint' } : null
  );
  const [showSolutionPanel, setShowSolutionPanel] = useState(false);
  const [showTaskDrawer, setShowTaskDrawer] = useState(true);

  const presetTimersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'mint' | 'gold' = 'mint') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  useEffect(() => {
    if (activeBannerMessage) {
      showToast(activeBannerMessage, 'mint');
    }
  }, [activeBannerMessage, showToast]);

  const clearPresetTimers = useCallback(() => {
    presetTimersRef.current.forEach((id) => window.clearTimeout(id));
    presetTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPresetTimers();
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearPresetTimers]);

  const snapshots = useMemo(
    () => evaluateCircuitSteps(grid, numQubits),
    [grid, numQubits]
  );

  const lastActiveStep = useMemo(() => getLastActiveStep(grid), [grid]);

  const effectiveStep = useMemo(() => {
    if (stepCursor === null) return snapshots.length - 1;
    return Math.max(0, Math.min(snapshots.length - 1, stepCursor + 1));
  }, [stepCursor, snapshots.length]);

  const currentSnapshot = snapshots[effectiveStep] || snapshots[snapshots.length - 1];
  const activeBloch =
    currentSnapshot.blochVectors[inspectQubit] || currentSnapshot.blochVectors[0];
  const q0Prob0 = currentSnapshot.blochVectors[0]?.prob0 ?? 1;

  // Detect active Hadamard (H) on q[0] within currently evaluated steps
  const isHActiveOnQ0 = useMemo(() => {
    const limit = stepCursor === null ? MAX_STEPS - 1 : stepCursor;
    let hParity = 0;
    for (let s = 0; s <= limit; s++) {
      const cell = grid[0]?.[s];
      if (cell?.type === 'H') hParity ^= 1;
      if (cell?.type === 'M') hParity = 0;
    }
    return hParity === 1;
  }, [grid, stepCursor]);

  const activeGateDef = useMemo(() => {
    const target = hoveredGate || selectedGate;
    return WORKBENCH_GATES.find((g) => g.type === target) || WORKBENCH_GATES[0];
  }, [hoveredGate, selectedGate]);

  const statusSummary = useMemo(
    () => describeCircuitState(grid, currentSnapshot, inspectQubit),
    [grid, currentSnapshot, inspectQubit]
  );

  // Clear placement ripple
  useEffect(() => {
    if (!lastRippleKey) return;
    const t = window.setTimeout(() => setLastRippleKey(null), 440);
    return () => window.clearTimeout(t);
  }, [lastRippleKey]);

  // Clear shortcut flash
  useEffect(() => {
    if (!shortcutFlashKey) return;
    const t = window.setTimeout(() => setShortcutFlashKey(null), 260);
    return () => window.clearTimeout(t);
  }, [shortcutFlashKey]);

  // Clear Monte Carlo cache when circuit changes
  useEffect(() => {
    setShotResults(null);
  }, [grid, numQubits, stepCursor]);

  // Sync assessment guide open state
  useEffect(() => {
    setShowSolutionPanel(isCurrentAnswerRevealed);
    if (activeTestModule) {
      setShowTaskDrawer(true);
    }
  }, [activeTestModule?.id, isCurrentAnswerRevealed, activeTestModule]);

  // Step playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const maxCursor = Math.max(0, lastActiveStep >= 0 ? lastActiveStep : MAX_STEPS - 1);

    const timer = window.setInterval(() => {
      setStepCursor((prev) => {
        const next = prev === null ? 0 : prev + 1;
        if (next > maxCursor) {
          setIsPlaying(false);
          return null;
        }
        return next;
      });
    }, 620);

    return () => window.clearInterval(timer);
  }, [isPlaying, lastActiveStep]);

  const triggerRipple = useCallback((q: number, s: number) => {
    setLastRippleKey(`${q}-${s}`);
  }, []);

  const handleRunShots = useCallback(() => {
    const sim = runMonteCarloShots(currentSnapshot.probabilities, 1000);
    setShotResults({
      counts: sim.counts,
      lastCollapsedLabel: sim.lastCollapsedLabel,
      totalShots: 1000,
    });
    setCollapsePulseKey((k) => k + 1);
    showToast(`Sampled 1,000 shots — collapsed to ${sim.lastCollapsedLabel}`, 'mint');
  }, [currentSnapshot.probabilities, showToast]);

  const handlePlaceGate = useCallback(
    (q: number, s: number, gateType: WorkbenchGateType) => {
      clearPresetTimers();
      const next = cloneGrid(grid);

      // Clear any CNOT targeting this slot first
      for (let r = 0; r < numQubits; r++) {
        const existing = next[r]?.[s];
        if (existing?.type === 'CNOT' && existing.targetQubit === q) {
          next[r][s] = null;
        }
      }

      if (gateType === 'CNOT') {
        const defaultTarget = q + 1 < numQubits ? q + 1 : 0;
        next[q][s] = { type: 'CNOT', targetQubit: defaultTarget };
        if (next[defaultTarget]?.[s]) {
          next[defaultTarget][s] = null;
        }
      } else {
        next[q][s] = { type: gateType };
      }

      triggerRipple(q, s);
      setFocusedSlot({ q, s });
      onChangeGrid(next);

      if (gateType === 'M') {
        setCollapsePulseKey((k) => k + 1);
        showToast(`Measure placed on q[${q}] — try Run 1,000 Shots.`, 'gold');
      } else {
        showToast(`${gateType} placed on q[${q}] at t${s + 1} — try Run 1,000 Shots.`);
      }
    },
    [clearPresetTimers, grid, numQubits, onChangeGrid, showToast, triggerRipple]
  );

  const handleQuickAppend = useCallback(
    (gateType: WorkbenchGateType) => {
      const row = Math.min(inspectQubit, numQubits - 1);
      let placedStep = -1;
      for (let s = 0; s < MAX_STEPS; s++) {
        const isOccupiedAsTarget = grid.some(
          (r, idx) => idx !== row && r[s]?.type === 'CNOT' && r[s]?.targetQubit === row
        );
        if (!grid[row][s] && !isOccupiedAsTarget) {
          placedStep = s;
          break;
        }
      }
      if (placedStep >= 0) {
        handlePlaceGate(row, placedStep, gateType);
      } else {
        showToast(`Wire q[${row}] is full — remove a gate first.`, 'gold');
      }
    },
    [grid, handlePlaceGate, inspectQubit, numQubits, showToast]
  );

  const handleRemoveGate = useCallback(
    (q: number, s: number) => {
      if (!grid[q]?.[s]) return;

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const performRemoval = () => {
        const next = cloneGrid(grid);
        if (next[q]?.[s]) {
          next[q][s] = null;
          onChangeGrid(next);
          showToast(`Removed gate at q[${q}] t${s + 1}.`);
        }
        setDissolvingKey(null);
      };

      if (reduced) {
        performRemoval();
        return;
      }

      setDissolvingKey(`${q}-${s}`);
      window.setTimeout(performRemoval, 150);
    },
    [grid, onChangeGrid, showToast]
  );

  const handleCycleCnotTarget = useCallback(
    (controlRow: number, s: number) => {
      const next = cloneGrid(grid);
      const cell = next[controlRow]?.[s];
      if (!cell || cell.type !== 'CNOT') return;

      const currentTarget = cell.targetQubit ?? (controlRow + 1) % numQubits;
      let nextTarget = (currentTarget + 1) % numQubits;
      if (nextTarget === controlRow) {
        nextTarget = (nextTarget + 1) % numQubits;
      }

      next[controlRow][s] = { type: 'CNOT', targetQubit: nextTarget };
      if (next[nextTarget]?.[s]) {
        next[nextTarget][s] = null;
      }
      triggerRipple(controlRow, s);
      onChangeGrid(next);
      showToast(`CNOT target moved to q[${nextTarget}].`);
    },
    [grid, numQubits, onChangeGrid, showToast, triggerRipple]
  );

  const handleClearCircuit = useCallback(() => {
    clearPresetTimers();
    setIsPlaying(false);
    setStepCursor(null);
    onChangeGrid(createEmptyGrid(numQubits, MAX_STEPS));
    showToast('Circuit reset to |0…0⟩.');
  }, [clearPresetTimers, numQubits, onChangeGrid, showToast]);

  const handleStepPrev = useCallback(() => {
    setIsPlaying(false);
    setStepCursor((prev) => {
      if (prev === null) return Math.max(-1, lastActiveStep - 1);
      return Math.max(-1, prev - 1);
    });
  }, [lastActiveStep]);

  const handleStepNext = useCallback(() => {
    setIsPlaying(false);
    setStepCursor((prev) => {
      if (prev === null) return 0;
      if (prev >= MAX_STEPS - 1) return null;
      return prev + 1;
    });
  }, []);

  // Step-by-step animated preset builder
  const handleAnimatedPreset = useCallback(
    (presetId: 'superposition' | 'bell' | 'teleportation') => {
      clearPresetTimers();
      if (activeTestModule) {
        onExitTest();
      }
      setIsPlaying(false);
      setStepCursor(null);

      const target = buildPreset(presetId);
      onChangeNumQubits(target.numQubits);
      onChangeInspectQubit(target.inspectQubit);

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduced) {
        onChangeGrid(target.grid);
        showToast(`${target.label} ready.`);
        return;
      }

      // Collect non-null placements sorted by step time, then wire
      const placements: { q: number; s: number; cell: { type: WorkbenchGateType; targetQubit?: number } }[] = [];
      for (let s = 0; s < MAX_STEPS; s++) {
        for (let q = 0; q < target.numQubits; q++) {
          const cell = target.grid[q]?.[s];
          if (cell) {
            placements.push({ q, s, cell });
          }
        }
      }

      let progressiveGrid = createEmptyGrid(target.numQubits, MAX_STEPS);
      onChangeGrid(progressiveGrid);
      showToast(`Building ${target.label} step by step…`, 'gold');

      placements.forEach((item, index) => {
        const timerId = window.setTimeout(() => {
          progressiveGrid = cloneGrid(progressiveGrid);
          progressiveGrid[item.q][item.s] = { ...item.cell };
          setLastRippleKey(`${item.q}-${item.s}`);
          onChangeGrid(progressiveGrid);

          if (index === placements.length - 1) {
            showToast(`${target.label} ready — inspect outcomes on the right.`);
          }
        }, 90 + index * 135);
        presetTimersRef.current.push(timerId);
      });
    },
    [
      activeTestModule,
      clearPresetTimers,
      onChangeGrid,
      onChangeInspectQubit,
      onChangeNumQubits,
      onExitTest,
      showToast,
    ]
  );

  // Global keyboard shortcuts inside Studio
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      // Keys 1..8 select gates
      if (/^[1-8]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const gate = WORKBENCH_GATES[idx];
        if (gate) {
          setSelectedGate(gate.type);
          setShortcutFlashKey(gate.type);
          showToast(`${gate.name} (${gate.symbol}) selected — click any + slot.`);
        }
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        if (!isPlaying && stepCursor === null) {
          setStepCursor(-1);
        }
        setIsPlaying((p) => !p);
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepPrev();
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepNext();
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleClearCircuit();
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        if (focusedSlot && grid[focusedSlot.q]?.[focusedSlot.s]) {
          handleRemoveGate(focusedSlot.q, focusedSlot.s);
          return;
        }
        // Fallback: remove last occupied gate
        for (let s = MAX_STEPS - 1; s >= 0; s--) {
          for (let q = numQubits - 1; q >= 0; q--) {
            if (grid[q]?.[s]) {
              handleRemoveGate(q, s);
              return;
            }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    focusedSlot,
    grid,
    handleClearCircuit,
    handleRemoveGate,
    handleStepNext,
    handleStepPrev,
    isPlaying,
    numQubits,
    showToast,
    stepCursor,
  ]);

  return (
    <div className="min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] lg:overflow-hidden flex flex-col justify-between max-w-[1440px] mx-auto w-full px-3 sm:px-5 py-2.5 pb-20 lg:pb-2.5 gap-2.5 relative">
      {/* Top Studio Header Toolbar */}
      <div className="qsb-glass rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#A8DADC]/35 border border-[#457B9D]/40 flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4 text-[#123A57]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base sm:text-lg font-bold text-[#123A57] leading-tight">
                Circuit Studio
              </h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-[#F6FBF8] border border-[#CFE3E2] text-[10px] font-mono font-bold text-[#457B9D]">
                2–4 Qubits
              </span>
            </div>
            <p className="text-xs text-[#457B9D] leading-snug hidden sm:block">
              Place gates along wires and inspect quantum states live.
            </p>
          </div>
        </div>

        {/* Status Toast in Toolbar */}
        <div className="order-3 xl:order-2 flex-1 flex justify-start xl:justify-center min-w-[200px]">
          <StudioToast message={toast?.message ?? null} tone={toast?.tone} />
        </div>

        {/* Presets + Qubit Register Size */}
        <div className="order-2 xl:order-3 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="hidden md:inline text-[11px] font-mono text-[#457B9D] pr-0.5">
              Presets
            </span>
            <button
              type="button"
              onClick={() => handleAnimatedPreset('superposition')}
              className="qsb-btn-press min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#A8DADC]/25 border border-[#CFE3E2] hover:border-[#457B9D] text-xs font-semibold text-[#123A57] cursor-pointer whitespace-nowrap"
            >
              Superposition
            </button>
            <button
              type="button"
              onClick={() => handleAnimatedPreset('bell')}
              className="qsb-btn-press min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#A8DADC]/25 border border-[#CFE3E2] hover:border-[#457B9D] text-xs font-semibold text-[#123A57] cursor-pointer whitespace-nowrap"
            >
              Bell State
            </button>
            <button
              type="button"
              onClick={() => handleAnimatedPreset('teleportation')}
              className="qsb-btn-press min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#A8DADC]/25 border border-[#CFE3E2] hover:border-[#457B9D] text-xs font-semibold text-[#123A57] cursor-pointer whitespace-nowrap"
            >
              Teleportation
            </button>
          </div>

          <div className="flex items-center p-0.5 rounded-xl bg-[#F6FBF8] border border-[#CFE3E2]">
            {[2, 3, 4].map((qCount) => (
              <button
                key={qCount}
                type="button"
                onClick={() => onChangeNumQubits(qCount)}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                  numQubits === qCount
                    ? 'bg-[#123A57] text-white'
                    : 'text-[#457B9D] hover:text-[#123A57]'
                }`}
              >
                {qCount}Q
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Assessment Strip (when launching a Bootcamp Module Lab) */}
      {activeTestModule && (
        <div className="qsb-glass rounded-2xl px-4 py-2 border-[#C7A66A]/65 shrink-0 relative z-20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[#C7A66A] shrink-0" />
              <span className="text-xs font-bold text-[#123A57] truncate">
                {activeTestModule.title}
              </span>
              {isCurrentTestPassed && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#A8DADC]/35 border border-[#457B9D]/45 text-[11px] font-bold text-[#123A57]">
                  <CheckCircle2 className="w-3 h-3 text-[#457B9D]" />
                  Passed
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowTaskDrawer((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#CFE3E2] text-xs font-semibold text-[#123A57] cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#457B9D]" />
                <span>{showTaskDrawer ? 'Hide Task' : 'Show Task'}</span>
              </button>

              <button
                type="button"
                onClick={onVerifyTest}
                className="qsb-btn-press inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#123A57] hover:bg-[#457B9D] text-white text-xs font-bold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#A8DADC]" />
                <span>Verify Solution</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isCurrentAnswerRevealed) onGiveUpTest();
                  setShowSolutionPanel((v) => !v);
                  setShowTaskDrawer(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#CFE3E2] text-xs font-semibold text-[#123A57] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-[#457B9D]" />
                <span>Guide</span>
              </button>

              <button
                type="button"
                onClick={onExitTest}
                className="p-1.5 rounded-lg text-[#457B9D] hover:text-[#123A57] cursor-pointer"
                aria-label="Exit Lab Assessment"
                title="Exit Lab"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Compact Collapsible Task / Solution Drawer — overlays cleanly without breaking 100vh */}
          {showTaskDrawer && (
            <div className="mt-2 pt-2 border-t border-[#CFE3E2]/80 space-y-2 text-xs animate-panel-enter">
              <p className="text-[#457B9D] leading-snug">{activeTestModule.testPrompt}</p>

              {testFeedback && (
                <div
                  className={`rounded-xl px-3 py-2 border flex flex-wrap items-center justify-between gap-2 ${
                    testFeedback.passed
                      ? 'bg-[#A8DADC]/25 border-[#457B9D]/45 text-[#123A57]'
                      : 'bg-[#FFF5F5] border-[#E63946]/35 text-[#123A57]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {testFeedback.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#457B9D] shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#E63946] shrink-0" />
                    )}
                    <span>{testFeedback.feedback}</span>
                  </div>
                  {allTestsCompleted && (
                    <button
                      type="button"
                      onClick={onOpenCertificate}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#123A57] text-white font-semibold cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5 text-[#C7A66A]" />
                      <span>Credential</span>
                    </button>
                  )}
                </div>
              )}

              {showSolutionPanel && (
                <div className="rounded-xl bg-[#F6FBF8] border border-[#CFE3E2] p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#123A57]">
                      Solution Steps
                    </span>
                    <button
                      type="button"
                      onClick={onApplyTestSolution}
                      className="px-2.5 py-1 rounded-lg bg-[#123A57] hover:bg-[#457B9D] text-white font-bold cursor-pointer"
                    >
                      Auto-Fill Circuit
                    </button>
                  </div>
                  <ul className="space-y-0.5 text-[#457B9D]">
                    {activeTestModule.answerSteps.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          DESKTOP 3-COLUMN FULL-VIEWPORT WORKSPACE (lg+)
      ============================================================ */}
      <div className="hidden lg:grid lg:grid-cols-[252px_minmax(0,1fr)_348px] flex-1 min-h-0 gap-3">
        {/* LEFT RAIL: Gate Library (252px — full names, never truncated) */}
        <aside className="qsb-glass rounded-2xl p-3 flex flex-col min-h-0">
          <div className="flex items-center justify-between px-1 pb-2 shrink-0">
            <h2 className="font-display text-sm font-bold text-[#123A57]">
              Quantum Gates
            </h2>
            <span className="text-[11px] font-mono text-[#457B9D]">Keys 1–8</span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-1.5">
            {WORKBENCH_GATES.map((gate) => (
              <GateTile
                key={gate.type}
                gate={gate}
                isSelected={selectedGate === gate.type}
                shortcutFlash={shortcutFlashKey === gate.type}
                onSelect={setSelectedGate}
                onQuickAppend={handleQuickAppend}
                onInspectHover={setHoveredGate}
              />
            ))}
          </div>

          {/* Plain-English Active Gate Inspector Footer */}
          <div className="mt-2 pt-2.5 border-t border-[#CFE3E2] shrink-0 space-y-2">
            <p className="text-xs text-[#457B9D] leading-snug px-0.5">
              <strong className="text-[#123A57]">{activeGateDef.name}:</strong>{' '}
              {activeGateDef.plainEnglishTip}
            </p>
            <button
              type="button"
              onClick={() => handleQuickAppend(selectedGate)}
              className="qsb-btn-press w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#123A57] hover:bg-[#457B9D] text-xs font-bold text-white cursor-pointer"
            >
              + Add {selectedGate} to q[{inspectQubit}]
            </button>
          </div>
        </aside>

        {/* CENTER WORKSPACE: Circuit Canvas */}
        <section className="qsb-glass rounded-2xl p-4 flex flex-col min-h-0">
          <div className="flex items-center justify-between gap-2 pb-2.5 shrink-0">
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold text-[#123A57]">
                Circuit Wires
              </h2>
              <p className="text-xs text-[#457B9D] leading-snug truncate">
                {statusSummary}
              </p>
            </div>

            <span className="px-2.5 py-1 rounded-lg bg-[#F6FBF8] border border-[#CFE3E2] text-xs font-mono font-semibold text-[#123A57] tabular-nums shrink-0">
              {stepCursor === null
                ? 'Final State'
                : stepCursor < 0
                ? 'Initial |0…0⟩'
                : `Step t${stepCursor + 1} / ${MAX_STEPS}`}
            </span>
          </div>

          <CircuitCanvas
            numQubits={numQubits}
            grid={grid}
            inspectQubit={inspectQubit}
            selectedGate={selectedGate}
            stepCursor={stepCursor}
            isPlaying={isPlaying}
            lastRippleKey={lastRippleKey}
            dissolvingKey={dissolvingKey}
            focusedSlot={focusedSlot}
            onFocusSlot={(q, s) => setFocusedSlot({ q, s })}
            onSelectInspectQubit={onChangeInspectQubit}
            onSelectStepCursor={(step) => {
              setIsPlaying(false);
              setStepCursor((prev) => (prev === step ? null : step));
            }}
            onPlaceGate={handlePlaceGate}
            onRemoveGate={handleRemoveGate}
            onCycleCnotTarget={handleCycleCnotTarget}
          />

          <div className="flex items-center justify-between pt-2.5 text-[11px] font-mono text-[#457B9D] shrink-0">
            <span>Tip: Click ● or ⊕ on CNOT to retarget wire</span>
            <button
              type="button"
              onClick={() => onNavigate('/labs')}
              className="font-sans font-bold text-[#123A57] hover:text-[#457B9D] cursor-pointer"
            >
              Browse 10 Labs →
            </button>
          </div>
        </section>

        {/* RIGHT INSPECTOR: Bloch Sphere | Probabilities | Coin Flip Lab */}
        <aside className="qsb-glass rounded-2xl p-3.5 flex flex-col min-h-0">
          <InspectorTabs activeTab={inspectorTab} onSelectTab={setInspectorTab} />

          <div className="flex-1 min-h-0 overflow-y-auto pt-3 pr-0.5">
            {inspectorTab === 'bloch' && (
              <BlochSphere
                vector={activeBloch}
                numQubits={numQubits}
                selectedQubit={inspectQubit}
                collapsePulseKey={collapsePulseKey}
                collapsedResultLabel={shotResults?.lastCollapsedLabel ?? null}
                onSelectQubit={onChangeInspectQubit}
              />
            )}

            {inspectorTab === 'probabilities' && (
              <ProbabilityBars
                probabilities={currentSnapshot.probabilities}
                shotResults={shotResults}
                onRunShots={handleRunShots}
              />
            )}

            {inspectorTab === 'coin' && (
              <CoinFlipLab probZeroOnQ0={q0Prob0} isHActiveOnQ0={isHActiveOnQ0} />
            )}
          </div>
        </aside>
      </div>

      {/* DESKTOP FLOATING BOTTOM TRANSPORT BAR */}
      <div className="hidden lg:block shrink-0">
        <TransportBar
          isPlaying={isPlaying}
          stepCursor={stepCursor}
          maxSteps={MAX_STEPS}
          onStepPrev={handleStepPrev}
          onTogglePlay={() => {
            if (!isPlaying && stepCursor === null) {
              setStepCursor(-1);
            }
            setIsPlaying((p) => !p);
          }}
          onStepNext={handleStepNext}
          onJumpFinal={() => {
            setIsPlaying(false);
            setStepCursor(null);
          }}
          onReset={handleClearCircuit}
          onRunShots={handleRunShots}
        />
      </div>

      {/* ============================================================
          MOBILE / TABLET SHEET VIEW (lg:hidden)
      ============================================================ */}
      <div className="lg:hidden space-y-3">
        {mobileTab === 'gates' && (
          <section className="qsb-glass rounded-2xl p-4 space-y-3 animate-panel-enter">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#123A57]">
                Quantum Gates
              </h2>
              <button
                type="button"
                onClick={() => handleQuickAppend(selectedGate)}
                className="min-h-[40px] px-3 rounded-xl bg-[#123A57] hover:bg-[#457B9D] text-xs font-bold text-white cursor-pointer"
              >
                + Add {selectedGate} to q[{inspectQubit}]
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WORKBENCH_GATES.map((gate) => (
                <GateTile
                  key={gate.type}
                  gate={gate}
                  isSelected={selectedGate === gate.type}
                  onSelect={(type) => {
                    setSelectedGate(type);
                    showToast(`${type} selected — switch to Circuit tab to place.`);
                  }}
                  onQuickAppend={handleQuickAppend}
                />
              ))}
            </div>
          </section>
        )}

        {mobileTab === 'circuit' && (
          <section className="qsb-glass rounded-2xl p-4 space-y-3 animate-panel-enter">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#123A57]">{statusSummary}</p>
              <button
                type="button"
                onClick={handleClearCircuit}
                className="min-h-[38px] px-2.5 rounded-lg border border-[#CFE3E2] bg-white text-xs font-semibold text-[#457B9D] cursor-pointer shrink-0"
              >
                Reset
              </button>
            </div>

            <CircuitCanvas
              numQubits={numQubits}
              grid={grid}
              inspectQubit={inspectQubit}
              selectedGate={selectedGate}
              stepCursor={stepCursor}
              isPlaying={isPlaying}
              lastRippleKey={lastRippleKey}
              dissolvingKey={dissolvingKey}
              focusedSlot={focusedSlot}
              onFocusSlot={(q, s) => setFocusedSlot({ q, s })}
              onSelectInspectQubit={onChangeInspectQubit}
              onSelectStepCursor={(step) => {
                setIsPlaying(false);
                setStepCursor((prev) => (prev === step ? null : step));
              }}
              onPlaceGate={handlePlaceGate}
              onRemoveGate={handleRemoveGate}
              onCycleCnotTarget={handleCycleCnotTarget}
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleStepPrev}
                  aria-label="Step back"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[#CFE3E2] bg-white flex items-center justify-center text-[#123A57] cursor-pointer"
                >
                  <StepBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPlaying && stepCursor === null) setStepCursor(-1);
                    setIsPlaying((p) => !p);
                  }}
                  aria-label="Play or pause"
                  className="min-h-[44px] px-4 rounded-xl bg-[#123A57] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleStepNext}
                  aria-label="Step forward"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[#CFE3E2] bg-white flex items-center justify-center text-[#123A57] cursor-pointer"
                >
                  <StepForward className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleRunShots();
                  setMobileTab('results');
                  setInspectorTab('probabilities');
                }}
                className="min-h-[44px] px-3.5 rounded-xl bg-[#123A57] hover:bg-[#457B9D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-[#C7A66A]" />
                <span>Run 1,000</span>
              </button>
            </div>
          </section>
        )}

        {mobileTab === 'results' && (
          <section className="qsb-glass rounded-2xl p-4 space-y-3.5 animate-panel-enter">
            <InspectorTabs activeTab={inspectorTab} onSelectTab={setInspectorTab} />
            {inspectorTab === 'bloch' && (
              <BlochSphere
                vector={activeBloch}
                numQubits={numQubits}
                selectedQubit={inspectQubit}
                collapsePulseKey={collapsePulseKey}
                collapsedResultLabel={shotResults?.lastCollapsedLabel ?? null}
                onSelectQubit={onChangeInspectQubit}
              />
            )}
            {inspectorTab === 'probabilities' && (
              <ProbabilityBars
                probabilities={currentSnapshot.probabilities}
                shotResults={shotResults}
                onRunShots={handleRunShots}
              />
            )}
            {inspectorTab === 'coin' && (
              <CoinFlipLab probZeroOnQ0={q0Prob0} isHActiveOnQ0={isHActiveOnQ0} />
            )}
          </section>
        )}

        {/* Mobile Bottom Sheet Tab Bar: Gates | Circuit | Results */}
        <nav
          aria-label="Mobile Studio Panels"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-[#CFE3E2] bg-[#F6FBF8]/95 backdrop-blur-lg px-3 py-2 grid grid-cols-3 gap-2"
        >
          {(
            [
              { id: 'gates', label: 'Gates', icon: SlidersHorizontal },
              { id: 'circuit', label: 'Circuit', icon: Cpu },
              { id: 'results', label: 'Results', icon: BarChart3 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`min-h-[44px] rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#123A57] text-white'
                    : 'bg-white border border-[#CFE3E2] text-[#457B9D]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
