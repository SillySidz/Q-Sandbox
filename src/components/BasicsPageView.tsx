import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  HelpCircle,
  Link2,
  RotateCcw,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Waves,
  Zap,
} from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { PageShell } from './PageShell';
import { LessonThumbnailSvg } from './QuantumIllustrations';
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
    prompt: '1. Before you look at a spinning qubit, how does it behave?',
    options: [
      {
        label: 'Frozen strictly at 0 forever',
        isCorrect: false,
        feedback: 'A frozen 0 or 1 is a classical bit, like a wall switch.',
      },
      {
        label: 'As a spinning blend of both 0 and 1 possibilities',
        isCorrect: true,
        feedback: 'Correct! That spinning blend is superposition.',
      },
      {
        label: 'Prints a decimal like 0.50 on screen',
        isCorrect: false,
        feedback: 'Looking always gives a clean 0 or 1 answer.',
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

  // Analogy 2: Wave Interference
  const [waveMode, setWaveMode] = useState<'constructive' | 'destructive'>('constructive');

  // Analogy 3: Linked Twin Coins
  const [entangleMode, setEntangleMode] = useState<'entangled' | 'independent'>('entangled');
  const [pairResult, setPairResult] = useState<{ a: 0 | 1; b: 0 | 1 } | null>(null);
  const [pairStats, setPairStats] = useState({ matched: 0, total: 0 });

  // Mini 1-Wire Tryout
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
    const pointsA: string[] = [];
    const pointsB: string[] = [];
    const pointsSum: string[] = [];
    const width = 340;
    const steps = 56;

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 4;
      const x = (i / steps) * width;
      const yA = Math.sin(t);
      const yB = waveMode === 'constructive' ? Math.sin(t) : -Math.sin(t);
      const ySum = yA + yB;

      pointsA.push(`${x.toFixed(1)},${(30 - yA * 15).toFixed(1)}`);
      pointsB.push(`${x.toFixed(1)},${(30 - yB * 15).toFixed(1)}`);
      pointsSum.push(`${x.toFixed(1)},${(36 - ySum * 14).toFixed(1)}`);
    }

    return {
      a: `M ${pointsA.join(' L ')}`,
      b: `M ${pointsB.join(' L ')}`,
      sum: `M ${pointsSum.join(' L ')}`,
    };
  }, [waveMode]);

  const quizCorrectCount = BEGINNER_QUIZ.filter((q) => {
    const chosen = quizAnswers[q.id];
    return chosen !== undefined && q.options[chosen]?.isCorrect;
  }).length;

  return (
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="Level 0 · First Contact (Absolute Beginner)"
      heading="What even is quantum computing?"
      subtitle="No prior physics, math, or coding needed. Explore spinning coins, canceling waves, and twin boxes before touching your first circuit."
      primaryAction={{
        label: 'Enter Level 1',
        href: '/learn',
        onClick: () => onNavigate('/learn'),
      }}
      secondaryAction={{
        label: 'Open Circuit Studio',
        href: '/studio',
        onClick: onAdvanceToLevel2,
      }}
    >
      <div className="space-y-10">
        {/* Level 0 Visual Primer Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="qsb-glass rounded-[22px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">01 · Everyday Analogy</span>
              <Compass className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
            </div>
            <LessonThumbnailSvg sketchKey="first_contact" className="w-full h-24 rounded-xl" />
            <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
              Switches vs. Spinning Coins
            </h2>
            <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
              Regular bits stay stuck at 0 or 1; a qubit spins smoothly between both until measured.{' '}
              <GlossaryTooltip term="Superposition" label="Superposition?" />
            </p>
          </div>

          <div className="qsb-glass rounded-[22px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">02 · Why It Matters</span>
              <Waves className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
            </div>
            <LessonThumbnailSvg sketchKey="interference" className="w-full h-24 rounded-xl" />
            <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
              Waves Cancel Wrong Answers
            </h2>
            <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
              Quantum ripples cancel wrong paths while boosting the solution you want.{' '}
              <GlossaryTooltip term="Phase" label="Phase?" />
            </p>
          </div>

          <div className="qsb-glass rounded-[22px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">03 · Zero Math Needed</span>
              <Link2 className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
            </div>
            <LessonThumbnailSvg sketchKey="circuits" className="w-full h-24 rounded-xl" />
            <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
              Twin Linked Coins
            </h2>
            <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
              Two linked qubits stay unpredictable alone yet always agree when opened together.{' '}
              <GlossaryTooltip term="Entanglement" label="Entanglement?" />
            </p>
          </div>
        </div>

        {/* Interactive Lab 1: Switch vs Spinning Coin */}
        <article className="qsb-glass rounded-[24px] p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">Visual Toy 1</span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
              Classical Switch vs. Spinning Qubit Coin
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Classical Light Switch */}
            <div className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8] dark:bg-[#0B1826] p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#123A57] dark:text-[#EBF5F7]">Normal Computer Bit</span>
                <span className="font-mono text-[#457B9D] dark:text-[#9CC3D5]">Strictly 0 or 1</span>
              </div>

              <div className="py-5 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] flex flex-col items-center gap-3">
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center font-mono text-2xl font-bold border transition-colors ${
                    classicalBit === 1
                      ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white border-[#123A57] dark:border-[#7FD1D8]'
                      : 'bg-[#F6FBF8] dark:bg-[#142B3E] text-[#123A57] dark:text-[#EBF5F7] border-[#CFE3E2] dark:border-[#233D54]'
                  }`}
                >
                  {classicalBit}
                </div>
                <button
                  type="button"
                  onClick={() => setClassicalBit((b) => (b === 0 ? 1 : 0))}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {classicalBit === 1 ? (
                    <ToggleRight className="w-4 h-4" />
                  ) : (
                    <ToggleLeft className="w-4 h-4" />
                  )}
                  <span>Flip Bit ({classicalBit === 0 ? '0 → 1' : '1 → 0'})</span>
                </button>
              </div>
            </div>

            {/* Spinning Coin Qubit */}
            <div className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8] dark:bg-[#0B1826] p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#123A57] dark:text-[#EBF5F7]">Quantum Bit (Spinning Coin)</span>
                <span className="font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                  {coinState === 'spinning' ? 'Superposition' : `Measured |${lastCoinOutcome}⟩`}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center font-mono transition-colors ${
                        coinState === 'spinning'
                          ? 'border-[#C7A66A] dark:border-[#DFBF84] bg-[#A8DADC]/35 dark:bg-[#193A52] text-[#123A57] dark:text-[#EBF5F7]'
                          : lastCoinOutcome === 1
                          ? 'border-[#123A57] dark:border-[#7FD1D8] bg-[#123A57] dark:bg-[#2F6F95] text-white'
                          : 'border-[#457B9D] dark:border-[#7FD1D8] bg-[#F6FBF8] dark:bg-[#142B3E] text-[#123A57] dark:text-[#EBF5F7]'
                      }`}
                    >
                      <span className="text-base font-bold tabular-nums">
                        {coinState === 'spinning' ? '0/1' : `|${lastCoinOutcome}⟩`}
                      </span>
                    </div>

                    <div className="text-xs font-mono tabular-nums space-y-0.5 text-[#457B9D] dark:text-[#9CC3D5]">
                      <div className="text-[#123A57] dark:text-[#EBF5F7] font-semibold">
                        0: {100 - probOnePct}% · 1: {probOnePct}%
                      </div>
                      <div>
                        Seen: {coinStats.zeros} zeros, {coinStats.ones} ones
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCoinState('spinning')}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] dark:hover:border-[#DFBF84] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Spin</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleMeasureCoin}
                      className="qsb-btn-press inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
                      <span>Catch</span>
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#CFE3E2]/70 dark:border-[#233D54] space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="basics-coin-slider" className="text-[#123A57] dark:text-[#EBF5F7] font-medium">
                      Tune 1 Chance: <span className="font-mono tabular-nums">{probOnePct}%</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleSample20Coins}
                      className="text-xs font-semibold text-[#123A57] dark:text-[#7FD1D8] hover:text-[#457B9D] cursor-pointer"
                    >
                      Sample 20 Spins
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
                    className="w-full accent-[#123A57] dark:accent-[#7FD1D8] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Wave Interference & Twin Coins */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <article className="qsb-glass rounded-[24px] p-6 space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">Visual Toy 2</span>
              <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Simple Wave Cancellation
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54]">
              <button
                type="button"
                onClick={() => setWaveMode('constructive')}
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  waveMode === 'constructive'
                    ? 'bg-white dark:bg-[#152D42] text-[#123A57] dark:text-[#EBF5F7] shadow-2xs border border-[#CFE3E2] dark:border-[#2A4964]'
                    : 'text-[#457B9D] dark:text-[#9CC3D5]'
                }`}
              >
                Aligned (Amplify)
              </button>
              <button
                type="button"
                onClick={() => setWaveMode('destructive')}
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  waveMode === 'destructive'
                    ? 'bg-white dark:bg-[#152D42] text-[#123A57] dark:text-[#EBF5F7] shadow-2xs border border-[#CFE3E2] dark:border-[#2A4964]'
                    : 'text-[#457B9D] dark:text-[#9CC3D5]'
                }`}
              >
                Opposite (Cancel)
              </button>
            </div>

            <div className="rounded-2xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] p-4 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <span className="inline-flex items-center gap-1">
                  <Waves className="w-3.5 h-3.5" />
                  <span>Combined Ripple</span>
                </span>
                <span className="text-[#123A57] dark:text-[#EBF5F7] font-semibold">
                  {waveMode === 'constructive' ? '2× Peak (100%)' : 'Flat Zero (0%)'}
                </span>
              </div>
              <svg viewBox="0 0 340 60" className="w-full h-14 overflow-visible">
                <line x1="0" y1="30" x2="340" y2="30" className="stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeDasharray="3 3" />
                <path d={waveSvgPaths.a} fill="none" className="stroke-[#457B9D] dark:stroke-[#9CC3D5]" strokeWidth="2" />
                <path
                  d={waveSvgPaths.b}
                  fill="none"
                  className={
                    waveMode === 'constructive'
                      ? 'stroke-[#123A57] dark:stroke-[#7FD1D8]'
                      : 'stroke-[#E63946] dark:stroke-[#F26D78]'
                  }
                  strokeWidth="2"
                  strokeDasharray={waveMode === 'constructive' ? undefined : '4 3'}
                />
              </svg>
              <svg viewBox="0 0 340 72" className="w-full h-16 overflow-visible pt-1 border-t border-[#CFE3E2] dark:border-[#233D54]">
                <line x1="0" y1="36" x2="340" y2="36" className="stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeDasharray="3 3" />
                <path
                  d={waveSvgPaths.sum}
                  fill="none"
                  className={
                    waveMode === 'constructive'
                      ? 'stroke-[#123A57] dark:stroke-[#7FD1D8]'
                      : 'stroke-[#E63946] dark:stroke-[#F26D78]'
                  }
                  strokeWidth="3"
                />
              </svg>
            </div>
          </article>

          <article className="qsb-glass rounded-[24px] p-6 space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">Visual Toy 3</span>
              <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Pair of Linked Coins
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54]">
              <button
                type="button"
                onClick={() => {
                  setEntangleMode('entangled');
                  setPairResult(null);
                  setPairStats({ matched: 0, total: 0 });
                }}
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  entangleMode === 'entangled'
                    ? 'bg-white dark:bg-[#152D42] text-[#123A57] dark:text-[#EBF5F7] shadow-2xs border border-[#CFE3E2] dark:border-[#2A4964]'
                    : 'text-[#457B9D] dark:text-[#9CC3D5]'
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
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  entangleMode === 'independent'
                    ? 'bg-white dark:bg-[#152D42] text-[#123A57] dark:text-[#EBF5F7] shadow-2xs border border-[#CFE3E2] dark:border-[#2A4964]'
                    : 'text-[#457B9D] dark:text-[#9CC3D5]'
                }`}
              >
                Separate Coins
              </button>
            </div>

            <div className="rounded-2xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] p-4 space-y-4">
              <div className="grid grid-cols-3 items-center gap-2 text-center">
                <div className="p-3 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54]">
                  <div className="text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">Coin A</div>
                  <div className="text-2xl font-mono font-bold text-[#123A57] dark:text-[#EBF5F7] tabular-nums">
                    {pairResult ? pairResult.a : '?'}
                  </div>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Link2
                    className={`w-5 h-5 ${
                      entangleMode === 'entangled' ? 'text-[#C7A66A] dark:text-[#DFBF84]' : 'text-[#CFE3E2] dark:text-[#2A4964]'
                    }`}
                  />
                  <span className="text-[10px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                    {entangleMode === 'entangled' ? 'Linked' : 'Independent'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54]">
                  <div className="text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">Coin B</div>
                  <div className="text-2xl font-mono font-bold text-[#123A57] dark:text-[#EBF5F7] tabular-nums">
                    {pairResult ? pairResult.b : '?'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleOpenPair}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
                  <span>Open Pair</span>
                </button>
                <span className="text-xs font-mono tabular-nums text-[#457B9D] dark:text-[#9CC3D5]">
                  {pairStats.total > 0
                    ? `Matched ${pairStats.matched}/${pairStats.total}`
                    : 'Click to sample'}
                </span>
              </div>
            </div>
          </article>
        </div>

        {/* Visual Toy 4: Mini 1-Wire Tryout */}
        <article className="qsb-glass rounded-[24px] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">Visual Toy 4</span>
              <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Your First Single-Wire Circuit
              </h2>
            </div>
            <span className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5] tabular-nums">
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
                className="px-3.5 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] disabled:opacity-45 text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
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
                className="px-3.5 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] disabled:opacity-45 text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
              >
                + Flip (X)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMiniGates([]);
                  setMiniSample(null);
                }}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#E63946] dark:hover:text-[#F26D78] cursor-pointer"
              >
                Clear
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setMiniSample(Math.random() * 100 < miniOutcomeProbs.p1 ? 1 : 0)
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
              <span>Measure Wire</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] p-4 flex items-center gap-3 overflow-x-auto">
            <span className="font-mono text-xs px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-[#123A57] dark:text-[#EBF5F7] shrink-0">
              |0⟩
            </span>
            <div className="relative flex-1 min-w-[210px] flex items-center gap-3">
              <div className="absolute inset-x-0 top-1/2 h-px bg-[#CFE3E2] dark:bg-[#233D54]" />
              {[0, 1, 2].map((idx) => {
                const g = miniGates[idx];
                return (
                  <div
                    key={idx}
                    className={`relative z-10 w-14 h-12 rounded-xl border flex items-center justify-center font-mono text-sm font-bold shrink-0 ${
                      g === 'H'
                        ? 'bg-[#A8DADC]/50 dark:bg-[#193A52] border-[#457B9D]/40 dark:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7]'
                        : g === 'X'
                        ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                        : 'bg-white dark:bg-[#0F2030] border-[#CFE3E2] dark:border-[#233D54] text-[#CFE3E2] dark:text-[#396280]'
                    }`}
                  >
                    {g || `t${idx + 1}`}
                  </div>
                );
              })}
            </div>
          </div>
        </article>

        {/* Quick 3-Question Check + Enter Level 1 */}
        <article className="qsb-glass rounded-[24px] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
              Quick 3-Question Check
            </h2>
            <span className="text-xs font-mono font-semibold text-[#457B9D] dark:text-[#9CC3D5] tabular-nums">
              {quizCorrectCount}/{BEGINNER_QUIZ.length} Correct
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {BEGINNER_QUIZ.map((q) => {
              const selectedIdx = quizAnswers[q.id];
              const chosen = selectedIdx !== undefined ? q.options[selectedIdx] : null;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold text-[#123A57] dark:text-[#EBF5F7] leading-snug">
                      {q.prompt}
                    </h3>
                    <div className="space-y-1.5">
                      {q.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))
                          }
                          className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                            selectedIdx === idx
                              ? opt.isCorrect
                                ? 'bg-[#A8DADC]/35 dark:bg-[#193A52] border-[#457B9D] dark:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7] font-semibold'
                                : 'bg-[#FFF5F5] dark:bg-[#3A1B20] border-[#E63946]/45 text-[#123A57] dark:text-[#FFE3E6]'
                              : 'bg-white dark:bg-[#0F2030] border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-[#457B9D] dark:text-[#9CC3D5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {chosen && (
                    <div className="flex items-start gap-1.5 text-xs text-[#123A57] dark:text-[#EBF5F7] pt-2 border-t border-[#CFE3E2] dark:border-[#233D54]">
                      {chosen.isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 mt-0.5" />
                      ) : (
                        <HelpCircle className="w-3.5 h-3.5 text-[#E63946] dark:text-[#F26D78] shrink-0 mt-0.5" />
                      )}
                      <span>{chosen.feedback}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#123A57] dark:bg-[#132C42] border border-transparent dark:border-[#2A4964] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold">
                Ready for Level 1 and Guided Lessons?
              </h3>
              <p className="text-xs text-[#A8DADC] dark:text-[#9CC3D5]">
                Continue to the connected Level 0–8 learning map or jump directly into Circuit Studio.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="/learn"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/learn');
                }}
                className="qsb-btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F6FBF8] text-[#123A57] text-xs font-bold cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Enter Level 1</span>
              </a>
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  onAdvanceToLevel2();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/25 hover:bg-white/10 text-white text-xs font-semibold cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Open Studio</span>
              </a>
              <a
                href="/labs"
                onClick={(e) => {
                  e.preventDefault();
                  onStartLab1();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#C7A66A]/60 hover:bg-[#C7A66A]/15 text-white text-xs font-semibold cursor-pointer"
              >
                <span>Start Lab 1</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A]" />
              </a>
            </div>
          </div>
        </article>
      </div>
    </PageShell>
  );
};
