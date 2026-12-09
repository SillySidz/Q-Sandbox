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
import { PageShell } from './PageShell';
import { NewsletterForm } from './NewsletterForm';

interface CareerTrack {
  id: string;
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
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="Quantum Careers & Dispatches"
      heading="Five Quantum Pathways & Founder Blog"
      subtitle="Explore post-AI career blueprints across software, hardware physics, and cryptography, plus issues written by B P K Siddharth (Founder QSandbox)."
    >
      <div className="space-y-12">
        {/* Newsletter Signup / Gate */}
        <NewsletterForm
          sourcePage="/careers"
          careerAccess={careerAccess}
          onUnlocked={onUnlockedCareerAccess}
        />

        {/* 5 Quantum Career Tracks */}
        <section aria-labelledby="career-atlas-heading" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">Level 3 Career Atlas</p>
              <h2
                id="career-atlas-heading"
                className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]"
              >
                Five High-Growth Quantum Disciplines
              </h2>
            </div>

            {isCareersUnlocked ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                <CheckCircle2 className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span>Unlocked</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E63946] dark:text-[#F26D78]">
                <Lock className="w-3.5 h-3.5" />
                <span>Enter Name &amp; Gmail above to unlock roadmaps</span>
              </span>
            )}
          </div>

          {!isCareersUnlocked ? (
            <div className="qsb-glass rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-3 gap-4 opacity-80">
              {CAREER_TRACKS.slice(0, 3).map((track) => (
                <div
                  key={track.id}
                  className="rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-4 space-y-1.5"
                >
                  <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#7FD1D8]">
                    {track.discipline}
                  </span>
                  <h3 className="font-display text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    {track.title}
                  </h3>
                  <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] line-clamp-2">{track.summary}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {CAREER_TRACKS.map((track) => {
                const isOpen = expandedTrackId === track.id;
                return (
                  <article
                    key={track.id}
                    className="qsb-glass rounded-[22px] overflow-hidden"
                  >
                    <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1 max-w-2xl">
                        <span className="text-xs font-mono text-[#457B9D] dark:text-[#7FD1D8]">
                          {track.discipline}
                        </span>
                        <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                          {track.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                          {track.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onLaunchModuleById(track.recommendedModuleId)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Cpu className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                          <span>{track.recommendedLabLabel}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedTrackId(isOpen ? null : track.id)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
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
                      <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#CFE3E2]/70 dark:border-[#233D54] bg-[#F6FBF8]/80 dark:bg-[#13283B]/80 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs animate-panel-enter">
                        <div className="space-y-1.5">
                          <span className="font-mono text-[11px] uppercase text-[#457B9D] dark:text-[#9CC3D5] block">
                            Core Technical Skills
                          </span>
                          <ul className="space-y-1 text-[#123A57] dark:text-[#EBF5F7]">
                            {track.coreSkills.map((skill) => (
                              <li key={skill}>· {skill}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-1.5">
                          <span className="font-mono text-[11px] uppercase text-[#457B9D] dark:text-[#9CC3D5] block">
                            Academic Pathway
                          </span>
                          <p className="text-[#123A57] dark:text-[#EBF5F7] leading-relaxed">{track.educationPath}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="font-mono text-[11px] uppercase text-[#457B9D] dark:text-[#9CC3D5] block">
                            Research &amp; Hiring Labs
                          </span>
                          <p className="text-[#123A57] dark:text-[#EBF5F7] leading-relaxed">{track.organizations}</p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Creator Dispatches & Strict Creator Studio */}
        <section
          aria-labelledby="dispatches-heading"
          className="space-y-6 pt-8 border-t border-[#CFE3E2] dark:border-[#233D54]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                Written by B P K Siddharth (Founder QSandbox)
              </p>
              <h2
                id="dispatches-heading"
                className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]"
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
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                  <span>{authBusy ? 'Signing in...' : 'Creator Sign-In'}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                    <span>{user.email}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => void signOutCreator()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-semibold text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {authError && (
            <p className="text-xs text-[#E63946] dark:text-[#FFBCC2] bg-[#FFF5F5] dark:bg-[#3A171C] border border-[#E63946]/30 dark:border-[#F26D78]/40 rounded-xl p-3">
              {authError}
            </p>
          )}

          {user && !isCreator && (
            <div className="rounded-xl bg-[#FFF5F5] dark:bg-[#3A171C] border border-[#E63946]/30 dark:border-[#F26D78]/40 p-4 flex items-start gap-2.5 text-xs text-[#123A57] dark:text-[#FFBCC2]">
              <Shield className="w-4 h-4 text-[#E63946] dark:text-[#F26D78] shrink-0 mt-0.5" />
              <span>
                Only <strong>{PRIMARY_CREATOR_EMAIL}</strong> is authorized to publish posts or view subscriber emails.
              </span>
            </div>
          )}

          {/* Creator Composer & Subscriber Inbox (strictly sidz.official1@gmail.com only) */}
          {isCreator && (
            <div className="qsb-glass rounded-[24px] p-6 border-[#457B9D]/50 dark:border-[#7FD1D8]/40 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleSavePost} className="lg:col-span-7 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-display font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    <PenTool className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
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
                      className="text-xs text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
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
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                  />
                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value as NewsletterCategory)}
                    className="px-3 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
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
                  className="w-full px-3 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                />

                <textarea
                  required
                  rows={5}
                  minLength={BLUEPRINT_LIMITS.postContentMin}
                  maxLength={BLUEPRINT_LIMITS.postContentMax}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="Write full dispatch body..."
                  className="w-full px-3 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                />

                {postFormError && <p className="text-xs text-[#E63946] dark:text-[#F26D78]">{postFormError}</p>}
                {postSuccessMsg && <p className="text-xs text-[#123A57] dark:text-[#7FD1D8]">{postSuccessMsg}</p>}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs text-[#123A57] dark:text-[#EBF5F7] cursor-pointer">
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
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{postSaving ? 'Saving...' : editingPostId ? 'Save Changes' : 'Publish'}</span>
                  </button>
                </div>
              </form>

              <div className="lg:col-span-5 rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                    <Users className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
                    <span>Subscribers ({subscribers.length})</span>
                  </span>
                  <span className="font-mono text-[#457B9D] dark:text-[#9CC3D5]">{PRIMARY_CREATOR_EMAIL}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={subscribers.length === 0}
                    onClick={() => void handleCopyAllEmails()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                  >
                    {copiedEmails ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedEmails ? 'Copied' : 'Copy Gmails'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={subscribers.length === 0}
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>CSV</span>
                  </button>
                  <a
                    href={mailtoBccHref}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#123A57] dark:bg-[#2F6F95] text-white text-xs font-semibold"
                  >
                    <Mail className="w-3 h-3" />
                    <span>Email BCC</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                  {subscribers.length === 0 ? (
                    <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">No subscribers yet.</p>
                  ) : (
                    subscribers.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-2.5 rounded-xl bg-white dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] flex items-start justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-[#123A57] dark:text-[#EBF5F7] truncate">{sub.name}</div>
                          <div className="font-mono text-[11px] text-[#457B9D] dark:text-[#9CC3D5] truncate">
                            {sub.email}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteSubscriber(sub.id)}
                          aria-label={`Remove ${sub.email}`}
                          className="text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#E63946] dark:hover:text-[#F26D78] cursor-pointer"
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
            <div className="qsb-glass rounded-[22px] p-6 sm:p-8 space-y-2">
              <span className="text-xs font-mono text-[#457B9D] dark:text-[#7FD1D8]">
                Written by B P K Siddharth (Founder QSandbox)
              </span>
              <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Issue #01 Coming Soon — Subscribe Above for New Dispatches
              </h3>
              <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] max-w-2xl">
                Curated research notes, quantum internships, and circuit intuition pieces are published here directly by B P K Siddharth.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {posts.map((post) => {
                const isExpanded = expandedPostId === post.id;
                return (
                  <article
                    key={post.id}
                    className="qsb-glass rounded-[22px] p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono text-[#457B9D] dark:text-[#7FD1D8]">
                        <span>{post.category}</span>
                        <span>
                          {!post.published ? 'Draft · ' : ''}
                          {new Date(post.createdAtMs).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7] leading-snug">
                        {post.title}
                      </h3>

                      <p className="text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                        Written by B P K Siddharth (Founder QSandbox)
                      </p>

                      <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">{post.summary}</p>

                      {isExpanded && (
                        <div className="pt-3 border-t border-[#CFE3E2] dark:border-[#233D54] text-sm text-[#123A57] dark:text-[#EBF5F7] leading-relaxed whitespace-pre-line">
                          {post.content}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#CFE3E2]/70 dark:border-[#233D54] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8] cursor-pointer"
                      >
                        <span>{isExpanded ? 'Show summary' : 'Read full dispatch'}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                      </button>

                      {isCreator && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditPost(post)}
                            className="inline-flex items-center gap-1 text-xs text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeletePost(post.id)}
                            className="inline-flex items-center gap-1 text-xs text-[#E63946] dark:text-[#F26D78] cursor-pointer"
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
    </PageShell>
  );
};
