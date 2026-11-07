import React, { useState } from 'react';
import { AlertCircle, Bot, BookOpen, CheckCircle, ChevronDown, ChevronUp, Clock, ExternalLink, FileText, Layers, Play, Sparkles, User, Video } from 'lucide-react';
import { VIDEO_EXPLAINERS } from '../lib/courseCurriculum';
import { HandwrittenNotesView } from './HandwrittenNotesView';
import { StudentProfile, VideoItem } from '../types/quantum';

interface VideoExplainerSectionProps {
  levelId: number;
  profile?: StudentProfile;
  onUpdatePersonalNotes?: (levelId: number, notes: string) => void;
  onSelectLevel?: (levelId: number) => void;
}

export const VideoExplainerSection: React.FC<VideoExplainerSectionProps> = ({
  levelId,
  profile,
  onUpdatePersonalNotes,
  onSelectLevel,
}) => {
  const data = VIDEO_EXPLAINERS[levelId] || VIDEO_EXPLAINERS[1];
  const videos: VideoItem[] = data.videos && data.videos.length > 0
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

  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number>(0);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [activeMediaTab, setActiveMediaTab] = useState<'video' | 'handwritten_notes'>('video');

  // Reset video index when switching to a different lesson
  React.useEffect(() => {
    setSelectedVideoIndex(0);
  }, [levelId]);

  const currentVideo = videos[selectedVideoIndex] || videos[0];

  return (
    <div className="bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-sm space-y-6">
      {/* Level Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0E8DC] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 mb-1">
            <Video className="w-4 h-4" />
            <span>Open-Source Quantum Masterclass</span>
            <span aria-hidden="true">·</span>
            <span>{videos.length} Curated Video Lessons</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-500 font-mono">{data.sourceInstitute}</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {data.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{data.subtitle}</p>
        </div>

        {/* Primary Toggle: Video Lecture vs Generated Handwritten Notes */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F5EFE6] border border-[#E4DAC5] rounded-xl text-xs shrink-0">
          <button
            onClick={() => setActiveMediaTab('video')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeMediaTab === 'video'
                ? 'bg-sky-800 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Video Lectures ({videos.length})</span>
          </button>
          <button
            onClick={() => setActiveMediaTab('handwritten_notes')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeMediaTab === 'handwritten_notes'
                ? 'bg-sky-800 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Handwritten Notes</span>
          </button>
        </div>
      </div>

      {/* Main Learning Stage: Either Video Player or Handwritten Notes */}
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F9F6F0] p-2.5 rounded-xl border border-[#E9DFCE]">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5 font-mono">
              <Layers className="w-3.5 h-3.5 text-sky-800" />
              Lesson Playlist:
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {videos.map((vid, idx) => (
                <button
                  key={vid.id || idx}
                  onClick={() => setSelectedVideoIndex(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedVideoIndex === idx
                      ? 'bg-white text-sky-900 border border-sky-400 shadow-2xs ring-1 ring-sky-300'
                      : 'bg-transparent text-slate-600 hover:bg-white/60 border border-transparent'
                  }`}
                >
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                      vid.tag === 'Core Concept'
                        ? 'bg-sky-100 text-sky-800'
                        : vid.tag === 'Visual Experiment'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {vid.tag}
                  </span>
                  <span className="max-w-[160px] truncate">{vid.title}</span>
                  <span className="text-slate-400 font-mono text-[10px]">({vid.duration})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Active Video Player & Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Cols: Responsive 16:9 Video Embed */}
            <div className="lg:col-span-7 space-y-2">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-md relative">
                <iframe
                  key={currentVideo.youtubeId}
                  className="w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed/${currentVideo.youtubeId}?rel=0&modestbranding=1`}
                  title={currentVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              {/* Video Details Strip */}
              <div className="bg-[#FAF8F5] p-3.5 rounded-xl border border-[#E8DEC8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-800 text-sm">
                      {currentVideo.title}
                    </span>
                    <span className="bg-sky-100 text-sky-800 font-bold px-2 py-0.5 rounded text-[10px]">
                      {currentVideo.tag}
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      • {currentVideo.duration}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs">
                    Presented by <span className="font-semibold text-slate-700">{currentVideo.speaker}</span> · {currentVideo.source}
                  </p>
                  <p className="text-slate-600 text-[11px] leading-relaxed max-w-xl">
                    {currentVideo.description}
                  </p>
                </div>

                <a
                  href={currentVideo.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-[#D5C9B0] hover:border-sky-500 hover:text-sky-900 rounded-lg text-slate-700 transition-colors font-medium shrink-0 cursor-pointer shadow-2xs self-start sm:self-center"
                >
                  <Play className="w-3 h-3 fill-current text-sky-700" />
                  <span>Open on YouTube</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              </div>
            </div>

            {/* Right 5 Cols: Timestamped Chapters & Audio Transcript */}
            <div className="lg:col-span-5 bg-[#FAF8F5] border border-[#E8DEC8] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-sky-700" />
                  <span>Key Timestamps</span>
                </h3>
                <button
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="text-xs text-sky-700 hover:text-sky-900 font-semibold cursor-pointer flex items-center gap-1"
                >
                  <span>{showTranscript ? 'Hide Transcript' : 'Full Transcript'}</span>
                  {showTranscript ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              </div>

              <div className="space-y-2">
                {data.visualTimeline.map((chapter, idx) => (
                  <div
                    key={idx}
                    className="w-full text-left p-2.5 rounded-lg border border-[#EADFCB] bg-white text-xs flex items-start gap-2.5 shadow-2xs"
                  >
                    <span className="font-mono text-sky-800 font-bold text-[11px] shrink-0 bg-sky-50 px-1.5 py-0.5 rounded">
                      {chapter.time}
                    </span>
                    <div>
                      <span className="font-semibold text-slate-800 block">{chapter.title}</span>
                      <span className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{chapter.visualDesc}</span>
                    </div>
                  </div>
                ))}
              </div>

              {showTranscript && (
                <div className="mt-4 pt-3 border-t border-[#E8DFC9] space-y-2 max-h-48 overflow-y-auto pr-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Lecture Audio Transcript
                  </span>
                  {data.transcript.map((line, i) => (
                    <p key={i} className="text-xs text-slate-700 leading-relaxed">
                      {line}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Concept Deep-Dive & Summary Section */}
      <div className="bg-[#F0F6FC] border border-[#CDE1F5] rounded-xl p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-[#D7E8F7] pb-3">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-sky-700" />
            <h3 className="font-bold text-slate-900 text-sm">
              AI Concept Deep-Dive & Summary
            </h3>
          </div>
          <span className="text-[10px] font-mono text-sky-800 bg-sky-100/80 px-2 py-0.5 rounded border border-sky-200 font-bold">
            Automated Knowledge Synthesis
          </span>
        </div>

        {/* 30-Second Quick Takeaway */}
        <div className="bg-white border border-[#D7E8F7] rounded-lg p-3.5">
          <span className="text-[10px] font-bold text-sky-800 uppercase tracking-wider block mb-1">
            ⚡ Key Takeaway in 15 Seconds
          </span>
          <p className="text-xs text-slate-800 font-medium leading-relaxed">
            {data.aiSummary.quickTakeaway}
          </p>
        </div>

        {/* Step-by-Step How It Works */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
            How the Physics & Math Works:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {data.aiSummary.howItWorks.map((step, idx) => (
              <div key={idx} className="bg-white border border-[#D7E8F7] p-2.5 rounded-lg flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-slate-700">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Common Misconceptions Debunked */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
            Common Student Misconceptions Debunked:
          </span>
          <div className="space-y-2">
            {data.aiSummary.commonMisconceptions.map((item, idx) => (
              <div key={idx} className="bg-white border border-[#D7E8F7] p-3 rounded-lg text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-rose-700 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Myth: {item.myth}</span>
                </div>
                <div className="text-slate-700 pl-5">
                  <strong className="text-emerald-700">Reality:</strong> {item.reality}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Formulas in Plain English */}
        <div className="pt-2 border-t border-[#D7E8F7]">
          <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
            Formulas in Plain English:
          </span>
          <div className="flex flex-wrap gap-2 text-xs">
            {data.aiSummary.examFormulasInPlainEnglish.map((formula, idx) => (
              <span
                key={idx}
                className="bg-white border border-[#D7E8F7] px-3 py-1.5 rounded-md font-mono text-slate-800 text-[11px]"
              >
                {formula}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
