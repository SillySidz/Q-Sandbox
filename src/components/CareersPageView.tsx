import React, { useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Download,
  Edit3,
  ExternalLink,
  Lock,
  LogIn,
  LogOut,
  Mail,
  PenTool,
  Plus,
  Shield,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import {
  BLUEPRINT_LIMITS,
  NEWSLETTER_CATEGORIES,
  NewsletterCategory,
  OperationType,
  PRIMARY_CREATOR_EMAIL,
  auth,
  db,
  handleFirestoreError,
  isVerifiedCreatorUser,
  signInCreatorWithGoogle,
  signOutCreator,
} from '../lib/firebase';
import { CareerAccessRecord } from '../lib/deviceCredential';
import { BreadcrumbItem } from '../lib/routes';
import { Breadcrumbs } from './Breadcrumbs';
import { NewsletterForm } from './NewsletterForm';

interface CareerTrack {
  id: string;
  num: string;
  badgeClass: string;
  borderHoverClass: string;
  title: string;
  discipline: 'Quantum Computing' | 'Quantum Mechanics' | 'Security & Networks';
  summary: string;
  coreSkills: string[];
  educationPath: string;
  organizations: string;
  recommendedModuleId: number;
  recommendedLabLabel: string;
}

const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 'algorithms',
    num: '01',
    badgeClass: 'bg-pastel-mint text-on-pastel',
    borderHoverClass: 'hover:border-pastel-mint',
    title: 'Quantum Algorithms & Software Engineer',
    discipline: 'Quantum Computing',
    summary:
      'Design hybrid variational algorithms, oracle subroutines, and circuit compilers for optimization and simulation.',
    coreSkills: [
      'Complex Linear Algebra & Unitaries',
      'Deutsch-Jozsa, Grover & QPE Circuits',
      'Python / Qiskit / Cirq / CUDA-Q',
      'Circuit Transpilation & Gate Synthesis',
    ],
    educationPath:
      'High School Physics + Math → B.Tech / B.S. in CS, Physics, or Math → Quantum Software Labs',
    organizations: 'IBM Quantum, Google Quantum AI, Quantinuum, Xanadu, QpiAI',
    recommendedModuleId: 6,
    recommendedLabLabel: 'Lab 6: Deutsch-Jozsa Oracle',
  },
  {
    id: 'hardware',
    num: '02',
    badgeClass: 'bg-pastel-sky text-on-pastel',
    borderHoverClass: 'hover:border-pastel-sky',
    title: 'Quantum Mechanics & Hardware Physicist',
    discipline: 'Quantum Mechanics',
    summary:
      'Engineer superconducting transmons, trapped ions, neutral atoms, and photonic processors at the atomic frontier.',
    coreSkills: [
      'Wavefunction Dynamics & Coherence',
      'Electromagnetism & Microwave Cavities',
      'Cryogenics, Lasers & Vacuum Optics',
      'T1 / T2 Hardware Characterization',
    ],
    educationPath:
      'CBSE Class 11–12 Physics → B.S. / M.Sc. in Physics or EE → Ph.D. or National Quantum Mission',
    organizations: 'IISc / IIT Quantum Labs, Rigetti, IonQ, QuEra, PsiQuantum',
    recommendedModuleId: 2,
    recommendedLabLabel: 'Lab 2: Bloch Phase Rotations',
  },
  {
    id: 'qec',
    num: '03',
    badgeClass: 'bg-pastel-butter text-on-pastel',
    borderHoverClass: 'hover:border-pastel-butter',
    title: 'Fault-Tolerant & Error Correction Architect',
    discipline: 'Quantum Computing',
    summary:
      'Build surface codes, LDPC parity checks, and low-latency decoders bridging noisy chips to fault tolerance.',
    coreSkills: [
      'Stabilizer Formalism & Parity Checks',
      'Real-Time Syndrome Decoding',
      'CNOT Routing & Native Topology',
      'Low-Latency Control Electronics',
    ],
    educationPath:
      'Computer Architecture + Physics → B.Tech / M.S. in ECE, CS, or Applied Physics',
    organizations: 'Google Quantum AI, Riverlane, Microsoft Azure Quantum, Alice & Bob',
    recommendedModuleId: 9,
    recommendedLabLabel: 'Lab 9: Bit-Flip Error Syndrome',
  },
  {
    id: 'crypto',
    num: '04',
    badgeClass: 'bg-pastel-lilac text-on-pastel',
    borderHoverClass: 'hover:border-pastel-lilac',
    title: 'Quantum Cryptography & Internet Engineer',
    discipline: 'Security & Networks',
    summary:
      'Protect communications using Quantum Key Distribution, entanglement repeaters, and post-quantum lattice standards.',
    coreSkills: [
      'Bell Entanglement & E91 / BB84 Protocols',
      'Teleportation & Repeater Swapping',
      'NIST Post-Quantum Cryptography',
      'Fiber & Free-Space Photon Links',
    ],
    educationPath:
      'Discrete Math + Optics → B.Tech in CS / Cybersecurity or Photonics',
    organizations: 'ISRO Quantum Comms, Toshiba Quantum, QNu Labs, Cisco Quantum',
    recommendedModuleId: 10,
    recommendedLabLabel: 'Lab 10: 4-Qubit Repeater Swap',
  },
  {
    id: 'simulation',
    num: '05',
    badgeClass: 'bg-pastel-peach text-on-pastel',
    borderHoverClass: 'hover:border-pastel-peach',
    title: 'Quantum Chemistry & Sensing Scientist',
    discipline: 'Quantum Mechanics',
    summary:
      'Model molecular catalysis, battery electrolytes, and diamond NV sensors beyond classical approximation limits.',
    coreSkills: [
      'Hamiltonian Mapping & GHZ States',
      'Molecular Orbital Theory',
      'Quantum Magnetometry & Clocks',
      'Statistical Amplitude Estimation',
    ],
    educationPath:
      'Chemistry + Physics + Calculus → B.S. / Integrated M.S. in Chemistry or Engineering Physics',
    organizations: 'SandboxAQ, Phasecraft, Zapata, Pharma R&D, TIFR',
    recommendedModuleId: 5,
    recommendedLabLabel: 'Lab 5: 3-Qubit GHZ Capstone',
  },
];

interface NewsletterPostDoc {
  id: string;
  title: string;
  slug: string;
  category: NewsletterCategory;
  summary: string;
  content: string;
  published: boolean;
  authorEmail: string;
  authorUid: string;
  createdAtMs: number;
  updatedAtMs: number;
}

interface SubscriberDoc {
  id: string;
  name: string;
  email: string;
  interestedTrack: string;
  sourcePage: string;
  recipientCreator: string;
  createdAtMs: number;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

function slugifyTitle(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || 'quantum-dispatch';
}

interface CareersPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  careerAccess: CareerAccessRecord | null;
  onUnlockedCareerAccess: (record: CareerAccessRecord) => void;
  onLaunchModuleById: (moduleId: number) => void;
}

export const CareersPageView: React.FC<CareersPageViewProps> = ({
  breadcrumbs,
  onNavigate,
  careerAccess,
  onUnlockedCareerAccess,
  onLaunchModuleById,
}) => {
  const [user, setUser] = useState<User | null>(() =>
    isVerifiedCreatorUser(auth.currentUser) ? auth.currentUser : null
  );
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [posts, setPosts] = useState<NewsletterPostDoc[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberDoc[]>([]);
  const [expandedTrackId, setExpandedTrackId] = useState<string | null>('algorithms');
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [copiedEmails, setCopiedEmails] = useState<boolean>(false);

  // Creator composer state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] =
    useState<NewsletterCategory>('Quantum Careers');
  const [postSummary, setPostSummary] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postPublished, setPostPublished] = useState(true);
  const [postSaving, setPostSaving] = useState(false);
  const [postFormError, setPostFormError] = useState<string | null>(null);
  const [postSuccessMsg, setPostSuccessMsg] = useState<string | null>(null);

  const isCreator = isVerifiedCreatorUser(user);
  const isCareersUnlocked = Boolean(careerAccess?.unlocked) || isCreator;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      if (nextUser && !isVerifiedCreatorUser(nextUser)) {
        void signOutCreator();
        setUser(null);
        setAuthError(
          `Access denied (${nextUser.email || 'unknown account'}): Only ${PRIMARY_CREATOR_EMAIL} is authorized to publish or view subscriber emails.`
        );
        setAuthReady(true);
        return;
      }
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const postsRef = collection(db, 'newsletter_posts');
    const postsQuery = isCreator
      ? postsRef
      : query(postsRef, where('published', '==', true));

    const unsub = onSnapshot(
      postsQuery,
      (snapshot) => {
        const mapped: NewsletterPostDoc[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            slug: String(data.slug || d.id),
            category: (data.category as NewsletterCategory) || 'Quantum Careers',
            summary: String(data.summary || ''),
            content: String(data.content || ''),
            published: Boolean(data.published),
            authorEmail: String(data.authorEmail || PRIMARY_CREATOR_EMAIL),
            authorUid: String(data.authorUid || ''),
            createdAtMs: toMillis(data.createdAt),
            updatedAtMs: toMillis(data.updatedAt),
          };
        });
        mapped.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setPosts(mapped);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'newsletter_posts');
      }
    );

    return () => unsub();
  }, [authReady, isCreator]);

  useEffect(() => {
    if (!authReady || !isCreator) {
      setSubscribers([]);
      return;
    }

    const unsub = onSnapshot(
      collection(db, 'newsletter_subscribers'),
      (snapshot) => {
        const mapped: SubscriberDoc[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            email: String(data.email || ''),
            interestedTrack: String(data.interestedTrack || ''),
            sourcePage: String(data.sourcePage || '/careers'),
            recipientCreator: String(data.recipientCreator || PRIMARY_CREATOR_EMAIL),
            createdAtMs: toMillis(data.createdAt),
          };
        });
        mapped.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setSubscribers(mapped);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'newsletter_subscribers');
      }
    );

    return () => unsub();
  }, [authReady, isCreator]);

  const mailtoBccHref = useMemo(() => {
    const emails = Array.from(new Set(subscribers.map((s) => s.email).filter(Boolean)));
    const subject = encodeURIComponent('QSandbox Quantum Dispatch Newsletter');
    const bcc = encodeURIComponent(emails.join(','));
    return `mailto:${PRIMARY_CREATOR_EMAIL}?bcc=${bcc}&subject=${subject}`;
  }, [subscribers]);

  const handleCreatorSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInCreatorWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to sign in with Google.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCopyAllEmails = async () => {
    const list = Array.from(
      new Set(subscribers.map((s) => s.email).filter(Boolean))
    ).join(', ');
    if (!list) return;
    try {
      await navigator.clipboard.writeText(list);
      setCopiedEmails(true);
      setTimeout(() => setCopiedEmails(false), 2500);
    } catch {
      // Ignore clipboard failures cleanly
    }
  };

  const handleExportCsv = () => {
    if (subscribers.length === 0) return;
    const rows = [
      ['Name', 'Email', 'Interested Track', 'Source Page', 'Submitted At'],
      ...subscribers.map((s) => [
        `"${s.name.replace(/"/g, '""')}"`,
        `"${s.email.replace(/"/g, '""')}"`,
        `"${s.interestedTrack.replace(/"/g, '""')}"`,
        `"${s.sourcePage.replace(/"/g, '""')}"`,
        `"${new Date(s.createdAtMs).toISOString()}"`,
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qsandbox_newsletter_subscribers.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteSubscriber = async (subId: string) => {
    try {
      await deleteDoc(doc(db, 'newsletter_subscribers', subId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `newsletter_subscribers/${subId}`);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isCreator) return;

    setPostFormError(null);
    setPostSuccessMsg(null);

    const title = postTitle.trim();
    const summary = postSummary.trim();
    const content = postContent.trim();

    if (
      title.length < BLUEPRINT_LIMITS.postTitleMin ||
      title.length > BLUEPRINT_LIMITS.postTitleMax
    ) {
      setPostFormError('Title must be between 4 and 160 characters.');
      return;
    }
    if (
      summary.length < BLUEPRINT_LIMITS.postSummaryMin ||
      summary.length > BLUEPRINT_LIMITS.postSummaryMax
    ) {
      setPostFormError('Summary must be between 10 and 400 characters.');
      return;
    }
    if (
      content.length < BLUEPRINT_LIMITS.postContentMin ||
      content.length > BLUEPRINT_LIMITS.postContentMax
    ) {
      setPostFormError('Blog body must be between 20 and 15,000 characters.');
      return;
    }

    setPostSaving(true);
    try {
      if (editingPostId) {
        const slug = slugifyTitle(title);
        await updateDoc(doc(db, 'newsletter_posts', editingPostId), {
          title,
          slug,
          category: postCategory,
          summary,
          content,
          published: postPublished,
          updatedAt: serverTimestamp(),
        });
        setPostSuccessMsg('Newsletter dispatch updated.');
      } else {
        const baseSlug = slugifyTitle(title);
        const postId = `${baseSlug}_${Date.now()}`;
        await setDoc(doc(db, 'newsletter_posts', postId), {
          title,
          slug: baseSlug,
          category: postCategory,
          summary,
          content,
          published: postPublished,
          authorEmail: PRIMARY_CREATOR_EMAIL,
          authorUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setPostSuccessMsg(
          postPublished ? 'Dispatch published live!' : 'Saved as creator draft.'
        );
      }

      setEditingPostId(null);
      setPostTitle('');
      setPostSummary('');
      setPostContent('');
      setPostPublished(true);
    } catch (err) {
      handleFirestoreError(
        err,
        editingPostId ? OperationType.UPDATE : OperationType.CREATE,
        editingPostId ? `newsletter_posts/${editingPostId}` : 'newsletter_posts'
      );
    } finally {
      setPostSaving(false);
    }
  };

  const handleEditPost = (post: NewsletterPostDoc) => {
    setEditingPostId(post.id);
    setPostTitle(post.title);
    setPostCategory(post.category);
    setPostSummary(post.summary);
    setPostContent(post.content);
    setPostPublished(post.published);
    setPostSuccessMsg(null);
    setPostFormError(null);
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deleteDoc(doc(db, 'newsletter_posts', postId));
      if (editingPostId === postId) {
        setEditingPostId(null);
        setPostTitle('');
        setPostSummary('');
        setPostContent('');
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `newsletter_posts/${postId}`);
    }
  };

  return (
    <div className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* 1. Editorial Hero */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-8 sm:py-10 space-y-5">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-mono-sm">
                <span className="text-light-tertiary dark:text-pastel-butter uppercase font-semibold tracking-wider">
                  Quantum Careers &amp; Dispatches
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                <span className="text-light-secondary dark:text-pastel-mint">
                  B P K Siddharth · Founder Blog
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                Five Quantum Pathways &amp; Founder Blog
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                Explore post-AI career blueprints across software, hardware physics, and
                cryptography, plus dispatches written by B P K Siddharth (Founder QSandbox).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="#career-atlas-section"
                className="px-4 py-1.5 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md font-semibold whitespace-nowrap shrink-0"
              >
                5 Career Tracks
              </a>
              <a
                href="#dispatches-section"
                className="px-4 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md font-semibold hover:border-pastel-mint whitespace-nowrap shrink-0"
              >
                Founder Dispatches
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Newsletter Signup / Gate */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <NewsletterForm
            sourcePage="/careers"
            careerAccess={careerAccess}
            onUnlocked={onUnlockedCareerAccess}
          />
        </div>
      </section>

      {/* 3. Five High-Growth Quantum Disciplines */}
      <section
        id="career-atlas-section"
        aria-labelledby="career-atlas-heading"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint uppercase">
                Level 3 Career Atlas
              </span>
              <h2
                id="career-atlas-heading"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                Five High-Growth Quantum Disciplines
              </h2>
            </div>

            {isCareersUnlocked ? (
              <span className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-light-primary dark:text-pastel-mint">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>All 5 Blueprints Unlocked</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-red-600 dark:text-pastel-coral">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Enter Name &amp; Gmail above to unlock roadmaps</span>
              </span>
            )}
          </div>

          {!isCareersUnlocked ? (
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant opacity-80">
              {CAREER_TRACKS.slice(0, 3).map((track) => (
                <div key={track.id} className="py-5 md:px-5 first:pl-0 last:pr-0 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-full font-mono text-mono-sm font-bold flex items-center justify-center shrink-0 ${track.badgeClass}`}
                    >
                      {track.num}
                    </span>
                    <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                      {track.discipline}
                    </span>
                  </div>
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {track.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                    {track.summary}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {CAREER_TRACKS.map((track) => {
                const isOpen = expandedTrackId === track.id;
                return (
                  <article key={track.id} className="py-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4 max-w-2xl">
                        <span
                          className={`w-9 h-9 rounded-full font-mono text-mono-md font-bold flex items-center justify-center shrink-0 mt-0.5 ${track.badgeClass}`}
                        >
                          {track.num}
                        </span>
                        <div className="space-y-1">
                          <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                            {track.discipline}
                          </span>
                          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {track.title}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                            {track.summary}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 pl-13 sm:pl-0">
                        <button
                          type="button"
                          onClick={() => onLaunchModuleById(track.recommendedModuleId)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-light-primary dark:bg-pastel-mint text-white dark:text-on-pastel font-label text-label-md font-semibold cursor-pointer hover:brightness-95 transition whitespace-nowrap"
                        >
                          <Cpu className="w-3.5 h-3.5 shrink-0" />
                          <span>{track.recommendedLabLabel}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedTrackId(isOpen ? null : track.id)}
                          className={`min-h-[40px] inline-flex items-center gap-1 px-4 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md font-semibold text-light-on-surface dark:text-dark-on-surface ${track.borderHoverClass} cursor-pointer whitespace-nowrap`}
                        >
                          <span>{isOpen ? 'Less' : 'Roadmap'}</span>
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="ml-4 pl-6 sm:ml-13 sm:pl-5 border-l-2 border-pastel-mint grid grid-cols-1 md:grid-cols-3 gap-5 py-2 font-body text-body-sm animate-panel-enter">
                        <div className="space-y-1.5">
                          <span className="font-mono text-mono-sm uppercase text-light-secondary dark:text-pastel-mint block">
                            Core Technical Skills
                          </span>
                          <ul className="space-y-1 text-light-on-surface dark:text-dark-on-surface">
                            {track.coreSkills.map((skill) => (
                              <li key={skill}>· {skill}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-1.5">
                          <span className="font-mono text-mono-sm uppercase text-light-secondary dark:text-pastel-mint block">
                            Academic Pathway
                          </span>
                          <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                            {track.educationPath}
                          </p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="font-mono text-mono-sm uppercase text-light-secondary dark:text-pastel-mint block">
                            Research &amp; Hiring Labs
                          </span>
                          <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                            {track.organizations}
                          </p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. Creator Dispatches & Strict Creator Studio */}
      <section
        id="dispatches-section"
        aria-labelledby="dispatches-heading"
        className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
              Written by B P K Siddharth (Founder QSandbox)
            </span>
            <h2
              id="dispatches-heading"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Quantum Careers &amp; Research Dispatches
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!user ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleCreatorSignIn}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky font-label text-label-md font-semibold text-light-on-surface dark:text-dark-on-surface cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
                <span>{authBusy ? 'Signing in...' : 'Creator Sign-In'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm font-semibold text-light-primary dark:text-pastel-mint">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{user.email}</span>
                </span>
                <button
                  type="button"
                  onClick={() => void signOutCreator()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {authError && (
          <p className="font-body text-body-sm text-pastel-coral bg-pastel-coral/15 border border-pastel-coral/40 rounded-xl p-3">
            {authError}
          </p>
        )}

        {user && !isCreator && (
          <div className="rounded-xl bg-pastel-coral/15 border border-pastel-coral/40 p-4 flex items-start gap-2.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
            <Shield className="w-4 h-4 text-pastel-coral shrink-0 mt-0.5" />
            <span>
              Only <strong>{PRIMARY_CREATOR_EMAIL}</strong> is authorized to publish posts or view
              subscriber emails.
            </span>
          </div>
        )}

        {/* Creator Composer & Subscriber Inbox (strictly sidz.official1@gmail.com only) */}
        {isCreator && (
          <div className="rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
            <form onSubmit={handleSavePost} className="lg:col-span-7 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  <PenTool className="w-4 h-4 text-light-secondary dark:text-pastel-mint" />
                  <span>{editingPostId ? 'Edit Dispatch' : 'Publish New Dispatch'}</span>
                </div>
                {editingPostId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPostId(null);
                      setPostTitle('');
                      setPostSummary('');
                      setPostContent('');
                    }}
                    className="font-label text-label-md text-light-secondary dark:text-pastel-sky hover:underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  minLength={BLUEPRINT_LIMITS.postTitleMin}
                  maxLength={BLUEPRINT_LIMITS.postTitleMax}
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Dispatch title..."
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                />
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value as NewsletterCategory)}
                  className="px-3 py-2 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                >
                  {NEWSLETTER_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                required
                minLength={BLUEPRINT_LIMITS.postSummaryMin}
                maxLength={BLUEPRINT_LIMITS.postSummaryMax}
                value={postSummary}
                onChange={(e) => setPostSummary(e.target.value)}
                placeholder="Concise 1–2 sentence preview..."
                className="w-full px-3 py-2 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
              />

              <textarea
                required
                rows={5}
                minLength={BLUEPRINT_LIMITS.postContentMin}
                maxLength={BLUEPRINT_LIMITS.postContentMax}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                placeholder="Write full dispatch body..."
                className="w-full px-3 py-2 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
              />

              {postFormError && (
                <p className="font-body text-body-sm text-pastel-coral">{postFormError}</p>
              )}
              {postSuccessMsg && (
                <p className="font-body text-body-sm text-light-secondary dark:text-pastel-mint">
                  {postSuccessMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={postPublished}
                    onChange={(e) => setPostPublished(e.target.checked)}
                  />
                  <span>Publish visibly</span>
                </label>
                <button
                  type="submit"
                  disabled={postSaving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{postSaving ? 'Saving...' : editingPostId ? 'Save Changes' : 'Publish'}</span>
                </button>
              </div>
            </form>

            <div className="lg:col-span-5 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  <Users className="w-4 h-4 text-light-secondary dark:text-pastel-sky" />
                  <span>Subscribers ({subscribers.length})</span>
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {PRIMARY_CREATOR_EMAIL}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={subscribers.length === 0}
                  onClick={() => void handleCopyAllEmails()}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md font-semibold cursor-pointer"
                >
                  {copiedEmails ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedEmails ? 'Copied' : 'Copy Gmails'}</span>
                </button>
                <button
                  type="button"
                  disabled={subscribers.length === 0}
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md font-semibold cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>CSV</span>
                </button>
                <a
                  href={mailtoBccHref}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-pastel-sky text-on-pastel font-label text-label-md font-semibold"
                >
                  <Mail className="w-3 h-3" />
                  <span>Email BCC</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="max-h-56 overflow-y-auto divide-y divide-light-outline-variant dark:divide-dark-outline-variant pr-1">
                {subscribers.length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-2">
                    No subscribers yet.
                  </p>
                ) : (
                  subscribers.map((sub) => (
                    <div
                      key={sub.id}
                      className="py-2.5 flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {sub.name}
                        </div>
                        <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {sub.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteSubscriber(sub.id)}
                        aria-label={`Remove ${sub.email}`}
                        className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-pastel-coral cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Published Dispatches Feed */}
        {posts.length === 0 ? (
          <div className="border-y border-light-outline-variant dark:border-dark-outline-variant py-6 space-y-2">
            <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
              Written by B P K Siddharth (Founder QSandbox)
            </span>
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Issue #01 Coming Soon — Subscribe Above for New Dispatches
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl">
              Curated research notes, quantum internships, and circuit intuition pieces are published
              here directly by B P K Siddharth.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 border-y border-light-outline-variant dark:border-dark-outline-variant">
            {posts.map((post, idx) => {
              const isExpanded = expandedPostId === post.id;
              return (
                <article
                  key={post.id}
                  className={`py-6 flex flex-col justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant ${
                    idx % 2 === 0 ? 'md:pr-6 md:border-r' : 'md:pl-6'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                      <span className="text-light-secondary dark:text-pastel-lilac uppercase tracking-wider font-semibold">
                        {post.category}
                      </span>
                      <span>
                        {!post.published ? 'Draft · ' : ''}
                        {new Date(post.createdAtMs).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface leading-snug">
                      {post.title}
                    </h3>

                    <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Written by B P K Siddharth (Founder QSandbox)
                    </p>

                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                      {post.summary}
                    </p>

                    {isExpanded && (
                      <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface dark:text-dark-on-surface leading-relaxed whitespace-pre-line">
                        {post.content}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                      className="inline-flex items-center gap-1 font-label text-label-md font-bold text-light-primary dark:text-pastel-sky hover:underline cursor-pointer"
                    >
                      <span>{isExpanded ? 'Show summary' : 'Read full dispatch'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    {isCreator && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleEditPost(post)}
                          className="inline-flex items-center gap-1 font-label text-label-md text-light-secondary dark:text-pastel-sky cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeletePost(post.id)}
                          className="inline-flex items-center gap-1 font-label text-label-md text-pastel-coral cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
