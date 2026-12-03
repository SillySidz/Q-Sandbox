export type PageId =
  | 'home'
  | 'basics'
  | 'studio'
  | 'labs'
  | 'learn'
  | 'schools'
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
    title: 'QSandbox — Free Online Quantum Circuit Simulator for Students',
    description:
      'Learn quantum computing visually from zero. Simulate 2–4 qubit circuits live in your browser with zero install, guided labs, and instant results.',
    keywords:
      'QSandbox, Q-Sandbox, learn quantum computing from zero, online quantum circuit simulator, quantum computing lab for CBSE students',
    breadcrumbs: [{ label: 'Home', path: '/' }],
  },
  {
    id: 'basics',
    canonicalPath: '/basics',
    aliases: ['/basics', '/basics/quantum-from-zero', '/level-0', '/level-1', '/beginners'],
    navLabel: 'Level 0 Basics',
    title: 'Level 0: Quantum Computing Basics for Beginners | QSandbox',
    description:
      'No physics, maths, or coding needed. Explore spinning coins, wave interference, and linked pairs before building your first quantum circuit.',
    keywords:
      'quantum computing for complete beginners, what is a qubit simple explanation, level 0 quantum computing',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Start', path: '/basics' },
      { label: 'Level 0 Basics', path: '/basics' },
    ],
  },
  {
    id: 'studio',
    canonicalPath: '/studio',
    aliases: ['/studio', '/simulator', '/simulator/quantum-circuit-drawer'],
    navLabel: 'Circuit Studio',
    title: 'Circuit Studio — Free Quantum Circuit Simulator | QSandbox',
    description:
      'Drag and drop H, X, Y, Z, S, T, and CNOT gates onto 2–4 qubit wires with live Bloch sphere tweening and 1,000-shot Monte Carlo sampling.',
    keywords:
      'online quantum circuit simulator, quantum circuit drawer online, free quantum circuit builder, Bloch sphere simulator',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Explore', path: '/studio' },
      { label: 'Circuit Studio', path: '/studio' },
    ],
  },
  {
    id: 'labs',
    canonicalPath: '/labs',
    aliases: ['/labs', '/bootcamp', '/bootcamp/self-paced-quantum-labs'],
    navLabel: '10-Lab Bootcamp',
    title: '10 Quantum Labs for Students | QSandbox',
    description:
      'Complete 10 hands-on quantum circuit labs from Foundations to Advanced Protocols, get gentle hints, and earn a printable Device Credential.',
    keywords:
      'free quantum computing bootcamp for students, advanced quantum algorithms labs, high school quantum projects',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Explore', path: '/labs' },
      { label: '10-Lab Bootcamp', path: '/labs' },
    ],
  },
  {
    id: 'learn',
    canonicalPath: '/learn',
    aliases: ['/learn', '/lessons', '/lessons/quantum-video-masterclass', '/videos'],
    navLabel: 'Lesson Library',
    title: 'Lesson Library & Video Masterclasses | QSandbox',
    description:
      'Follow a guided Level 0 to Level 8 quantum learning path with 24 curated video lessons, ruled note previews, and plain-English guides.',
    keywords:
      'learn quantum computing without coding, quantum computing video lessons, CBSE physics quantum notes',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Explore', path: '/learn' },
      { label: 'Lesson Library', path: '/learn' },
    ],
  },
  {
    id: 'schools',
    canonicalPath: '/institutions',
    aliases: ['/institutions', '/schools', '/schools/cbse-quantum-computing-lab'],
    navLabel: 'Schools & Institutions',
    title: 'Quantum Workshops for Schools & Colleges | QSandbox',
    description:
      'Deploy zero-install 45-minute quantum workshops for CBSE Class 9–12, colleges, and training centres. Preview the agenda and request a session.',
    keywords:
      'quantum computing lab for CBSE students, quantum computing workshop for schools and colleges, ATL quantum lab',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'For You', path: '/institutions' },
      { label: 'Institutions', path: '/institutions' },
    ],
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
    title: 'Quantum Computing Careers & Dispatches | QSandbox',
    description:
      'Explore five career pathways across quantum engineering, hardware physics, and cryptography, plus creator dispatches from B.P.K. Siddharth.',
    keywords:
      'careers in quantum computing, quantum mechanics careers for students, quantum engineering roadmap',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'For You', path: '/careers' },
      { label: 'Careers & Blog', path: '/careers' },
    ],
  },
  {
    id: 'about',
    canonicalPath: '/about',
    aliases: ['/about', '/about/bpk-siddharth', '/founder'],
    navLabel: 'About Founder',
    title: 'About B.P.K. Siddharth — Founder | QSandbox',
    description:
      'Meet B.P.K. Siddharth, Founder of QSandbox, and read the mission behind building a free, visual, beginner-first quantum computing simulator.',
    keywords:
      'B.P.K. Siddharth, Q-Sandbox founder, siddharth-bpk linkedin, asidic.mp3',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'For You', path: '/about' },
      { label: 'About Founder', path: '/about' },
    ],
  },
];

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
  return found || ROUTES[0];
}
