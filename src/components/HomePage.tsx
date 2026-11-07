import React from 'react';
import { ArrowRight, Award, BookOpen, CheckCircle, ChevronRight, Cpu, Database, Edit3, FileQuestion, FileSpreadsheet, Flame, GraduationCap, MessageSquare, Play, Sparkles, User, Video, Zap } from 'lucide-react';
import { StudentProfile } from '../types/quantum';
import { COURSE_LEVELS } from '../lib/courseCurriculum';
import { ADMIN_TARGET_EMAIL } from '../lib/storage';

interface HomePageProps {
  profile: StudentProfile;
  onNavigate: (tab: string, levelId?: number) => void;
  onOpenProfileModal: () => void;
  onOpenTeacherExport: () => void;
  onOpenFlashcards?: () => void;
  onOpenGlossary?: () => void;
  onOpenCertificate?: () => void;
  onEarnXp?: (amount: number) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  profile,
  onNavigate,
  onOpenProfileModal,
  onOpenTeacherExport,
  onOpenFlashcards,
  onOpenGlossary,
  onOpenCertificate,
  onEarnXp,
}) => {
  const completedCount = profile.completedLevels?.length || 0;
  const progressPercent = Math.min(100, Math.round((completedCount / COURSE_LEVELS.length) * 100));

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-4 font-sans">
      {/* Notion-style Top Workspace Bar & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500 pb-2 border-b border-[#E8DEC8]">
        <div className="flex items-center gap-2 font-mono">
          <span className="hover:text-stone-800 transition-colors">Q-Sandbox</span>
          <span>/</span>
          <span className="hover:text-stone-800 transition-colors">Class 10 Physics</span>
          <span>/</span>
          <span className="font-semibold text-stone-900">Quantum Pilot Academy</span>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Device Workstation · Isolated Progress</span>
          </div>

          <div className="flex items-center gap-1 text-amber-700 font-semibold">
            <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
            <span>3-Day Streak</span>
          </div>
        </div>
      </div>

      {/* Notion-style Page Header with Clean Brand Mark */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#FAF5EB] border border-[#E8DEC8] text-xs font-semibold text-stone-800">
              <GraduationCap className="w-3.5 h-3.5 text-sky-800" />
              <span>CBSE / ICSE Class 10 Foundation Pilot</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-stone-900 leading-tight">
              Quantum Computing Laboratory & Masterclasses
            </h1>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-xl font-sans">
              Drag logic gates onto the circuit wire, watch circle electrons flow in real time, observe wave interference, and explain quantum outcomes in your own words.
            </p>

            {/* Notion / NextToppers Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('simulations')}
                className="px-5 py-2.5 bg-sky-800 hover:bg-sky-900 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-2 shadow-2xs"
              >
                <Cpu className="w-4 h-4 text-cyan-300" />
                <span>Launch Circuit Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onNavigate('learn')}
                className="px-5 py-2.5 bg-stone-50 hover:bg-stone-100 border border-stone-300 text-stone-800 font-semibold text-xs rounded-lg transition-colors cursor-pointer shadow-2xs flex items-center gap-2"
              >
                <Video className="w-4 h-4 text-sky-700" />
                <span>Video Lessons & Notes</span>
              </button>
            </div>
          </div>

          <div className="shrink-0 flex justify-center">
            <img
              src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
              alt="Q-Sandbox Official Logo"
              className="h-24 sm:h-28 md:h-32 object-contain"
            />
          </div>
        </div>

        {/* Notion Properties Bar (Clean Tabular Key-Values) */}
        <div className="pt-4 border-t border-[#F0E8DC] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[10px] text-stone-400 font-mono uppercase tracking-wider block">
              Active Student
            </span>
            <button
              onClick={onOpenProfileModal}
              className="font-bold text-stone-900 hover:text-sky-800 truncate block mt-0.5 cursor-pointer underline decoration-dotted"
            >
              {profile.nickname || 'Student'} ({profile.schoolClass || '10-A'})
            </button>
          </div>

          <div>
            <span className="text-[10px] text-stone-400 font-mono uppercase tracking-wider block">
              XP & Mastery Score
            </span>
            <span className="font-mono font-bold text-amber-700 block mt-0.5">
              {profile.xp} XP Earned
            </span>
          </div>

          <div>
            <span className="text-[10px] text-stone-400 font-mono uppercase tracking-wider block">
              Course Progress
            </span>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-20 h-2 bg-stone-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-700 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(12, progressPercent)}%` }}
                />
              </div>
              <span className="font-mono font-bold text-stone-800 text-[11px]">{progressPercent}%</span>
            </div>
          </div>

          <div>
            <span className="text-[10px] text-stone-400 font-mono uppercase tracking-wider block">
              Registered ID / Gmail
            </span>
            <span className="font-mono text-[11px] text-stone-700 truncate block mt-0.5" title={profile.identifier}>
              {profile.identifier || 'Active Session'}
            </span>
          </div>
        </div>
      </div>

      {/* NextToppers-style Study Tracks (Clean list cards without clunky square icons) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Track 1: Video Lessons & Handwritten Notes */}
        <div
          onClick={() => onNavigate('learn')}
          className="bg-white border border-[#E8DEC8] hover:border-sky-600 rounded-xl p-5 shadow-2xs hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-800 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                Study Module 01
              </span>
              <span className="text-[11px] text-stone-400 font-mono">24 Lectures</span>
            </div>

            <h3 className="text-base font-bold text-stone-900 group-hover:text-sky-800 transition-colors">
              Video Masterclasses & Notes
            </h3>

            <p className="text-xs text-stone-600 leading-relaxed font-sans">
              8 curated lesson studios with IBM & MIT university open lectures, plus authentic handwritten notebook pages and exam notes.
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-[#F2ECE1] flex items-center justify-between text-xs font-semibold text-sky-800">
            <span>Open Syllabus Studios</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Track 2: Interactive Circuit Simulation Lab */}
        <div
          onClick={() => onNavigate('simulations')}
          className="bg-white border border-[#E8DEC8] hover:border-sky-600 rounded-xl p-5 shadow-2xs hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-800 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">
                Hands-On Lab 02
              </span>
              <span className="text-[11px] text-stone-400 font-mono">8 Lab Benches</span>
            </div>

            <h3 className="text-base font-bold text-stone-900 group-hover:text-cyan-800 transition-colors">
              Quantum Circuit Simulator
            </h3>

            <p className="text-xs text-stone-600 leading-relaxed font-sans">
              Drag H, X, Z, S gates onto live wires. Watch circle electrons propagate in real-time, sample 1 to 1000 shots, and write reflection cards.
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-[#F2ECE1] flex items-center justify-between text-xs font-semibold text-cyan-800">
            <span>Launch Circuit Workbench</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Track 3: NextToppers-style Diagnostic Test Series */}
        <div
          onClick={() => onNavigate('quizzes')}
          className="bg-white border border-[#E8DEC8] hover:border-sky-600 rounded-xl p-5 shadow-2xs hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                Test Series 03
              </span>
              <span className="text-[11px] text-stone-400 font-mono">8 Diagnostic Tests</span>
            </div>

            <h3 className="text-base font-bold text-stone-900 group-hover:text-amber-800 transition-colors">
              Competency Diagnostics
            </h3>

            <p className="text-xs text-stone-600 leading-relaxed font-sans">
              Board-style scenario checks with instant &ldquo;Why this is wrong&rdquo; explanations to solidify student concept retention.
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-[#F2ECE1] flex items-center justify-between text-xs font-semibold text-amber-800">
            <span>Start Diagnostic Quiz</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Notion-style Table Directory: 8 Curriculum Modules */}
      <div className="bg-white border border-[#E8DEC8] rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F0E8DC]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-800" />
            <h3 className="text-sm font-bold text-stone-900">
              1-Month Curriculum Syllabus Index (Levels 1 to 8)
            </h3>
          </div>
          <span className="text-[11px] text-stone-400 font-mono">
            Click any module to jump directly to its lesson & notes
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {COURSE_LEVELS.map((lvl) => {
            const isCompleted = profile.completedLevels?.includes(lvl.id);
            const isUnlocked = profile.unlockedLevels?.includes(lvl.id);

            return (
              <button
                key={lvl.id}
                onClick={() => onNavigate('learn', lvl.id)}
                className="p-3 bg-[#FAF8F5] hover:bg-stone-50 border border-[#E8DFC9] hover:border-sky-500 rounded-lg text-left transition-all cursor-pointer group shadow-2xs flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-sky-900">
                      Module 0{lvl.id}
                    </span>
                    {isCompleted ? (
                      <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5">
                        <CheckCircle className="w-3 h-3" /> Done
                      </span>
                    ) : isUnlocked ? (
                      <span className="text-[10px] text-sky-700 font-medium">Ready</span>
                    ) : (
                      <span className="text-[10px] text-stone-400">Locked</span>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-stone-900 group-hover:text-sky-800 transition-colors line-clamp-1">
                    {lvl.title.replace(/^Level \d+: /, '')}
                  </h4>
                  <p className="text-[10px] text-stone-500 line-clamp-2 leading-tight">
                    {lvl.shortDesc}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#F0E8DC] flex items-center justify-between text-[10px] font-mono text-stone-500">
                  <span>{lvl.durationMinutes} mins</span>
                  <span className="text-sky-800 font-semibold group-hover:underline">Study →</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notion-style Quick Tools Footer Strip */}
      <div className="bg-[#FAF8F5] border border-[#E8DEC8] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-stone-400 font-medium mr-1">Study Companion:</span>
          {onOpenFlashcards && (
            <button
              onClick={onOpenFlashcards}
              className="px-2.5 py-1 bg-white hover:bg-stone-50 border border-[#DCD0B8] rounded-md font-semibold text-stone-700 transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>Flashcards</span>
            </button>
          )}

          {onOpenGlossary && (
            <button
              onClick={onOpenGlossary}
              className="px-2.5 py-1 bg-white hover:bg-stone-50 border border-[#DCD0B8] rounded-md font-semibold text-stone-700 transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-700" />
              <span>Glossary</span>
            </button>
          )}

          {onOpenCertificate && (
            <button
              onClick={onOpenCertificate}
              className="px-2.5 py-1 bg-white hover:bg-stone-50 border border-[#DCD0B8] rounded-md font-semibold text-stone-700 transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>Certificate</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('doubts')}
            className="px-2.5 py-1 bg-white hover:bg-stone-50 border border-[#DCD0B8] rounded-md font-semibold text-stone-700 transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-indigo-700" />
            <span>Doubt Community</span>
          </button>
        </div>

        <button
          onClick={onOpenTeacherExport}
          className="text-[11px] text-stone-500 hover:text-stone-900 underline font-mono cursor-pointer"
        >
          Export Pilot Dataset (.csv)
        </button>
      </div>
    </div>
  );
};
