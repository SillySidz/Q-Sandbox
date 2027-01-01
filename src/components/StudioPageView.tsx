import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Eye,
  FileCode,
  FileJson,
  FileText,
  GripVertical,
  HelpCircle,
  History,
  Link2,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Save,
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
  StudioRunHistoryEntry,
  ThemeMode,
  UserUxPreferences,
  loadStudioLayoutPrefs,
  loadStudioRunHistory,
  saveStudioLayoutPrefs,
  saveStudioRunHistory,
} from '../lib/deviceCredential';
import {
  BootcampModule,
  BootcampVerificationResult,
  CircuitGrid,
  MAX_STEPS,
  STUDIO_PRESETS_META,
  StepSnapshot,
  StudioPresetId,
  WORKBENCH_GATES,
  WorkbenchGateType,
  buildPreset,
  buildShareableCircuitUrl,
  cloneGrid,
  createEmptyGrid,
  decodeCircuitCompact,
  detectCircuitMilestone,
  encodeCircuitCompact,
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
import { StudioToast, StudioToastTone } from './StudioToast';
import { MilestoneConfetti } from './MilestoneConfetti';
import { GlossaryConceptKey, GlossaryTooltip } from './GlossaryTooltip';
import { ErrorBoundary } from './ErrorBoundary';
import { RecentRunsPanel } from './RecentRunsPanel';
import { InspectorPanelSkeleton, QuickStartGallery } from './StudioSkeletons';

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
  onLoadPreset: (presetId: StudioPresetId) => void;
  onSaveCircuit?: () => void;
  isGuestDemo?: boolean;
  onRequireAuth?: () => void;
  onVerifyTest: () => void;
  onGiveUpTest: () => void;
  onApplyTestSolution: () => void;
  onExitTest: () => void;
  onOpenCertificate: () => void;
}

type MobileSheetTab = 'input' | 'output' | 'history';
type RunStatus = 'idle' | 'running' | 'success' | 'error';

interface UndoEntry {
  grid: CircuitGrid;
  numQubits: number;
  inspectQubit: number;
  label: string;
}

interface ToastState {
  message: string;
  tone?: StudioToastTone;
  actionLabel?: string;
  onAction?: () => void;
}

function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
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
  onSaveCircuit,
  isGuestDemo = false,
  onRequireAuth,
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
  const [mobileTab, setMobileTab] = useState<MobileSheetTab>('input');
  const [presetSelectVal, setPresetSelectVal] = useState<StudioPresetId>('bell');

  // Split-pane layout & collapsible sidebar (persisted in localStorage)
  const [layoutPrefs, setLayoutPrefs] = useState(() => loadStudioLayoutPrefs());
  const sidebarCollapsed = layoutPrefs.sidebarCollapsed;
  const splitRatio = layoutPrefs.splitRatio;
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  // Explicit simulation run status + history
  const [runStatus, setRunStatus] = useState<RunStatus>('idle');
  const [runHistory, setRunHistory] = useState<StudioRunHistoryEntry[]>(() =>
    loadStudioRunHistory()
  );
  const [comparingRunId, setComparingRunId] = useState<string | null>(null);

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
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [milestoneCopied, setMilestoneCopied] = useState(false);

  const presetTimersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const runTimerRef = useRef<number | null>(null);
  const prefsRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const splitContainerRef = useRef<HTMLDivElement>(null);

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
    if (!prefsOpen && !exportMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (prefsOpen && prefsRef.current && !prefsRef.current.contains(target)) {
        setPrefsOpen(false);
      }
      if (exportMenuOpen && exportRef.current && !exportRef.current.contains(target)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [prefsOpen, exportMenuOpen]);

  // Persist split-pane & sidebar layout preferences
  useEffect(() => {
    saveStudioLayoutPrefs(layoutPrefs);
  }, [layoutPrefs]);

  // Pointer drag resizing for desktop split pane
  useEffect(() => {
    if (!isDraggingSplit) return;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = splitContainerRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const rawRatio = (e.clientX - rect.left) / rect.width;
      const clamped = Math.max(0.38, Math.min(0.72, rawRatio));
      setLayoutPrefs((prev) => ({ ...prev, splitRatio: clamped }));
    };
    const handlePointerUp = () => {
      setIsDraggingSplit(false);
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isDraggingSplit]);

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
      if (runTimerRef.current) {
        window.clearTimeout(runTimerRef.current);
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
    setRunStatus((prev) => (prev === 'running' ? prev : 'idle'));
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
    if (runTimerRef.current) {
      window.clearTimeout(runTimerRef.current);
    }

    const reduced =
      uxPrefs.motionIntensity === 'off' ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const executeSample = () => {
      try {
        const sim = runMonteCarloShots(currentSnapshot.probabilities, 1000);
        setShotResults({
          counts: sim.counts,
          lastCollapsedLabel: sim.lastCollapsedLabel,
          totalShots: 1000,
        });
        setCollapsePulseKey((k) => k + 1);
        setRunStatus('success');

        const topOutcomes = Object.entries(sim.counts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([label, count]) => ({
            label,
            count,
            pct: Math.round((count / 1000) * 100),
          }));

        const entry: StudioRunHistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label:
            circuitMilestone?.label ||
            (activeTestModule ? `Lab ${activeTestModule.id}` : `${numQubits}Q Circuit`),
          timestamp: new Date().toISOString(),
          numQubits,
          inspectQubit,
          gateCount: circuitStats.totalGates,
          encodedCircuit: encodeCircuitCompact(grid, numQubits),
          totalShots: 1000,
          lastCollapsedLabel: sim.lastCollapsedLabel,
          topOutcomes,
          openQasm: fullOpenQasmCode,
        };

        setRunHistory((prev) => {
          const next = [entry, ...prev].slice(0, 20);
          saveStudioRunHistory(next);
          return next;
        });

        playUiSound('shots', uxPrefs.soundEnabled);
        showToast({
          message: `Sampled 1,000 shots — collapsed to ${sim.lastCollapsedLabel}`,
          tone: 'mint',
        });
      } catch {
        setRunStatus('error');
        showToast({
          message: 'Simulation failed. Check circuit gates and retry.',
          tone: 'error',
        });
      }
    };

    if (reduced) {
      executeSample();
      return;
    }

    setRunStatus('running');
    runTimerRef.current = window.setTimeout(executeSample, 210);
  }, [
    activeTestModule,
    circuitMilestone?.label,
    circuitStats.totalGates,
    currentSnapshot.probabilities,
    fullOpenQasmCode,
    grid,
    inspectQubit,
    numQubits,
    showToast,
    uxPrefs.motionIntensity,
    uxPrefs.soundEnabled,
  ]);

  const handleSaveNow = useCallback(() => {
    if (isGuestDemo) {
      onRequireAuth?.();
      return;
    }
    try {
      if (onSaveCircuit) {
        onSaveCircuit();
      }
      playUiSound('place', uxPrefs.soundEnabled);
      showToast({ message: 'Circuit saved to browser ✓', tone: 'mint' });
    } catch {
      showToast({ message: 'Could not save circuit in this browser.', tone: 'error' });
    }
  }, [isGuestDemo, onRequireAuth, onSaveCircuit, showToast, uxPrefs.soundEnabled]);

  const handleRestoreRun = useCallback(
    (entry: StudioRunHistoryEntry) => {
      const decoded = decodeCircuitCompact(entry.encodedCircuit, entry.numQubits);
      if (!decoded) {
        showToast({ message: 'Could not decode that saved circuit.', tone: 'error' });
        return;
      }
      pushUndoSnapshot(`restore ${entry.label}`);
      if (activeTestModule) {
        onExitTest();
      }
      onChangeNumQubits(entry.numQubits);
      onChangeInspectQubit(Math.min(entry.inspectQubit ?? 0, entry.numQubits - 1));
      onChangeGrid(decoded);
      setStepCursor(null);
      setIsPlaying(false);
      setRunStatus('success');
      showToast({ message: `Loaded saved run: ${entry.label}`, tone: 'mint' });
    },
    [
      activeTestModule,
      onChangeGrid,
      onChangeInspectQubit,
      onChangeNumQubits,
      onExitTest,
      pushUndoSnapshot,
      showToast,
    ]
  );

  const handleDeleteRun = useCallback(
    (id: string) => {
      setRunHistory((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveStudioRunHistory(next);
        return next;
      });
      setComparingRunId((prev) => (prev === id ? null : prev));
      showToast({ message: 'Removed run from history.', tone: 'mint' });
    },
    [showToast]
  );

  const handleClearHistory = useCallback(() => {
    setRunHistory([]);
    saveStudioRunHistory([]);
    setComparingRunId(null);
    showToast({ message: 'Run history cleared.', tone: 'mint' });
  }, [showToast]);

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

  const buildOutputSummaryText = useCallback(() => {
    const title =
      circuitMilestone?.label ||
      (activeTestModule ? `Lab ${activeTestModule.id}` : `QSandbox ${numQubits}Q Circuit`);
    const probs = currentSnapshot.probabilities
      .filter((p) => p.probability > 0.001)
      .map((p) => {
        const shotCount = shotResults?.counts[p.label];
        const shotPart = shotCount !== undefined ? ` (${shotCount}/${shotResults?.totalShots} shots)` : '';
        return `  ${p.label}: ${(p.probability * 100).toFixed(1)}%${shotPart}`;
      });
    return [
      `# ${title}`,
      `Qubits: ${numQubits} | Gates: ${circuitStats.totalGates} | Depth: ${circuitStats.depth}`,
      `State Vector: ${stateVectorText}`,
      '',
      'Outcome Probabilities:',
      ...(probs.length > 0 ? probs : ['  |0…0⟩: 100.0%']),
      '',
      'OpenQASM 2.0:',
      fullOpenQasmCode,
    ].join('\n');
  }, [
    activeTestModule,
    circuitMilestone?.label,
    circuitStats.depth,
    circuitStats.totalGates,
    currentSnapshot.probabilities,
    fullOpenQasmCode,
    numQubits,
    shotResults,
    stateVectorText,
  ]);

  const handleCopyCircuitLink = useCallback(async () => {
    const shareUrl = buildShareableCircuitUrl(grid, numQubits, inspectQubit);
    if (!shareUrl) return;
    try {
      const parsed = new URL(shareUrl);
      window.history.replaceState({}, '', `${parsed.pathname}${parsed.search}`);
    } catch {
      // Ignore history errors in restricted frames
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
      showToast({
        message: 'Share link copied — anyone can open this exact circuit.',
        tone: 'mint',
      });
    } catch {
      showToast({
        message: 'URL updated in address bar. Copy it from your browser to share.',
        tone: 'gold',
      });
    }
  }, [grid, inspectQubit, numQubits, showToast]);

  const handleCopyCode = useCallback(
    async (explicitTab?: 'qasm' | 'qiskit') => {
      const targetTab = explicitTab ?? codeTab;
      const code = targetTab === 'qasm' ? fullOpenQasmCode : fullQiskitCode;
      try {
        await navigator.clipboard.writeText(code);
        setCodeCopied(true);
        setExportMenuOpen(false);
        window.setTimeout(() => setCodeCopied(false), 2200);
        showToast({
          message: `Copied ${targetTab === 'qasm' ? 'OpenQASM 2.0' : 'Qiskit Python'} code.`,
          tone: 'mint',
        });
      } catch {
        showToast({ message: 'Unable to copy code automatically.', tone: 'error' });
      }
    },
    [codeTab, fullOpenQasmCode, fullQiskitCode, showToast]
  );

  const handleCopyOutputSummary = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(buildOutputSummaryText());
      setExportMenuOpen(false);
      showToast({ message: 'Copied output summary to clipboard.', tone: 'mint' });
    } catch {
      showToast({ message: 'Unable to copy output automatically.', tone: 'error' });
    }
  }, [buildOutputSummaryText, showToast]);

  const handleDownloadJson = useCallback(() => {
    const payload = {
      title: circuitMilestone?.label || `QSandbox ${numQubits}Q Circuit`,
      exportedAt: new Date().toISOString(),
      numQubits,
      inspectQubit,
      gateCount: circuitStats.totalGates,
      depth: circuitStats.depth,
      encodedCircuit: encodeCircuitCompact(grid, numQubits),
      stateVector: stateVectorText,
      probabilities: currentSnapshot.probabilities.map((p) => ({
        state: p.label,
        probability: Number(p.probability.toFixed(6)),
      })),
      shotResults,
      openQasm: fullOpenQasmCode,
      qiskit: fullQiskitCode,
    };
    downloadTextFile(
      'qsandbox-circuit.json',
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    setExportMenuOpen(false);
    showToast({ message: 'Downloaded qsandbox-circuit.json', tone: 'mint' });
  }, [
    circuitMilestone?.label,
    circuitStats.depth,
    circuitStats.totalGates,
    currentSnapshot.probabilities,
    fullOpenQasmCode,
    fullQiskitCode,
    grid,
    inspectQubit,
    numQubits,
    shotResults,
    showToast,
    stateVectorText,
  ]);

  const handleDownloadMarkdown = useCallback(() => {
    const title = circuitMilestone?.label || `QSandbox ${numQubits}Q Circuit`;
    const rows = currentSnapshot.probabilities
      .filter((p) => p.probability > 0.001)
      .map((p) => {
        const shots = shotResults?.counts[p.label] ?? '—';
        return `| \`${p.label}\` | ${(p.probability * 100).toFixed(1)}% | ${shots} |`;
      })
      .join('\n');
    const md = [
      `# ${title}`,
      '',
      `- **Qubits:** ${numQubits}`,
      `- **Gates:** ${circuitStats.totalGates}`,
      `- **Depth:** ${circuitStats.depth}`,
      `- **State Vector:** \`${stateVectorText}\``,
      '',
      '## Outcome Probabilities',
      '',
      '| State | Probability | Shots |',
      '| --- | ---: | ---: |',
      rows || '| `|0…0⟩` | 100.0% | — |',
      '',
      '## OpenQASM 2.0',
      '',
      '```qasm',
      fullOpenQasmCode,
      '```',
      '',
      '## Qiskit (Python)',
      '',
      '```python',
      fullQiskitCode,
      '```',
    ].join('\n');
    downloadTextFile('qsandbox-circuit.md', md, 'text/markdown');
    setExportMenuOpen(false);
    showToast({ message: 'Downloaded qsandbox-circuit.md', tone: 'mint' });
  }, [
    circuitMilestone?.label,
    circuitStats.depth,
    circuitStats.totalGates,
    currentSnapshot.probabilities,
    fullOpenQasmCode,
    fullQiskitCode,
    numQubits,
    shotResults,
    showToast,
    stateVectorText,
  ]);

  const handleDownloadTxt = useCallback(() => {
    downloadTextFile('qsandbox-circuit.txt', buildOutputSummaryText(), 'text/plain');
    setExportMenuOpen(false);
    showToast({ message: 'Downloaded qsandbox-circuit.txt', tone: 'mint' });
  }, [buildOutputSummaryText, showToast]);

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
    (presetId: StudioPresetId) => {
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

      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleRunShots();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveNow();
        return;
      }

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
    handleRunShots,
    handleSaveNow,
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
  const hasAnyGates = circuitStats.totalGates > 0;

  const statusMeta: Record<
    RunStatus,
    { label: string; className: string; icon: React.ReactNode }
  > = {
    idle: {
      label: savedIndicatorVisible ? 'Saved' : 'Idle',
      className:
        'text-light-on-surface-variant dark:text-dark-on-surface-variant',
      icon: savedIndicatorVisible ? (
        <Check className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-mint" />
      ) : (
        <span className="w-2 h-2 rounded-full bg-light-outline-variant dark:bg-dark-outline" />
      ),
    },
    running: {
      label: 'Running…',
      className: 'text-light-tertiary dark:text-pastel-butter font-semibold',
      icon: <Loader2 className="w-3.5 h-3.5 animate-spin text-light-tertiary dark:text-pastel-butter" />,
    },
    success: {
      label: 'Success',
      className: 'text-light-secondary dark:text-pastel-mint font-semibold',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-mint" />,
    },
    error: {
      label: 'Error',
      className: 'text-light-error dark:text-pastel-coral font-semibold',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-light-error dark:text-pastel-coral" />,
    },
  };

  const activeStatus = statusMeta[runStatus];

  const renderInspectorContent = () => (
    <>
      {inspectorTab === 'probabilities' &&
        (runStatus === 'running' ? (
          <InspectorPanelSkeleton variant="bars" />
        ) : (
          <ProbabilityBars
            probabilities={currentSnapshot.probabilities}
            shotResults={shotResults}
            showMath={uxPrefs.showMath}
            seenGlossaryTerms={uxPrefs.seenGlossaryTerms}
            onMarkGlossarySeen={handleMarkGlossarySeen}
            onRunShots={handleRunShots}
          />
        ))}

      {inspectorTab === 'bloch' && (
        <Suspense fallback={<InspectorPanelSkeleton variant="sphere" />}>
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
        <Suspense fallback={<InspectorPanelSkeleton variant="coin" />}>
          <CoinFlipLab probZeroOnQ0={q0Prob0} isHActiveOnQ0={isHActiveOnQ0} />
        </Suspense>
      )}

      {inspectorTab === 'statevector' && (
        <div className="space-y-3">
          <div className="font-mono text-mono-md p-3.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-pastel-sky break-all">
            {stateVectorText}
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Complex amplitudes before measurement. Squaring each amplitude gives the exact outcome probability.
          </p>
        </div>
      )}

      {inspectorTab === 'history' && (
        <RecentRunsPanel
          history={runHistory}
          currentProbabilities={currentSnapshot.probabilities}
          comparingId={comparingRunId}
          onToggleCompare={setComparingRunId}
          onRestoreRun={handleRestoreRun}
          onDeleteRun={handleDeleteRun}
          onClearHistory={handleClearHistory}
          onRunNow={handleRunShots}
        />
      )}
    </>
  );

  const renderCodeExportPanel = () => (
    <div className="space-y-2.5 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-2">
        <div
          className="flex items-center gap-4"
          role="tablist"
          aria-label="Code export formats"
        >
          <button
            type="button"
            role="tab"
            aria-selected={codeTab === 'qasm'}
            onClick={() => setCodeTab('qasm')}
            className={`pb-2 -mb-2.5 border-b-2 font-label text-label-md cursor-pointer transition-colors whitespace-nowrap ${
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
            className={`pb-2 -mb-2.5 border-b-2 font-label text-label-md cursor-pointer transition-colors whitespace-nowrap ${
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
          onClick={() => handleCopyCode()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-pastel-butter text-on-pastel hover:opacity-90 font-label text-label-md cursor-pointer transition-opacity whitespace-nowrap"
        >
          {codeCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{codeCopied ? 'Copied' : 'Copy Code'}</span>
        </button>
      </div>

      <pre className="font-mono text-mono-sm p-3 rounded-lg bg-dark-surface-container-lowest text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto leading-relaxed max-h-[210px]">
        {codeTab === 'qasm' ? fullOpenQasmCode : fullQiskitCode}
      </pre>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 pb-20 lg:pb-10 relative">
      {/* Subtle Pastel Milestone Confetti strictly on Lab pass */}
      <MilestoneConfetti
        triggerKey={justPassedLabKey}
        motionIntensity={uxPrefs.motionIntensity}
      />

      {/* 1. Slim Sticky Top Action Bar */}
      <section
        aria-label="Studio controls"
        className={`sticky z-30 ${
          isFocusMode ? 'top-0' : 'top-16'
        } border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md`}
      >
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
          {/* Left: Sidebar Toggle + Title + Breadcrumb + Explicit Status */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() =>
                setLayoutPrefs((prev) => ({
                  ...prev,
                  sidebarCollapsed: !prev.sidebarCollapsed,
                }))
              }
              title={sidebarCollapsed ? 'Show gate sidebar' : 'Collapse gate sidebar'}
              aria-label={sidebarCollapsed ? 'Show gate sidebar' : 'Collapse gate sidebar'}
              aria-expanded={!sidebarCollapsed}
              className="hidden lg:inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-sky cursor-pointer transition-colors"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            <h1 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              Circuit Studio
            </h1>

            <nav
              aria-label="Breadcrumb"
              className="hidden xl:inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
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

            <span className="hidden sm:inline font-mono text-mono-sm text-light-secondary dark:text-pastel-sky whitespace-nowrap">
              · {circuitMilestone?.label || (activeTestModule ? `Lab ${activeTestModule.id}` : 'Sandbox')}
            </span>

            <span
              role="status"
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 font-mono text-mono-sm whitespace-nowrap pl-1.5 border-l border-light-outline-variant dark:border-dark-outline-variant ${activeStatus.className}`}
            >
              {activeStatus.icon}
              <span>{activeStatus.label}</span>
            </span>
          </div>

          {/* Center: 5-Template Preset & Qubit Selectors */}
          <div className="flex flex-wrap items-center gap-1.5">
            <label className="sr-only" htmlFor="preset-select">
              Starter template
            </label>
            <select
              id="preset-select"
              value={isGuestDemo ? 'bell' : presetSelectVal}
              onChange={(e) => {
                const v = e.target.value as StudioPresetId;
                if (isGuestDemo && v !== 'bell') {
                  onRequireAuth?.();
                  return;
                }
                handleAnimatedPreset(v);
              }}
              aria-label="Starter template"
              className="min-h-[34px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md px-2.5 py-1 cursor-pointer focus:border-pastel-mint"
            >
              {STUDIO_PRESETS_META.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {isGuestDemo
                    ? preset.id === 'bell'
                      ? `Demo: ${preset.shortLabel} (Free)`
                      : `${preset.shortLabel} (Sign in)`
                    : `Template: ${preset.shortLabel}`}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="qubit-count-select">
              Qubit count
            </label>
            <select
              id="qubit-count-select"
              value={numQubits}
              onChange={(e) => onChangeNumQubits(Number(e.target.value))}
              aria-label="Qubit count"
              className="min-h-[34px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm px-2 py-1 cursor-pointer focus:border-pastel-butter"
            >
              <option value={2}>2 Qubits</option>
              <option value={3}>3 Qubits</option>
              <option value={4}>4 Qubits</option>
            </select>
          </div>

          {/* Right: Grouped Primary Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title="Undo last edit (Ctrl/Cmd+Z)"
              aria-label="Undo"
              className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-sky disabled:opacity-40 cursor-pointer transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleSaveNow}
              title={
                isGuestDemo
                  ? 'Sign in to save circuits'
                  : 'Save circuit to browser (Ctrl/Cmd+S)'
              }
              aria-label={isGuestDemo ? 'Sign in to save circuit' : 'Save circuit'}
              className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-mint cursor-pointer transition-colors"
            >
              {isGuestDemo ? <Lock className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span className="hidden xl:inline font-label text-label-md">
                {isGuestDemo ? 'Sign in to Save' : 'Save'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleClearCircuit}
              title="Reset circuit (R)"
              className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-coral cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-label text-label-md">Reset</span>
            </button>

            <button
              type="button"
              onClick={handleCopyCircuitLink}
              title="Copy shareable link with circuit encoded in URL"
              className="min-h-[34px] hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-lilac cursor-pointer transition-colors"
            >
              {linkCopied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
              <span className="hidden xl:inline font-label text-label-md">
                {linkCopied ? 'Copied' : 'Share'}
              </span>
            </button>

            {/* Export / Download Dropdown */}
            <div ref={exportRef} className="relative">
              <button
                type="button"
                aria-expanded={exportMenuOpen}
                aria-label="Export or download circuit"
                onClick={() => setExportMenuOpen((v) => !v)}
                className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-butter cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-label text-label-md">Export</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {exportMenuOpen && (
                <div
                  role="menu"
                  className="animate-panel-enter absolute right-0 top-full mt-2 w-60 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-1.5 shadow-xl z-50 space-y-0.5 font-body text-body-sm"
                >
                  <div className="px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Copy to Clipboard
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleCopyOutputSummary}
                    className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-mint" />
                    <span>Copy Output Summary</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleCopyCode('qasm')}
                    className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <FileCode className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
                    <span>Copy OpenQASM 2.0</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleCopyCode('qiskit')}
                    className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <FileCode className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-lilac" />
                    <span>Copy Qiskit (Python)</span>
                  </button>

                  <div className="my-1 border-t border-light-outline-variant dark:border-dark-outline-variant" />
                  <div className="px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Download File
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleDownloadJson}
                    className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <FileJson className="w-3.5 h-3.5 text-light-tertiary dark:text-pastel-butter" />
                    <span>Download JSON (.json)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleDownloadMarkdown}
                    className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
                    <span>Download Markdown (.md)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleDownloadTxt}
                    className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                    <span>Download Text (.txt)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Always-visible Theme Toggle */}
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                title={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-pastel-butter hover:border-pastel-butter cursor-pointer transition-colors"
              >
                {themeMode === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            )}

            {/* Sound & Motion Popover */}
            <div ref={prefsRef} className="relative">
              <button
                type="button"
                aria-expanded={prefsOpen}
                aria-label="Sound and motion preferences"
                onClick={() => setPrefsOpen((v) => !v)}
                className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-mint cursor-pointer transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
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
                      className={`px-3 py-1 rounded-md border font-mono text-mono-sm inline-flex items-center gap-1.5 cursor-pointer ${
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
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                      {(['full', 'gentle', 'off'] as MotionIntensity[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => onUpdateUxPrefs({ motionIntensity: mode })}
                          className={`py-1 rounded-md capitalize font-mono text-mono-sm cursor-pointer ${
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

            <button
              type="button"
              aria-pressed={isFocusMode}
              onClick={onToggleFocusMode}
              title={isFocusMode ? 'Exit Focus mode' : 'Focus mode'}
              aria-label={isFocusMode ? 'Exit Focus mode' : 'Focus mode'}
              className={`min-h-[34px] min-w-[34px] px-2 rounded-md border inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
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
            </button>

            <button
              type="button"
              onClick={handleRunShots}
              disabled={runStatus === 'running'}
              title="Run 1,000 Monte Carlo shots (Ctrl/Cmd+Enter)"
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel hover:opacity-90 active:scale-95 disabled:opacity-70 transition-transform duration-state-change whitespace-nowrap cursor-pointer"
            >
              {runStatus === 'running' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Zap className="w-3.5 h-3.5" />
              )}
              <span className="font-label text-label-md sm:text-label-lg">
                {runStatus === 'running' ? 'Running…' : 'Run 1,000 Shots'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Guest Free Demo Banner */}
      {isGuestDemo && !activeTestModule && (
        <section
          aria-label="Free demo notice"
          className="border-b border-pastel-mint/50 bg-pastel-mint/12 dark:bg-pastel-mint/10"
        >
          <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
              <Sparkles className="w-4 h-4 text-light-secondary dark:text-pastel-mint shrink-0" />
              <span>
                <strong>Free Demo Mode</strong> — explore 1 live quantum circuit (Bell State) with no login. Sign in to unlock all 5 templates, saving, 10 labs &amp; certificates.
              </span>
            </div>
            {onRequireAuth && (
              <button
                type="button"
                onClick={onRequireAuth}
                className="min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Lock className="w-3 h-3" />
                <span>Sign In to Unlock All</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Assessment Strip (when launching a Bootcamp Module Lab) */}
      {activeTestModule && (
        <section className="border-b border-pastel-butter/60 bg-pastel-butter/15 dark:bg-pastel-butter/10">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-5 py-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-light-tertiary dark:text-pastel-butter shrink-0" />
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                  {activeTestModule.title}
                </span>
                {isCurrentTestPassed && (
                  <span className="inline-flex items-center gap-1 font-mono text-mono-sm font-bold text-light-secondary dark:text-pastel-mint">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Passed
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowTaskDrawer((v) => !v)}
                  className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showTaskDrawer ? 'Hide Task' : 'Show Task'}</span>
                </button>

                <button
                  type="button"
                  onClick={onVerifyTest}
                  className="min-h-[34px] inline-flex items-center gap-1 px-3.5 py-1 rounded-lg bg-pastel-butter text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer"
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
                  className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Guide</span>
                </button>

                <button
                  type="button"
                  onClick={onExitTest}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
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
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-pastel-butter text-on-pastel font-label text-label-md cursor-pointer"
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
                        className="px-3 py-1 rounded-lg bg-pastel-sky text-on-pastel font-label text-label-md cursor-pointer"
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
          2. DESKTOP COLLAPSIBLE SIDEBAR + RESIZABLE SPLIT-PANE (lg+)
      ============================================================ */}
      <section
        aria-label="Circuit Studio workbench"
        className="hidden lg:flex w-full max-w-[1600px] mx-auto border-b border-light-outline-variant dark:border-dark-outline-variant min-h-[calc(100vh-128px)]"
      >
        {/* Collapsible Left Gate Palette */}
        {!sidebarCollapsed && (
          <aside className="w-[216px] shrink-0 border-r border-light-outline-variant dark:border-dark-outline-variant p-4 space-y-4 bg-light-surface-container-low/25 dark:bg-dark-surface-container-low/25">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Core Gates
                </h2>
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Keys 1–8
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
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

            <div className="space-y-1.5">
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
                className="w-full min-h-[38px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm px-2.5 py-1.5 focus:border-pastel-lilac cursor-pointer"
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
            <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-2">
              <div className="font-label text-label-md text-light-on-surface dark:text-pastel-butter">
                {activeGateDef.symbol} · {activeGateDef.name}
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {activeGateDef.plainEnglishTip}
              </p>
              <button
                type="button"
                onClick={() => handleQuickAppend(selectedGate)}
                className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
              >
                + Add {selectedGate} to q[{inspectQubit}]
              </button>
            </div>
          </aside>
        )}

        {/* Resizable Split-Pane Container: Circuit Config + Live Sandbox Output */}
        <div ref={splitContainerRef} className="flex-1 min-w-0 flex">
          {/* LEFT SPLIT PANE: Circuit Canvas, Quick-Start, Transport, Code Export */}
          <div
            style={{ width: `${Math.round(splitRatio * 100)}%` }}
            className="min-w-[360px] max-w-[74%] shrink-0 p-4 lg:p-5 space-y-4 flex flex-col"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {sidebarCollapsed
                    ? 'Sidebar hidden — expand from top bar to pick gates.'
                    : 'Pick a gate, then tap any wire slot to place or remove it.'}
                </p>
                <GlossaryTooltip
                  term="Superposition"
                  label="Guide"
                  isFirstUseUnseen={!uxPrefs.seenGlossaryTerms.includes('Superposition')}
                  onMarkSeen={handleMarkGlossarySeen}
                  className="text-xs shrink-0"
                />
              </div>
              <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky whitespace-nowrap">
                8-Step Register
              </span>
            </div>

            {!hasAnyGates && (
              <QuickStartGallery
                isGuestDemo={isGuestDemo}
                unlockedPresetId="bell"
                onRequireAuth={onRequireAuth}
                onSelectPreset={handleAnimatedPreset}
                onStartBlankGate={() => handlePlaceGate(0, 0, 'H')}
              />
            )}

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

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span>Click ● or ⊕ on</span>
                <GlossaryTooltip
                  term="CNOT"
                  label="CNOT"
                  isFirstUseUnseen={!uxPrefs.seenGlossaryTerms.includes('CNOT')}
                  onMarkSeen={handleMarkGlossarySeen}
                />
                <span>to retarget · Ctrl+Enter run · Ctrl+S save</span>
              </span>

              <div className="flex items-center gap-3">
                {circuitMilestone && (
                  <button
                    type="button"
                    onClick={handleCopyMilestoneBadge}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-pastel-butter text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer"
                  >
                    {milestoneCopied ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {milestoneCopied
                        ? 'Badge copied'
                        : `Verify ${circuitMilestone.label}`}
                    </span>
                  </button>
                )}
                <a
                  href="/labs"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/labs');
                  }}
                  className="font-label text-label-md text-light-primary dark:text-pastel-mint hover:underline cursor-pointer whitespace-nowrap"
                >
                  Browse 10 Labs →
                </a>
              </div>
            </div>

            {renderCodeExportPanel()}
          </div>

          {/* DRAGGABLE SPLIT-PANE DIVIDER */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize circuit and output panes"
            aria-valuemin={38}
            aria-valuemax={72}
            aria-valuenow={Math.round(splitRatio * 100)}
            tabIndex={0}
            title="Drag to resize panes (double-click to reset)"
            onPointerDown={(e) => {
              e.preventDefault();
              setIsDraggingSplit(true);
            }}
            onDoubleClick={() => setLayoutPrefs((prev) => ({ ...prev, splitRatio: 0.56 }))}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setLayoutPrefs((prev) => ({
                  ...prev,
                  splitRatio: Math.max(0.38, prev.splitRatio - 0.03),
                }));
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setLayoutPrefs((prev) => ({
                  ...prev,
                  splitRatio: Math.min(0.72, prev.splitRatio + 0.03),
                }));
              }
            }}
            className={`group w-2.5 shrink-0 flex items-center justify-center cursor-col-resize select-none border-x border-light-outline-variant/60 dark:border-dark-outline-variant/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-pastel-sky ${
              isDraggingSplit
                ? 'bg-pastel-sky/25 dark:bg-pastel-sky/20'
                : 'bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40 hover:bg-pastel-sky/15'
            }`}
          >
            <GripVertical className="w-3.5 h-3.5 text-light-outline dark:text-dark-outline group-hover:text-light-secondary dark:group-hover:text-pastel-sky transition-colors" />
          </div>

          {/* RIGHT SPLIT PANE: Live Output (Probabilities Immediately Above the Fold!) */}
          <aside
            aria-label="Live sandbox output"
            className="flex-1 min-w-[320px] p-4 lg:p-5 space-y-4 overflow-x-hidden"
          >
            <ErrorBoundary
              scoped
              title="Simulation output error"
              description="An unexpected error occurred while rendering simulation results. Your circuit is safe."
              onRetry={() => setRunStatus('idle')}
            >
              {/* Compact What-to-Notice Header & Unboxed Stats */}
              <div className="space-y-2.5 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-light-secondary dark:text-pastel-sky">
                      Live Output · Inspecting q[{inspectQubit}]
                    </div>
                    <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {circuitMilestone?.label ||
                        (circuitStats.totalGates === 0
                          ? 'Ground State |0…0⟩'
                          : 'Live Quantum State')}
                    </h2>
                  </div>

                  <button
                    type="button"
                    aria-pressed={uxPrefs.showMath}
                    onClick={() => onUpdateUxPrefs({ showMath: !uxPrefs.showMath })}
                    className={`px-2.5 py-1 rounded-md font-mono text-mono-sm cursor-pointer transition-colors shrink-0 ${
                      uxPrefs.showMath
                        ? 'bg-pastel-mint text-on-pastel font-bold'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-mint'
                    }`}
                  >
                    {uxPrefs.showMath ? 'Hide math' : 'Show math'}
                  </button>
                </div>

                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {statusSummary}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  <span>
                    {numQubits}Q · {circuitStats.totalGates} Gates · Depth {circuitStats.depth} · {circuitStats.measuredCount} Measured
                  </span>
                  <span className="font-semibold text-light-secondary dark:text-pastel-lilac">
                    {activeBloch?.isEntangled ? 'Entangled' : 'Pure State'}
                  </span>
                </div>

                <button
                  type="button"
                  aria-expanded={whatChangedOpen}
                  onClick={() => setWhatChangedOpen((v) => !v)}
                  className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <span>What changed?</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      whatChangedOpen ? 'rotate-180 text-pastel-mint' : ''
                    }`}
                  />
                </button>
                {whatChangedOpen && (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant animate-panel-enter">
                    {whatChangedSummary}
                  </p>
                )}
              </div>

              {/* Inspector Tabs (Probabilities / Bloch / Coin / State Vector / Recent Runs) */}
              <div className="space-y-3.5">
                <InspectorTabs
                  activeTab={inspectorTab}
                  historyCount={runHistory.length}
                  onSelectTab={setInspectorTab}
                />
                {renderInspectorContent()}
              </div>
            </ErrorBoundary>
          </aside>
        </div>
      </section>

      {/* ============================================================
          3. MOBILE / TABLET TABBED VIEW (Input / Output / History)
      ============================================================ */}
      <div className="lg:hidden px-4 py-4 space-y-4 overflow-x-hidden">
        {mobileTab === 'input' && (
          <section className="space-y-4 animate-panel-enter">
            {!hasAnyGates && (
              <QuickStartGallery
                isGuestDemo={isGuestDemo}
                unlockedPresetId="bell"
                onRequireAuth={onRequireAuth}
                onSelectPreset={handleAnimatedPreset}
                onStartBlankGate={() => handlePlaceGate(0, 0, 'H')}
              />
            )}

            <div className="flex items-center justify-between gap-2">
              <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                {statusSummary}
              </p>
              {undoStack.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="min-h-9 px-3 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer shrink-0"
                >
                  Undo
                </button>
              )}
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

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleStepPrev}
                  aria-label="Step back"
                  className="min-h-10 min-w-10 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <StepBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPlaying && stepCursor === null) setStepCursor(-1);
                    setIsPlaying((p) => !p);
                  }}
                  className="min-h-10 px-4 rounded-lg bg-pastel-butter text-on-pastel font-label text-label-md inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleStepNext}
                  aria-label="Step forward"
                  className="min-h-10 min-w-10 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <StepForward className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleRunShots();
                  setMobileTab('output');
                  setInspectorTab('probabilities');
                }}
                className="min-h-10 px-4 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Run 1,000</span>
              </button>
            </div>

            {/* Compact Gate Palette below circuit on Mobile/Tablet */}
            <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Quantum Gates
                </h2>
                <button
                  type="button"
                  onClick={() => handleQuickAppend(selectedGate)}
                  className="min-h-9 px-3 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md cursor-pointer"
                >
                  + Add {selectedGate} to q[{inspectQubit}]
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {WORKBENCH_GATES.map((gate) => (
                  <GateTile
                    key={gate.type}
                    gate={gate}
                    isSelected={selectedGate === gate.type}
                    showMath={uxPrefs.showMath}
                    onSelect={(type) => {
                      setSelectedGate(type);
                      showToast({
                        message: `${type} selected — tap any wire slot above.`,
                        tone: 'mint',
                      });
                    }}
                    onQuickAppend={handleQuickAppend}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {mobileTab === 'output' && (
          <section className="space-y-4 animate-panel-enter">
            <ErrorBoundary
              scoped
              title="Simulation output error"
              description="An unexpected error occurred while rendering simulation results."
              onRetry={() => setRunStatus('idle')}
            >
              <InspectorTabs
                activeTab={inspectorTab}
                historyCount={runHistory.length}
                onSelectTab={setInspectorTab}
              />
              {renderInspectorContent()}
              {renderCodeExportPanel()}
            </ErrorBoundary>
          </section>
        )}

        {mobileTab === 'history' && (
          <section className="space-y-4 animate-panel-enter">
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Recent Runs
            </h2>
            <RecentRunsPanel
              history={runHistory}
              currentProbabilities={currentSnapshot.probabilities}
              comparingId={comparingRunId}
              onToggleCompare={setComparingRunId}
              onRestoreRun={(entry) => {
                handleRestoreRun(entry);
                setMobileTab('input');
              }}
              onDeleteRun={handleDeleteRun}
              onClearHistory={handleClearHistory}
              onRunNow={() => {
                handleRunShots();
                setMobileTab('output');
                setInspectorTab('probabilities');
              }}
            />
          </section>
        )}

        {/* Mobile Bottom Tab Bar: Input / Output / History */}
        <nav
          aria-label="Mobile Studio Panels"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-lg px-3 py-2 grid grid-cols-3 gap-2"
        >
          {(
            [
              { id: 'input', label: 'Input', icon: SlidersHorizontal },
              { id: 'output', label: 'Output', icon: BarChart3 },
              { id: 'history', label: 'History', icon: History },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`min-h-[42px] rounded-lg flex items-center justify-center gap-1.5 font-label text-label-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-pastel-mint text-on-pastel'
                    : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.id === 'history' && runHistory.length > 0 && (
                  <span className="font-mono text-[11px] tabular-nums opacity-80">
                    {runHistory.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Non-intrusive Floating Toast Notifications */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-5 inset-x-4 lg:inset-x-auto lg:right-5 flex justify-center lg:justify-end z-40 pointer-events-none">
          <div className="pointer-events-auto">
            <StudioToast
              message={toast.message}
              tone={toast.tone}
              actionLabel={toast.actionLabel}
              onAction={toast.onAction}
            />
          </div>
        </div>
      )}
    </div>
  );
};

