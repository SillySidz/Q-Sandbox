import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Cpu,
  FileText,
  HelpCircle,
  Instagram,
  Layers,
  Linkedin,
  Play,
  QrCode,
  Search,
  Sparkles,
} from 'lucide-react';
import { COURSE_LEVELS, VIDEO_EXPLAINERS } from '../lib/courseCurriculum';
import {
  DeviceBootcampRecord,
  StreakState,
  UserUxPreferences,
  formatCertificateHolderName,
} from '../lib/deviceCredential';
import { BreadcrumbItem } from '../lib/routes';
import { SHARED_FAQ } from '../lib/seo';
import { PageShell } from './PageShell';

const VideoExplainerSection = lazy(() =>
  import('./VideoExplainerSection').then((m) => ({
    default: m.VideoExplainerSection,
  }))
);
import {
  BEGINNER_LEVEL_PATH,
  BeginnerLevelNode,
  LessonThumbnailSvg,
  PLAIN_ENGLISH_GLOSSARY,
} from './QuantumIllustrations';
import { INSTAGRAM_URL, LINKEDIN_URL } from './Footer';

interface LearnPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  completedChapters: number[];
  completedLabsCount: number;
  totalLabsCount: number;
  deviceRecord?: DeviceBootcampRecord;
  streakState?: StreakState;
  lastCompletedClause?: string | null;
  uxPrefs: UserUxPreferences;
  onUpdateUxPrefs: (patch: Partial<UserUxPreferences>) => void;
  onSelectLesson?: (lessonId: number, title: string) => void;
  onToggleChapterComplete: (level: number) => void;
  onNavigate: (path: string) => void;
  onPracticeLevelInSimulator: (levelId: number) => void;
  onOpenCertificate: () => void;
}

interface FlattenedLesson {
  key: string;
  levelId: number;
  videoIndex: number;
  friendlyChapterTitle: string;
  sketchKey: BeginnerLevelNode['sketchKey'];
  technicalHint: string;
  title: string;
  durationStr: string;
  durationMinutes: number;
  speaker: string;
  source: string;
  oneLiner: string;
  longDescription: string;
  tag: string;
}


const COMPANION_QUIZ = [
  {
    id: 1,
    q: 'What does looking at (measuring) a spinning qubit do?',
    options: ['Fixes it into 0 or 1', 'Doubles the circuit wires'],
    correct: 0,
  },
  {
    id: 2,
    q: 'What happens when opposite quantum waves meet?',
    options: ['They speed up qubits', 'They cancel wrong outcomes out'],
    correct: 1,
  },
  {
    id: 3,
    q: 'What are quantum gates like inside Circuit Studio?',
    options: ['Tiny visual instructions on wires', 'Heavy Python compiler files'],
    correct: 0,
  },
];

const LEVEL_3_SAMPLE_EXAM = [
  {
    id: 'l3_q1',
    prompt: '1. Before measurement, a spinning qubit in superposition holds:',
    options: ['Amplitudes for both |0⟩ and |1⟩', 'Both 0 and 1 on readout simultaneously'],
    correctIdx: 0,
  },
  {
    id: 'l3_q2',
    prompt: '2. Applying one Hadamard (H) gate to |0⟩ produces roughly:',
    options: ['100% |1⟩ every shot', '50% |0⟩ and 50% |1⟩ over 1,000 shots'],
    correctIdx: 1,
  },
  {
    id: 'l3_q3',
    prompt: '3. Which gate flips |0⟩ to |1⟩ with 100% certainty?',
    options: ['Pauli-X (NOT)', 'Pauli-Z (Phase Flip)'],
    correctIdx: 0,
  },
  {
    id: 'l3_q4',
    prompt: '4. What does a Pauli-Z gate change on |1⟩?',
    options: ['Flips the hidden phase sign (−1) on |1⟩', 'Deletes the qubit wire'],
    correctIdx: 0,
  },
  {
    id: 'l3_q5',
    prompt: '5. Why do we repeat quantum measurements 1,000 times?',
    options: ['Each single shot returns one bit; repeats reveal true odds', 'To recharge the quantum processor'],
    correctIdx: 0,
  },
];

function parseMinutes(dur: string): number {
  const m = parseInt(dur.split(':')[0] || '8', 10);
  return Number.isNaN(m) ? 8 : m;
}

export const LearnPageView: React.FC<LearnPageViewProps> = ({
  breadcrumbs,
  completedChapters,
  completedLabsCount,
  totalLabsCount,
  deviceRecord,
  streakState,
  lastCompletedClause,
  uxPrefs,
  onUpdateUxPrefs,
  onSelectLesson,
  onToggleChapterComplete,
  onNavigate,
  onPracticeLevelInSimulator,
  onOpenCertificate,
}) => {
  // Beginner defaults to Level 0 active on the path map, while chapter stage starts cleanly on Chapter 1
  const [activePathLevel, setActivePathLevel] = useState<number>(0);
  const [selectedChapterId, setSelectedChapterId] = useState<number>(1);
  const [playerVideoIndex, setPlayerVideoIndex] = useState<number>(0);
  const [playerMediaTab, setPlayerMediaTab] = useState<'video' | 'handwritten_notes'>('video');
  const [selectionVersion, setSelectionVersion] = useState<number>(0);

  // Library Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [levelRangeFilter, setLevelRangeFilter] = useState<'all' | '1-4' | '5-8'>('all');
  const [durationFilter, setDurationFilter] = useState<'all' | 'short' | 'deep'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'videos' | 'notes'>('all');
  const [visibleCount, setVisibleCount] = useState<number>(6);
  const [expandedLessonKeys, setExpandedLessonKeys] = useState<Record<string, boolean>>({});

  // Study Companion Tabs & States
  const [companionTab, setCompanionTab] = useState<
    'notes' | 'misconceptions' | 'formulas' | 'quiz' | 'glossary'
  >('notes');
  const [activeGlossaryTerm, setActiveGlossaryTerm] = useState<string>('Qubit');
  const [quizResponses, setQuizResponses] = useState<Record<number, number>>({});
  const [level3SampleOpen, setLevel3SampleOpen] = useState<boolean>(false);
  const [level3SampleAnswers, setLevel3SampleAnswers] = useState<Record<string, number>>({});
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    if (qParam && qParam.trim()) {
      setSearchQuery(qParam.trim());
    }
    if (params.get('sample') === 'level3') {
      setActivePathLevel(3);
      setSelectedChapterId(3);
      setLevel3SampleOpen(true);
    }
  }, []);

  const allLessons: FlattenedLesson[] = useMemo(() => {
    const items: FlattenedLesson[] = [];
    for (const lvl of COURSE_LEVELS) {
      const explainer = VIDEO_EXPLAINERS[lvl.id];
      const pathMeta =
        BEGINNER_LEVEL_PATH.find((n) => n.level === lvl.id) || BEGINNER_LEVEL_PATH[1];
      const vids = explainer?.videos || [];
      vids.forEach((v, idx) => {
        const mins = parseMinutes(v.duration);
        items.push({
          key: `ch${lvl.id}-v${idx}`,
          levelId: lvl.id,
          videoIndex: idx,
          friendlyChapterTitle: pathMeta.friendlyTitle,
          sketchKey: pathMeta.sketchKey,
          technicalHint: pathMeta.technicalHint,
          title: v.title,
          durationStr: v.duration,
          durationMinutes: mins,
          speaker: v.speaker,
          source: v.source,
          oneLiner: pathMeta.outcome,
          longDescription: v.description,
          tag: v.tag,
        });
      });
    }
    return items;
  }, []);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLessons.filter((item) => {
      if (levelRangeFilter === '1-4' && item.levelId > 4) return false;
      if (levelRangeFilter === '5-8' && item.levelId < 5) return false;
      if (durationFilter === 'short' && item.durationMinutes > 10) return false;
      if (durationFilter === 'deep' && item.durationMinutes <= 10) return false;
      if (typeFilter === 'notes' && item.videoIndex > 0) return false; // 1 clean ruled-note summary card per chapter
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.friendlyChapterTitle.toLowerCase().includes(q) ||
        item.oneLiner.toLowerCase().includes(q) ||
        item.technicalHint.toLowerCase().includes(q)
      );
    });
  }, [allLessons, durationFilter, levelRangeFilter, searchQuery, typeFilter]);

  const visibleLessons = filteredLessons.slice(0, visibleCount);
  const pathProgressPct = Math.round(
    (completedChapters.length / BEGINNER_LEVEL_PATH.length) * 100
  );

  const openLessonInPlayer = (
    levelId: number,
    videoIdx: number,
    tab: 'video' | 'handwritten_notes'
  ) => {
    setActivePathLevel(levelId);
    setSelectedChapterId(levelId);
    setPlayerVideoIndex(videoIdx);
    setPlayerMediaTab(tab);
    setSelectionVersion((v) => v + 1);
    const meta = BEGINNER_LEVEL_PATH.find((n) => n.level === levelId);
    if (onSelectLesson && meta) {
      onSelectLesson(levelId, `Level ${levelId}: ${meta.friendlyTitle}`);
    }
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePathNodeClick = (node: BeginnerLevelNode) => {
    setActivePathLevel(node.level);
    if (node.level === 0) {
      onNavigate('/basics');
      return;
    }
    if (node.level === 7) {
      onNavigate('/studio');
      return;
    }
    if (node.level === 8) {
      onNavigate('/labs');
      return;
    }
    openLessonInPlayer(node.level, 0, 'video');
  };

  const activeChapterData = VIDEO_EXPLAINERS[selectedChapterId] || VIDEO_EXPLAINERS[1];
  const activeNodeMeta =
    BEGINNER_LEVEL_PATH.find((n) => n.level === selectedChapterId) || BEGINNER_LEVEL_PATH[1];
  const activeGlossaryObj =
    PLAIN_ENGLISH_GLOSSARY.find((g) => g.term === activeGlossaryTerm) ||
    PLAIN_ENGLISH_GLOSSARY[0];

  return (
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="Guided Learning Path · Levels 0–8"
      heading="Learn Quantum Computing Step by Step"
      subtitle="Start from zero with plain-English analogies, explore visual video chapters and ruled notes, then test yourself in Circuit Studio."
      primaryAction={{
        label: 'Start Level 0',
        href: '/basics',
        onClick: () => onNavigate('/basics'),
      }}
      secondaryAction={{
        label: 'Open Studio',
        href: '/studio',
        onClick: () => onNavigate('/studio'),
      }}
    >
      <div className="space-y-12">
        {/* 1. Connected Winding Learning Path Map (Level 0 -> Level 8) */}
        <section
          aria-labelledby="path-map-heading"
          className="qsb-glass rounded-[28px] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <Compass className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
                <span>Connected Roadmap</span>
              </div>
              <h2
                id="path-map-heading"
                className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]"
              >
                Your Quantum Journey (Level 0 → Level 8)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {streakState && streakState.currentDays > 0 && (
                <div className="px-3 py-2 rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5] tabular-nums">
                  {Math.max(0, 30 - streakState.currentDays)} days to your 30-day badge · {streakState.freezesLeft}{' '}
                  {streakState.freezesLeft === 1 ? 'freeze' : 'freezes'} left
                </div>
              )}
              <div className="px-3.5 py-2 rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] text-xs font-mono text-[#123A57] dark:text-[#EBF5F7] tabular-nums">
                {completedChapters.length}/{BEGINNER_LEVEL_PATH.length} Steps Complete ({pathProgressPct}%)
                {lastCompletedClause ? ` · ${lastCompletedClause}` : ''}
              </div>
              <a
                href="/basics"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/basics');
                }}
                className="qsb-btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold cursor-pointer"
              >
                <span>Open Level 0</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
              </a>
            </div>
          </div>

          {/* Animated SVG Progress Connecting Line */}
          <div className="w-full overflow-hidden rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5] mb-1.5">
              <span>Start · Level 0 First Contact</span>
              <span>Finish · Level 8 Capstone</span>
            </div>
            <svg viewBox="0 0 900 18" className="w-full h-4">
              <line x1="8" y1="9" x2="892" y2="9" className="stroke-[#CFE3E2] dark:stroke-[#233D54]" strokeWidth="4" strokeLinecap="round" />
              <line
                x1="8"
                y1="9"
                x2={Math.max(48, 8 + (884 * Math.max(1, completedChapters.length)) / 9)}
                y2="9"
                className="animate-path-draw stroke-[#C7A66A] dark:stroke-[#DFBF84]"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {BEGINNER_LEVEL_PATH.map((n, i) => {
                const cx = 16 + i * 108;
                const done = completedChapters.includes(n.level);
                const active = activePathLevel === n.level;
                return (
                  <circle
                    key={n.level}
                    cx={cx}
                    cy="9"
                    r={active ? 6 : 4.5}
                    className={
                      done
                        ? 'fill-[#123A57] dark:fill-[#7FD1D8] stroke-[#123A57] dark:stroke-[#7FD1D8]'
                        : active
                        ? 'fill-[#C7A66A] dark:fill-[#DFBF84] stroke-[#123A57] dark:stroke-[#DFBF84]'
                        : 'fill-white dark:fill-[#0B1826] stroke-[#457B9D] dark:stroke-[#7FD1D8]'
                    }
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
          </div>

          {/* Winding Path Grid with Level 0 Default Active */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BEGINNER_LEVEL_PATH.map((node) => {
              const isActive = activePathLevel === node.level;
              const isDone = completedChapters.includes(node.level);
              const statusText = isDone ? 'Completed' : isActive ? 'Active' : 'Unlocked';

              return (
                <div
                  key={node.level}
                  title={node.technicalHint}
                  className={`qsb-card-interactive rounded-[22px] p-4 sm:p-5 border flex flex-col justify-between gap-3 ${
                    isActive
                      ? 'bg-white dark:bg-[#0F2030] border-[#C7A66A] dark:border-[#DFBF84] ring-2 ring-[#C7A66A]/25'
                      : isDone
                      ? 'border-[#457B9D]/55 dark:border-[#7FD1D8]/50 bg-[#A8DADC]/15 dark:bg-[#142B3E]'
                      : 'bg-white dark:bg-[#0F2030] border-[#CFE3E2] dark:border-[#233D54]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handlePathNodeClick(node)}
                    className="text-left space-y-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] rounded-xl"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                        <span>
                          Level {node.level} · {node.duration}
                        </span>
                        {node.level >= 4 && (
                          <span
                            title="Included in your Pro track"
                            className="text-[10px] font-mono font-bold text-[#C7A66A] dark:text-[#FFE7A8] bg-[#FFE7A8]/25 dark:bg-[#2F2411] border border-[#C7A66A]/45 dark:border-[#DFBF84]/40 px-1.5 py-0.2 rounded"
                          >
                            Pro
                          </span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px]">
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                        ) : isActive ? (
                          <Sparkles className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                        ) : (
                          <Play className="w-3 h-3 text-[#457B9D] dark:text-[#7FD1D8]" />
                        )}
                        <span>{statusText}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <LessonThumbnailSvg
                        sketchKey={node.sketchKey}
                        className="w-20 h-12 rounded-lg shrink-0 border border-[#CFE3E2]/70 dark:border-[#233D54]"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7] leading-snug">
                          {node.friendlyTitle}
                        </h3>
                        <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] leading-snug">
                          {node.shortHook}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-snug">{node.outcome}</p>
                  </button>

                  <div className="pt-2.5 border-t border-[#CFE3E2]/60 dark:border-[#233D54] flex items-center justify-between gap-2 text-xs">
                    <span
                      className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] truncate max-w-[180px]"
                      title={node.technicalHint}
                    >
                      {node.technicalHint}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleChapterComplete(node.level)}
                      aria-label={`Mark Level ${node.level} complete`}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors shrink-0 ${
                        isDone
                          ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white border-[#123A57] dark:border-[#7FD1D8]'
                          : 'bg-[#F6FBF8] dark:bg-[#13283B] text-[#123A57] dark:text-[#EBF5F7] border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D]'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      <span>{isDone ? 'Done' : 'Mark'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. Search & Filterable Visual Lesson Library (24 Lessons, 6 shown initially) */}
        <section aria-labelledby="lesson-library-heading" className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                Lesson Library · 24 Curated Lessons
              </p>
              <h2
                id="lesson-library-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#123A57] dark:text-[#EBF5F7]"
              >
                Visual Lessons &amp; Note Previews
              </h2>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(6);
                }}
                placeholder="Search qubit, waves, gates..."
                aria-label="Search lesson library"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] text-xs sm:text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/55 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
              />
            </div>
          </div>

          {/* Filter Strip: Level Range · Duration · Format Type */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-xs">
              {(
                [
                  { key: 'all', label: 'All Levels' },
                  { key: '1-4', label: 'Levels 1–4' },
                  { key: '5-8', label: 'Levels 5–8' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setLevelRangeFilter(tab.key);
                    setVisibleCount(6);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                    levelRangeFilter === tab.key
                      ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white'
                      : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-xs">
              {(
                [
                  { key: 'all', label: 'Any Length' },
                  { key: 'short', label: '≤ 10 min' },
                  { key: 'deep', label: '10+ min' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setDurationFilter(tab.key);
                    setVisibleCount(6);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                    durationFilter === tab.key
                      ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white'
                      : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-xs">
              {(
                [
                  { key: 'all', label: 'All Media' },
                  { key: 'videos', label: 'Videos Only' },
                  { key: 'notes', label: 'Notes Only' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setTypeFilter(tab.key);
                    setVisibleCount(6);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                    typeFilter === tab.key
                      ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white'
                      : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Visual Lesson Cards (Max 6 initially) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleLessons.map((lesson) => {
              const detailsOpen = Boolean(expandedLessonKeys[lesson.key]);
              const isChapterDone = completedChapters.includes(lesson.levelId);

              return (
                <article
                  key={lesson.key}
                  className="qsb-glass qsb-card-interactive group rounded-[22px] p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    {/* Thumbnail with zoom on hover + pulsing play overlay */}
                    <button
                      type="button"
                      onClick={() =>
                        openLessonInPlayer(
                          lesson.levelId,
                          lesson.videoIndex,
                          typeFilter === 'notes' ? 'handwritten_notes' : 'video'
                        )
                      }
                      className="relative w-full overflow-hidden rounded-xl border border-[#CFE3E2] dark:border-[#233D54] cursor-pointer block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A66A]"
                    >
                      <div className="transition-transform duration-300 group-hover:scale-105">
                        <LessonThumbnailSvg sketchKey={lesson.sketchKey} className="w-full h-36" />
                      </div>
                      <span className="animate-play-pulse absolute inset-0 m-auto w-11 h-11 rounded-full bg-[#123A57]/90 dark:bg-[#2F6F95]/95 text-white flex items-center justify-center shadow-md">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </span>
                    </button>

                    {/* Clean single metadata row */}
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                      <span className="inline-flex items-center gap-1.5">
                        <span>
                          Level {lesson.levelId} · {lesson.friendlyChapterTitle}
                        </span>
                        {lesson.levelId >= 4 && (
                          <span
                            title="Included in your Pro track"
                            className="text-[10px] font-mono font-bold text-[#C7A66A] dark:text-[#FFE7A8] bg-[#FFE7A8]/25 dark:bg-[#2F2411] border border-[#C7A66A]/45 dark:border-[#DFBF84]/40 px-1.5 py-0.2 rounded"
                          >
                            Pro
                          </span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{lesson.durationStr}</span>
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7] leading-snug line-clamp-2">
                      {lesson.title}
                    </h3>

                    <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-snug line-clamp-1">
                      {lesson.oneLiner}
                    </p>
                  </div>

                  {/* Quick Notes/Myth Triggers + Accordion View Details */}
                  <div className="space-y-2.5 pt-2.5 border-t border-[#CFE3E2]/60 dark:border-[#233D54]">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            openLessonInPlayer(lesson.levelId, lesson.videoIndex, 'handwritten_notes')
                          }
                          title="Open chapter ruled notes"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6FBF8] dark:bg-[#13283B] hover:bg-[#A8DADC]/35 dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] text-[11px] font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                        >
                          <FileText className="w-3 h-3 text-[#457B9D] dark:text-[#7FD1D8]" />
                          <span>Notes</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChapterId(lesson.levelId);
                            setCompanionTab('misconceptions');
                            if (playerRef.current) {
                              playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }
                          }}
                          title="Inspect common misconception guide"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6FBF8] dark:bg-[#13283B] hover:bg-[#A8DADC]/35 dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] text-[11px] font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                        >
                          <AlertCircle className="w-3 h-3 text-[#C7A66A] dark:text-[#DFBF84]" />
                          <span>Myths</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isChapterDone ? 'bg-[#123A57] dark:bg-[#7FD1D8]' : 'bg-[#A8DADC] dark:bg-[#233D54]'
                          }`}
                          title={isChapterDone ? 'Chapter complete' : 'Ready to learn'}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLessonKeys((prev) => ({
                              ...prev,
                              [lesson.key]: !prev[lesson.key],
                            }))
                          }
                          className="text-[11px] font-semibold text-[#457B9D] dark:text-[#7FD1D8] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
                        >
                          {detailsOpen ? 'Hide details' : 'View details'}
                        </button>
                      </div>
                    </div>

                    {detailsOpen && (
                      <div className="rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-3 text-xs text-[#457B9D] dark:text-[#9CC3D5] space-y-1.5 animate-panel-enter">
                        <p className="leading-relaxed text-[#123A57] dark:text-[#EBF5F7]">{lesson.longDescription}</p>
                        <div className="text-[11px] font-mono">
                          {lesson.speaker} · {lesson.source}
                        </div>
                        <div className="text-[11px] font-mono text-[#457B9D] dark:text-[#7FD1D8]">
                          Physics topic: {lesson.technicalHint}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {visibleCount < filteredLessons.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-[#0F2030] hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7] transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span>
                  Load more lessons ({filteredLessons.length - visibleCount} remaining)
                </span>
              </button>
            </div>
          )}
        </section>

        {/* 3. Active Chapter Player & Handwritten Notes Stage */}
        <div ref={playerRef} className="scroll-mt-24 space-y-6">
          <Suspense
            fallback={
              <div className="bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] rounded-2xl p-6 min-h-[320px] flex items-center justify-center text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                Loading interactive video masterclass player…
              </div>
            }
          >
            <VideoExplainerSection
              levelId={selectedChapterId}
              initialVideoIndex={playerVideoIndex}
              initialMediaTab={playerMediaTab}
              selectionVersion={selectionVersion}
              showMath={uxPrefs.showMath}
              onToggleShowMath={() => onUpdateUxPrefs({ showMath: !uxPrefs.showMath })}
              onSelectLevel={(lvl) => openLessonInPlayer(lvl, 0, playerMediaTab)}
              onPracticeInSimulator={onPracticeLevelInSimulator}
            />
          </Suspense>

          {/* 4. Study Companion Tabs: Notes Preview · Misconceptions · Formulas · Quiz · Glossary */}
          <section className="qsb-glass rounded-[24px] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                  Level {selectedChapterId} Companion · {activeNodeMeta.friendlyTitle}
                </p>
                <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  Notes, Myths &amp; Plain-English Glossary
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] text-xs">
                {(
                  [
                    { key: 'notes', label: 'Notes', icon: FileText },
                    { key: 'misconceptions', label: 'Misconceptions', icon: AlertCircle },
                    { key: 'formulas', label: 'Formulas', icon: Cpu },
                    { key: 'quiz', label: 'Quiz', icon: HelpCircle },
                    { key: 'glossary', label: 'Plain English', icon: BookOpen },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setCompanionTab(t.key)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                        companionTab === t.key
                          ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white'
                          : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {companionTab === 'notes' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-panel-enter">
                {BEGINNER_LEVEL_PATH.filter((n) => n.level >= 1 && n.level <= 8).map((n) => {
                  const vData = VIDEO_EXPLAINERS[n.level];
                  return (
                    <button
                      key={n.level}
                      type="button"
                      onClick={() => openLessonInPlayer(n.level, 0, 'handwritten_notes')}
                      className="notebook-ruled text-left rounded-2xl border border-[#E2D6C0] dark:border-[#233D54] p-4 space-y-2 hover:border-[#C7A66A] transition-colors cursor-pointer bg-[#FFFDF9] dark:bg-[#0F2030]"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                        <span>Note #{n.level}</span>
                        <FileText className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                        {n.friendlyTitle}
                      </h3>
                      {uxPrefs.showMath ? (
                        <p className="font-mono text-[11px] text-[#123A57] dark:text-[#7FD1D8] bg-white/80 dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] px-2 py-1 rounded truncate">
                          {vData?.handwrittenNote.formulaBox.formula}
                        </p>
                      ) : (
                        <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] line-clamp-2">
                          {n.outcome}
                        </p>
                      )}
                      <span className="text-[11px] font-semibold text-[#457B9D] dark:text-[#7FD1D8] block pt-1">
                        Open ruled sheet →
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {companionTab === 'misconceptions' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-panel-enter">
                {activeChapterData.aiSummary.commonMisconceptions.map((m, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-5 space-y-2"
                  >
                    <div className="flex items-start gap-2 text-xs font-bold text-[#E63946] dark:text-[#F26D78]">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Myth: {m.myth}</span>
                    </div>
                    <p className="text-xs text-[#123A57] dark:text-[#EBF5F7] leading-relaxed pl-6">
                      <strong>Reality:</strong> {m.reality}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {companionTab === 'formulas' && (
              <div className="space-y-3 animate-panel-enter">
                {!uxPrefs.showMath ? (
                  <div className="rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                      Equations are hidden by default so concepts stay clutter-free.
                    </p>
                    <button
                      type="button"
                      onClick={() => onUpdateUxPrefs({ showMath: true })}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold cursor-pointer"
                    >
                      Show math formulas
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onUpdateUxPrefs({ showMath: false })}
                        className="text-xs font-semibold text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
                      >
                        Hide math
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeChapterData.aiSummary.examFormulasInPlainEnglish.map(
                        (formula, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] px-4 py-3 font-mono text-xs text-[#123A57] dark:text-[#EBF5F7]"
                          >
                            {formula}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {companionTab === 'quiz' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-panel-enter">
                {COMPANION_QUIZ.map((q) => {
                  const chosen = quizResponses[q.id];
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-4 space-y-3"
                    >
                      <div className="text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]">{q.q}</div>
                      <div className="space-y-1.5">
                        {q.options.map((opt, idx) => {
                          const picked = chosen === idx;
                          const right = idx === q.correct;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setQuizResponses((p) => ({ ...p, [q.id]: idx }))
                              }
                              className={`w-full text-left p-2.5 rounded-xl border text-xs cursor-pointer ${
                                picked
                                  ? right
                                    ? 'bg-[#A8DADC]/40 dark:bg-[#142B3E] border-[#457B9D] dark:border-[#7FD1D8] font-semibold text-[#123A57] dark:text-[#EBF5F7]'
                                    : 'bg-[#FFF5F5] dark:bg-[#3A171C] border-[#E63946]/50 dark:border-[#F26D78]/50 text-[#123A57] dark:text-[#FFBCC2]'
                                  : 'bg-white dark:bg-[#0B1826] border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5] hover:border-[#457B9D]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {companionTab === 'glossary' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-panel-enter">
                <div className="lg:col-span-7 flex flex-wrap gap-2">
                  {PLAIN_ENGLISH_GLOSSARY.map((item) => {
                    const active = activeGlossaryTerm === item.term;
                    return (
                      <button
                        key={item.term}
                        type="button"
                        title={item.analogy}
                        onMouseEnter={() => setActiveGlossaryTerm(item.term)}
                        onClick={() => setActiveGlossaryTerm(item.term)}
                        className={`px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white border-[#123A57] dark:border-[#7FD1D8]'
                            : 'bg-[#F6FBF8] dark:bg-[#13283B] text-[#123A57] dark:text-[#EBF5F7] border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A]'
                        }`}
                      >
                        <div className="text-xs font-bold">{item.term}</div>
                        <div
                          className={`text-[11px] ${
                            active ? 'text-[#A8DADC] dark:text-[#DFECFA]' : 'text-[#457B9D] dark:text-[#9CC3D5]'
                          }`}
                        >
                          {item.plainTitle}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-5 rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-5 space-y-2">
                  <div className="text-xs font-mono text-[#C7A66A] dark:text-[#DFBF84] font-semibold">
                    Plain-English Meaning · {activeGlossaryObj.term}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    {activeGlossaryObj.plainTitle}
                  </h3>
                  <p className="text-xs text-[#123A57] dark:text-[#EBF5F7] leading-relaxed">
                    {activeGlossaryObj.definition}
                  </p>
                  <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] italic pt-1">
                    Analogy: {activeGlossaryObj.analogy}
                  </p>
                </div>
              </div>
            )}
            {selectedChapterId === 3 && (
              <div className="pt-4 border-t border-[#CFE3E2] dark:border-[#233D54] space-y-3">
                <button
                  type="button"
                  aria-expanded={level3SampleOpen}
                  onClick={() => setLevel3SampleOpen((v) => !v)}
                  className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] px-4 py-3 text-left text-xs font-bold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                >
                  <span>End-of-Level 3 Checkpoint · Try 5 Sample Exam Questions</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 transition-transform ${
                      level3SampleOpen ? 'rotate-180 text-[#C7A66A] dark:text-[#DFBF84]' : ''
                    }`}
                  />
                </button>

                {level3SampleOpen && (
                  <div className="rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-4 sm:p-5 space-y-4 animate-panel-enter">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {LEVEL_3_SAMPLE_EXAM.map((item) => {
                        const chosen = level3SampleAnswers[item.id];
                        return (
                          <div
                            key={item.id}
                            className="rounded-xl bg-white dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] p-3.5 space-y-2"
                          >
                            <div className="text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]">{item.prompt}</div>
                            <div className="space-y-1.5">
                              {item.options.map((opt, idx) => {
                                const picked = chosen === idx;
                                const right = idx === item.correctIdx;
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() =>
                                      setLevel3SampleAnswers((prev) => ({
                                        ...prev,
                                        [item.id]: idx,
                                      }))
                                    }
                                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                                      picked
                                        ? right
                                          ? 'bg-[#A8DADC]/35 dark:bg-[#142B3E] border-[#457B9D] dark:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7] font-semibold'
                                          : 'bg-[#FFF5F5] dark:bg-[#3A171C] border-[#E63946]/45 dark:border-[#F26D78]/50 text-[#123A57] dark:text-[#FFBCC2]'
                                        : 'bg-[#F6FBF8] dark:bg-[#13283B] border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5] hover:border-[#457B9D]'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {Object.keys(level3SampleAnswers).length > 0 && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#CFE3E2] dark:border-[#233D54] text-xs">
                        <span className="font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                          You scored{' '}
                          {
                            LEVEL_3_SAMPLE_EXAM.filter(
                              (q) => level3SampleAnswers[q.id] === q.correctIdx
                            ).length
                          }
                          /{LEVEL_3_SAMPLE_EXAM.length} — ready for the full exam?
                        </span>
                        <a
                          href="/labs"
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate('/labs');
                          }}
                          className="font-semibold text-[#457B9D] dark:text-[#7FD1D8] hover:text-[#123A57] dark:hover:text-[#EBF5F7] underline underline-offset-2"
                        >
                          See full syllabus
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* 5. Certificate Progress Strip */}
        <section className="qsb-glass relative overflow-hidden rounded-[24px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {!(deviceRecord?.credentialId || deviceRecord?.advancedCredentialId) && (
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 flex items-center justify-center font-display text-5xl sm:text-6xl font-extrabold tracking-[0.25em] text-[#123A57]/[0.05] dark:text-[#EBF5F7]/[0.05] -rotate-12"
            >
              SAMPLE
            </span>
          )}
          <div className="relative flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#C7A66A]/60 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-[#C7A66A] dark:text-[#DFBF84]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <span>
                  {formatCertificateHolderName(deviceRecord?.holderName)} · {completedLabsCount}/{totalLabsCount} Verified Labs
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#123A57] dark:text-[#EBF5F7]">
                  <QrCode className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                  <span>Verify anytime</span>
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Earn Your Browser Certificate
              </h2>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Unlocks at Level 8 · Verify Labs 1–5 for Foundations Certification, or complete all 10 for Capstone Mastery.
              </p>
              <div className="pt-1 space-y-0.5 text-xs">
                <div className="flex flex-wrap items-center gap-2 font-mono">
                  <span className="line-through text-[#457B9D] dark:text-[#9CC3D5]/75">₹1,499</span>
                  <span className="font-bold text-[#123A57] dark:text-[#EBF5F7]">₹799 launch price</span>
                  <span className="text-[#457B9D] dark:text-[#9CC3D5]">· ₹2.19/day · yours for life</span>
                </div>
                <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                  One payment. Lifetime credential. Free retake if you don’t pass. · Issued once · verified forever · free retake
                </p>
              </div>
            </div>
          </div>

          <div className="relative flex flex-col items-start md:items-end gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenCertificate}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#0B1826] hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#C7A66A] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
              >
                Preview Certificate
              </button>
              <a
                href="/labs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/labs');
                }}
                className="qsb-btn-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold cursor-pointer"
              >
                <span>Open 10-Lab Bootcamp</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
              </a>
            </div>
            <span className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
              Be one of the first 100 certified learners
            </span>
          </div>
        </section>

        {/* 6. 5-Question FAQ Accordion */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SHARED_FAQ.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/90 dark:bg-[#0F2030]/90 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#C7A66A] dark:text-[#DFBF84]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="px-5 pb-3.5 text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed border-t border-[#CFE3E2]/50 dark:border-[#233D54] pt-2.5">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. Compact Founder Attribution Strip */}
        <section className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/85 dark:bg-[#0F2030]/90 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
              BS
            </div>
            <div>
              <div className="text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                B P K Siddharth · Founder, QSandbox
              </div>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Building visual-first quantum learning for beginners, schools, and self-learners.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] bg-white dark:bg-[#0B1826]"
            >
              <Linkedin className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
              <span>LinkedIn</span>
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#E63946]/50 text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] bg-white dark:bg-[#0B1826]"
            >
              <Instagram className="w-3.5 h-3.5 text-[#E63946] dark:text-[#F26D78]" />
              <span>@qsandbox.in</span>
            </a>
          </div>
        </section>
      </div>
    </PageShell>
  );
};
