import { DoubtComment } from '../types/quantum';

const DOUBTS_STORAGE_KEY = 'q_sandbox_doubts_v1';

export const INITIAL_DOUBTS: DoubtComment[] = [
  {
    id: 'doubt_1',
    levelId: 4,
    levelTitle: 'Level 4: Quantum Wave Interference',
    studentName: 'Aarav Sharma',
    studentClass: 'Class 10-A',
    title: 'Why does [H] followed by [H] give 100% |0⟩ instead of 50% / 50%?',
    text: 'If the first H gate randomizes the qubit into 50% |0⟩ and 50% |1⟩, why wouldn\'t the second H gate just randomize it again? How does the randomness vanish?',
    tags: ['H-Gate', 'Interference', 'Wave Mechanics'],
    upvotes: 14,
    timestamp: Date.now() - 1000 * 60 * 60 * 24 * 2, // 2 days ago
    isTeacherAnswered: true,
    replies: [
      {
        id: 'rep_1',
        authorName: 'Mrs. Sunita Rao (Physics Faculty)',
        authorRole: 'teacher',
        text: 'Great question Aarav! A quantum H gate does not throw physical dice; it performs a mathematical rotation of wave amplitudes. The path leading to |1⟩ from the |0⟩ part has amplitude +1/2, but the path leading to |1⟩ from the |1⟩ part has amplitude -1/2. Because (+1/2) + (-1/2) = 0, the probability for |1⟩ cancels out completely! This is destructive interference.',
        timestamp: Date.now() - 1000 * 60 * 60 * 20,
        upvotes: 21,
      },
      {
        id: 'rep_2',
        authorName: 'AI Teacher Explainer (on behalf of Mrs. Sunita Rao)',
        authorRole: 'ai_explainer',
        text: 'Intuition Check for Class 10: Think of noise-cancelling headphones. They don\'t add more silence; they generate an opposite sound wave that subtracts the background noise to zero. That is exactly what the second H gate does to the |1⟩ amplitude wave in your circuit!',
        timestamp: Date.now() - 1000 * 60 * 60 * 18,
        upvotes: 15,
      },
      {
        id: 'rep_3',
        authorName: 'Maya Patel',
        authorRole: 'student',
        text: 'I tested this in the Level 3 lab with 1,000 shots and every single shot was 0! It blew my mind!',
        timestamp: Date.now() - 1000 * 60 * 60 * 12,
        upvotes: 8,
      },
    ],
  },
  {
    id: 'doubt_2',
    levelId: 2,
    levelTitle: 'Level 2: The Superposition Experiment',
    studentName: 'Rohan Verma',
    studentClass: 'Class 10-B',
    title: 'When I ran 10 shots on the H gate, I got 7 zeros and 3 ones. Is the gate biased?',
    text: 'The lesson says the Hadamard gate gives 50% 0 and 50% 1. Why did my simulation show 70% and 30%? Did my browser calculate wrong?',
    tags: ['Sampling', 'Law of Large Numbers', 'Level 2'],
    upvotes: 9,
    timestamp: Date.now() - 1000 * 60 * 60 * 14,
    isTeacherAnswered: true,
    replies: [
      {
        id: 'rep_4',
        authorName: 'Mr. Rajesh Nair (Science Faculty)',
        authorRole: 'teacher',
        text: 'Hi Rohan! Think of flipping an ordinary fair coin 10 times. You will often get 7 Heads and 3 Tails just by statistical chance. The math model is strictly 50/50, but with only 10 physical shots, random sample variance is high. Click the "1,000 Runs" button in your lab and watch what happens—the bars will settle right around 50%!',
        timestamp: Date.now() - 1000 * 60 * 60 * 8,
        upvotes: 16,
      },
      {
        id: 'rep_4_ai',
        authorName: 'AI Teacher Explainer (Class 10 Physics Support)',
        authorRole: 'ai_explainer',
        text: 'Lab Tip: Each shot is a single measurement collapse. Single shots MUST be an integer (0 or 1). Only over 100 or 1,000 runs does the Law of Large Numbers smooth out sample variance into the true 50% theoretical distribution.',
        timestamp: Date.now() - 1000 * 60 * 60 * 7,
        upvotes: 11,
      },
    ],
  },
  {
    id: 'doubt_3',
    levelId: 3,
    levelTitle: 'Level 3: Pauli-X & Pauli-Z Gates',
    studentName: 'Sneha Kulkarni',
    studentClass: 'Class 10-C',
    title: 'What is the point of the Pauli-Z gate if standard measurement shows 50/50 either way?',
    text: 'When I apply Z to (|0⟩+|1⟩)/√2, it becomes (|0⟩-|1⟩)/√2. But when I measure it with the M gate, it still shows 50% 0 and 50% 1. Why does the minus sign matter if measuring squares it away?',
    tags: ['Phase', 'Pauli-Z', 'Measurement'],
    upvotes: 18,
    timestamp: Date.now() - 1000 * 60 * 60 * 6,
    isTeacherAnswered: true,
    replies: [
      {
        id: 'rep_5',
        authorName: 'Dr. Meera Swaminathan (Quantum Mentor)',
        authorRole: 'teacher',
        text: 'Sneha, you have hit upon the fundamental secret of quantum algorithms! While standard measurement is blind to relative phase, other gates are NOT blind to it. Try this experiment in Level 7: put [H][Z][H]. Because of that minus sign, the second H will turn the state into 100% |1⟩ instead of |0⟩! Phase controls which direction interference takes place.',
        timestamp: Date.now() - 1000 * 60 * 60 * 3,
        upvotes: 24,
      },
      {
        id: 'rep_5_ai',
        authorName: 'AI Teacher Explainer (on behalf of Dr. Meera Swaminathan)',
        authorRole: 'ai_explainer',
        text: 'Formula Insight: Measurement only sees |b|², squaring away (-1/√2)² to positive +1/2. But inside the quantum wire, that -1 factor creates destructive cancellation against future gates!',
        timestamp: Date.now() - 1000 * 60 * 60 * 2,
        upvotes: 19,
      },
    ],
  },
  {
    id: 'doubt_4',
    levelId: 1,
    levelTitle: 'Level 1: Classical Bits vs Quantum Qubits',
    studentName: 'Devansh Reddy',
    studentClass: 'Class 10-B',
    title: 'Why can\'t we just take a peek at the qubit while it is spinning in superposition?',
    text: 'If the coin is spinning on the table, I can see it spinning with my eyes without touching it. Why does looking at a quantum qubit destroy it?',
    tags: ['Measurement', 'Observer Effect', 'Level 1'],
    upvotes: 12,
    timestamp: Date.now() - 1000 * 60 * 60 * 4,
    isTeacherAnswered: true,
    replies: [
      {
        id: 'rep_6_ai',
        authorName: 'AI Teacher Explainer (on behalf of Mrs. Sunita Rao)',
        authorRole: 'ai_explainer',
        text: 'Great intuition, Devansh! In the everyday world, seeing an object uses trillions of ambient photons that are too tiny to disturb a heavy coin. But a qubit is a SINGLE photon or electron! To "see" it, a detector must bounce energy off that single particle. That energy transfer forcefully collapses the delicate superposition to a definite state (0 or 1). Measurement is never passive at the quantum scale.',
        timestamp: Date.now() - 1000 * 60 * 60 * 3,
        upvotes: 17,
      },
    ],
  },
];

export function loadDoubts(): DoubtComment[] {
  if (typeof window === 'undefined') return INITIAL_DOUBTS;
  try {
    const raw = localStorage.getItem(DOUBTS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to load doubts', err);
  }
  return INITIAL_DOUBTS;
}

export function saveDoubts(doubts: DoubtComment[]): void {
  try {
    localStorage.setItem(DOUBTS_STORAGE_KEY, JSON.stringify(doubts));
  } catch (err) {
    console.error('Failed to save doubts', err);
  }
}
