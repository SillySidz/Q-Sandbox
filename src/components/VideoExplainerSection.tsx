import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HelpCircle,
} from 'lucide-react';
import { COURSE_LEVELS, VIDEO_EXPLAINERS } from '../lib/courseCurriculum';
import { HandwrittenNotesView } from './HandwrittenNotesView';
import { StudentProfile, VideoItem } from '../types/quantum';

interface VideoExplainerSectionProps {
  levelId: number;
  profile?: StudentProfile;
  initialVideoIndex?: number;
  initialMediaTab?: 'video' | 'handwritten_notes';
  selectionVersion?: number;
  showMath?: boolean;
  onToggleShowMath?: () => void;
  onUpdatePersonalNotes?: (levelId: number, notes: string) => void;
  onSelectLevel?: (levelId: number) => void;
  onPracticeInSimulator?: (levelId: number) => void;
}

const RETENTION_QUIZZES: Record<number, { q: string; options: string[]; correct: number }> = {
  1: {
    q: 'What happens the moment you measure a spinning qubit?',
    options: ['It collapses cleanly into 0 or 1', 'It doubles the number of wires'],
    correct: 0,
  },
  2: {
    q: 'What odds does one Hadamard gate create from |0⟩?',
    options: ['50% zero and 50% one', '100% stuck on one'],
    correct: 0,
  },
  3: {
    q: 'How do quantum algorithms eliminate wrong answers?',
    options: ['Opposite wave phases cancel them out', 'Brute force checking one by one'],
    correct: 0,
  },
  4: {
    q: 'Measuring one qubit of an entangled Bell pair instantly:',
    options: ['Reveals its partner’s correlated outcome', 'Erases both qubits to zero'],
    correct: 0,
  },
  5: {
    q: 'Does changing the order of Hadamard and X change the output?',
    options: ['Yes — quantum gates do not always commute', 'No — order never matters'],
    correct: 0,
  },
  6: {
    q: 'Why do circuits use 1,000 repeated shots?',
    options: ['To sample true probability statistics', 'To boost wire voltage'],
    correct: 0,
  },
  7: {
    q: 'What does Grover’s search algorithm achieve?',
    options: ['Quadratic √N speedup for unsorted search', 'Deletes unsorted items instantly'],
    correct: 0,
  },
  8: {
    q: 'Which format exports QSandbox circuits to real hardware?',
    options: ['OpenQASM 2.0 / Qiskit', 'Plain CSS stylesheets'],
    correct: 0,
  },
};

export const VideoExplainerSection: React.FC<VideoExplainerSectionProps> = ({
  levelId,
  profile,
  initialVideoIndex = 0,
  initialMediaTab = 'video',
  selectionVersion = 0,
  showMath = false,
  onToggleShowMath,
  onUpdatePersonalNotes,
  onSelectLevel,
  onPracticeInSimulator,
}) => {
  const data = VIDEO_EXPLAINERS[levelId] || VIDEO_EXPLAINERS[1];
  const videos: VideoItem[] =
    data.videos && data.videos.length > 0
      ? data.videos
      : [
          {
            id: 'v_default',
            title: data.title,
            duration: `${data.durationMinutes}:00`,
            speaker: data.speakerName,
            source: data.sourceInstitute,
            youtubeId: data.youtubeId,
            youtubeUrl: data.youtubeUrl,
            tag: 'Core Concept',
            description: data.subtitle,
          },
        ];

  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number>(initialVideoIndex);
  const [activeMediaTab, setActiveMediaTab] = useState<'video' | 'handwritten_notes'>(
    initialMediaTab
  );
  const [activeTimestampIdx, setActiveTimestampIdx] = useState<number>(0);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [retentionChoice, setRetentionChoice] = useState<number | null>(null);

  React.useEffect(() => {
    setSelectedVideoIndex(initialVideoIndex);
    setActiveMediaTab(initialMediaTab);
    setActiveTimestampIdx(0);
    setRetentionChoice(null);
  }, [levelId, initialVideoIndex, initialMediaTab, selectionVersion]);

  const currentVideo = videos[selectedVideoIndex] || videos[0];
  const retentionQuiz = RETENTION_QUIZZES[levelId] || RETENTION_QUIZZES[1];
  const activeTimestamp = data.visualTimeline[activeTimestampIdx] || data.visualTimeline[0];

  const handlePrev = () => {
    if (selectedVideoIndex > 0) {
      setSelectedVideoIndex((v) => v - 1);
    } else if (levelId > 1 && onSelectLevel) {
      onSelectLevel(levelId - 1);
    }
  };

  const handleNext = () => {
    if (selectedVideoIndex < videos.length - 1) {
      setSelectedVideoIndex((v) => v + 1);
    } else if (levelId < COURSE_LEVELS.length && onSelectLevel) {
      onSelectLevel(levelId + 1);
    }
  };

  return (
    <div className="space-y-8">
      {/* Main 12-Col Stitch Stage: Left 7 Cols Cinema/Notes · Right 5 Cols Takeaway/Timestamps/Quick Check */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* LEFT 7 COLS */}
        <div className="lg:col-span-7 space-y-gutter-lg">
          {activeMediaTab === 'video' ? (
            <div className="space-y-gutter-md">
              {/* Top Source + Open on YouTube Bar & 16:9 Cinema Video Player */}
              <div className="rounded-xl overflow-hidden bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-dark-surface-container border-b border-dark-outline-variant">
                  <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-sky text-on-pastel">
                    {currentVideo.source} · {currentVideo.duration}
                  </span>
                  <a
                    href={currentVideo.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-pastel-mint font-label text-label-md transition-colors whitespace-nowrap"
                  >
                    <span>Open on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="aspect-video w-full relative bg-dark-surface-container-lowest">
                  <iframe
                    key={currentVideo.youtubeId}
                    className="w-full h-full"
                    loading="lazy"
                    src={`https://www.youtube-nocookie.com/embed/${currentVideo.youtubeId}?rel=0&modestbranding=1`}
                    title={currentVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                {/* Clean Video Summary Footer inside Frame */}
                <div className="px-4 py-3 bg-dark-surface-container border-t border-dark-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-headline text-title-md text-dark-on-surface truncate">
                      {currentVideo.title}
                    </div>
                    <p className="font-body text-body-sm text-dark-on-surface-variant truncate">
                      {currentVideo.speaker} · {currentVideo.description}
                    </p>
                  </div>
                  {activeTimestamp && (
                    <span className="font-mono text-mono-sm text-pastel-mint tabular-nums shrink-0">
                      {activeTimestamp.time} · {activeTimestamp.title}
                    </span>
                  )}
                </div>
              </div>

              {/* Essential Navigation Bar: Prev / Next + Playlist/Quick Notes Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-1">
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={levelId <= 1 && selectedVideoIndex === 0}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky disabled:opacity-40 cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="font-label text-label-md">Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={levelId >= COURSE_LEVELS.length && selectedVideoIndex >= videos.length - 1}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-pastel-mint text-on-pastel hover:opacity-90 disabled:opacity-40 cursor-pointer transition-opacity"
                  >
                    <span className="font-label text-label-md">Next Lesson</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => setActiveMediaTab('video')}
                    className="pb-1 border-b-2 border-light-primary dark:border-pastel-mint text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer"
                  >
                    Playlist
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMediaTab('handwritten_notes')}
                    className="pb-1 border-b-2 border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md cursor-pointer"
                  >
                    Quick Notes &amp; Sheet
                  </button>
                </div>
              </div>

              {/* Hairline-Divided Chapter Playlist */}
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                {videos.map((v, idx) => {
                  const isSel = idx === selectedVideoIndex;
                  return (
                    <button
                      key={v.id || idx}
                      type="button"
                      onClick={() => setSelectedVideoIndex(idx)}
                      className={`w-full text-left py-2.5 px-2 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-light-surface-container-low dark:bg-dark-surface-container'
                          : 'hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`font-mono text-mono-sm px-2 py-0.5 rounded-full shrink-0 ${
                            isSel
                              ? 'bg-pastel-mint text-on-pastel'
                              : 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {v.title}
                          </div>
                          <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {v.speaker} · {v.tag}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                        {v.duration}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-gutter-md">
              <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
                <span className="font-headline text-title-md text-light-on-surface dark:text-pastel-butter">
                  Key Notes &amp; Ruled Notebook
                </span>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('video')}
                  className="inline-flex items-center gap-1 text-light-primary dark:text-pastel-mint hover:underline font-label text-label-md cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Video</span>
                </button>
              </div>

              <HandwrittenNotesView
                levelId={levelId}
                profile={profile}
                onUpdatePersonalNotes={onUpdatePersonalNotes}
                onSelectLevel={onSelectLevel}
              />
            </div>
          )}
        </div>

        {/* RIGHT 5 COLS: 15-Second Takeaway, Key Timestamps & Lock It In Quick Check */}
        <div className="lg:col-span-5 space-y-gutter-xl">
          {/* 15-Second Key Takeaway */}
          <div className="border-l-2 border-pastel-butter pl-gutter-md py-1 space-y-1">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-tertiary dark:text-pastel-butter">
              15-Second Takeaway
            </span>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {data.aiSummary.quickTakeaway}
            </p>
          </div>

          {/* Key Timestamps (Tap to Highlight) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-sky">
                Key Timestamps · Tap to Jump
              </h3>
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{showTranscript ? 'Hide Transcript' : 'Transcript'}</span>
                {showTranscript ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            </div>

            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {data.visualTimeline.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTimestampIdx(idx)}
                  className={`w-full text-left py-2.5 px-1.5 flex items-start gap-3 transition-colors cursor-pointer ${
                    activeTimestampIdx === idx
                      ? 'bg-light-surface-container-low/80 dark:bg-dark-surface-container/80'
                      : 'hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/50'
                  }`}
                >
                  <span className="font-mono text-mono-sm px-2 py-0.5 rounded-full bg-pastel-sky text-on-pastel shrink-0 tabular-nums">
                    {ch.time}
                  </span>
                  <div className="min-w-0">
                    <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      {ch.title}
                    </div>
                    <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {ch.visualDesc}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {showTranscript && (
              <div className="pt-3 space-y-2 max-h-48 overflow-y-auto pr-1">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-sky block">
                  Lecture Audio Transcript
                </span>
                {data.transcript.map((line, i) => (
                  <p
                    key={i}
                    className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed"
                  >
                    {line}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Lock It In Retention Quick-Check */}
          <div className="border-l-2 border-pastel-mint pl-gutter-md py-1 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-light-primary dark:text-pastel-mint" />
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary dark:text-pastel-mint">
                  Lock It In · Quick Check
                </span>
              </div>
              <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-butter text-on-pastel">
                +10 XP
              </span>
            </div>

            <p className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              {retentionQuiz.q}
            </p>

            <div className="space-y-2">
              {retentionQuiz.options.map((opt, oIdx) => {
                const isChosen = retentionChoice === oIdx;
                const isCorrect = oIdx === retentionQuiz.correct;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setRetentionChoice(oIdx)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-md border font-body text-body-md transition-colors cursor-pointer ${
                      isChosen
                        ? isCorrect
                          ? 'border-pastel-mint bg-pastel-mint text-on-pastel font-label'
                          : 'border-pastel-coral bg-pastel-coral text-on-pastel font-label'
                        : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-pastel-mint text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {retentionChoice !== null && (
              <p className="font-body text-body-sm text-light-primary dark:text-pastel-mint">
                {retentionChoice === retentionQuiz.correct
                  ? `Concept locked in! +10 XP earned for Level ${levelId}.`
                  : 'Not quite — try the other option or review the 15-second takeaway above.'}
              </p>
            )}
          </div>

          {onPracticeInSimulator && (
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onPracticeInSimulator(levelId)}
                className="min-h-10 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer transition-opacity"
              >
                <span>Practice Level {levelId} in Circuit Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Hairline-Divided Physics & Misconception Deep-Dive Strip */}
      <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl">
          <div className="space-y-3">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-sky flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>How the Physics Works</span>
            </span>
            <ul className="space-y-2">
              {data.aiSummary.howItWorks.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
                >
                  <CheckCircle2 className="w-4 h-4 text-light-secondary dark:text-pastel-mint shrink-0 mt-1" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-tertiary dark:text-pastel-coral flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Common Misconceptions</span>
            </span>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
              {data.aiSummary.commonMisconceptions.map((item, idx) => (
                <div key={idx} className="py-2.5 space-y-1">
                  <div className="font-label text-label-md text-red-600 dark:text-pastel-coral">
                    Myth: {item.myth}
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <strong className="text-light-on-surface dark:text-dark-on-surface">
                      Reality:
                    </strong>{' '}
                    {item.reality}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Show Math Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Math &amp; Equations (Hidden by default)
          </span>
          {onToggleShowMath && (
            <button
              type="button"
              aria-pressed={showMath}
              onClick={onToggleShowMath}
              className="min-h-9 px-4 py-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-pastel-mint cursor-pointer"
            >
              {showMath ? 'Hide math' : 'Show math'}
            </button>
          )}
        </div>

        {showMath && (
          <div className="flex flex-wrap gap-2 animate-panel-enter">
            {data.aiSummary.examFormulasInPlainEnglish.map((formula, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-pastel-sky"
              >
                {formula}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
