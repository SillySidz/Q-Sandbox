import React, { useState } from 'react';
import { AlertTriangle, Bookmark, BookOpen, Check, Compass, Download, Edit3, Lightbulb, PenTool, Pin, Printer, Sparkles, User } from 'lucide-react';
import { HandwrittenNoteData, StudentProfile } from '../types/quantum';
import { VIDEO_EXPLAINERS } from '../lib/courseCurriculum';

interface HandwrittenNotesViewProps {
  levelId: number;
  profile?: StudentProfile;
  onUpdatePersonalNotes?: (levelId: number, noteText: string) => void;
  onSelectLevel?: (levelId: number) => void;
}

export const HandwrittenNotesView: React.FC<HandwrittenNotesViewProps> = ({
  levelId,
  profile,
  onUpdatePersonalNotes,
  onSelectLevel,
}) => {
  const levelData = VIDEO_EXPLAINERS[levelId] || VIDEO_EXPLAINERS[1];
  const notes: HandwrittenNoteData = levelData.handwrittenNote;

  const [savedNotes, setSavedNotes] = useState<string>(() => {
    return profile?.personalNotebookNotes?.[levelId] || '';
  });
  const [isEditingNote, setIsEditingNote] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const handleSaveMarginalia = () => {
    if (onUpdatePersonalNotes) {
      onUpdatePersonalNotes(levelId, savedNotes);
    }
    setSaveSuccess(true);
    setIsEditingNote(false);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Control Strip & Note Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F5EFE6] dark:bg-[#0B1826] border border-[#E4DAC5] dark:border-[#233D54] p-3 rounded-xl text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-800 dark:text-[#EBF5F7] uppercase tracking-wide flex items-center gap-1.5 font-mono text-[11px]">
            <Edit3 className="w-3.5 h-3.5 text-sky-800 dark:text-[#7FD1D8]" />
            Classroom Notebook Generator
          </span>
          <span className="text-slate-400 dark:text-[#5F849C]">·</span>
          <span className="text-slate-600 dark:text-[#9CC3D5]">Level {levelId} / 8</span>
        </div>

        <div className="flex items-center gap-2">
          {onSelectLevel && (
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => onSelectLevel(lvl)}
                  className={`w-6 h-6 rounded text-xs font-semibold cursor-pointer transition-colors ${
                    levelId === lvl
                      ? 'bg-sky-800 dark:bg-[#2F6F95] text-white shadow-2xs font-bold'
                      : 'bg-white dark:bg-[#13283B] text-slate-700 dark:text-[#9CC3D5] border border-[#E0D4BE] dark:border-[#233D54] hover:bg-slate-100 dark:hover:bg-[#193A52]'
                  }`}
                  title={`Level ${lvl} Notes`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center gap-1 px-3 py-1.5 bg-white dark:bg-[#13283B] border border-[#D5C8AF] dark:border-[#233D54] hover:border-slate-400 dark:hover:border-[#7FD1D8] rounded-lg text-slate-700 dark:text-[#EBF5F7] font-semibold cursor-pointer transition-colors shadow-2xs"
            title="Print or Save Notebook as PDF"
          >
            <Printer className="w-3.5 h-3.5 text-sky-800 dark:text-[#7FD1D8]" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Realistic Ruled Notebook Paper Page */}
      <div className="relative bg-[#FFFDF9] dark:bg-[#0D1E2E] border border-[#E2D6C0] dark:border-[#233D54] rounded-2xl shadow-md overflow-hidden notebook-page-container">
        {/* Notebook Spiral / Ring Binder Holes on the far left */}
        <div className="absolute left-2 top-0 bottom-0 flex flex-col justify-around py-8 pointer-events-none z-20">
          {[1, 2, 3, 4, 5, 6].map((hole) => (
            <div
              key={hole}
              className="w-4 h-4 rounded-full bg-[#E5DBC7] dark:bg-[#08131E] border border-[#C7BBA4] dark:border-[#2A4964] shadow-inner"
            />
          ))}
        </div>

        {/* Notebook Content Body (Ruled Paper) */}
        <div className="notebook-ruled pl-12 pr-6 sm:pr-10 py-8 font-handwriting text-slate-800 dark:text-[#EBF5F7] space-y-6">
          {/* Header Row: Subject, Date, Student Name */}
          <div className="border-b-2 border-red-300 dark:border-rose-400/35 pb-3 flex flex-wrap items-end justify-between gap-4 text-base sm:text-lg">
            <div>
              <div className="flex items-center gap-2 text-sky-900 dark:text-[#EBF5F7] font-bold text-xl sm:text-2xl">
                <BookOpen className="w-5 h-5 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
                <span>{notes.title}</span>
              </div>
              <div className="text-slate-600 dark:text-[#9CC3D5] text-sm mt-0.5">
                <span>{notes.subtitle}</span>
              </div>
            </div>

            <div className="text-right text-xs sm:text-sm text-slate-600 dark:text-[#9CC3D5] font-handwriting space-y-0.5">
              <div>
                <span className="font-semibold text-slate-700 dark:text-[#EBF5F7]">Timeline:</span>{' '}
                <span className="underline decoration-slate-400 dark:decoration-[#5F849C]">{notes.dateTag}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-700 dark:text-[#EBF5F7]">Student:</span>{' '}
                <span className="text-sky-900 dark:text-[#7FD1D8] font-bold">
                  {profile?.nickname || 'Class 10 Explorer'} ({profile?.schoolClass || 'Section 10-A'})
                </span>
              </div>
            </div>
          </div>

          {/* Key Formulas Section with Marker Highlight Aesthetic */}
          <div className="space-y-2">
            <div className="text-sm uppercase tracking-wider text-slate-500 dark:text-[#9CC3D5] font-sans font-bold flex items-center gap-1.5">
              <Pin className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
              <span>Core Equation &amp; State Transformation</span>
            </div>
            <div className="bg-amber-100/70 dark:bg-[#2F2614]/80 border-l-4 border-amber-400 dark:border-[#DFBF84] px-4 py-3 rounded-r-md shadow-2xs font-mono text-xs sm:text-sm text-slate-900 dark:text-[#FFE7A8] font-bold space-y-1">
              <div className="text-sky-950 dark:text-[#FFE7A8] font-bold text-sm sm:text-base">
                {notes.formulaBox.formula}
              </div>
              <div className="font-handwriting text-slate-700 dark:text-[#F4E3B2] text-sm font-normal">
                {notes.formulaBox.explanation}
              </div>
            </div>
          </div>

          {/* Notebook Grid: Handwritten Doodles & Key Concept Points */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Left 7 Columns: Core Lecture Bullet Points */}
            <div className="md:col-span-7 space-y-3">
              <div className="text-sm uppercase tracking-wider text-slate-500 dark:text-[#9CC3D5] font-sans font-bold flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span>Teacher Blackboard Notes</span>
              </div>
              <ul className="space-y-2.5 text-base sm:text-lg leading-relaxed list-none pl-0">
                {notes.keyTakeaways.map((point: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0 mt-1" />
                    <span className="text-slate-800 dark:text-[#EBF5F7]">{point}</span>
                  </li>
                ))}
              </ul>

              {/* Common Trap Alert in Notebook */}
              <div className="mt-4 bg-[#FBF1F1] dark:bg-[#3A171C]/65 border-l-4 border-rose-400 dark:border-[#F26D78] p-3 rounded-r-lg space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-sans font-bold text-rose-800 dark:text-[#FFBCC2]">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-[#F26D78]" />
                  <span>Student Trap to Avoid in Exams:</span>
                </div>
                <p className="text-sm font-handwriting text-rose-950 dark:text-[#FFD7DB] leading-snug">
                  {notes.commonTrapAlert}
                </p>
              </div>
            </div>

            {/* Right 5 Columns: Authentic Vector Scientific Doodle */}
            <div className="md:col-span-5 space-y-4">
              <div className="bg-white/90 dark:bg-[#13283B] border border-[#E0D5BE] dark:border-[#233D54] rounded-xl p-4 shadow-sm text-center space-y-2">
                <div className="flex items-center justify-between text-[11px] font-sans font-bold text-slate-500 dark:text-[#9CC3D5] border-b border-[#F0E6D2] dark:border-[#233D54] pb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                    <span>Physics Lab Sketch</span>
                  </span>
                  <span className="text-sky-700 dark:text-[#7FD1D8] font-mono">Doodle #{levelId}</span>
                </div>

                {/* SVG Visual Scientific Sketch */}
                <div className="py-2 flex items-center justify-center min-h-[160px]">
                  {notes.studentDoodleSketch === 'coin_vs_qubit' && (
                    <svg viewBox="0 0 200 130" className="w-full max-w-[220px] stroke-slate-800 dark:stroke-[#9CC3D5] fill-none stroke-[2] stroke-linecap-round stroke-linejoin-round">
                      <ellipse cx="100" cy="65" rx="55" ry="24" strokeDasharray="4 3" className="stroke-sky-600 dark:stroke-[#7FD1D8]" />
                      <ellipse cx="100" cy="65" rx="20" ry="50" strokeDasharray="3 3" className="stroke-indigo-500 dark:stroke-[#A892FF]" />
                      <circle cx="100" cy="65" r="32" className="stroke-amber-600 dark:stroke-[#DFBF84] fill-amber-100/40 dark:fill-[#3B3018]/60" />
                      <text x="100" y="70" textAnchor="middle" className="font-sans font-bold text-xs fill-slate-800 dark:fill-[#FFE7A8] stroke-none">
                        |0⟩ + |1⟩
                      </text>
                      <path d="M 50 40 Q 75 15 110 25" className="stroke-sky-700 dark:stroke-[#7FD1D8]" />
                      <path d="M 150 90 Q 125 115 90 105" className="stroke-sky-700 dark:stroke-[#7FD1D8]" />
                      <text x="100" y="125" textAnchor="middle" className="font-handwriting text-sm fill-slate-600 dark:fill-[#9CC3D5] stroke-none">
                        Spinning Coin = Qubit
                      </text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'hadamard_split' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-slate-800 dark:stroke-[#9CC3D5] fill-none stroke-[2]">
                      <text x="25" y="65" className="font-mono text-sm fill-slate-900 dark:fill-[#EBF5F7] stroke-none">|0⟩</text>
                      <line x1="45" y1="60" x2="80" y2="60" className="stroke-sky-700 dark:stroke-[#7FD1D8] stroke-[2]" />
                      <rect x="80" y="40" width="40" height="40" rx="4" className="fill-sky-100 dark:fill-[#193A52] stroke-sky-800 dark:stroke-[#7FD1D8]" />
                      <text x="100" y="65" textAnchor="middle" className="font-sans font-bold text-sm fill-sky-900 dark:fill-[#EBF5F7] stroke-none">H</text>
                      <line x1="120" y1="60" x2="155" y2="60" className="stroke-sky-700 dark:stroke-[#7FD1D8] stroke-[2]" />
                      <text x="160" y="65" className="font-mono text-xs fill-slate-900 dark:fill-[#EBF5F7] stroke-none">
                        (|0⟩+|1⟩)/√2
                      </text>
                      <text x="145" y="25" className="font-handwriting text-xs fill-amber-800 dark:fill-[#FFE7A8] stroke-none">50% | 50% split</text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'pauli_axes' && (
                    <svg viewBox="0 0 200 140" className="w-full max-w-[200px] stroke-slate-800 dark:stroke-[#9CC3D5] fill-none stroke-[2]">
                      <circle cx="100" cy="70" r="50" className="stroke-slate-700 dark:stroke-[#5F849C] fill-slate-50/50 dark:fill-[#0F2030]/60" />
                      <line x1="100" y1="12" x2="100" y2="128" className="stroke-slate-400 dark:stroke-[#457B9D] stroke-dasharray-2" />
                      <line x1="42" y1="70" x2="158" y2="70" className="stroke-slate-400 dark:stroke-[#457B9D] stroke-dasharray-2" />
                      <line x1="100" y1="70" x2="135" y2="35" className="stroke-rose-600 dark:stroke-[#F26D78] stroke-[3]" />
                      <circle cx="135" cy="35" r="4" className="fill-rose-600 dark:fill-[#F26D78] stroke-none" />
                      <text x="100" y="10" textAnchor="middle" className="font-mono text-xs font-bold fill-slate-900 dark:fill-[#EBF5F7] stroke-none">|0⟩ (Z+)</text>
                      <text x="100" y="138" textAnchor="middle" className="font-mono text-xs font-bold fill-slate-900 dark:fill-[#EBF5F7] stroke-none">|1⟩ (Z-)</text>
                      <text x="145" y="40" className="font-handwriting text-xs fill-rose-700 dark:fill-[#FFBCC2] stroke-none">Phase Axis</text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'interference_waves' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-slate-800 dark:stroke-[#9CC3D5] fill-none stroke-[2]">
                      <path d="M 10 35 Q 35 10, 60 35 T 110 35" className="stroke-sky-600 dark:stroke-[#7FD1D8] stroke-[2]" />
                      <text x="115" y="38" className="font-handwriting text-xs fill-sky-800 dark:fill-[#7FD1D8] stroke-none">+1/2 wave</text>
                      <path d="M 10 75 Q 35 100, 60 75 T 110 75" className="stroke-rose-600 dark:stroke-[#F26D78] stroke-[2]" />
                      <text x="115" y="78" className="font-handwriting text-xs fill-rose-800 dark:fill-[#FFBCC2] stroke-none">-1/2 wave</text>
                      <line x1="10" y1="105" x2="110" y2="105" className="stroke-emerald-600 dark:stroke-emerald-400 stroke-[3]" />
                      <text x="115" y="108" className="font-handwriting text-xs font-bold fill-emerald-800 dark:fill-emerald-300 stroke-none">Net Amplitude = 0</text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'coin_game' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-slate-800 dark:stroke-[#9CC3D5] fill-none stroke-[2]">
                      <text x="10" y="25" className="font-handwriting text-xs fill-slate-700 dark:fill-[#EBF5F7] stroke-none">Qubit: H (Superposition)</text>
                      <path d="M 10 35 L 70 35" className="stroke-sky-700 dark:stroke-[#7FD1D8]" />
                      <text x="10" y="65" className="font-handwriting text-xs fill-slate-700 dark:fill-[#9CC3D5] stroke-none">Player: Flip / Pass</text>
                      <path d="M 70 75 L 140 75" className="stroke-amber-600 dark:stroke-[#DFBF84] stroke-dasharray-2" />
                      <text x="10" y="105" className="font-handwriting text-xs fill-emerald-700 dark:fill-emerald-300 font-bold stroke-none">Qubit: H (100% Win)</text>
                      <path d="M 140 115 L 200 115" className="stroke-emerald-600 dark:stroke-emerald-400 stroke-[3]" />
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'measurement_collapse' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-slate-800 dark:stroke-[#9CC3D5] fill-none stroke-[2]">
                      <line x1="30" y1="100" x2="190" y2="100" className="stroke-slate-500 dark:stroke-[#5F849C]" />
                      <line x1="30" y1="100" x2="30" y2="20" className="stroke-slate-500 dark:stroke-[#5F849C]" />
                      <rect x="60" y="45" width="35" height="55" className="fill-sky-400 dark:fill-[#457B9D] stroke-sky-700 dark:stroke-[#7FD1D8]" />
                      <text x="77" y="115" textAnchor="middle" className="font-mono text-xs fill-slate-800 dark:fill-[#EBF5F7] stroke-none">|0⟩</text>
                      <text x="77" y="40" textAnchor="middle" className="font-mono text-[10px] fill-sky-900 dark:fill-[#7FD1D8] stroke-none">50%</text>
                      <rect x="130" y="45" width="35" height="55" className="fill-indigo-400 dark:fill-[#6B5CA5] stroke-indigo-700 dark:stroke-[#C4B5FD]" />
                      <text x="147" y="115" textAnchor="middle" className="font-mono text-xs fill-slate-800 dark:fill-[#EBF5F7] stroke-none">|1⟩</text>
                      <text x="147" y="40" textAnchor="middle" className="font-mono text-[10px] fill-indigo-900 dark:fill-[#C4B5FD] stroke-none">50%</text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'circuit_wire' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-slate-800 dark:stroke-[#9CC3D5] fill-none stroke-[2]">
                      <line x1="20" y1="60" x2="200" y2="60" className="stroke-slate-600 dark:stroke-[#5F849C] stroke-[2]" />
                      <rect x="40" y="42" width="28" height="36" rx="4" className="fill-sky-100 dark:fill-[#193A52] stroke-sky-700 dark:stroke-[#7FD1D8]" />
                      <text x="54" y="65" textAnchor="middle" className="font-mono text-xs font-bold fill-sky-900 dark:fill-[#EBF5F7] stroke-none">H</text>
                      <rect x="95" y="42" width="28" height="36" rx="4" className="fill-purple-100 dark:fill-[#2A2344] stroke-purple-700 dark:stroke-[#C4B5FD]" />
                      <text x="109" y="65" textAnchor="middle" className="font-mono text-xs font-bold fill-purple-900 dark:fill-[#E9DDFF] stroke-none">Z</text>
                      <rect x="150" y="42" width="28" height="36" rx="4" className="fill-rose-100 dark:fill-[#3A171C] stroke-rose-700 dark:stroke-[#F26D78]" />
                      <text x="164" y="65" textAnchor="middle" className="font-mono text-xs font-bold fill-rose-900 dark:fill-[#FFBCC2] stroke-none">X</text>
                      <text x="110" y="105" textAnchor="middle" className="font-handwriting text-xs fill-slate-600 dark:fill-[#9CC3D5] stroke-none">Order matters! (Non-commutative)</text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'capstone_mastery' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-slate-800 dark:stroke-[#9CC3D5] fill-none stroke-[2]">
                      <circle cx="110" cy="55" r="35" className="fill-amber-100 dark:fill-[#3B3018] stroke-amber-600 dark:stroke-[#DFBF84] stroke-[3]" />
                      <circle cx="110" cy="55" r="28" strokeDasharray="3 3" className="stroke-amber-800 dark:stroke-[#FFE7A8]" />
                      <polygon points="110,32 116,48 133,48 119,58 124,74 110,64 96,74 101,58 87,48 104,48" className="fill-amber-400 dark:fill-[#FFE7A8] stroke-none" />
                      <path d="M 98 85 L 92 115 L 105 105 L 118 115 L 112 85" className="fill-sky-800 dark:fill-[#2F6F95] stroke-sky-900 dark:stroke-[#7FD1D8]" />
                      <text x="110" y="112" textAnchor="middle" className="font-handwriting text-xs font-bold fill-white stroke-none">Certified</text>
                    </svg>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-[#9CC3D5] font-handwriting italic">
                  &quot;Scientific Notebook Diagram #{levelId}&quot;
                </p>
              </div>

              {/* Sticky Note: Teacher Margin Tip */}
              <div className="bg-[#FFF8C5] dark:bg-[#2E2614] border border-[#ECD979] dark:border-[#DFBF84]/60 rounded-lg p-3.5 shadow-sm transform -rotate-1 relative">
                <div className="flex items-center gap-1.5 text-xs font-sans font-bold text-amber-900 dark:text-[#FFE7A8] mb-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-700 dark:text-[#DFBF84]" />
                  <span>Teacher Tip (Faculty Advisory)</span>
                </div>
                <p className="text-sm font-handwriting text-amber-950 dark:text-[#F4E3B2] leading-snug">
                  &quot;{notes.teacherMarginTip}&quot;
                </p>
              </div>
            </div>
          </div>

          {/* Student's Personal Margin Note Taking / Binder Area */}
          <div className="pt-4 border-t-2 border-red-300 dark:border-rose-400/35 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans font-bold uppercase tracking-wider text-slate-600 dark:text-[#9CC3D5] flex items-center gap-1">
                <Bookmark className="w-3.5 h-3.5 text-sky-800 dark:text-[#7FD1D8]" />
                <span>My Lab Marginalia &amp; Doubts</span>
              </span>
              <div className="flex items-center gap-2">
                {saveSuccess && (
                  <span className="text-emerald-700 dark:text-emerald-300 font-sans text-xs flex items-center gap-1 font-bold">
                    <Check className="w-3 h-3" /> Saved to Binder!
                  </span>
                )}
                <button
                  onClick={() => setIsEditingNote(!isEditingNote)}
                  className="text-xs font-sans text-sky-800 dark:text-[#7FD1D8] hover:text-sky-950 dark:hover:text-[#EBF5F7] font-semibold cursor-pointer underline"
                >
                  {isEditingNote ? 'Cancel' : 'Edit My Notes'}
                </button>
              </div>
            </div>

            {isEditingNote ? (
              <div className="space-y-2">
                <textarea
                  value={savedNotes}
                  onChange={(e) => setSavedNotes(e.target.value)}
                  placeholder="Write your personal observations here in your student binder (e.g. 'I noticed that running 1000 shots is way closer to 50% than 10 shots')..."
                  className="w-full h-24 p-3 bg-white/95 dark:bg-[#13283B] border border-[#DCD0B7] dark:border-[#233D54] rounded-lg font-handwriting text-base text-slate-800 dark:text-[#EBF5F7] focus:outline-none focus:ring-2 focus:ring-sky-500 dark:focus:ring-[#7FD1D8] shadow-inner resize-y"
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleSaveMarginalia}
                    className="px-4 py-1.5 bg-sky-800 dark:bg-[#2F6F95] hover:bg-sky-900 dark:hover:bg-[#3B82AC] text-white font-sans text-xs font-bold rounded-lg cursor-pointer transition-colors"
                  >
                    Save to My Binder
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setIsEditingNote(true)}
                className="bg-white/60 dark:bg-[#13283B]/70 hover:bg-white dark:hover:bg-[#13283B] border border-dashed border-[#DFD5BE] dark:border-[#2A4964] p-3 rounded-lg cursor-pointer transition-colors"
              >
                {savedNotes ? (
                  <p className="font-handwriting text-base text-slate-800 dark:text-[#EBF5F7]">
                    &quot;{savedNotes}&quot;
                  </p>
                ) : (
                  <p className="font-handwriting text-sm text-slate-400 dark:text-[#6D93AB] italic">
                    Click here to write your personal handwritten marginalia, insights, or questions for this lecture...
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
