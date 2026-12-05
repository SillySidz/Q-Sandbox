import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2, ChevronRight, Copy, Database, Download, ExternalLink, FileSpreadsheet, GraduationCap, MessageSquare, PenTool, Plus, RefreshCw, Send, Sparkles, User, Users, X } from 'lucide-react';
import { ClassroomAssignment, DoubtComment, ReflectionEntry, RegisteredUserDatabaseEntry, StudentProfile, TeacherProfile } from '../types/quantum';
import {
  ADMIN_TARGET_EMAIL,
  ClassRosterStudent,
  downloadCSV,
  exportPilotCSV,
  exportUserDatabaseCSV,
  getAdminUserDatabase,
  getClassRoster,
  getClassroomAssignments,
  saveClassRoster,
  saveClassroomAssignments,
  syncDatabaseToAdminSheets,
} from '../lib/storage';
import { loadDoubts, saveDoubts } from '../lib/doubtsData';

interface TeacherDashboardProps {
  teacher: TeacherProfile;
  studentProfile: StudentProfile;
  onSwitchToStudentView: () => void;
  onOpenTeacherExport: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  teacher,
  studentProfile,
  onSwitchToStudentView,
  onOpenTeacherExport,
}) => {
  const [activeTab, setActiveTab] = useState<'roster' | 'reflections' | 'assignments' | 'doubts' | 'certificates' | 'database'>('roster');
  const [userDb, setUserDb] = useState<RegisteredUserDatabaseEntry[]>(getAdminUserDatabase);
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);
  const [dbSearchQuery, setDbSearchQuery] = useState('');
  const [roster, setRoster] = useState<ClassRosterStudent[]>(getClassRoster);
  const [assignments, setAssignments] = useState<ClassroomAssignment[]>(getClassroomAssignments);
  const [doubts, setDoubts] = useState<DoubtComment[]>(loadDoubts);

  // Grading form state for student reflections
  const [gradingFeedback, setGradingFeedback] = useState<Record<string, { grade: 'proficient' | 'exemplary' | 'needs_revision'; comment: string }>>({});
  const [gradingSuccessId, setGradingSuccessId] = useState<string | null>(null);

  // New assignment modal state
  const [showNewAssignment, setShowNewAssignment] = useState(false);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgSection, setAsgSection] = useState('Class 10-A');
  const [asgGoal, setAsgGoal] = useState('');
  const [asgNotes, setAsgNotes] = useState('');

  // Selected student for certificate preview
  const [selectedCertStudent, setSelectedCertStudent] = useState<ClassRosterStudent | null>(null);

  // Answering doubts state
  const [teacherReplyTexts, setTeacherReplyTexts] = useState<Record<string, string>>({});

  const handleGradeReflection = (studentId: string, refId: string) => {
    const feedback = gradingFeedback[refId] || { grade: 'proficient', comment: 'Great scientific articulation of quantum principles!' };

    const updatedRoster = roster.map((std) => {
      if (std.id !== studentId) return std;
      return {
        ...std,
        reflections: std.reflections.map((r) => {
          if (r.id !== refId) return r;
          return {
            ...r,
            teacherFeedback: {
              teacherName: teacher.name,
              grade: feedback.grade,
              comment: feedback.comment,
              timestamp: Date.now(),
            },
          };
        }),
      };
    });

    setRoster(updatedRoster);
    saveClassRoster(updatedRoster);
    setGradingSuccessId(refId);
    setTimeout(() => setGradingSuccessId(null), 3000);
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgTitle.trim() || !asgGoal.trim()) return;

    const newAsg: ClassroomAssignment = {
      id: 'asg_' + Date.now(),
      title: asgTitle.trim(),
      assignedSection: asgSection,
      targetGoal: asgGoal.trim(),
      requiredGates: ['H', 'H'],
      dueDate: 'In 7 Days',
      notes: asgNotes.trim() || 'Verify results using Repeat-Run 1,000 shots and complete reflection card.',
      createdAt: Date.now(),
    };

    const updated = [newAsg, ...assignments];
    setAssignments(updated);
    saveClassroomAssignments(updated);
    setAsgTitle('');
    setAsgGoal('');
    setAsgNotes('');
    setShowNewAssignment(false);
  };

  const handleTeacherAnswerDoubt = (doubtId: string) => {
    const text = teacherReplyTexts[doubtId]?.trim();
    if (!text) return;

    const updatedDoubts = doubts.map((d) => {
      if (d.id !== doubtId) return d;
      return {
        ...d,
        isTeacherAnswered: true,
        replies: [
          ...d.replies,
          {
            id: 'rep_t_' + Date.now(),
            authorName: `${teacher.name} (${teacher.roleTitle})`,
            authorRole: 'teacher' as const,
            text,
            timestamp: Date.now(),
            upvotes: 5,
          },
        ],
      };
    });

    setDoubts(updatedDoubts);
    saveDoubts(updatedDoubts);
    setTeacherReplyTexts((prev) => ({ ...prev, [doubtId]: '' }));
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto py-2">
      {/* Faculty Portal Header */}
      <div className="bg-gradient-to-r from-[#0F2A4A] via-[#16365C] to-[#1E3A8A] text-white rounded-2xl p-6 sm:p-8 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
            <GraduationCap className="w-4 h-4" />
            <span>Faculty Command & Pilot Research Center</span>
            <span aria-hidden="true">·</span>
            <span>{teacher.schoolName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {teacher.name}
          </h1>
          <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl leading-relaxed">
            Monitor real-time student lab progress, review and grade 3-line scientific reflection cards, verify concept learning gains, and broadcast classroom circuit assignments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10 shrink-0">
          <button
            onClick={onSwitchToStudentView}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Preview Student Lab Mode
          </button>
          <button
            onClick={onOpenTeacherExport}
            className="flex items-center gap-1.5 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-lg transition-colors cursor-pointer shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Pilot CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E8DEC8] p-4 rounded-xl shadow-2xs flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Class 10 Pilot Students
            </span>
            <span className="text-2xl font-mono font-bold text-slate-900 mt-1 block">
              {roster.length} Active
            </span>
            <span className="text-[11px] text-[#457B9D] font-medium mt-0.5 block">
              {(() => {
                const readyCount = roster.filter(
                  (s) => s.postScore >= 6 || s.explorerBadge || s.levelReached >= 6
                ).length;
                const readinessPct =
                  roster.length > 0 ? Math.round((readyCount / roster.length) * 100) : 0;
                return `Class exam-readiness: ${readinessPct}%`;
              })()}
            </span>
          </div>
          {(() => {
            const readyCount = roster.filter(
              (s) => s.postScore >= 6 || s.explorerBadge || s.levelReached >= 6
            ).length;
            const readinessPct =
              roster.length > 0 ? Math.round((readyCount / roster.length) * 100) : 0;
            const dash = `${readinessPct}, 100`;
            return (
              <svg viewBox="0 0 36 36" className="w-11 h-11 shrink-0" aria-label={`Class exam-readiness ${readinessPct}%`}>
                <path
                  d="M18 2.5 a 15.5 15.5 0 0 1 0 31 a 15.5 15.5 0 0 1 0 -31"
                  fill="none"
                  stroke="#E8DEC8"
                  strokeWidth="3.5"
                />
                <path
                  d="M18 2.5 a 15.5 15.5 0 0 1 0 31 a 15.5 15.5 0 0 1 0 -31"
                  fill="none"
                  stroke="#123A57"
                  strokeWidth="3.5"
                  strokeDasharray={dash}
                  strokeLinecap="round"
                />
                <text
                  x="18"
                  y="20.5"
                  textAnchor="middle"
                  className="fill-[#123A57] font-mono text-[8.5px] font-bold"
                >
                  {readinessPct}%
                </text>
              </svg>
            );
          })()}
        </div>

        <div className="bg-white border border-[#E8DEC8] p-4 rounded-xl shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Average Score Gain
          </span>
          <span className="text-2xl font-mono font-bold text-sky-800 mt-1 block">
            +3.8 pts (+47.5%)
          </span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            Pre-Quiz (3.3/8) → Post-Quiz (7.1/8)
          </span>
        </div>

        <div className="bg-white border border-[#E8DEC8] p-4 rounded-xl shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Reflections Submitted
          </span>
          <span className="text-2xl font-mono font-bold text-amber-700 mt-1 block">
            {roster.reduce((acc, s) => acc + s.reflectionsCount, 0)} Written
          </span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            &quot;What / What happened / Why&quot;
          </span>
        </div>

        <div className="bg-white border border-[#E8DEC8] p-4 rounded-xl shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Community Questions
          </span>
          <span className="text-2xl font-mono font-bold text-indigo-700 mt-1 block">
            {doubts.length} Doubts
          </span>
          <span className="text-[11px] text-emerald-700 font-medium mt-0.5 block">
            {doubts.filter((d) => d.isTeacherAnswered).length} Verified by Faculty
          </span>
        </div>
      </div>

      {/* Teacher Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E8DEC8] overflow-x-auto pb-1 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('roster')}
          className={`px-4 py-2 rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'roster'
              ? 'bg-white border-t-2 border-sky-700 text-sky-950 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Classroom Roster ({roster.length})
        </button>
        <button
          onClick={() => setActiveTab('reflections')}
          className={`px-4 py-2 rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'reflections'
              ? 'bg-white border-t-2 border-sky-700 text-sky-950 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Review Student Reflections
        </button>
        <button
          onClick={() => setActiveTab('assignments')}
          className={`px-4 py-2 rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'assignments'
              ? 'bg-white border-t-2 border-sky-700 text-sky-950 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Circuit Assignments ({assignments.length})
        </button>
        <button
          onClick={() => setActiveTab('doubts')}
          className={`px-4 py-2 rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'doubts'
              ? 'bg-white border-t-2 border-sky-700 text-sky-950 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Faculty Doubt Desk
        </button>
        <button
          onClick={() => setActiveTab('certificates')}
          className={`px-4 py-2 rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'certificates'
              ? 'bg-white border-t-2 border-sky-700 text-sky-950 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Print Certificates
        </button>
        <button
          onClick={() => {
            setUserDb(getAdminUserDatabase());
            setActiveTab('database');
          }}
          className={`px-4 py-2 rounded-t-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'database'
              ? 'bg-white border-t-2 border-emerald-700 text-emerald-950 font-bold shadow-2xs'
              : 'text-emerald-700 hover:text-emerald-900 font-semibold'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>User Database & Sheets ({userDb.length})</span>
        </button>
      </div>

      {/* Tab 1: Classroom Roster */}
      {activeTab === 'roster' && (
        <div className="bg-white border border-[#E8DEC8] rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Class 10 Pilot Student Roster
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time workstation progress, level unlocks, and pre/post score gain tracking.
              </p>
            </div>
            <button
              onClick={onOpenTeacherExport}
              className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Roster CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#F0E8DC] text-slate-500 uppercase text-[10px] font-bold font-mono">
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Section</th>
                  <th className="py-2.5 px-3">Level Reached</th>
                  <th className="py-2.5 px-3">Total XP</th>
                  <th className="py-2.5 px-3">Explorer Badge</th>
                  <th className="py-2.5 px-3">Pre → Post Quiz</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E8DC]">
                {roster.map((std) => (
                  <tr key={std.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-800 font-bold flex items-center justify-center text-[11px]">
                        {std.name.charAt(0)}
                      </div>
                      <span>{std.name}</span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">{std.section}</td>
                    <td className="py-3 px-3">
                      <span className="font-mono font-bold text-sky-900">Level {std.levelReached} of 8</span>
                    </td>
                    <td className="py-3 px-3 font-mono text-amber-700 font-bold">{std.totalXp} XP</td>
                    <td className="py-3 px-3">
                      {std.explorerBadge ? (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold">
                          Awarded
                        </span>
                      ) : (
                        <span className="text-slate-400 font-mono text-[10px]">In Progress</span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono">
                      <span className="text-slate-600">{std.preScore}/8</span>
                      <span className="text-slate-400 mx-1">→</span>
                      <span className="text-sky-800 font-bold">{std.postScore}/8</span>
                      <span className="text-emerald-700 ml-1.5 font-bold">
                        (+{std.postScore - std.preScore})
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => setSelectedCertStudent(std)}
                        className="px-2.5 py-1 bg-[#FAF6F0] hover:bg-sky-50 border border-[#E8DFC9] hover:border-sky-300 text-slate-800 hover:text-sky-900 rounded text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Certificate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Review & Grade Student Reflections */}
      {activeTab === 'reflections' && (
        <div className="bg-white border border-[#E8DEC8] rounded-xl p-5 shadow-sm space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Student Reflection Review Desk
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Read students&apos; own scientific explanations for &quot;What did I do? What happened? Why?&quot; and attach educator feedback.
            </p>
          </div>

          <div className="space-y-4">
            {roster
              .filter((s) => s.reflections && s.reflections.length > 0)
              .flatMap((s) => s.reflections.map((r) => ({ ...r, studentId: s.id, studentName: s.name })))
              .map((ref) => {
                const currentFeedback = gradingFeedback[ref.id] || {
                  grade: ref.teacherFeedback?.grade || 'exemplary',
                  comment: ref.teacherFeedback?.comment || 'Excellent explanation of destructive wave interference!',
                };

                return (
                  <div key={ref.id} className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-xl p-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-[#E8DFC9] pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{ref.studentName}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-sky-800 font-mono font-semibold">Level {ref.level}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 font-mono">{ref.circuitSummary}</span>
                      </div>
                      <span className="text-slate-500 font-mono text-[10px]">
                        {ref.shots} shots · {new Date(ref.timestamp).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          1. What did I do?
                        </span>
                        <p className="text-slate-800 mt-0.5 leading-relaxed">{ref.whatDidIDo}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          2. What happened?
                        </span>
                        <p className="text-slate-800 mt-0.5 leading-relaxed">{ref.whatHappened}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          3. Why? (Quantum Explanation)
                        </span>
                        <p className="text-sky-900 font-semibold mt-0.5 leading-relaxed">{ref.whyExplanation}</p>
                      </div>
                    </div>

                    {/* Teacher grading control box */}
                    <div className="pt-2 border-t border-[#E8DFC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-lg border">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-600 font-bold">Grade:</span>
                        <select
                          value={currentFeedback.grade}
                          onChange={(e) =>
                            setGradingFeedback((prev) => ({
                              ...prev,
                              [ref.id]: {
                                ...currentFeedback,
                                grade: e.target.value as any,
                              },
                            }))
                          }
                          className="bg-[#FAF8F5] border border-[#E8DFC9] rounded px-2 py-1 text-xs text-slate-800 font-semibold"
                        >
                          <option value="exemplary">Exemplary (Gold)</option>
                          <option value="proficient">Proficient (Green)</option>
                          <option value="needs_revision">Needs Revision (Amber)</option>
                        </select>
                      </div>

                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={currentFeedback.comment}
                          onChange={(e) =>
                            setGradingFeedback((prev) => ({
                              ...prev,
                              [ref.id]: {
                                ...currentFeedback,
                                comment: e.target.value,
                              },
                            }))
                          }
                          placeholder="Teacher feedback note to student..."
                          className="flex-1 bg-[#FAF8F5] border border-[#E8DFC9] rounded px-3 py-1 text-xs text-slate-800"
                        />
                        <button
                          onClick={() => handleGradeReflection(ref.studentId || '', ref.id)}
                          className="px-3 py-1 bg-sky-700 hover:bg-sky-800 text-white font-semibold rounded text-xs transition-colors cursor-pointer shrink-0"
                        >
                          Save Feedback
                        </button>
                      </div>

                      {gradingSuccessId === ref.id && (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Tab 3: Circuit Assignments */}
      {activeTab === 'assignments' && (
        <div className="bg-white border border-[#E8DEC8] rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Classroom Circuit Lab Assignments
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Assign specific quantum challenges for your class sections to build and solve.
              </p>
            </div>
            <button
              onClick={() => setShowNewAssignment(!showNewAssignment)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-700 hover:bg-sky-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Assignment</span>
            </button>
          </div>

          {/* New assignment modal/form */}
          {showNewAssignment && (
            <form onSubmit={handleCreateAssignment} className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-xl p-4 space-y-3 animate-fadeIn">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                New Quantum Lab Challenge
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Challenge Title</label>
                  <input
                    type="text"
                    required
                    value={asgTitle}
                    onChange={(e) => setAsgTitle(e.target.value)}
                    placeholder="e.g. Build an Equi-Phase Superposition"
                    className="w-full bg-white border border-[#E8DFC9] rounded-lg px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Target Section</label>
                  <select
                    value={asgSection}
                    onChange={(e) => setAsgSection(e.target.value)}
                    className="w-full bg-white border border-[#E8DFC9] rounded-lg px-3 py-1.5 text-xs text-slate-900 cursor-pointer"
                  >
                    <option value="Class 10-A">Class 10-A</option>
                    <option value="Class 10-B">Class 10-B</option>
                    <option value="All Sections">All Sections</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Mission Objective / Circuit Specification</label>
                <textarea
                  required
                  rows={2}
                  value={asgGoal}
                  onChange={(e) => setAsgGoal(e.target.value)}
                  placeholder="e.g. Start at |0⟩, use [H][Z][H] to synthesize state |1⟩ with 100% measurement probability."
                  className="w-full bg-white border border-[#E8DFC9] rounded-lg px-3 py-1.5 text-xs text-slate-900 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNewAssignment(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-sky-700 hover:bg-sky-800 text-white font-semibold text-xs rounded-lg cursor-pointer"
                >
                  Publish to Students
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {assignments.map((asg) => (
              <div key={asg.id} className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-xl p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">{asg.title}</h3>
                  <span className="font-mono text-sky-800 bg-sky-100 px-2 py-0.5 rounded text-[10px] font-bold">
                    {asg.assignedSection}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed font-sans">{asg.targetGoal}</p>
                <div className="pt-2 border-t border-[#E8DFC9] flex items-center justify-between text-slate-500 text-[11px]">
                  <span>Due: {asg.dueDate}</span>
                  <span>{asg.notes}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Faculty Doubt Desk */}
      {activeTab === 'doubts' && (
        <div className="bg-white border border-[#E8DEC8] rounded-xl p-5 shadow-sm space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Faculty Doubt Response Desk
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review unanswered student doubts and post verified teacher explanations.
            </p>
          </div>

          <div className="space-y-4">
            {doubts.map((d) => (
              <div key={d.id} className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{d.studentName}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-sky-800 font-mono font-semibold">Level {d.levelId}</span>
                  </div>
                  {d.isTeacherAnswered && (
                    <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">
                      Answered
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-slate-900">{d.title}</h3>
                <p className="text-slate-700 bg-white p-3 rounded-lg border border-[#E8DFC9]">{d.text}</p>

                {/* Teacher reply input */}
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="text"
                    value={teacherReplyTexts[d.id] || ''}
                    onChange={(e) => setTeacherReplyTexts((prev) => ({ ...prev, [d.id]: e.target.value }))}
                    placeholder="Write official teacher explanation..."
                    className="flex-1 bg-white border border-[#E8DFC9] rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                  <button
                    onClick={() => handleTeacherAnswerDoubt(d.id)}
                    className="px-3.5 py-1.5 bg-sky-700 hover:bg-sky-800 text-white font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    <span>Post Verified Answer</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Printable Certificate Generator */}
      {activeTab === 'certificates' && (
        <div className="bg-white border border-[#E8DEC8] rounded-xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Quantum Explorer Graduation Certificate
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Awarded to Class 10 students who demonstrated conceptual mastery of single-qubit superposition and wave interference.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-700">Select Student:</span>
            <select
              value={selectedCertStudent?.id || ''}
              onChange={(e) => {
                const s = roster.find((x) => x.id === e.target.value);
                setSelectedCertStudent(s || null);
              }}
              className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3 py-1.5 text-xs text-slate-800 cursor-pointer"
            >
              <option value="">-- Choose student from roster --</option>
              {roster.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.section}) - {s.explorerBadge ? 'Badge Earned' : 'In Progress'}
                </option>
              ))}
            </select>
          </div>

          {/* Certificate Preview Frame */}
          <div className="max-w-2xl mx-auto bg-gradient-to-br from-[#FFFDF9] to-[#F7F2E7] border-4 border-[#C8B898] rounded-2xl p-8 shadow-md text-center space-y-4 relative overflow-hidden">
            <div className="flex justify-center mb-2">
              <img
                src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
                alt="Q-Sandbox Logo"
                className="h-12 object-contain"
              />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-800">
                Official Pilot Certification
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">
                Certificate of Quantum Achievement
              </h3>
            </div>

            <p className="text-xs text-slate-600 italic">
              This credential is proud to verify that
            </p>

            <div className="py-2 border-b-2 border-sky-600/40 max-w-sm mx-auto">
              <span className="text-2xl font-bold font-serif text-slate-900">
                {selectedCertStudent ? selectedCertStudent.name : 'Aarav Sharma'}
              </span>
            </div>

            <p className="text-xs text-slate-700 max-w-md mx-auto leading-relaxed">
              has successfully completed the 1-Month Experiential Quantum Mechanics Laboratory Course, constructing single-qubit circuits and demonstrating wave interference cancellation.
            </p>

            <div className="pt-4 flex items-center justify-between text-xs text-slate-600 border-t border-[#E8DEC8] max-w-md mx-auto">
              <div className="text-left">
                <span className="font-bold text-slate-800 block">{teacher.name}</span>
                <span className="text-[10px] text-slate-500">{teacher.roleTitle}</span>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-sky-900 block">Q-SANDBOX PILOT</span>
                <span className="text-[10px] text-slate-500">{teacher.schoolName}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Central User Database & Google Sheets Sync */}
      {activeTab === 'database' && (
        <div className="bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-xs space-y-6 animate-fadeIn font-sans">
          {/* Header & Sync Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E8DEC8]">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Centralized Student Access Database</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-emerald-700">Master Roster</span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-stone-900">
                Google Sheets Integration & Access Logs
              </h2>
              <p className="text-xs text-stone-600 max-w-xl leading-relaxed">
                Every student or faculty entering their Gmail or signing in with Google is logged below and automatically queued for synchronization with the master administrative spreadsheet.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const res = syncDatabaseToAdminSheets();
                  setUserDb(getAdminUserDatabase());
                  setSyncStatusMsg(`Successfully synchronized ${res.rowsSynced} student records to the administrative master spreadsheet!`);
                  setTimeout(() => setSyncStatusMsg(null), 4000);
                }}
                className="flex items-center gap-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer shadow-2xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync to Google Sheets</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const csv = exportUserDatabaseCSV();
                  downloadCSV(csv, `q_sandbox_database_${ADMIN_TARGET_EMAIL}_${Date.now()}.csv`);
                }}
                className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 font-semibold text-xs rounded-lg transition-colors cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-stone-600" />
                <span>Download .CSV</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const csv = exportUserDatabaseCSV();
                  navigator.clipboard.writeText(csv);
                  setSyncStatusMsg('Copied spreadsheet data to clipboard! Paste directly into Google Sheets (Ctrl+V / Cmd+V).');
                  setTimeout(() => setSyncStatusMsg(null), 4000);
                }}
                className="flex items-center gap-1.5 px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                title="Copy for Google Sheets paste"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Data</span>
              </button>
            </div>
          </div>

          {/* Sync Success Banner */}
          {syncStatusMsg && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl p-3 text-xs flex items-center justify-between animate-fadeIn">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{syncStatusMsg}</span>
              </div>
              <button
                onClick={() => setSyncStatusMsg(null)}
                className="text-emerald-700 hover:text-emerald-900 text-xs font-bold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Notion-style properties & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-stone-500 font-medium">Filter Roster:</span>
              <input
                type="text"
                value={dbSearchQuery}
                onChange={(e) => setDbSearchQuery(e.target.value)}
                placeholder="Search by Gmail, name, section..."
                className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-emerald-600 w-64"
              />
            </div>

            <div className="flex items-center gap-3 text-stone-500 font-mono text-[11px]">
              <span>Roster: <strong className="text-stone-800">Cloud Master Sheet</strong></span>
              <span>·</span>
              <span>Total Entries: <strong className="text-stone-800">{userDb.length}</strong></span>
            </div>
          </div>

          {/* Notion-style Database Table */}
          <div className="border border-[#E8DEC8] rounded-xl overflow-hidden bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] border-b border-[#E8DFC9] text-stone-600 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-2.5 px-4">Student / User</th>
                    <th className="py-2.5 px-4">Gmail / Contact</th>
                    <th className="py-2.5 px-4">Class Section</th>
                    <th className="py-2.5 px-4">Verification</th>
                    <th className="py-2.5 px-4">Levels</th>
                    <th className="py-2.5 px-4">XP Score</th>
                    <th className="py-2.5 px-4">Sheets Target</th>
                    <th className="py-2.5 px-4">Last Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE1]">
                  {userDb
                    .filter((u) => {
                      if (!dbSearchQuery.trim()) return true;
                      const q = dbSearchQuery.toLowerCase();
                      return (
                        u.name.toLowerCase().includes(q) ||
                        u.emailOrPhone.toLowerCase().includes(q) ||
                        (u.schoolClass && u.schoolClass.toLowerCase().includes(q))
                      );
                    })
                    .map((user) => {
                      const isGoogle = user.loginMethod === 'google_sso';
                      const isPhone = user.loginMethod === 'phone_otp';

                      return (
                        <tr key={user.id} className="hover:bg-stone-50/70 transition-colors">
                          <td className="py-3 px-4 font-semibold text-stone-900">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center text-[10px] font-bold text-stone-700">
                                {user.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <span className="block leading-tight">{user.name}</span>
                                <span className="text-[10px] text-stone-400 capitalize">{user.role}</span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4 font-mono text-[11px] text-stone-700">
                            {user.emailOrPhone}
                          </td>

                          <td className="py-3 px-4 text-stone-600">
                            {user.schoolClass || 'Class 10-A'}
                          </td>

                          <td className="py-3 px-4">
                            {user.verified ? (
                              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-semibold">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>{isGoogle ? 'Google SSO' : 'OTP Verified'}</span>
                                {user.verificationCodeUsed && user.verificationCodeUsed !== 'GOOGLE_OAUTH_TOKEN_VERIFIED' && (
                                  <span className="font-mono text-emerald-900 font-bold">({user.verificationCodeUsed})</span>
                                )}
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-medium">
                                Pending Code
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4 font-mono text-stone-800">
                            Level {user.unlockedLevelsCount} / 8
                          </td>

                          <td className="py-3 px-4 font-mono font-bold text-amber-700">
                            {user.xpEarned} XP
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1 text-[11px] text-stone-600">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              <span className="font-mono text-[10px] truncate max-w-[140px]">{user.adminSheetsTarget}</span>
                            </div>
                          </td>

                          <td className="py-3 px-4 text-stone-400 text-[10px] font-mono whitespace-nowrap">
                            {new Date(user.lastActiveAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Educational Integration Note (Notion Callout Style) */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 text-xs text-stone-600 space-y-1">
            <span className="font-bold text-stone-900 block flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-stone-700" />
              <span>How Student Gmail Entries are Captured & Synced:</span>
            </span>
            <p className="text-[11px] leading-relaxed text-stone-500">
              When students login using their Gmail address or Google SSO, their email, time of entry, class section, and OTP verification code are automatically logged to this master table. Faculty can click &quot;Sync to Google Sheets&quot; or download the complete .CSV at any time to import directly into Google Drive or the school administrative master spreadsheet.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
