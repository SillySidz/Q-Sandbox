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
  Cpu,
  FileText,
  HelpCircle,
  Instagram,
  Layers,
  Linkedin,
  Play,
  QrCode,
  Search,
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
import { Breadcrumbs } from './Breadcrumbs';
import { INSTAGRAM_URL, LINKEDIN_URL } from './Footer';
import {
  BEGINNER_LEVEL_PATH,
  BeginnerLevelNode,
  LessonThumbnailSvg,
  PLAIN_ENGLISH_GLOSSARY,
} from './QuantumIllustrations';

const VideoExplainerSection = lazy(() =>
  import('./VideoExplainerSection').then((m) => ({
    default: m.VideoExplainerSection,
  }))
);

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

const LEVEL_PASTEL_BADGES = [
  'bg-pastel-mint',
  'bg-pastel-sky',
  'bg-pastel-butter',
  'bg-pastel-lilac',
  'bg-pastel-peach',
  'bg-pastel-coral',
  'bg-pastel-mint',
  'bg-pastel-sky',
];

const SHORT_LEVEL_TITLES: Record<number, string> = {
  1: 'Bits vs Qubits',
  2: 'Superposition',
  3: 'Interference',
  4: 'Entanglement',
  5: 'Gates',
  6: 'Circuits',
  7: 'Algorithms',
  8: 'Hardware',
};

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
      if (typeFilter === 'notes' && item.videoIndex > 0) return false;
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
    (completedChapters.length / COURSE_LEVELS.length) * 100
  );

  const openLessonInPlayer = (
    levelId: number,
    videoIdx: number,
    tab: 'video' | 'handwritten_notes'
  ) => {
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

  const activeChapterData = VIDEO_EXPLAINERS[selectedChapterId] || VIDEO_EXPLAINERS[1];
  const activeNodeMeta =
    BEGINNER_LEVEL_PATH.find((n) => n.level === selectedChapterId) || BEGINNER_LEVEL_PATH[1];
  const activeGlossaryObj =
    PLAIN_ENGLISH_GLOSSARY.find((g) => g.term === activeGlossaryTerm) ||
    PLAIN_ENGLISH_GLOSSARY[0];
  const isSelectedComplete = completedChapters.includes(selectedChapterId);

  return (
    <div className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* =====================================================================
          1. MINIMALIST TITLE & 8-MODULE NAVIGATION
          ===================================================================== */}
      <section
        aria-labelledby="video-learning-heading"
        className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl pt-8 pb-6 space-y-gutter-lg"
      >
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-mint">
              <span>
                LEVEL {selectedChapterId} OF {COURSE_LEVELS.length} ·{' '}
                {activeChapterData.videos?.length || 1} VIDEO LESSONS
              </span>
              {streakState && streakState.currentDays > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-light-on-surface-variant dark:text-pastel-butter tabular-nums">
                    {streakState.currentDays}d streak
                  </span>
                </>
              )}
              {lastCompletedClause && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-light-on-surface-variant dark:text-pastel-sky">
                    {lastCompletedClause}
                  </span>
                </>
              )}
            </div>

            <h1
              id="video-learning-heading"
              className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              {activeChapterData.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onToggleChapterComplete(selectedChapterId)}
              className={`min-h-10 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                isSelectedComplete
                  ? 'border-pastel-mint bg-pastel-mint text-on-pastel'
                  : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-mint'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{isSelectedComplete ? 'Level Complete' : 'Mark Complete'}</span>
            </button>

            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/studio');
              }}
              className="inline-flex items-center gap-1.5 text-light-primary dark:text-pastel-mint hover:underline shrink-0 whitespace-nowrap"
            >
              <span className="font-label text-label-md">Open Circuit Studio</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Clean Horizontal 8-Module Switcher */}
        <div className="overflow-x-auto pb-1">
          <div
            className="min-w-[680px] grid grid-cols-8 gap-2"
            role="tablist"
            aria-label="Course modules 1 to 8"
          >
            {COURSE_LEVELS.map((lvl, idx) => {
              const isSelected = lvl.id === selectedChapterId;
              const isDone = completedChapters.includes(lvl.id);
              const badgeBg = LEVEL_PASTEL_BADGES[idx % LEVEL_PASTEL_BADGES.length];
              return (
                <button
                  key={lvl.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => openLessonInPlayer(lvl.id, 0, playerMediaTab)}
                  className="relative z-10 flex flex-col items-center text-center gap-1.5 px-1 py-1 rounded-md transition-transform duration-state-change hover:-translate-y-0.5 cursor-pointer"
                >
                  <span
                    className={`relative w-9 h-9 rounded-full ${badgeBg} text-on-pastel font-mono text-mono-sm flex items-center justify-center transition-transform ${
                      isSelected
                        ? 'ring-2 ring-light-primary dark:ring-dark-on-surface scale-105'
                        : 'hover:scale-105'
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : `0${lvl.id}`}
                  </span>
                  <span
                    className={`font-label text-label-md whitespace-nowrap ${
                      isSelected
                        ? 'text-light-on-surface dark:text-dark-on-surface'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {SHORT_LEVEL_TITLES[lvl.id] || lvl.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. BALANCED VIDEO STAGE, TIMESTAMPS & RETENTION CHECK
          ===================================================================== */}
      <section
        ref={playerRef}
        aria-label="Active video lesson"
        className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl pb-12 scroll-mt-24"
      >
        <Suspense
          fallback={
            <div className="py-12 text-center font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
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
      </section>

      {/* =====================================================================
          3. SEARCH & FILTERABLE VISUAL LESSON LIBRARY (24 CURATED LESSONS)
          ===================================================================== */}
      <section
        aria-labelledby="lesson-library-heading"
        className="border-t border-light-outline-variant dark:border-dark-outline-variant py-12"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-sky">
                Lesson Library · {allLessons.length} Curated Lessons · {completedChapters.length}/
                {COURSE_LEVELS.length} Levels Complete ({pathProgressPct}%)
              </span>
              <h2
                id="lesson-library-heading"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                Visual Lessons &amp; Note Previews
              </h2>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-light-on-surface-variant dark:text-pastel-sky absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(6);
                }}
                placeholder="Search qubit, waves, gates..."
                aria-label="Search lesson library"
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-pastel-mint"
              />
            </div>
          </div>

          {/* Filter Strip */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-1">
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
                  className={`px-3 py-1 rounded-md font-label text-label-md cursor-pointer transition-colors ${
                    levelRangeFilter === tab.key
                      ? 'bg-pastel-mint text-on-pastel'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-1">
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
                  className={`px-3 py-1 rounded-md font-label text-label-md cursor-pointer transition-colors ${
                    durationFilter === tab.key
                      ? 'bg-pastel-sky text-on-pastel'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-1">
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
                  className={`px-3 py-1 rounded-md font-label text-label-md cursor-pointer transition-colors ${
                    typeFilter === tab.key
                      ? 'bg-pastel-butter text-on-pastel'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Open-Canvas 3-Col Lesson Previews */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {visibleLessons.map((lesson) => {
              const detailsOpen = Boolean(expandedLessonKeys[lesson.key]);
              const isChapterDone = completedChapters.includes(lesson.levelId);

              return (
                <article
                  key={lesson.key}
                  className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-4 flex flex-col justify-between gap-3 group"
                >
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        openLessonInPlayer(
                          lesson.levelId,
                          lesson.videoIndex,
                          typeFilter === 'notes' ? 'handwritten_notes' : 'video'
                        )
                      }
                      className="relative w-full overflow-hidden rounded-xl border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer block"
                    >
                      <div className="transition-transform duration-300 group-hover:scale-105">
                        <LessonThumbnailSvg sketchKey={lesson.sketchKey} className="w-full h-36" />
                      </div>
                      <span className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-pastel-butter text-on-pastel flex items-center justify-center shadow-sm">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </span>
                    </button>

                    <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span className="inline-flex items-center gap-1.5">
                        <span>
                          Level {lesson.levelId} · {lesson.friendlyChapterTitle}
                        </span>
                        {lesson.levelId >= 4 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold uppercase tracking-wider text-light-tertiary dark:text-pastel-butter text-[10px]">
                              Pro
                            </span>
                          </>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        <span>{lesson.durationStr}</span>
                      </span>
                    </div>

                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface line-clamp-2">
                      {lesson.title}
                    </h3>

                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-1">
                      {lesson.oneLiner}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openLessonInPlayer(lesson.levelId, lesson.videoIndex, 'handwritten_notes')
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer"
                        >
                          <FileText className="w-3 h-3 text-light-secondary dark:text-pastel-sky" />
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
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-butter text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer"
                        >
                          <AlertCircle className="w-3 h-3 text-light-tertiary dark:text-pastel-butter" />
                          <span>Myths</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isChapterDone
                              ? 'bg-pastel-mint'
                              : 'bg-light-outline-variant dark:bg-dark-outline-variant'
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
                          className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint hover:underline cursor-pointer"
                        >
                          {detailsOpen ? 'Hide' : 'Details'}
                        </button>
                      </div>
                    </div>

                    {detailsOpen && (
                      <div className="border-l-2 border-pastel-sky pl-3 py-1 space-y-1 animate-panel-enter">
                        <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                          {lesson.longDescription}
                        </p>
                        <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {lesson.speaker} · {lesson.source}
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
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-mint font-label text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4 text-light-secondary dark:text-pastel-mint" />
                <span>Load more lessons ({filteredLessons.length - visibleCount} remaining)</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          4. STUDY COMPANION: RULED SHEETS, MYTHS, FORMULAS, QUIZ, GLOSSARY
          ===================================================================== */}
      <section className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40 py-12">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-lilac">
                Level {selectedChapterId} Companion · {activeNodeMeta.friendlyTitle}
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Notes, Myths &amp; Plain-English Glossary
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
              {(
                [
                  { key: 'notes', label: 'Ruled Notes', icon: FileText },
                  { key: 'misconceptions', label: 'Misconceptions', icon: AlertCircle },
                  { key: 'formulas', label: 'Formulas', icon: Cpu },
                  { key: 'quiz', label: 'Quick Quiz', icon: HelpCircle },
                  { key: 'glossary', label: 'Plain English', icon: BookOpen },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = companionTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setCompanionTab(t.key)}
                    className={`inline-flex items-center gap-1.5 pb-2 border-b-2 font-label text-label-md cursor-pointer transition-colors ${
                      active
                        ? 'border-light-primary dark:border-pastel-mint text-light-on-surface dark:text-dark-on-surface'
                        : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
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
                    className="notebook-ruled text-left rounded-xl border border-[#E2D6C0] dark:border-dark-outline-variant p-4 space-y-2 hover:border-pastel-butter transition-colors cursor-pointer bg-[#FFFDF9] dark:bg-dark-surface-container"
                  >
                    <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant dark:text-pastel-sky">
                      <span>Note #{n.level}</span>
                      <FileText className="w-3.5 h-3.5 text-light-tertiary dark:text-pastel-butter" />
                    </div>
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {n.friendlyTitle}
                    </h3>
                    {uxPrefs.showMath ? (
                      <p className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint truncate">
                        {vData?.handwrittenNote.formulaBox.formula}
                      </p>
                    ) : (
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                        {n.outcome}
                      </p>
                    )}
                    <span className="font-mono text-mono-sm text-light-primary dark:text-pastel-mint block pt-1">
                      Open ruled sheet →
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {companionTab === 'misconceptions' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg animate-panel-enter">
              {activeChapterData.aiSummary.commonMisconceptions.map((m, idx) => (
                <div
                  key={idx}
                  className="border-l-2 border-pastel-coral pl-4 py-1 space-y-1.5"
                >
                  <div className="flex items-start gap-2 font-label text-label-md text-red-600 dark:text-pastel-coral">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Myth: {m.myth}</span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    <strong>Reality:</strong> {m.reality}
                  </p>
                </div>
              ))}
            </div>
          )}

          {companionTab === 'formulas' && (
            <div className="space-y-4 animate-panel-enter">
              {!uxPrefs.showMath ? (
                <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Equations are hidden by default so concepts stay clutter-free.
                  </p>
                  <button
                    type="button"
                    onClick={() => onUpdateUxPrefs({ showMath: true })}
                    className="min-h-10 px-5 py-2 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md cursor-pointer"
                  >
                    Show math formulas
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onUpdateUxPrefs({ showMath: false })}
                      className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky hover:underline cursor-pointer"
                    >
                      Hide math
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeChapterData.aiSummary.examFormulasInPlainEnglish.map((formula, idx) => (
                      <div
                        key={idx}
                        className="px-4 py-3 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-pastel-sky"
                      >
                        {formula}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {companionTab === 'quiz' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg animate-panel-enter">
              {COMPANION_QUIZ.map((q) => {
                const chosen = quizResponses[q.id];
                return (
                  <div
                    key={q.id}
                    className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-4 space-y-3"
                  >
                    <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      {q.q}
                    </div>
                    <div className="space-y-2">
                      {q.options.map((opt, idx) => {
                        const picked = chosen === idx;
                        const right = idx === q.correct;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setQuizResponses((p) => ({ ...p, [q.id]: idx }))}
                            className={`w-full text-left px-3.5 py-2.5 rounded-md border font-body text-body-sm cursor-pointer transition-colors ${
                              picked
                                ? right
                                  ? 'bg-pastel-mint border-pastel-mint text-on-pastel font-label'
                                  : 'bg-pastel-coral border-pastel-coral text-on-pastel font-label'
                                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-mint'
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
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start animate-panel-enter">
              <div className="lg:col-span-7 flex flex-wrap gap-2">
                {PLAIN_ENGLISH_GLOSSARY.map((item) => {
                  const active = activeGlossaryTerm === item.term;
                  return (
                    <button
                      key={item.term}
                      type="button"
                      onMouseEnter={() => setActiveGlossaryTerm(item.term)}
                      onClick={() => setActiveGlossaryTerm(item.term)}
                      className={`px-4 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-pastel-mint border-pastel-mint text-on-pastel'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky'
                      }`}
                    >
                      <div className="font-label text-label-md">{item.term}</div>
                      <div className="font-body text-body-sm opacity-80">{item.plainTitle}</div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-5 border-l-2 border-pastel-sky pl-5 py-1 space-y-2">
                <div className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-sky">
                  Plain-English Meaning · {activeGlossaryObj.term}
                </div>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {activeGlossaryObj.plainTitle}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeGlossaryObj.definition}
                </p>
                <p className="font-body text-body-sm italic text-light-secondary dark:text-pastel-mint">
                  Analogy: {activeGlossaryObj.analogy}
                </p>
              </div>
            </div>
          )}

          {selectedChapterId === 3 && (
            <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-3">
              <button
                type="button"
                aria-expanded={level3SampleOpen}
                onClick={() => setLevel3SampleOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-3 py-3 text-left font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
              >
                <span>End-of-Level 3 Checkpoint · Try 5 Sample Exam Questions</span>
                <ChevronDown
                  className={`w-4 h-4 text-light-secondary dark:text-pastel-sky shrink-0 transition-transform ${
                    level3SampleOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {level3SampleOpen && (
                <div className="space-y-4 animate-panel-enter">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {LEVEL_3_SAMPLE_EXAM.map((item) => {
                      const chosen = level3SampleAnswers[item.id];
                      return (
                        <div
                          key={item.id}
                          className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-3 space-y-2"
                        >
                          <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                            {item.prompt}
                          </div>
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
                                  className={`w-full text-left px-3 py-2 rounded-md border font-body text-body-sm cursor-pointer transition-colors ${
                                    picked
                                      ? right
                                        ? 'bg-pastel-mint border-pastel-mint text-on-pastel font-label'
                                        : 'bg-pastel-coral border-pastel-coral text-on-pastel font-label'
                                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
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
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm">
                      <span>
                        You scored{' '}
                        {
                          LEVEL_3_SAMPLE_EXAM.filter(
                            (q) => level3SampleAnswers[q.id] === q.correctIdx
                          ).length
                        }
                        /{LEVEL_3_SAMPLE_EXAM.length}
                      </span>
                      <a
                        href="/labs"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate('/labs');
                        }}
                        className="text-light-primary dark:text-pastel-mint hover:underline"
                      >
                        See full lab syllabus →
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          5. CERTIFICATE PROGRESS & FAQ + FOUNDER ATTRIBUTION
          ===================================================================== */}
      <section className="border-t border-light-outline-variant dark:border-dark-outline-variant py-12">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-l-4 border-pastel-butter pl-6 py-2">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-mono-sm text-light-on-surface-variant dark:text-pastel-sky">
                <Award className="w-4 h-4 text-light-tertiary dark:text-pastel-butter" />
                <span>
                  {formatCertificateHolderName(deviceRecord?.holderName)} · {completedLabsCount}/
                  {totalLabsCount} Verified Labs
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Verify anytime</span>
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Earn Your Browser Certificate
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Verify Labs 1–5 for Foundations Certification, or complete all 10 for Capstone
                Mastery.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenCertificate}
                className="min-h-10 px-5 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky cursor-pointer whitespace-nowrap"
              >
                Preview Certificate
              </button>
              <a
                href="/labs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/labs');
                }}
                className="min-h-10 inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                <span>Open 10-Lab Bootcamp</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Frequently Asked Questions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {SHARED_FAQ.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.q} className="py-3">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="w-full flex items-center justify-between gap-3 text-left font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-light-secondary dark:text-pastel-sky shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pt-2 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-pastel-mint text-on-pastel font-headline font-bold text-sm flex items-center justify-center shrink-0">
                BS
              </div>
              <div>
                <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  B P K Siddharth · Founder, QSandbox
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Visual-first quantum learning for students, schools, and curious minds.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                <Linkedin className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
                <span>LinkedIn</span>
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-coral font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                <Instagram className="w-3.5 h-3.5 text-red-500 dark:text-pastel-coral" />
                <span>@qsandbox.in</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
