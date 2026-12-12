import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  HelpCircle,
  Zap,
} from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { Breadcrumbs } from './Breadcrumbs';
import { GlossaryTooltip } from './GlossaryTooltip';

interface BasicsPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  onAdvanceToLevel2: () => void;
  onStartLab1: () => void;
}

type MiniGate = 'X' | 'H';

interface QuizQuestion {
  id: number;
  prompt: string;
  options: { label: string; isCorrect: boolean; feedback: string }[];
}

const BEGINNER_QUIZ: QuizQuestion[] = [
  {
    id: 1,
    prompt: '1. How does a qubit differ from a classical bit before you look at it?',
    options: [
      {
        label: 'It stores only 0 or 1 at a fixed voltage',
        isCorrect: false,
        feedback: 'A frozen 0 or 1 is a classical bit, like a wall switch.',
      },
      {
        label: 'As a spinning blend of both 0 and 1 possibilities',
        isCorrect: true,
        feedback: 'Correct! That spinning blend is superposition.',
      },
      {
        label: 'It runs twice as fast by using higher clock speed',
        isCorrect: false,
        feedback: 'Looking always collapses a qubit cleanly to 0 or 1.',
      },
    ],
  },
  {
    id: 2,
    prompt: '2. Why does a quantum circuit beat guessing randomly?',
    options: [
      {
        label: 'Opposite waves cancel wrong answers while right waves amplify',
        isCorrect: true,
        feedback: 'Exactly right! Wave interference steers probabilities cleanly.',
      },
      {
        label: 'It uses zero gates or timing steps',
        isCorrect: false,
        feedback: 'Gates steer quantum waves carefully step by step.',
      },
      {
        label: 'It guesses randomly without interference',
        isCorrect: false,
        feedback: 'Interference is what separates quantum logic from noise.',
      },
    ],
  },
  {
    id: 3,
    prompt: '3. How do you read a quantum circuit in Circuit Studio?',
    options: [
      {
        label: 'Left to right along each qubit wire over time',
        isCorrect: true,
        feedback: 'Yes! Wires read left to right like music on a staff.',
      },
      {
        label: 'Bottom to top in reverse order',
        isCorrect: false,
        feedback: 'Gates run left to right from step 1 onward.',
      },
      {
        label: 'Boxes are physical cables you solder',
        isCorrect: false,
        feedback: 'Gate boxes represent timed pulse instructions on qubits.',
      },
    ],
  },
];

export const BasicsPageView: React.FC<BasicsPageViewProps> = ({
  breadcrumbs,
  onNavigate,
  onAdvanceToLevel2,
  onStartLab1,
}) => {
  // Analogy 1: Switch vs Spinning Coin
  const [classicalBit, setClassicalBit] = useState<0 | 1>(0);
  const [probOnePct, setProbOnePct] = useState<number>(50);
  const [coinState, setCoinState] = useState<'spinning' | 'measured'>('spinning');
  const [lastCoinOutcome, setLastCoinOutcome] = useState<0 | 1>(0);
  const [coinStats, setCoinStats] = useState({ zeros: 0, ones: 0 });

  // Analogy 2: Wave Interference (0° = constructive, 90° = offset, 180° = destructive)
  const [phaseDeg, setPhaseDeg] = useState<number>(0);

  // Analogy 3: Linked Twin Coins
  const [entangleMode, setEntangleMode] = useState<'entangled' | 'independent'>('entangled');
  const [pairResult, setPairResult] = useState<{ a: 0 | 1; b: 0 | 1 } | null>(null);
  const [pairStats, setPairStats] = useState({ matched: 0, total: 0 });

  // Visual Toy 4: Mini 1-Wire Tryout
  const [miniGates, setMiniGates] = useState<MiniGate[]>(['H']);
  const [miniSample, setMiniSample] = useState<0 | 1 | null>(null);

  // Quick Intuition Check
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  const handleMeasureCoin = () => {
    const roll: 0 | 1 = Math.random() * 100 < probOnePct ? 1 : 0;
    setCoinState('measured');
    setLastCoinOutcome(roll);
    setCoinStats((prev) => ({
      zeros: prev.zeros + (roll === 0 ? 1 : 0),
      ones: prev.ones + (roll === 1 ? 1 : 0),
    }));
  };

  const handleSample20Coins = () => {
    let z = 0;
    let o = 0;
    let last: 0 | 1 = 0;
    for (let i = 0; i < 20; i++) {
      const r: 0 | 1 = Math.random() * 100 < probOnePct ? 1 : 0;
      if (r === 0) z++;
      else o++;
      last = r;
    }
    setCoinState('measured');
    setLastCoinOutcome(last);
    setCoinStats((prev) => ({ zeros: prev.zeros + z, ones: prev.ones + o }));
  };

  const handleOpenPair = () => {
    const a: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
    const b: 0 | 1 = entangleMode === 'entangled' ? a : Math.random() < 0.5 ? 0 : 1;
    setPairResult({ a, b });
    setPairStats((prev) => ({
      matched: prev.matched + (a === b ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const miniOutcomeProbs = useMemo(() => {
    let a = 1;
    let b = 0;
    const s = Math.SQRT1_2;
    for (const g of miniGates) {
      if (g === 'X') {
        const tmp = a;
        a = b;
        b = tmp;
      } else {
        const nextA = (a + b) * s;
        const nextB = (a - b) * s;
        a = nextA;
        b = nextB;
      }
    }
    const p0 = Math.round(a * a * 100);
    return { p0, p1: Math.max(0, 100 - p0) };
  }, [miniGates]);

  const waveSvgPaths = useMemo(() => {
    const rad = (phaseDeg * Math.PI) / 180;
    const pointsA: string[] = [];
    const pointsB: string[] = [];
    const pointsSum: string[] = [];
    const width = 520;
    const steps = 64;

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 6;
      const x = (i / steps) * width;
      const yA = Math.sin(t);
      const yB = Math.sin(t + rad);
      const ySum = (yA + yB) / 2;

      pointsA.push(`${x.toFixed(1)},${(65 - yA * 32).toFixed(1)}`);
      pointsB.push(`${x.toFixed(1)},${(65 - yB * 32).toFixed(1)}`);
      pointsSum.push(`${x.toFixed(1)},${(65 - ySum * 46).toFixed(1)}`);
    }

    const strength = Math.round(((1 + Math.cos(rad)) / 2) * 100);
    return {
      a: `M ${pointsA.join(' L ')}`,
      b: `M ${pointsB.join(' L ')}`,
      sum: `M ${pointsSum.join(' L ')}`,
      strength,
    };
  }, [phaseDeg]);

  const quizCorrectCount = BEGINNER_QUIZ.filter((q) => {
    const chosen = quizAnswers[q.id];
    return chosen !== undefined && q.options[chosen]?.isCorrect;
  }).length;

  return (
    <div className="animate-page-enter">
      {/* Breadcrumb Strip */}
      <div className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-2.5">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
        </div>
      </div>

      {/* 1. Editorial Hero Strip (Zero Math, First Contact) */}
      <section
        aria-labelledby="basics-heading"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10 space-y-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-mono-sm uppercase tracking-wider">
                <span className="font-semibold text-light-secondary dark:text-pastel-mint">
                  LEVEL 0 · FIRST CONTACT
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                <span className="normal-case text-light-secondary dark:text-pastel-sky">
                  Zero Math · Zero Code
                </span>
              </div>
              <h1
                id="basics-heading"
                className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
              >
                What even is quantum computing?
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Forget equations for a moment. Play with three everyday analogies—a spinning coin, overlapping water ripples, and twin mystery boxes—to feel how quantum computers think.
              </p>
            </div>

            {/* Chapter Quick-Jump Links */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="#concept-superposition"
                className="px-3.5 py-1.5 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md hover:opacity-90 transition-opacity"
              >
                01 Superposition
              </a>
              <a
                href="#concept-interference"
                className="px-3.5 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky font-label text-label-md transition-colors"
              >
                02 Interference
              </a>
              <a
                href="#concept-entanglement"
                className="px-3.5 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-lilac font-label text-label-md transition-colors"
              >
                03 Entanglement
              </a>
              <a
                href="#concept-check"
                className="px-3.5 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-butter font-label text-label-md transition-colors"
              >
                Quick Check
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Concept 01: Switch vs. Spinning Coin (Superposition) */}
      <section
        id="concept-superposition"
        aria-labelledby="superposition-title"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-pastel-mint text-on-pastel font-mono text-mono-md flex items-center justify-center shrink-0">
                  01
                </span>
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-mint">
                  Qubits &amp; Superposition
                </span>
              </div>
              <h2
                id="superposition-title"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                Switch vs. Spinning Coin
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Your laptop stores every photo and game as{' '}
                <strong className="text-light-on-surface dark:text-dark-on-surface">bits</strong>—tiny switches that are strictly OFF (0) or ON (1). A{' '}
                <strong className="text-light-on-surface dark:text-dark-on-surface">qubit</strong> is like a coin spinning on a table: until you slap your hand down to measure it, it holds a blend of both heads and tails.
              </p>
              <div className="pt-1">
                <GlossaryTooltip term="Superposition" label="Superposition?" />
              </div>
            </div>

            {/* Open Interactive Stage */}
            <div className="lg:col-span-7 space-y-6 border-y border-light-outline-variant dark:border-dark-outline-variant py-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant dark:divide-dark-outline-variant">
                {/* Classical Switch */}
                <div className="pb-6 sm:pb-0 sm:pr-6 flex flex-col items-center text-center space-y-4">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Classical Bit
                  </span>
                  <button
                    type="button"
                    aria-pressed={classicalBit === 1}
                    onClick={() => setClassicalBit((b) => (b === 0 ? 1 : 0))}
                    className={`w-24 h-24 rounded-full border-2 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                      classicalBit === 1
                        ? 'border-pastel-sky bg-light-primary-container dark:bg-pastel-sky text-light-on-primary dark:text-on-pastel'
                        : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-pastel-sky hover:border-pastel-sky'
                    }`}
                  >
                    <span className="font-mono text-headline-md tabular-nums">{classicalBit}</span>
                    <span className="font-mono text-mono-sm opacity-80">
                      {classicalBit === 1 ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Click to flip 0 ↔ 1
                  </p>
                </div>

                {/* Spinning Qubit Coin */}
                <div className="pt-6 sm:pt-0 sm:pl-6 flex flex-col items-center text-center space-y-4">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-mint">
                    Quantum Bit (Qubit)
                  </span>
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    <div
                      className={`absolute inset-0 rounded-full border-2 border-dashed border-pastel-sky ${
                        coinState === 'spinning' ? 'animate-spin' : ''
                      }`}
                    />
                    <div
                      className={`w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-sm transition-colors ${
                        coinState === 'spinning'
                          ? 'bg-pastel-mint text-on-pastel'
                          : lastCoinOutcome === 1
                          ? 'bg-pastel-lilac text-on-pastel'
                          : 'bg-pastel-sky text-on-pastel'
                      }`}
                    >
                      <span className="font-mono text-headline-md tabular-nums">
                        {coinState === 'spinning' ? '0/1' : `|${lastCoinOutcome}⟩`}
                      </span>
                      <span className="font-mono text-mono-sm">
                        {coinState === 'spinning' ? 'SPINNING' : 'CAUGHT'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleMeasureCoin}
                      className="min-h-10 px-4 py-1.5 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                    >
                      Catch Coin
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoinState('spinning')}
                      className="min-h-10 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:border-pastel-mint transition-colors cursor-pointer"
                    >
                      Spin
                    </button>
                  </div>
                </div>
              </div>

              {/* Bias & 20-Spin Sample Controls */}
              <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label
                    htmlFor="basics-coin-slider"
                    className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    Tune |1⟩ Chance:{' '}
                    <span className="font-bold text-light-secondary dark:text-pastel-mint tabular-nums">
                      {probOnePct}%
                    </span>
                    <span className="ml-2 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      (Seen: {coinStats.zeros} zeros · {coinStats.ones} ones)
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={handleSample20Coins}
                    className="font-mono text-mono-sm text-light-primary dark:text-pastel-sky hover:underline cursor-pointer"
                  >
                    Sample 20 Spins →
                  </button>
                </div>
                <input
                  id="basics-coin-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={probOnePct}
                  onChange={(e) => {
                    setProbOnePct(Number(e.target.value));
                    setCoinState('spinning');
                  }}
                  className="w-full accent-light-secondary dark:accent-pastel-mint cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Concept 02: Canceling Ripples (Wave Interference) */}
      <section
        id="concept-interference"
        aria-labelledby="interference-title"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/30 dark:bg-dark-surface-container-low/30"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-pastel-sky text-on-pastel font-mono text-mono-md flex items-center justify-center shrink-0">
                  02
                </span>
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-sky">
                  Wave Interference
                </span>
              </div>
              <h2
                id="interference-title"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                Canceling Ripples
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Why is a quantum computer fast? It doesn’t just guess randomly. It choreographs probability waves so{' '}
                <strong className="text-light-on-surface dark:text-dark-on-surface">
                  opposite waves cancel wrong answers
                </strong>{' '}
                while{' '}
                <strong className="text-light-on-surface dark:text-dark-on-surface">
                  aligned waves amplify the right answer
                </strong>
                .
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPhaseDeg(0)}
                  className={`px-3 py-1.5 rounded-lg font-mono text-mono-sm cursor-pointer transition-colors ${
                    phaseDeg === 0
                      ? 'bg-pastel-sky text-on-pastel'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-sky'
                  }`}
                >
                  Aligned (0°)
                </button>
                <button
                  type="button"
                  onClick={() => setPhaseDeg(90)}
                  className={`px-3 py-1.5 rounded-lg font-mono text-mono-sm cursor-pointer transition-colors ${
                    phaseDeg === 90
                      ? 'bg-pastel-sky text-on-pastel'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-sky'
                  }`}
                >
                  Offset (90°)
                </button>
                <button
                  type="button"
                  onClick={() => setPhaseDeg(180)}
                  className={`px-3 py-1.5 rounded-lg font-mono text-mono-sm cursor-pointer transition-colors ${
                    phaseDeg === 180
                      ? 'bg-pastel-coral text-on-pastel'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-coral'
                  }`}
                >
                  Opposite (180°)
                </button>
              </div>
            </div>

            {/* Open Oscilloscope Stage */}
            <div className="lg:col-span-7 space-y-4 border-y border-light-outline-variant dark:border-dark-outline-variant py-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Combined Wave Amplitude
                </span>
                <span
                  className={`font-mono text-mono-sm font-semibold tabular-nums ${
                    waveSvgPaths.strength < 20
                      ? 'text-red-600 dark:text-pastel-coral'
                      : 'text-light-secondary dark:text-pastel-sky'
                  }`}
                >
                  {waveSvgPaths.strength >= 85
                    ? `Aligned · ${waveSvgPaths.strength}%`
                    : waveSvgPaths.strength <= 15
                    ? `Cancelled · ${waveSvgPaths.strength}%`
                    : `Partial · ${waveSvgPaths.strength}%`}
                </span>
              </div>

              <svg
                viewBox="0 0 520 130"
                className="w-full h-32 overflow-visible"
                role="img"
                aria-label="Interactive wave interference oscilloscope"
              >
                <line
                  x1="0"
                  y1="65"
                  x2="520"
                  y2="65"
                  stroke="currentColor"
                  strokeOpacity="0.2"
                  strokeDasharray="4 4"
                />
                <path d={waveSvgPaths.a} fill="none" stroke="#CDEBFF" strokeWidth="2" strokeOpacity="0.7" />
                <path d={waveSvgPaths.b} fill="none" stroke="#DCCBFF" strokeWidth="2" strokeOpacity="0.7" />
                <path
                  d={waveSvgPaths.sum}
                  fill="none"
                  stroke={waveSvgPaths.strength < 20 ? '#FFB3BA' : '#A8DADC'}
                  strokeWidth="3.5"
                />
              </svg>

              <div className="flex items-center gap-4">
                <label
                  htmlFor="phase-slider"
                  className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                >
                  Phase Shift
                </label>
                <input
                  id="phase-slider"
                  type="range"
                  min={0}
                  max={180}
                  value={phaseDeg}
                  onChange={(e) => setPhaseDeg(Number(e.target.value))}
                  className="w-full accent-light-secondary dark:accent-pastel-sky cursor-pointer"
                />
                <span className="font-mono text-mono-sm w-12 text-right text-light-on-surface dark:text-pastel-sky tabular-nums">
                  {phaseDeg}°
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Concept 03: Twin Mystery Boxes (Entanglement) */}
      <section
        id="concept-entanglement"
        aria-labelledby="entanglement-title"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-pastel-lilac text-on-pastel font-mono text-mono-md flex items-center justify-center shrink-0">
                  03
                </span>
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-lilac">
                  Quantum Entanglement
                </span>
              </div>
              <h2
                id="entanglement-title"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                Twin Mystery Boxes
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Two qubits can become{' '}
                <strong className="text-light-on-surface dark:text-dark-on-surface">
                  entangled
                </strong>
                —linked like a pair of magic dice. Even if one box stays in Delhi and the other travels to Mars, opening the left box instantly settles the right box to match.
              </p>

              {/* Mode toggle */}
              <div className="inline-flex items-center p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => {
                    setEntangleMode('entangled');
                    setPairResult(null);
                    setPairStats({ matched: 0, total: 0 });
                  }}
                  className={`px-3 py-1 rounded-md font-label text-label-md transition-colors cursor-pointer ${
                    entangleMode === 'entangled'
                      ? 'bg-pastel-lilac text-on-pastel'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  Linked Pair
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEntangleMode('independent');
                    setPairResult(null);
                    setPairStats({ matched: 0, total: 0 });
                  }}
                  className={`px-3 py-1 rounded-md font-label text-label-md transition-colors cursor-pointer ${
                    entangleMode === 'independent'
                      ? 'bg-pastel-lilac text-on-pastel'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  Separate Coins
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleOpenPair}
                  className="min-h-10 px-5 py-2 rounded-lg bg-pastel-lilac text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                >
                  Open Left Box
                </button>
                <button
                  type="button"
                  onClick={() => setPairResult(null)}
                  className="min-h-10 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:border-pastel-lilac transition-colors cursor-pointer"
                >
                  Reset Pair
                </button>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {pairStats.total > 0 ? `Matched ${pairStats.matched}/${pairStats.total}` : 'Click to test'}
                </span>
              </div>
            </div>

            {/* Open Twin Boxes Stage */}
            <div className="lg:col-span-7 border-y border-light-outline-variant dark:border-dark-outline-variant py-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex flex-col items-center space-y-2">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Box A · Lab
                  </span>
                  <div className="w-28 h-28 rounded-xl border-2 border-pastel-lilac bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center font-mono text-headline-lg text-light-on-surface dark:text-pastel-lilac tabular-nums">
                    {pairResult ? pairResult.a : '?'}
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center gap-1 px-2">
                  <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-lilac">
                    {entangleMode === 'entangled' ? 'Entangled Pair' : 'Independent Coins'}
                  </span>
                  <div
                    className={`w-full border-t-2 ${
                      entangleMode === 'entangled'
                        ? 'border-dashed border-pastel-lilac'
                        : 'border-dotted border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  />
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {entangleMode === 'entangled' ? 'Instant Correlation' : 'Random Chance (~50%)'}
                  </span>
                </div>

                <div className="flex flex-col items-center space-y-2">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Box B · Partner
                  </span>
                  <div className="w-28 h-28 rounded-xl border-2 border-pastel-lilac bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center font-mono text-headline-lg text-light-on-surface dark:text-pastel-lilac tabular-nums">
                    {pairResult ? pairResult.b : '?'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Mini 1-Wire Circuit Tryout */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-pastel-peach text-on-pastel font-mono text-mono-md flex items-center justify-center shrink-0">
                04
              </span>
              <div>
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-peach">
                  First Wire Tryout
                </span>
                <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Your First Single-Wire Circuit
                </h2>
              </div>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-pastel-mint tabular-nums">
              0 = {miniOutcomeProbs.p0}% · 1 = {miniOutcomeProbs.p1}%
              {miniSample !== null ? ` · Measured |${miniSample}⟩` : ''}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={miniGates.length >= 3}
                onClick={() => {
                  setMiniGates((p) => [...p, 'H']);
                  setMiniSample(null);
                }}
                className="px-4 py-2 rounded-lg bg-pastel-mint text-on-pastel disabled:opacity-45 font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                + Spin (H)
              </button>
              <button
                type="button"
                disabled={miniGates.length >= 3}
                onClick={() => {
                  setMiniGates((p) => [...p, 'X']);
                  setMiniSample(null);
                }}
                className="px-4 py-2 rounded-lg bg-pastel-coral text-on-pastel disabled:opacity-45 font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                + Flip (X)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMiniGates([]);
                  setMiniSample(null);
                }}
                className="px-3.5 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-coral cursor-pointer transition-colors"
              >
                Clear
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setMiniSample(Math.random() * 100 < miniOutcomeProbs.p1 ? 1 : 0)
              }
              className="min-h-10 inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-light-primary-container dark:bg-pastel-butter text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Measure Wire</span>
            </button>
          </div>

          <div className="border-y border-light-outline-variant dark:border-dark-outline-variant py-5 flex items-center gap-3 overflow-x-auto">
            <span className="font-mono text-mono-sm font-bold text-light-on-surface dark:text-dark-on-surface shrink-0">
              |0⟩
            </span>
            <div className="relative flex-1 min-w-[220px] flex items-center gap-4">
              <div className="absolute inset-x-0 top-1/2 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
              {[0, 1, 2].map((idx) => {
                const g = miniGates[idx];
                return (
                  <div
                    key={idx}
                    className={`relative z-10 w-14 h-12 rounded-xl border flex items-center justify-center font-mono text-mono-md font-bold shrink-0 ${
                      g === 'H'
                        ? 'bg-pastel-mint border-pastel-mint text-on-pastel'
                        : g === 'X'
                        ? 'bg-pastel-coral border-pastel-coral text-on-pastel'
                        : 'bg-light-surface dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/60'
                    }`}
                  >
                    {g || `t${idx + 1}`}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Quick Check & Next Step Strip */}
      <section
        id="concept-check"
        aria-labelledby="check-title"
        className="bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-mono text-mono-sm">
                  <span className="font-semibold uppercase tracking-wider text-light-tertiary dark:text-pastel-butter">
                    QUICK CHECK
                  </span>
                  <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    3 Questions
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint tabular-nums">
                  {quizCorrectCount}/{BEGINNER_QUIZ.length} Correct
                </span>
              </div>

              <div className="space-y-6">
                {BEGINNER_QUIZ.map((q) => {
                  const selectedIdx = quizAnswers[q.id];
                  const chosen = selectedIdx !== undefined ? q.options[selectedIdx] : null;
                  return (
                    <div key={q.id} className="space-y-3">
                      <h2
                        id={q.id === 1 ? 'check-title' : undefined}
                        className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        {q.prompt}
                      </h2>
                      <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                        {q.options.map((opt, idx) => {
                          const isSelected = selectedIdx === idx;
                          const letter = ['A', 'B', 'C'][idx];
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))
                              }
                              className={`w-full text-left py-3 px-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                isSelected
                                  ? opt.isCorrect
                                    ? 'bg-pastel-mint/20 dark:bg-pastel-mint/15 text-light-on-surface dark:text-pastel-mint font-semibold'
                                    : 'bg-pastel-coral/20 dark:bg-pastel-coral/15 text-light-on-surface dark:text-pastel-coral'
                                  : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                              }`}
                            >
                              <span className="font-body text-body-md">{opt.label}</span>
                              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {letter}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {chosen && (
                        <div className="flex items-start gap-2 font-body text-body-sm text-light-primary dark:text-pastel-mint">
                          {chosen.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-light-primary dark:text-pastel-mint" />
                          ) : (
                            <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-light-error dark:text-pastel-coral" />
                          )}
                          <span>{chosen.feedback}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-light-outline-variant lg:dark:border-dark-outline-variant lg:pl-8 space-y-4">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-peach">
                Ready for Level 1?
              </span>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Take your intuition into the live simulator
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                Continue to the Video Masterclass to watch Level 1–8 lessons, jump into Circuit Studio to drag your first Hadamard gate, or verify Lab 1.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="/learn"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/learn');
                  }}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-lg hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Enter Level 1</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="/studio"
                  onClick={(e) => {
                    e.preventDefault();
                    onAdvanceToLevel2();
                  }}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:border-pastel-sky transition-colors cursor-pointer"
                >
                  <Cpu className="w-4 h-4" />
                  <span>Open Circuit Studio</span>
                </a>
                <a
                  href="/labs"
                  onClick={(e) => {
                    e.preventDefault();
                    onStartLab1();
                  }}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-pastel-butter/80 text-light-on-surface dark:text-pastel-butter font-label text-label-md hover:bg-pastel-butter/15 transition-colors cursor-pointer"
                >
                  <span>Start Lab 1</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
