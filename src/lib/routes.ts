export type TopicGuideSlug =
  | 'what-is-a-qubit'
  | 'superposition-explained'
  | 'quantum-computing-for-beginners'
  | 'quantum-computing-for-schools'
  | 'online-quantum-circuit-simulator'
  | 'quantum-computing-project-ideas';

export type PageId =
  | 'home'
  | 'basics'
  | 'studio'
  | 'labs'
  | 'learn'
  | 'schools'
  | 'careers'
  | 'about'
  | 'profile'
  | TopicGuideSlug
  | 'tools'
  | 'quantum-password-checker'
  | 'openqasm-visualizer'
  | 'accessibility'
  | 'notFound';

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
  indexable?: boolean;
}

export const SITE_ORIGIN = 'https://qsandbox.in';

export const BRAND_NAME = 'QSandbox';
export const BRAND_ALT_NAME = 'Q-Sandbox';
export const SOCIAL_SAME_AS = [
  'https://www.linkedin.com/in/siddharth-bpk',
  'https://www.instagram.com/qsandbox.in/',
];

export const ROUTES: RouteConfig[] = [
  {
    id: 'home',
    canonicalPath: '/',
    aliases: ['/'],
    navLabel: 'Home',
    title: 'QSandbox — Free Quantum Circuit Simulator for Students',
    description:
      'Build and simulate quantum circuits in your browser with a live Bloch sphere and measurement probabilities. Free, visual, and beginner-friendly. No install.',
    keywords:
      'QSandbox, Q-Sandbox, free quantum circuit simulator, learn quantum computing from zero, quantum computing for CBSE students',
    breadcrumbs: [{ label: 'Home', path: '/' }],
    indexable: true,
  },
  {
    id: 'basics',
    canonicalPath: '/basics',
    aliases: ['/basics', '/basics/quantum-from-zero', '/level-0', '/level-1', '/beginners'],
    navLabel: 'Level 0 Basics',
    title: 'Learn Quantum Computing from Zero — QSandbox Basics',
    description:
      'Start quantum computing with simple visuals: spinning qubit coins, wave interference and linked pairs. No physics, maths or coding required.',
    keywords:
      'quantum computing for complete beginners, what is a qubit simple explanation, level 0 quantum computing, QSandbox basics',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Level 0 Basics', path: '/basics' },
    ],
    indexable: true,
  },
  {
    id: 'studio',
    canonicalPath: '/studio',
    aliases: ['/studio', '/simulator', '/simulator/quantum-circuit-drawer'],
    navLabel: 'Circuit Studio',
    title: 'Circuit Studio — Free Quantum Circuit Simulator | QSandbox',
    description:
      'Build 2–4 qubit circuits with H, X, Y, Z, S, T, CNOT and Measure gates. See the Bloch sphere, probabilities and 1,000-shot sampler live in your browser.',
    keywords:
      'online quantum circuit simulator, quantum circuit drawer online, free quantum circuit builder, Bloch sphere simulator, QSandbox studio',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Circuit Studio', path: '/studio' },
    ],
    indexable: true,
  },
  {
    id: 'labs',
    canonicalPath: '/labs',
    aliases: ['/labs', '/bootcamp', '/bootcamp/self-paced-quantum-labs'],
    navLabel: '10-Lab Bootcamp',
    title: '10 Quantum Computing Labs for Students | QSandbox',
    description:
      'Complete ten guided, verifiable quantum labs from superposition to error correction. Track your progress and earn a printable device credential.',
    keywords:
      'free quantum computing bootcamp for students, quantum computing labs, high school quantum projects, QSandbox labs',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: '10-Lab Bootcamp', path: '/labs' },
    ],
    indexable: true,
  },
  {
    id: 'learn',
    canonicalPath: '/learn',
    aliases: ['/learn', '/lessons', '/lessons/quantum-video-masterclass', '/videos'],
    navLabel: 'Lesson Library',
    title: 'Quantum Computing Video Lessons & Notes | QSandbox',
    description:
      'Explore 24 curated quantum computing video lessons with ruled notes and misconception guides, arranged into clear beginner-friendly levels.',
    keywords:
      'learn quantum computing without coding, quantum computing video lessons, CBSE physics quantum notes, QSandbox lessons',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Lesson Library', path: '/learn' },
    ],
    indexable: true,
  },
  {
    id: 'schools',
    canonicalPath: '/institutions',
    aliases: ['/institutions', '/schools', '/schools/cbse-quantum-computing-lab'],
    navLabel: 'Schools & Institutions',
    title: 'Quantum Workshops for Schools & Colleges | QSandbox',
    description:
      'Bring a zero-install quantum computing workshop to your school, college or training centre. CBSE Class 9–12 friendly. Request a live demo.',
    keywords:
      'quantum computing lab for CBSE students, quantum computing workshop for schools and colleges, ATL quantum lab, QSandbox workshops',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Institutions', path: '/institutions' },
    ],
    indexable: true,
  },
  {
    id: 'careers',
    canonicalPath: '/careers',
    aliases: [
      '/careers',
      '/careers/quantum-computing-futures',
      '/guides',
      '/guides/post-ai-bubble-quantum-careers',
      '/post-ai',
      '/newsletter',
    ],
    navLabel: 'Quantum Careers',
    title: 'Quantum Computing Careers for Students | QSandbox',
    description:
      'Explore five quantum career tracks, from hardware physics to post-quantum security, and read the creator roadmap written by B P K Siddharth.',
    keywords:
      'careers in quantum computing, quantum mechanics careers for students, quantum engineering roadmap, QSandbox careers',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Careers & Dispatches', path: '/careers' },
    ],
    indexable: true,
  },
  {
    id: 'about',
    canonicalPath: '/about',
    aliases: ['/about', '/about/bpk-siddharth', '/founder'],
    navLabel: 'About Founder',
    title: 'About QSandbox & Founder B P K Siddharth',
    description:
      'QSandbox was created to make quantum computing visual and intuitive for every student. Learn about the mission and founder B P K Siddharth.',
    keywords:
      'B P K Siddharth, QSandbox founder, siddharth-bpk linkedin, qsandbox.in instagram',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'About', path: '/about' },
    ],
    indexable: true,
  },
  {
    id: 'profile',
    canonicalPath: '/profile',
    aliases: ['/profile', '/stats', '/preferences', '/settings'],
    navLabel: 'Profile',
    title: 'Learner Profile, Progress & Personalization | QSandbox',
    description:
      'Edit your learner profile name, explore visual progress graphs across labs and chapters, and personalize your QSandbox appearance.',
    keywords:
      'QSandbox profile, quantum progress stats, personalize QSandbox',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Profile', path: '/profile' },
    ],
    indexable: false,
  },
  {
    id: 'what-is-a-qubit',
    canonicalPath: '/what-is-a-qubit',
    aliases: ['/what-is-a-qubit'],
    navLabel: 'What Is a Qubit?',
    title: 'What Is a Qubit? Spinning Coin Analogy | QSandbox',
    description:
      'Understand qubits in plain English using the spinning coin analogy. Compare classical 0/1 bits with quantum states and test a live qubit in QSandbox.',
    keywords:
      'what is a qubit, qubit vs classical bit, spinning coin qubit analogy, quantum bit explained for students',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Guides', path: '/quantum-computing-for-beginners' },
      { label: 'What Is a Qubit?', path: '/what-is-a-qubit' },
    ],
    indexable: true,
  },
  {
    id: 'superposition-explained',
    canonicalPath: '/superposition-explained',
    aliases: ['/superposition-explained'],
    navLabel: 'Superposition Explained',
    title: 'Superposition Explained Simply | QSandbox',
    description:
      'Learn quantum superposition without heavy physics or maths. See how Hadamard gates create 50/50 probabilities and test wave interference in your browser.',
    keywords:
      'quantum superposition explained, Hadamard gate explained, superposition for high school students, wave interference quantum',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Guides', path: '/quantum-computing-for-beginners' },
      { label: 'Superposition Explained', path: '/superposition-explained' },
    ],
    indexable: true,
  },
  {
    id: 'quantum-computing-for-beginners',
    canonicalPath: '/quantum-computing-for-beginners',
    aliases: ['/quantum-computing-for-beginners'],
    navLabel: 'Beginner Guide',
    title: 'Quantum Computing for Beginners Guide | QSandbox',
    description:
      'A beginner-first roadmap to quantum computing for Indian high school students and first-time learners. Zero coding needed — start from Level 0 visuals.',
    keywords:
      'quantum computing for beginners, learn quantum computing India, quantum computing without coding, CBSE students quantum guide',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Quantum Computing for Beginners', path: '/quantum-computing-for-beginners' },
    ],
    indexable: true,
  },
  {
    id: 'quantum-computing-for-schools',
    canonicalPath: '/quantum-computing-for-schools',
    aliases: ['/quantum-computing-for-schools'],
    navLabel: 'For Schools & CBSE',
    title: 'Quantum Computing for Schools & CBSE | QSandbox',
    description:
      'Bring zero-install quantum computing labs to CBSE Class 9–12 classrooms and Atal Tinkering Labs. Explore 45-minute workshops and request a demo.',
    keywords:
      'quantum computing for schools India, CBSE Class 9-12 quantum workshop, Atal Tinkering Lab quantum computing, zero install simulator',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'For Schools & CBSE', path: '/quantum-computing-for-schools' },
    ],
    indexable: true,
  },
  {
    id: 'online-quantum-circuit-simulator',
    canonicalPath: '/online-quantum-circuit-simulator',
    aliases: ['/online-quantum-circuit-simulator'],
    navLabel: 'Online Simulator Guide',
    title: 'Online Quantum Circuit Simulator Guide | QSandbox',
    description:
      'Discover how QSandbox simulates 2–4 qubit gates, Bloch sphere vectors, and 1,000 measurement shots directly in your browser with zero installation.',
    keywords:
      'online quantum circuit simulator, browser quantum simulator, Bloch sphere 3D visualization, 1000 shots Monte Carlo quantum',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Online Simulator Guide', path: '/online-quantum-circuit-simulator' },
    ],
    indexable: true,
  },
  {
    id: 'quantum-computing-project-ideas',
    canonicalPath: '/quantum-computing-project-ideas',
    aliases: ['/quantum-computing-project-ideas'],
    navLabel: 'Project Ideas',
    title: 'Quantum Computing Project Ideas | QSandbox',
    description:
      'Explore hands-on quantum computing science fair and ATL project ideas for Class 9–12 and college students, complete with verifiable QSandbox labs.',
    keywords:
      'quantum computing project ideas, school science exhibition quantum projects, ATL marathon quantum projects, CBSE physics investigatory project',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Project Ideas', path: '/quantum-computing-project-ideas' },
    ],
    indexable: true,
  },
  {
    id: 'tools',
    canonicalPath: '/tools',
    aliases: ['/tools'],
    navLabel: 'Quantum Tools',
    title: 'Free Quantum Tools & Calculators | QSandbox',
    description:
      'Explore free browser quantum tools: test password encryption against Grover and Shor algorithms or convert OpenQASM 2.0 code into live quantum circuits.',
    keywords:
      'quantum computing tools online, quantum password checker, openqasm visualizer online, QSandbox tools',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Tools', path: '/tools' },
    ],
    indexable: true,
  },
  {
    id: 'quantum-password-checker',
    canonicalPath: '/tools/quantum-password-checker',
    aliases: ['/tools/quantum-password-checker', '/quantum-password-checker'],
    navLabel: 'Quantum Password Checker',
    title: 'Quantum Password & Shor Risk Checker | QSandbox',
    description:
      'Check how Grover and Shor quantum algorithms impact password lengths, AES-128/256, and RSA-2048 encryption. Runs 100% locally in your browser.',
    keywords:
      'will quantum computers crack my password, quantum password checker, Grover algorithm password strength, RSA 2048 quantum risk calculator',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Tools', path: '/tools' },
      { label: 'Quantum Password Checker', path: '/tools/quantum-password-checker' },
    ],
    indexable: true,
  },
  {
    id: 'openqasm-visualizer',
    canonicalPath: '/tools/openqasm-visualizer',
    aliases: ['/tools/openqasm-visualizer', '/openqasm-visualizer'],
    navLabel: 'OpenQASM Visualizer',
    title: 'OpenQASM 2.0 to Circuit Visualizer | QSandbox',
    description:
      'Paste OpenQASM 2.0 code to render a live quantum wire diagram, 3D Bloch sphere, and measurement probabilities in your browser with zero setup.',
    keywords:
      'openqasm viewer online, openqasm to circuit diagram, qasm visualizer browser, run openqasm without qiskit',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Tools', path: '/tools' },
      { label: 'OpenQASM Visualizer', path: '/tools/openqasm-visualizer' },
    ],
    indexable: true,
  },
  {
    id: 'accessibility',
    canonicalPath: '/accessibility',
    aliases: ['/accessibility'],
    navLabel: 'Accessibility Statement',
    title: 'Accessibility Statement | QSandbox',
    description:
      'Read the QSandbox accessibility commitment covering keyboard navigation, skip links, screen-reader landmarks, reduced motion, and 44px touch targets.',
    keywords: 'QSandbox accessibility statement, keyboard shortcuts quantum simulator, WCAG educational web app',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Accessibility', path: '/accessibility' },
    ],
    indexable: true,
  },
  {
    id: 'notFound',
    canonicalPath: '/404',
    aliases: ['/404'],
    navLabel: 'Page Not Found',
    title: 'Page Not Found (404) | QSandbox',
    description:
      'The page you requested could not be found on QSandbox. Return to the home page, Circuit Studio, Level 0 Basics, or the 10-Lab Bootcamp.',
    keywords: 'QSandbox 404, page not found',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: '404 Not Found', path: '/404' },
    ],
    indexable: false,
  },
];

export const NOT_FOUND_ROUTE: RouteConfig = ROUTES.find((r) => r.id === 'notFound')!;

export function normalizeAppPath(rawPath: string): string {
  const hashClean = rawPath.startsWith('#') ? rawPath.slice(1) : rawPath;
  const forward = hashClean.replace(/\\+/g, '/').split('?')[0].split('#')[0];
  if (!forward || forward === '/') return '/';
  const cleaned = forward.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned.toLowerCase() : `/${cleaned.toLowerCase()}`;
}

export function resolveRoute(rawPath: string): RouteConfig {
  const path = normalizeAppPath(rawPath);
  const found = ROUTES.find((r) => r.aliases.includes(path));
  return found || NOT_FOUND_ROUTE;
}
