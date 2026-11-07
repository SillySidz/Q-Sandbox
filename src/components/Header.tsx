import React from 'react';
import { Award, BookOpen, Download, GraduationCap, RotateCcw, ShieldCheck, User, Users, Zap } from 'lucide-react';
import { StudentProfile, TeacherProfile } from '../types/quantum';

interface HeaderProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  authRole: 'student' | 'teacher';
  studentProfile: StudentProfile;
  teacherProfile: TeacherProfile;
  onSwitchRole: () => void;
  onResetDevice?: () => void;
  onOpenProfileModal: () => void;
  onOpenTeacherExport: () => void;
  onOpenFlashcards?: () => void;
  onOpenGlossary?: () => void;
  onOpenCertificate?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  authRole,
  studentProfile,
  teacherProfile,
  onSwitchRole,
  onResetDevice,
  onOpenProfileModal,
  onOpenTeacherExport,
  onOpenFlashcards,
  onOpenGlossary,
  onOpenCertificate,
}) => {
  return (
    <header className="border-b border-[#E8DEC8] bg-[#FAF8F5]/95 backdrop-blur-md sticky top-0 z-40 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Zone 1: Official Brand Logo PNG (Enlarged) */}
        <button
          onClick={() => onSelectTab(authRole === 'teacher' ? 'teacher_dashboard' : 'home')}
          className="text-left group flex items-center gap-3 cursor-pointer focus-visible:outline-none shrink-0"
        >
          <img
            src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
            alt="Q-Sandbox Logo"
            className="h-12 sm:h-14 object-contain hover:scale-105 transition-transform drop-shadow-xs"
          />
        </button>

        {/* Zone 2: Role-Aware Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs sm:text-sm font-semibold text-slate-600">
          {authRole === 'student' ? (
            <>
              <button
                onClick={() => onSelectTab('home')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentTab === 'home'
                    ? 'text-sky-800 border-b-2 border-sky-700 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Home
              </button>
              <button
                onClick={() => onSelectTab('learn')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentTab === 'learn'
                    ? 'text-sky-800 border-b-2 border-sky-700 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Learn from Teachers
              </button>
              <button
                onClick={() => onSelectTab('simulations')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentTab === 'simulations'
                    ? 'text-sky-800 border-b-2 border-sky-700 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Run Simulations
              </button>
              <button
                onClick={() => onSelectTab('quizzes')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentTab === 'quizzes'
                    ? 'text-sky-800 border-b-2 border-sky-700 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Quizzes & Diagnostics
              </button>
              <button
                onClick={() => onSelectTab('doubts')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentTab === 'doubts'
                    ? 'text-sky-800 border-b-2 border-sky-700 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Community Doubts
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onSelectTab('teacher_dashboard')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentTab === 'teacher_dashboard'
                    ? 'text-indigo-800 border-b-2 border-indigo-700 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Faculty Dashboard
              </button>
              <button
                onClick={() => onSelectTab('learn')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentTab === 'learn'
                    ? 'text-indigo-800 border-b-2 border-indigo-700 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Curriculum & Videos
              </button>
              <button
                onClick={() => onSelectTab('simulations')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentTab === 'simulations'
                    ? 'text-indigo-800 border-b-2 border-indigo-700 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Simulations Sandbox
              </button>
              <button
                onClick={() => onSelectTab('doubts')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentTab === 'doubts'
                    ? 'text-indigo-800 border-b-2 border-indigo-700 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Answer Student Doubts
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Quick Tool Modals & Role Status */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Quick Study Tools */}
          {onOpenFlashcards && (
            <button
              onClick={onOpenFlashcards}
              className="hidden sm:flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#E2D8C6] bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer shadow-2xs"
              title="Open Spaced-Repetition Flashcards"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>Flashcards</span>
            </button>
          )}

          {onOpenGlossary && (
            <button
              onClick={onOpenGlossary}
              className="hidden sm:flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#E2D8C6] bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer shadow-2xs"
              title="Open Quantum Glossary & Formula Cheat Sheet"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-700" />
              <span>Glossary</span>
            </button>
          )}

          {authRole === 'student' ? (
            <>
              <button
                onClick={onOpenProfileModal}
                className="flex items-center gap-2 text-xs text-slate-700 hover:text-slate-900 px-2.5 py-1.5 rounded-lg border border-[#E2D8C6] hover:border-sky-300 bg-white transition-colors cursor-pointer shadow-2xs"
                title="Edit student profile"
              >
                <div className="w-5 h-5 rounded-full bg-sky-100 text-sky-800 border border-sky-300 flex items-center justify-center text-[10px] font-bold">
                  {(studentProfile.nickname || 'S').charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <span className="font-semibold block leading-tight truncate max-w-[100px]">
                    {studentProfile.nickname || 'Student'}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-mono block leading-tight truncate max-w-[120px]">
                    ● Device Saved
                  </span>
                </div>
                <span className="text-slate-300 hidden sm:inline">·</span>
                <span className="font-mono tabular-nums text-amber-700 font-bold">{studentProfile.xp} XP</span>
              </button>

              {onOpenCertificate && (
                <button
                  onClick={onOpenCertificate}
                  className="flex items-center gap-1 text-xs font-bold px-2 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 transition-colors cursor-pointer"
                  title="View Official Certificate of Completion"
                >
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  <span className="hidden xl:inline">Certificate</span>
                </button>
              )}

              <button
                onClick={onSwitchRole}
                className="hidden xl:flex items-center gap-1.5 text-xs text-indigo-700 hover:text-indigo-900 px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 transition-colors cursor-pointer font-semibold"
                title="Switch to Teacher View"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Teacher Mode</span>
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs text-indigo-950 px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/80 font-semibold shadow-2xs">
                <div className="w-5 h-5 rounded-full bg-indigo-200 text-indigo-900 border border-indigo-300 flex items-center justify-center text-[10px] font-bold">
                  {(teacherProfile.name || 'T').charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <span className="font-semibold block leading-tight truncate max-w-[110px]">{teacherProfile.name}</span>
                  <span className="text-[10px] text-emerald-600 font-mono block leading-tight truncate max-w-[120px]">● Device Saved</span>
                </div>
              </div>

              <button
                onClick={onSwitchRole}
                className="hidden xl:flex items-center gap-1.5 text-xs text-sky-700 hover:text-sky-900 px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50/70 hover:bg-sky-100 transition-colors cursor-pointer font-semibold"
                title="Switch to Student View"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Student Mode</span>
              </button>
            </>
          )}

          <button
            onClick={onOpenTeacherExport}
            className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
            title="Export CSV data for pilot research"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pilot CSV</span>
          </button>

          {onResetDevice && (
            <button
              onClick={onResetDevice}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700 border border-[#E2D8C6] hover:border-rose-300 rounded-lg bg-white hover:bg-rose-50/60 transition-colors cursor-pointer shadow-2xs"
              title="Reset progress on this device only"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden md:inline">Reset Device</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile navigation tab strip */}
      <div className="lg:hidden flex overflow-x-auto border-t border-[#E8DEC8] px-4 py-2 gap-2 text-xs bg-[#FAF8F5]">
        {authRole === 'student' ? (
          <>
            <button
              onClick={() => onSelectTab('home')}
              className={`px-2.5 py-1 rounded whitespace-nowrap ${currentTab === 'home' ? 'bg-sky-700 text-white font-bold' : 'text-slate-600'}`}
            >
              Home
            </button>
            <button
              onClick={() => onSelectTab('learn')}
              className={`px-2.5 py-1 rounded whitespace-nowrap ${currentTab === 'learn' ? 'bg-sky-700 text-white font-bold' : 'text-slate-600'}`}
            >
              Learn
            </button>
            <button
              onClick={() => onSelectTab('simulations')}
              className={`px-2.5 py-1 rounded whitespace-nowrap ${currentTab === 'simulations' ? 'bg-sky-700 text-white font-bold' : 'text-slate-600'}`}
            >
              Simulations
            </button>
            <button
              onClick={() => onSelectTab('quizzes')}
              className={`px-2.5 py-1 rounded whitespace-nowrap ${currentTab === 'quizzes' ? 'bg-sky-700 text-white font-bold' : 'text-slate-600'}`}
            >
              Quizzes
            </button>
            <button
              onClick={() => onSelectTab('doubts')}
              className={`px-2.5 py-1 rounded whitespace-nowrap ${currentTab === 'doubts' ? 'bg-sky-700 text-white font-bold' : 'text-slate-600'}`}
            >
              Doubts
            </button>
            {onOpenFlashcards && (
              <button
                onClick={onOpenFlashcards}
                className="px-2.5 py-1 rounded whitespace-nowrap text-amber-800 bg-amber-100 font-semibold"
              >
                Flashcards
              </button>
            )}
            {onOpenGlossary && (
              <button
                onClick={onOpenGlossary}
                className="px-2.5 py-1 rounded whitespace-nowrap text-sky-800 bg-sky-100 font-semibold"
              >
                Glossary
              </button>
            )}
          </>
        ) : (
          <>
            <button
              onClick={() => onSelectTab('teacher_dashboard')}
              className={`px-2.5 py-1 rounded whitespace-nowrap ${currentTab === 'teacher_dashboard' ? 'bg-indigo-700 text-white font-bold' : 'text-slate-600'}`}
            >
              Faculty
            </button>
            <button
              onClick={() => onSelectTab('learn')}
              className={`px-2.5 py-1 rounded whitespace-nowrap ${currentTab === 'learn' ? 'bg-indigo-700 text-white font-bold' : 'text-slate-600'}`}
            >
              Curriculum
            </button>
            <button
              onClick={() => onSelectTab('simulations')}
              className={`px-2.5 py-1 rounded whitespace-nowrap ${currentTab === 'simulations' ? 'bg-indigo-700 text-white font-bold' : 'text-slate-600'}`}
            >
              Sandbox
            </button>
            <button
              onClick={() => onSelectTab('doubts')}
              className={`px-2.5 py-1 rounded whitespace-nowrap ${currentTab === 'doubts' ? 'bg-indigo-700 text-white font-bold' : 'text-slate-600'}`}
            >
              Doubts
            </button>
          </>
        )}
      </div>
    </header>
  );
};
