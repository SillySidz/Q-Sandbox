/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { LearnFromTeachers } from './components/LearnFromTeachers';
import { SimulationsHub } from './components/SimulationsHub';
import { CompetencyQuizSection } from './components/CompetencyQuizSection';
import { DoubtCommunitySection } from './components/DoubtCommunitySection';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentModal } from './components/StudentModal';
import { TeacherExportModal } from './components/TeacherExportModal';
import { FlashcardsModal } from './components/FlashcardsModal';
import { GlossaryModal } from './components/GlossaryModal';
import { CertificateModal } from './components/CertificateModal';
import {
  getCurrentAuthRole,
  getInitialProfile,
  getTeacherProfile,
  resetDeviceProgress,
  saveProfile,
  saveTeacherProfile,
  setCurrentAuthRole,
} from './lib/storage';
import { StudentProfile, TeacherProfile } from './types/quantum';

export default function App() {
  const [authRole, setAuthRole] = useState<'student' | 'teacher'>(() => getCurrentAuthRole());
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(getInitialProfile);
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile>(getTeacherProfile);
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [activeSimulationLevel, setActiveSimulationLevel] = useState<number>(2);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState<boolean>(false);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState<boolean>(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState<boolean>(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState<boolean>(false);

  const handleUpdateStudent = (updated: StudentProfile) => {
    setStudentProfile(updated);
    saveProfile(updated);
  };

  const handleEarnXp = (amount: number) => {
    const updated: StudentProfile = {
      ...studentProfile,
      xp: (studentProfile.xp || 0) + amount,
    };
    handleUpdateStudent(updated);
  };

  const handleUpdatePersonalNotes = (levelId: number, noteText: string) => {
    const updated: StudentProfile = {
      ...studentProfile,
      personalNotebookNotes: {
        ...(studentProfile.personalNotebookNotes || {}),
        [levelId]: noteText,
      },
    };
    handleUpdateStudent(updated);
  };

  const handleUpdateTeacher = (updated: TeacherProfile) => {
    setTeacherProfile(updated);
    saveTeacherProfile(updated);
  };

  const handleNavigate = (tab: string, levelId?: number) => {
    if (levelId) {
      setActiveSimulationLevel(levelId);
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchRole = () => {
    const nextRole = authRole === 'teacher' ? 'student' : 'teacher';
    setAuthRole(nextRole);
    setCurrentAuthRole(nextRole);
    setCurrentTab(nextRole === 'teacher' ? 'teacher_dashboard' : 'home');
  };

  const handleResetDevice = () => {
    if (confirm("Reset this device's workstation progress? This will reset your unlocked levels and XP on this device only.")) {
      const fresh = resetDeviceProgress();
      setStudentProfile(fresh);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col font-sans selection:bg-sky-200 selection:text-sky-950">
      {/* Top Bar Navigation with Official Logo */}
      <Header
        currentTab={currentTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        authRole={authRole || 'student'}
        studentProfile={studentProfile}
        teacherProfile={teacherProfile}
        onSwitchRole={handleSwitchRole}
        onResetDevice={handleResetDevice}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onOpenTeacherExport={() => setIsTeacherModalOpen(true)}
        onOpenFlashcards={() => setIsFlashcardsOpen(true)}
        onOpenGlossary={() => setIsGlossaryOpen(true)}
        onOpenCertificate={() => setIsCertificateOpen(true)}
      />

      {/* Main Workspace Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-12">
        {/* Teacher Dashboard View */}
        {currentTab === 'teacher_dashboard' && authRole === 'teacher' && (
          <TeacherDashboard
            teacher={teacherProfile}
            studentProfile={studentProfile}
            onSwitchToStudentView={() => {
              setAuthRole('student');
              setCurrentAuthRole('student');
              setCurrentTab('home');
            }}
            onOpenTeacherExport={() => setIsTeacherModalOpen(true)}
          />
        )}

        {/* Student Home Page */}
        {currentTab === 'home' && (
          <HomePage
            profile={studentProfile}
            onNavigate={(tab, lvl) => handleNavigate(tab, lvl)}
            onOpenProfileModal={() => setIsProfileModalOpen(true)}
            onOpenTeacherExport={() => setIsTeacherModalOpen(true)}
            onOpenFlashcards={() => setIsFlashcardsOpen(true)}
            onOpenGlossary={() => setIsGlossaryOpen(true)}
            onOpenCertificate={() => setIsCertificateOpen(true)}
            onEarnXp={handleEarnXp}
          />
        )}

        {/* Learn from Teachers (Curated Multi-Videos, Generated Handwritten Notes, AI Summaries) */}
        {currentTab === 'learn' && (
          <LearnFromTeachers
            profile={studentProfile}
            onLaunchSimulation={(lvl) => handleNavigate('simulations', lvl)}
            onUpdatePersonalNotes={handleUpdatePersonalNotes}
            initialLevelId={activeSimulationLevel}
          />
        )}

        {/* Simulations Hub (Multi-Level Labs with Animated Qubit Wire) */}
        {currentTab === 'simulations' && (
          <SimulationsHub
            profile={studentProfile}
            onUpdateProfile={handleUpdateStudent}
            activeLevelId={activeSimulationLevel}
          />
        )}

        {/* Competency Quizzes with Wrong Answer Explanations */}
        {currentTab === 'quizzes' && (
          <CompetencyQuizSection
            profile={studentProfile}
            onUpdateProfile={handleUpdateStudent}
            defaultLevelId={1}
          />
        )}

        {/* Doubt Community Forum */}
        {currentTab === 'doubts' && (
          <DoubtCommunitySection profile={studentProfile} />
        )}
      </main>

      {/* Professional Educational Footer */}
      <footer className="border-t border-[#E8DEC8] bg-[#F7F3EA] py-8 mt-16 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
              alt="Q-Sandbox Logo"
              className="h-8 object-contain"
            />
            <span className="text-slate-400">·</span>
            <span>1-Month Class 10 Quantum Computing Pilot</span>
            <span className="text-slate-400 hidden md:inline">·</span>
            <span className="hidden md:inline">Open Educational Resources (IBM Quantum / MIT / Veritasium)</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <button
              onClick={() => handleNavigate('learn')}
              className="hover:text-sky-800 transition-colors cursor-pointer"
            >
              Curriculum & Videos
            </button>
            <span className="text-slate-300">·</span>
            <button
              onClick={() => setIsFlashcardsOpen(true)}
              className="hover:text-sky-800 transition-colors cursor-pointer"
            >
              Flashcards Deck
            </button>
            <span className="text-slate-300">·</span>
            <button
              onClick={() => setIsGlossaryOpen(true)}
              className="hover:text-sky-800 transition-colors cursor-pointer"
            >
              Formula Cheat Sheet
            </button>
            <span className="text-slate-300">·</span>
            <button
              onClick={handleSwitchRole}
              className="text-indigo-700 hover:text-indigo-900 transition-colors cursor-pointer font-bold"
            >
              {authRole === 'teacher' ? 'Switch to Student Mode' : 'Switch to Teacher Portal'}
            </button>
            <span className="text-slate-300">·</span>
            <button
              onClick={handleResetDevice}
              className="text-slate-600 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Reset Device Progress
            </button>
          </div>
        </div>
      </footer>

      {/* Student Profile Setup Modal */}
      <StudentModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={studentProfile}
        onUpdateProfile={handleUpdateStudent}
      />

      {/* Teacher / Pilot Export Modal */}
      <TeacherExportModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        profile={studentProfile}
        onResetStudent={handleUpdateStudent}
      />

      {/* Interactive Flashcards Modal */}
      <FlashcardsModal
        isOpen={isFlashcardsOpen}
        onClose={() => setIsFlashcardsOpen(false)}
        onEarnXp={handleEarnXp}
      />

      {/* Searchable Quantum Glossary & Cheat Sheet Modal */}
      <GlossaryModal
        isOpen={isGlossaryOpen}
        onClose={() => setIsGlossaryOpen(false)}
      />

      {/* Official Certificate of Quantum Completion Modal */}
      <CertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        profile={studentProfile}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
