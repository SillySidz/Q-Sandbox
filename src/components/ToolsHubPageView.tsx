import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Code2,
  Cpu,
  FlaskConical,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  OPENQASM_EXAMPLES,
  evaluateCircuitSteps,
  parseOpenQasmToGrid,
} from '../lib/quantumEngine';
import { BreadcrumbItem } from '../lib/routes';
import { Breadcrumbs } from './Breadcrumbs';

interface ToolsHubPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}

const SAMPLE_PASSWORDS = ['qwerty', 'Quantum@2026', 'HorseBattery99!#'];

function analyzeInlinePassword(pw: string) {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;
  const effectivePool = Math.max(10, pool);
  const length = Math.max(1, pw.length);
  const classicalBits = Math.round(length * Math.log2(effectivePool));
  const groverBits = Math.round(classicalBits / 2);

  let statusLabel = 'Strong';
  let badgeClass = 'text-light-primary dark:text-pastel-mint';
  let classicalText = '~4.8 × 10^14 Years';
  let groverText = '~190,000 Years';

  if (groverBits < 32) {
    statusLabel = `Weak · ${classicalBits} bits`;
    badgeClass = 'text-red-600 dark:text-pastel-coral';
    classicalText = '< 1 Second';
    groverText = 'Instant (< 1 ms)';
  } else if (groverBits < 56) {
    statusLabel = `Moderate · ${classicalBits} bits`;
    badgeClass = 'text-light-tertiary dark:text-pastel-butter';
    classicalText = '~120 Million Years';
    groverText = '~4.2 Hours';
  } else {
    statusLabel = `Resilient · ${classicalBits} bits`;
    badgeClass = 'text-light-primary dark:text-pastel-mint';
    classicalText = '~10^22+ Years';
    groverText = '~3.6 × 10^5 Years';
  }

  return {
    classicalBits,
    groverBits,
    statusLabel,
    badgeClass,
    classicalText,
    groverText,
    classicalPct: Math.min(96, Math.max(12, Math.round((classicalBits / 128) * 100))),
    groverPct: Math.min(88, Math.max(6, Math.round((groverBits / 80) * 100))),
  };
}

export const ToolsHubPageView: React.FC<ToolsHubPageViewProps> = ({
  breadcrumbs,
  onNavigate,
}) => {
  const [previewPassword, setPreviewPassword] = useState('Quantum@2026');
  const [qasmSnippet, setQasmSnippet] = useState(OPENQASM_EXAMPLES[0].code);

  const pwAnalysis = useMemo(
    () => analyzeInlinePassword(previewPassword),
    [previewPassword]
  );

  const parsedQasm = useMemo(() => parseOpenQasmToGrid(qasmSnippet), [qasmSnippet]);
  const qasmSnapshot = useMemo(() => {
    const steps = evaluateCircuitSteps(parsedQasm.grid, parsedQasm.numQubits);
    return steps[steps.length - 1];
  }, [parsedQasm]);

  return (
    <div className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* 1. Editorial Hero Strip */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-8 sm:py-10 space-y-5">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-mono-sm">
                <span className="text-light-secondary dark:text-pastel-lilac uppercase font-semibold tracking-wider">
                  Free Quantum Tools
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                <span className="text-light-secondary dark:text-pastel-mint">
                  Browser-Local · Zero Sign-In
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                Free Quantum Tools &amp; Calculators
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                Test real-world quantum concepts in seconds—check how Grover’s algorithm affects your
                password security or convert OpenQASM 2.0 code into live visual circuits.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="/tools/quantum-password-checker"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tools/quantum-password-checker');
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-pastel-coral text-on-pastel font-label text-label-md font-semibold whitespace-nowrap shrink-0 hover:brightness-95 transition"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Password Checker</span>
              </a>
              <a
                href="/tools/openqasm-visualizer"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tools/openqasm-visualizer');
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md font-semibold hover:border-pastel-sky whitespace-nowrap shrink-0 transition-colors"
              >
                <Code2 className="w-4 h-4 shrink-0" />
                <span>OpenQASM Visualizer</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tool 01 — Grover's Search Risk Password Checker */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 5 cols */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-pastel-coral text-on-pastel font-mono text-mono-sm font-bold flex items-center justify-center">
                  01
                </span>
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint uppercase">
                  Grover’s Search Risk
                </span>
              </div>

              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Will a Quantum Computer Crack My Password?
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Grover’s algorithm cuts brute-force search from <code className="font-mono">N</code> guesses
                to <code className="font-mono">√N</code>—halving effective bit security. Type any sample
                password below (never stored or sent anywhere).
              </p>

              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    aria-label="Sample password to preview"
                    value={previewPassword}
                    onChange={(e) => setPreviewPassword(e.target.value)}
                    placeholder="Test a sample password..."
                    className="flex-1 min-w-[180px] rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-4 py-2.5 font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                  />
                  <a
                    href="/tools/quantum-password-checker"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/tools/quantum-password-checker');
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-pastel-coral text-on-pastel font-label text-label-md font-bold whitespace-nowrap shrink-0 hover:brightness-95 transition"
                  >
                    <span>Full Calculator</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PASSWORDS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setPreviewPassword(sample)}
                      className="px-2.5 py-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-coral cursor-pointer transition-colors"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 7 cols hairline comparison panel */}
            <div className="lg:col-span-7 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint uppercase">
                  Classical vs. Quantum Crack Estimate
                </span>
                <span
                  className={`font-mono text-mono-sm font-semibold tabular-nums ${pwAnalysis.badgeClass}`}
                >
                  {pwAnalysis.statusLabel}
                </span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-body text-body-sm">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Classical Supercomputer ({pwAnalysis.classicalBits} bits)
                    </span>
                    <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {pwAnalysis.classicalText}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      className="h-full rounded-full bg-pastel-sky transition-all duration-300"
                      style={{ width: `${pwAnalysis.classicalPct}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-body text-body-sm">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Fault-Tolerant Quantum (Grover √N · {pwAnalysis.groverBits} bits)
                    </span>
                    <span className="font-mono font-semibold text-light-primary dark:text-pastel-coral tabular-nums">
                      {pwAnalysis.groverText}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      className="h-full rounded-full bg-pastel-coral transition-all duration-300"
                      style={{ width: `${pwAnalysis.groverPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant italic">
                Tip: Aim for 16+ characters or 4 random diceware words so even Grover’s √N speedup
                leaves over 64 bits of post-quantum resistance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Tool 02 — OpenQASM 2.0 Circuit Visualizer */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/30 dark:bg-dark-surface-container-low/30">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 5 cols */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-pastel-sky text-on-pastel font-mono text-mono-sm font-bold flex items-center justify-center">
                  02
                </span>
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint uppercase">
                  OpenQASM 2.0
                </span>
              </div>

              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                OpenQASM 2.0 to Circuit Visualizer
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Paste Qiskit or OpenQASM 2.0 quantum code and watch gates, entanglement links, and
                1,000-shot measurement histograms update live.
              </p>

              <textarea
                aria-label="OpenQASM preview editor"
                value={qasmSnippet}
                onChange={(e) => setQasmSnippet(e.target.value)}
                rows={5}
                spellCheck={false}
                className="w-full rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3.5 font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-sky"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {OPENQASM_EXAMPLES.slice(0, 3).map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => setQasmSnippet(ex.code)}
                      className="px-3 py-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky cursor-pointer transition-colors"
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>

                <a
                  href="/tools/openqasm-visualizer"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/tools/openqasm-visualizer');
                  }}
                  className="inline-flex items-center gap-1.5 font-label text-label-md font-bold text-light-primary dark:text-pastel-sky hover:underline whitespace-nowrap shrink-0"
                >
                  <span>Open Full Visualizer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right 7 cols Parsed Preview */}
            <div className="lg:col-span-7 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint uppercase">
                  Parsed Circuit Preview
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {parsedQasm.gateCount} Gates · {parsedQasm.numQubits} Qubits
                </span>
              </div>

              {/* Compact SVG-style wire preview */}
              <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 space-y-3 font-mono text-mono-sm overflow-x-auto">
                {Array.from({ length: parsedQasm.numQubits }).map((_, q) => (
                  <div key={q} className="flex items-center gap-3 min-w-[340px]">
                    <span className="w-10 text-light-secondary dark:text-pastel-sky font-semibold">
                      q[{q}]
                    </span>
                    <div className="relative flex-1 flex items-center gap-2 py-1">
                      <div
                        className="absolute inset-x-0 top-1/2 h-px bg-light-outline-variant dark:bg-dark-outline-variant"
                        aria-hidden="true"
                      />
                      {parsedQasm.grid[q]?.slice(0, 6).map((cell, s) =>
                        cell ? (
                          <span
                            key={s}
                            className={`relative z-10 w-8 h-8 rounded-md flex items-center justify-center font-bold text-xs ${
                              cell.type === 'H'
                                ? 'bg-pastel-sky text-on-pastel'
                                : cell.type === 'CNOT'
                                ? 'bg-pastel-lilac text-on-pastel'
                                : cell.type === 'X' || cell.type === 'Z'
                                ? 'bg-pastel-peach text-on-pastel'
                                : 'bg-pastel-mint text-on-pastel'
                            }`}
                          >
                            {cell.type === 'CNOT' ? '•' : cell.type}
                          </span>
                        ) : (
                          <span
                            key={s}
                            className="relative z-10 w-8 h-8 rounded-md border border-dashed border-light-outline-variant/60 dark:border-dark-outline-variant/60"
                          />
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Top probability bars from final snapshot */}
              {qasmSnapshot && (
                <div className="space-y-2.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint uppercase block">
                    Live Statevector Probabilities
                  </span>
                  <div className="space-y-2">
                    {qasmSnapshot.probabilities
                      .filter((item) => item.probability > 0.005)
                      .slice(0, 4)
                      .map((item) => {
                        const pct = Math.round(item.probability * 100);
                        return (
                          <div key={item.label} className="flex items-center gap-3 font-mono text-mono-sm">
                            <span className="w-12 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                              |{item.label}⟩
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                              <div
                                className="h-full rounded-full bg-pastel-mint transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-10 text-right font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                              {pct}%
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Go Further in QSandbox */}
      <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10 space-y-5">
        <div className="flex items-center gap-2 font-mono text-mono-sm uppercase text-light-secondary dark:text-pastel-mint">
          <Sparkles className="w-4 h-4 text-pastel-butter" />
          <span>Go Further in QSandbox</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
          <a
            href="/studio"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/studio');
            }}
            className="py-5 md:pr-6 flex items-center justify-between gap-4 hover:opacity-85 transition-opacity"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                <Cpu className="w-4 h-4 text-light-secondary dark:text-pastel-sky shrink-0" />
                <span>Full 2–4 Qubit Circuit Studio</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Drag gates, step column by column, inspect entanglement, and export OpenQASM.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-light-secondary dark:text-pastel-mint shrink-0" />
          </a>

          <a
            href="/labs"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/labs');
            }}
            className="py-5 md:pl-6 flex items-center justify-between gap-4 hover:opacity-85 transition-opacity"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                <FlaskConical className="w-4 h-4 text-light-secondary dark:text-pastel-mint shrink-0" />
                <span>10-Lab Autograded Bootcamp</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Verify Bell states, Quantum Teleportation, and Deutsch-Jozsa oracles step by step.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-light-secondary dark:text-pastel-mint shrink-0" />
          </a>
        </div>
      </section>
    </div>
  );
};
