export type PageId =
  | 'home'
  | 'basics'
  | 'simulator'
  | 'bootcamp'
  | 'lessons'
  | 'schools'
  | 'guides'
  | 'careers'
  | 'about';

export interface BreadcrumbItem {
  label: string;
  path: string;
}

export interface RouteConfig {
  id: PageId;
  canonicalPath: string;
  aliases: string[];
  navLabel: string;
  title: string;
  description: string;
  keywords: string;
  breadcrumbs: BreadcrumbItem[];
}

export const SITE_ORIGIN = 'https://q-sandbox.vercel.app';

export const ROUTES: RouteConfig[] = [
  {
    id: 'home',
    canonicalPath: '/',
    aliases: ['/'],
    navLabel: 'Home',
    title: 'QSandbox (Q-Sandbox) — Free Online Quantum Circuit Simulator for Students',
    description:
      'QSandbox (Q-Sandbox) is a free online quantum circuit simulator and visual quantum circuit drawer built for high school students and schools. Drag, drop, and simulate qubits live with zero install.',
    keywords:
      'QSandbox, Q-Sandbox, online quantum circuit simulator, quantum circuit drawer online, learn quantum computing without coding, quantum computing lab for CBSE students, free quantum computing bootcamp for students',
    breadcrumbs: [{ label: 'Home', path: '/' }],
  },
  {
    id: 'basics',
    canonicalPath: '/basics/quantum-from-zero',
    aliases: ['/basics', '/basics/quantum-from-zero', '/level-1', '/beginners'],
    navLabel: 'Level 1 Basics',
    title: 'Level 1: Quantum Computing for Complete Beginners (From Zero) | QSandbox',
    description:
      'Never heard of quantum computing? Learn qubits, superposition, wave interference, entanglement, and how quantum circuits work from scratch using interactive visual toys.',
    keywords:
      'quantum computing for complete beginners, what is a qubit simple explanation, learn quantum computing without coding, superposition and entanglement for beginners',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Level 1: Basics', path: '/basics' },
      { label: 'Quantum From Zero', path: '/basics/quantum-from-zero' },
    ],
  },
  {
    id: 'simulator',
    canonicalPath: '/simulator/quantum-circuit-drawer',
    aliases: ['/simulator', '/simulator/quantum-circuit-drawer'],
    navLabel: 'Circuit Drawer',
    title: 'Level 2: Online Quantum Circuit Simulator & Drawer | QSandbox',
    description:
      'Use our free online quantum circuit simulator and quantum circuit drawer online to build 2-to-4 qubit circuits, inspect 3D Bloch spheres, and run 1,000 Monte Carlo shots.',
    keywords:
      'online quantum circuit simulator, quantum circuit drawer online, free quantum circuit builder, visual quantum simulator no install',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Level 2: Simulator', path: '/simulator' },
      { label: 'Quantum Circuit Drawer', path: '/simulator/quantum-circuit-drawer' },
    ],
  },
  {
    id: 'bootcamp',
    canonicalPath: '/bootcamp/self-paced-quantum-labs',
    aliases: ['/bootcamp', '/bootcamp/self-paced-quantum-labs'],
    navLabel: 'Levels 2–3 Labs',
    title: 'Levels 2–3: Free 10-Lab Quantum Computing Bootcamp & Skills Track | QSandbox',
    description:
      'Progress from Level 2 Core Foundations (Labs 1–5) into Level 3 Advanced Algorithms & Error Correction (Labs 6–10) to earn verified Device Credential Certificates.',
    keywords:
      'free quantum computing bootcamp for students, advanced quantum algorithms labs, high school quantum projects, quantum computing certification for teens',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Levels 2–3 Labs', path: '/bootcamp' },
      { label: 'Self-Paced Quantum Labs', path: '/bootcamp/self-paced-quantum-labs' },
    ],
  },
  {
    id: 'lessons',
    canonicalPath: '/lessons/quantum-video-masterclass',
    aliases: ['/lessons', '/lessons/quantum-video-masterclass', '/videos'],
    navLabel: 'Videos',
    title: 'Learn Quantum Computing Without Coding — Video Masterclass | QSandbox',
    description:
      'Learn quantum computing without coding through 24 curated video lessons, ruled handwritten notes, timestamps, and visual concept summaries across 8 structured levels.',
    keywords:
      'learn quantum computing without coding, quantum computing video lessons, CBSE physics quantum notes',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Lessons', path: '/lessons' },
      { label: 'Quantum Video Masterclass', path: '/lessons/quantum-video-masterclass' },
    ],
  },
  {
    id: 'schools',
    canonicalPath: '/schools/cbse-quantum-computing-lab',
    aliases: ['/schools', '/schools/cbse-quantum-computing-lab'],
    navLabel: 'CBSE Lab',
    title: 'Quantum Computing Lab for CBSE Students & Schools | QSandbox',
    description:
      'Deploy a turnkey quantum computing lab for CBSE students from Class 9 to 12. Run 45-minute classroom workshops in any browser with zero Python setup or cloud queues.',
    keywords:
      'quantum computing lab for CBSE students, quantum computing for schools, quantum computing for high school students',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Schools', path: '/schools' },
      { label: 'CBSE Quantum Computing Lab', path: '/schools/cbse-quantum-computing-lab' },
    ],
  },
  {
    id: 'guides',
    canonicalPath: '/guides/post-ai-bubble-quantum-careers',
    aliases: ['/guides', '/guides/post-ai-bubble-quantum-careers', '/post-ai'],
    navLabel: 'Post-AI',
    title: 'As the AI Bubble Cools: Quantum Computing Career Guide | QSandbox',
    description:
      'Explore future tech skills after the AI bubble. Discover why smart high schoolers are building probabilistic intuition and quantum logic before college.',
    keywords:
      'future tech skills after AI bubble, quantum computing vs AI career, deep tech skills for high school students',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Guides', path: '/guides' },
      { label: 'Post-AI Bubble Quantum Careers', path: '/guides/post-ai-bubble-quantum-careers' },
    ],
  },
  {
    id: 'careers',
    canonicalPath: '/careers/quantum-computing-futures',
    aliases: ['/careers', '/careers/quantum-computing-futures', '/newsletter'],
    navLabel: 'Careers',
    title: 'Level 3: Future Careers in Quantum Mechanics & Quantum Computing + Newsletter | QSandbox',
    description:
      'Unlock the complete roadmap of future careers in quantum mechanics, quantum algorithms, hardware engineering, and cryptography—plus subscribe to creator newsletter dispatches.',
    keywords:
      'careers in quantum computing, quantum mechanics careers for students, quantum engineering roadmap, quantum computing newsletter',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Careers', path: '/careers' },
      { label: 'Quantum Computing Futures', path: '/careers/quantum-computing-futures' },
    ],
  },
  {
    id: 'about',
    canonicalPath: '/about/bpk-siddharth',
    aliases: ['/about', '/about/bpk-siddharth', '/founder'],
    navLabel: 'About Me',
    title: 'About B.P.K. Siddharth — Founder of Q-Sandbox | QSandbox',
    description:
      'Meet B.P.K. Siddharth, Founder of Q-Sandbox. Connect on LinkedIn, follow @asidic.mp3 on Instagram, and explore how Q-Sandbox brings visual quantum computing to students.',
    keywords:
      'B.P.K. Siddharth, Q-Sandbox founder, siddharth-bpk linkedin, asidic.mp3, quantum education founder',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'About Me', path: '/about' },
      { label: 'B.P.K. Siddharth', path: '/about/bpk-siddharth' },
    ],
  },
];

export function normalizeAppPath(rawPath: string): string {
  // Replace accidental backslashes with standard URL slashes and trim trailing slashes
  const forward = rawPath.replace(/\\+/g, '/').split('?')[0].split('#')[0];
  if (!forward || forward === '/') return '/';
  const cleaned = forward.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned.toLowerCase() : `/${cleaned.toLowerCase()}`;
}

export function resolveRoute(rawPath: string): RouteConfig {
  const path = normalizeAppPath(rawPath);
  const found = ROUTES.find((r) => r.aliases.includes(path));
  return found || ROUTES[0];
}

export interface KeywordSnippet {
  keyword: string;
  headline: string;
  summary: string;
  targetPath: string;
  displayUrl: string;
}

export const KEYWORD_SNIPPETS: KeywordSnippet[] = [
  {
    keyword: 'online quantum circuit simulator',
    headline: 'Online Quantum Circuit Simulator',
    summary:
      'Run a real-time 2-to-4 qubit statevector engine directly in your browser. Inspect live amplitudes, watch 3D Bloch sphere rotations, and execute 1,000 Monte Carlo measurement shots with zero software setup.',
    targetPath: '/simulator/quantum-circuit-drawer',
    displayUrl: 'q-sandbox.vercel.app/simulator/quantum-circuit-drawer',
  },
  {
    keyword: 'quantum circuit drawer online',
    headline: 'Quantum Circuit Drawer Online',
    summary:
      'Drag and drop Hadamard, Pauli-X/Y/Z, S, T, CNOT, and Measure gates onto interactive qubit wires. Step gate-by-gate forward or backward to observe wave interference and Bell entanglement.',
    targetPath: '/simulator/quantum-circuit-drawer',
    displayUrl: 'q-sandbox.vercel.app/simulator/quantum-circuit-drawer',
  },
  {
    keyword: 'learn quantum computing without coding',
    headline: 'Learn Quantum Computing Without Coding',
    summary:
      'Build deep physics intuition before writing a single line of Python or Qiskit. Pair visual gate experiments with 24 curated video lessons, ruled notebook summaries, and clear concept breakdowns.',
    targetPath: '/lessons/quantum-video-masterclass',
    displayUrl: 'q-sandbox.vercel.app/lessons/quantum-video-masterclass',
  },
  {
    keyword: 'quantum computing lab for CBSE students',
    headline: 'Quantum Computing Lab for CBSE Students',
    summary:
      'Launch a classroom-ready quantum computing workshop for Class 9 to 12 on any school Chromebook or PC. Every session builds directly on probability, waves, and binary logic with zero cloud queues.',
    targetPath: '/schools/cbse-quantum-computing-lab',
    displayUrl: 'q-sandbox.vercel.app/schools/cbse-quantum-computing-lab',
  },
  {
    keyword: 'free quantum computing bootcamp for students',
    headline: 'Free Quantum Computing Bootcamp for Students',
    summary:
      'Complete five verified hands-on circuit tests—from superposition to 3-qubit GHZ algorithms—using built-in explanations if you get stuck, and unlock a Device Credential Certificate for college portfolios.',
    targetPath: '/bootcamp/self-paced-quantum-labs',
    displayUrl: 'q-sandbox.vercel.app/bootcamp/self-paced-quantum-labs',
  },
];
