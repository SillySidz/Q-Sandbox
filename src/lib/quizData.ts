import { QuizQuestion } from '../types/quantum';

/**
 * The 8-question Pre/Post Quiz used to measure student learning gains before & after the pilot.
 * Each question is strictly mapped to one of the 5 core concepts.
 */
export const PRE_POST_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1_bit',
    concept: 'bit',
    question: 'In a classical computer, what values can a single standard bit hold at any given moment?',
    options: [
      'Only 0 or 1, but never both simultaneously',
      'Both 0 and 1 at the same time',
      'Any number between 0 and 100',
      'Positive and negative fractions together',
    ],
    correctIndex: 0,
    explanation: 'A classical bit is binary—it is physically either in state 0 or 1, just like a light switch that is either OFF or ON.',
  },
  {
    id: 'q2_qubit',
    concept: 'qubit',
    question: 'How is a quantum bit (qubit) fundamentally different from a classical bit before measurement?',
    options: [
      'It can only store numbers greater than 1,000',
      'It can exist in a superposition of both 0 and 1 simultaneously',
      'It never changes value under any conditions',
      'It works without electricity or any physical hardware',
    ],
    correctIndex: 1,
    explanation: 'A qubit can be in a superposition of states |0⟩ and |1⟩, allowing quantum processors to explore multiple computational paths at once.',
  },
  {
    id: 'q3_superposition',
    concept: 'superposition',
    question: 'What is the best everyday analogy for a qubit in superposition?',
    options: [
      'A coin resting flat on a table showing Heads',
      'A coin spinning rapidly on a table before it is stopped',
      'A light switch that is firmly turned OFF',
      'A digital clock displaying 12:00',
    ],
    correctIndex: 1,
    explanation: 'While spinning, a coin is neither strictly Heads nor Tails—it has the potential for both until slapped flat (measured).',
  },
  {
    id: 'q4_measurement',
    concept: 'measurement',
    question: 'What happens physically when an observer measures a qubit in superposition?',
    options: [
      'The qubit remains in superposition forever',
      'The qubit collapses instantly into a definite state: either 0 or 1',
      'The quantum computer automatically restarts',
      'Both 0 and 1 are recorded as the single outcome',
    ],
    correctIndex: 1,
    explanation: 'Measurement forces the quantum wave function to collapse into a single definite classical outcome (|0⟩ or |1⟩).',
  },
  {
    id: 'q5_gate_order',
    concept: 'gate order',
    question: 'What effect does applying a Hadamard (H) gate have on a qubit starting in state |0⟩?',
    options: [
      'It forces the qubit to permanently become 1 with 100% certainty',
      'It creates an equal superposition with a 50% chance of 0 and 50% chance of 1',
      'It erases the qubit from the circuit',
      'It multiplies the qubit by 10',
    ],
    correctIndex: 1,
    explanation: 'The Hadamard (H) gate transforms state |0⟩ into (|0⟩ + |1⟩)/√2, resulting in exactly equal 50% probabilities.',
  },
  {
    id: 'q6_gate_order',
    concept: 'gate order',
    question: 'If a qubit starts in state |0⟩, what is the final state after applying two Pauli-X (NOT) gates in a row?',
    options: [
      'State |1⟩',
      'State |0⟩ (the second X flips it right back)',
      'A 50/50 superposition',
      'An undefined error state',
    ],
    correctIndex: 1,
    explanation: 'X turns |0⟩ into |1⟩, and the next X turns |1⟩ back into |0⟩ (X × X = Identity).',
  },
  {
    id: 'q7_gate_order',
    concept: 'gate order',
    question: 'What happens if you apply two Hadamard (H) gates consecutively (H then H) to state |0⟩?',
    options: [
      'It randomizes the qubit permanently into 50% / 50%',
      'The quantum waves interfere and cancel out, returning cleanly to 100% |0⟩',
      'The state flips to 100% |1⟩',
      'The qubit burns out',
    ],
    correctIndex: 1,
    explanation: 'Because quantum amplitudes can interfere constructively and destructively, H followed by H is the Identity gate! H(H|0⟩) = |0⟩.',
  },
  {
    id: 'q8_measurement',
    concept: 'measurement',
    question: 'If you run an H-gate experiment only 10 times, why might you observe 6 zeros and 4 ones instead of exactly 5 and 5?',
    options: [
      'Because quantum measurement is probabilistic and small sample sizes have random fluctuation',
      'Because the simulator is broken',
      'Because the qubit prefers zero over one',
      'Because the H gate only works on even numbers of shots',
    ],
    correctIndex: 0,
    explanation: 'Like flipping a fair coin 10 times, random statistical variance causes slight deviations. Running 1,000 shots approaches 50.0% closely.',
  },
];

/**
 * Level 1 Check: 3 quick questions. Passing rule: 2 of 3 correct unlocks Level 2.
 */
export const LEVEL_1_CHECK_QUESTIONS = [
  {
    id: 'l1_q1',
    question: 'Can a classical switch on a wall be ON and OFF at the exact same second?',
    options: ['No, it must be either ON or OFF', 'Yes, it can be both anytime', 'Only if the power goes out'],
    correctIndex: 0,
    explanation: 'A classical bit is strictly deterministic: either 0 (OFF) or 1 (ON).',
  },
  {
    id: 'l1_q2',
    question: 'What is the term for a quantum state where a qubit is in a combination of |0⟩ and |1⟩?',
    options: ['Superposition', 'Overclocking', 'Binary division'],
    correctIndex: 0,
    explanation: 'Superposition allows a quantum system to hold combinations of states until measured.',
  },
  {
    id: 'l1_q3',
    question: 'When you take a measurement of a qubit that is in superposition, what do you see?',
    options: [
      'A single definite result (either 0 or 1)',
      'Both 0 and 1 glowing at once on the screen',
      'Nothing, the qubit disappears',
    ],
    correctIndex: 0,
    explanation: 'Measurement forces the quantum superposition to collapse into one single definite outcome.',
  },
];

/**
 * Level 4 Mission: 5 challenge questions.
 */
export const LEVEL_4_CHALLENGE_QUESTIONS = [
  {
    id: 'l4_q1',
    question: 'If you run an H gate experiment with Repeat-Run set to 1 shot, what appears on the result screen?',
    options: [
      'A single outcome: either 100% |0⟩ or 100% |1⟩ for that run',
      'A 50% split bar on that single shot',
      'Half of a qubit',
      'An error message requesting more shots',
    ],
    correctIndex: 0,
    explanation: 'One single measurement must collapse to ONE outcome (0 or 1). The 50/50 probability is visible only across many repeated runs.',
  },
  {
    id: 'l4_q2',
    question: 'Over 100 shots, your circuit shows 51% for |0⟩ and 49% for |1⟩. What is the most likely theoretical probability?',
    options: [
      '50% chance for |0⟩ and 50% chance for |1⟩ (Equal Superposition)',
      '100% chance for |0⟩',
      '75% chance for |0⟩',
      'A broken gate',
    ],
    correctIndex: 0,
    explanation: 'Small statistical variance in 100 shots is completely normal around the true 50% theoretical probability.',
  },
  {
    id: 'l4_q3',
    question: 'Which sequence of gates will guarantee you get outcome |1⟩ every single time starting from |0⟩?',
    options: ['[ X ]', '[ H ]', '[ H ] [ H ]', '[ X ] [ X ]'],
    correctIndex: 0,
    explanation: 'The X gate (quantum NOT) takes |0⟩ directly to |1⟩ with 100% certainty.',
  },
  {
    id: 'l4_q4',
    question: 'Why does applying two Hadamard gates in a row (H then H) produce 100% |0⟩ rather than a 50/50 mix?',
    options: [
      'Quantum interference cancels out the amplitudes of |1⟩ and reinforces |0⟩',
      'The second gate breaks the circuit',
      'The simulator resets automatically',
      'The H gate cannot be used twice',
    ],
    correctIndex: 0,
    explanation: 'Quantum gates are reversible unitary operations. H is its own inverse (H × H = Identity), so constructive and destructive interference restores |0⟩.',
  },
  {
    id: 'l4_q5',
    question: 'Why is testing with 1,000 shots crucial for a quantum scientist or student?',
    options: [
      'It allows the true underlying probability distribution to emerge from random sampling noise',
      'It speeds up the computer processor',
      'Because quantum computers can only run 1,000 times',
      'To prevent the qubit from overheating',
    ],
    correctIndex: 0,
    explanation: 'By the Law of Large Numbers, testing large numbers of shots reveals the true quantum probability model without being misled by random sample noise.',
  },
];

/**
 * 3-Question Confidence Survey (Post-session, from specifications)
 */
export const CONFIDENCE_SURVEY_QUESTIONS = [
  {
    id: 'qubitConfidence',
    question: 'I can explain what a qubit is to a friend or classmate.',
    minLabel: 'Not confident yet',
    maxLabel: 'Extremely confident',
  },
  {
    id: 'superpositionConfidence',
    question: 'I can explain what superposition means in my own words.',
    minLabel: 'Still fuzzy',
    maxLabel: 'Clear and confident',
  },
  {
    id: 'shotsConfidence',
    question: 'I understand why running more shots (10 vs 1,000) gives a clearer probability pattern.',
    minLabel: 'Not clear',
    maxLabel: 'Crystal clear',
  },
];
