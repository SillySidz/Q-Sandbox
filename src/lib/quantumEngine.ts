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
  shortRole: string;
  matrixHint: string;
  accentClass: string;
}

export const WORKBENCH_GATES: GateDefinition[] = [
  {
    type: 'H',
    symbol: 'H',
    name: 'Hadamard',
    shortRole: 'Creates 50/50 superposition',
    matrixHint: '1/√2 [[1, 1], [1, -1]]',
    accentClass: 'border-[#457B9D]/40 bg-[#A8DADC]/35 text-[#1D3557] hover:border-[#457B9D]',
  },
  {
    type: 'X',
    symbol: 'X',
    name: 'Pauli-X',
    shortRole: 'Quantum NOT bit flip',
    matrixHint: '[[0, 1], [1, 0]]',
    accentClass: 'border-[#1D3557]/30 bg-[#1D3557]/10 text-[#1D3557] hover:border-[#1D3557]',
  },
  {
    type: 'Y',
    symbol: 'Y',
    name: 'Pauli-Y',
    shortRole: 'Bit + phase rotation',
    matrixHint: '[[0, -i], [i, 0]]',
    accentClass: 'border-[#457B9D]/45 bg-[#457B9D]/15 text-[#1D3557] hover:border-[#457B9D]',
  },
  {
    type: 'Z',
    symbol: 'Z',
    name: 'Pauli-Z',
    shortRole: '180° phase flip on |1⟩',
    matrixHint: '[[1, 0], [0, -1]]',
    accentClass: 'border-[#457B9D]/40 bg-[#A8DADC]/25 text-[#1D3557] hover:border-[#457B9D]',
  },
  {
    type: 'S',
    symbol: 'S',
    name: 'Phase (S)',
    shortRole: '90° Z-axis rotation',
    matrixHint: '[[1, 0], [0, i]]',
    accentClass: 'border-[#457B9D]/35 bg-[#E7F4F4] text-[#1D3557] hover:border-[#457B9D]',
  },
  {
    type: 'T',
    symbol: 'T',
    name: 'π/8 Gate (T)',
    shortRole: '45° Z-axis phase shift',
    matrixHint: '[[1, 0], [0, e^(iπ/4)]]',
    accentClass: 'border-[#457B9D]/35 bg-[#E7F4F4] text-[#1D3557] hover:border-[#457B9D]',
  },
  {
    type: 'CNOT',
    symbol: '⊕',
    name: 'CNOT',
    shortRole: 'Entangles control & target',
    matrixHint: 'Control ● flips Target ⊕',
    accentClass: 'border-[#1D3557]/40 bg-[#457B9D] text-white hover:bg-[#1D3557]',
  },
  {
    type: 'M',
    symbol: 'M',
    name: 'Measure',
    shortRole: 'Collapses qubit to 0 or 1',
    matrixHint: 'Projects onto |0⟩ / |1⟩',
    accentClass: 'border-[#E63946]/35 bg-[#E63946]/8 text-[#1D3557] hover:border-[#E63946]/60',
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

export function buildPreset(presetId: 'superposition' | 'bell' | 'teleportation'): CircuitPreset {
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

export interface BootcampModule {
  id: number;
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

export const BOOTCAMP_MODULES: BootcampModule[] = [
  {
    id: 1,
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
];
