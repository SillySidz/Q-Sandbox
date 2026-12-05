import React from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  Download,
  Flame,
  GraduationCap,
  HelpCircle,
  Layers,
  Lock,
  MessageSquare,
  Play,
  RotateCcw,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
  Video,
  Zap,
} from 'lucide-react';
import { StudentProfile } from '../types/quantum';
import { COURSE_LEVELS } from '../lib/courseCurriculum';
import { StreakState, createDefaultStreakState, loadAndRecordDailyStreak } from '../lib/deviceCredential';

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
}) => {
  const [streakState, setStreakState] = React.useState<StreakState>(createDefaultStreakState);

  React.useEffect(() => {
    setStreakState(loadAndRecordDailyStreak());
  }, []);

  const completedCount = profile.completedLevels?.length || 0;
  const progressPercent = Math.min(100, Math.round((completedCount / COURSE_LEVELS.length) * 100));
  const daysToBadge = Math.max(0, 30 - streakState.currentDays);
  const freezeUnit = streakState.freezesLeft === 1 ? 'freeze' : 'freezes';

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto py-2 sm:py-4 font-sans selection:bg-sky-200">
      {/* =========================================================================
          TOP BREADCRUMBS & WORKSTATION STATUS BAR (Notion / Apple minimalist style)
         ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-500 pb-2.5 border-b border-[#E8DEC8]">
        <div className="flex items-center gap-2 font-mono text-[11px] sm:text-xs">
          <span className="hover:text-slate-900 transition-colors">Q-Sandbox</span>
          <span className="text-slate-300">/</span>
          <span className="hover:text-slate-900 transition-colors">Class 10 Physics</span>
          <span className="text-slate-300">/</span>
          <span className="font-semibold text-slate-900">Quantum Pilot Academy</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-[11px]">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Device Workstation Active</span>
          </div>

          <div className="flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200/80">
            <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
            <span>
              {streakState.currentDays > 0
                ? `${daysToBadge} days to your 30-day badge · ${streakState.freezesLeft} ${freezeUnit} left`
                : 'Streak tracking ready'}
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          HERO BANNER: Apple-inspired Clean Flagship Layout
          Vertical flow on phones, spacious side-by-side on desktop
         ========================================================================= */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-xs relative overflow-hidden">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-gradient-to-br from-sky-100/40 via-cyan-100/20 to-transparent pointer-events-none blur-2xl" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
          {/* Left Text Column */}
          <div className="space-y-4 text-center md:text-left w-full md:max-w-xl">
            {/* Kicker badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5EB] border border-[#E8DEC8] text-xs font-semibold text-slate-800">
              <GraduationCap className="w-3.5 h-3.5 text-sky-800" />
              <span>CBSE & ICSE Class 10 Foundation Pilot</span>
            </div>

            {/* Apple-grade Headline */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Quantum Computing. <br className="hidden sm:inline" />
              <span className="text-sky-800">Visualized, measured, understood.</span>
            </h1>

            {/* Descriptive subhead */}
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans max-w-lg mx-auto md:mx-0">
              Drag logic gates onto the wire, watch circle electrons flow with wave interference, run multi-shot measurement collapses, and articulate quantum principles with guided video studios.
            </p>

            {/* Action Buttons (Apple style pill CTAs) - Vertical on phone, horizontal on desktop */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('simulations')}
                className="w-full sm:w-auto px-6 py-3 bg-[#0071e3] hover:bg-[#0077ed] text-white font-semibold text-xs rounded-full transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm hover:shadow-md active:scale-[0.98]"
              >
                <Cpu className="w-4 h-4 text-cyan-200" />
                <span>Launch Circuit Lab</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('learn')}
                className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-xs rounded-full transition-all cursor-pointer shadow-2xs hover:shadow-xs flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Video className="w-4 h-4 text-sky-700" />
                <span>Video Studios & Notes</span>
              </button>

              {onOpenFlashcards && (
                <button
                  onClick={onOpenFlashcards}
                  className="w-full sm:w-auto px-4 py-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-semibold text-xs rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                  <span>Flashcards</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Logo Visual (Enhanced Q-Sandbox emblem) */}
          <div className="shrink-0 flex justify-center w-full md:w-auto">
            <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#FAF8F5]/80 border border-[#E8DEC8] shadow-2xs flex items-center justify-center">
              <img
                src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
                alt="Q-Sandbox Official Logo"
                className="h-28 sm:h-36 md:h-40 w-auto object-contain drop-shadow-sm hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
        </div>

        {/* =========================================================================
            PROPERTIES / STATS BAR (LinkedIn / Notion inspired clean property cards)
            Clean 2x2 grid on mobile, 4-column row on tablet/desktop
           ========================================================================= */}
        <div className="mt-8 pt-5 border-t border-[#F0E8DC] grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-xs">
          {/* Active Workstation */}
          <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E8DFC9] flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3 h-3 text-slate-500" />
              <span>Workstation Profile</span>
            </span>
            <button
              onClick={onOpenProfileModal}
              className="font-bold text-slate-900 hover:text-sky-800 truncate block mt-1 cursor-pointer text-left group"
              title="Click to edit workstation nickname"
            >
              <span className="group-hover:underline">{profile.nickname || 'Quantum Explorer'}</span>
              <span className="text-[10px] text-sky-700 block font-normal">Tap to customize</span>
            </button>
          </div>

          {/* XP Score */}
          <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E8DFC9] flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-amber-600 fill-amber-500" />
              <span>Mastery & XP</span>
            </span>
            <div className="mt-1">
              <span className="font-mono font-extrabold text-amber-700 text-sm block">
                {profile.xp} XP Earned
              </span>
              <span className="text-[10px] text-slate-500 block">Class 10 Physics</span>
            </div>
          </div>

          {/* Course Progress */}
          <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E8DFC9] flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-sky-700" />
              <span>Syllabus Progress</span>
            </span>
            <div className="mt-1 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-800">
                <span>{completedCount} / 8 Levels</span>
                <span className="text-sky-800">{progressPercent}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-700 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(10, progressPercent)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Device Isolation Status */}
          <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E8DFC9] flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>Device Environment</span>
            </span>
            <div className="mt-1">
              <span className="font-mono text-[11px] text-emerald-700 font-bold block truncate">
                Isolated Local Save
              </span>
              <span className="text-[10px] text-slate-500 block truncate">
                Private to this device
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          PRIMARY LEARNING TRACKS: Vertical Stack Cards for Phone & Desktop
          LinkedIn action card style with colored icon containers
         ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-800" />
            <span>Interactive Learning Tracks</span>
          </h2>
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">Tap any track to begin</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* Track 1: Video Masterclasses & Notes */}
          <div
            onClick={() => onNavigate('learn')}
            className="bg-white border border-[#E8DEC8] hover:border-sky-500 rounded-2xl p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group active:scale-[0.99]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                  <Video className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold text-sky-800 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                  Track 01 · 8 Studios
                </span>
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-sky-800 transition-colors">
                  Video Masterclasses & Ruled Notes
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Every level features 3 curated lectures (Core, Experiment, Deep Dive) and authentic ruled notebook pages.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#F0E8DC] flex items-center justify-between text-xs font-semibold text-sky-800 group-hover:translate-x-0.5 transition-transform">
              <span>Open Video Lecture Studio</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Track 2: Interactive Circuit Simulation Lab */}
          <div
            onClick={() => onNavigate('simulations')}
            className="bg-white border border-[#E8DEC8] hover:border-cyan-600 rounded-2xl p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group active:scale-[0.99]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-800 flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                  <Cpu className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold text-cyan-800 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200">
                  Track 02 · Hands-On
                </span>
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-cyan-800 transition-colors">
                  Quantum Circuit Simulator
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Place gates onto superconducting wires, watch glowing circle electrons flow in real time, and sample 1 to 1,000 shots.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#F0E8DC] flex items-center justify-between text-xs font-semibold text-cyan-800 group-hover:translate-x-0.5 transition-transform">
              <span>Launch Circuit Sandbox</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Track 3: Diagnostic Competency Series */}
          <div
            onClick={() => onNavigate('quizzes')}
            className="bg-white border border-[#E8DEC8] hover:border-amber-600 rounded-2xl p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group active:scale-[0.99]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  Track 03 · Diagnostics
                </span>
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                  Competency Quizzes & Certification
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Scenario challenges with deep &ldquo;Why this is wrong&rdquo; reasoning to cement student physics retention.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#F0E8DC] flex items-center justify-between text-xs font-semibold text-amber-800 group-hover:translate-x-0.5 transition-transform">
              <span>Test Concept Mastery</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          8 CURRICULUM MODULES DIRECTORY: Responsive Cards (Vertical on phone)
         ========================================================================= */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F0E8DC]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-800" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Complete 8-Lesson Curriculum Directory
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            Tap any module to view lectures, notes & labs
          </span>
        </div>

        {/* Vertical Card Flow on mobile (grid-cols-1), responsive grid on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {COURSE_LEVELS.map((lvl) => {
            const isCompleted = profile.completedLevels?.includes(lvl.id);
            const isUnlocked = profile.unlockedLevels?.includes(lvl.id);

            return (
              <button
                key={lvl.id}
                onClick={() => onNavigate('learn', lvl.id)}
                className={`p-3.5 sm:p-4 rounded-xl border text-left transition-all cursor-pointer group flex flex-col justify-between min-h-[110px] ${
                  isCompleted
                    ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400'
                    : isUnlocked
                    ? 'bg-[#FAF8F5] border-[#E8DFC9] hover:border-sky-500 hover:bg-white'
                    : 'bg-slate-50/60 border-slate-200 opacity-80'
                }`}
              >
                <div className="space-y-1.5 w-full">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold text-sky-900 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                        Level 0{lvl.id}
                      </span>
                      {lvl.id >= 4 && (
                        <span
                          title="Included in your Pro track"
                          className="text-[10px] font-mono font-bold text-[#C7A66A] bg-[#FFE7A8]/25 border border-[#C7A66A]/45 px-1.5 py-0.5 rounded"
                        >
                          Pro
                        </span>
                      )}
                    </div>

                    {isCompleted ? (
                      <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Done
                      </span>
                    ) : isUnlocked ? (
                      <span className="text-[10px] text-sky-700 font-medium">Ready</span>
                    ) : (
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Included in Pro
                      </span>
                    )}
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-800 transition-colors line-clamp-1">
                    {lvl.title.replace(/^Level \d+: /, '')}
                  </h4>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {lvl.shortDesc}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#F0E8DC] flex items-center justify-between text-[10px] font-mono text-slate-500 w-full">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{lvl.durationMinutes}m</span>
                  </span>
                  <span className="text-sky-800 font-semibold group-hover:underline flex items-center gap-0.5">
                    <span>Study</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          QUICK TOOLS BANNER: Touch-Friendly Card Strip
         ========================================================================= */}
      <div className="bg-[#FAF8F5] border border-[#E8DEC8] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 w-full md:w-auto">
          <span className="text-slate-400 font-mono text-[11px] uppercase tracking-wider mr-1 hidden sm:inline">
            Fast Study Tools:
          </span>

          {onOpenFlashcards && (
            <button
              onClick={onOpenFlashcards}
              className="flex-1 sm:flex-initial px-3.5 py-2 bg-white hover:bg-slate-50 border border-[#DCD0B8] rounded-xl font-semibold text-slate-800 transition-all cursor-pointer shadow-2xs hover:shadow-xs flex items-center justify-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Flashcards</span>
            </button>
          )}

          {onOpenGlossary && (
            <button
              onClick={onOpenGlossary}
              className="flex-1 sm:flex-initial px-3.5 py-2 bg-white hover:bg-slate-50 border border-[#DCD0B8] rounded-xl font-semibold text-slate-800 transition-all cursor-pointer shadow-2xs hover:shadow-xs flex items-center justify-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-700" />
              <span>Glossary</span>
            </button>
          )}

          {onOpenCertificate && (
            <button
              onClick={onOpenCertificate}
              className="flex-1 sm:flex-initial px-3.5 py-2 bg-white hover:bg-amber-50 border border-amber-300 rounded-xl font-semibold text-amber-900 transition-all cursor-pointer shadow-2xs hover:shadow-xs flex items-center justify-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>Certificate</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('doubts')}
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-white hover:bg-indigo-50 border border-[#DCD0B8] rounded-xl font-semibold text-slate-800 transition-all cursor-pointer shadow-2xs hover:shadow-xs flex items-center justify-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-indigo-700" />
            <span>Community Doubts</span>
          </button>
        </div>

        <button
          onClick={onOpenTeacherExport}
          className="text-xs text-sky-800 hover:text-sky-950 font-semibold underline decoration-dotted flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Pilot CSV Dataset</span>
        </button>
      </div>
    </div>
  );
};
