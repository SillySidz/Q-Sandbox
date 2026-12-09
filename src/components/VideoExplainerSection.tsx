import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Bot,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Layers,
  Play,
  Video,
} from 'lucide-react';
import { VIDEO_EXPLAINERS } from '../lib/courseCurriculum';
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
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [activeMediaTab, setActiveMediaTab] = useState<'video' | 'handwritten_notes'>(
    initialMediaTab
  );

  React.useEffect(() => {
    setSelectedVideoIndex(initialVideoIndex);
    setActiveMediaTab(initialMediaTab);
  }, [levelId, initialVideoIndex, initialMediaTab, selectionVersion]);

  const currentVideo = videos[selectedVideoIndex] || videos[0];

  return (
    <div className="bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] rounded-2xl p-6 shadow-xs space-y-6">
      {/* Level Header Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E3F0EF] dark:border-[#233D54] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#457B9D] dark:text-[#7FD1D8] mb-1">
            <Video className="w-4 h-4" />
            <span>Open-Source Quantum Masterclass</span>
            <span aria-hidden="true">·</span>
            <span>{videos.length} Curated Video Lessons</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#4A6884] dark:text-[#9CC3D5] font-mono">{data.sourceInstitute}</span>
          </div>
          <h3 className="font-display text-xl font-bold text-[#1D3557] dark:text-[#EBF5F7] tracking-tight">
            {data.title}
          </h3>
          <p className="text-xs text-[#4A6884] dark:text-[#9CC3D5] mt-0.5">{data.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Primary Toggle: Video Lecture vs Generated Handwritten Notes */}
          <div className="flex items-center gap-1 p-1 bg-[#F1FAEE] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setActiveMediaTab('video')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeMediaTab === 'video'
                  ? 'bg-[#1D3557] dark:bg-[#2F6F95] text-white shadow-2xs'
                  : 'text-[#3B5875] dark:text-[#9CC3D5] hover:text-[#1D3557] dark:hover:text-[#EBF5F7]'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Video Lectures ({videos.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMediaTab('handwritten_notes')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeMediaTab === 'handwritten_notes'
                  ? 'bg-[#1D3557] dark:bg-[#2F6F95] text-white shadow-2xs'
                  : 'text-[#3B5875] dark:text-[#9CC3D5] hover:text-[#1D3557] dark:hover:text-[#EBF5F7]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Handwritten Notes</span>
            </button>
          </div>

          {onPracticeInSimulator && (
            <button
              type="button"
              onClick={() => onPracticeInSimulator(levelId)}
              className="px-3.5 py-2 rounded-xl bg-[#457B9D] dark:bg-[#2F6F95] hover:bg-[#1D3557] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Try in Circuit Drawer &uarr;
            </button>
          )}
        </div>
      </div>

      {/* Main Learning Stage: Video Player or Handwritten Notes */}
      {activeMediaTab === 'handwritten_notes' ? (
        <HandwrittenNotesView
          levelId={levelId}
          profile={profile}
          onUpdatePersonalNotes={onUpdatePersonalNotes}
          onSelectLevel={onSelectLevel}
        />
      ) : (
        <div className="space-y-4">
          {/* Multi-Video Selector Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F7FCF9] dark:bg-[#0B1826] p-2.5 rounded-xl border border-[#D6E9E8] dark:border-[#233D54]">
            <span className="text-xs font-bold text-[#1D3557] dark:text-[#EBF5F7] uppercase tracking-wide flex items-center gap-1.5 font-mono shrink-0">
              <Layers className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
              Lesson Playlist:
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {videos.map((vid, idx) => (
                <button
                  key={vid.id || idx}
                  type="button"
                  onClick={() => setSelectedVideoIndex(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedVideoIndex === idx
                      ? 'bg-white dark:bg-[#193A52] text-[#1D3557] dark:text-[#EBF5F7] border border-[#457B9D] dark:border-[#7FD1D8] shadow-2xs ring-1 ring-[#A8DADC] dark:ring-[#7FD1D8]/40'
                      : 'bg-transparent text-[#3B5875] dark:text-[#9CC3D5] hover:bg-white/80 dark:hover:bg-[#13283B] border border-transparent'
                  }`}
                >
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                      vid.tag === 'Core Concept'
                        ? 'bg-[#A8DADC]/50 dark:bg-[#193A52] text-[#1D3557] dark:text-[#7FD1D8]'
                        : vid.tag === 'Visual Experiment'
                        ? 'bg-[#457B9D]/15 dark:bg-[#2F6F95]/30 text-[#1D3557] dark:text-[#CDEBFF]'
                        : 'bg-[#1D3557]/10 dark:bg-[#233D54] text-[#1D3557] dark:text-[#EBF5F7]'
                    }`}
                  >
                    {vid.tag}
                  </span>
                  <span className="max-w-[160px] truncate">{vid.title}</span>
                  <span className="text-[#64829E] dark:text-[#9CC3D5] font-mono text-[10px]">({vid.duration})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Active Video Player & Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Cols: Responsive 16:9 Video Embed */}
            <div className="lg:col-span-7 space-y-2.5">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#1D3557] dark:bg-[#08131E] border border-[#CFE3E2] dark:border-[#233D54] shadow-sm relative">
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

              {/* Video Details Strip */}
              <div className="bg-[#F7FCF9] dark:bg-[#0B1826] p-3.5 rounded-xl border border-[#D6E9E8] dark:border-[#233D54] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#1D3557] dark:text-[#EBF5F7] text-sm">
                      {currentVideo.title}
                    </span>
                    <span className="bg-[#A8DADC]/45 dark:bg-[#193A52] text-[#1D3557] dark:text-[#7FD1D8] font-bold px-2 py-0.5 rounded text-[10px]">
                      {currentVideo.tag}
                    </span>
                    <span className="text-[#64829E] dark:text-[#9CC3D5] font-mono text-[11px]">
                      • {currentVideo.duration}
                    </span>
                  </div>
                  <p className="text-[#4A6884] dark:text-[#9CC3D5] text-xs">
                    Presented by{' '}
                    <span className="font-semibold text-[#1D3557] dark:text-[#EBF5F7]">{currentVideo.speaker}</span> ·{' '}
                    {currentVideo.source}
                  </p>
                  <p className="text-[#3B5875] dark:text-[#9CC3D5] text-[11px] leading-relaxed max-w-xl">
                    {currentVideo.description}
                  </p>
                </div>

                <a
                  href={currentVideo.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-[#1D3557] dark:text-[#EBF5F7] rounded-lg transition-colors font-medium shrink-0 cursor-pointer shadow-2xs self-start sm:self-center whitespace-nowrap"
                >
                  <Play className="w-3 h-3 fill-current text-[#457B9D] dark:text-[#7FD1D8]" />
                  <span>Open on YouTube</span>
                  <ExternalLink className="w-3 h-3 text-[#64829E] dark:text-[#9CC3D5]" />
                </a>
              </div>
            </div>

            {/* Right 5 Cols: Timestamped Chapters & Audio Transcript */}
            <div className="lg:col-span-5 bg-[#F7FCF9] dark:bg-[#0B1826] border border-[#D6E9E8] dark:border-[#233D54] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#1D3557] dark:text-[#EBF5F7] uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                  <span>Key Timestamps</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="text-xs text-[#457B9D] dark:text-[#7FD1D8] hover:text-[#1D3557] dark:hover:text-[#EBF5F7] font-semibold cursor-pointer flex items-center gap-1"
                >
                  <span>{showTranscript ? 'Hide Transcript' : 'Full Transcript'}</span>
                  {showTranscript ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </button>
              </div>

              <div className="space-y-2">
                {data.visualTimeline.map((chapter, idx) => (
                  <div
                    key={idx}
                    className="w-full text-left p-2.5 rounded-lg border border-[#D6E9E8] dark:border-[#233D54] bg-white dark:bg-[#13283B] text-xs flex items-start gap-2.5 shadow-2xs"
                  >
                    <span className="font-mono text-[#1D3557] dark:text-[#7FD1D8] font-bold text-[11px] shrink-0 bg-[#A8DADC]/45 dark:bg-[#193A52] px-1.5 py-0.5 rounded">
                      {chapter.time}
                    </span>
                    <div>
                      <span className="font-semibold text-[#1D3557] dark:text-[#EBF5F7] block">{chapter.title}</span>
                      <span className="text-[11px] text-[#4A6884] dark:text-[#9CC3D5] line-clamp-2 mt-0.5">
                        {chapter.visualDesc}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {showTranscript && (
                <div className="mt-4 pt-3 border-t border-[#D6E9E8] dark:border-[#233D54] space-y-2 max-h-48 overflow-y-auto pr-1">
                  <span className="text-[10px] font-bold text-[#457B9D] dark:text-[#7FD1D8] uppercase tracking-wider block">
                    Lecture Audio Transcript
                  </span>
                  {data.transcript.map((line, i) => (
                    <p key={i} className="text-xs text-[#2B4666] dark:text-[#9CC3D5] leading-relaxed">
                      {line}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Concept Deep-Dive & Summary Section */}
      <div className="bg-[#F1FAEE] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E9E8] dark:border-[#233D54] pb-3">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
            <h4 className="font-bold text-[#1D3557] dark:text-[#EBF5F7] text-sm">
              Concept Deep-Dive &amp; Quick Summary
            </h4>
          </div>
          <span className="text-[10px] font-mono text-[#1D3557] dark:text-[#7FD1D8] bg-[#A8DADC]/45 dark:bg-[#193A52] px-2.5 py-0.5 rounded border border-[#457B9D]/25 dark:border-[#7FD1D8]/30 font-bold">
            Key Lesson Notes
          </span>
        </div>

        {/* 15-Second Quick Takeaway (extremely subtle red micro-accent) */}
        <div className="bg-white dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] rounded-lg p-3.5">
          <span className="text-[10px] font-bold text-[#E63946] dark:text-[#FF9AA2] uppercase tracking-wider block mb-1">
            Key Takeaway in 15 Seconds
          </span>
          <p className="text-xs text-[#1D3557] dark:text-[#EBF5F7] font-medium leading-relaxed">
            {data.aiSummary.quickTakeaway}
          </p>
        </div>

        {/* Step-by-Step How It Works */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-[#1D3557] dark:text-[#EBF5F7] uppercase tracking-wider block">
            How the Physics &amp; Math Works:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {data.aiSummary.howItWorks.map((step, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-2.5 rounded-lg flex items-start gap-2"
              >
                <CheckCircle className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 mt-0.5" />
                <span className="text-[#2B4666] dark:text-[#9CC3D5]">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Common Misconceptions Debunked */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-[#1D3557] dark:text-[#EBF5F7] uppercase tracking-wider block">
            Common Student Misconceptions Debunked:
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {data.aiSummary.commonMisconceptions.map((item, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-3 rounded-lg text-xs space-y-1"
              >
                <div className="flex items-start gap-1.5 text-[#E63946] dark:text-[#FF9AA2] font-semibold">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>Myth: {item.myth}</span>
                </div>
                <div className="text-[#2B4666] dark:text-[#9CC3D5] pl-5">
                  <strong className="text-[#1D3557] dark:text-[#EBF5F7]">Reality:</strong> {item.reality}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Formulas in Plain English — Hidden by default until Show Math is enabled */}
        <div className="pt-2 border-t border-[#D6E9E8] dark:border-[#233D54] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#1D3557] dark:text-[#EBF5F7] uppercase tracking-wider">
              Math &amp; Equations
            </span>
            {onToggleShowMath && (
              <button
                type="button"
                aria-pressed={showMath}
                onClick={onToggleShowMath}
                className="min-h-[38px] px-3 py-1 rounded-lg border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#13283B] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#1D3557] dark:text-[#EBF5F7] cursor-pointer"
              >
                {showMath ? 'Hide math' : 'Show math'}
              </button>
            )}
          </div>
          {showMath && (
            <div className="flex flex-wrap gap-2 text-xs animate-panel-enter">
              {data.aiSummary.examFormulasInPlainEnglish.map((formula, idx) => (
                <span
                  key={idx}
                  className="bg-white dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] px-3 py-1.5 rounded-md font-mono text-[#1D3557] dark:text-[#EBF5F7] text-[11px]"
                >
                  {formula}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
