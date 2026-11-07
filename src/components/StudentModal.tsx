import React, { useState } from 'react';
import { Sparkles, User, X } from 'lucide-react';
import { StudentProfile } from '../types/quantum';
import { saveProfile } from '../lib/storage';

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  onUpdateProfile: (updated: StudentProfile) => void;
}

export const StudentModal: React.FC<StudentModalProps> = ({
  isOpen,
  onClose,
  profile,
  onUpdateProfile,
}) => {
  const [nickname, setNickname] = useState(profile.nickname || 'Quantum Explorer');

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: StudentProfile = {
      ...profile,
      nickname: nickname.trim() || 'Quantum Explorer',
      schoolClass: 'Class 10',
    };
    saveProfile(updated);
    onUpdateProfile(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-xl relative text-slate-900">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-8 h-8 rounded-lg bg-sky-100 border border-sky-300 flex items-center justify-center text-sky-800">
            <User className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">Device Workstation Profile</h2>
        </div>
        <p className="text-xs text-slate-500 mb-5 leading-relaxed">
          Your quantum lab simulations, reflections, and earned XP are saved directly to this device's environment and isolated from other devices. Customize your name below:
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Your Name or Nickname
            </label>
            <input
              type="text"
              required
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Aarav, Maya, Priya"
              className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              Total XP: <span className="font-mono text-amber-700 font-bold">{profile.xp}</span>
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-sky-700 hover:bg-sky-800 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer shadow-2xs"
            >
              Save to Device
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
