export type GateType = 'H' | 'X' | 'Z' | 'S' | 'M';

export interface Gate {
  id: string;
  type: GateType;
  name: string;
  symbol: string;
  badge: string;
  description: string;
  actionSummary: string;
  matrixFormula: string;
}

export interface QubitState {
  a: number; // Real amplitude for |0>
  b: number; // Real amplitude for |1>
  phaseDeg?: number; // Phase angle in degrees
  prob0: number; // Theoretical probability of measuring |0> (a^2)
  prob1: number; // Theoretical probability of measuring |1> (b^2)
}

export interface SimulationResult {
  shots: number;
  count0: number;
  count1: number;
  percent0: number;
  percent1: number;
  theoreticalProb0: number;
  theoreticalProb1: number;
  individualOutcomes: number[];
  intermediateStates: { gateIndex: number; gate: GateType; state: QubitState }[];
  finalState: QubitState;
}

export interface ReflectionEntry {
  id: string;
  level: number;
  studentId?: string;
  studentName?: string;
  circuitSummary: string;
  shots: number;
  whatDidIDo: string;
  whatHappened: string;
  whyExplanation: string;
  timestamp: number;
  teacherFeedback?: {
    teacherName: string;
    grade: 'proficient' | 'exemplary' | 'needs_revision';
    comment: string;
    timestamp: number;
  };
}

export interface DoubtReply {
  id: string;
  authorName: string;
  authorRole: 'teacher' | 'ai_explainer' | 'student';
  text: string;
  timestamp: number;
  upvotes: number;
}

export interface DoubtComment {
  id: string;
  levelId: number;
  levelTitle: string;
  studentName: string;
  studentClass: string;
  title: string;
  text: string;
  tags: string[];
  upvotes: number;
  timestamp: number;
  isTeacherAnswered: boolean;
  replies: DoubtReply[];
}

export interface CompetencyQuestion {
  id: string;
  levelId: number;
  conceptTag: 'bit' | 'qubit' | 'superposition' | 'gate order' | 'interference' | 'measurement' | 'phase';
  scenario: string;
  question: string;
  options: string[];
  correctIndex: number;
  whyWrongExplanations: string[];
  whyRightExplanation: string;
  keyTakeaway: string;
}

export interface QuizQuestion {
  id: string;
  concept: 'bit' | 'qubit' | 'superposition' | 'gate order' | 'measurement';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VideoItem {
  id: string;
  title: string;
  duration: string;
  speaker: string;
  source: string;
  youtubeId: string;
  youtubeUrl: string;
  tag: 'Core Concept' | 'Visual Experiment' | 'Deep Dive' | 'Lab Walkthrough';
  description: string;
}

export interface HandwrittenNoteData {
  levelId: number;
  title: string;
  subtitle: string;
  dateTag: string;
  studentDoodleSketch: 'coin_vs_qubit' | 'hadamard_split' | 'pauli_axes' | 'interference_waves' | 'coin_game' | 'measurement_collapse' | 'circuit_wire' | 'capstone_mastery';
  formulaBox: { formula: string; explanation: string };
  keyTakeaways: string[];
  teacherMarginTip: string;
  commonTrapAlert: string;
}

export interface VideoExplainerData {
  levelId: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  speakerName: string;
  speakerRole: string;
  youtubeId: string;
  youtubeUrl: string;
  sourceInstitute: string;
  videos: VideoItem[]; // Multiple real videos per topic!
  handwrittenNote: HandwrittenNoteData; // Generated handwritten notes
  visualTimeline: { time: string; title: string; visualDesc: string }[];
  transcript: string[];
  aiSummary: {
    quickTakeaway: string;
    howItWorks: string[];
    commonMisconceptions: { myth: string; reality: string }[];
    examFormulasInPlainEnglish: string[];
  };
}

export interface CourseLevel {
  id: number;
  week: number;
  weekTitle: string;
  title: string;
  shortDesc: string;
  longDesc: string;
  durationMinutes: number;
  xpReward: number;
  gateFocus: GateType[];
  isLockedDefault?: boolean;
}

export interface StudentProfile {
  id: string;
  identifier?: string; // Gmail address or Mobile phone number
  loginType?: 'gmail' | 'phone';
  role: 'student';
  nickname: string;
  schoolClass: string;
  xp: number;
  unlockedLevels: number[];
  completedLevels: number[];
  currentLevel: number;
  hasExplorerBadge: boolean;
  hasMasterBadge: boolean;
  preQuizResult?: {
    score: number;
    total: number;
    answers: Record<string, number>;
    timestamp: number;
  };
  postQuizResult?: {
    score: number;
    total: number;
    answers: Record<string, number>;
    timestamp: number;
  };
  confidenceSurvey?: {
    qubitConfidence: number; // 1-5
    superpositionConfidence: number; // 1-5
    shotsConfidence: number; // 1-5
    timestamp: number;
  };
  reflections: ReflectionEntry[];
  completedCircuitTasks: string[];
  bookmarkedDoubts: string[];
  personalNotebookNotes?: Record<number, string>; // Student's personal handwritten annotations per level
}

export interface TeacherProfile {
  id: string;
  identifier?: string; // Gmail address or Mobile phone number
  loginType?: 'gmail' | 'phone';
  role: 'teacher';
  name: string;
  email: string;
  phone?: string;
  schoolName: string;
  roleTitle: string;
  assignedSections: string[];
}

export interface ClassroomAssignment {
  id: string;
  title: string;
  assignedSection: string;
  targetGoal: string;
  requiredGates: GateType[];
  dueDate: string;
  notes: string;
  createdAt: number;
}

export interface FlashcardItem {
  id: string;
  levelId: number;
  question: string;
  hint: string;
  answer: string;
  concept: string;
}

export interface GlossaryTerm {
  term: string;
  category: 'Fundamentals' | 'Gates' | 'Wave Mechanics' | 'Hardware';
  plainMeaning: string;
  analogy: string;
  mathFormula?: string;
}

export interface RegisteredUserDatabaseEntry {
  id: string;
  emailOrPhone: string;
  name: string;
  role: 'student' | 'teacher';
  schoolClass?: string;
  loginMethod: 'google_sso' | 'gmail_otp' | 'phone_otp';
  verified: boolean;
  verificationCodeUsed?: string;
  registeredAt: number;
  lastActiveAt: number;
  unlockedLevelsCount: number;
  xpEarned: number;
  syncedToAdminSheets: boolean;
  adminSheetsTarget: string; // Master Roster Spreadsheet
}
