import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { Breadcrumbs } from './Breadcrumbs';

interface QuantumPasswordCheckerViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}

type PoolPresetId = 'digits' | 'lowercase' | 'alphanumeric' | 'symbols';

interface PoolPreset {
  id: PoolPresetId;
  label: string;
  size: number;
  example: string;
}

const POOL_PRESETS: PoolPreset[] = [
  { id: 'digits', label: 'Digits (0–9)', size: 10, example: '4–8 digit PIN' },
  { id: 'lowercase', label: 'Lowercase (a–z)', size: 26, example: 'simple word' },
  {
    id: 'alphanumeric',
    label: 'Letters + Digits (62)',
    size: 62,
    example: 'A–Z, a–z, 0–9',
  },
  {
    id: 'symbols',
    label: 'Full Symbols (94)',
    size: 94,
    example: 'A–Z, a–z, 0–9, !@#...',
  },
];

function formatDurationFromLog10Seconds(log10Sec: number): string {
  if (log10Sec < 0) return 'Under 1 second';
  const seconds = Math.pow(10, Math.min(18, log10Sec));
  if (log10Sec < 1.8) return `${Math.max(1, Math.round(seconds))} seconds`;
  if (log10Sec < 3.5) return `${Math.round(seconds / 60)} minutes`;
  if (log10Sec < 4.9) return `${Math.round(seconds / 3600)} hours`;
  if (log10Sec < 7.5) return `${Math.round(seconds / 86400).toLocaleString()} days`;

  const yearsLog10 = log10Sec - Math.log10(31_536_000);
  if (yearsLog10 < 3) {
    return `${Math.max(1, Math.round(Math.pow(10, yearsLog10))).toLocaleString()} years`;
  }
  if (yearsLog10 < 6) {
    return `${Math.round(Math.pow(10, yearsLog10 - 3)).toLocaleString()} thousand years`;
  }
  if (yearsLog10 < 9) {
    return `${Math.round(Math.pow(10, yearsLog10 - 6)).toLocaleString()} million years`;
  }
  if (yearsLog10 < 12) {
    return `${Math.round(Math.pow(10, yearsLog10 - 9)).toLocaleString()} billion years`;
  }
  return `~10^${Math.round(yearsLog10)} years (longer than universe age)`;
}

function formatScientificFromLog10(log10Val: number): string {
  if (log10Val <= 6) {
    return Math.round(Math.pow(10, log10Val)).toLocaleString();
  }
  const exp = Math.floor(log10Val);
  const mantissa = Math.pow(10, log10Val - exp);
  return `${mantissa.toFixed(1)} × 10^${exp}`;
}

function detectSamplePool(password: string): {
  poolSize: number;
  classesLabel: string;
} {
  let poolSize = 0;
  const classes: string[] = [];
  if (/[a-z]/.test(password)) {
    poolSize += 26;
    classes.push('a–z');
  }
  if (/[A-Z]/.test(password)) {
    poolSize += 26;
    classes.push('A–Z');
  }
  if (/[0-9]/.test(password)) {
    poolSize += 10;
    classes.push('0–9');
  }
  if (/[^a-zA-Z0-9]/.test(password)) {
    poolSize += 32;
    classes.push('symbols');
  }
  return {
    poolSize: Math.max(10, poolSize),
    classesLabel: classes.length > 0 ? classes.join(' + ') : 'none',
  };
}

const FAQ_ITEMS = [
  {
    q: 'Will a quantum computer crack my 12-character password?',
    a: 'No. Grover’s quantum search algorithm gives a square-root speedup (roughly halving effective bit security), so a strong 14-to-16-character random password remains astronomically hard to brute-force.',
  },
  {
    q: 'Which encryption algorithms are actually at risk from Shor’s algorithm?',
    a: 'Public-key RSA and Elliptic Curve Cryptography (ECC) are vulnerable once fault-tolerant quantum computers reach millions of physical qubits, which is why NIST standardized ML-KEM and ML-DSA post-quantum algorithms.',
  },
  {
    q: 'Does this password checker send or store anything I type?',
    a: 'No. Everything runs locally in your browser memory—only password length and character diversity are inspected to estimate bits of entropy.',
  },
];

export const QuantumPasswordCheckerView: React.FC<QuantumPasswordCheckerViewProps> = ({
  breadcrumbs,
  onNavigate,
}) => {
  const [lengthSlider, setLengthSlider] = useState<number>(12);
  const [poolPresetId, setPoolPresetId] = useState<PoolPresetId>('symbols');
  const [sampleInput, setSampleInput] = useState<string>('');
  const [showSample, setShowSample] = useState<boolean>(false);

  const selectedPool = useMemo(
    () => POOL_PRESETS.find((p) => p.id === poolPresetId) || POOL_PRESETS[3],
    [poolPresetId]
  );

  const analysis = useMemo(() => {
    const usingSample = sampleInput.length > 0;
    const effectiveLength = usingSample ? sampleInput.length : lengthSlider;
    const sampleInfo = usingSample ? detectSamplePool(sampleInput) : null;
    const poolSize = sampleInfo ? sampleInfo.poolSize : selectedPool.size;

    const classicalBits = effectiveLength * Math.log2(poolSize);
    const groverBits = classicalBits / 2;

    const log10ClassicalCombinations = effectiveLength * Math.log10(poolSize);
    const log10GroverQueries = log10ClassicalCombinations / 2;

    const classicalTime = formatDurationFromLog10Seconds(log10ClassicalCombinations - 11);
    const groverTime = formatDurationFromLog10Seconds(log10GroverQueries - 9);

    let verdict: {
      badge: string;
      summary: string;
      pillClass: string;
      icon: 'danger' | 'warn' | 'safe';
    };

    if (groverBits < 45) {
      verdict = {
        badge: 'At risk today',
        summary:
          'Too short or narrow—classical GPU clusters can brute-force this quickly even before quantum computers scale up.',
        pillClass: 'text-red-600 dark:text-pastel-coral',
        icon: 'danger',
      };
    } else if (groverBits < 64) {
      verdict = {
        badge: 'Borderline — lengthen to 14+',
        summary:
          'Safe from current classical guessing if salted, but under the 64-bit Grover safety target. Extending to 14–16 mixed characters fixes it.',
        pillClass: 'text-light-tertiary dark:text-pastel-butter',
        icon: 'warn',
      };
    } else {
      verdict = {
        badge: 'Quantum-resilient (Grover-safe)',
        summary:
          'Even an idealized fault-tolerant quantum computer running Grover’s algorithm would need trillions of years of sequential oracle queries.',
        pillClass: 'text-light-primary dark:text-pastel-mint',
        icon: 'safe',
      };
    }

    return {
      usingSample,
      effectiveLength,
      poolSize,
      poolLabel: sampleInfo ? `${sampleInfo.classesLabel} (${poolSize} chars)` : selectedPool.label,
      classicalBits,
      groverBits,
      classicalCombinationsText: formatScientificFromLog10(log10ClassicalCombinations),
      groverQueriesText: formatScientificFromLog10(log10GroverQueries),
      classicalTime,
      groverTime,
      verdict,
    };
  }, [lengthSlider, sampleInput, selectedPool]);

  return (
    <div className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* 1. Hero Header */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-8 sm:py-10 space-y-5">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-mono-sm">
                <span className="text-red-600 dark:text-pastel-coral uppercase font-semibold tracking-wider">
                  Post-Quantum Security Estimator
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                <span className="text-light-secondary dark:text-pastel-mint">
                  100% Local · Zero Network Calls
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                Will a Quantum Computer Crack My Password?
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                Test how Grover’s quantum search algorithm cuts effective password entropy in
                half—and compare passwords against AES-256 and RSA-2048 encryption.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="/basics"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/basics');
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-light-primary dark:bg-dark-primary text-white dark:text-on-pastel font-label text-label-md font-semibold whitespace-nowrap shrink-0"
              >
                <span>Learn Quantum Basics</span>
              </a>
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/studio');
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md font-semibold hover:border-pastel-sky whitespace-nowrap shrink-0"
              >
                <span>Try Circuit Studio</span>
              </a>
            </div>
          </div>

          <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="inline-flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface">
              <Lock className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-mint shrink-0" />
              <span>Runs 100% locally inside browser memory—nothing you type is stored or sent.</span>
            </span>
            <span>Instant entropy math</span>
          </div>
        </div>
      </section>

      {/* 2. Interactive Estimator Split */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 5 cols: Profile Controls */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-1">
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint uppercase">
                  Parameters
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Configure Password Profile
                </h2>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="qpc-length"
                    className="font-body text-body-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >
                    Password Length
                  </label>
                  <span className="font-mono text-mono-sm font-bold text-light-primary dark:text-pastel-mint tabular-nums">
                    {analysis.effectiveLength} characters
                  </span>
                </div>
                <input
                  id="qpc-length"
                  type="range"
                  min={6}
                  max={24}
                  value={lengthSlider}
                  disabled={analysis.usingSample}
                  onChange={(e) => setLengthSlider(Number(e.target.value))}
                  className="w-full accent-light-primary dark:accent-pastel-mint cursor-pointer disabled:opacity-50"
                />
                <div className="flex justify-between font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span>6 (PIN)</span>
                  <span>12 (Standard)</span>
                  <span>16+ (Recommended)</span>
                  <span>24</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="font-body text-body-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Character Pool
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {POOL_PRESETS.map((preset) => {
                    const isActive = !analysis.usingSample && poolPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={analysis.usingSample}
                        onClick={() => setPoolPresetId(preset.id)}
                        className={`text-left rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer disabled:opacity-55 ${
                          isActive
                            ? 'border-light-primary dark:border-pastel-mint bg-light-primary dark:bg-pastel-mint text-white dark:text-on-pastel'
                            : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:border-pastel-sky text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        <div className="font-body text-body-sm font-bold">{preset.label}</div>
                        <div
                          className={`font-mono text-mono-sm mt-0.5 ${
                            isActive
                              ? 'opacity-85'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {preset.example}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="qpc-sample-input"
                    className="font-body text-body-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >
                    Optional: Measure a sample string locally
                  </label>
                  {analysis.usingSample && (
                    <button
                      type="button"
                      onClick={() => setSampleInput('')}
                      className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint hover:underline cursor-pointer"
                    >
                      Clear &amp; use sliders
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <input
                    id="qpc-sample-input"
                    type={showSample ? 'text' : 'password'}
                    value={sampleInput}
                    onChange={(e) => setSampleInput(e.target.value)}
                    placeholder="Type a test pattern (never stored)"
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full min-h-[42px] rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 pr-10 font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSample((v) => !v)}
                    aria-label={showSample ? 'Hide test string' : 'Show test string'}
                    className="absolute right-2.5 p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                  >
                    {showSample ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Right 7 cols: Live Comparison + Encryption Table */}
            <div className="lg:col-span-7 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-8">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-2 font-label text-label-md font-bold ${analysis.verdict.pillClass}`}
                  >
                    {analysis.verdict.icon === 'danger' && <ShieldAlert className="w-4 h-4 shrink-0" />}
                    {analysis.verdict.icon === 'warn' && <AlertTriangle className="w-4 h-4 shrink-0" />}
                    {analysis.verdict.icon === 'safe' && <ShieldCheck className="w-4 h-4 shrink-0" />}
                    <span>{analysis.verdict.badge}</span>
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Pool: {analysis.poolLabel}
                  </span>
                </div>

                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface leading-relaxed">
                  {analysis.verdict.summary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                  <div className="py-5 sm:pr-6 space-y-1.5">
                    <div className="font-mono text-mono-sm uppercase text-light-secondary dark:text-pastel-sky">
                      Classical Brute-Force
                    </div>
                    <div className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {analysis.classicalBits.toFixed(0)} bits
                    </div>
                    <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant space-y-0.5">
                      <div>
                        Search space:{' '}
                        <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {analysis.classicalCombinationsText}
                        </span>
                      </div>
                      <div>
                        At 100B/sec:{' '}
                        <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {analysis.classicalTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="py-5 sm:pl-6 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm uppercase text-light-secondary dark:text-pastel-butter">
                        Grover Quantum Search (√N)
                      </span>
                      <Sparkles className="w-3.5 h-3.5 text-pastel-butter" />
                    </div>
                    <div className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {analysis.groverBits.toFixed(0)} post-quantum bits
                    </div>
                    <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant space-y-0.5">
                      <div>
                        Oracle queries:{' '}
                        <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {analysis.groverQueriesText}
                        </span>
                      </div>
                      <div>
                        Idealized time:{' '}
                        <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {analysis.groverTime}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Note: Real-world hashes use slow key-stretching (Argon2/bcrypt), and Grover’s
                  algorithm cannot parallelize cleanly without losing its √N advantage.
                </p>
              </div>

              {/* Standards Table */}
              <div className="space-y-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-light-secondary dark:text-pastel-mint" />
                  <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Grover vs. Shor: How Common Standards Fare
                  </h2>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left font-body text-body-sm border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-secondary dark:text-pastel-mint font-mono text-mono-sm uppercase">
                        <th className="py-2 pr-3">Standard / Secret</th>
                        <th className="py-2 pr-3">Quantum Threat</th>
                        <th className="py-2">Recommended Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">Random 16-char Password</td>
                        <td className="py-2.5 pr-3">Grover (√N)</td>
                        <td className="py-2.5">~52+ post-quantum bits — safe against Grover</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">AES-128 Symmetric</td>
                        <td className="py-2.5 pr-3">Grover (√N → 64 bits)</td>
                        <td className="py-2.5">Upgrade long-term secrets to AES-256</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">AES-256 Symmetric</td>
                        <td className="py-2.5 pr-3">Grover (√N → 128 bits)</td>
                        <td className="py-2.5">Quantum-safe (no replacement needed)</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">RSA-2048 &amp; ECC P-256</td>
                        <td className="py-2.5 pr-3 font-semibold text-pastel-coral">
                          Shor’s Algorithm (Exponential)
                        </td>
                        <td className="py-2.5">Migrate to NIST ML-KEM / ML-DSA</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">NIST ML-KEM &amp; ML-DSA</td>
                        <td className="py-2.5 pr-3">Lattice Post-Quantum</td>
                        <td className="py-2.5">Current industry migration target</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Plain-English Guide + FAQ */}
      <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Why Passwords Survive While RSA Must Upgrade
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                There are two completely different quantum speedups.{' '}
                <strong className="text-light-on-surface dark:text-dark-on-surface">Shor’s algorithm</strong>{' '}
                exploits mathematical periodicity inside RSA and elliptic-curve keys to break them
                exponentially faster once large fault-tolerant quantum computers exist.
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Passwords and symmetric ciphers like AES have no hidden factoring structure.{' '}
                <strong className="text-light-on-surface dark:text-dark-on-surface">Grover’s search algorithm</strong>{' '}
                only improves an unsorted search from N steps to √N steps—so adding 4–6 extra random
                characters neutralizes it completely.
              </p>
            </div>

            <div className="pt-6 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-3">
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                3 Practical Rules to Stay Quantum-Safe
              </h3>
              <ul className="space-y-2.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-pastel-mint shrink-0 mt-0.5" />
                  <span>Use unique 15+ character random passwords or 4+ random diceware words per account.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-pastel-mint shrink-0 mt-0.5" />
                  <span>Prefer AES-256 over AES-128 for long-lived encrypted backups and archives.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-pastel-mint shrink-0 mt-0.5" />
                  <span>Enable passkeys and modern TLS stacks adopting hybrid ML-KEM post-quantum exchange.</span>
                </li>
              </ul>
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
              href="/tools/openqasm-visualizer"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tools/openqasm-visualizer');
              }}
              className="inline-flex items-center gap-1.5 font-label text-label-md font-bold text-light-primary dark:text-pastel-sky hover:underline"
            >
              <span>Try OpenQASM Visualizer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </aside>
        </div>
      </section>
    </div>
  );
};
