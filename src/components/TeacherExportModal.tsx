import React from 'react';
import { Download, FileSpreadsheet, RefreshCw, X, Award, CheckCircle2 } from 'lucide-react';
import { StudentProfile } from '../types/quantum';
import { createDefaultProfile, downloadCSV, exportPilotCSV, saveProfile } from '../lib/storage';

interface TeacherExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  onResetStudent: (reset: StudentProfile) => void;
}

export const TeacherExportModal: React.FC<TeacherExportModalProps> = ({
  isOpen,
  onClose,
  profile,
  onResetStudent,
}) => {
  if (!isOpen) return null;

  const handleDownload = () => {
    const csv = exportPilotCSV(profile);
    const filename = `q_sandbox_pilot_${profile.nickname || 'student'}_${profile.schoolClass.replace(/\s+/g, '_')}.csv`;
    downloadCSV(filename, csv);
  };

  const handleReset = () => {
    if (confirm('Start a fresh student session? This clears local storage on this computer for the next student.')) {
      const fresh = createDefaultProfile();
      saveProfile(fresh);
      onResetStudent(fresh);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-2xl bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-xl relative text-slate-900 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-sky-100 border border-sky-300 flex items-center justify-center text-sky-800">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Pilot Research & Classroom Data Export
          </h2>
        </div>
        <p className="text-xs text-slate-500 mb-5 leading-relaxed">
          For the pilot teacher / researcher: view this workstation&apos;s experiment records, pre/post test score delta, and student reflections, or download as CSV for classroom analysis.
        </p>

        {/* Workstation summary */}
        <div className="bg-[#FAF8F5] rounded-xl border border-[#E8DFC9] p-4 space-y-3 mb-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[10px]">STUDENT</span>
              <span className="text-slate-900 font-bold">{profile.nickname || 'Anonymous'}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">CLASS</span>
              <span className="text-sky-800 font-bold">{profile.schoolClass}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">TOTAL XP</span>
              <span className="text-amber-700 font-bold tabular-nums">{profile.xp} XP</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">EXPLORER BADGE</span>
              <span className={profile.hasExplorerBadge ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                {profile.hasExplorerBadge ? 'Awarded' : 'In Progress'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E8DFC9] text-xs">
            <div>
              <span className="text-slate-500 text-[11px] block">Pre-Quiz Score:</span>
              <span className="font-mono font-bold text-slate-800">
                {profile.preQuizResult ? `${profile.preQuizResult.score}/8` : 'Pending'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-[11px] block">Post-Quiz Score:</span>
              <span className="font-mono font-bold text-sky-800">
                {profile.postQuizResult ? `${profile.postQuizResult.score}/8` : 'Pending'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-[11px] block">Learning Gain:</span>
              <span className="font-mono font-bold text-emerald-700">
                {profile.preQuizResult && profile.postQuizResult
                  ? `+${profile.postQuizResult.score - profile.preQuizResult.score} pts (${Math.round(
                      ((profile.postQuizResult.score - profile.preQuizResult.score) / 8) * 100
                    )}%)`
                  : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Student Reflections Log */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Student Written Reflections ({profile.reflections?.length || 0})
            </h3>
            <span className="text-[11px] text-slate-500 font-mono">Stored locally</span>
          </div>

          {!profile.reflections || profile.reflections.length === 0 ? (
            <div className="text-xs text-slate-500 italic p-3 bg-[#FAF8F5] rounded border border-slate-200">
              No reflections submitted yet. Reflections will appear here as the student completes lab experiments.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {(profile.reflections || []).map((r, i) => (
                <div key={r.id || i} className="bg-[#FAF8F5] p-3 rounded-lg border border-[#E8DFC9] text-xs space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
                    <span className="text-sky-800 font-bold">Level {r.level} · {r.circuitSummary}</span>
                    <span>{r.shots} shots</span>
                  </div>
                  <p className="text-slate-800"><span className="text-slate-500">What:</span> {r.whatDidIDo}</p>
                  <p className="text-slate-800"><span className="text-slate-500">Happened:</span> {r.whatHappened}</p>
                  <p className="text-sky-900"><span className="text-slate-500">Why:</span> {r.whyExplanation}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#F0E8DC]">
          <button
            onClick={handleReset}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg border border-rose-200 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset for Next Student</span>
          </button>

          <div className="w-full sm:w-auto flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-2 px-5 py-2 bg-sky-700 hover:bg-sky-800 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Pilot CSV</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
