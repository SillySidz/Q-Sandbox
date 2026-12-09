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

  const [undoStack, setUndoStack] = useState<UndoEntry[]>([]);
  const [toast, setToast] = useState<ToastState | null>(
    activeBannerMessage ? { message: activeBannerMessage, tone: 'mint' } : null
  );
  const [showSolutionPanel, setShowSolutionPanel] = useState(false);
  const [showTaskDrawer, setShowTaskDrawer] = useState(true);
  const [whatChangedOpen, setWhatChangedOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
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

  // Close preferences popover outside click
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

  // Smart next-slot calculation on the inspected wire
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

  const openQasmSnippet = useMemo(
    () => (circuitMilestone ? gridToOpenQasm(grid, numQubits) : ''),
    [circuitMilestone, grid, numQubits]
  );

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

  const handleCopyMilestoneBadge = useCallback(async () => {
    if (!circuitMilestone) return;
    const shareUrl = buildShareableCircuitUrl(grid, numQubits, inspectQubit);
    const payload = [
      `I built ${circuitMilestone.label} in QASM — verify my badge: ${shareUrl}`,
      '',
      openQasmSnippet,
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
        message: 'Copy badge ready: use Copy link to share your circuit.',
        tone: 'gold',
      });
    }
  }, [circuitMilestone, grid, inspectQubit, numQubits, openQasmSnippet, showToast]);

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
              message: `${target.label} ready — inspect outcomes on the right.`,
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

  // Global keyboard shortcuts inside Studio (1–8, Space, Arrows, R, Backspace, Ctrl/Cmd+Z)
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

  const heightClass = isFocusMode
    ? 'min-h-screen lg:h-screen lg:overflow-hidden'
    : 'min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] lg:overflow-hidden';

  return (
    <div
      className={`${heightClass} flex flex-col justify-between max-w-[1440px] mx-auto w-full px-3 sm:px-5 py-2 pb-20 lg:pb-2.5 gap-2 relative`}
    >
      {/* Subtle Pastel Milestone Confetti strictly on Lab pass */}
      <MilestoneConfetti
        triggerKey={justPassedLabKey}
        motionIntensity={uxPrefs.motionIntensity}
      />

      {/* Top Studio Header Toolbar */}
      <div className="qsb-glass rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0 relative z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#A8DADC]/35 dark:bg-[#193A52] border border-[#457B9D]/40 dark:border-[#2F6F95] flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4 text-[#123A57] dark:text-[#7FD1D8]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base sm:text-lg font-bold text-[#123A57] dark:text-[#EBF5F7] leading-tight">
                Circuit Studio
              </h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] text-[10px] font-mono font-bold text-[#457B9D] dark:text-[#9CC3D5]">
                2–4 Qubits
              </span>
              {savedIndicatorVisible && (
                <span className="animate-success-pop hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#A8DADC]/30 dark:bg-[#193A52]/75 border border-[#457B9D]/35 dark:border-[#7FD1D8]/45 text-[11px] font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                  <Check className="w-3 h-3 text-[#457B9D] dark:text-[#7FD1D8]" />
                  <span>Saved on this device ✓</span>
                </span>
              )}
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-snug">
              <nav aria-label="Breadcrumb" className="inline-flex items-center gap-1 shrink-0">
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={crumb.path}>
                      {idx > 0 && <span aria-hidden="true">/</span>}
                      {isLast ? (
                        <span aria-current="page" className="font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                          {crumb.label}
                        </span>
                      ) : (
                        <a
                          href={crumb.path}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(crumb.path);
                          }}
                          className="hover:text-[#123A57] dark:hover:text-[#7FD1D8] hover:underline"
                        >
                          {crumb.label}
                        </a>
                      )}
                    </React.Fragment>
                  );
                })}
              </nav>
              <span aria-hidden="true">·</span>
              <span className="truncate">Place gates along wires and inspect quantum states live.</span>
            </div>
          </div>
        </div>

        {/* Status / Undo / Next-Step Toast in Toolbar */}
        <div className="order-3 xl:order-2 flex-1 flex justify-start xl:justify-center min-w-[200px]">
          <StudioToast
            message={toast?.message ?? null}
            tone={toast?.tone}
            actionLabel={toast?.actionLabel}
            onAction={toast?.onAction}
          />
        </div>

        {/* Presets + Register Size + Copy Link + Prefs + Theme + Focus Mode */}
        <div className="order-2 xl:order-3 flex flex-wrap items-center gap-1.5">
          <div className="hidden 2xl:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleAnimatedPreset('superposition')}
              className="qsb-btn-press min-h-[44px] px-2.5 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#A8DADC]/25 dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer whitespace-nowrap"
            >
              Superposition
            </button>
            <button
              type="button"
              onClick={() => handleAnimatedPreset('bell')}
              className="qsb-btn-press min-h-[44px] px-2.5 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#A8DADC]/25 dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer whitespace-nowrap"
            >
              Bell State
            </button>
            <button
              type="button"
              onClick={() => handleAnimatedPreset('teleportation')}
              className="qsb-btn-press min-h-[44px] px-2.5 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#A8DADC]/25 dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer whitespace-nowrap"
            >
              Teleportation
            </button>
          </div>

          <div className="flex 2xl:hidden items-center gap-1">
            <button
              type="button"
              onClick={() => handleAnimatedPreset('superposition')}
              className="qsb-btn-press min-h-[44px] px-2.5 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#A8DADC]/25 dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer whitespace-nowrap"
            >
              H Preset
            </button>
            <button
              type="button"
              onClick={() => handleAnimatedPreset('bell')}
              className="qsb-btn-press min-h-[44px] px-2.5 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#A8DADC]/25 dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer whitespace-nowrap"
            >
              Bell
            </button>
          </div>

          <div className="flex items-center p-0.5 rounded-xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54]">
            {[2, 3, 4].map((qCount) => (
              <button
                key={qCount}
                type="button"
                onClick={() => onChangeNumQubits(qCount)}
                className={`min-h-[38px] px-2.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                  numQubits === qCount
                    ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white'
                    : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
                }`}
              >
                {qCount}Q
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyCircuitLink}
            title="Copy shareable circuit link"
            className="qsb-btn-press min-h-[44px] px-2.5 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {linkCopied ? (
              <Check className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
            ) : (
              <Link2 className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
            )}
            <span className="hidden sm:inline">
              {linkCopied ? 'Copied' : 'Copy link'}
            </span>
          </button>

          {/* Compact Sound & Motion Popover */}
          <div ref={prefsRef} className="relative">
            <button
              type="button"
              aria-expanded={prefsOpen}
              aria-label="Sound and motion preferences"
              onClick={() => setPrefsOpen((v) => !v)}
              className="qsb-btn-press min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] text-[#123A57] dark:text-[#EBF5F7] inline-flex items-center justify-center cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
            </button>

            {prefsOpen && (
              <div className="animate-panel-enter absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] p-3.5 shadow-xl z-50 space-y-3 text-xs">
                <div className="font-mono font-bold text-[#123A57] dark:text-[#EBF5F7] text-[11px]">
                  Studio Preferences
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#457B9D] dark:text-[#9CC3D5] font-medium">Soft chimes</span>
                  <button
                    type="button"
                    aria-pressed={uxPrefs.soundEnabled}
                    onClick={() =>
                      onUpdateUxPrefs({ soundEnabled: !uxPrefs.soundEnabled })
                    }
                    className={`min-h-[36px] px-2.5 rounded-lg border font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      uxPrefs.soundEnabled
                        ? 'bg-[#A8DADC]/40 dark:bg-[#193A52] border-[#457B9D] dark:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7]'
                        : 'bg-[#F6FBF8] dark:bg-[#0B1826] border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5]'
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
                  <span className="text-[#457B9D] dark:text-[#9CC3D5] font-medium block">Motion intensity</span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54]">
                    {(['full', 'gentle', 'off'] as MotionIntensity[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onUpdateUxPrefs({ motionIntensity: mode })}
                        className={`min-h-[34px] rounded-lg capitalize font-semibold cursor-pointer ${
                          uxPrefs.motionIntensity === mode
                            ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white'
                            : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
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

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={themeMode === 'dark'}
              title={themeMode === 'dark' ? 'Light mode' : 'Dark mode'}
              className="qsb-btn-press min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-[#123A57] dark:text-[#FFE7A8] inline-flex items-center justify-center cursor-pointer"
            >
              {themeMode === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4 text-[#457B9D]" />
              )}
            </button>
          )}

          <button
            type="button"
            aria-pressed={isFocusMode}
            onClick={onToggleFocusMode}
            title={isFocusMode ? 'Exit Focus mode' : 'Focus mode — hide header and expand Studio'}
            className={`qsb-btn-press min-h-[44px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              isFocusMode
                ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                : 'bg-white dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] border-[#CFE3E2] dark:border-[#233D54] text-[#123A57] dark:text-[#EBF5F7]'
            }`}
          >
            {isFocusMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-[#A8DADC]" />
                <span className="hidden sm:inline">Exit Focus</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span className="hidden md:inline">Focus</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Compact Assessment Strip (when launching a Bootcamp Module Lab) */}
      {activeTestModule && (
        <div className="qsb-glass rounded-2xl px-4 py-2 border-[#C7A66A]/65 dark:border-[#DFBF84]/60 shrink-0 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84] shrink-0" />
              <span className="text-xs font-bold text-[#123A57] dark:text-[#EBF5F7] truncate">
                {activeTestModule.title}
              </span>
              {isCurrentTestPassed && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#A8DADC]/35 dark:bg-[#193A52] border border-[#457B9D]/45 dark:border-[#7FD1D8]/50 text-[11px] font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  <CheckCircle2 className="w-3 h-3 text-[#457B9D] dark:text-[#7FD1D8]" />
                  Passed
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowTaskDrawer((v) => !v)}
                className="min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span>{showTaskDrawer ? 'Hide Task' : 'Show Task'}</span>
              </button>

              <button
                type="button"
                onClick={onVerifyTest}
                className="qsb-btn-press min-h-[38px] inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold cursor-pointer"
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
                className="min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span>Guide</span>
              </button>

              <button
                type="button"
                onClick={onExitTest}
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
                aria-label="Exit Lab Assessment"
                title="Exit Lab"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {showTaskDrawer && (
            <div className="mt-2 pt-2 border-t border-[#CFE3E2]/80 dark:border-[#233D54] space-y-2 text-xs animate-panel-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[#457B9D] dark:text-[#9CC3D5] leading-snug">{activeTestModule.testPrompt}</p>
                <span className="font-mono text-[11px] text-[#457B9D] dark:text-[#9CC3D5] tabular-nums shrink-0">
                  {weeklyAutograderRuns <= FREE_WEEKLY_AUTOGRADER_LIMIT
                    ? `${weeklyAutograderRuns} of ${FREE_WEEKLY_AUTOGRADER_LIMIT} free runs used this week`
                    : `${weeklyAutograderRuns} runs this week`} · Pro = unlimited
                </span>
              </div>

              {testFeedback && (
                <div
                  className={`rounded-xl px-3 py-2 border flex flex-wrap items-center justify-between gap-2 ${
                    testFeedback.passed
                      ? 'bg-[#A8DADC]/25 dark:bg-[#193A52]/70 border-[#457B9D]/45 dark:border-[#7FD1D8]/50 text-[#123A57] dark:text-[#EBF5F7]'
                      : 'bg-[#FFE7A8]/35 dark:bg-[#3A2E14]/65 border-[#C7A66A] dark:border-[#DFBF84]/65 text-[#123A57] dark:text-[#FFE7A8]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {testFeedback.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84] shrink-0" />
                    )}
                    <span>{testFeedback.feedback}</span>
                  </div>
                  {allTestsCompleted && (
                    <button
                      type="button"
                      onClick={onOpenCertificate}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#123A57] dark:bg-[#2F6F95] text-white font-semibold cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
                      <span>Credential</span>
                    </button>
                  )}
                </div>
              )}

              {showSolutionPanel && (
                <div className="rounded-xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#123A57] dark:text-[#EBF5F7]">
                      Solution Steps
                    </span>
                    <button
                      type="button"
                      onClick={onApplyTestSolution}
                      className="px-2.5 py-1 rounded-lg bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white font-bold cursor-pointer"
                    >
                      Auto-Fill Circuit
                    </button>
                  </div>
                  <ul className="space-y-0.5 text-[#457B9D] dark:text-[#9CC3D5]">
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
            <h2 className="font-display text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
              Quantum Gates
            </h2>
            <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">Keys 1–8</span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-1.5">
            {WORKBENCH_GATES.map((gate) => (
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

          {/* Plain-English Active Gate Inspector Footer */}
          <div className="mt-2 pt-2 border-t border-[#CFE3E2] dark:border-[#233D54] shrink-0 space-y-2">
            <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-snug px-0.5">
              <strong className="text-[#123A57] dark:text-[#EBF5F7]">{activeGateDef.name}:</strong>{' '}
              {activeGateDef.plainEnglishTip}
            </p>
            <button
              type="button"
              onClick={() => handleQuickAppend(selectedGate)}
              className="qsb-btn-press w-full min-h-[44px] px-3 py-1.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-xs font-bold text-white cursor-pointer"
            >
              + Add {selectedGate} to q[{inspectQubit}]
            </button>
          </div>
        </aside>

        {/* CENTER WORKSPACE: Circuit Canvas */}
        <section className="qsb-glass rounded-2xl p-4 flex flex-col min-h-0">
          <div className="flex items-center justify-between gap-2 pb-2 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  Circuit Wires
                </h2>
                <GlossaryTooltip
                  term="Superposition"
                  label="How gates work"
                  isFirstUseUnseen={!uxPrefs.seenGlossaryTerms.includes('Superposition')}
                  onMarkSeen={handleMarkGlossarySeen}
                  className="text-[11px]"
                />
              </div>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-snug truncate">
                {statusSummary}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {undoStack.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndo}
                  title="Undo last edit (Ctrl/Cmd+Z)"
                  className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                >
                  Undo
                </button>
              )}
              <span className="px-2.5 py-1.5 rounded-lg bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-mono font-semibold text-[#123A57] dark:text-[#EBF5F7] tabular-nums shrink-0">
                {stepCursor === null
                  ? 'Final State'
                  : stepCursor < 0
                  ? 'Initial |0…0⟩'
                  : `Step t${stepCursor + 1} / ${MAX_STEPS}`}
              </span>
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

          <div className="flex items-center justify-between gap-2 pt-2 text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5] shrink-0">
            <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
              <span>Tip: Click ● or ⊕ on</span>
              <GlossaryTooltip
                term="CNOT"
                label="CNOT"
                isFirstUseUnseen={!uxPrefs.seenGlossaryTerms.includes('CNOT')}
                onMarkSeen={handleMarkGlossarySeen}
              />
              <span>to retarget wire</span>
            </span>
            <div className="flex items-center gap-3 shrink-0">
              {circuitMilestone && (
                <button
                  type="button"
                  onClick={handleCopyMilestoneBadge}
                  title={openQasmSnippet}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFE7A8]/45 dark:bg-[#3A2E14]/70 border border-[#C7A66A]/65 dark:border-[#DFBF84]/60 text-[11px] font-sans font-semibold text-[#123A57] dark:text-[#FFE7A8] hover:bg-[#FFE7A8]/70 dark:hover:bg-[#4D3D1A] cursor-pointer"
                >
                  {milestoneCopied ? (
                    <Check className="w-3 h-3 text-[#457B9D] dark:text-[#7FD1D8]" />
                  ) : (
                    <Copy className="w-3 h-3 text-[#C7A66A] dark:text-[#DFBF84]" />
                  )}
                  <span>
                    {milestoneCopied
                      ? 'Badge & QASM copied ✓'
                      : `I built ${circuitMilestone.label} in QASM — verify my badge`}
                  </span>
                </button>
              )}
              <a
                href="/labs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/labs');
                }}
                className="font-sans font-bold text-[#123A57] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8] cursor-pointer"
              >
                Browse 10 Labs →
              </a>
            </div>
          </div>
        </section>

        {/* RIGHT INSPECTOR: Bloch Sphere | Probabilities | Coin Flip Lab */}
        <aside className="qsb-glass rounded-2xl p-3 flex flex-col min-h-0 gap-2">
          <InspectorTabs activeTab={inspectorTab} onSelectTab={setInspectorTab} />

          <div className="flex-1 min-h-0 overflow-y-auto pt-1 pr-0.5 space-y-2.5">
            {inspectorTab === 'bloch' && (
              <Suspense
                fallback={
                  <div className="h-[290px] rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8] dark:bg-[#0B1826] flex items-center justify-center text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                    Loading 3D Bloch sphere…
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

            {inspectorTab === 'coin' && (
              <Suspense
                fallback={
                  <div className="h-[290px] rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8] dark:bg-[#0B1826] flex items-center justify-center text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                    Loading Coin Flip Lab…
                  </div>
                }
              >
                <CoinFlipLab probZeroOnQ0={q0Prob0} isHActiveOnQ0={isHActiveOnQ0} />
              </Suspense>
            )}

            {/* Plain-Language "What changed?" Expander + Unified Show Math Toggle */}
            <div className="rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/90 dark:bg-[#0F2030]/90 overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[#CFE3E2]/60 dark:border-[#233D54] bg-[#F6FBF8]/70 dark:bg-[#0B1826]/70">
                <button
                  type="button"
                  aria-expanded={whatChangedOpen}
                  onClick={() => setWhatChangedOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 min-h-[34px] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                >
                  <span>What changed?</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8] transition-transform ${
                      whatChangedOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <button
                  type="button"
                  aria-pressed={uxPrefs.showMath}
                  onClick={() => onUpdateUxPrefs({ showMath: !uxPrefs.showMath })}
                  className={`min-h-[30px] px-2.5 rounded-lg border text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                    uxPrefs.showMath
                      ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                      : 'bg-white dark:bg-[#0F2030] border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
                  }`}
                >
                  {uxPrefs.showMath ? 'Hide math' : 'Show math'}
                </button>
              </div>

              {whatChangedOpen && (
                <p className="px-3 py-2.5 text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed animate-panel-enter">
                  {whatChangedSummary}
                </p>
              )}
            </div>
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
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Quantum Gates
              </h2>
              <button
                type="button"
                onClick={() => handleQuickAppend(selectedGate)}
                className="min-h-[44px] px-3 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-xs font-bold text-white cursor-pointer"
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
          <section className="qsb-glass rounded-2xl p-4 space-y-3 animate-panel-enter">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#123A57] dark:text-[#EBF5F7]">{statusSummary}</p>
              <div className="flex items-center gap-1.5 shrink-0">
                {undoStack.length > 0 && (
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="min-h-[44px] px-3 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                  >
                    Undo
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClearCircuit}
                  className="min-h-[44px] px-3 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] text-xs font-semibold text-[#457B9D] dark:text-[#9CC3D5] cursor-pointer shrink-0"
                >
                  Reset
                </button>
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

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleStepPrev}
                  aria-label="Step back"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] flex items-center justify-center text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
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
                  className="min-h-[44px] px-4 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleStepNext}
                  aria-label="Step forward"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] flex items-center justify-center text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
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
                className="min-h-[44px] px-3.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
                <span>Run 1,000</span>
              </button>
            </div>
          </section>
        )}

        {mobileTab === 'results' && (
          <section className="qsb-glass rounded-2xl p-4 space-y-3.5 animate-panel-enter">
            <InspectorTabs activeTab={inspectorTab} onSelectTab={setInspectorTab} />
            {inspectorTab === 'bloch' && (
              <Suspense
                fallback={
                  <div className="h-[260px] rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8] dark:bg-[#0B1826] flex items-center justify-center text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                    Loading 3D Bloch sphere…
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
            {inspectorTab === 'coin' && (
              <Suspense
                fallback={
                  <div className="h-[260px] rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8] dark:bg-[#0B1826] flex items-center justify-center text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                    Loading Coin Flip Lab…
                  </div>
                }
              >
                <CoinFlipLab probZeroOnQ0={q0Prob0} isHActiveOnQ0={isHActiveOnQ0} />
              </Suspense>
            )}

            <div className="rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/90 dark:bg-[#0F2030]/90 overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[#CFE3E2]/60 dark:border-[#233D54] bg-[#F6FBF8]/70 dark:bg-[#0B1826]/70">
                <button
                  type="button"
                  aria-expanded={whatChangedOpen}
                  onClick={() => setWhatChangedOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                >
                  <span>What changed?</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8] transition-transform ${
                      whatChangedOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <button
                  type="button"
                  aria-pressed={uxPrefs.showMath}
                  onClick={() => onUpdateUxPrefs({ showMath: !uxPrefs.showMath })}
                  className={`min-h-[38px] px-3 rounded-lg border text-xs font-mono font-semibold cursor-pointer ${
                    uxPrefs.showMath
                      ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                      : 'bg-white dark:bg-[#0F2030] border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5]'
                  }`}
                >
                  {uxPrefs.showMath ? 'Hide math' : 'Show math'}
                </button>
              </div>
              {whatChangedOpen && (
                <p className="px-3 py-2.5 text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                  {whatChangedSummary}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Mobile Bottom Sheet Tab Bar: Gates | Circuit | Results */}
        <nav
          aria-label="Mobile Studio Panels"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8]/95 dark:bg-[#08131E]/95 backdrop-blur-lg px-3 py-2 grid grid-cols-3 gap-2"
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
                    ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white'
                    : 'bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5]'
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
