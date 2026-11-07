import { Gate, GateType, QubitState, SimulationResult } from '../types/quantum';

const SQRT2 = Math.SQRT2;

/**
 * Calculates next quantum state amplitude after applying a given gate.
 * Single-qubit state: |psi> = a|0> + b|1>
 */
export function applyGate(state: QubitState, gate: GateType): QubitState {
  let { a, b, phaseDeg = 0 } = state;

  switch (gate) {
    case 'X': // Pauli-X (NOT gate): swaps a and b
      return {
        a: b,
        b: a,
        phaseDeg,
        prob0: Math.max(0, Math.min(1, Math.round(b * b * 1000) / 1000)),
        prob1: Math.max(0, Math.min(1, Math.round(a * a * 1000) / 1000)),
      };

    case 'Z': // Pauli-Z (Phase-flip gate): |0> -> |0>, |1> -> -|1>
      return {
        a,
        b: -b,
        phaseDeg: (phaseDeg + 180) % 360,
        prob0: Math.max(0, Math.min(1, Math.round(a * a * 1000) / 1000)),
        prob1: Math.max(0, Math.min(1, Math.round(b * b * 1000) / 1000)),
      };

    case 'S': // Phase Gate: adds 90 degree phase to |1>
      return {
        a,
        b,
        phaseDeg: (phaseDeg + 90) % 360,
        prob0: Math.max(0, Math.min(1, Math.round(a * a * 1000) / 1000)),
        prob1: Math.max(0, Math.min(1, Math.round(b * b * 1000) / 1000)),
      };

    case 'H': // Hadamard gate: (a+b)/sqrt(2), (a-b)/sqrt(2)
      {
        const newA = (a + b) / SQRT2;
        const newB = (a - b) / SQRT2;
        const cleanA = Math.abs(newA) < 1e-7 ? 0 : newA;
        const cleanB = Math.abs(newB) < 1e-7 ? 0 : newB;
        const p0 = Math.max(0, Math.min(1, cleanA * cleanA));
        const p1 = Math.max(0, Math.min(1, cleanB * cleanB));
        return {
          a: cleanA,
          b: cleanB,
          phaseDeg: cleanB < 0 ? 180 : 0,
          prob0: Math.round(p0 * 1000) / 1000,
          prob1: Math.round(p1 * 1000) / 1000,
        };
      }

    case 'M': // Measurement gate retains probability projection
    default:
      return {
        a,
        b,
        phaseDeg,
        prob0: Math.max(0, Math.min(1, Math.round(a * a * 1000) / 1000)),
        prob1: Math.max(0, Math.min(1, Math.round(b * b * 1000) / 1000)),
      };
  }
}

/**
 * Runs a circuit array of gates on initial state |0>
 * and samples N shots according to the quantum measurement probabilities.
 */
export function runSimulation(circuit: GateType[], shots: number = 100): SimulationResult {
  let currentState: QubitState = {
    a: 1,
    b: 0,
    phaseDeg: 0,
    prob0: 1,
    prob1: 0,
  };

  const intermediateStates: { gateIndex: number; gate: GateType; state: QubitState }[] = [];

  for (let i = 0; i < circuit.length; i++) {
    const gate = circuit[i];
    currentState = applyGate(currentState, gate);
    intermediateStates.push({
      gateIndex: i,
      gate,
      state: { ...currentState },
    });
  }

  const p0 = currentState.prob0;
  let count0 = 0;
  let count1 = 0;
  const individualOutcomes: number[] = [];

  // Sample measurement outcomes
  for (let s = 0; s < shots; s++) {
    const rand = Math.random();
    const outcome = rand < p0 ? 0 : 1;
    if (outcome === 0) count0++;
    else count1++;

    if (s < 120) {
      individualOutcomes.push(outcome);
    }
  }

  const percent0 = shots > 0 ? Math.round((count0 / shots) * 1000) / 10 : 0;
  const percent1 = shots > 0 ? Math.round((count1 / shots) * 1000) / 10 : 0;

  return {
    shots,
    count0,
    count1,
    percent0,
    percent1,
    theoreticalProb0: p0,
    theoreticalProb1: currentState.prob1,
    individualOutcomes,
    intermediateStates,
    finalState: currentState,
  };
}

export const AVAILABLE_GATES: Gate[] = [
  {
    id: 'gate_h',
    type: 'H',
    name: 'Hadamard Gate',
    symbol: 'H',
    badge: 'Superposition',
    description: 'Creates an equal superposition. Turns |0⟩ into (|0⟩ + |1⟩)/√2 (50% / 50%).',
    actionSummary: 'Places qubit into equal 50/50 superposition',
    matrixFormula: 'H = 1/√2 [[1, 1], [1, -1]]',
  },
  {
    id: 'gate_x',
    type: 'X',
    name: 'Pauli-X Gate',
    symbol: 'X',
    badge: 'Bit Flip (NOT)',
    description: 'Quantum NOT gate. Flips |0⟩ to |1⟩, or |1⟩ to |0⟩ with 100% certainty.',
    actionSummary: 'Inverts qubit state from 0 to 1, or 1 to 0',
    matrixFormula: 'X = [[0, 1], [1, 0]]',
  },
  {
    id: 'gate_z',
    type: 'Z',
    name: 'Pauli-Z Gate',
    symbol: 'Z',
    badge: 'Phase Flip',
    description: 'Flips the sign of state |1⟩ while keeping |0⟩ unchanged. Essential for quantum interference.',
    actionSummary: 'Leaves |0⟩ alone, adds 180° phase flip (-1) to |1⟩',
    matrixFormula: 'Z = [[1, 0], [0, -1]]',
  },
  {
    id: 'gate_s',
    type: 'S',
    name: 'Phase Gate (S)',
    symbol: 'S',
    badge: 'Quarter Phase',
    description: 'Quarter phase gate (√Z). Rotates state |1⟩ by 90° (π/2 radians).',
    actionSummary: 'Rotates quantum phase by +90°',
    matrixFormula: 'S = [[1, 0], [0, i]]',
  },
  {
    id: 'gate_m',
    type: 'M',
    name: 'Measure Gate',
    symbol: 'M',
    badge: 'Observation',
    description: 'Observes the qubit, causing the quantum wave to collapse into a classical 0 or 1.',
    actionSummary: 'Projects wave function into definite classical bit',
    matrixFormula: 'Projection: P(0)=|a|², P(1)=|b|²',
  },
];
