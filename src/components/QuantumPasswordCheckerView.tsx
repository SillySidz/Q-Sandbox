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
import { PageShell } from './PageShell';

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

    // 10^11 classical guesses/sec (cluster) vs 10^9 idealized quantum oracle steps/sec
    const classicalTime = formatDurationFromLog10Seconds(log10ClassicalCombinations - 11);
    const groverTime = formatDurationFromLog10Seconds(log10GroverQueries - 9);

    let verdict: {
      badge: string;
      summary: string;
      toneClass: string;
      icon: 'danger' | 'warn' | 'safe';
    };

    if (groverBits < 45) {
      verdict = {
        badge: 'At risk today',
        summary:
          'Too short or narrow—classical GPU clusters can brute-force this quickly even before quantum computers scale up.',
        toneClass:
          'border-[#E63946]/35 dark:border-[#F26D78]/45 bg-[#FFF0EE] dark:bg-[#3A171C] text-[#9E2A2B] dark:text-[#FFBCC2]',
        icon: 'danger',
      };
    } else if (groverBits < 64) {
      verdict = {
        badge: 'Borderline — lengthen to 14+',
        summary:
          'Safe from current classical guessing if salted, but under the 64-bit Grover safety target. Extending to 14–16 mixed characters fixes it.',
        toneClass:
          'border-[#C7A66A] dark:border-[#DFBF84]/60 bg-[#FFF9EC] dark:bg-[#2F2411] text-[#7A5C22] dark:text-[#FFE7A8]',
        icon: 'warn',
      };
    } else {
      verdict = {
        badge: 'Quantum-resilient (Grover-safe)',
        summary:
          'Even an idealized fault-tolerant quantum computer running Grover’s algorithm would need trillions of years of sequential oracle queries.',
        toneClass:
          'border-[#457B9D]/45 dark:border-[#7FD1D8]/50 bg-[#EBF6F8] dark:bg-[#142B3E] text-[#123A57] dark:text-[#7FD1D8]',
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
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="Post-Quantum Security Estimator"
      heading="Will a Quantum Computer Crack My Password?"
      subtitle="Test how Grover’s quantum search algorithm cuts effective password entropy in half—and compare passwords against AES-256 and RSA-2048 encryption."
      primaryAction={{
        label: 'Learn Quantum Basics Free',
        href: '/basics',
        onClick: () => onNavigate('/basics'),
      }}
      secondaryAction={{
        label: 'Try Circuit Studio',
        href: '/studio',
        onClick: () => onNavigate('/studio'),
      }}
    >
      <div className="space-y-10">
        {/* Privacy Bar */}
        <div className="rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/85 dark:bg-[#0F2030]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#123A57] dark:text-[#EBF5F7] font-medium">
            <Lock className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
            <span>
              Runs 100% locally inside your browser memory—nothing you type is ever stored or transmitted.
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
            Zero server calls · Instant entropy math
          </span>
        </div>

        {/* Main Interactive Calculator */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls Card */}
          <div className="lg:col-span-5 qsb-glass rounded-2xl p-6 space-y-6">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Configure Password Profile
              </h2>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Use the sliders below or test a sample password locally.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="qpc-length"
                  className="text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7]"
                >
                  Password Length
                </label>
                <span className="font-mono text-sm font-bold px-2.5 py-0.5 rounded-lg bg-[#A8DADC]/40 dark:bg-[#142B3E] text-[#123A57] dark:text-[#7FD1D8]">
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
                className="w-full accent-[#123A57] dark:accent-[#7FD1D8] cursor-pointer disabled:opacity-50"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <span>6 (PIN)</span>
                <span>12 (Standard)</span>
                <span>16+ (Recommended)</span>
                <span>24</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7]">Character Pool</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {POOL_PRESETS.map((preset) => {
                  const isActive = !analysis.usingSample && poolPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={analysis.usingSample}
                      onClick={() => setPoolPresetId(preset.id)}
                      className={`text-left rounded-xl border px-3 py-2.5 transition-all cursor-pointer disabled:opacity-55 ${
                        isActive
                          ? 'border-[#123A57] dark:border-[#7FD1D8] bg-[#123A57] dark:bg-[#2F6F95] text-white shadow-xs'
                          : 'border-[#CFE3E2] dark:border-[#233D54] bg-white/90 dark:bg-[#0B1826] hover:border-[#C7A66A] text-[#123A57] dark:text-[#EBF5F7]'
                      }`}
                    >
                      <div className="text-xs font-bold">{preset.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          isActive ? 'text-[#A8DADC] dark:text-[#DFECFA]' : 'text-[#457B9D] dark:text-[#9CC3D5]'
                        }`}
                      >
                        {preset.example}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#CFE3E2]/80 dark:border-[#233D54] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="qpc-sample-input"
                  className="text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7]"
                >
                  Optional: Measure a sample string locally
                </label>
                {analysis.usingSample && (
                  <button
                    type="button"
                    onClick={() => setSampleInput('')}
                    className="text-[11px] font-semibold text-[#457B9D] dark:text-[#7FD1D8] hover:text-[#123A57] dark:hover:text-[#EBF5F7] underline cursor-pointer"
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
                  className="w-full min-h-[42px] rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] px-3.5 pr-10 text-sm font-mono text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/55 focus:outline-none focus:ring-2 focus:ring-[#457B9D] dark:focus:ring-[#7FD1D8]"
                />
                <button
                  type="button"
                  onClick={() => setShowSample((v) => !v)}
                  aria-label={showSample ? 'Hide test string' : 'Show test string'}
                  className="absolute right-2.5 p-1 text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
                >
                  {showSample ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Live Results Panel */}
          <div className="lg:col-span-7 space-y-4">
            <div className="qsb-glass rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${analysis.verdict.toneClass}`}
                >
                  {analysis.verdict.icon === 'danger' && (
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                  )}
                  {analysis.verdict.icon === 'warn' && (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  {analysis.verdict.icon === 'safe' && (
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                  )}
                  <span>{analysis.verdict.badge}</span>
                </div>
                <span className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                  Pool: {analysis.poolLabel}
                </span>
              </div>

              <p className="text-sm text-[#123A57] dark:text-[#EBF5F7] leading-relaxed">
                {analysis.verdict.summary}
              </p>

              {/* Classical vs Quantum Comparison Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/90 dark:bg-[#0B1826]/90 p-4 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5]">
                    Classical Brute-Force
                  </div>
                  <div className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    {analysis.classicalBits.toFixed(0)} bits
                  </div>
                  <div className="text-xs text-[#457B9D] dark:text-[#9CC3D5] space-y-1">
                    <div>
                      Search space:{' '}
                      <span className="font-mono font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                        {analysis.classicalCombinationsText}
                      </span>
                    </div>
                    <div>
                      At 100B guesses/sec:{' '}
                      <span className="font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                        {analysis.classicalTime}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#C7A66A]/60 dark:border-[#DFBF84]/50 bg-[#F6FBF8] dark:bg-[#13283B] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5]">
                      Grover Quantum Search (√N)
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                  </div>
                  <div className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    {analysis.groverBits.toFixed(0)} post-quantum bits
                  </div>
                  <div className="text-xs text-[#457B9D] dark:text-[#9CC3D5] space-y-1">
                    <div>
                      Oracle queries:{' '}
                      <span className="font-mono font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                        {analysis.groverQueriesText}
                      </span>
                    </div>
                    <div>
                      Idealized quantum time:{' '}
                      <span className="font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                        {analysis.groverTime}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Note: Real-world password hashes use slow key-stretching (Argon2/bcrypt), and Grover’s
                algorithm cannot parallelize cleanly without losing its √N advantage—making strong
                passphrases even safer in practice.
              </p>
            </div>

            {/* Encryption Standards Table */}
            <div className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/85 dark:bg-[#0F2030]/90 p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
                <h2 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  Grover vs. Shor: How Common Standards Fare
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5] font-mono uppercase">
                      <th className="py-2 pr-3">Standard / Secret</th>
                      <th className="py-2 pr-3">Quantum Threat</th>
                      <th className="py-2">Recommended Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#CFE3E2]/60 dark:divide-[#233D54] text-[#123A57] dark:text-[#EBF5F7]">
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
                      <td className="py-2.5 pr-3 font-semibold text-[#9E2A2B] dark:text-[#F26D78]">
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
        </section>

        {/* Plain-English Guide + FAQ */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/85 dark:bg-[#0F2030]/90 p-6 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Why Passwords Survive While RSA Must Upgrade
              </h2>
              <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                People often hear that quantum computers “break all encryption overnight.” In reality,
                there are two completely different quantum speedups. <strong className="text-[#123A57] dark:text-[#EBF5F7]">Shor’s algorithm</strong>{' '}
                exploits mathematical periodicity inside RSA and elliptic-curve keys to break them
                exponentially faster once large fault-tolerant quantum computers exist.
              </p>
              <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Passwords and symmetric ciphers like AES have no hidden factoring structure. The best
                quantum attack known is <strong className="text-[#123A57] dark:text-[#EBF5F7]">Grover’s search algorithm</strong>, which improves an
                unsorted search from N steps to √N steps. Doubling a key or adding 4–6 extra random
                characters completely neutralizes that square-root speedup.
              </p>
            </div>

            <div className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/85 dark:bg-[#0F2030]/90 p-6 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                3 Practical Rules to Stay Quantum-Safe
              </h2>
              <ul className="space-y-2.5 text-sm text-[#457B9D] dark:text-[#9CC3D5]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 mt-0.5" />
                  <span>
                    Use unique 15+ character random passwords or 4+ random diceware words per account.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 mt-0.5" />
                  <span>
                    Prefer AES-256 over AES-128 for long-lived encrypted backups and archives.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 mt-0.5" />
                  <span>
                    Enable passkeys / modern TLS stacks adopting hybrid ML-KEM post-quantum key exchange.
                  </span>
                </li>
              </ul>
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
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href="/tools/openqasm-visualizer"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tools/openqasm-visualizer');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123A57] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8]"
              >
                <span>Try OpenQASM Visualizer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </aside>
        </section>
      </div>
    </PageShell>
  );
};
