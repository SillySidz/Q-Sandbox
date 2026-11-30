import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  HelpCircle,
  Lightbulb,
  Link2,
  RotateCcw,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Waves,
  Zap,
} from 'lucide-react';

interface QuantumBasicsLevelOneProps {
  onAdvanceToLevel2: () => void;
  onStartBootcampLab1: () => void;
  onOpenLevel3Careers: () => void;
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
    prompt: '1. Before you measure (look at) a spinning qubit, how does it behave?',
    options: [
      {
        label: 'Strictly frozen at 0 forever',
        isCorrect: false,
        feedback: 'Not quite — a frozen 0 or 1 is a normal classical bit, like a light switch.',
      },
      {
        label: 'Like a spinning coin holding a blend of both 0 and 1 probabilities',
        isCorrect: true,
        feedback: 'Exactly right! That in-between spinning blend is called superposition.',
      },
      {
        label: 'As a decimal number like 0.523 printed on screen',
        isCorrect: false,
        feedback: 'When you measure a qubit, you still always read a clean 0 or 1 — never 0.5.',
      },
    ],
  },
  {
    id: 2,
    prompt: '2. What makes a quantum computer smarter than simply flipping random coins?',
    options: [
      {
        label: 'Wave interference lets wrong answers cancel out while right answers amplify',
        isCorrect: true,
        feedback: 'Spot on! Just like ripples in a pond, opposite waves cancel to zero and aligned waves grow tall.',
      },
      {
        label: 'Quantum computers never use electricity',
        isCorrect: false,
        feedback: 'Quantum chips use lasers or microwave pulses — their speedup comes from wave interference and entanglement.',
      },
      {
        label: 'They guess answers randomly without math',
        isCorrect: false,
        feedback: 'Random guesses wouldn’t beat a laptop. Quantum gates carefully steer probability waves.',
      },
    ],
  },
  {
    id: 3,
    prompt: '3. On a quantum circuit diagram in Level 2, how do you read what happens?',
    options: [
      {
        label: 'From left to right along each qubit wire, like notes on a music staff',
        isCorrect: true,
        feedback: 'Correct! Time moves left to right. Gates transform the qubit, and Measure (M) reads the final 0 or 1.',
      },
      {
        label: 'From bottom to top at random',
        isCorrect: false,
        feedback: 'Quantum circuits are read cleanly from left to right step by step.',
      },
      {
        label: 'Every box is a hardware wire you must solder',
        isCorrect: false,
        feedback: 'Gate boxes represent timed instructions applied to the qubit over time.',
      },
    ],
  },
];

export const QuantumBasicsLevelOne: React.FC<QuantumBasicsLevelOneProps> = ({
  onAdvanceToLevel2,
  onStartBootcampLab1,
  onOpenLevel3Careers,
}) => {
  // Lesson 1: Light Switch vs Spinning Coin
  const [classicalBit, setClassicalBit] = useState<0 | 1>(0);
  const [probOnePct, setProbOnePct] = useState<number>(50);
  const [coinState, setCoinState] = useState<'spinning' | 'measured'>('spinning');
  const [lastCoinOutcome, setLastCoinOutcome] = useState<0 | 1>(0);
  const [coinStats, setCoinStats] = useState<{ zeros: number; ones: number }>({
    zeros: 0,
    ones: 0,
  });

  // Lesson 2: Wave Interference
  const [waveMode, setWaveMode] = useState<'constructive' | 'destructive'>('constructive');

  // Lesson 3: Twin Magic Coins (Entanglement)
  const [entangleMode, setEntangleMode] = useState<'entangled' | 'independent'>('entangled');
  const [pairResult, setPairResult] = useState<{ a: 0 | 1; b: 0 | 1 } | null>(null);
  const [pairStats, setPairStats] = useState<{ matched: number; total: number }>({
    matched: 0,
    total: 0,
  });

  // Lesson 4: Mini 1-Wire Circuit Tryout
  const [miniGates, setMiniGates] = useState<MiniGate[]>(['H']);
  const [miniSample, setMiniSample] = useState<0 | 1 | null>(null);

  // Quick Quiz
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  const handleMeasureCoin = () => {
    const roll = Math.random() * 100 < probOnePct ? 1 : 0;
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
    setCoinStats((prev) => ({
      zeros: prev.zeros + z,
      ones: prev.ones + o,
    }));
  };

  const handleOpenEntangledPair = () => {
    const a: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
    const b: 0 | 1 =
      entangleMode === 'entangled' ? a : Math.random() < 0.5 ? 0 : 1;
    setPairResult({ a, b });
    setPairStats((prev) => ({
      matched: prev.matched + (a === b ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  // Compute exact 1-qubit amplitudes [alpha (|0>), beta (|1>)] starting from |0>
  const miniOutcomeProbs = useMemo(() => {
    let a = 1;
    let b = 0;
    const s = Math.SQRT1_2;
    for (const g of miniGates) {
      if (g === 'X') {
        const tmp = a;
        a = b;
        b = tmp;
      } else if (g === 'H') {
        const nextA = (a + b) * s;
        const nextB = (a - b) * s;
        a = nextA;
        b = nextB;
      }
    }
    const p0 = Math.round(a * a * 100);
    const p1 = Math.max(0, 100 - p0);
    return { p0, p1 };
  }, [miniGates]);

  const handleAddMiniGate = (g: MiniGate) => {
    if (miniGates.length >= 3) return;
    setMiniGates((prev) => [...prev, g]);
    setMiniSample(null);
  };

  const handleRunMiniCircuit = () => {
    const roll: 0 | 1 = Math.random() * 100 < miniOutcomeProbs.p1 ? 1 : 0;
    setMiniSample(roll);
  };

  const waveSvgPaths = useMemo(() => {
    const pointsA: string[] = [];
    const pointsB: string[] = [];
    const pointsSum: string[] = [];
    const width = 360;
    const steps = 60;

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 4;
      const x = (i / steps) * width;
      const yA = Math.sin(t);
      const yB = waveMode === 'constructive' ? Math.sin(t) : -Math.sin(t);
      const ySum = yA + yB;

      pointsA.push(`${x.toFixed(1)},${(35 - yA * 18).toFixed(1)}`);
      pointsB.push(`${x.toFixed(1)},${(35 - yB * 18).toFixed(1)}`);
      pointsSum.push(`${x.toFixed(1)},${(42 - ySum * 16).toFixed(1)}`);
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
    <section
      aria-labelledby="level1-basics-heading"
      className="py-10 sm:py-14 border-b border-[#CFE3E2]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Header: Zero-Prior-Knowledge Welcome */}
        <header className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-10 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#457B9D] font-semibold">
              <Compass className="w-4 h-4 shrink-0" />
              <span>Level 1 · Complete Beginners · Zero Prior Knowledge Needed</span>
            </div>

            <h1
              id="level1-basics-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D3557] leading-[1.15] [text-wrap:balance]"
            >
              Never Heard of Quantum Computing? Learn Everything From Scratch in 5 Minutes
            </h1>

            <p className="text-sm sm:text-base text-[#3B5875] leading-relaxed max-w-3xl">
              Before touching any circuit gates or physics terms, play with the four interactive ideas below. Once you see how a <strong className="text-[#1D3557]">spinning coin</strong>, <strong className="text-[#1D3557]">canceling waves</strong>, and <strong className="text-[#1D3557]">twin boxes</strong> work, Level 2’s Circuit Drawer will click right away.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#lesson-1-qubit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Start Lesson 1 Below</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={onAdvanceToLevel2}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F7FCF9] hover:bg-[#A8DADC]/30 text-[#1D3557] border border-[#CFE3E2] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Cpu className="w-4 h-4 text-[#457B9D]" />
                <span>Already Know Basics? Go to Level 2</span>
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-[#F7FCF9] border border-[#CFE3E2] rounded-xl p-5 space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#457B9D]">
              Your 3-Level Q-Sandbox Path
            </h2>
            <ol className="space-y-2.5 text-xs">
              <li className="flex items-start gap-2.5 text-[#1D3557] font-semibold">
                <span className="font-mono text-[#457B9D] shrink-0">01.</span>
                <span>Level 1 (Here): Everyday analogies — Qubits, Waves, Entanglement &amp; Wires</span>
              </li>
              <li className="flex items-start gap-2.5 text-[#3B5875]">
                <span className="font-mono text-[#457B9D] shrink-0">02.</span>
                <span>Level 2: Visual Circuit Drawer + Core Foundations (Labs 1–5)</span>
              </li>
              <li className="flex items-start gap-2.5 text-[#3B5875]">
                <span className="font-mono text-[#457B9D] shrink-0">03.</span>
                <span>Level 3: Advanced Quantum Algorithms (Labs 6–10) &amp; Careers</span>
              </li>
            </ol>
          </aside>
        </header>

        {/* LESSON 1: Light Switch vs Spinning Coin */}
        <article
          id="lesson-1-qubit"
          className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E3F0EF] pb-5">
            <div className="space-y-1.5 max-w-2xl">
              <span className="text-xs font-mono font-semibold text-[#457B9D]">
                01. Classical Bit vs. Quantum Bit (Qubit)
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1D3557]">
                A Normal Computer Uses Light Switches. A Quantum Computer Uses Spinning Coins.
              </h2>
            </div>
            <p className="text-xs text-[#3B5875] max-w-md leading-relaxed">
              Every message, photo, or game on your phone is stored as millions of tiny <strong className="text-[#1D3557]">0s and 1s</strong>. A quantum bit—called a <strong className="text-[#1D3557]">qubit</strong>—can spin in a blend of both 0 and 1 until you catch it and look.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left: Classical Bit Switch */}
            <div className="rounded-xl border border-[#CFE3E2] bg-[#F7FCF9] p-5 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1D3557]">
                    Normal Computer Bit (Light Switch)
                  </h3>
                  <span className="text-xs font-mono text-[#457B9D]">
                    Always strictly 0 or 1
                  </span>
                </div>
                <p className="text-xs text-[#3B5875] leading-relaxed">
                  Click the switch below. Just like a wall light switch, it cannot be half-on and half-off at the same time—it is either completely <strong className="text-[#1D3557]">0 (OFF)</strong> or <strong className="text-[#1D3557]">1 (ON)</strong>.
                </p>
              </div>

              <div className="py-6 flex flex-col items-center justify-center gap-4 bg-white rounded-xl border border-[#DCECEB]">
                <div
                  className={`w-20 h-20 rounded-2xl flex items-center justify-center font-mono text-3xl font-bold border transition-colors tabular-nums ${
                    classicalBit === 1
                      ? 'bg-[#1D3557] text-white border-[#1D3557]'
                      : 'bg-[#F1FAEE] text-[#1D3557] border-[#CFE3E2]'
                  }`}
                >
                  {classicalBit}
                </div>

                <button
                  type="button"
                  onClick={() => setClassicalBit((b) => (b === 0 ? 1 : 0))}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#457B9D] hover:bg-[#1D3557] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {classicalBit === 1 ? (
                    <ToggleRight className="w-4 h-4" />
                  ) : (
                    <ToggleLeft className="w-4 h-4" />
                  )}
                  <span>Flip Switch ({classicalBit === 0 ? 'Turn ON → 1' : 'Turn OFF → 0'})</span>
                </button>
              </div>

              <p className="text-[11px] font-mono text-[#4A6884]">
                State right now: Deterministic {classicalBit === 0 ? 'OFF (0)' : 'ON (1)'} · 0% mystery
              </p>
            </div>

            {/* Right: Spinning Quantum Coin */}
            <div className="rounded-xl border border-[#457B9D]/45 bg-[#F7FCF9] p-5 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1D3557]">
                    Quantum Bit / Qubit (Spinning Coin)
                  </h3>
                  <span className="text-xs font-mono font-semibold text-[#457B9D]">
                    {coinState === 'spinning' ? 'SUPERPOSITION' : `MEASURED: ${lastCoinOutcome}`}
                  </span>
                </div>
                <p className="text-xs text-[#3B5875] leading-relaxed">
                  While the coin spins, it isn’t Heads (0) or Tails (1) yet—it holds probabilities for both (<strong className="text-[#1D3557]">Superposition</strong>). Slap your hand down to <strong className="text-[#1D3557]">Measure</strong> it and force it to pick one!
                </p>
              </div>

              <div className="p-4 bg-white rounded-xl border border-[#DCECEB] space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Visual Coin Indicator */}
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-20 h-20 rounded-full border-2 flex flex-col items-center justify-center font-mono transition-all ${
                        coinState === 'spinning'
                          ? 'border-[#457B9D] bg-[#A8DADC]/40 text-[#1D3557]'
                          : lastCoinOutcome === 1
                          ? 'border-[#1D3557] bg-[#1D3557] text-white'
                          : 'border-[#457B9D] bg-[#F1FAEE] text-[#1D3557]'
                      }`}
                    >
                      <span className="text-xl font-bold tabular-nums">
                        {coinState === 'spinning' ? '0 / 1' : `|${lastCoinOutcome}⟩`}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider">
                        {coinState === 'spinning' ? 'Spinning' : lastCoinOutcome === 0 ? 'Heads' : 'Tails'}
                      </span>
                    </div>

                    <div className="text-xs space-y-1 tabular-nums">
                      <div className="font-semibold text-[#1D3557]">
                        Heads (0): {100 - probOnePct}% chance
                      </div>
                      <div className="font-semibold text-[#457B9D]">
                        Tails (1): {probOnePct}% chance
                      </div>
                      <div className="text-[11px] font-mono text-[#4A6884]">
                        Recorded: {coinStats.zeros} zeros · {coinStats.ones} ones
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-col gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setCoinState('spinning')}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A8DADC]/45 hover:bg-[#A8DADC]/70 text-[#1D3557] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Spin (Superposition)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleMeasureCoin}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Catch &amp; Look (Measure)</span>
                    </button>
                  </div>
                </div>

                {/* Probability Bias Slider with explicit unit */}
                <div className="pt-3 border-t border-[#E3F0EF] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="qubit-bias-slider" className="font-semibold text-[#1D3557]">
                      Tune Coin Tilt (Chance of |1⟩ Tails): <span className="font-mono tabular-nums text-[#457B9D]">{probOnePct}%</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleSample20Coins}
                      className="text-xs font-semibold text-[#457B9D] hover:text-[#1D3557] hover:underline cursor-pointer"
                    >
                      Sample 20 Spins
                    </button>
                  </div>
                  <input
                    id="qubit-bias-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={probOnePct}
                    onChange={(e) => {
                      setProbOnePct(Number(e.target.value));
                      setCoinState('spinning');
                    }}
                    className="w-full accent-[#1D3557] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* LESSON 2 & 3 SIDE BY SIDE: Wave Interference + Entanglement */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* LESSON 2: Wave Interference */}
          <article className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <span className="text-xs font-mono font-semibold text-[#457B9D]">
                02. Wave Interference (Why It Beats Guessing)
              </span>
              <h2 className="font-display text-xl font-bold text-[#1D3557]">
                Qubits Act Like Ripples: Wrong Answers Cancel Out
              </h2>
              <p className="text-xs sm:text-sm text-[#3B5875] leading-relaxed">
                If a qubit were just a random coin, it would be useless. Because qubits act like <strong className="text-[#1D3557]">waves</strong>, quantum gates line up waves for the right answer so they boost each other, and flip waves for wrong answers so they flatten to zero!
              </p>
            </div>

            <div className="space-y-4">
              {/* Toggle */}
              <div className="flex items-center gap-1 p-1 bg-[#F1FAEE] border border-[#CFE3E2] rounded-xl">
                <button
                  type="button"
                  onClick={() => setWaveMode('constructive')}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    waveMode === 'constructive'
                      ? 'bg-white text-[#1D3557] shadow-xs'
                      : 'text-[#4A6884] hover:text-[#1D3557]'
                  }`}
                >
                  Waves Aligned (Amplify)
                </button>
                <button
                  type="button"
                  onClick={() => setWaveMode('destructive')}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    waveMode === 'destructive'
                      ? 'bg-white text-[#1D3557] shadow-xs'
                      : 'text-[#4A6884] hover:text-[#1D3557]'
                  }`}
                >
                  Opposite Waves (Cancel)
                </button>
              </div>

              {/* SVG Wave Diagram */}
              <div className="bg-[#F7FCF9] border border-[#DCECEB] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#457B9D]">
                  <span className="inline-flex items-center gap-1.5">
                    <Waves className="w-3.5 h-3.5" />
                    <span>Wave A + Wave B</span>
                  </span>
                  <span className="font-bold text-[#1D3557]">
                    {waveMode === 'constructive'
                      ? 'Combined Peak: 2x Tall (100%)'
                      : 'Combined Peak: Flat Zero (0%)'}
                  </span>
                </div>

                <svg
                  viewBox="0 0 360 70"
                  className="w-full h-16 overflow-visible"
                  role="img"
                  aria-label="Two input quantum probability waves"
                >
                  <line x1="0" y1="35" x2="360" y2="35" stroke="#CFE3E2" strokeDasharray="4 4" />
                  <path d={waveSvgPaths.a} fill="none" stroke="#457B9D" strokeWidth="2.5" />
                  <path
                    d={waveSvgPaths.b}
                    fill="none"
                    stroke={waveMode === 'constructive' ? '#1D3557' : '#E63946'}
                    strokeWidth="2.5"
                    strokeDasharray={waveMode === 'constructive' ? undefined : '5 3'}
                  />
                </svg>

                <div className="pt-2 border-t border-[#DCECEB]">
                  <div className="text-[11px] font-mono text-[#4A6884] mb-1">
                    Combined Output Wave:
                  </div>
                  <svg
                    viewBox="0 0 360 84"
                    className="w-full h-20 overflow-visible"
                    role="img"
                    aria-label="Resulting combined interference wave"
                  >
                    <line x1="0" y1="42" x2="360" y2="42" stroke="#CFE3E2" strokeDasharray="4 4" />
                    <path
                      d={waveSvgPaths.sum}
                      fill="none"
                      stroke={waveMode === 'constructive' ? '#1D3557' : '#E63946'}
                      strokeWidth="3.5"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </article>

          {/* LESSON 3: Entanglement */}
          <article className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <span className="text-xs font-mono font-semibold text-[#457B9D]">
                03. Entanglement (Linked Qubits)
              </span>
              <h2 className="font-display text-xl font-bold text-[#1D3557]">
                Twin Magic Coins That Always Agree Across Space
              </h2>
              <p className="text-xs sm:text-sm text-[#3B5875] leading-relaxed">
                You can link two qubits together using a gate called <strong className="text-[#1D3557]">CNOT</strong>. Once entangled, if you open Alice’s coin on Earth and get <strong className="text-[#1D3557]">1</strong>, Bob’s coin on Mars instantly reads <strong className="text-[#1D3557]">1</strong> too—even though each one felt random before opening!
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-1 p-1 bg-[#F1FAEE] border border-[#CFE3E2] rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setEntangleMode('entangled');
                    setPairResult(null);
                    setPairStats({ matched: 0, total: 0 });
                  }}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    entangleMode === 'entangled'
                      ? 'bg-white text-[#1D3557] shadow-xs'
                      : 'text-[#4A6884] hover:text-[#1D3557]'
                  }`}
                >
                  Entangled Twin Pair
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEntangleMode('independent');
                    setPairResult(null);
                    setPairStats({ matched: 0, total: 0 });
                  }}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    entangleMode === 'independent'
                      ? 'bg-white text-[#1D3557] shadow-xs'
                      : 'text-[#4A6884] hover:text-[#1D3557]'
                  }`}
                >
                  Unlinked Normal Coins
                </button>
              </div>

              <div className="bg-[#F7FCF9] border border-[#DCECEB] rounded-xl p-5 space-y-4">
                <div className="grid grid-cols-3 items-center gap-2 text-center">
                  <div className="p-3 rounded-xl bg-white border border-[#CFE3E2] space-y-1">
                    <div className="text-[11px] font-mono text-[#457B9D]">Alice (Earth)</div>
                    <div className="text-2xl font-mono font-bold text-[#1D3557] tabular-nums">
                      {pairResult ? pairResult.a : '?'}
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <Link2
                      className={`w-5 h-5 ${
                        entangleMode === 'entangled' ? 'text-[#457B9D]' : 'text-[#CFE3E2]'
                      }`}
                    />
                    <span className="text-[10px] font-mono text-[#4A6884]">
                      {entangleMode === 'entangled' ? 'LINKED' : 'SEPARATE'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-[#CFE3E2] space-y-1">
                    <div className="text-[11px] font-mono text-[#457B9D]">Bob (Mars)</div>
                    <div className="text-2xl font-mono font-bold text-[#1D3557] tabular-nums">
                      {pairResult ? pairResult.b : '?'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleOpenEntangledPair}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Open Alice’s Box Now</span>
                  </button>

                  <span className="text-xs font-mono tabular-nums text-[#3B5875]">
                    {pairStats.total > 0
                      ? `Matched: ${pairStats.matched}/${pairStats.total} (${Math.round(
                          (pairStats.matched / pairStats.total) * 100
                        )}%)`
                      : 'Click to test correlation'}
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* LESSON 4: Mini 1-Wire Quantum Circuit Tryout */}
        <article className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E3F0EF] pb-5">
            <div className="space-y-1.5 max-w-2xl">
              <span className="text-xs font-mono font-semibold text-[#457B9D]">
                04. Your Very First Quantum Circuit (Prep for Level 2)
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1D3557]">
                Read a Quantum Circuit Left-to-Right Like Sheet Music
              </h2>
            </div>
            <p className="text-xs text-[#3B5875] max-w-md leading-relaxed">
              Every qubit starts at <strong className="text-[#1D3557]">0</strong> on the left. Boxes on the wire change its state over time. Try placing <strong className="text-[#1D3557]">Spin (H)</strong> twice in a row—two spins cancel out interference and return cleanly to <strong className="text-[#1D3557]">100% 0</strong>!
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Wire Playground */}
            <div className="lg:col-span-8 bg-[#F7FCF9] border border-[#DCECEB] rounded-xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={miniGates.length >= 3}
                    onClick={() => handleAddMiniGate('X')}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors border ${
                      miniGates.length >= 3
                        ? 'bg-[#E3F0EF] text-[#64829E] border-[#CFE3E2] cursor-not-allowed'
                        : 'bg-white hover:bg-[#1D3557] hover:text-white text-[#1D3557] border-[#457B9D]/40 cursor-pointer'
                    }`}
                  >
                    + Add Flip (X)
                  </button>
                  <button
                    type="button"
                    disabled={miniGates.length >= 3}
                    onClick={() => handleAddMiniGate('H')}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors border ${
                      miniGates.length >= 3
                        ? 'bg-[#E3F0EF] text-[#64829E] border-[#CFE3E2] cursor-not-allowed'
                        : 'bg-[#A8DADC]/45 hover:bg-[#457B9D] hover:text-white text-[#1D3557] border-[#457B9D]/40 cursor-pointer'
                    }`}
                  >
                    + Add Spin (H)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMiniGates([]);
                      setMiniSample(null);
                    }}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-[#E63946]/10 text-[#4A6884] hover:text-[#E63946] border border-[#CFE3E2] transition-colors cursor-pointer"
                  >
                    Clear Wire
                  </button>
                </div>

                <span className="text-[11px] font-mono text-[#457B9D] tabular-nums">
                  {miniGates.length}/3 Steps Placed
                </span>
              </div>

              {/* Single Qubit Wire Diagram */}
              <div className="bg-white border border-[#CFE3E2] rounded-xl p-4 flex items-center gap-3 overflow-x-auto">
                <span className="font-mono text-xs font-bold px-2.5 py-1.5 rounded-lg bg-[#F1FAEE] border border-[#CFE3E2] text-[#1D3557] shrink-0">
                  Start: |0⟩
                </span>

                <div className="relative flex-1 min-w-[240px] flex items-center gap-3">
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-[#457B9D]/40" />

                  {[0, 1, 2].map((idx) => {
                    const g = miniGates[idx];
                    return (
                      <div
                        key={idx}
                        className="relative z-10 w-16 h-14 rounded-xl border flex flex-col items-center justify-center font-mono bg-white shrink-0 transition-all border-[#CFE3E2]"
                      >
                        {g ? (
                          <div
                            className={`w-full h-full rounded-xl flex flex-col items-center justify-center ${
                              g === 'H'
                                ? 'bg-[#A8DADC]/50 text-[#1D3557]'
                                : 'bg-[#1D3557] text-white'
                            }`}
                          >
                            <span className="text-sm font-bold">{g}</span>
                            <span className="text-[10px]">
                              {g === 'H' ? 'Spin' : 'Flip'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-[#9DC1C4]">Step {idx + 1}</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleRunMiniCircuit}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#1D3557] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Measure (M)</span>
                </button>
              </div>
            </div>

            {/* Live Probability Output */}
            <div className="lg:col-span-4 bg-[#F7FCF9] border border-[#DCECEB] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#1D3557]">Predicted Output</span>
                {miniSample !== null && (
                  <span className="font-mono font-bold text-[#E63946]">
                    Measured: |{miniSample}⟩
                  </span>
                )}
              </div>

              <div className="space-y-3 text-xs tabular-nums">
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[#1D3557]">
                    <span>Chance of 0 (Heads)</span>
                    <span>{miniOutcomeProbs.p0}%</span>
                  </div>
                  <div className="h-2.5 bg-white border border-[#CFE3E2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#457B9D] transition-all duration-200"
                      style={{ width: `${miniOutcomeProbs.p0}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[#1D3557]">
                    <span>Chance of 1 (Tails)</span>
                    <span>{miniOutcomeProbs.p1}%</span>
                  </div>
                  <div className="h-2.5 bg-white border border-[#CFE3E2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1D3557] transition-all duration-200"
                      style={{ width: `${miniOutcomeProbs.p1}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[#4A6884] leading-relaxed">
                {miniGates.length === 0
                  ? 'No gates placed yet — the wire stays cleanly at 100% 0.'
                  : miniOutcomeProbs.p0 === 50
                  ? 'Your qubit is in a 50/50 Superposition! Add one more Spin (H) to see waves cancel back to 0.'
                  : miniOutcomeProbs.p1 === 100
                  ? 'Your Flip (X) turned the starting 0 cleanly into 100% 1.'
                  : 'Wave interference returned your qubit to 100% 0!'}
              </p>
            </div>
          </div>
        </article>

        {/* LESSON 5: Quick Check & Ready for Level 2 */}
        <article className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E3F0EF] pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#457B9D]">
                <Lightbulb className="w-4 h-4" />
                <span>Quick 3-Question Check · Ready for Level 2?</span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#1D3557]">
                Check Your Intuition Before Entering the Circuit Drawer
              </h2>
            </div>
            <span className="text-xs font-mono font-bold tabular-nums text-[#1D3557]">
              {quizCorrectCount}/{BEGINNER_QUIZ.length} Answered Correctly
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {BEGINNER_QUIZ.map((q) => {
              const selectedIdx = quizAnswers[q.id];
              const selectedOpt =
                selectedIdx !== undefined ? q.options[selectedIdx] : null;

              return (
                <div
                  key={q.id}
                  className="p-5 rounded-xl bg-[#F7FCF9] border border-[#DCECEB] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <h3 className="text-xs sm:text-sm font-bold text-[#1D3557] leading-snug">
                      {q.prompt}
                    </h3>

                    <div className="space-y-2">
                      {q.options.map((opt, idx) => {
                        const isPicked = selectedIdx === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))
                            }
                            className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                              isPicked
                                ? opt.isCorrect
                                  ? 'bg-[#A8DADC]/45 border-[#457B9D] text-[#1D3557] font-semibold'
                                  : 'bg-[#E63946]/10 border-[#E63946]/50 text-[#1D3557] font-semibold'
                                : 'bg-white border-[#CFE3E2] hover:border-[#457B9D] text-[#3B5875]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedOpt ? (
                    <div className="text-xs flex items-start gap-2 pt-2 border-t border-[#DCECEB] text-[#1D3557]">
                      {selectedOpt.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-[#457B9D] shrink-0 mt-0.5" />
                      ) : (
                        <HelpCircle className="w-4 h-4 text-[#E63946] shrink-0 mt-0.5" />
                      )}
                      <span>{selectedOpt.feedback}</span>
                    </div>
                  ) : (
                    <div className="text-[11px] font-mono text-[#64829E]">
                      Pick an option above to check
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Graduation Bar to Level 2 & Level 3 */}
          <div className="p-5 rounded-xl bg-[#1D3557] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold">
                Finished Level 1? Step Up to Level 2 &amp; Level 3
              </h3>
              <p className="text-xs text-[#A8DADC] leading-relaxed">
                Open the 2–4 Qubit Circuit Drawer for Level 2, or jump into Lab 1 of our self-paced bootcamp and see where quantum careers lead in Level 3.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onAdvanceToLevel2}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-[#A8DADC] text-[#1D3557] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Cpu className="w-4 h-4" />
                <span>Advance to Level 2: Circuit Drawer</span>
              </button>

              <button
                type="button"
                onClick={onStartBootcampLab1}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#457B9D] hover:bg-[#A8DADC] hover:text-[#1D3557] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Start Lab 1 Test</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onOpenLevel3Careers}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-white/25 hover:bg-white/10 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore Level 3</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};
