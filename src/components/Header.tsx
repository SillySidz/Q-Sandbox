import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronRight,
  Cpu,
  Download,
  GraduationCap,
  HelpCircle,
  Home,
  Menu,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  Video,
  X,
  Zap,
} from 'lucide-react';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleTabClick = (tab: string) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const navItems =
    authRole === 'student'
      ? [
          { id: 'home', label: 'Home', icon: Home },
          { id: 'learn', label: 'Learn', icon: Video },
          { id: 'simulations', label: 'Simulations', icon: Cpu },
          { id: 'quizzes', label: 'Quizzes', icon: GraduationCap },
          { id: 'doubts', label: 'Doubts', icon: MessageSquare },
        ]
      : [
          { id: 'teacher_dashboard', label: 'Dashboard', icon: ShieldCheck },
          { id: 'learn', label: 'Curriculum', icon: Video },
          { id: 'simulations', label: 'Sandbox', icon: Cpu },
          { id: 'doubts', label: 'Student Doubts', icon: MessageSquare },
        ];

  return (
    <>
      {/* =========================================================================
          TOP NAVIGATION BAR (Apple Glass Style + LinkedIn Icon Precision)
         ========================================================================= */}
      <header className="border-b border-[#E8DEC8]/80 bg-[#FAF8F5]/90 backdrop-blur-xl sticky top-0 z-40 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
          {/* Brand Logo (Enlarged and crisp) */}
          <button
            onClick={() => handleTabClick(authRole === 'teacher' ? 'teacher_dashboard' : 'home')}
            className="flex items-center gap-3 cursor-pointer focus-visible:outline-none shrink-0 group text-left"
          >
            <img
              src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
              alt="Q-Sandbox Logo"
              className="h-11 sm:h-14 w-auto object-contain group-hover:scale-[1.03] transition-transform duration-200"
            />
          </button>

          {/* Desktop Navigation Links (LinkedIn-inspired icon + label layout) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`relative flex flex-col items-center justify-center px-3.5 py-2 rounded-xl transition-all cursor-pointer group min-w-[70px] ${
                    isActive
                      ? 'text-sky-900 font-bold'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-black/[0.03]'
                  }`}
                >
                  <div className="relative">
                    <Icon
                      className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                        isActive ? 'text-sky-800' : 'text-slate-500 group-hover:text-slate-800'
                      }`}
                    />
                    {item.id === 'doubts' && (
                      <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-[#FAF8F5]" />
                    )}
                  </div>
                  <span className="text-[11px] mt-1 tracking-tight font-medium">
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-[2.5px] bg-sky-700 rounded-full animate-fadeIn" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Header Zone: Study Tools & Profile / Role */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Desktop Quick Tools */}
            {onOpenFlashcards && (
              <button
                onClick={onOpenFlashcards}
                className="hidden xl:flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-[#E2D8C6] bg-white hover:bg-slate-50 text-slate-700 transition-all cursor-pointer shadow-2xs hover:shadow-xs"
                title="Spaced Repetition Flashcards"
              >
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>Flashcards</span>
              </button>
            )}

            {onOpenGlossary && (
              <button
                onClick={onOpenGlossary}
                className="hidden xl:flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-[#E2D8C6] bg-white hover:bg-slate-50 text-slate-700 transition-all cursor-pointer shadow-2xs hover:shadow-xs"
                title="Quantum Glossary & Formula Sheet"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-700" />
                <span>Glossary</span>
              </button>
            )}

            {onOpenCertificate && authRole === 'student' && (
              <button
                onClick={onOpenCertificate}
                className="hidden xl:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-amber-300 bg-amber-50/90 hover:bg-amber-100 text-amber-900 transition-all cursor-pointer shadow-2xs"
                title="View Completion Certificate"
              >
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>Certificate</span>
              </button>
            )}

            {/* Role Switcher (Apple pill style) */}
            <button
              onClick={onSwitchRole}
              className={`hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold transition-all cursor-pointer shadow-2xs ${
                authRole === 'teacher'
                  ? 'border border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100'
                  : 'border border-indigo-200 bg-indigo-50/80 text-indigo-900 hover:bg-indigo-100'
              }`}
              title={authRole === 'teacher' ? 'Switch to Student View' : 'Switch to Teacher Mode'}
            >
              {authRole === 'teacher' ? (
                <>
                  <GraduationCap className="w-3.5 h-3.5 text-sky-700" />
                  <span>Student View</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-700" />
                  <span>Teacher View</span>
                </>
              )}
            </button>

            {/* Pilot CSV Export */}
            <button
              onClick={onOpenTeacherExport}
              className="hidden md:flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-sky-800 hover:bg-sky-900 text-white transition-all cursor-pointer shadow-2xs hover:shadow-xs"
              title="Download Research CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Pilot CSV</span>
            </button>

            {/* Profile Avatar Pill (LinkedIn inspired profile block) */}
            <button
              onClick={onOpenProfileModal}
              className="flex items-center gap-2 text-xs text-slate-800 hover:text-slate-950 px-2.5 sm:px-3 py-1.5 rounded-full border border-[#E2D8C6] hover:border-sky-400 bg-white transition-all cursor-pointer shadow-2xs group"
              title="Workstation Profile (Saved on this device)"
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-2xs ${
                  authRole === 'teacher' ? 'bg-indigo-700' : 'bg-sky-700'
                }`}
              >
                {(authRole === 'teacher' ? teacherProfile.name : studentProfile.nickname || 'S')
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="text-left hidden sm:block">
                <span className="font-semibold block leading-tight truncate max-w-[95px]">
                  {authRole === 'teacher' ? teacherProfile.name : studentProfile.nickname || 'Explorer'}
                </span>
                <span className="text-[9px] text-emerald-600 font-mono block leading-tight">
                  ● Device Saved
                </span>
              </div>

              {authRole === 'student' && (
                <span className="font-mono text-amber-700 font-bold text-[11px] bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200/80">
                  {studentProfile.xp} XP
                </span>
              )}
            </button>

            {/* Reset Device Progress Button */}
            {onResetDevice && (
              <button
                onClick={onResetDevice}
                className="hidden 2xl:flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-rose-700 border border-[#E2D8C6] hover:border-rose-300 rounded-full bg-white hover:bg-rose-50/60 transition-all cursor-pointer shadow-2xs"
                title="Reset progress on this device only"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                <span>Reset</span>
              </button>
            )}

            {/* Mobile Menu Toggle Button (Hamburger) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl border border-[#E2D8C6] bg-white text-slate-700 hover:text-slate-900 transition-colors cursor-pointer shadow-2xs"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* =========================================================================
            MOBILE SLIDE-DOWN DRAWER (Vertical list for phones with rich icons)
           ========================================================================= */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E8DEC8] bg-[#FAF8F5] px-4 py-4 space-y-4 shadow-xl animate-fadeIn">
            {/* Student Device Workstation Card */}
            <div className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-sky-700 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                    {(studentProfile.nickname || 'S').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">
                      {studentProfile.nickname || 'Quantum Explorer'}
                    </h3>
                    <p className="text-[10px] text-emerald-600 font-mono flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Device Workstation Active</span>
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono font-extrabold text-amber-700 block">
                    {studentProfile.xp} XP
                  </span>
                  <button
                    onClick={() => {
                      onOpenProfileModal();
                      setMobileMenuOpen(false);
                    }}
                    className="text-[11px] text-sky-700 font-semibold hover:underline cursor-pointer"
                  >
                    Edit Name
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Quick Study Tools Vertical List */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono px-1">
                Quick Learning Tools
              </span>

              {onOpenFlashcards && (
                <button
                  onClick={() => {
                    onOpenFlashcards();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white border border-[#E8DEC8] text-xs font-semibold text-slate-800 hover:border-amber-300 transition-colors cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                      <Zap className="w-4 h-4 fill-amber-500" />
                    </div>
                    <span>Spaced Repetition Flashcards</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              )}

              {onOpenGlossary && (
                <button
                  onClick={() => {
                    onOpenGlossary();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white border border-[#E8DEC8] text-xs font-semibold text-slate-800 hover:border-sky-300 transition-colors cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-800 flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <span>Quantum Glossary & Formulas</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              )}

              {onOpenCertificate && authRole === 'student' && (
                <button
                  onClick={() => {
                    onOpenCertificate();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white border border-amber-200 text-xs font-semibold text-amber-900 hover:border-amber-400 transition-colors cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                      <Award className="w-4 h-4 text-amber-600" />
                    </div>
                    <span>Official Completion Certificate</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-amber-500" />
                </button>
              )}

              <button
                onClick={() => {
                  onOpenTeacherExport();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white border border-[#E8DEC8] text-xs font-semibold text-slate-800 hover:border-slate-400 transition-colors cursor-pointer shadow-2xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                    <Download className="w-4 h-4" />
                  </div>
                  <span>Export Research Data (CSV)</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => {
                  onSwitchRole();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-indigo-50/80 border border-indigo-200 text-xs font-semibold text-indigo-900 hover:bg-indigo-100 transition-colors cursor-pointer shadow-2xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-indigo-200 text-indigo-900 flex items-center justify-center">
                    {authRole === 'teacher' ? (
                      <GraduationCap className="w-4 h-4 text-indigo-900" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-indigo-900" />
                    )}
                  </div>
                  <span>{authRole === 'teacher' ? 'Switch to Student View' : 'Switch to Teacher Dashboard'}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-500" />
              </button>

              {onResetDevice && (
                <button
                  onClick={() => {
                    onResetDevice();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-rose-50/60 border border-rose-200 text-xs font-semibold text-rose-800 hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                      <RotateCcw className="w-4 h-4" />
                    </div>
                    <span>Reset Progress on this Device</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-rose-400" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* =========================================================================
          FIXED MOBILE BOTTOM NAVIGATION BAR (Apple / LinkedIn Mobile App Bar)
          Thumb-friendly vertical destination switcher on all phone screens
         ========================================================================= */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-[#E8DEC8] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-2 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`flex-1 py-1.5 flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                isActive ? 'text-sky-800 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    isActive ? 'scale-110 text-sky-800' : 'text-slate-500'
                  }`}
                />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-sky-700" />
                )}
                {item.id === 'doubts' && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
                )}
              </div>
              <span className={`text-[10px] mt-1 tracking-tight leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
};
