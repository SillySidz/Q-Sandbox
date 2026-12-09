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
import { CircuitCanvas } from './CircuitCanvas';
import { PageShell } from './PageShell';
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
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="Live Code-to-Circuit Converter"
      heading="OpenQASM 2.0 to Circuit Visualizer"
      subtitle="Paste OpenQASM 2.0 quantum code from Qiskit or textbooks and instantly inspect the circuit diagram, 3D Bloch sphere, and 1,000 simulated measurement shots."
      primaryAction={{
        label: 'Open in Circuit Studio',
        href: '/studio',
        onClick: () => onOpenCircuitInStudio(parsed.grid, parsed.numQubits),
      }}
      secondaryAction={{
        label: 'Explore All Quantum Tools',
        href: '/tools',
        onClick: () => onNavigate('/tools'),
      }}
    >
      <div className="space-y-10">
        {/* Preset Selector Strip */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {OPENQASM_EXAMPLES.map((example) => {
                const isSelected = sourceCode.trim() === example.code.trim();
                return (
                  <button
                    key={example.id}
                    type="button"
                    onClick={() => handleLoadExample(example.code)}
                    className={`qsb-btn-press px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-[#123A57] dark:border-[#7FD1D8] bg-[#123A57] dark:bg-[#2F6F95] text-white'
                        : 'border-[#CFE3E2] dark:border-[#233D54] bg-white/90 dark:bg-[#0F2030] hover:border-[#C7A66A] text-[#123A57] dark:text-[#EBF5F7]'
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
                className="qsb-btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] hover:border-[#C7A66A] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy QASM'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleLoadExample(OPENQASM_EXAMPLES[0].code)}
                className="qsb-btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] hover:border-[#C7A66A] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </section>

        {/* Split Editor + Live Circuit Workbench */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* OpenQASM Code Editor */}
          <div className="lg:col-span-5 qsb-glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
                <h2 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  OpenQASM 2.0 Code
                </h2>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-lg bg-[#A8DADC]/40 dark:bg-[#142B3E] text-[#123A57] dark:text-[#7FD1D8] font-semibold">
                {parsed.numQubits}Q · {parsed.gateCount} gates
              </span>
            </div>

            <textarea
              aria-label="OpenQASM 2.0 circuit code editor"
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              rows={11}
              spellCheck={false}
              className="w-full rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] p-3.5 font-mono text-xs sm:text-[13px] leading-relaxed text-[#123A57] dark:text-[#EBF5F7] focus:outline-none focus:ring-2 focus:ring-[#457B9D] dark:focus:ring-[#7FD1D8]"
            />

            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5]">
                Quick append line
              </p>
              <div className="flex flex-wrap gap-1.5">
                {['h q[0];', 'x q[1];', 'z q[0];', 'cx q[0],q[1];', 'measure q[0] -> c[0];'].map(
                  (snippet) => (
                    <button
                      key={snippet}
                      type="button"
                      onClick={() => handleAppendSnippet(snippet)}
                      className="px-2.5 py-1 rounded-lg border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] hover:border-[#C7A66A] font-mono text-[11px] text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                    >
                      + {snippet}
                    </button>
                  )
                )}
              </div>
            </div>

            {parsed.warnings.length > 0 && (
              <div className="rounded-xl border border-[#C7A66A] dark:border-[#DFBF84]/60 bg-[#FFF9EC] dark:bg-[#2F2411] p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#7A5C22] dark:text-[#FFE7A8]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Parser Notes</span>
                </div>
                <ul className="space-y-0.5 text-[11px] text-[#7A5C22] dark:text-[#FFE7A8]/90">
                  {parsed.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => onOpenCircuitInStudio(parsed.grid, parsed.numQubits)}
              className="qsb-btn-press w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-sm font-bold cursor-pointer"
            >
              <Cpu className="w-4 h-4" />
              <span>Open in Full Circuit Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Visual Wire Diagram + Simulator Readouts */}
          <div className="lg:col-span-7 space-y-5">
            <div className="qsb-glass rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    Visual Circuit Diagram
                  </h2>
                  <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                    Click any gate to remove it, or select a gate below and click an empty slot.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {WORKBENCH_GATES.map((gate) => (
                    <button
                      key={gate.type}
                      type="button"
                      onClick={() => setSelectedGate(gate.type)}
                      className={`px-2 py-1 rounded-lg border font-mono text-[11px] font-bold cursor-pointer transition-colors ${
                        selectedGate === gate.type
                          ? 'border-[#123A57] dark:border-[#7FD1D8] bg-[#123A57] dark:bg-[#2F6F95] text-white'
                          : 'border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-[#123A57] dark:text-[#EBF5F7] hover:border-[#C7A66A]'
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="qsb-glass rounded-2xl p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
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

              <div className="qsb-glass rounded-2xl p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  3D Bloch Sphere (q[{safeInspectQubit}])
                </h2>
                {activeBlochVector && (
                  <Suspense
                    fallback={
                      <div className="h-[220px] flex items-center justify-center text-xs text-[#457B9D] dark:text-[#9CC3D5]">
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
        </section>

        {/* Syntax Cheat Sheet + FAQ */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/85 dark:bg-[#0F2030]/90 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
              Supported OpenQASM 2.0 Syntax Reference
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SYNTAX_REFERENCE.map((item) => (
                <div
                  key={item.syntax}
                  className="rounded-xl border border-[#CFE3E2]/80 dark:border-[#233D54] bg-[#F6FBF8]/70 dark:bg-[#13283B]/80 p-3.5 space-y-1"
                >
                  <code className="text-xs font-mono font-bold text-[#123A57] dark:text-[#7FD1D8]">
                    {item.syntax}
                  </code>
                  <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">{item.meaning}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5 rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/85 dark:bg-[#0F2030]/90 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#CFE3E2]/80 dark:border-[#233D54] bg-[#F6FBF8]/70 dark:bg-[#13283B]/80 p-4 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">{item.q}</h3>
                  <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="/tools/quantum-password-checker"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tools/quantum-password-checker');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123A57] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8]"
              >
                <span>Try Quantum Password Checker</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </aside>
        </section>
      </div>
    </PageShell>
  );
};
