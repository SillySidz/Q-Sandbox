import React, { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Check,
  Compass,
  Edit3,
  Lightbulb,
  PenTool,
  Pin,
  Printer,
} from 'lucide-react';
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
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="space-y-4">
      {/* Control Strip & Level Note Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 border-y border-light-outline-variant dark:border-dark-outline-variant text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-mint flex items-center gap-1.5">
            <Edit3 className="w-3.5 h-3.5" />
            <span>Classroom Notebook</span>
          </span>
          <span className="text-light-outline dark:text-dark-outline">·</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Level {levelId} / 8
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onSelectLevel && (
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onSelectLevel(lvl)}
                  className={`w-7 h-7 rounded-full font-mono text-mono-sm font-semibold cursor-pointer transition-colors ${
                    levelId === lvl
                      ? 'bg-pastel-mint text-on-pastel'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky'
                  }`}
                  title={`Level ${lvl} Notes`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-pastel-sky text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer transition-colors"
            title="Print or Save Notebook as PDF"
          >
            <Printer className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Ruled Notebook Sheet */}
      <div className="relative bg-[#FFFDF9] dark:bg-dark-surface-container-lowest border border-[#E2D6C0] dark:border-dark-outline-variant rounded-xl overflow-hidden notebook-page-container">
        <div className="absolute left-2.5 top-0 bottom-0 flex flex-col justify-around py-8 pointer-events-none z-20">
          {[1, 2, 3, 4, 5, 6].map((hole) => (
            <div
              key={hole}
              className="w-3.5 h-3.5 rounded-full bg-[#EFE7D6] dark:bg-dark-surface border border-[#D4C7AE] dark:border-dark-outline"
            />
          ))}
        </div>

        <div className="notebook-ruled pl-11 pr-6 sm:pr-8 py-7 font-handwriting text-light-on-surface dark:text-dark-on-surface space-y-6">
          <div className="border-b-2 border-pastel-coral/50 dark:border-pastel-coral/35 pb-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-light-primary dark:text-pastel-sky font-bold text-xl sm:text-2xl">
                <BookOpen className="w-5 h-5 shrink-0" />
                <span>{notes.title}</span>
              </div>
              <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant text-sm mt-0.5">
                <span>{notes.subtitle}</span>
              </div>
            </div>

            <div className="text-right text-xs sm:text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant space-y-0.5">
              <div>
                <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Timeline:
                </span>{' '}
                <span className="underline decoration-light-outline">{notes.dateTag}</span>
              </div>
              <div>
                <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Student:
                </span>{' '}
                <span className="text-light-secondary dark:text-pastel-mint font-bold">
                  {profile?.nickname || 'B P K Siddharth'} ({profile?.schoolClass || 'Foundations'})
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono font-semibold flex items-center gap-1.5">
              <Pin className="w-3.5 h-3.5 text-light-tertiary dark:text-pastel-butter" />
              <span>Core Equation &amp; State Transformation</span>
            </div>
            <div className="bg-pastel-butter/25 dark:bg-pastel-butter/10 border-l-4 border-pastel-butter px-4 py-3 rounded-r-md font-mono text-xs sm:text-sm text-light-on-surface dark:text-pastel-butter space-y-1">
              <div className="font-bold text-sm sm:text-base">{notes.formulaBox.formula}</div>
              <div className="font-handwriting text-light-on-surface-variant dark:text-dark-on-surface-variant text-sm font-normal">
                {notes.formulaBox.explanation}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-7 space-y-3">
              <div className="text-xs uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono font-semibold flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-mint" />
                <span>Lecture Notes</span>
              </div>
              <ul className="space-y-2.5 text-base sm:text-lg leading-relaxed list-none pl-0">
                {notes.keyTakeaways.map((point: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-light-secondary dark:text-pastel-mint shrink-0 mt-1" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 bg-pastel-coral/15 dark:bg-pastel-coral/10 border-l-4 border-pastel-coral p-3 rounded-r-md space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-light-on-surface dark:text-pastel-coral">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-pastel-coral" />
                  <span>Trap to Avoid:</span>
                </div>
                <p className="text-sm font-handwriting text-light-on-surface dark:text-dark-on-surface leading-snug">
                  {notes.commonTrapAlert}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-[#E0D5BE] dark:border-dark-outline-variant rounded-xl p-4 text-center space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant border-b border-light-outline-variant dark:border-dark-outline-variant pb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
                    <span>Physics Sketch</span>
                  </span>
                  <span className="text-light-secondary dark:text-pastel-mint">Doodle #{levelId}</span>
                </div>

                <div className="py-2 flex items-center justify-center min-h-[160px]">
                  {notes.studentDoodleSketch === 'coin_vs_qubit' && (
                    <svg viewBox="0 0 200 130" className="w-full max-w-[220px] stroke-current fill-none stroke-[2]">
                      <ellipse cx="100" cy="65" rx="55" ry="24" strokeDasharray="4 3" className="stroke-pastel-sky" />
                      <ellipse cx="100" cy="65" rx="20" ry="50" strokeDasharray="3 3" className="stroke-pastel-lilac" />
                      <circle cx="100" cy="65" r="32" className="stroke-pastel-butter fill-pastel-butter/25" />
                      <text x="100" y="70" textAnchor="middle" className="font-sans font-bold text-xs fill-current stroke-none">
                        |0⟩ + |1⟩
                      </text>
                      <text x="100" y="122" textAnchor="middle" className="font-handwriting text-sm fill-current stroke-none opacity-80">
                        Spinning Coin = Qubit
                      </text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'hadamard_split' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-current fill-none stroke-[2]">
                      <text x="25" y="65" className="font-mono text-sm fill-current stroke-none">|0⟩</text>
                      <line x1="45" y1="60" x2="80" y2="60" className="stroke-pastel-sky stroke-[2]" />
                      <rect x="80" y="40" width="40" height="40" rx="6" className="fill-pastel-sky/40 stroke-pastel-sky" />
                      <text x="100" y="65" textAnchor="middle" className="font-sans font-bold text-sm fill-current stroke-none">H</text>
                      <line x1="120" y1="60" x2="155" y2="60" className="stroke-pastel-sky stroke-[2]" />
                      <text x="160" y="65" className="font-mono text-xs fill-current stroke-none">
                        (|0⟩+|1⟩)/√2
                      </text>
                      <text x="145" y="25" className="font-handwriting text-xs fill-current stroke-none opacity-80">
                        50% | 50% split
                      </text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'pauli_axes' && (
                    <svg viewBox="0 0 200 140" className="w-full max-w-[200px] stroke-current fill-none stroke-[2]">
                      <circle cx="100" cy="70" r="50" className="stroke-light-outline dark:stroke-dark-outline fill-pastel-sky/10" />
                      <line x1="100" y1="12" x2="100" y2="128" strokeDasharray="3 3" className="stroke-light-outline dark:stroke-dark-outline" />
                      <line x1="42" y1="70" x2="158" y2="70" strokeDasharray="3 3" className="stroke-light-outline dark:stroke-dark-outline" />
                      <line x1="100" y1="70" x2="135" y2="35" className="stroke-pastel-coral stroke-[3]" />
                      <circle cx="135" cy="35" r="4" className="fill-pastel-coral stroke-none" />
                      <text x="100" y="10" textAnchor="middle" className="font-mono text-xs font-bold fill-current stroke-none">|0⟩ (Z+)</text>
                      <text x="100" y="138" textAnchor="middle" className="font-mono text-xs font-bold fill-current stroke-none">|1⟩ (Z-)</text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'interference_waves' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-current fill-none stroke-[2]">
                      <path d="M 10 35 Q 35 10, 60 35 T 110 35" className="stroke-pastel-sky stroke-[2]" />
                      <text x="115" y="38" className="font-handwriting text-xs fill-current stroke-none">+1/2 wave</text>
                      <path d="M 10 75 Q 35 100, 60 75 T 110 75" className="stroke-pastel-coral stroke-[2]" />
                      <text x="115" y="78" className="font-handwriting text-xs fill-current stroke-none">-1/2 wave</text>
                      <line x1="10" y1="105" x2="110" y2="105" className="stroke-pastel-mint stroke-[3]" />
                      <text x="115" y="108" className="font-handwriting text-xs font-bold fill-current stroke-none">Net = 0</text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'coin_game' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-current fill-none stroke-[2]">
                      <text x="10" y="25" className="font-handwriting text-xs fill-current stroke-none">Qubit: H (Superposition)</text>
                      <path d="M 10 35 L 70 35" className="stroke-pastel-sky" />
                      <text x="10" y="65" className="font-handwriting text-xs fill-current stroke-none">Player: Flip / Pass</text>
                      <path d="M 70 75 L 140 75" strokeDasharray="3 3" className="stroke-pastel-butter" />
                      <text x="10" y="105" className="font-handwriting text-xs font-bold fill-current stroke-none">Qubit: H (100% Win)</text>
                      <path d="M 140 115 L 200 115" className="stroke-pastel-mint stroke-[3]" />
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'measurement_collapse' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-current fill-none stroke-[2]">
                      <line x1="30" y1="100" x2="190" y2="100" className="stroke-light-outline" />
                      <line x1="30" y1="100" x2="30" y2="20" className="stroke-light-outline" />
                      <rect x="60" y="45" width="35" height="55" className="fill-pastel-sky/60 stroke-pastel-sky" />
                      <text x="77" y="115" textAnchor="middle" className="font-mono text-xs fill-current stroke-none">|0⟩</text>
                      <text x="77" y="40" textAnchor="middle" className="font-mono text-[10px] fill-current stroke-none">50%</text>
                      <rect x="130" y="45" width="35" height="55" className="fill-pastel-lilac/60 stroke-pastel-lilac" />
                      <text x="147" y="115" textAnchor="middle" className="font-mono text-xs fill-current stroke-none">|1⟩</text>
                      <text x="147" y="40" textAnchor="middle" className="font-mono text-[10px] fill-current stroke-none">50%</text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'circuit_wire' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-current fill-none stroke-[2]">
                      <line x1="20" y1="60" x2="200" y2="60" className="stroke-light-outline" />
                      <rect x="40" y="42" width="28" height="36" rx="4" className="fill-pastel-sky/50 stroke-pastel-sky" />
                      <text x="54" y="65" textAnchor="middle" className="font-mono text-xs font-bold fill-current stroke-none">H</text>
                      <rect x="95" y="42" width="28" height="36" rx="4" className="fill-pastel-lilac/50 stroke-pastel-lilac" />
                      <text x="109" y="65" textAnchor="middle" className="font-mono text-xs font-bold fill-current stroke-none">Z</text>
                      <rect x="150" y="42" width="28" height="36" rx="4" className="fill-pastel-coral/50 stroke-pastel-coral" />
                      <text x="164" y="65" textAnchor="middle" className="font-mono text-xs font-bold fill-current stroke-none">X</text>
                      <text x="110" y="105" textAnchor="middle" className="font-handwriting text-xs fill-current stroke-none">Order matters</text>
                    </svg>
                  )}

                  {notes.studentDoodleSketch === 'capstone_mastery' && (
                    <svg viewBox="0 0 220 120" className="w-full max-w-[240px] stroke-current fill-none stroke-[2]">
                      <circle cx="110" cy="55" r="35" className="fill-pastel-butter/40 stroke-pastel-butter stroke-[3]" />
                      <polygon points="110,32 116,48 133,48 119,58 124,74 110,64 96,74 101,58 87,48 104,48" className="fill-pastel-butter stroke-none" />
                    </svg>
                  )}
                </div>

                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-handwriting italic">
                  &quot;Scientific Notebook Diagram #{levelId}&quot;
                </p>
              </div>

              <div className="bg-pastel-butter/30 dark:bg-pastel-butter/10 border border-pastel-butter/60 rounded-lg p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-light-on-surface dark:text-pastel-butter mb-1">
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Faculty Tip</span>
                </div>
                <p className="text-sm font-handwriting text-light-on-surface dark:text-dark-on-surface leading-snug">
                  &quot;{notes.teacherMarginTip}&quot;
                </p>
              </div>
            </div>
          </div>

          {/* Personal Scratchpad */}
          <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
                <span>Your Personal Study Note</span>
              </span>
              <div className="flex items-center gap-2">
                {saveSuccess && (
                  <span className="text-light-secondary dark:text-pastel-mint font-mono text-xs flex items-center gap-1 font-bold">
                    <Check className="w-3 h-3" /> Saved
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setIsEditingNote(!isEditingNote)}
                  className="text-xs font-label text-light-primary dark:text-pastel-mint hover:underline cursor-pointer"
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
                  placeholder="Jot down what clicked for you in this lesson..."
                  className="w-full h-24 p-3 bg-light-surface-container-lowest dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-lg font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-pastel-mint resize-y"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveMarginalia}
                    className="px-4 py-1.5 rounded-full bg-pastel-mint text-on-pastel font-label text-label-md cursor-pointer"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setIsEditingNote(true)}
                className="bg-light-surface-container-low/50 dark:bg-dark-surface/60 hover:bg-light-surface-container-low dark:hover:bg-dark-surface border border-dashed border-light-outline-variant dark:border-dark-outline-variant p-3 rounded-lg cursor-pointer transition-colors"
              >
                {savedNotes ? (
                  <p className="font-handwriting text-base">&quot;{savedNotes}&quot;</p>
                ) : (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant italic">
                    Click here to write your personal note or question for this lesson...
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
