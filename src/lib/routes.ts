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
    title: 'Q-Sandbox — Beginner-First Visual Quantum Computing Simulator',
    description:
      'Never heard of quantum computing? Start with Level 0 visuals, progress through plain-English lessons, and build 2–4 qubit circuits in your browser.',
    keywords:
      'QSandbox, Q-Sandbox, learn quantum computing from zero, online quantum circuit simulator, quantum computing lab for CBSE students',
    breadcrumbs: [{ label: 'Home', path: '/' }],
  },
  {
    id: 'basics',
    canonicalPath: '/basics',
    aliases: ['/basics', '/basics/quantum-from-zero', '/level-0', '/level-1', '/beginners'],
    navLabel: 'Level 0 Basics',
    title: 'Level 0: What Even Is Quantum Computing? | Q-Sandbox',
    description:
      'No physics, maths, or coding needed. Explore spinning coins, canceling waves, and linked coin pairs before building your first quantum circuit.',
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
    title: 'Circuit Studio — 2–4 Qubit Quantum Workbench | Q-Sandbox',
    description:
      'Drag and drop quantum gates onto 2-to-4 qubit wires with live Bloch sphere tweening and 1,000-shot Monte Carlo sampling.',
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
    title: '10-Lab Quantum Engineering Bootcamp & Certificates | Q-Sandbox',
    description:
      'Verify hands-on circuits from Foundations (Labs 1–5) to Advanced Protocols (Labs 6–10) and earn a printable Device Credential.',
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
    title: 'Lesson Library — Guided Quantum Path, Videos & Ruled Notes | Q-Sandbox',
    description:
      'Follow a guided Level 0 to Level 8 learning map with 24 curated video lessons, ruled note previews, plain-English glossary, and misconception guides.',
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
    title: 'Bring Q-Sandbox to Your Institution — CBSE & College Workshops | Q-Sandbox',
    description:
      'Zero-install 45-minute quantum workshops for CBSE Class 9–12, colleges, and training centres. Request a workshop demo or download the brochure.',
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
    title: 'Quantum Careers Atlas & Creator Dispatches | Q-Sandbox',
    description:
      'Explore five future pathways across quantum computing, hardware physics, and cryptography, plus subscribe to dispatches written by B.P.K. Siddharth.',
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
    title: 'About B.P.K. Siddharth — Founder of Q-Sandbox | Q-Sandbox',
    description:
      'Meet B.P.K. Siddharth, Founder of Q-Sandbox. Discover our mission to make quantum computing visual and beginner-first for every student.',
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
