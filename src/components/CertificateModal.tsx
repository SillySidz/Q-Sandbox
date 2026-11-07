import React from 'react';
import { Award, CheckCircle, Download, Printer, ShieldCheck, Sparkles, X } from 'lucide-react';
import { StudentProfile } from '../types/quantum';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  profile,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const certificateDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF8F5] border border-[#E8DEC8] rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Control Bar */}
        <div className="p-4 bg-white border-b border-[#E8DFC9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-600" />
            <span className="font-bold text-slate-800 text-sm">
              Official Q-Sandbox Explorer Certificate
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-800 hover:bg-sky-900 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Printable Canvas */}
        <div className="p-6 overflow-y-auto flex items-center justify-center bg-slate-100/70">
          <div className="bg-white border-8 border-double border-[#C9B996] rounded-xl p-8 max-w-xl w-full shadow-md text-center space-y-4 relative overflow-hidden">
            {/* Subtle background crest / watermark */}
            <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
              <img
                src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
                alt=""
                className="w-96"
              />
            </div>

            {/* Certificate Header */}
            <div className="space-y-1">
              <img
                src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
                alt="Q-Sandbox"
                className="h-10 mx-auto object-contain"
              />
              <span className="text-[11px] font-mono tracking-widest text-sky-900 uppercase font-bold block pt-2">
                ACADEMIC PILOT CREDENTIAL
              </span>
              <h1 className="text-2xl font-serif font-bold text-slate-900 tracking-tight">
                Certificate of Quantum Achievement
              </h1>
            </div>

            <p className="text-xs text-slate-500 italic">
              This certifies that
            </p>

            {/* Recipient Name */}
            <div className="py-1 border-b-2 border-slate-300 max-w-md mx-auto">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-sky-950">
                {profile.nickname || 'Class 10 Student'}
              </span>
            </div>

            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              of <strong className="text-slate-900">{profile.schoolClass || 'Class 10-A'}</strong> has successfully demonstrated competency in single-qubit mechanics, statevector superposition, Pauli gates, and quantum wave interference in the Q-Sandbox laboratory.
            </p>

            {/* Stats row */}
            <div className="flex items-center justify-center gap-6 py-2 text-xs border-y border-[#EDE3CF] bg-[#FDFBF7] rounded-lg">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Earned Score</span>
                <span className="font-bold text-sky-800 font-mono">{profile.xp} XP</span>
              </div>
              <div className="h-6 w-px bg-slate-300" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Curriculum Level</span>
                <span className="font-bold text-emerald-800">
                  {profile.completedLevels?.length || 0} / 8 Completed
                </span>
              </div>
              <div className="h-6 w-px bg-slate-300" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Date Issued</span>
                <span className="font-bold text-slate-700">{certificateDate}</span>
              </div>
            </div>

            {/* Signatures */}
            <div className="pt-4 grid grid-cols-2 gap-8 text-xs">
              <div className="border-t border-slate-400 pt-1.5">
                <span className="font-serif italic text-base text-slate-800 block">Dr. Aris Thorne</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Lead Quantum Educator</span>
              </div>
              <div className="border-t border-slate-400 pt-1.5">
                <span className="font-serif italic text-base text-slate-800 block">Ms. Sunita Rao</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Physics Faculty Advisor</span>
              </div>
            </div>

            {/* Credential ID */}
            <div className="text-[10px] font-mono text-slate-400 pt-1">
              Credential ID: QSANDBOX-2026-X10-{profile.id?.slice(0, 8) || 'VERIFIED'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
