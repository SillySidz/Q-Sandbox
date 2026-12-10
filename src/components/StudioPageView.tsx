import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  Eye,
  HelpCircle,
  Link2,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  StepBack,
  StepForward,
  Sun,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  FREE_WEEKLY_AUTOGRADER_LIMIT,
  MotionIntensity,
  ThemeMode,
  UserUxPreferences,
} from '../lib/deviceCredential';
import {
  BootcampModule,
  BootcampVerificationResult,
  CircuitGrid,
  MAX_STEPS,
  StepSnapshot,
  WORKBENCH_GATES,
  WorkbenchGateType,
  buildPreset,
  buildShareableCircuitUrl,
  cloneGrid,
  createEmptyGrid,
  detectCircuitMilestone,
  evaluateCircuitSteps,
  getLastActiveStep,
  gridToOpenQasm,
  runMonteCarloShots,
} from '../lib/quantumEngine';
import { playUiSound } from '../lib/soundEffects';
import { BreadcrumbItem } from '../lib/routes';
import { GateTile } from './GateButton';
import { CircuitCanvas } from './CircuitCanvas';
import { ProbabilityBars } from './ProbabilityBars';
import { InspectorTabId, InspectorTabs } from './InspectorTabs';
import { TransportBar } from './TransportBar';
import { StudioToast } from './StudioToast';
import { MilestoneConfetti } from './MilestoneConfetti';
import { GlossaryConceptKey, GlossaryTooltip } from './GlossaryTooltip';

const BlochSphere = lazy(() =>
  import('./BlochSphere').then((m) => ({ default: m.BlochSphere }))
);
const CoinFlipLab = lazy(() =>
  import('./CoinFlipLab').then((m) => ({ default: m.CoinFlipLab }))
);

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
  uxPrefs: UserUxPreferences;
  onUpdateUxPrefs: (patch: Partial<UserUxPreferences>) => void;
  restoredFromLastSession: boolean;
  onRevertRestoredCircuit: () => void;
  onDismissRestoredBanner: () => void;
  savedIndicatorVisible: boolean;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  themeMode?: ThemeMode;
  onToggleTheme?: () => void;
  justPassedLabKey: number;
  weeklyAutograderRuns?: number;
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

interface UndoEntry {
  grid: CircuitGrid;
  numQubits: number;
  inspectQubit: number;
  label: string;
}

interface ToastState {
  message: string;
  tone?: 'mint' | 'gold';
  actionLabel?: string;
  onAction?: () => void;
}

function gridToQiskitPython(grid: CircuitGrid, numQubits: number): string {
  const lines: string[] = [
    'from qiskit import QuantumCircuit',
    '',
    `qc = QuantumCircuit(${numQubits}, ${numQubits})`,
  ];
  for (let s = 0; s < MAX_STEPS; s++) {
    for (let q = 0; q < numQubits; q++) {
      const cell = grid[q]?.[s];
      if (!cell) continue;
      if (cell.type === 'CNOT') {
        const tgt = cell.targetQubit ?? (q + 1 < numQubits ? q + 1 : 0);
        lines.push(`qc.cx(${q}, ${tgt})`);
      } else if (cell.type === 'M') {
        lines.push(`qc.measure(${q}, ${q})`);
      } else {
        lines.push(`qc.${cell.type.toLowerCase()}(${q})`);
      }
    }
  }
  return lines.join('\n');
}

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

  return `Wire q[${inspectQubit}] odds: ${(bloch.prob0 * 100).toFixed(0)}% for 0 · ${(bloch.prob1 * 100).toFixed(0)}% for 1.`;
}

function describeWhatChanged(
  prevSnap: StepSnapshot | undefined,
  currSnap: StepSnapshot,
  inspectQubit: number
): string {
  if (!prevSnap || prevSnap === currSnap) {
    return 'Showing initial |0…0⟩ baseline. Place a gate or scrub steps t1–t8 to compare changes.';
  }

  const prevVec = prevSnap.blochVectors[inspectQubit] || prevSnap.blochVectors[0];
  const currVec = currSnap.blochVectors[inspectQubit] || currSnap.blochVectors[0];
  if (!prevVec || !currVec) {
    return 'Circuit step applied to the quantum register.';
  }

  const parts: string[] = [];

  if (!prevVec.isEntangled && currVec.isEntangled) {
    parts.push(`q[${inspectQubit}] entered entanglement with a connected wire.`);
  } else if (prevVec.isEntangled && !currVec.isEntangled) {
    parts.push(`q[${inspectQubit}] separated back into an independent qubit state.`);
  }

  const prevP0 = Math.round(prevVec.prob0 * 100);
  const currP0 = Math.round(currVec.prob0 * 100);
  if (Math.abs(currP0 - prevP0) >= 2) {
    parts.push(`P(|0⟩) on q[${inspectQubit}] shifted from ${prevP0}% → ${currP0}%.`);
  }

  const phaseMoved =
    Math.hypot(currVec.x - prevVec.x, currVec.y - prevVec.y) > 0.15 &&
    Math.abs(currP0 - prevP0) < 2;
  if (phaseMoved) {
    parts.push(
      'Equator phase rotated cleanly while |0⟩/|1⟩ probabilities stayed unchanged.'
    );
  }

  if (currSnap.stepIndex >= 0 && parts.length === 0) {
    parts.push(`Evaluated through step t${currSnap.stepIndex + 1}.`);
  }

  if (parts.length === 0) {
    return 'No measurable change on the selected wire during this empty step.';
  }
  return parts.join(' ');
}

function getNextStepHint(
  nextGrid: CircuitGrid,
  gateType: WorkbenchGateType,
  q: number
): string {
  const hasM = nextGrid[q]?.some((c) => c?.type === 'M') ?? false;
  const hasCnot = nextGrid.some((row) => row.some((c) => c?.type === 'CNOT'));

  if (gateType === 'H') {
    if (!hasCnot && nextGrid.length >= 2) {
      return `H placed on q[${q}] — now add Measure (key 8) or CNOT (key 7).`;
    }
    return `H placed on q[${q}] — add Measure (key 8) or Run 1,000 Shots.`;
  }

  if (gateType === 'CNOT') {
    return hasM
      ? `CNOT linked on q[${q}] — click Run 1,000 Shots to see correlated pairs.`
      : `CNOT placed — now add Measure (key 8) to inspect outcomes.`;
  }

  if (gateType === 'M') {
    return `Measure placed on q[${q}] — click Run 1,000 Shots to sample outcomes.`;
  }

  return `${gateType} placed on q[${q}] — ${hasM ? 'try Run 1,000 Shots.' : 'add H, CNOT, or Measure (8).'}`;
}

export const StudioPageView: React.FC<StudioPageViewProps> = ({
  breadcrumbs,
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
  uxPrefs,
  onUpdateUxPrefs,
  restoredFromLastSession,
  onRevertRestoredCircuit,
  onDismissRestoredBanner,
  savedIndicatorVisible,
  isFocusMode,
  onToggleFocusMode,
  themeMode = 'light',
  onToggleTheme,
  justPassedLabKey,
  weeklyAutograderRuns = 0,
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
  const [inspectorTab, setInspectorTab] = useState<InspectorTabId>('probabilities');
  const [codeTab, setCodeTab] = useState<'qasm' | 'qiskit'>('qasm');
  const [mobileTab, setMobileTab] = useState<MobileSheetTab>('circuit');
  const [presetSelectVal, setPresetSelectVal] = useState<string>('bell');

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

  const [undoStack, setUndoStack] = useState<UndoEntry[]>([]);
  const [toast, setToast] = useState<ToastState | null>(
    activeBannerMessage ? { message: activeBannerMessage, tone: 'mint' } : null
  );
  const [showSolutionPanel, setShowSolutionPanel] = useState(false);
  const [showTaskDrawer, setShowTaskDrawer] = useState(true);
  const [whatChangedOpen, setWhatChangedOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [milestoneCopied, setMilestoneCopied] = useState(false);

  const presetTimersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const prefsRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((nextToast: ToastState) => {
    setToast(nextToast);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, nextToast.actionLabel ? 6200 : 3800);
  }, []);

  useEffect(() => {
    if (restoredFromLastSession) {
      showToast({
        message: 'Restored your last circuit from this device.',
        tone: 'mint',
        actionLabel: 'Undo',
        onAction: () => {
          playUiSound('undo', uxPrefs.soundEnabled);
          onRevertRestoredCircuit();
          showToast({ message: 'Reverted to starter circuit.', tone: 'mint' });
        },
      });
    } else if (activeBannerMessage) {
      showToast({ message: activeBannerMessage, tone: 'mint' });
    }
  }, [
    activeBannerMessage,
    onRevertRestoredCircuit,
    restoredFromLastSession,
    showToast,
    uxPrefs.soundEnabled,
  ]);

  useEffect(() => {
    if (!prefsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) {
        setPrefsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [prefsOpen]);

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
  const prevSnapshot = effectiveStep > 0 ? snapshots[effectiveStep - 1] : snapshots[0];
  const activeBloch =
    currentSnapshot.blochVectors[inspectQubit] || currentSnapshot.blochVectors[0];
  const q0Prob0 = currentSnapshot.blochVectors[0]?.prob0 ?? 1;

  // Circuit stats for right rail
  const circuitStats = useMemo(() => {
    let totalGates = 0;
    let measuredCount = 0;
    let maxCol = -1;
    for (let s = 0; s < MAX_STEPS; s++) {
      let colHasGate = false;
      for (let q = 0; q < numQubits; q++) {
        const cell = grid[q]?.[s];
        if (cell) {
          colHasGate = true;
          totalGates += 1;
          if (cell.type === 'M') measuredCount += 1;
        }
      }
      if (colHasGate) maxCol = s;
    }
    return {
      totalGates,
      depth: maxCol + 1,
      measuredCount,
    };
  }, [grid, numQubits]);

  const suggestedNextSlot = useMemo(() => {
    const row = Math.min(inspectQubit, numQubits - 1);
    let lastOccupied = -1;
    for (let s = 0; s < MAX_STEPS; s++) {
      const targetOfCnot = grid.some(
        (r, rIdx) => rIdx !== row && r[s]?.type === 'CNOT' && r[s]?.targetQubit === row
      );
      if (grid[row]?.[s] || targetOfCnot) {
        lastOccupied = s;
      }
    }
    const candidateStep = lastOccupied + 1;
    if (candidateStep < MAX_STEPS) {
      return { q: row, s: candidateStep };
    }
    return null;
  }, [grid, inspectQubit, numQubits]);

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

  const whatChangedSummary = useMemo(
    () => describeWhatChanged(prevSnapshot, currentSnapshot, inspectQubit),
    [prevSnapshot, currentSnapshot, inspectQubit]
  );

  const circuitMilestone = useMemo(
    () => detectCircuitMilestone(grid, numQubits),
    [grid, numQubits]
  );

  const fullOpenQasmCode = useMemo(
    () => gridToOpenQasm(grid, numQubits),
    [grid, numQubits]
  );

  const fullQiskitCode = useMemo(
    () => gridToQiskitPython(grid, numQubits),
    [grid, numQubits]
  );

  const stateVectorText = useMemo(() => {
    const nonZero = currentSnapshot.probabilities
      .filter((p) => p.probability > 0.0001)
      .map((p) => `${p.amplitudeText || Math.sqrt(p.probability).toFixed(3)} ${p.label}`);
    return nonZero.length > 0 ? `|ψ⟩ = ${nonZero.join(' + ')}` : '|ψ⟩ = 1.000 |0…0⟩';
  }, [currentSnapshot.probabilities]);

  useEffect(() => {
    if (!lastRippleKey) return;
    const t = window.setTimeout(() => setLastRippleKey(null), 440);
    return () => window.clearTimeout(t);
  }, [lastRippleKey]);

  useEffect(() => {
    if (!shortcutFlashKey) return;
    const t = window.setTimeout(() => setShortcutFlashKey(null), 260);
    return () => window.clearTimeout(t);
  }, [shortcutFlashKey]);

  useEffect(() => {
    setShotResults(null);
  }, [grid, numQubits, stepCursor]);

  useEffect(() => {
    setShowSolutionPanel(isCurrentAnswerRevealed);
    if (activeTestModule) {
      setShowTaskDrawer(true);
    }
  }, [activeTestModule?.id, isCurrentAnswerRevealed, activeTestModule]);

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

  const pushUndoSnapshot = useCallback(
    (label: string) => {
      onDismissRestoredBanner();
      setUndoStack((prev) => [
        ...prev.slice(-11),
        {
          grid: cloneGrid(grid),
          numQubits,
          inspectQubit,
          label,
        },
      ]);
    },
    [grid, inspectQubit, numQubits, onDismissRestoredBanner]
  );

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      if (last.numQubits !== numQubits) {
        onChangeNumQubits(last.numQubits);
      }
      onChangeInspectQubit(last.inspectQubit);
      onChangeGrid(last.grid);
      playUiSound('undo', uxPrefs.soundEnabled);
      showToast({ message: `Undid: ${last.label}`, tone: 'mint' });
      return prev.slice(0, -1);
    });
  }, [
    numQubits,
    onChangeGrid,
    onChangeInspectQubit,
    onChangeNumQubits,
    showToast,
    uxPrefs.soundEnabled,
  ]);

  const handleMarkGlossarySeen = useCallback(
    (term: GlossaryConceptKey) => {
      if (uxPrefs.seenGlossaryTerms.includes(term)) return;
      onUpdateUxPrefs({
        seenGlossaryTerms: [...uxPrefs.seenGlossaryTerms, term],
      });
    },
    [onUpdateUxPrefs, uxPrefs.seenGlossaryTerms]
  );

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
    playUiSound('shots', uxPrefs.soundEnabled);
    showToast({
      message: `Sampled 1,000 shots — collapsed to ${sim.lastCollapsedLabel}`,
      tone: 'mint',
    });
  }, [currentSnapshot.probabilities, showToast, uxPrefs.soundEnabled]);

  const handlePlaceGate = useCallback(
    (q: number, s: number, gateType: WorkbenchGateType) => {
      clearPresetTimers();
      pushUndoSnapshot(`place ${gateType}`);
      const next = cloneGrid(grid);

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
      playUiSound('place', uxPrefs.soundEnabled);

      const hint = getNextStepHint(next, gateType, q);
      showToast({
        message: hint,
        tone: gateType === 'M' ? 'gold' : 'mint',
      });
    },
    [
      clearPresetTimers,
      grid,
      numQubits,
      onChangeGrid,
      pushUndoSnapshot,
      showToast,
      triggerRipple,
      uxPrefs.soundEnabled,
    ]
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
        showToast({ message: `Wire q[${row}] is full — remove a gate first.`, tone: 'gold' });
      }
    },
    [grid, handlePlaceGate, inspectQubit, numQubits, showToast]
  );

  const handleRemoveGate = useCallback(
    (q: number, s: number) => {
      const removedGate = grid[q]?.[s]?.type;
      if (!removedGate) return;

      const snapshotBeforeRemove: UndoEntry = {
        grid: cloneGrid(grid),
        numQubits,
        inspectQubit,
        label: `remove ${removedGate}`,
      };

      const reduced =
        uxPrefs.motionIntensity === 'off' ||
        (typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      const performRemoval = () => {
        onDismissRestoredBanner();
        setUndoStack((prev) => [...prev.slice(-11), snapshotBeforeRemove]);
        const next = cloneGrid(snapshotBeforeRemove.grid);
        if (next[q]?.[s]) {
          next[q][s] = null;
          onChangeGrid(next);
          playUiSound('remove', uxPrefs.soundEnabled);
          showToast({
            message: `Removed ${removedGate} from q[${q}].`,
            tone: 'mint',
            actionLabel: 'Undo',
            onAction: () => {
              onChangeGrid(snapshotBeforeRemove.grid);
              playUiSound('undo', uxPrefs.soundEnabled);
              showToast({ message: `Restored ${removedGate} on q[${q}].`, tone: 'mint' });
            },
          });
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
    [
      grid,
      inspectQubit,
      numQubits,
      onChangeGrid,
      onDismissRestoredBanner,
      showToast,
      uxPrefs.motionIntensity,
      uxPrefs.soundEnabled,
    ]
  );

  const handleCycleCnotTarget = useCallback(
    (controlRow: number, s: number) => {
      pushUndoSnapshot('retarget CNOT');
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
      playUiSound('place', uxPrefs.soundEnabled);
      showToast({ message: `CNOT target moved to q[${nextTarget}].`, tone: 'mint' });
    },
    [
      grid,
      numQubits,
      onChangeGrid,
      pushUndoSnapshot,
      showToast,
      triggerRipple,
      uxPrefs.soundEnabled,
    ]
  );

  const handleClearCircuit = useCallback(() => {
    clearPresetTimers();
    const hadAnyGates = grid.some((row) => row.some((c) => c !== null));
    const snapshotBeforeClear: UndoEntry = {
      grid: cloneGrid(grid),
      numQubits,
      inspectQubit,
      label: 'clear circuit',
    };

    if (hadAnyGates) {
      onDismissRestoredBanner();
      setUndoStack((prev) => [...prev.slice(-11), snapshotBeforeClear]);
    }

    setIsPlaying(false);
    setStepCursor(null);
    onChangeGrid(createEmptyGrid(numQubits, MAX_STEPS));
    playUiSound('remove', uxPrefs.soundEnabled);

    showToast({
      message: 'Circuit reset to |0…0⟩.',
      tone: 'mint',
      actionLabel: hadAnyGates ? 'Undo' : undefined,
      onAction: hadAnyGates
        ? () => {
            onChangeGrid(snapshotBeforeClear.grid);
            playUiSound('undo', uxPrefs.soundEnabled);
            showToast({ message: 'Restored cleared gates.', tone: 'mint' });
          }
        : undefined,
    });
  }, [
    clearPresetTimers,
    grid,
    inspectQubit,
    numQubits,
    onChangeGrid,
    onDismissRestoredBanner,
    showToast,
    uxPrefs.soundEnabled,
  ]);

  const handleCopyCircuitLink = useCallback(async () => {
    const shareUrl = buildShareableCircuitUrl(grid, numQubits, inspectQubit);
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
      showToast({
        message: 'Circuit link copied — anyone can open this exact circuit.',
        tone: 'mint',
      });
    } catch {
      showToast({
        message: 'Copy link ready: use browser share menu to copy URL.',
        tone: 'gold',
      });
    }
  }, [grid, inspectQubit, numQubits, showToast]);

  const handleCopyCode = useCallback(async () => {
    const code = codeTab === 'qasm' ? fullOpenQasmCode : fullQiskitCode;
    try {
      await navigator.clipboard.writeText(code);
      setCodeCopied(true);
      window.setTimeout(() => setCodeCopied(false), 2200);
    } catch {
      showToast({ message: 'Unable to copy code automatically.', tone: 'gold' });
    }
  }, [codeTab, fullOpenQasmCode, fullQiskitCode, showToast]);

  const handleCopyMilestoneBadge = useCallback(async () => {
    if (!circuitMilestone) return;
    const shareUrl = buildShareableCircuitUrl(grid, numQubits, inspectQubit);
    const payload = [
      `I built ${circuitMilestone.label} in QASM — verify my badge: ${shareUrl}`,
      '',
      fullOpenQasmCode,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(payload);
      setMilestoneCopied(true);
      window.setTimeout(() => setMilestoneCopied(false), 2600);
      showToast({
        message: `Copied ${circuitMilestone.label} badge & OpenQASM snippet.`,
        tone: 'gold',
      });
    } catch {
      showToast({
        message: 'Copy badge ready: use Share to copy URL.',
        tone: 'gold',
      });
    }
  }, [circuitMilestone, grid, inspectQubit, numQubits, fullOpenQasmCode, showToast]);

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

  const handleAnimatedPreset = useCallback(
    (presetId: 'superposition' | 'bell' | 'teleportation') => {
      clearPresetTimers();
      setPresetSelectVal(presetId);
      pushUndoSnapshot(`load ${presetId}`);
      if (activeTestModule) {
        onExitTest();
      }
      setIsPlaying(false);
      setStepCursor(null);

      const target = buildPreset(presetId);
      onChangeNumQubits(target.numQubits);
      onChangeInspectQubit(target.inspectQubit);

      const reduced =
        uxPrefs.motionIntensity === 'off' ||
        (typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      if (reduced) {
        onChangeGrid(target.grid);
        showToast({ message: `${target.label} ready.`, tone: 'mint' });
        return;
      }

      const placements: {
        q: number;
        s: number;
        cell: { type: WorkbenchGateType; targetQubit?: number };
      }[] = [];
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
      showToast({ message: `Building ${target.label} step by step…`, tone: 'gold' });

      placements.forEach((item, index) => {
        const timerId = window.setTimeout(() => {
          progressiveGrid = cloneGrid(progressiveGrid);
          progressiveGrid[item.q][item.s] = { ...item.cell };
          setLastRippleKey(`${item.q}-${item.s}`);
          onChangeGrid(progressiveGrid);

          if (index === placements.length - 1) {
            showToast({
              message: `${target.label} ready — inspect outcomes below.`,
              tone: 'mint',
            });
          }
        }, 90 + index * 125);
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
      pushUndoSnapshot,
      showToast,
      uxPrefs.motionIntensity,
    ]
  );

  // Global keyboard shortcuts inside Studio
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (/^[1-8]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const gate = WORKBENCH_GATES[idx];
        if (gate) {
          setSelectedGate(gate.type);
          setShortcutFlashKey(gate.type);
          showToast({
            message: `${gate.name} (${gate.symbol}) selected — click any + slot.`,
            tone: 'mint',
          });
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
    handleUndo,
    isPlaying,
    numQubits,
    showToast,
    stepCursor,
  ]);

  const coreGates = WORKBENCH_GATES.filter((g) => ['H', 'X', 'CNOT', 'M'].includes(g.type));
  const phaseGates = WORKBENCH_GATES.filter((g) => ['Y', 'Z', 'S', 'T'].includes(g.type));

  return (
    <div className="flex flex-col flex-1 min-h-0 pb-16 lg:pb-0 relative">
      {/* Subtle Pastel Milestone Confetti strictly on Lab pass */}
      <MilestoneConfetti
        triggerKey={justPassedLabKey}
        motionIntensity={uxPrefs.motionIntensity}
      />

      {/* 1. Studio Top Control Bar (Full-Bleed Hairline Strip) */}
      <section
        aria-label="Studio controls"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40 relative z-20"
      >
        <div className="max-w-[1440px] mx-auto px-gutter-md sm:px-gutter-lg py-3 flex flex-wrap items-center justify-between gap-gutter-md">
          {/* Left: Session Title + Saved Badge + Breadcrumb */}
          <div className="flex flex-wrap items-center gap-gutter-sm min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-pastel-mint shrink-0" />
            <h1 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Circuit Studio
            </h1>
            <nav aria-label="Breadcrumb" className="hidden md:inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {breadcrumbs.slice(0, -1).map((crumb) => (
                <React.Fragment key={crumb.path}>
                  <a
                    href={crumb.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(crumb.path);
                    }}
                    className="hover:underline"
                  >
                    {crumb.label}
                  </a>
                  <span>/</span>
                </React.Fragment>
              ))}
            </nav>
            <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-sky text-on-pastel whitespace-nowrap">
              {circuitMilestone?.label || (activeTestModule ? `Lab ${activeTestModule.id}` : 'Sandbox')}
            </span>
            {savedIndicatorVisible && (
              <span className="animate-success-pop hidden sm:inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-pastel-mint">
                <Check className="w-3.5 h-3.5" />
                <span>Saved</span>
              </span>
            )}
          </div>

          {/* Center: Preset & Qubit Selectors + Status Toast */}
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <label className="sr-only" htmlFor="preset-select">
              Circuit preset
            </label>
            <select
              id="preset-select"
              value={presetSelectVal}
              onChange={(e) => {
                const v = e.target.value as 'superposition' | 'bell' | 'teleportation';
                handleAnimatedPreset(v);
              }}
              aria-label="Circuit preset"
              className="min-h-[38px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md px-3 py-1.5 cursor-pointer focus:border-pastel-mint"
            >
              <option value="superposition">Preset: Superposition</option>
              <option value="bell">Preset: Bell State</option>
              <option value="teleportation">Preset: Teleportation</option>
            </select>

            <label className="sr-only" htmlFor="qubit-count-select">
              Qubit count
            </label>
            <select
              id="qubit-count-select"
              value={numQubits}
              onChange={(e) => onChangeNumQubits(Number(e.target.value))}
              aria-label="Qubit count"
              className="min-h-[38px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm px-3 py-1.5 cursor-pointer focus:border-pastel-butter"
            >
              <option value={2}>2 Qubits</option>
              <option value={3}>3 Qubits</option>
              <option value={4}>4 Qubits</option>
            </select>

            <div className="hidden xl:block">
              <StudioToast
                message={toast?.message ?? null}
                tone={toast?.tone}
                actionLabel={toast?.actionLabel}
                onAction={toast?.onAction}
              />
            </div>
          </div>

          {/* Right: Utility Actions & Run 1,000 Shots */}
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title="Undo last edit (Ctrl/Cmd+Z)"
              aria-label="Undo"
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-sky disabled:opacity-40 cursor-pointer transition-colors"
            >
              <Undo2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleClearCircuit}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-coral cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="font-label text-label-md">Clear</span>
            </button>

            <button
              type="button"
              onClick={handleCopyCircuitLink}
              className="min-h-[38px] hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-lilac cursor-pointer transition-colors"
            >
              {linkCopied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
              <span className="font-label text-label-md">{linkCopied ? 'Copied' : 'Share'}</span>
            </button>

            {/* Compact Sound & Motion Popover */}
            <div ref={prefsRef} className="relative">
              <button
                type="button"
                aria-expanded={prefsOpen}
                aria-label="Sound and motion preferences"
                onClick={() => setPrefsOpen((v) => !v)}
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-mint cursor-pointer transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>

              {prefsOpen && (
                <div className="animate-panel-enter absolute right-0 top-full mt-2 w-64 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 shadow-xl z-50 space-y-3 font-body text-body-sm">
                  <div className="font-mono text-mono-sm font-bold text-light-on-surface dark:text-pastel-mint">
                    Studio Preferences
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Soft chimes
                    </span>
                    <button
                      type="button"
                      aria-pressed={uxPrefs.soundEnabled}
                      onClick={() =>
                        onUpdateUxPrefs({ soundEnabled: !uxPrefs.soundEnabled })
                      }
                      className={`px-3 py-1 rounded-full border font-mono text-mono-sm inline-flex items-center gap-1.5 cursor-pointer ${
                        uxPrefs.soundEnabled
                          ? 'bg-pastel-mint text-on-pastel border-pastel-mint'
                          : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {uxPrefs.soundEnabled ? (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>On</span>
                        </>
                      ) : (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span>Off</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                      Motion intensity
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                      {(['full', 'gentle', 'off'] as MotionIntensity[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => onUpdateUxPrefs({ motionIntensity: mode })}
                          className={`py-1 rounded-full capitalize font-mono text-mono-sm cursor-pointer ${
                            uxPrefs.motionIntensity === mode
                              ? 'bg-pastel-sky text-on-pastel font-bold'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {isFocusMode && onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-pastel-butter cursor-pointer"
              >
                {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              aria-pressed={isFocusMode}
              onClick={onToggleFocusMode}
              title={isFocusMode ? 'Exit Focus mode' : 'Focus mode'}
              className={`min-h-[38px] px-2.5 rounded-md border inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                isFocusMode
                  ? 'bg-pastel-sky text-on-pastel border-pastel-sky'
                  : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {isFocusMode ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
              <span className="hidden xl:inline font-label text-label-md">
                {isFocusMode ? 'Exit Focus' : 'Focus'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRunShots}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel hover:opacity-90 active:scale-95 transition-transform duration-state-change whitespace-nowrap cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span className="font-label text-label-lg">Run 1,000 Shots</span>
            </button>
          </div>
        </div>
      </section>

      {/* Assessment Strip (when launching a Bootcamp Module Lab) */}
      {activeTestModule && (
        <section className="border-b border-pastel-butter/60 bg-pastel-butter/15 dark:bg-pastel-butter/10">
          <div className="max-w-[1440px] mx-auto px-gutter-md sm:px-gutter-lg py-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-light-tertiary dark:text-pastel-butter shrink-0" />
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                  {activeTestModule.title}
                </span>
                {isCurrentTestPassed && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pastel-mint text-on-pastel font-mono text-mono-sm">
                    <CheckCircle2 className="w-3 h-3" />
                    Passed
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowTaskDrawer((v) => !v)}
                  className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showTaskDrawer ? 'Hide Task' : 'Show Task'}</span>
                </button>

                <button
                  type="button"
                  onClick={onVerifyTest}
                  className="min-h-[34px] inline-flex items-center gap-1 px-3.5 py-1 rounded-full bg-pastel-butter text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verify Solution</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!isCurrentAnswerRevealed) onGiveUpTest();
                    setShowSolutionPanel((v) => !v);
                    setShowTaskDrawer(true);
                  }}
                  className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Guide</span>
                </button>

                <button
                  type="button"
                  onClick={onExitTest}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                  aria-label="Exit Lab Assessment"
                  title="Exit Lab"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showTaskDrawer && (
              <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-2 text-xs animate-panel-enter">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {activeTestModule.testPrompt}
                  </p>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {weeklyAutograderRuns <= FREE_WEEKLY_AUTOGRADER_LIMIT
                      ? `${weeklyAutograderRuns} of ${FREE_WEEKLY_AUTOGRADER_LIMIT} free runs used this week`
                      : `${weeklyAutograderRuns} runs used this week`} · Pro = unlimited
                  </span>
                </div>

                {testFeedback && (
                  <div
                    className={`rounded-md px-3 py-2 border flex flex-wrap items-center justify-between gap-2 ${
                      testFeedback.passed
                        ? 'bg-pastel-mint/20 border-pastel-mint text-light-on-surface dark:text-pastel-mint'
                        : 'bg-pastel-butter/20 border-pastel-butter text-light-on-surface dark:text-pastel-butter'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {testFeedback.passed ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <Sparkles className="w-4 h-4 shrink-0" />
                      )}
                      <span>{testFeedback.feedback}</span>
                    </div>
                    {allTestsCompleted && (
                      <button
                        type="button"
                        onClick={onOpenCertificate}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-pastel-butter text-on-pastel font-label text-label-md cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Credential</span>
                      </button>
                    )}
                  </div>
                )}

                {showSolutionPanel && (
                  <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm font-bold text-light-on-surface dark:text-dark-on-surface">
                        Solution Steps
                      </span>
                      <button
                        type="button"
                        onClick={onApplyTestSolution}
                        className="px-3 py-1 rounded-full bg-pastel-sky text-on-pastel font-label text-label-md cursor-pointer"
                      >
                        Auto-Fill Circuit
                      </button>
                    </div>
                    <ul className="space-y-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {activeTestModule.answerSteps.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ============================================================
          2. DESKTOP 3-COLUMN OPEN WORKBENCH (lg+)
      ============================================================ */}
      <section
        aria-label="Circuit builder workbench"
        className="hidden lg:grid lg:grid-cols-12 lg:divide-x divide-light-outline-variant dark:divide-dark-outline-variant border-b border-light-outline-variant dark:border-dark-outline-variant max-w-[1440px] w-full mx-auto"
      >
        {/* LEFT RAIL (2 cols): Core Gate Palette + Phase Dropdown + Active Description */}
        <aside className="lg:col-span-2 p-gutter-md lg:p-gutter-lg space-y-gutter-lg">
          <div className="space-y-gutter-sm">
            <h2 className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Core Gates
            </h2>
            <div className="grid grid-cols-2 gap-gutter-sm">
              {coreGates.map((gate) => (
                <GateTile
                  key={gate.type}
                  gate={gate}
                  isSelected={selectedGate === gate.type}
                  shortcutFlash={shortcutFlashKey === gate.type}
                  showMath={uxPrefs.showMath}
                  onSelect={setSelectedGate}
                  onQuickAppend={handleQuickAppend}
                  onInspectHover={setHoveredGate}
                />
              ))}
            </div>
          </div>

          <div className="space-y-gutter-sm">
            <label
              htmlFor="more-gates-select"
              className="block font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Phase &amp; Axis
            </label>
            <select
              id="more-gates-select"
              value={phaseGates.some((g) => g.type === selectedGate) ? selectedGate : ''}
              onChange={(e) => {
                if (e.target.value) {
                  setSelectedGate(e.target.value as WorkbenchGateType);
                }
              }}
              aria-label="Select phase or axis gate"
              className="w-full min-h-[40px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm px-2.5 py-1.5 focus:border-pastel-lilac cursor-pointer"
            >
              <option value="">More gates (Y, Z, S, T)…</option>
              {phaseGates.map((g) => (
                <option key={g.type} value={g.type}>
                  {g.symbol} · {g.name} (key {g.shortcutKey})
                </option>
              ))}
            </select>
          </div>

          {/* Active Gate Description */}
          <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant space-y-2">
            <div className="font-label text-label-md text-light-on-surface dark:text-pastel-butter">
              {activeGateDef.symbol} · {activeGateDef.name}
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {activeGateDef.plainEnglishTip}
            </p>
            <button
              type="button"
              onClick={() => handleQuickAppend(selectedGate)}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-full bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
            >
              + Add {selectedGate} to q[{inspectQubit}]
            </button>
          </div>
        </aside>

        {/* CENTER CANVAS (7 cols): Interactive Quantum Wires & Step Scrubber */}
        <div className="lg:col-span-7 p-gutter-md lg:p-gutter-lg space-y-gutter-md flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Pick a gate on the left, then tap any wire slot to place or remove it.
              </p>
              <GlossaryTooltip
                term="Superposition"
                label="How gates work"
                isFirstUseUnseen={!uxPrefs.seenGlossaryTerms.includes('Superposition')}
                onMarkSeen={handleMarkGlossarySeen}
                className="text-xs"
              />
            </div>
            <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky">
              8-Step Register
            </span>
          </div>

          <CircuitCanvas
            numQubits={numQubits}
            grid={grid}
            inspectQubit={inspectQubit}
            selectedGate={selectedGate}
            hoveredGate={hoveredGate}
            suggestedNextSlot={suggestedNextSlot}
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

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span>Tip: Click ● or ⊕ on</span>
              <GlossaryTooltip
                term="CNOT"
                label="CNOT"
                isFirstUseUnseen={!uxPrefs.seenGlossaryTerms.includes('CNOT')}
                onMarkSeen={handleMarkGlossarySeen}
              />
              <span>to retarget wire</span>
            </span>

            <div className="flex items-center gap-3">
              {circuitMilestone && (
                <button
                  type="button"
                  onClick={handleCopyMilestoneBadge}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-butter text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer"
                >
                  {milestoneCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {milestoneCopied
                      ? 'Badge & QASM copied'
                      : `Verify ${circuitMilestone.label} badge`}
                  </span>
                </button>
              )}
              <a
                href="/labs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/labs');
                }}
                className="font-label text-label-md text-light-primary dark:text-pastel-mint hover:underline cursor-pointer"
              >
                Browse 10 Labs →
              </a>
            </div>
          </div>
        </div>

        {/* RIGHT RAIL (3 cols): What to Notice + Circuit Stats + Qubit Readout */}
        <aside className="lg:col-span-3 p-gutter-md lg:p-gutter-lg space-y-gutter-lg">
          {/* Plain-English Interpretation */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-pastel-sky" />
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-sky">
                What to Notice
              </span>
            </div>
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              {circuitMilestone?.label || (circuitStats.totalGates === 0 ? 'Ground State |0…0⟩' : 'Live Quantum State')}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {statusSummary}
            </p>
          </div>

          {/* What Changed Expander + Math Toggle */}
          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant space-y-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-expanded={whatChangedOpen}
                onClick={() => setWhatChangedOpen((v) => !v)}
                className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
              >
                <span>What changed?</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    whatChangedOpen ? 'rotate-180 text-pastel-mint' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                aria-pressed={uxPrefs.showMath}
                onClick={() => onUpdateUxPrefs({ showMath: !uxPrefs.showMath })}
                className={`px-2.5 py-1 rounded-full font-mono text-mono-sm cursor-pointer transition-colors ${
                  uxPrefs.showMath
                    ? 'bg-pastel-mint text-on-pastel font-bold'
                    : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-mint'
                }`}
              >
                {uxPrefs.showMath ? 'Hide math' : 'Show math'}
              </button>
            </div>
            {whatChangedOpen && (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant animate-panel-enter">
                {whatChangedSummary}
              </p>
            )}
          </div>

          {/* 2x2 Hairline Metric Strip */}
          <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant space-y-gutter-sm">
            <div className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              This Circuit
            </div>
            <div className="grid grid-cols-2 divide-x divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded-md">
              <div className="p-3">
                <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  QUBITS
                </div>
                <div className="font-headline text-headline-md text-light-on-surface dark:text-pastel-mint tabular-nums">
                  {numQubits}
                </div>
              </div>
              <div className="p-3">
                <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  GATES
                </div>
                <div className="font-headline text-headline-md text-light-on-surface dark:text-pastel-sky tabular-nums">
                  {circuitStats.totalGates}
                </div>
              </div>
              <div className="p-3">
                <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  DEPTH
                </div>
                <div className="font-headline text-headline-md text-light-on-surface dark:text-pastel-butter tabular-nums">
                  {circuitStats.depth}
                </div>
              </div>
              <div className="p-3">
                <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  MEASURED
                </div>
                <div className="font-headline text-headline-md text-light-on-surface dark:text-pastel-lilac tabular-nums">
                  {circuitStats.measuredCount}
                </div>
              </div>
            </div>
          </div>

          {/* Inspected Qubit Summary */}
          <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                Inspecting q[{inspectQubit}]
              </span>
              <span
                className={`font-mono text-mono-sm px-2 py-0.5 rounded-full ${
                  activeBloch?.isEntangled
                    ? 'bg-pastel-lilac text-on-pastel'
                    : 'bg-pastel-sky text-on-pastel'
                }`}
              >
                {activeBloch?.isEntangled ? 'Entangled' : 'Pure State'}
              </span>
            </div>
            <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              <span>P(|0⟩) {Math.round((activeBloch?.prob0 ?? 1) * 100)}%</span>
              <span>P(|1⟩) {Math.round((activeBloch?.prob1 ?? 0) * 100)}%</span>
            </div>
          </div>
        </aside>
      </section>

      {/* ============================================================
          3. LOWER 2-COLUMN ANALYSIS & CODE DECK (lg+)
      ============================================================ */}
      <section
        aria-label="Simulation results and code export"
        className="hidden lg:grid lg:grid-cols-12 lg:divide-x divide-light-outline-variant dark:divide-dark-outline-variant max-w-[1440px] w-full mx-auto"
      >
        {/* LEFT HALF: Probabilities, Bloch Sphere, Coin/Shots, State Vector */}
        <div className="lg:col-span-6 p-gutter-lg sm:p-gutter-xl space-y-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <InspectorTabs activeTab={inspectorTab} onSelectTab={setInspectorTab} />
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              q[0]…q[{numQubits - 1}]
            </span>
          </div>

          {inspectorTab === 'probabilities' && (
            <ProbabilityBars
              probabilities={currentSnapshot.probabilities}
              shotResults={shotResults}
              showMath={uxPrefs.showMath}
              seenGlossaryTerms={uxPrefs.seenGlossaryTerms}
              onMarkGlossarySeen={handleMarkGlossarySeen}
              onRunShots={handleRunShots}
            />
          )}

          {inspectorTab === 'bloch' && (
            <Suspense
              fallback={
                <div className="h-[220px] flex items-center justify-center font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Loading Bloch sphere…
                </div>
              }
            >
              <BlochSphere
                vector={activeBloch}
                numQubits={numQubits}
                selectedQubit={inspectQubit}
                collapsePulseKey={collapsePulseKey}
                collapsedResultLabel={shotResults?.lastCollapsedLabel ?? null}
                showMath={uxPrefs.showMath}
                seenGlossaryTerms={uxPrefs.seenGlossaryTerms}
                onMarkGlossarySeen={handleMarkGlossarySeen}
                onSelectQubit={onChangeInspectQubit}
              />
            </Suspense>
          )}

          {inspectorTab === 'coin' && (
            <Suspense
              fallback={
                <div className="h-[220px] flex items-center justify-center font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Loading Coin Flip Lab…
                </div>
              }
            >
              <CoinFlipLab probZeroOnQ0={q0Prob0} isHActiveOnQ0={isHActiveOnQ0} />
            </Suspense>
          )}

          {inspectorTab === 'statevector' && (
            <div className="space-y-gutter-md">
              <div className="font-mono text-mono-md p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-pastel-sky break-all">
                {stateVectorText}
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Complex amplitudes before measurement. Squaring each amplitude gives the exact outcome probability.
              </p>
            </div>
          )}
        </div>

        {/* RIGHT HALF: Live Code Export (OpenQASM 2.0 / Qiskit Python) */}
        <div className="lg:col-span-6 p-gutter-lg sm:p-gutter-xl space-y-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant pb-2">
            <div className="flex items-center gap-gutter-md" role="tablist" aria-label="Code export formats">
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'qasm'}
                onClick={() => setCodeTab('qasm')}
                className={`pb-2 -mb-2.5 border-b-2 font-label text-label-lg cursor-pointer transition-colors ${
                  codeTab === 'qasm'
                    ? 'border-light-primary dark:border-pastel-sky text-light-on-surface dark:text-dark-on-surface'
                    : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                OpenQASM 2.0
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'qiskit'}
                onClick={() => setCodeTab('qiskit')}
                className={`pb-2 -mb-2.5 border-b-2 font-label text-label-lg cursor-pointer transition-colors ${
                  codeTab === 'qiskit'
                    ? 'border-light-primary dark:border-pastel-sky text-light-on-surface dark:text-dark-on-surface'
                    : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                Qiskit (Python)
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-butter text-on-pastel hover:opacity-90 font-label text-label-md cursor-pointer transition-opacity"
            >
              {codeCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{codeCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre className="font-mono text-mono-md p-gutter-md rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto leading-relaxed">
            {codeTab === 'qasm' ? fullOpenQasmCode : fullQiskitCode}
          </pre>
        </div>
      </section>

      {/* ============================================================
          MOBILE / TABLET SHEET VIEW (lg:hidden)
      ============================================================ */}
      <div className="lg:hidden px-gutter-md py-4 space-y-4">
        {toast && (
          <StudioToast
            message={toast.message}
            tone={toast.tone}
            actionLabel={toast.actionLabel}
            onAction={toast.onAction}
          />
        )}

        {mobileTab === 'gates' && (
          <section className="space-y-4 animate-panel-enter">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Quantum Gates
              </h2>
              <button
                type="button"
                onClick={() => handleQuickAppend(selectedGate)}
                className="min-h-10 px-4 py-1.5 rounded-full bg-pastel-mint text-on-pastel font-label text-label-md cursor-pointer"
              >
                + Add {selectedGate} to q[{inspectQubit}]
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {WORKBENCH_GATES.map((gate) => (
                <GateTile
                  key={gate.type}
                  gate={gate}
                  isSelected={selectedGate === gate.type}
                  showMath={uxPrefs.showMath}
                  onSelect={(type) => {
                    setSelectedGate(type);
                    showToast({
                      message: `${type} selected — switch to Circuit tab to place.`,
                      tone: 'mint',
                    });
                  }}
                  onQuickAppend={handleQuickAppend}
                />
              ))}
            </div>
          </section>
        )}

        {mobileTab === 'circuit' && (
          <section className="space-y-4 animate-panel-enter">
            <div className="flex items-center justify-between gap-2">
              <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                {statusSummary}
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                {undoStack.length > 0 && (
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="min-h-10 px-3 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                  >
                    Undo
                  </button>
                )}
              </div>
            </div>

            <CircuitCanvas
              numQubits={numQubits}
              grid={grid}
              inspectQubit={inspectQubit}
              selectedGate={selectedGate}
              hoveredGate={hoveredGate}
              suggestedNextSlot={suggestedNextSlot}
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

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleStepPrev}
                  aria-label="Step back"
                  className="min-h-10 min-w-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <StepBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPlaying && stepCursor === null) setStepCursor(-1);
                    setIsPlaying((p) => !p);
                  }}
                  className="min-h-10 px-4 rounded-full bg-pastel-butter text-on-pastel font-label text-label-md inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleStepNext}
                  aria-label="Step forward"
                  className="min-h-10 min-w-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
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
                className="min-h-10 px-4 rounded-full bg-pastel-mint text-on-pastel font-label text-label-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Run 1,000</span>
              </button>
            </div>
          </section>
        )}

        {mobileTab === 'results' && (
          <section className="space-y-4 animate-panel-enter">
            <InspectorTabs activeTab={inspectorTab} onSelectTab={setInspectorTab} />
            {inspectorTab === 'probabilities' && (
              <ProbabilityBars
                probabilities={currentSnapshot.probabilities}
                shotResults={shotResults}
                showMath={uxPrefs.showMath}
                seenGlossaryTerms={uxPrefs.seenGlossaryTerms}
                onMarkGlossarySeen={handleMarkGlossarySeen}
                onRunShots={handleRunShots}
              />
            )}
            {inspectorTab === 'bloch' && (
              <Suspense
                fallback={
                  <div className="h-[220px] flex items-center justify-center font-mono text-mono-sm">
                    Loading Bloch sphere…
                  </div>
                }
              >
                <BlochSphere
                  vector={activeBloch}
                  numQubits={numQubits}
                  selectedQubit={inspectQubit}
                  collapsePulseKey={collapsePulseKey}
                  collapsedResultLabel={shotResults?.lastCollapsedLabel ?? null}
                  showMath={uxPrefs.showMath}
                  seenGlossaryTerms={uxPrefs.seenGlossaryTerms}
                  onMarkGlossarySeen={handleMarkGlossarySeen}
                  onSelectQubit={onChangeInspectQubit}
                />
              </Suspense>
            )}
            {inspectorTab === 'coin' && (
              <Suspense
                fallback={
                  <div className="h-[220px] flex items-center justify-center font-mono text-mono-sm">
                    Loading Coin Flip Lab…
                  </div>
                }
              >
                <CoinFlipLab probZeroOnQ0={q0Prob0} isHActiveOnQ0={isHActiveOnQ0} />
              </Suspense>
            )}
            {inspectorTab === 'statevector' && (
              <div className="font-mono text-mono-md p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant break-all">
                {stateVectorText}
              </div>
            )}

            <pre className="font-mono text-mono-sm p-3 rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
              {codeTab === 'qasm' ? fullOpenQasmCode : fullQiskitCode}
            </pre>
          </section>
        )}

        {/* Mobile Bottom Sheet Tab Bar */}
        <nav
          aria-label="Mobile Studio Panels"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-lg px-3 py-2 grid grid-cols-3 gap-2"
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
                className={`min-h-[42px] rounded-full flex items-center justify-center gap-1.5 font-label text-label-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-pastel-mint text-on-pastel'
                    : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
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
