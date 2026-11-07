import React, { useState, useRef } from 'react';
import { ArrowRight, BookOpen, CheckCircle, Clock, Edit3, GraduationCap, Play, Sparkles, User, Video } from 'lucide-react';
import { COURSE_LEVELS, VIDEO_EXPLAINERS } from '../lib/courseCurriculum';
import { VideoExplainerSection } from './VideoExplainerSection';
import { StudentProfile } from '../types/quantum';

interface LearnFromTeachersProps {
  profile: StudentProfile;
  onLaunchSimulation: (levelId: number) => void;
  onUpdatePersonalNotes?: (levelId: number, noteText: string) => void;
  initialLevelId?: number;
}

export const LearnFromTeachers: React.FC<LearnFromTeachersProps> = ({
  profile,
  onLaunchSimulation,
  onUpdatePersonalNotes,
  initialLevelId = 1,
}) => {
  const [selectedVideoLevel, setSelectedVideoLevel] = useState<number>(initialLevelId);
  const playerRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (initialLevelId) {
      setSelectedVideoLevel(initialLevelId);
    }
  }, [initialLevelId]);

  const handleSelectLevel = (levelId: number) => {
    setSelectedVideoLevel(levelId);
    if (playerRef.current) {
      playerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Group levels by week
  const weeks = [1, 2, 3, 4];

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 mb-1">
          <span>Faculty Guided Curriculum</span>
          <span aria-hidden="true">·</span>
          <span>All 8 Lessons With Multi-Videos & Handwritten Notes</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
          Learn from Teachers: Masterclass Video Studio & Notes
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
          Every one of the 8 lessons contains multiple curated video explanations (Core Concept, Visual Experiment, Deep Dive), authentic generated handwritten notebook notes, and AI concept summaries.
        </p>
      </div>

      {/* 8-Lesson Visual Quick Switcher Grid */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-700" />
            <span>Select Any Lesson to Study (Levels 1 to 8):</span>
          </span>
          <span className="text-xs text-slate-500 font-mono">
            Active: Level {selectedVideoLevel} of 8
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
                onClick={() => handleSelectLevel(lvl.id)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[82px] ${
                  isSelected
                    ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300 shadow-2xs'
                    : 'bg-[#FAF8F5] border-slate-200 hover:border-sky-300 hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold font-mono ${isSelected ? 'text-sky-950 font-extrabold' : 'text-slate-800'}`}>
                      Level {lvl.id}
                    </span>
                    <span className="text-[10px] text-sky-700 font-bold">
                      {videoCount} vids
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-600 line-clamp-2 leading-tight mt-1 font-medium">
                    {lvl.title.replace(/^Level \d+: /, '')}
                  </span>
                </div>

                <div className="text-[9px] text-slate-400 font-mono pt-1 border-t border-slate-100 flex items-center justify-between">
                  <span>Ruled Notes</span>
                  <span>✔</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Video Explainer Player, Multi-Videos & Generated Handwritten Notes */}
      <div ref={playerRef} className="scroll-mt-6">
        <VideoExplainerSection
          levelId={selectedVideoLevel}
          profile={profile}
          onUpdatePersonalNotes={onUpdatePersonalNotes}
          onSelectLevel={handleSelectLevel}
        />
      </div>

      {/* 4-Week Syllabus Roadmap */}
      <div className="space-y-6 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            1-Month Structured Pilot Roadmap (Class 10 Physics)
          </h2>
          <span className="text-xs text-slate-500 font-mono">
            8 Modules · 24 Curated Video Lessons
          </span>
        </div>

        <div className="space-y-6">
          {weeks.map((weekNum) => {
            const weekLevels = COURSE_LEVELS.filter((l) => l.week === weekNum);
            const weekTitle = weekLevels[0]?.weekTitle || `Week ${weekNum}`;

            return (
              <div
                key={weekNum}
                className="bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-2.5">
                  <span className="font-bold text-sky-900 text-sm">
                    {weekTitle}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {weekLevels.length} Guided Modules
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {weekLevels.map((lvl) => (
                    <div
                      key={lvl.id}
                      className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold text-slate-900 text-sm">
                            {lvl.title}
                          </span>
                          <span className="text-slate-500 font-mono text-[11px]">
                            {lvl.durationMinutes} min
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {lvl.shortDesc}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-[#E8DFC9]">
                        <button
                          onClick={() => handleSelectLevel(lvl.id)}
                          className="flex items-center gap-1.5 text-xs font-bold text-sky-800 hover:text-sky-950 cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Watch Videos & Notes</span>
                        </button>

                        <button
                          onClick={() => onLaunchSimulation(lvl.id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-sky-800 hover:bg-sky-900 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          <span>Launch Lab</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
