import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Code2,
  Copy,
  Cpu,
  RotateCcw,
} from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import {
  CircuitGrid,
  MAX_STEPS,
  OPENQASM_EXAMPLES,
  WORKBENCH_GATES,
  WorkbenchGateType,
  cloneGrid,
  evaluateCircuitSteps,
  gridToOpenQasm,
  parseOpenQasmToGrid,
  runMonteCarloShots,
} from '../lib/quantumEngine';
import { Breadcrumbs } from './Breadcrumbs';
import { CircuitCanvas } from './CircuitCanvas';
import { ProbabilityBars } from './ProbabilityBars';

function placeGateHelper(
  grid: CircuitGrid,
  q: number,
  s: number,
  gateType: WorkbenchGateType,
  numQubits: number
): CircuitGrid {
  const next = cloneGrid(grid);
  for (let row = 0; row < numQubits; row++) {
    if (next[row]?.[s]?.type === 'CNOT' && next[row][s]?.targetQubit === q) {
      next[row][s] = null;
    }
  }
  if (gateType === 'CNOT') {
    const defaultTarget = q + 1 < numQubits ? q + 1 : 0;
    next[q][s] = { type: 'CNOT', targetQubit: defaultTarget };
    if (next[defaultTarget]) {
      next[defaultTarget][s] = null;
    }
  } else {
    next[q][s] = { type: gateType };
  }
  return next;
}

function removeGateHelper(grid: CircuitGrid, q: number, s: number): CircuitGrid {
  const next = cloneGrid(grid);
  if (next[q]) next[q][s] = null;
  return next;
}

function cycleCnotHelper(
  grid: CircuitGrid,
  controlRow: number,
  s: number,
  numQubits: number
): CircuitGrid {
  const cell = grid[controlRow]?.[s];
  if (!cell || cell.type !== 'CNOT' || numQubits < 2) return grid;
  const next = cloneGrid(grid);
  const currentTarget = cell.targetQubit ?? (controlRow + 1) % numQubits;
  let candidate = (currentTarget + 1) % numQubits;
  if (candidate === controlRow) candidate = (candidate + 1) % numQubits;
  next[controlRow][s] = { type: 'CNOT', targetQubit: candidate };
  if (next[candidate]) next[candidate][s] = null;
  return next;
}

const BlochSphere = lazy(() =>
  import('./BlochSphere').then((m) => ({ default: m.BlochSphere }))
);

interface OpenQasmVisualizerViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  onOpenCircuitInStudio: (grid: CircuitGrid, numQubits: number) => void;
}

const SYNTAX_REFERENCE = [
  { syntax: 'qreg q[2];', meaning: 'Declare a register of 2 to 4 qubits.' },
  { syntax: 'h q[0];', meaning: 'Apply Hadamard superposition gate on qubit 0.' },
  { syntax: 'x / y / z q[0];', meaning: 'Apply Pauli bit-flip or phase rotation gates.' },
  { syntax: 's / t q[0];', meaning: 'Apply 90° (S) or 45° (T) phase shifts.' },
  { syntax: 'cx q[0],q[1];', meaning: 'Entangle control qubit 0 with target qubit 1 (CNOT).' },
  { syntax: 'measure q[0] -> c[0];', meaning: 'Add readout marker for qubit 0.' },
];

const FAQ_ITEMS = [
  {
    q: 'Do I need Qiskit or Python installed to view OpenQASM 2.0 circuits?',
    a: 'No. QSandbox parses OpenQASM 2.0 gates (h, x, y, z, s, t, cx, measure) directly inside your browser and renders the live wire diagram, Bloch sphere, and 1,000-shot probabilities.',
  },
  {
    q: 'Can I edit the visualized OpenQASM circuit in Circuit Studio?',
    a: 'Yes. Click Open in Circuit Studio to transfer the parsed qubits and gates directly into QSandbox’s interactive drag-and-drop workbench.',
  },
];

export const OpenQasmVisualizerView: React.FC<OpenQasmVisualizerViewProps> = ({
  breadcrumbs,
  onNavigate,
  onOpenCircuitInStudio,
}) => {
  const [sourceCode, setSourceCode] = useState<string>(OPENQASM_EXAMPLES[0].code);
  const [selectedGate, setSelectedGate] = useState<WorkbenchGateType>('H');
  const [inspectQubit, setInspectQubit] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [focusedSlot, setFocusedSlot] = useState<{ q: number; s: number } | null>(null);
  const [shotResults, setShotResults] = useState<{
    counts: Record<string, number>;
    lastCollapsedLabel: string;
    totalShots: number;
  } | null>(null);
  const [collapsePulseKey, setCollapsePulseKey] = useState<number>(0);

  const parsed = useMemo(() => parseOpenQasmToGrid(sourceCode), [sourceCode]);
  const safeInspectQubit = Math.min(inspectQubit, parsed.numQubits - 1);

  const snapshots = useMemo(
    () => evaluateCircuitSteps(parsed.grid, parsed.numQubits),
    [parsed.grid, parsed.numQubits]
  );

  const finalSnapshot = snapshots[snapshots.length - 1];
  const activeBlochVector =
    finalSnapshot?.blochVectors[safeInspectQubit] || finalSnapshot?.blochVectors[0];

  useEffect(() => {
    setShotResults(null);
  }, [sourceCode]);

  const handleLoadExample = (code: string) => {
    setSourceCode(code);
    setInspectQubit(0);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(sourceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleRunShots = () => {
    if (!finalSnapshot) return;
    const res = runMonteCarloShots(finalSnapshot.probabilities, 1000);
    setShotResults({
      counts: res.counts,
      lastCollapsedLabel: res.lastCollapsedLabel,
      totalShots: 1000,
    });
    setCollapsePulseKey((k) => k + 1);
  };

  const handleAppendSnippet = (line: string) => {
    setSourceCode((prev) => {
      const trimmed = prev.trimEnd();
      return trimmed ? `${trimmed}\n${line}` : line;
    });
  };

  const syncVisualGridToCode = (nextGrid: CircuitGrid) => {
    setSourceCode(gridToOpenQasm(nextGrid, parsed.numQubits));
  };

  return (
    <div className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* 1. Hero Strip */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-8 sm:py-10 space-y-5">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-mono-sm">
                <span className="text-light-secondary dark:text-pastel-sky uppercase font-semibold tracking-wider">
                  Live Code-to-Circuit Converter
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                <span className="text-light-secondary dark:text-pastel-mint">
                  OpenQASM 2.0 · Instant Parse
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                OpenQASM 2.0 to Circuit Visualizer
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                Paste OpenQASM 2.0 quantum code from Qiskit or textbooks and instantly inspect the
                circuit diagram, 3D Bloch sphere, and 1,000 simulated measurement shots.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenCircuitInStudio(parsed.grid, parsed.numQubits)}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md font-bold whitespace-nowrap shrink-0 cursor-pointer hover:brightness-95 transition"
              >
                <Cpu className="w-4 h-4 shrink-0" />
                <span>Open in Circuit Studio</span>
              </button>
              <a
                href="/tools"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tools');
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md font-semibold hover:border-pastel-sky whitespace-nowrap shrink-0"
              >
                <span>All Quantum Tools</span>
              </a>
            </div>
          </div>

          {/* Preset Selector Row */}
          <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {OPENQASM_EXAMPLES.map((example) => {
                const isSelected = sourceCode.trim() === example.code.trim();
                return (
                  <button
                    key={example.id}
                    type="button"
                    onClick={() => handleLoadExample(example.code)}
                    className={`px-3.5 py-1.5 rounded-lg font-label text-label-md font-semibold cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-light-primary dark:bg-pastel-sky text-white dark:text-on-pastel'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky'
                    }`}
                  >
                    {example.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md font-semibold text-light-on-surface dark:text-dark-on-surface cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy QASM'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleLoadExample(OPENQASM_EXAMPLES[0].code)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md font-semibold text-light-on-surface dark:text-dark-on-surface cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Split Editor + Live Workbench */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 5 cols: Code Editor */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-light-secondary dark:text-pastel-sky" />
                  <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    OpenQASM 2.0 Code
                  </h2>
                </div>
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky font-semibold tabular-nums">
                  {parsed.numQubits}Q · {parsed.gateCount} gates
                </span>
              </div>

              <textarea
                aria-label="OpenQASM 2.0 circuit code editor"
                value={sourceCode}
                onChange={(e) => setSourceCode(e.target.value)}
                rows={11}
                spellCheck={false}
                className="w-full rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3.5 font-mono text-body-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-sky"
              />

              <div className="space-y-2">
                <p className="font-mono text-mono-sm uppercase text-light-secondary dark:text-pastel-mint">
                  Quick append line
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['h q[0];', 'x q[1];', 'z q[0];', 'cx q[0],q[1];', 'measure q[0] -> c[0];'].map(
                    (snippet) => (
                      <button
                        key={snippet}
                        type="button"
                        onClick={() => handleAppendSnippet(snippet)}
                        className="px-2.5 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container hover:border-pastel-sky font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                      >
                        + {snippet}
                      </button>
                    )
                  )}
                </div>
              </div>

              {parsed.warnings.length > 0 && (
                <div className="rounded-xl border border-pastel-butter/60 bg-pastel-butter/20 dark:bg-pastel-butter/10 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 font-label text-label-md font-bold text-light-on-surface dark:text-pastel-butter">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Parser Notes</span>
                  </div>
                  <ul className="space-y-0.5 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {parsed.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={() => onOpenCircuitInStudio(parsed.grid, parsed.numQubits)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-light-primary dark:bg-pastel-mint text-white dark:text-on-pastel font-label text-label-md font-bold cursor-pointer hover:brightness-95 transition"
              >
                <Cpu className="w-4 h-4 shrink-0" />
                <span>Open in Full Circuit Studio</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            {/* Right 7 cols: Circuit Diagram + Readouts */}
            <div className="lg:col-span-7 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Visual Circuit Diagram
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Click any gate to remove it, or select a gate below and click an empty slot.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {WORKBENCH_GATES.map((gate) => (
                      <button
                        key={gate.type}
                        type="button"
                        onClick={() => setSelectedGate(gate.type)}
                        className={`px-2.5 py-1 rounded-md font-mono text-mono-sm font-bold cursor-pointer transition-colors ${
                          selectedGate === gate.type
                            ? 'bg-light-primary dark:bg-pastel-sky text-white dark:text-on-pastel'
                            : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky'
                        }`}
                      >
                        {gate.symbol}
                      </button>
                    ))}
                  </div>
                </div>

                <CircuitCanvas
                  numQubits={parsed.numQubits}
                  grid={parsed.grid}
                  inspectQubit={safeInspectQubit}
                  selectedGate={selectedGate}
                  stepCursor={MAX_STEPS - 1}
                  isPlaying={false}
                  lastRippleKey={null}
                  dissolvingKey={null}
                  focusedSlot={focusedSlot}
                  onFocusSlot={(q, s) => setFocusedSlot({ q, s })}
                  onSelectInspectQubit={setInspectQubit}
                  onSelectStepCursor={() => {}}
                  onPlaceGate={(q, s, gateType) =>
                    syncVisualGridToCode(
                      placeGateHelper(parsed.grid, q, s, gateType, parsed.numQubits)
                    )
                  }
                  onRemoveGate={(q, s) =>
                    syncVisualGridToCode(removeGateHelper(parsed.grid, q, s))
                  }
                  onCycleCnotTarget={(q, s) =>
                    syncVisualGridToCode(cycleCnotHelper(parsed.grid, q, s, parsed.numQubits))
                  }
                />
              </div>

              <div className="pt-5 border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant dark:divide-dark-outline-variant">
                <div className="pb-5 md:pb-0 md:pr-5 space-y-3">
                  <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Measurement Probabilities
                  </h2>
                  {finalSnapshot && (
                    <ProbabilityBars
                      probabilities={finalSnapshot.probabilities}
                      shotResults={shotResults}
                      onRunShots={handleRunShots}
                    />
                  )}
                </div>

                <div className="pt-5 md:pt-0 md:pl-5 space-y-3">
                  <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    3D Bloch Sphere (q[{safeInspectQubit}])
                  </h2>
                  {activeBlochVector && (
                    <Suspense
                      fallback={
                        <div className="h-[220px] flex items-center justify-center font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Loading Bloch Sphere…
                        </div>
                      }
                    >
                      <BlochSphere
                        vector={activeBlochVector}
                        numQubits={parsed.numQubits}
                        selectedQubit={safeInspectQubit}
                        collapsePulseKey={collapsePulseKey}
                        collapsedResultLabel={shotResults?.lastCollapsedLabel || null}
                        onSelectQubit={setInspectQubit}
                      />
                    </Suspense>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Syntax Cheat Sheet + FAQ */}
      <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Supported OpenQASM 2.0 Syntax Reference
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 border-y border-light-outline-variant dark:border-dark-outline-variant">
              {SYNTAX_REFERENCE.map((item) => (
                <div
                  key={item.syntax}
                  className="py-3.5 sm:pr-5 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 space-y-1"
                >
                  <code className="font-mono text-mono-sm font-bold text-light-secondary dark:text-pastel-sky">
                    {item.syntax}
                  </code>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-4">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {FAQ_ITEMS.map((item) => (
                <div key={item.q} className="py-4 space-y-1.5">
                  <h3 className="font-body text-body-sm font-bold text-light-on-surface dark:text-dark-on-surface">
                    {item.q}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
            <a
              href="/tools/quantum-password-checker"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tools/quantum-password-checker');
              }}
              className="inline-flex items-center gap-1.5 font-label text-label-md font-bold text-light-primary dark:text-pastel-sky hover:underline"
            >
              <span>Try Quantum Password Checker</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </aside>
        </div>
      </section>
    </div>
  );
};
