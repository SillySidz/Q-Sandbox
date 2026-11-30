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
  Atom,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Cpu,
  Download,
  Edit3,
  ExternalLink,
  Globe,
  Lock,
  LogIn,
  LogOut,
  Mail,
  PenTool,
  Plus,
  Shield,
  ShieldCheck,
  Sparkles,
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
import { NewsletterSignupCard } from './NewsletterSignupCard';
import { AboutFounderSection } from './AboutFounderSection';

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
      'Design hybrid variational algorithms (VQE, QAOA), oracle subroutines, and circuit compilers that outperform classical heuristics on structured optimization and simulation problems.',
    coreSkills: [
      'Complex Linear Algebra & Unitary Matrices',
      'Deutsch-Jozsa, Grover & QPE Circuits',
      'Python / Qiskit / Cirq / CUDA-Q',
      'Circuit Transpilation & Gate Synthesis',
    ],
    educationPath:
      'High School Physics + Math → B.Tech / B.S. in CS, Physics, or Math → Quantum Software Internships & Open-Source Libraries',
    organizations: 'IBM Quantum, Google Quantum AI, Quantinuum, Xanadu, QpiAI',
    recommendedModuleId: 6,
    recommendedLabLabel: 'Module 6: Deutsch-Jozsa Oracle',
  },
  {
    id: 'hardware',
    title: 'Quantum Mechanics & Hardware Physicist',
    discipline: 'Quantum Mechanics',
    summary:
      'Engineer physical qubits at the atomic and cryogenic frontier—superconducting transmons cooled to 15 millikelvin, laser-cooled trapped ions, neutral atom tweezers, and photonic chips.',
    coreSkills: [
      'Quantum Mechanics & Wavefunction Dynamics',
      'Electromagnetism & Microwave Cavities',
      'Cryogenics, Lasers & Vacuum Systems',
      'Coherence Time (T1 / T2) Characterization',
    ],
    educationPath:
      'CBSE Class 11–12 Physics → B.S. / M.Sc. in Physics or Electrical Engineering → Ph.D. or National Quantum Mission Hardware Labs',
    organizations: 'IISc / IIT Quantum Labs, Rigetti, IonQ, QuEra, PsiQuantum',
    recommendedModuleId: 2,
    recommendedLabLabel: 'Module 2: Bloch Phase Rotations',
  },
  {
    id: 'qec',
    title: 'Fault-Tolerant & Error Correction Architect',
    discipline: 'Quantum Computing',
    summary:
      'Bridge noisy NISQ hardware and utility-scale fault-tolerant machines by building surface codes, LDPC stabilizer decoders, and real-time syndrome extraction pipelines.',
    coreSkills: [
      'Stabilizer Formalism & Parity Checks',
      'Real-Time Syndrome Decoding (MWPM)',
      'CNOT Routing & Native Gate Topology',
      'Low-Latency FPGA / Control Electronics',
    ],
    educationPath:
      'Computer Architecture + Physics → B.Tech / M.S. in ECE, CS, or Applied Physics → Fault-Tolerant Architecture Teams',
    organizations: 'Google Quantum AI, Riverlane, Microsoft Azure Quantum, Alice & Bob',
    recommendedModuleId: 9,
    recommendedLabLabel: 'Module 9: Bit-Flip Error Syndrome',
  },
  {
    id: 'crypto',
    title: 'Quantum Cryptography & Quantum Internet Engineer',
    discipline: 'Security & Networks',
    summary:
      'Secure banking, satellites, and defense communications against future Shor-capable computers using Quantum Key Distribution (QKD), entanglement repeaters, and post-quantum lattice standards.',
    coreSkills: [
      'Bell Entanglement & E91 / BB84 Protocols',
      'Quantum Teleportation & Repeater Swapping',
      'NIST Post-Quantum Lattice Cryptography',
      'Optical Fiber & Free-Space Photon Links',
    ],
    educationPath:
      'Discrete Math + Optics → B.Tech in CS / Cybersecurity or Photonics → Quantum Communications Startups & Space Agencies',
    organizations: 'ISRO Quantum Comms, Toshiba Quantum, QNu Labs, Cisco Quantum, ID Quantique',
    recommendedModuleId: 10,
    recommendedLabLabel: 'Module 10: 4-Qubit Repeater Swap',
  },
  {
    id: 'simulation',
    title: 'Quantum Chemistry, Materials & Sensing Scientist',
    discipline: 'Quantum Mechanics',
    summary:
      'Model molecular catalysis, battery electrolytes, and nitrogen-vacancy diamond sensors at exact quantum precision—unlocking breakthroughs impossible for brute-force supercomputers.',
    coreSkills: [
      'Hamiltonian Mapping & Multi-Qubit GHZ States',
      'Molecular Orbital & Condensed Matter Theory',
      'Quantum Magnetometry & Atomic Clocks',
      'Scientific Computing & Statistical Estimation',
    ],
    educationPath:
      'Chemistry + Physics + Calculus → B.S. / Integrated M.S. in Chemistry, Materials Science, or Engineering Physics',
    organizations: 'SandboxAQ, Phasecraft, Zapata, BASF / Pharma R&D, TIFR',
    recommendedModuleId: 5,
    recommendedLabLabel: 'Module 5: 3-Qubit GHZ Capstone',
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

interface QuantumCareersHubProps {
  careerAccess: CareerAccessRecord | null;
  onUnlockedCareerAccess: (record: CareerAccessRecord) => void;
  onLaunchModuleById: (moduleId: number) => void;
}

export const QuantumCareersHub: React.FC<QuantumCareersHubProps> = ({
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
          `Access denied (${nextUser.email || 'unknown account'}): Only ${PRIMARY_CREATOR_EMAIL} is authorized to sign in as Creator and publish newsletters.`
        );
        setAuthReady(true);
        return;
      }
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load newsletter blog posts (public published posts OR all posts if creator)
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

  // Load subscriber list ONLY when verified creator is authenticated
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
            sourcePage: String(data.sourcePage || '/'),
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
    const subject = encodeURIComponent('Q-Sandbox Quantum Dispatch Newsletter');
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
      // Fallback ignored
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
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `newsletter_subscribers/${subId}`
      );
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
        setPostSuccessMsg('Newsletter blog post updated.');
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
          postPublished
            ? 'New newsletter blog post published live!'
            : 'Saved as creator-only draft.'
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
    <div className="py-10 sm:py-14 space-y-12 border-b border-[#CFE3E2]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Page Header */}
        <header className="space-y-4 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#457B9D]/30 bg-[#A8DADC]/35 text-[11px] font-mono font-semibold tracking-wider text-[#1D3557]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E63946]" aria-hidden="true" />
            <span>QUANTUM CAREERS ATLAS &amp; CREATOR NEWSLETTER</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D3557] leading-tight">
            Future Career Options in Quantum Mechanics &amp; Quantum Computing
          </h1>

          <p className="text-sm sm:text-base text-[#3B5875] leading-relaxed">
            Explore the five highest-growth roles across quantum computing, quantum physics hardware, error correction, and post-quantum security—plus read verified newsletter dispatches written by{' '}
            <span className="font-semibold text-[#1D3557]">
              B.P.K. Siddharth (Founder Q-Sandbox)
            </span>
            .
          </p>
        </header>

        {/* Gmail + Name Newsletter Landing Gate */}
        <NewsletterSignupCard
          sourcePage="/careers/quantum-computing-futures"
          careerAccess={careerAccess}
          onUnlocked={onUnlockedCareerAccess}
          compact
        />

        {/* Section 1: Future Quantum Career Options (Unlocked by Name+Gmail or Creator) */}
        <section
          aria-labelledby="career-atlas-heading"
          className="space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
                <Briefcase className="w-3.5 h-3.5" />
                <span>5 HIGH-GROWTH QUANTUM PATHWAYS</span>
              </span>
              <h2
                id="career-atlas-heading"
                className="font-display text-2xl font-bold text-[#1D3557]"
              >
                Quantum Mechanics &amp; Quantum Computing Career Roadmap
              </h2>
            </div>

            {isCareersUnlocked ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4FBF6] border border-[#457B9D]/40 text-xs font-semibold text-[#1D3557]">
                <CheckCircle2 className="w-4 h-4 text-[#457B9D]" />
                <span>Career Atlas Unlocked</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF5F5] border border-[#E63946]/30 text-xs font-semibold text-[#E63946]">
                <Lock className="w-3.5 h-3.5" />
                <span>Enter Name &amp; Gmail Above to Unlock Full Details</span>
              </span>
            )}
          </div>

          {!isCareersUnlocked ? (
            <div className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 opacity-75">
                {CAREER_TRACKS.slice(0, 3).map((track) => (
                  <div
                    key={track.id}
                    className="p-4 rounded-xl border border-[#DCECEB] bg-[#F7FCF9] space-y-2"
                  >
                    <span className="text-[10px] font-mono font-bold uppercase text-[#457B9D]">
                      {track.discipline}
                    </span>
                    <h3 className="font-display font-bold text-sm text-[#1D3557]">
                      {track.title}
                    </h3>
                    <p className="text-xs text-[#4A6884] line-clamp-2">
                      {track.summary}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3F0EF]">
                <p className="text-xs sm:text-sm text-[#3B5875]">
                  Submit your <strong className="text-[#1D3557]">Name and Gmail</strong> in the newsletter box above to unlock all 5 career blueprints, degree pathways, hiring labs, and hands-on simulator links.
                </p>
                <a
                  href="#qsb-sub-name-/careers/quantum-computing-futures"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs font-semibold transition-colors"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Unlock with Gmail</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {CAREER_TRACKS.map((track) => (
                <article
                  key={track.id}
                  className="bg-white border border-[#CFE3E2] rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#A8DADC]/45 text-[#1D3557] border border-[#457B9D]/30">
                        <Atom className="w-3.5 h-3.5 text-[#457B9D]" />
                        <span>{track.discipline}</span>
                      </span>
                      <span className="text-[11px] font-mono text-[#4A6884]">
                        Active Hiring Track
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#1D3557]">
                      {track.title}
                    </h3>

                    <p className="text-sm text-[#3B5875] leading-relaxed">
                      {track.summary}
                    </p>

                    <div className="space-y-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#457B9D] block">
                        Core Technical Skills
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {track.coreSkills.map((skill) => (
                          <span
                            key={skill}
                            className="text-xs px-2.5 py-1 rounded-lg bg-[#F7FCF9] border border-[#DCECEB] text-[#1D3557] font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                      <div className="p-3 rounded-xl bg-[#F7FCF9] border border-[#DCECEB] space-y-1">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#457B9D] block">
                          High School to Career Path
                        </span>
                        <p className="text-[#1D3557] leading-snug">
                          {track.educationPath}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F7FCF9] border border-[#DCECEB] space-y-1">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#457B9D] block">
                          Key Research &amp; Hiring Labs
                        </span>
                        <p className="text-[#1D3557] leading-snug">
                          {track.organizations}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E3F0EF] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#4A6884]">
                      Practice prerequisite skill now:
                    </span>
                    <button
                      type="button"
                      onClick={() => onLaunchModuleById(track.recommendedModuleId)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#457B9D] hover:bg-[#1D3557] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Cpu className="w-3.5 h-3.5" />
                      <span>{track.recommendedLabLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Creator-Only Newsletter Blog & Dispatches */}
        <section
          aria-labelledby="newsletter-blog-heading"
          className="space-y-6 pt-4 border-t border-[#CFE3E2]"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>CREATOR NEWSLETTER DISPATCHES</span>
              </span>
              <h2
                id="newsletter-blog-heading"
                className="font-display text-2xl font-bold text-[#1D3557]"
              >
                Quantum Careers &amp; Research Blog
              </h2>
              <p className="text-xs sm:text-sm text-[#4A6884]">
                Written by{' '}
                <span className="font-semibold text-[#1D3557]">
                  B.P.K. Siddharth (Founder Q-Sandbox)
                </span>
                . Visitors can read all published issues; publishing is strictly creator-locked.
              </p>
            </div>

            {/* Creator Auth Status Pill */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!user ? (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleCreatorSignIn}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-[#A8DADC]/30 text-[#1D3557] border border-[#CFE3E2] hover:border-[#457B9D] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#457B9D]" />
                  <span>{authBusy ? 'Signing in...' : 'Creator Sign-In'}</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border ${
                      isCreator
                        ? 'bg-[#A8DADC]/45 border-[#457B9D] text-[#1D3557] font-bold'
                        : 'bg-[#FFF5F5] border-[#E63946]/30 text-[#E63946]'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>
                      {user.email} {isCreator ? '(Creator)' : '(Read-Only)'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => void signOutCreator()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F7FCF9] border border-[#CFE3E2] text-xs font-semibold text-[#3B5875] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {authError && (
            <p className="text-xs text-[#E63946] bg-[#FFF5F5] border border-[#E63946]/30 rounded-xl p-3">
              {authError}
            </p>
          )}

          {user && !isCreator && (
            <div className="bg-[#FFF5F5] border border-[#E63946]/30 rounded-xl p-4 flex items-start gap-3 text-xs text-[#1D3557]">
              <Shield className="w-4 h-4 text-[#E63946] shrink-0 mt-0.5" />
              <div>
                <strong>Creator Access Restricted:</strong> You are signed in as{' '}
                <span className="font-mono">{user.email}</span>. Only the creator account (
                <span className="font-mono font-semibold">{PRIMARY_CREATOR_EMAIL}</span>) can
                publish, edit, or delete newsletter blog posts or view subscriber Gmails.
              </div>
            </div>
          )}

          {/* CREATOR STUDIO (Only rendered & allowed when verified creator signs in) */}
          {isCreator && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#E7F4EB]/70 border-2 border-[#457B9D] rounded-2xl p-5 sm:p-6">
              {/* Left: Blog Post Composer */}
              <div className="lg:col-span-7 bg-white border border-[#CFE3E2] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#E3F0EF] pb-3">
                  <div className="flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-[#457B9D]" />
                    <h3 className="font-display font-bold text-base text-[#1D3557]">
                      {editingPostId
                        ? 'Edit Newsletter Blog Post'
                        : 'Publish New Newsletter Blog Post'}
                    </h3>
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
                      className="text-xs text-[#457B9D] hover:text-[#1D3557] font-semibold cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSavePost} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[11px] font-mono font-bold uppercase text-[#1D3557]">
                        Post Title
                      </label>
                      <input
                        type="text"
                        required
                        minLength={BLUEPRINT_LIMITS.postTitleMin}
                        maxLength={BLUEPRINT_LIMITS.postTitleMax}
                        value={postTitle}
                        onChange={(e) => setPostTitle(e.target.value)}
                        placeholder="e.g. Why High Schoolers Should Learn Quantum Error Correction"
                        className="w-full px-3 py-2 rounded-lg border border-[#CFE3E2] text-xs sm:text-sm text-[#1D3557] focus:outline-none focus:border-[#457B9D]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono font-bold uppercase text-[#1D3557]">
                        Category
                      </label>
                      <select
                        value={postCategory}
                        onChange={(e) =>
                          setPostCategory(e.target.value as NewsletterCategory)
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#CFE3E2] text-xs sm:text-sm text-[#1D3557] bg-white focus:outline-none focus:border-[#457B9D]"
                      >
                        {NEWSLETTER_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono font-bold uppercase text-[#1D3557]">
                      Short Newsletter Summary
                    </label>
                    <input
                      type="text"
                      required
                      minLength={BLUEPRINT_LIMITS.postSummaryMin}
                      maxLength={BLUEPRINT_LIMITS.postSummaryMax}
                      value={postSummary}
                      onChange={(e) => setPostSummary(e.target.value)}
                      placeholder="A concise 1-2 sentence preview shown in the Quantum Careers blog feed..."
                      className="w-full px-3 py-2 rounded-lg border border-[#CFE3E2] text-xs sm:text-sm text-[#1D3557] focus:outline-none focus:border-[#457B9D]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono font-bold uppercase text-[#1D3557]">
                      Full Article / Newsletter Dispatch Content
                    </label>
                    <textarea
                      required
                      rows={6}
                      minLength={BLUEPRINT_LIMITS.postContentMin}
                      maxLength={BLUEPRINT_LIMITS.postContentMax}
                      value={postContent}
                      onChange={(e) => setPostContent(e.target.value)}
                      placeholder="Write your newsletter dispatch, career advice, or quantum mechanics breakdown..."
                      className="w-full px-3 py-2 rounded-lg border border-[#CFE3E2] text-xs sm:text-sm text-[#1D3557] focus:outline-none focus:border-[#457B9D]"
                    />
                  </div>

                  {postFormError && (
                    <p className="text-xs text-[#E63946] bg-[#FFF5F5] border border-[#E63946]/25 rounded-lg px-3 py-2">
                      {postFormError}
                    </p>
                  )}

                  {postSuccessMsg && (
                    <p className="text-xs text-[#1D3557] bg-[#A8DADC]/35 border border-[#457B9D]/40 rounded-lg px-3 py-2">
                      {postSuccessMsg}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs text-[#1D3557] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={postPublished}
                        onChange={(e) => setPostPublished(e.target.checked)}
                        className="rounded border-[#457B9D]"
                      />
                      <span>Publish visibly to all readers</span>
                    </label>

                    <button
                      type="submit"
                      disabled={postSaving}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {postSaving
                          ? 'Saving...'
                          : editingPostId
                          ? 'Save Changes'
                          : 'Publish Newsletter Post'}
                      </span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Right: Subscriber Gmails Inbox for sidz.official1@gmail.com */}
              <div className="lg:col-span-5 bg-white border border-[#CFE3E2] rounded-xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E3F0EF] pb-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#457B9D]" />
                      <h3 className="font-display font-bold text-base text-[#1D3557]">
                        Subscriber Gmails ({subscribers.length})
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-[#457B9D]">
                      {PRIMARY_CREATOR_EMAIL}
                    </span>
                  </div>

                  {/* Quick Outreach Actions */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={subscribers.length === 0}
                      onClick={() => void handleCopyAllEmails()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7FCF9] hover:bg-[#A8DADC]/35 disabled:opacity-50 border border-[#CFE3E2] text-xs font-semibold text-[#1D3557] cursor-pointer"
                    >
                      {copiedEmails ? (
                        <Check className="w-3.5 h-3.5 text-[#457B9D]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#457B9D]" />
                      )}
                      <span>{copiedEmails ? 'Copied All!' : 'Copy Gmails'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={subscribers.length === 0}
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7FCF9] hover:bg-[#A8DADC]/35 disabled:opacity-50 border border-[#CFE3E2] text-xs font-semibold text-[#1D3557] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#457B9D]" />
                      <span>Export CSV</span>
                    </button>

                    <a
                      href={mailtoBccHref}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        subscribers.length > 0
                          ? 'bg-[#457B9D] hover:bg-[#1D3557] text-white'
                          : 'bg-[#E3F0EF] text-[#64829E] pointer-events-none'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Compose Newsletter</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {/* Subscriber List */}
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                    {subscribers.length === 0 ? (
                      <p className="text-xs text-[#4A6884] bg-[#F7FCF9] border border-[#DCECEB] rounded-lg p-3">
                        No subscribers recorded yet. When visitors enter their Name and Gmail, they appear here automatically.
                      </p>
                    ) : (
                      subscribers.map((sub) => (
                        <div
                          key={sub.id}
                          className="p-2.5 rounded-lg bg-[#F7FCF9] border border-[#DCECEB] flex items-start justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-[#1D3557] truncate">
                              {sub.name}
                            </div>
                            <div className="font-mono text-[11px] text-[#457B9D] truncate">
                              {sub.email}
                            </div>
                            <div className="text-[10px] text-[#4A6884] truncate mt-0.5">
                              {sub.interestedTrack}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDeleteSubscriber(sub.id)}
                            title="Remove subscriber"
                            className="p-1 text-[#64829E] hover:text-[#E63946] cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Published Newsletter Blog Feed */}
          {posts.length === 0 ? (
            <div className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#A8DADC]/45 text-[#1D3557]">
                  <Sparkles className="w-3.5 h-3.5 text-[#457B9D]" />
                  <span>CREATOR DISPATCH · ISSUE #01 PREVIEW</span>
                </span>
                <span className="text-xs font-medium text-[#4A6884]">
                  Written by B.P.K. Siddharth (Founder Q-Sandbox)
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#1D3557]">
                Welcome to the Q-Sandbox Quantum Careers &amp; Research Newsletter
              </h3>
              <p className="text-sm text-[#3B5875] leading-relaxed">
                This creator-only blog publishes curated breakdowns of quantum computing internships, university research tracks, and circuit design insights written by{' '}
                <strong className="text-[#1D3557]">B.P.K. Siddharth (Founder Q-Sandbox)</strong>.
                Subscribe above with your Name and Gmail to receive every new issue!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {posts.map((post) => {
                const isExpanded = expandedPostId === post.id;
                return (
                  <article
                    key={post.id}
                    className="bg-white border border-[#CFE3E2] rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#A8DADC]/45 text-[#1D3557] border border-[#457B9D]/25">
                          <Globe className="w-3 h-3 text-[#457B9D]" />
                          <span>{post.category}</span>
                        </span>
                        <div className="flex items-center gap-2 text-[11px] font-mono text-[#4A6884]">
                          {!post.published && (
                            <span className="px-2 py-0.5 rounded bg-[#E63946]/10 text-[#E63946] font-bold">
                              DRAFT
                            </span>
                          )}
                          <span>
                            {new Date(post.createdAtMs).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>

                      <h3 className="font-display text-xl font-bold text-[#1D3557] leading-snug">
                        {post.title}
                      </h3>

                      <p className="text-[11px] font-mono text-[#457B9D]">
                        Written by B.P.K. Siddharth (Founder Q-Sandbox)
                      </p>

                      <p className="text-sm text-[#3B5875] leading-relaxed">
                        {post.summary}
                      </p>

                      {isExpanded && (
                        <div className="pt-3 border-t border-[#E3F0EF] text-sm text-[#1D3557] leading-relaxed whitespace-pre-line">
                          {post.content}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#E3F0EF] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPostId(isExpanded ? null : post.id)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#457B9D] hover:text-[#1D3557] cursor-pointer"
                      >
                        <span>{isExpanded ? 'Show Summary Only' : 'Read Full Newsletter Post'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {isCreator && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditPost(post)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7FCF9] hover:bg-[#A8DADC]/35 border border-[#CFE3E2] text-xs font-semibold text-[#1D3557] cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeletePost(post.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF5F5] hover:bg-[#E63946]/15 border border-[#E63946]/30 text-xs font-semibold text-[#E63946] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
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

        {/* Section 3: About Me (Founder) */}
        <AboutFounderSection compact />
      </div>
    </div>
  );
};
