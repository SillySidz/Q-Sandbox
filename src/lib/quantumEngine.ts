export type WorkbenchGateType = 'H' | 'X' | 'Y' | 'Z' | 'S' | 'T' | 'CNOT' | 'M';

export interface Complex {
  re: number;
  im: number;
}

export interface CircuitCellGate {
  type: WorkbenchGateType;
  /** For CNOT: specifies the target qubit index (this cell's row is the control qubit). */
  targetQubit?: number;
}

/** grid[qubitIndex][stepIndex] */
export type CircuitGrid = (CircuitCellGate | null)[][];

export interface BlochVector {
  qubit: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  prob0: number;
  prob1: number;
  isEntangled: boolean;
}

export interface BasisProbability {
  label: string;
  index: number;
  probability: number;
  amplitudeText: string;
}

export interface StepSnapshot {
  stepIndex: number; // -1 = initial |0...0>, 0..steps-1 = after column stepIndex
  statevector: Complex[];
  probabilities: BasisProbability[];
  blochVectors: BlochVector[];
}

export interface GateDefinition {
  type: WorkbenchGateType;
  symbol: string;
  name: string;
  category: 'superposition' | 'flip' | 'phase' | 'entangle' | 'readout';
  shortcutKey: string;
  shortRole: string;
  plainEnglishTip: string;
  matrixHint: string;
  tileBgClass: string;
  glyphClass: string;
  slotClass: string;
}

export const WORKBENCH_GATES: GateDefinition[] = [
  {
    type: 'H',
    symbol: 'H',
    name: 'Hadamard',
    category: 'superposition',
    shortcutKey: '1',
    shortRole: 'Creates 50/50 superposition',
    plainEnglishTip: 'Spins a qubit into an even 50/50 mix of 0 and 1.',
    matrixHint: '1/√2 [[1, 1], [1, -1]]',
    tileBgClass: 'bg-[#CDEBFF]/35 dark:bg-[#133046]/80 hover:bg-[#A8DADC]/45 dark:hover:bg-[#193A52] border-[#8CCBFF] dark:border-[#2F6F95]',
    glyphClass: 'bg-[#A8DADC]/70 dark:bg-[#193A52] border-[#457B9D]/60 dark:border-[#7FD1D8]/60 text-[#123A57] dark:text-[#7FD1D8]',
    slotClass: 'bg-[#A8DADC]/75 dark:bg-[#193A52] border-[#457B9D] dark:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7]',
  },
  {
    type: 'X',
    symbol: 'X',
    name: 'Pauli-X (NOT)',
    category: 'flip',
    shortcutKey: '2',
    shortRole: 'Quantum NOT bit flip',
    plainEnglishTip: 'Flips 0 into 1 and 1 into 0 cleanly.',
    matrixHint: '[[0, 1], [1, 0]]',
    tileBgClass: 'bg-[#FFF0EE] dark:bg-[#331B1F]/80 hover:bg-[#FFDCD7] dark:hover:bg-[#47242A] border-[#F4A6A1] dark:border-[#9E454E]',
    glyphClass: 'bg-[#FFDAD6] dark:bg-[#47242A] border-[#E63946]/45 dark:border-[#F26D78]/65 text-[#123A57] dark:text-[#FFBCC2]',
    slotClass: 'bg-[#FFDAD6] dark:bg-[#47242A] border-[#E63946]/50 dark:border-[#F26D78] text-[#123A57] dark:text-[#FFBCC2]',
  },
  {
    type: 'Y',
    symbol: 'Y',
    name: 'Pauli-Y',
    category: 'flip',
    shortcutKey: '3',
    shortRole: 'Bit + phase rotation',
    plainEnglishTip: 'Flips 0 and 1 while giving the wave a twist.',
    matrixHint: '[[0, -i], [i, 0]]',
    tileBgClass: 'bg-[#FFE7A8]/35 dark:bg-[#332914]/80 hover:bg-[#FFE7A8]/60 dark:hover:bg-[#46381A] border-[#F2CA66] dark:border-[#B89240]',
    glyphClass: 'bg-[#FFE7A8] dark:bg-[#46381A] border-[#D9AA36] dark:border-[#DFBF84] text-[#123A57] dark:text-[#FFE7A8]',
    slotClass: 'bg-[#FFE7A8] dark:bg-[#46381A] border-[#D9AA36] dark:border-[#DFBF84] text-[#123A57] dark:text-[#FFE7A8]',
  },
  {
    type: 'Z',
    symbol: 'Z',
    name: 'Pauli-Z',
    category: 'phase',
    shortcutKey: '4',
    shortRole: '180° phase flip on |1⟩',
    plainEnglishTip: 'Reverses wave timing on 1 so waves can cancel.',
    matrixHint: '[[1, 0], [0, -1]]',
    tileBgClass: 'bg-[#DCCBFF]/35 dark:bg-[#271F40]/80 hover:bg-[#DCCBFF]/60 dark:hover:bg-[#352A56] border-[#B99CF5] dark:border-[#7B61B8]',
    glyphClass: 'bg-[#DCCBFF] dark:bg-[#352A56] border-[#9C78EA] dark:border-[#A88CF0] text-[#123A57] dark:text-[#E7DCFF]',
    slotClass: 'bg-[#DCCBFF] dark:bg-[#352A56] border-[#9C78EA] dark:border-[#A88CF0] text-[#123A57] dark:text-[#E7DCFF]',
  },
  {
    type: 'S',
    symbol: 'S',
    name: 'Phase S',
    category: 'phase',
    shortcutKey: '5',
    shortRole: '90° Z-axis rotation',
    plainEnglishTip: 'Turns hidden wave phase a quarter circle (90°).',
    matrixHint: '[[1, 0], [0, i]]',
    tileBgClass: 'bg-[#CDEBFF]/40 dark:bg-[#132C42]/80 hover:bg-[#CDEBFF]/70 dark:hover:bg-[#1A3C59] border-[#8CCBFF] dark:border-[#3A7EB0]',
    glyphClass: 'bg-[#CDEBFF] dark:bg-[#1A3C59] border-[#5AAEE6] dark:border-[#7FD1D8] text-[#123A57] dark:text-[#CDEBFF]',
    slotClass: 'bg-[#CDEBFF] dark:bg-[#1A3C59] border-[#5AAEE6] dark:border-[#7FD1D8] text-[#123A57] dark:text-[#CDEBFF]',
  },
  {
    type: 'T',
    symbol: 'T',
    name: 'π/8 Gate T',
    category: 'phase',
    shortcutKey: '6',
    shortRole: '45° Z-axis phase shift',
    plainEnglishTip: 'Nudges wave timing by a fine 45° angle step.',
    matrixHint: '[[1, 0], [0, e^(iπ/4)]]',
    tileBgClass: 'bg-[#FFD6BE]/40 dark:bg-[#36221B]/80 hover:bg-[#FFD6BE]/65 dark:hover:bg-[#492D23] border-[#F2AC82] dark:border-[#B6724D]',
    glyphClass: 'bg-[#FFD6BE] dark:bg-[#492D23] border-[#DE8959] dark:border-[#E59D73] text-[#123A57] dark:text-[#FFD6BE]',
    slotClass: 'bg-[#FFD6BE] dark:bg-[#492D23] border-[#DE8959] dark:border-[#E59D73] text-[#123A57] dark:text-[#FFD6BE]',
  },
  {
    type: 'CNOT',
    symbol: '⊕',
    name: 'CNOT',
    category: 'entangle',
    shortcutKey: '7',
    shortRole: 'Entangles control & target',
    plainEnglishTip: 'Links two wires so control ● flips target ⊕.',
    matrixHint: 'Control ● flips Target ⊕',
    tileBgClass: 'bg-[#CDEBFF]/30 dark:bg-[#132A3E]/85 hover:bg-[#A8DADC]/45 dark:hover:bg-[#193A52] border-[#457B9D]/55 dark:border-[#457B9D]',
    glyphClass: 'bg-[#457B9D] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white',
    slotClass: 'bg-[#457B9D] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white',
  },
  {
    type: 'M',
    symbol: 'M',
    name: 'Measure',
    category: 'readout',
    shortcutKey: '8',
    shortRole: 'Collapses qubit to 0 or 1',
    plainEnglishTip: 'Catches the spinning qubit to read a clear 0 or 1.',
    matrixHint: 'Projects onto |0⟩ / |1⟩',
    tileBgClass: 'bg-[#F6FBF8] dark:bg-[#112436] hover:bg-[#FFE7A8]/35 dark:hover:bg-[#2C2716] border-[#C7A66A]/65 dark:border-[#DFBF84]/60',
    glyphClass: 'bg-[#123A57] dark:bg-[#2A2413] border-[#123A57] dark:border-[#DFBF84] text-[#FFE7A8]',
    slotClass: 'bg-[#123A57] dark:bg-[#2A2413] border-[#C7A66A] dark:border-[#DFBF84] text-white dark:text-[#FFE7A8]',
  },
];

export const MAX_STEPS = 8;

export function createEmptyGrid(numQubits: number, steps: number = MAX_STEPS): CircuitGrid {
  return Array.from({ length: numQubits }, () => Array.from({ length: steps }, () => null));
}

export function cloneGrid(grid: CircuitGrid): CircuitGrid {
  return grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

const SQRT1_2 = Math.SQRT1_2;

function applySingleQubitUnitary(
  state: Complex[],
  numQubits: number,
  qubitIndex: number,
  gate: WorkbenchGateType
): Complex[] {
  if (gate === 'M' || gate === 'CNOT') return state;

  const next = state.map((c) => ({ ...c }));
  const totalStates = 1 << numQubits;
  const bitPos = numQubits - 1 - qubitIndex;
  const bitMask = 1 << bitPos;

  for (let i = 0; i < totalStates; i++) {
    if ((i & bitMask) !== 0) continue;
    const j = i | bitMask;
    const a = state[i];
    const b = state[j];

    switch (gate) {
      case 'H':
        next[i] = { re: (a.re + b.re) * SQRT1_2, im: (a.im + b.im) * SQRT1_2 };
        next[j] = { re: (a.re - b.re) * SQRT1_2, im: (a.im - b.im) * SQRT1_2 };
        break;
      case 'X':
        next[i] = { ...b };
        next[j] = { ...a };
        break;
      case 'Y':
        // [[0, -i], [i, 0]]
        next[i] = { re: b.im, im: -b.re };
        next[j] = { re: -a.im, im: a.re };
        break;
      case 'Z':
        next[i] = { ...a };
        next[j] = { re: -b.re, im: -b.im };
        break;
      case 'S':
        // [[1, 0], [0, i]]
        next[i] = { ...a };
        next[j] = { re: -b.im, im: b.re };
        break;
      case 'T':
        // [[1, 0], [0, e^(i*pi/4)]]
        next[i] = { ...a };
        next[j] = {
          re: (b.re - b.im) * SQRT1_2,
          im: (b.re + b.im) * SQRT1_2,
        };
        break;
    }
  }

  return next;
}

function applyCNOT(
  state: Complex[],
  numQubits: number,
  controlQubit: number,
  targetQubit: number
): Complex[] {
  if (
    controlQubit === targetQubit ||
    controlQubit < 0 ||
    controlQubit >= numQubits ||
    targetQubit < 0 ||
    targetQubit >= numQubits
  ) {
    return state;
  }

  const next = state.map((c) => ({ ...c }));
  const totalStates = 1 << numQubits;
  const controlMask = 1 << (numQubits - 1 - controlQubit);
  const targetMask = 1 << (numQubits - 1 - targetQubit);

  for (let i = 0; i < totalStates; i++) {
    if ((i & controlMask) !== 0 && (i & targetMask) === 0) {
      const j = i | targetMask;
      next[i] = { ...state[j] };
      next[j] = { ...state[i] };
    }
  }

  return next;
}

export function computeBlochVectors(state: Complex[], numQubits: number): BlochVector[] {
  const totalStates = 1 << numQubits;
  const vectors: BlochVector[] = [];

  for (let q = 0; q < numQubits; q++) {
    const bitMask = 1 << (numQubits - 1 - q);
    let rho00 = 0;
    let rho11 = 0;
    let rho01Re = 0;
    let rho01Im = 0;

    for (let i = 0; i < totalStates; i++) {
      if ((i & bitMask) !== 0) continue;
      const j = i | bitMask;
      const a = state[i];
      const b = state[j];

      rho00 += a.re * a.re + a.im * a.im;
      rho11 += b.re * b.re + b.im * b.im;
      // a * conj(b) = (a.re*b.re + a.im*b.im) + i*(a.im*b.re - a.re*b.im)
      rho01Re += a.re * b.re + a.im * b.im;
      rho01Im += a.im * b.re - a.re * b.im;
    }

    const x = Math.round(2 * rho01Re * 1000) / 1000;
    const y = Math.round(-2 * rho01Im * 1000) / 1000;
    const z = Math.round((rho00 - rho11) * 1000) / 1000;
    const radius = Math.min(1, Math.round(Math.sqrt(x * x + y * y + z * z) * 1000) / 1000);

    vectors.push({
      qubit: q,
      x: Math.abs(x) < 1e-4 ? 0 : x,
      y: Math.abs(y) < 1e-4 ? 0 : y,
      z: Math.abs(z) < 1e-4 ? 0 : z,
      radius,
      prob0: Math.max(0, Math.min(1, rho00)),
      prob1: Math.max(0, Math.min(1, rho11)),
      isEntangled: radius < 0.96,
    });
  }

  return vectors;
}

function formatComplex(c: Complex): string {
  const re = Math.abs(c.re) < 0.005 ? 0 : c.re;
  const im = Math.abs(c.im) < 0.005 ? 0 : c.im;
  if (re === 0 && im === 0) return '0';
  if (im === 0) return re.toFixed(2);
  if (re === 0) return `${im >= 0 ? '' : '-'}${Math.abs(im).toFixed(2)}i`;
  const sign = im >= 0 ? '+' : '-';
  return `${re.toFixed(2)}${sign}${Math.abs(im).toFixed(2)}i`;
}

export function computeBasisProbabilities(state: Complex[], numQubits: number): BasisProbability[] {
  const totalStates = 1 << numQubits;
  const result: BasisProbability[] = [];

  for (let i = 0; i < totalStates; i++) {
    const amp = state[i];
    const prob = Math.max(0, Math.min(1, amp.re * amp.re + amp.im * amp.im));
    const bin = i.toString(2).padStart(numQubits, '0');
    result.push({
      label: `|${bin}⟩`,
      index: i,
      probability: prob,
      amplitudeText: formatComplex(amp),
    });
  }

  return result;
}

export function evaluateCircuitSteps(grid: CircuitGrid, numQubits: number): StepSnapshot[] {
  const steps = grid[0]?.length || MAX_STEPS;
  const totalStates = 1 << numQubits;

  let currentState: Complex[] = Array.from({ length: totalStates }, (_, idx) =>
    idx === 0 ? { re: 1, im: 0 } : { re: 0, im: 0 }
  );

  const snapshots: StepSnapshot[] = [
    {
      stepIndex: -1,
      statevector: currentState,
      probabilities: computeBasisProbabilities(currentState, numQubits),
      blochVectors: computeBlochVectors(currentState, numQubits),
    },
  ];

  for (let s = 0; s < steps; s++) {
    for (let q = 0; q < numQubits; q++) {
      const cell = grid[q]?.[s];
      if (!cell) continue;
      if (cell.type === 'CNOT') {
        const target = cell.targetQubit ?? (q + 1 < numQubits ? q + 1 : 0);
        currentState = applyCNOT(currentState, numQubits, q, target);
      } else if (cell.type !== 'M') {
        currentState = applySingleQubitUnitary(currentState, numQubits, q, cell.type);
      }
    }

    snapshots.push({
      stepIndex: s,
      statevector: currentState,
      probabilities: computeBasisProbabilities(currentState, numQubits),
      blochVectors: computeBlochVectors(currentState, numQubits),
    });
  }

  return snapshots;
}

export function getLastActiveStep(grid: CircuitGrid): number {
  const numQubits = grid.length;
  const steps = grid[0]?.length || MAX_STEPS;
  let last = -1;
  for (let s = 0; s < steps; s++) {
    for (let q = 0; q < numQubits; q++) {
      if (grid[q]?.[s]) {
        last = s;
      }
    }
  }
  return last;
}

export function runMonteCarloShots(
  probabilities: BasisProbability[],
  shots: number = 1000
): { counts: Record<string, number>; lastCollapsedLabel: string } {
  const counts: Record<string, number> = {};
  probabilities.forEach((p) => {
    counts[p.label] = 0;
  });

  const cumulative: number[] = [];
  let sum = 0;
  for (const p of probabilities) {
    sum += p.probability;
    cumulative.push(sum);
  }

  let lastCollapsedLabel = probabilities[0]?.label || '|00⟩';

  for (let s = 0; s < shots; s++) {
    const r = Math.random() * (sum || 1);
    let chosenIdx = probabilities.length - 1;
    for (let i = 0; i < cumulative.length; i++) {
      if (r <= cumulative[i]) {
        chosenIdx = i;
        break;
      }
    }
    const label = probabilities[chosenIdx].label;
    counts[label] = (counts[label] || 0) + 1;
    if (s === shots - 1) {
      lastCollapsedLabel = label;
    }
  }

  return { counts, lastCollapsedLabel };
}

export interface CircuitPreset {
  id: string;
  label: string;
  description: string;
  numQubits: number;
  inspectQubit: number;
  grid: CircuitGrid;
}

export type StudioPresetId =
  | 'superposition'
  | 'bell'
  | 'interference'
  | 'ghz'
  | 'teleportation';

export interface StudioPresetMeta {
  id: StudioPresetId;
  shortLabel: string;
  label: string;
  qubits: number;
  summary: string;
}

export const STUDIO_PRESETS_META: StudioPresetMeta[] = [
  {
    id: 'superposition',
    shortLabel: 'Superposition',
    label: 'Superposition (H Gate)',
    qubits: 2,
    summary: 'Split q[0] into a balanced 50/50 quantum coin flip.',
  },
  {
    id: 'bell',
    shortLabel: 'Bell State',
    label: 'Bell State (Entanglement)',
    qubits: 2,
    summary: 'Entangle q[0] and q[1] so outcomes always match.',
  },
  {
    id: 'interference',
    shortLabel: 'Interference',
    label: 'Phase Interference (H·Z·H)',
    qubits: 2,
    summary: 'Flip phase inside superposition to turn |0⟩ deterministically into |1⟩.',
  },
  {
    id: 'ghz',
    shortLabel: 'GHZ State',
    label: '3-Qubit GHZ State',
    qubits: 3,
    summary: 'Link three qubits so all readouts collapse to |000⟩ or |111⟩.',
  },
  {
    id: 'teleportation',
    shortLabel: 'Teleportation',
    label: 'Quantum Teleportation',
    qubits: 3,
    summary: 'Transfer |1⟩ from q[0] onto q[2] using an entangled pair.',
  },
];

export function buildPreset(presetId: StudioPresetId): CircuitPreset {
  if (presetId === 'superposition') {
    const grid = createEmptyGrid(2);
    grid[0][0] = { type: 'H' };
    grid[0][2] = { type: 'M' };
    grid[1][2] = { type: 'M' };
    return {
      id: 'superposition',
      label: 'Superposition',
      description: 'Hadamard gate splits q[0] into equal 50% |00⟩ and 50% |10⟩ probability amplitudes.',
      numQubits: 2,
      inspectQubit: 0,
      grid,
    };
  }

  if (presetId === 'bell') {
    const grid = createEmptyGrid(2);
    grid[0][0] = { type: 'H' };
    grid[0][1] = { type: 'CNOT', targetQubit: 1 };
    grid[0][3] = { type: 'M' };
    grid[1][3] = { type: 'M' };
    return {
      id: 'bell',
      label: 'Bell State (Entanglement)',
      description: 'H + CNOT creates maximal entanglement: |00⟩ and |11⟩ appear 50% each with correlated outcomes.',
      numQubits: 2,
      inspectQubit: 0,
      grid,
    };
  }

  if (presetId === 'interference') {
    const grid = createEmptyGrid(2);
    grid[0][0] = { type: 'H' };
    grid[0][1] = { type: 'Z' };
    grid[0][2] = { type: 'H' };
    grid[0][4] = { type: 'M' };
    return {
      id: 'interference',
      label: 'Phase Interference (H·Z·H)',
      description: 'A Z phase flip between two Hadamards causes destructive interference on |0⟩, yielding 100% |10⟩.',
      numQubits: 2,
      inspectQubit: 0,
      grid,
    };
  }

  if (presetId === 'ghz') {
    const grid = createEmptyGrid(3);
    grid[0][0] = { type: 'H' };
    grid[0][1] = { type: 'CNOT', targetQubit: 1 };
    grid[1][2] = { type: 'CNOT', targetQubit: 2 };
    grid[0][4] = { type: 'M' };
    grid[1][4] = { type: 'M' };
    grid[2][4] = { type: 'M' };
    return {
      id: 'ghz',
      label: '3-Qubit GHZ State',
      description: 'Three-way entanglement where |000⟩ and |111⟩ occur 50% each—flipping one reveals all three.',
      numQubits: 3,
      inspectQubit: 0,
      grid,
    };
  }

  // Quantum Teleportation (3 qubits)
  const grid = createEmptyGrid(3);
  grid[0][0] = { type: 'X' }; // Prepare payload |1> on q[0]
  grid[1][0] = { type: 'H' }; // Start Bell pair on q[1], q[2]
  grid[1][1] = { type: 'CNOT', targetQubit: 2 };
  grid[0][2] = { type: 'CNOT', targetQubit: 1 };
  grid[0][3] = { type: 'H' };
  grid[0][4] = { type: 'M' };
  grid[1][4] = { type: 'M' };
  grid[1][5] = { type: 'CNOT', targetQubit: 2 }; // Bit-flip recovery transmits |1> cleanly to q[2]
  grid[2][6] = { type: 'M' };
  return {
    id: 'teleportation',
    label: 'Quantum Teleportation',
    description: 'Transfers payload |1⟩ from q[0] onto Bob’s q[2] via shared entanglement—inspect q[2] on the Bloch sphere.',
    numQubits: 3,
    inspectQubit: 2,
    grid,
  };
}

export interface BootcampVerificationResult {
  passed: boolean;
  feedback: string;
}

export type BootcampTrack = 'foundations' | 'advanced';

export interface BootcampModule {
  id: number;
  track: BootcampTrack;
  skillTag: string;
  title: string;
  summary: string;
  duration: string;
  numQubits: number;
  inspectQubit: number;
  testPrompt: string;
  answerSteps: string[];
  answerExplanation: string;
  verifyCircuit: (grid: CircuitGrid, numQubits: number) => BootcampVerificationResult;
  buildGrid: () => CircuitGrid;
}

export interface QuantumSkillDef {
  id: string;
  name: string;
  domain: 'Foundations' | 'Algorithms' | 'Architecture';
  description: string;
  moduleId: number;
}

export const QUANTUM_SKILLS: QuantumSkillDef[] = [
  {
    id: 'superposition',
    name: 'Wave Superposition & Measurement',
    domain: 'Foundations',
    description: 'Rotating |0⟩ onto the Bloch equator and reading Born-rule probability collapses.',
    moduleId: 1,
  },
  {
    id: 'phase-interference',
    name: 'Phase Kickback & Interference',
    domain: 'Foundations',
    description: 'Using Z, S, and T phase shifts with Hadamards for deterministic wave cancellation.',
    moduleId: 2,
  },
  {
    id: 'bell-entanglement',
    name: 'Bell Pairs & Non-Local Correlation',
    domain: 'Foundations',
    description: 'Coupling qubits via CNOT so measurement outcomes lock instantaneously.',
    moduleId: 3,
  },
  {
    id: 'teleportation',
    name: 'Quantum State Teleportation',
    domain: 'Foundations',
    description: 'Transferring unknown payloads across entangled channels without cloning.',
    moduleId: 4,
  },
  {
    id: 'ghz-states',
    name: 'Multi-Qubit GHZ Coherence',
    domain: 'Foundations',
    description: 'Scaling entanglement across 3-qubit registers for N-party correlations.',
    moduleId: 5,
  },
  {
    id: 'deutsch-jozsa',
    name: 'Deutsch-Jozsa Oracle Interference',
    domain: 'Algorithms',
    description: 'Evaluating global function parity in a single quantum query via phase kickback.',
    moduleId: 6,
  },
  {
    id: 'superdense-coding',
    name: 'Superdense Classical Compression',
    domain: 'Algorithms',
    description: 'Encoding two classical bits onto one physical qubit using local Pauli rotations.',
    moduleId: 7,
  },
  {
    id: 'swap-routing',
    name: 'CNOT Decomposition & Qubit Routing',
    domain: 'Architecture',
    description: 'Synthesizing arbitrary state swaps across hardware wires without native SWAP gates.',
    moduleId: 8,
  },
  {
    id: 'error-syndrome',
    name: 'Bit-Flip Quantum Error Syndromes',
    domain: 'Architecture',
    description: 'Protecting logical qubits with redundancy and diagnosing bit-flip decoherence.',
    moduleId: 9,
  },
  {
    id: 'entanglement-swapping',
    name: '4-Qubit Quantum Repeater Networks',
    domain: 'Architecture',
    description: 'Linking non-adjacent nodes into correlated pairs for quantum internet hardware.',
    moduleId: 10,
  },
];

export const BOOTCAMP_MODULES: BootcampModule[] = [
  {
    id: 1,
    track: 'foundations',
    skillTag: 'Wave Superposition',
    title: 'Module 1: Superposition & Hadamard Gates',
    summary: 'Split a deterministic |0⟩ qubit into an equal wave superposition and observe 50/50 collapse across 1,000 shots.',
    duration: '20 min',
    numQubits: 2,
    inspectQubit: 0,
    testPrompt:
      'Task: Put q[0] into equal 50/50 superposition |+⟩ (50% |00⟩ and 50% |10⟩, Bloch x = +1.00) and attach a Measure (M) gate on q[0].',
    answerSteps: [
      '1. Ensure Qubits is set to 2Q.',
      '2. Place a Hadamard (H) gate on q[0] at step t1.',
      '3. Place a Measure (M) gate on q[0] after the H gate (e.g., at step t2 or t3).',
      '4. Click "Verify Solution" to confirm x = +1.00 and 50/50 measurement probabilities.',
    ],
    answerExplanation:
      'The Hadamard gate rotates |0⟩ (north pole, z = +1) 90° onto the equator along the +X axis (|+⟩ = (|0⟩ + |1⟩)/√2). Squaring the amplitude 1/√2 gives exactly 50% probability for |0⟩ and 50% for |1⟩ upon measurement.',
    verifyCircuit: (grid, numQubits) => {
      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const bloch0 = finalSnap.blochVectors[0];
      const hasMeasureOnQ0 = grid[0]?.some((cell) => cell?.type === 'M') ?? false;
      const inPlusState =
        bloch0 && bloch0.x >= 0.94 && Math.abs(bloch0.prob0 - 0.5) < 0.03;

      if (!inPlusState) {
        return {
          passed: false,
          feedback: `Not quite yet: q[0] currently sits at x=${bloch0?.x.toFixed(2) ?? '0.00'}, z=${bloch0?.z.toFixed(2) ?? '1.00'}. Place an H gate on q[0] to rotate it to x = +1.00 (50% |0⟩ / 50% |1⟩).`,
        };
      }
      if (!hasMeasureOnQ0) {
        return {
          passed: false,
          feedback:
            'Superposition achieved (|+⟩), but you still need to attach a Measure (M) gate on q[0] to complete the measurement circuit.',
        };
      }
      return {
        passed: true,
        feedback:
          'Test Passed! q[0] is in equal 50/50 superposition |+⟩ with a measurement gate attached.',
      };
    },
    buildGrid: () => buildPreset('superposition').grid,
  },
  {
    id: 2,
    track: 'foundations',
    skillTag: 'Phase Interference',
    title: 'Module 2: Phase Kickback & Bloch Sphere Rotations',
    summary: 'Rotate state |+⟩ around the Z-axis using S, T, and Z gates, then convert invisible phase into interference with a second H.',
    duration: '25 min',
    numQubits: 2,
    inspectQubit: 0,
    testPrompt:
      'Task: On q[0], enter superposition with H, apply phase rotation(s) (Z, or S+S, or 4×T) to flip |+⟩ to |-⟩, and apply a second H gate so interference flips q[0] deterministically to 100% |1⟩.',
    answerSteps: [
      '1. Place a Hadamard (H) gate on q[0] at step t1 (moves state to |+⟩).',
      '2. Apply a 180° Z-axis phase shift: place Z at t2 (or place S at t2 and S at t3).',
      '3. Place a second Hadamard (H) gate on q[0] after the phase gate.',
      '4. Verify that q[0] lands at the South Pole |1⟩ (z = -1.00, 100% probability on |10⟩).',
    ],
    answerExplanation:
      'Without a phase shift, applying H followed immediately by H cancels back to |0⟩. Inserting Z (or S·S) flips the relative sign of |1⟩ inside superposition from |+⟩ = (|0⟩+|1⟩)/√2 to |-⟩ = (|0⟩−|1⟩)/√2. A second Hadamard maps |-⟩ cleanly to |1⟩ via destructive interference on |0⟩.',
    verifyCircuit: (grid, numQubits) => {
      const q0Row = grid[0] || [];
      const hCount = q0Row.filter((c) => c?.type === 'H').length;
      const phaseCount = q0Row.filter(
        (c) => c?.type === 'Z' || c?.type === 'S' || c?.type === 'T'
      ).length;
      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const bloch0 = finalSnap.blochVectors[0];

      if (hCount < 2 || phaseCount < 1) {
        return {
          passed: false,
          feedback:
            'Use quantum wave interference rather than a direct bit flip: place an H gate, a phase rotation (Z, S, or T), and a second H gate on q[0].',
        };
      }
      if (!bloch0 || bloch0.z > -0.95) {
        return {
          passed: false,
          feedback: `Your total phase rotation has not yet reached 180° (q[0] is at z=${bloch0?.z.toFixed(2) ?? '0.00'}). Remember S=90°, T=45°, Z=180°—combine them to reach z = -1.00 after the second H.`,
        };
      }
      return {
        passed: true,
        feedback:
          'Test Passed! Destructive interference converted your 180° phase rotation into a deterministic |1⟩ outcome.',
      };
    },
    buildGrid: () => {
      const grid = createEmptyGrid(2);
      grid[0][0] = { type: 'H' };
      grid[0][1] = { type: 'S' };
      grid[0][2] = { type: 'S' };
      grid[0][3] = { type: 'H' };
      grid[0][4] = { type: 'M' };
      return grid;
    },
  },
  {
    id: 3,
    track: 'foundations',
    skillTag: 'Bell Entanglement',
    title: 'Module 3: Bell States & Quantum Entanglement',
    summary: 'Pair Hadamard and CNOT gates to lock two qubits together so measuring q[0] instantaneously determines q[1].',
    duration: '25 min',
    numQubits: 2,
    inspectQubit: 0,
    testPrompt:
      'Task: Entangle q[0] and q[1] into a Bell state so |00⟩ and |11⟩ each occur with 50.0% probability and both qubits become maximally entangled (|r| ≈ 0.00).',
    answerSteps: [
      '1. Place a Hadamard (H) gate on q[0] at step t1.',
      '2. Place a CNOT (⊕) gate on q[0] at step t2 targeting q[1] (Control ● on q[0], Target ⊕ on q[1]).',
      '3. Optionally add Measure (M) gates on q[0] and q[1] and test 1,000 shots—only |00⟩ and |11⟩ ever appear!',
    ],
    answerExplanation:
      'First H turns q[0] into (|0⟩+|1⟩)/√2 while q[1] stays |0⟩, creating (|00⟩+|10⟩)/√2. Next, CNOT flips q[1] only when q[0] is |1⟩, transforming |10⟩ into |11⟩ and producing the entangled Bell pair (|00⟩+|11⟩)/√2. Neither qubit now has an independent pure state (Bloch radius |r| = 0).',
    verifyCircuit: (grid, numQubits) => {
      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const p00 =
        finalSnap.probabilities.find((p) => p.label.startsWith('|00'))?.probability ?? 0;
      const p11 =
        finalSnap.probabilities.find((p) => p.label.startsWith('|11'))?.probability ?? 0;
      const b0 = finalSnap.blochVectors[0];
      const b1 = finalSnap.blochVectors[1];

      if (
        Math.abs(p00 - 0.5) > 0.03 ||
        Math.abs(p11 - 0.5) > 0.03 ||
        !b0?.isEntangled ||
        !b1?.isEntangled
      ) {
        return {
          passed: false,
          feedback:
            'Not yet an entangled Bell state. Put q[0] in superposition with H at t1, then place a CNOT gate on q[0] targeting q[1] at t2.',
        };
      }
      return {
        passed: true,
        feedback:
          'Test Passed! |00⟩ and |11⟩ are locked at 50% each with both qubits maximally entangled (|r| = 0.00).',
      };
    },
    buildGrid: () => buildPreset('bell').grid,
  },
  {
    id: 4,
    track: 'foundations',
    skillTag: 'Teleportation Protocol',
    title: 'Module 4: Quantum Teleportation Protocol',
    summary: 'Use an entangled pair and Alice-to-Bob Bell basis transfer to reconstruct an unknown qubit state across wires.',
    duration: '35 min',
    numQubits: 3,
    inspectQubit: 2,
    testPrompt:
      'Task (3Q): Prepare |1⟩ payload on q[0] (X), build a Bell pair on q[1] & q[2] (H + CNOT), run Alice’s transfer (CNOT q[0]→q[1], H on q[0]), measure q[0] & q[1] (M), and apply Bob’s recovery CNOT(q[1]→q[2]) so q[2] arrives cleanly in |1⟩ (z = -1.00).',
    answerSteps: [
      '1. Ensure Qubits is set to 3Q.',
      '2. Step t1: Place X on q[0] (the |1⟩ payload) and H on q[1].',
      '3. Step t2: Place CNOT on q[1] targeting q[2] (creates the shared Bell channel).',
      '4. Step t3–t4: Place CNOT on q[0] targeting q[1], then H on q[0].',
      '5. Step t5: Place Measure (M) gates on q[0] and q[1].',
      '6. Step t6: Place Bob’s recovery CNOT on q[1] targeting q[2] so q[2] receives |1⟩ (z = -1.00).',
    ],
    answerExplanation:
      'Quantum teleportation never copies a qubit directly; instead, q[1] and q[2] share an entangled Bell link. When Alice couples payload q[0] to her half (q[1]) via CNOT and H, the quantum state information shifts across entanglement to Bob’s q[2], where the recovery CNOT restores |1⟩.',
    verifyCircuit: (grid, numQubits) => {
      if (numQubits < 3) {
        return {
          passed: false,
          feedback: 'Switch the circuit register to 3Q (3 qubits) for Quantum Teleportation.',
        };
      }
      const hasXOnQ0 = grid[0]?.some((c) => c?.type === 'X') ?? false;
      const hasHOnQ0 = grid[0]?.some((c) => c?.type === 'H') ?? false;
      const hasHOnQ1 = grid[1]?.some((c) => c?.type === 'H') ?? false;
      const hasMOnQ0 = grid[0]?.some((c) => c?.type === 'M') ?? false;
      const hasMOnQ1 = grid[1]?.some((c) => c?.type === 'M') ?? false;
      const hasCnot0to1 =
        grid[0]?.some((c) => c?.type === 'CNOT' && c.targetQubit === 1) ?? false;
      const cnot1to2Count =
        grid[1]?.filter((c) => c?.type === 'CNOT' && c.targetQubit === 2).length ?? 0;

      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const bloch2 = finalSnap.blochVectors[2];

      if (!hasXOnQ0 || !hasHOnQ1 || cnot1to2Count < 2 || !hasCnot0to1 || !hasHOnQ0) {
        return {
          passed: false,
          feedback:
            'Missing teleportation protocol stages. You need X on q[0], Bell pair (H on q[1] + CNOT q[1]→q[2]), Alice interaction (CNOT q[0]→q[1] + H on q[0]), and Bob’s recovery CNOT(q[1]→q[2]).',
        };
      }
      if (!hasMOnQ0 || !hasMOnQ1) {
        return {
          passed: false,
          feedback:
            'Alice must measure both q[0] and q[1]—place Measure (M) gates on q[0] and q[1].',
        };
      }
      if (!bloch2 || bloch2.z > -0.95) {
        return {
          passed: false,
          feedback: `Bob’s qubit q[2] is currently at z=${bloch2?.z.toFixed(2) ?? '1.00'} instead of |1⟩ (z = -1.00). Check the order of your Bell pair and recovery CNOT(q[1]→q[2]).`,
        };
      }
      return {
        passed: true,
        feedback:
          'Test Passed! Payload |1⟩ was successfully reconstructed on Bob’s qubit q[2] (z = -1.00).',
      };
    },
    buildGrid: () => buildPreset('teleportation').grid,
  },
  {
    id: 5,
    track: 'foundations',
    skillTag: '3-Qubit GHZ Logic',
    title: 'Module 5: Capstone — High School Quantum Projects & Mini-Algorithms',
    summary: 'Build a 3-qubit GHZ multi-particle entangled state and verify genuine quantum correlation on your project portfolio.',
    duration: '40 min',
    numQubits: 3,
    inspectQubit: 0,
    testPrompt:
      'Capstone Task (3Q): Build a 3-qubit GHZ entangled state (|000⟩ + |111⟩)/√2 so |000⟩ and |111⟩ each have 50.0% probability and all three qubits q[0], q[1], q[2] are entangled.',
    answerSteps: [
      '1. Ensure Qubits is set to 3Q.',
      '2. Step t1: Place a Hadamard (H) gate on q[0].',
      '3. Step t2: Place a CNOT gate on q[0] targeting q[1].',
      '4. Step t3: Place a CNOT gate on q[1] targeting q[2] (or q[0] targeting q[2]).',
      '5. Verify that probabilities show 50% |000⟩ and 50% |111⟩ with all three qubits maximally entangled.',
    ],
    answerExplanation:
      'The Greenberger–Horne–Zeilinger (GHZ) state extends 2-qubit Bell entanglement to 3 qubits. H places q[0] in superposition, and two cascading CNOT gates propagate that coherence to q[1] and q[2], yielding (|000⟩ + |111⟩)/√2—where all 3 qubits collapse together every single shot.',
    verifyCircuit: (grid, numQubits) => {
      if (numQubits < 3) {
        return {
          passed: false,
          feedback: 'Switch Qubits to 3Q to build the 3-qubit GHZ Capstone state.',
        };
      }
      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const p000 =
        finalSnap.probabilities.find((p) => p.label.startsWith('|000'))?.probability ?? 0;
      const p111 =
        finalSnap.probabilities.find((p) => p.label.startsWith('|111'))?.probability ?? 0;
      const allEntangled =
        finalSnap.blochVectors[0]?.isEntangled &&
        finalSnap.blochVectors[1]?.isEntangled &&
        finalSnap.blochVectors[2]?.isEntangled;

      if (Math.abs(p000 - 0.5) > 0.03 || Math.abs(p111 - 0.5) > 0.03 || !allEntangled) {
        return {
          passed: false,
          feedback:
            'Not yet a 3-qubit GHZ state. Start with H on q[0], then cascade two CNOT gates so q[0] flips q[1] and q[1] (or q[0]) flips q[2].',
        };
      }
      return {
        passed: true,
        feedback:
          'Capstone Passed! All 3 qubits are locked into the GHZ state (50% |000⟩ / 50% |111⟩).',
      };
    },
    buildGrid: () => {
      const grid = createEmptyGrid(3);
      grid[0][0] = { type: 'H' };
      grid[0][1] = { type: 'CNOT', targetQubit: 1 };
      grid[1][2] = { type: 'CNOT', targetQubit: 2 };
      grid[0][4] = { type: 'M' };
      grid[1][4] = { type: 'M' };
      grid[2][4] = { type: 'M' };
      return grid;
    },
  },
  {
    id: 6,
    track: 'advanced',
    skillTag: 'Deutsch-Jozsa Oracle',
    title: 'Module 6: Deutsch-Jozsa Balanced Oracle Algorithm',
    summary: 'Distinguish a balanced oracle from a constant function in one single query using ancilla phase kickback.',
    duration: '35 min',
    numQubits: 3,
    inspectQubit: 0,
    testPrompt:
      'Advanced Task (3Q): Prepare ancilla q[2] in |-⟩ (X then H), put query wires q[0], q[1] in |+⟩ (H), apply a balanced CNOT oracle (q[0]→q[2] and q[1]→q[2]), then apply final Hadamards on q[0] and q[1] so the query register deterministically reads |11⟩ (z = -1.00 on q[0] and q[1]).',
    answerSteps: [
      '1. Ensure Qubits is set to 3Q.',
      '2. Step t1: Place H on q[0], H on q[1], and X on q[2].',
      '3. Step t2: Place H on q[2] (ancilla is now in |-⟩).',
      '4. Step t3–t4: Place CNOT(q[0]→q[2]) at t3, then CNOT(q[1]→q[2]) at t4 (balanced oracle).',
      '5. Step t5: Place H on q[0] and H on q[1] to convert kicked-back phases into deterministic |11⟩.',
    ],
    answerExplanation:
      'Classical computers need up to 3 evaluations to certify a 2-bit function is balanced vs. constant. By setting ancilla q[2] to |-⟩, each CNOT kicks a -1 phase back onto the control qubit whenever that qubit is |1⟩, flipping q[0] and q[1] from |+⟩ to |-⟩. Final Hadamards deterministically output |11⟩ in one oracle call.',
    verifyCircuit: (grid, numQubits) => {
      if (numQubits < 3) {
        return {
          passed: false,
          feedback: 'Switch Qubits to 3Q to build the 2-query-bit + 1-ancilla Deutsch-Jozsa circuit.',
        };
      }
      const hasXOnQ2 = grid[2]?.some((c) => c?.type === 'X') ?? false;
      const hasHOnQ2 = grid[2]?.some((c) => c?.type === 'H') ?? false;
      const cnot0to2 = grid[0]?.some((c) => c?.type === 'CNOT' && c.targetQubit === 2) ?? false;
      const cnot1to2 = grid[1]?.some((c) => c?.type === 'CNOT' && c.targetQubit === 2) ?? false;
      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const b0 = finalSnap.blochVectors[0];
      const b1 = finalSnap.blochVectors[1];

      if (!hasXOnQ2 || !hasHOnQ2 || !cnot0to2 || !cnot1to2) {
        return {
          passed: false,
          feedback:
            'Build the balanced oracle circuit: prepare q[2] with X + H, place H on q[0] & q[1], add CNOT(q[0]→q[2]) and CNOT(q[1]→q[2]), then finish with H on q[0] & q[1].',
        };
      }
      if (!b0 || !b1 || b0.z > -0.95 || b1.z > -0.95) {
        return {
          passed: false,
          feedback: `Query wires currently sit at q[0] z=${b0?.z.toFixed(2) ?? '0.00'}, q[1] z=${b1?.z.toFixed(2) ?? '0.00'}. Make sure final Hadamards on q[0] & q[1] interfere both into |1⟩ (z = -1.00).`,
        };
      }
      return {
        passed: true,
        feedback:
          'Test Passed! Both query qubits deterministically read |11⟩, certifying a balanced oracle in one quantum query.',
      };
    },
    buildGrid: () => {
      const grid = createEmptyGrid(3);
      grid[0][0] = { type: 'H' };
      grid[1][0] = { type: 'H' };
      grid[2][0] = { type: 'X' };
      grid[2][1] = { type: 'H' };
      grid[0][2] = { type: 'CNOT', targetQubit: 2 };
      grid[1][3] = { type: 'CNOT', targetQubit: 2 };
      grid[0][4] = { type: 'H' };
      grid[1][4] = { type: 'H' };
      grid[0][5] = { type: 'M' };
      grid[1][5] = { type: 'M' };
      return grid;
    },
  },
  {
    id: 7,
    track: 'advanced',
    skillTag: 'Superdense Coding',
    title: 'Module 7: Superdense Coding — 2 Classical Bits in 1 Qubit',
    summary: 'Encode the 2-bit message "11" onto a single shared Bell qubit using local Z and X operations, then decode deterministically.',
    duration: '30 min',
    numQubits: 2,
    inspectQubit: 0,
    testPrompt:
      'Advanced Task (2Q): Create a Bell pair on q[0] & q[1] (H on q[0], CNOT q[0]→q[1]), encode message "11" on q[0] ONLY (using Z and X, or Y—do not place single-qubit gates on q[1]), then decode with CNOT(q[0]→q[1]) followed by H on q[0] to output 100% |11⟩.',
    answerSteps: [
      '1. Ensure Qubits is set to 2Q.',
      '2. Step t1–t2: Create shared Bell pair with H on q[0] (t1) and CNOT(q[0]→q[1]) (t2).',
      '3. Step t3–t4: Alice encodes "11" by touching ONLY q[0]: place Z on q[0] (t3) and X on q[0] (t4).',
      '4. Step t5–t6: Bob decodes with CNOT(q[0]→q[1]) (t5), then H on q[0] (t6), and Measure (M) both.',
    ],
    answerExplanation:
      'Normally one qubit carries at most one classical bit. Sharing an entangled Bell pair changes the rules: Alice applies local Pauli rotations (Z then X, or Y) to her single qubit q[0] alone—transforming |Φ+⟩ into |Ψ−⟩—and Bob recovers all 2 classical bits ("11") with 100% certainty.',
    verifyCircuit: (grid, numQubits) => {
      const q1SingleGates = (grid[1] || []).filter(
        (c) => c && c.type !== 'M' && c.type !== 'CNOT'
      );
      const q0HasHCount = (grid[0] || []).filter((c) => c?.type === 'H').length;
      const cnot0to1Count = (grid[0] || []).filter(
        (c) => c?.type === 'CNOT' && c.targetQubit === 1
      ).length;
      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const p11 =
        finalSnap.probabilities.find((p) => p.label.startsWith('|11'))?.probability ?? 0;

      if (q1SingleGates.length > 0) {
        return {
          passed: false,
          feedback:
            'Keep Alice’s encoding strictly on q[0]! Remove single-qubit gates from q[1] so only entanglement transfers the second bit.',
        };
      }
      if (q0HasHCount < 2 || cnot0to1Count < 2) {
        return {
          passed: false,
          feedback:
            'Include both the Bell encoder (H + CNOT q[0]→q[1]) and Bob’s Bell decoder (CNOT q[0]→q[1] + H) around Alice’s Z & X encoding on q[0].',
        };
      }
      if (p11 < 0.96) {
        return {
          passed: false,
          feedback: `Output probability on |11⟩ is ${(p11 * 100).toFixed(1)}% instead of 100%. Encode "11" with Z and X on q[0] between the two CNOTs.`,
        };
      }
      return {
        passed: true,
        feedback:
          'Test Passed! Superdense coding transmitted 2 classical bits ("11" at 100% probability) by manipulating only q[0].',
      };
    },
    buildGrid: () => {
      const grid = createEmptyGrid(2);
      grid[0][0] = { type: 'H' };
      grid[0][1] = { type: 'CNOT', targetQubit: 1 };
      grid[0][2] = { type: 'Z' };
      grid[0][3] = { type: 'X' };
      grid[0][4] = { type: 'CNOT', targetQubit: 1 };
      grid[0][5] = { type: 'H' };
      grid[0][6] = { type: 'M' };
      grid[1][6] = { type: 'M' };
      return grid;
    },
  },
  {
    id: 8,
    track: 'advanced',
    skillTag: 'CNOT Swap Routing',
    title: 'Module 8: Qubit Routing — Build a SWAP Gate from 3 CNOTs',
    summary: 'Route quantum information across hardware qubits by decomposing a full SWAP operation into three alternating CNOT gates.',
    duration: '30 min',
    numQubits: 2,
    inspectQubit: 1,
    testPrompt:
      'Advanced Task (2Q): Initialize q[0] to |+⟩ (H on q[0]) and q[1] to |1⟩ (X on q[1]) at t1, then swap their states using 3 alternating CNOT gates (q[0]→q[1], q[1]→q[0], q[0]→q[1]) so q[0] finishes in |1⟩ (z = -1.00) and q[1] finishes in |+⟩ (x = +1.00).',
    answerSteps: [
      '1. Ensure Qubits is set to 2Q.',
      '2. Step t1: Place H on q[0] (|+⟩) and X on q[1] (|1⟩).',
      '3. Step t2: Place CNOT on q[0] targeting q[1].',
      '4. Step t3: Place CNOT on q[1] targeting q[0] (click the CNOT cell or place on q[1]—target defaults to q[0]).',
      '5. Step t4: Place CNOT on q[0] targeting q[1] to complete the SWAP!',
    ],
    answerExplanation:
      'Real superconducting quantum processors only connect neighboring qubits with CNOT/CZ gates, not native SWAP. Three alternating CNOT gates (0→1, 1→0, 0→1) cleanly exchange arbitrary superpositions and phase states between two wires without cloning.',
    verifyCircuit: (grid, numQubits) => {
      const cnot0to1 = (grid[0] || []).filter(
        (c) => c?.type === 'CNOT' && c.targetQubit === 1
      ).length;
      const cnot1to0 = (grid[1] || []).filter(
        (c) => c?.type === 'CNOT' && c.targetQubit === 0
      ).length;
      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const b0 = finalSnap.blochVectors[0];
      const b1 = finalSnap.blochVectors[1];

      if (cnot0to1 < 2 || cnot1to0 < 1) {
        return {
          passed: false,
          feedback:
            'Use the 3-CNOT decomposition after preparing q[0]=|+⟩ and q[1]=|1⟩: place CNOT(q[0]→q[1]), CNOT(q[1]→q[0]), and CNOT(q[0]→q[1]).',
        };
      }
      if (!b0 || !b1 || b0.z > -0.95 || b1.x < 0.94) {
        return {
          passed: false,
          feedback: `States have not cleanly swapped yet (q[0] z=${b0?.z.toFixed(2) ?? '0.00'}, q[1] x=${b1?.x.toFixed(2) ?? '0.00'}). Ensure q[0] starts with H, q[1] starts with X, and the 3 alternating CNOTs follow.`,
        };
      }
      return {
        passed: true,
        feedback:
          'Test Passed! Your 3-CNOT router swapped |+⟩ onto q[1] and |1⟩ onto q[0].',
      };
    },
    buildGrid: () => {
      const grid = createEmptyGrid(2);
      grid[0][0] = { type: 'H' };
      grid[1][0] = { type: 'X' };
      grid[0][1] = { type: 'CNOT', targetQubit: 1 };
      grid[1][2] = { type: 'CNOT', targetQubit: 0 };
      grid[0][3] = { type: 'CNOT', targetQubit: 1 };
      grid[0][5] = { type: 'M' };
      grid[1][5] = { type: 'M' };
      return grid;
    },
  },
  {
    id: 9,
    track: 'advanced',
    skillTag: 'Error Syndromes',
    title: 'Module 9: 3-Qubit Bit-Flip Error Syndrome Circuit',
    summary: 'Encode a logical |1⟩ payload across 3 physical wires, inject a hardware bit-flip noise error, and extract the syndrome.',
    duration: '35 min',
    numQubits: 3,
    inspectQubit: 0,
    testPrompt:
      'Advanced Task (3Q): Prepare logical |1⟩ on q[0] (X), encode redundancy onto q[1] & q[2] (CNOT q[0]→q[1], CNOT q[0]→q[2]), inject a simulated bit-flip noise gate X on q[1], then decode parity syndromes (CNOT q[0]→q[1], CNOT q[0]→q[2]) so output reads 100% |110⟩ (payload q[0]=|1⟩ preserved, syndrome q[1]=1 flags wire 1 error).',
    answerSteps: [
      '1. Ensure Qubits is set to 3Q.',
      '2. Step t1: Place X on q[0] (payload |1⟩).',
      '3. Step t2–t3: Encode with CNOT(q[0]→q[1]) at t2 and CNOT(q[0]→q[2]) at t3.',
      '4. Step t4: Inject simulated hardware noise by placing X on q[1].',
      '5. Step t5–t6: Decode syndrome with CNOT(q[0]→q[1]) at t5 and CNOT(q[0]→q[2]) at t6 -> 100% |110⟩.',
    ],
    answerExplanation:
      'Quantum hardware suffers random bit-flip noise, and directly measuring a data qubit destroys superposition. Quantum Error Correction spreads one logical qubit across three physical qubits and uses CNOT parity checks so syndrome bits (q[1], q[2]) = (1, 0) pinpoint which wire errored without collapsing the logical state.',
    verifyCircuit: (grid, numQubits) => {
      if (numQubits < 3) {
        return {
          passed: false,
          feedback: 'Switch Qubits to 3Q for the 3-qubit repetition code syndrome test.',
        };
      }
      const cnot0to1 = (grid[0] || []).filter(
        (c) => c?.type === 'CNOT' && c.targetQubit === 1
      ).length;
      const cnot0to2 = (grid[0] || []).filter(
        (c) => c?.type === 'CNOT' && c.targetQubit === 2
      ).length;
      const noiseOnQ1 = (grid[1] || []).some((c) => c?.type === 'X');
      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const p110 =
        finalSnap.probabilities.find((p) => p.label.startsWith('|110'))?.probability ?? 0;

      if (cnot0to1 < 2 || cnot0to2 < 2 || !noiseOnQ1) {
        return {
          passed: false,
          feedback:
            'Include full encode + noise + syndrome decode: X on q[0], encode CNOTs (0→1, 0→2), noise X on q[1], and syndrome CNOTs (0→1, 0→2).',
        };
      }
      if (p110 < 0.96) {
        return {
          passed: false,
          feedback: `Register currently reads ${(p110 * 100).toFixed(1)}% on |110⟩. Place noise X on q[1] between the encode and syndrome CNOT pairs.`,
        };
      }
      return {
        passed: true,
        feedback:
          'Test Passed! Syndrome |110⟩ cleanly flagged the bit-flip on q[1] while preserving logical q[0] = |1⟩.',
      };
    },
    buildGrid: () => {
      const grid = createEmptyGrid(3);
      grid[0][0] = { type: 'X' };
      grid[0][1] = { type: 'CNOT', targetQubit: 1 };
      grid[0][2] = { type: 'CNOT', targetQubit: 2 };
      grid[1][3] = { type: 'X' };
      grid[0][4] = { type: 'CNOT', targetQubit: 1 };
      grid[0][5] = { type: 'CNOT', targetQubit: 2 };
      grid[0][6] = { type: 'M' };
      grid[1][6] = { type: 'M' };
      grid[2][6] = { type: 'M' };
      return grid;
    },
  },
  {
    id: 10,
    track: 'advanced',
    skillTag: 'Quantum Repeaters',
    title: 'Module 10: 4-Qubit Quantum Repeater (Entanglement Swapping)',
    summary: 'Link outer qubits q[0] and q[3] across a central repeater station without ever placing a direct gate between them.',
    duration: '40 min',
    numQubits: 4,
    inspectQubit: 0,
    testPrompt:
      'Advanced Capstone (4Q): Build two independent Bell pairs on (q[0],q[1]) and (q[2],q[3]), then run a repeater Bell swap across middle wires (CNOT q[1]→q[2], H on q[1], plus recovery CNOT q[2]→q[3]) so distant q[0] and q[3] lock into 100% parity correlation (|0xx0⟩ or |1xx1⟩) with zero direct q[0]–q[3] gates.',
    answerSteps: [
      '1. Ensure Qubits is set to 4Q.',
      '2. Step t1–t2: Create Pair A (H on q[0], CNOT q[0]→q[1]) and Pair B (H on q[2], CNOT q[2]→q[3]).',
      '3. Step t3–t4: At middle repeater (q[1], q[2]), place CNOT(q[1]→q[2]) at t3 and H on q[1] at t4.',
      '4. Step t5: Place recovery CNOT(q[2]→q[3]) so q[0] and q[3] synchronize (100% correlated!).',
    ],
    answerExplanation:
      'Quantum repeaters are the backbone of the future Quantum Internet. Even though q[0] and q[3] never interact directly, swapping entanglement across the central repeater nodes q[1] and q[2] projects distant q[0] and q[3] into a shared correlated quantum link.',
    verifyCircuit: (grid, numQubits) => {
      if (numQubits < 4) {
        return {
          passed: false,
          feedback: 'Switch Qubits to 4Q to build the 4-qubit Quantum Repeater network.',
        };
      }
      const direct0to3 = (grid[0] || []).some(
        (c) => c?.type === 'CNOT' && c.targetQubit === 3
      );
      const direct3to0 = (grid[3] || []).some(
        (c) => c?.type === 'CNOT' && c.targetQubit === 0
      );
      if (direct0to3 || direct3to0) {
        return {
          passed: false,
          feedback:
            'No cheating! q[0] and q[3] must NEVER touch directly—swap entanglement via q[1] and q[2].',
        };
      }
      const hasSwapCnot1to2 = (grid[1] || []).some(
        (c) => c?.type === 'CNOT' && c.targetQubit === 2
      );
      const snaps = evaluateCircuitSteps(grid, numQubits);
      const finalSnap = snaps[snaps.length - 1];
      const b0 = finalSnap.blochVectors[0];
      const b3 = finalSnap.blochVectors[3];

      let correlatedProb = 0;
      for (const p of finalSnap.probabilities) {
        const bits = p.label.replace(/[|⟩]/g, '');
        if (bits.length === 4 && bits[0] === bits[3]) {
          correlatedProb += p.probability;
        }
      }

      if (!hasSwapCnot1to2 || !b0?.isEntangled || !b3?.isEntangled || correlatedProb < 0.96) {
        return {
          passed: false,
          feedback:
            'Outer qubits q[0] and q[3] are not yet locked in entangled repeater correlation. Build two Bell pairs (0→1, 2→3), place middle swap CNOT(q[1]→q[2]) + H on q[1], then CNOT(q[2]→q[3]).',
        };
      }
      return {
        passed: true,
        feedback:
          'Advanced Capstone Passed! Distant q[0] and q[3] are now 100% repeater-correlated via entanglement swapping.',
      };
    },
    buildGrid: () => {
      const grid = createEmptyGrid(4);
      grid[0][0] = { type: 'H' };
      grid[2][0] = { type: 'H' };
      grid[0][1] = { type: 'CNOT', targetQubit: 1 };
      grid[2][1] = { type: 'CNOT', targetQubit: 3 };
      grid[1][2] = { type: 'CNOT', targetQubit: 2 };
      grid[1][3] = { type: 'H' };
      grid[1][4] = { type: 'M' };
      grid[2][4] = { type: 'CNOT', targetQubit: 3 };
      grid[2][5] = { type: 'M' };
      grid[0][6] = { type: 'M' };
      grid[3][6] = { type: 'M' };
      return grid;
    },
  },
];

const VALID_GATE_CODES: Record<string, WorkbenchGateType> = {
  H: 'H',
  X: 'X',
  Y: 'Y',
  Z: 'Z',
  S: 'S',
  T: 'T',
  C: 'CNOT',
  M: 'M',
};

export function encodeCircuitCompact(grid: CircuitGrid, numQubits: number): string {
  const parts: string[] = [];
  for (let q = 0; q < numQubits; q++) {
    for (let s = 0; s < MAX_STEPS; s++) {
      const cell = grid[q]?.[s];
      if (!cell) continue;
      if (cell.type === 'CNOT') {
        const tgt = cell.targetQubit ?? (q + 1 < numQubits ? q + 1 : 0);
        parts.push(`${q}.${s}.C${tgt}`);
      } else {
        parts.push(`${q}.${s}.${cell.type}`);
      }
    }
  }
  return parts.join(',');
}

export function decodeCircuitCompact(
  encoded: string,
  numQubits: number
): CircuitGrid | null {
  const clampedQ = Math.max(2, Math.min(4, numQubits));
  const next = createEmptyGrid(clampedQ, MAX_STEPS);
  const trimmed = encoded.trim();
  if (!trimmed) return next;

  const tokens = trimmed.split(',').filter(Boolean);
  for (const token of tokens) {
    const [qStr, sStr, opStr] = token.split('.');
    const q = Number(qStr);
    const s = Number(sStr);
    if (
      !Number.isInteger(q) ||
      !Number.isInteger(s) ||
      q < 0 ||
      q >= clampedQ ||
      s < 0 ||
      s >= MAX_STEPS ||
      !opStr
    ) {
      continue;
    }

    if (opStr.startsWith('C')) {
      const target = Number(opStr.slice(1));
      const safeTarget =
        Number.isInteger(target) && target >= 0 && target < clampedQ && target !== q
          ? target
          : q + 1 < clampedQ
          ? q + 1
          : 0;
      next[q][s] = { type: 'CNOT', targetQubit: safeTarget };
    } else {
      const gateType = VALID_GATE_CODES[opStr];
      if (gateType && gateType !== 'CNOT') {
        next[q][s] = { type: gateType };
      }
    }
  }

  return next;
}

export function buildShareableCircuitUrl(
  grid: CircuitGrid,
  numQubits: number,
  inspectQubit: number
): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(`${window.location.origin}/studio`);
  url.searchParams.set('q', String(numQubits));
  url.searchParams.set('i', String(inspectQubit));
  url.searchParams.set('c', encodeCircuitCompact(grid, numQubits));
  return url.toString();
}

export function parseShareableCircuitFromUrl(
  search: string,
  hash = ''
): {
  numQubits: number;
  inspectQubit: number;
  grid: CircuitGrid;
} | null {
  const candidates = [search];
  if (hash) {
    const qIdx = hash.indexOf('?');
    if (qIdx >= 0) {
      candidates.push(hash.slice(qIdx));
    } else if (hash.includes('c=')) {
      candidates.push(hash.startsWith('#') ? hash.slice(1) : hash);
    }
  }

  for (const raw of candidates) {
    if (!raw) continue;
    const params = new URLSearchParams(raw);
    if (!params.has('c')) continue;

    const qRaw = Number(params.get('q') || '2');
    const numQubits = Number.isFinite(qRaw) ? Math.max(2, Math.min(4, Math.round(qRaw))) : 2;
    const iRaw = Number(params.get('i') || '0');
    const inspectQubit =
      Number.isFinite(iRaw) && iRaw >= 0 && iRaw < numQubits ? Math.round(iRaw) : 0;
    const grid = decodeCircuitCompact(params.get('c') || '', numQubits);
    if (grid) {
      return { numQubits, inspectQubit, grid };
    }
  }

  return null;
}

/**
 * Estimates how many gate additions remain compared to a module's reference circuit
 * so lab verification can guide learners gently ("2 gates away") instead of harsh failure.
 */
export function evaluateLabWithGentleGuidance(
  mod: BootcampModule,
  grid: CircuitGrid,
  numQubits: number
): BootcampVerificationResult & { gatesAway: number } {
  const baseResult = mod.verifyCircuit(grid, numQubits);
  if (baseResult.passed) {
    return { ...baseResult, gatesAway: 0 };
  }

  if (numQubits < mod.numQubits) {
    return {
      passed: false,
      gatesAway: Math.max(1, mod.numQubits - numQubits),
      feedback: `Almost ready — switch Qubits to ${mod.numQubits}Q above to start this circuit.`,
    };
  }

  const refGrid = mod.buildGrid();
  const buildBag = (g: CircuitGrid, qLimit: number) => {
    const counts: Record<string, number> = {};
    for (let q = 0; q < qLimit; q++) {
      for (let s = 0; s < MAX_STEPS; s++) {
        const cell = g[q]?.[s];
        if (!cell) continue;
        const key =
          cell.type === 'CNOT' ? `${q}:CNOT->${cell.targetQubit ?? 0}` : `${q}:${cell.type}`;
        counts[key] = (counts[key] || 0) + 1;
      }
    }
    return counts;
  };

  const targetCounts = buildBag(refGrid, mod.numQubits);
  const userCounts = buildBag(grid, Math.min(numQubits, mod.numQubits));

  let missingCount = 0;
  const missingLabels: string[] = [];

  Object.entries(targetCounts).forEach(([key, needed]) => {
    const have = userCounts[key] || 0;
    if (have < needed) {
      const diff = needed - have;
      missingCount += diff;
      const [rowStr, op] = key.split(':');
      if (op.startsWith('CNOT->')) {
        missingLabels.push(`CNOT(q[${rowStr}]→q[${op.slice(6)}])`);
      } else {
        missingLabels.push(`${op} on q[${rowStr}]`);
      }
    }
  });

  const gatesAway = Math.max(1, missingCount || 1);
  const unit = gatesAway === 1 ? 'gate' : 'gates';
  const nextHint =
    missingLabels.length > 0
      ? `Try adding ${missingLabels.slice(0, 2).join(', ')}.`
      : baseResult.feedback;

  return {
    passed: false,
    gatesAway,
    feedback: `${gatesAway} ${unit} away — ${nextHint}`,
  };
}

export function gridToOpenQasm(grid: CircuitGrid, numQubits: number): string {
  const lines: string[] = [
    'OPENQASM 2.0;',
    'include "qelib1.inc";',
    `qreg q[${numQubits}];`,
    `creg c[${numQubits}];`,
  ];

  for (let s = 0; s < MAX_STEPS; s++) {
    for (let q = 0; q < numQubits; q++) {
      const cell = grid[q]?.[s];
      if (!cell) continue;
      if (cell.type === 'CNOT') {
        const tgt = cell.targetQubit ?? (q + 1 < numQubits ? q + 1 : 0);
        lines.push(`cx q[${q}],q[${tgt}];`);
      } else if (cell.type === 'M') {
        lines.push(`measure q[${q}] -> c[${q}];`);
      } else {
        lines.push(`${cell.type.toLowerCase()} q[${q}];`);
      }
    }
  }

  return lines.join('\n');
}

export interface CircuitMilestoneInfo {
  id: 'bell' | 'ghz' | 'superposition';
  label: string;
}

export function detectCircuitMilestone(
  grid: CircuitGrid,
  numQubits: number
): CircuitMilestoneInfo | null {
  const hasCnot = grid.some((row) => row.some((c) => c?.type === 'CNOT'));
  const hasH = grid.some((row) => row.some((c) => c?.type === 'H'));
  if (!hasH) return null;

  const snaps = evaluateCircuitSteps(grid, numQubits);
  const finalSnap = snaps[snaps.length - 1];
  if (!finalSnap) return null;

  if (numQubits >= 3 && hasCnot) {
    const pAllZero =
      finalSnap.probabilities.find((p) => p.index === 0)?.probability ?? 0;
    const pAllOne =
      finalSnap.probabilities.find((p) => p.index === (1 << numQubits) - 1)
        ?.probability ?? 0;
    const entangledCount = finalSnap.blochVectors.filter((b) => b.isEntangled).length;
    if (entangledCount >= 3 && pAllZero > 0.45 && pAllOne > 0.45) {
      return { id: 'ghz', label: 'a GHZ state' };
    }
  }

  if (numQubits >= 2 && hasCnot) {
    const b0 = finalSnap.blochVectors[0];
    const b1 = finalSnap.blochVectors[1];
    if (b0?.isEntangled && b1?.isEntangled) {
      return { id: 'bell', label: 'a Bell state' };
    }
  }

  const b0 = finalSnap.blochVectors[0];
  if (b0 && Math.abs(b0.prob0 - 0.5) < 0.03 && Math.abs(b0.prob1 - 0.5) < 0.03) {
    return { id: 'superposition', label: 'a Superposition circuit' };
  }

  return null;
}

export interface ParsedOpenQasmResult {
  numQubits: number;
  grid: CircuitGrid;
  gateCount: number;
  warnings: string[];
}

export interface OpenQasmExample {
  id: string;
  label: string;
  desc: string;
  code: string;
}

export const OPENQASM_EXAMPLES: OpenQasmExample[] = [
  {
    id: 'bell',
    label: 'Bell State (Entanglement)',
    desc: 'Hadamard + CNOT linking q[0] and q[1] into |00⟩ + |11⟩.',
    code: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0],q[1];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];`,
  },
  {
    id: 'superposition',
    label: 'Superposition Coin',
    desc: 'Put q[0] in an equal 50/50 mix of |0⟩ and |1⟩.',
    code: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\ncreg c[2];\nh q[0];\nmeasure q[0] -> c[0];`,
  },
  {
    id: 'ghz',
    label: '3-Qubit GHZ State',
    desc: 'Entangle three qubits so all three collapse together.',
    code: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[3];\ncreg c[3];\nh q[0];\ncx q[0],q[1];\ncx q[1],q[2];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\nmeasure q[2] -> c[2];`,
  },
  {
    id: 'interference',
    label: 'Phase Flip (H-Z-H)',
    desc: 'Cancel |0⟩ amplitude using Z phase interference between H gates.',
    code: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\ncreg c[2];\nh q[0];\nz q[0];\nh q[0];\nmeasure q[0] -> c[0];`,
  },
];

export function parseOpenQasmToGrid(source: string): ParsedOpenQasmResult {
  const warnings: string[] = [];
  const rawLines = source.split(/\r?\n/);

  let requestedQubits = 2;
  let maxReferencedQubit = 0;

  interface ParsedOp {
    type: WorkbenchGateType;
    q: number;
    targetQubit?: number;
  }
  const ops: ParsedOp[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const clean = rawLines[i].replace(/\/\/.*$/, '').trim();
    if (!clean) continue;

    // Ignore headers/declarations cleanly
    if (
      /^OPENQASM\b/i.test(clean) ||
      /^include\b/i.test(clean) ||
      /^creg\b/i.test(clean) ||
      /^barrier\b/i.test(clean)
    ) {
      continue;
    }

    const qregMatch = clean.match(/^qreg\s+[a-zA-Z_]\w*\s*\[\s*(\d+)\s*\]\s*;?$/i);
    if (qregMatch) {
      const n = parseInt(qregMatch[1], 10);
      if (n > 4) {
        warnings.push(`Line ${i + 1}: Studio supports up to 4 qubits; clamped qreg[${n}] to 4.`);
      }
      requestedQubits = Math.max(2, Math.min(4, n));
      continue;
    }

    const singleMatch = clean.match(
      /^(h|x|y|z|s|t)\s+[a-zA-Z_]\w*\s*\[\s*(\d+)\s*\]\s*;?$/i
    );
    if (singleMatch) {
      const gateType = singleMatch[1].toUpperCase() as WorkbenchGateType;
      const q = parseInt(singleMatch[2], 10);
      if (q < 0 || q >= 4) {
        warnings.push(`Line ${i + 1}: Qubit index q[${q}] is outside 0–3 range and was skipped.`);
      } else {
        maxReferencedQubit = Math.max(maxReferencedQubit, q);
        ops.push({ type: gateType, q });
      }
      continue;
    }

    const cxMatch = clean.match(
      /^(?:cx|cnot)\s+[a-zA-Z_]\w*\s*\[\s*(\d+)\s*\]\s*,\s*[a-zA-Z_]\w*\s*\[\s*(\d+)\s*\]\s*;?$/i
    );
    if (cxMatch) {
      const ctrl = parseInt(cxMatch[1], 10);
      const tgt = parseInt(cxMatch[2], 10);
      if (ctrl < 0 || ctrl >= 4 || tgt < 0 || tgt >= 4 || ctrl === tgt) {
        warnings.push(`Line ${i + 1}: Invalid CNOT wires (${ctrl}, ${tgt}) skipped.`);
      } else {
        maxReferencedQubit = Math.max(maxReferencedQubit, ctrl, tgt);
        ops.push({ type: 'CNOT', q: ctrl, targetQubit: tgt });
      }
      continue;
    }

    const measMatch = clean.match(
      /^measure\s+[a-zA-Z_]\w*\s*\[\s*(\d+)\s*\](?:\s*->\s*[a-zA-Z_]\w*\s*\[\s*\d+\s*\])?\s*;?$/i
    );
    if (measMatch) {
      const q = parseInt(measMatch[1], 10);
      if (q >= 0 && q < 4) {
        maxReferencedQubit = Math.max(maxReferencedQubit, q);
        ops.push({ type: 'M', q });
      }
      continue;
    }

    warnings.push(`Line ${i + 1}: Unsupported or unrecognized instruction ("${clean}").`);
  }

  const numQubits = Math.max(2, Math.min(4, Math.max(requestedQubits, maxReferencedQubit + 1)));
  const grid = createEmptyGrid(numQubits, MAX_STEPS);
  const nextStepPerWire = Array.from({ length: numQubits }, () => 0);
  let gateCount = 0;

  for (const op of ops) {
    if (op.type === 'CNOT' && op.targetQubit !== undefined) {
      let col = Math.max(nextStepPerWire[op.q], nextStepPerWire[op.targetQubit]);
      while (col < MAX_STEPS) {
        const ctrlBusy =
          Boolean(grid[op.q][col]) ||
          grid.some((r, idx) => idx !== op.q && r[col]?.type === 'CNOT' && r[col]?.targetQubit === op.q);
        const tgtBusy =
          Boolean(grid[op.targetQubit][col]) ||
          grid.some(
            (r, idx) =>
              idx !== op.targetQubit &&
              r[col]?.type === 'CNOT' &&
              r[col]?.targetQubit === op.targetQubit
          );
        if (!ctrlBusy && !tgtBusy) break;
        col++;
      }
      if (col >= MAX_STEPS) {
        warnings.push(`Circuit exceeded ${MAX_STEPS} visual columns; extra gates were truncated.`);
        break;
      }
      grid[op.q][col] = { type: 'CNOT', targetQubit: op.targetQubit };
      nextStepPerWire[op.q] = col + 1;
      nextStepPerWire[op.targetQubit] = col + 1;
      gateCount++;
    } else {
      let col = nextStepPerWire[op.q];
      while (col < MAX_STEPS) {
        const busy =
          Boolean(grid[op.q][col]) ||
          grid.some((r, idx) => idx !== op.q && r[col]?.type === 'CNOT' && r[col]?.targetQubit === op.q);
        if (!busy) break;
        col++;
      }
      if (col >= MAX_STEPS) {
        warnings.push(`Circuit exceeded ${MAX_STEPS} visual columns; extra gates were truncated.`);
        break;
      }
      grid[op.q][col] = { type: op.type };
      nextStepPerWire[op.q] = col + 1;
      gateCount++;
    }
  }

  return {
    numQubits,
    grid,
    gateCount,
    warnings,
  };
}



