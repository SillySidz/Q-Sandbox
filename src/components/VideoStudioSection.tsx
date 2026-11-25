import React, { useRef, useState } from 'react';
import { BookOpen, Video } from 'lucide-react';
import { COURSE_LEVELS, VIDEO_EXPLAINERS } from '../lib/courseCurriculum';
import { VideoExplainerSection } from './VideoExplainerSection';

interface VideoStudioSectionProps {
  onPracticeLevelInSimulator: (levelId: number) => void;
}

export const VideoStudioSection: React.FC<VideoStudioSectionProps> = ({
  onPracticeLevelInSimulator,
}) => {
  const [selectedVideoLevel, setSelectedVideoLevel] = useState<number>(1);
  const playerRef = useRef<HTMLDivElement>(null);

  const handleSelectLevel = (levelId: number) => {
    setSelectedVideoLevel(levelId);
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="videos"
      aria-labelledby="videos-heading"
      className="py-12 sm:py-16 border-b border-[#CFE3E2]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
              <Video className="w-3.5 h-3.5 text-[#457B9D]" />
              VIDEO MASTERCLASS &amp; NOTES LIBRARY
            </span>
            <h2
              id="videos-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3557]"
            >
              Curated Quantum Computing Video Lessons &amp; Notebook Summaries
            </h2>
            <p className="text-xs sm:text-sm text-[#3B5875] leading-relaxed">
              Explore all 8 progressive physics modules featuring 24 curated open-source lectures (IBM Quantum Research, MinutePhysics, Kurzgesagt, and Crash Course Physics), ruled handwritten notes, and key misconception guides.
            </p>
          </div>

          <span className="text-xs font-mono font-semibold text-[#1D3557] bg-white border border-[#CFE3E2] px-3 py-1.5 rounded-lg shrink-0">
            Active: Level {selectedVideoLevel} of 8
          </span>
        </div>

        {/* 8-Lesson Visual Quick Switcher Grid */}
        <div className="bg-white border border-[#CFE3E2] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1D3557] uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#457B9D]" />
              <span>Select Any Lesson to Watch &amp; Study (Levels 1 to 8):</span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {COURSE_LEVELS.map((lvl) => {
              const isSelected = lvl.id === selectedVideoLevel;
              const explainer = VIDEO_EXPLAINERS[lvl.id];
              const videoCount = explainer?.videos?.length || 3;

              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleSelectLevel(lvl.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[84px] ${
                    isSelected
                      ? 'bg-[#A8DADC]/45 border-[#457B9D] ring-1 ring-[#457B9D]/40 shadow-2xs'
                      : 'bg-[#F7FCF9] border-[#D6E9E8] hover:border-[#457B9D]/60 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold font-mono ${
                          isSelected ? 'text-[#1D3557]' : 'text-[#2B4666]'
                        }`}
                      >
                        Level {lvl.id}
                      </span>
                      <span className="text-[10px] text-[#457B9D] font-bold">
                        {videoCount} vids
                      </span>
                    </div>
                    <span className="text-[10px] text-[#3B5875] line-clamp-2 leading-tight mt-1 font-medium">
                      {lvl.title.replace(/^Level \d+: /, '')}
                    </span>
                  </div>

                  <div className="text-[9px] text-[#64829E] font-mono pt-1 border-t border-[#E3F0EF] flex items-center justify-between">
                    <span>Ruled Notes</span>
                    <span className="text-[#457B9D]">&#10004;</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Video Explainer Player & Handwritten Notes */}
        <div ref={playerRef} className="scroll-mt-20">
          <VideoExplainerSection
            levelId={selectedVideoLevel}
            onSelectLevel={handleSelectLevel}
            onPracticeInSimulator={onPracticeLevelInSimulator}
          />
        </div>
      </div>
    </section>
  );
};
