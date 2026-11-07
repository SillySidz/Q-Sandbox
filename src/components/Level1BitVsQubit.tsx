import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, HelpCircle, RotateCw, Sparkles, XCircle } from 'lucide-react';
import { LEVEL_1_CHECK_QUESTIONS } from '../lib/quizData';
import { StudentProfile } from '../types/quantum';
import { unlockLevel, addXP } from '../lib/storage';

interface Level1Props {
  profile: StudentProfile;
  onUpdateProfile: (p: StudentProfile) => void;
  onNextLevel: () => void;
}

export const Level1BitVsQubit: React.FC<Level1Props> = ({
  profile,
  onUpdateProfile,
  onNextLevel,
}) => {
  // Visual sandbox state
  const [bitState, setBitState] = useState<0 | 1>(0);
  const [qubitSpinning, setQubitSpinning] = useState(true);
  const [qubitCollapsedState, setQubitCollapsedState] = useState<0 | 1 | null>(null);

  // Check state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checkSubmitted, setCheckSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const isLevel2Unlocked = profile.unlockedLevels.includes(2);

  const handleMeasureQubit = () => {
    setQubitSpinning(false);
    // 50% collapse
    const collapsed = Math.random() < 0.5 ? 0 : 1;
    setQubitCollapsedState(collapsed);
  };

  const handleResetQubit = () => {
    setQubitSpinning(true);
    setQubitCollapsedState(null);
  };

  const handleSelectAnswer = (qId: string, optIndex: number) => {
    if (checkSubmitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const handleSubmitCheck = () => {
    let correctCount = 0;
    LEVEL_1_CHECK_QUESTIONS.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        correctCount++;
      }
    });

    setScore(correctCount);
    setCheckSubmitted(true);

    if (correctCount >= 2) {
      let updated = unlockLevel(profile, 2);
      if (!isLevel2Unlocked) {
        updated = addXP(updated, 50);
      }
      onUpdateProfile(updated);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Editorial Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <span>Level 1 of 4</span>
          <span aria-hidden="true">·</span>
          <span>Concept: Classical vs Quantum Information</span>
          <span aria-hidden="true">·</span>
          <span>~60 Seconds</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
          Classical Bit vs. Quantum Qubit
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Before building quantum circuits, understand the fundamental shift: normal computers use switches that are strictly 0 or 1. Quantum computers use qubits that can exist in a superposition of both until observed.
        </p>
      </div>

      {/* Visual Side-by-Side Comparison Stage */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Classical Bit Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-200">
                1. The Classical Bit (Normal PC)
              </h2>
              <span className="text-xs text-slate-500 font-mono">0 OR 1 ONLY</span>
            </div>

            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Think of a standard wall switch or a coin sitting flat on a wooden desk. It is either showing Heads (1) or Tails (0). Never both at the same instant.
            </p>

            {/* Interactive Switch Stage */}
            <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-6 flex flex-col items-center justify-center min-h-[170px]">
              <div className="text-4xl font-mono font-extrabold text-cyan-400 mb-2">
                {bitState}
              </div>
              <div className="text-xs text-slate-400 mb-4">
                State: <span className="text-white font-medium">{bitState === 0 ? 'OFF (0)' : 'ON (1)'}</span>
              </div>
              <button
                onClick={() => setBitState((prev) => (prev === 0 ? 1 : 0))}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer"
              >
                Toggle Switch ({bitState === 0 ? 'Turn to 1' : 'Turn to 0'})
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-500">
            Deterministic: If it is 0, measuring it will always give 0 with 100% certainty.
          </div>
        </div>

        {/* Quantum Qubit Box */}
        <div className="bg-slate-900 border border-cyan-900/40 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-cyan-300">
                2. The Quantum Bit (Qubit)
              </h2>
              <span className="text-xs text-cyan-400 font-mono">SUPERPOSITION</span>
            </div>

            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Think of a coin rapidly spinning on a table. While it spins, is it Heads or Tails? It is in a continuous mix of both—a <strong>superposition</strong>! When you slap your hand down (measure), it snaps to 0 or 1.
            </p>

            {/* Interactive Qubit Stage */}
            <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-6 flex flex-col items-center justify-center min-h-[170px]">
              {qubitSpinning ? (
                <div className="flex flex-col items-center">
                  <div className="relative w-14 h-14 mb-2 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-2 border-cyan-400/40 border-t-cyan-400 animate-spin" />
                    <span className="text-xs font-mono font-bold text-cyan-300">|0⟩ + |1⟩</span>
                  </div>
                  <div className="text-xs text-cyan-300 mb-3 font-medium">
                    In Superposition (50% |0⟩ / 50% |1⟩)
                  </div>
                  <button
                    onClick={handleMeasureQubit}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer"
                  >
                    Slap Hand Down (Measure)
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="text-4xl font-mono font-extrabold text-amber-400 mb-2">
                    |{qubitCollapsedState}⟩
                  </div>
                  <div className="text-xs text-slate-300 mb-3">
                    Wave function collapsed to <span className="font-bold text-white">|{qubitCollapsedState}⟩</span>!
                  </div>
                  <button
                    onClick={handleResetQubit}
                    className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Spin Again (Reset Superposition)</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-cyan-400/80">
            Probabilistic: Measurement forces the qubit to make a definitive choice.
          </div>
        </div>
      </div>

      {/* 3-Question Check (Pass condition: 2 of 3 correct unlocks Level 2) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">
              60-Second Checkpoint
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Pass this quick 3-question check (score 2/3 or higher) to unlock Level 2: The Superposition Experiment.
            </p>
          </div>
          {checkSubmitted && (
            <div className="text-right">
              <span className={`text-sm font-bold ${score >= 2 ? 'text-emerald-400' : 'text-amber-400'}`}>
                Score: {score}/3 {score >= 2 ? '— Passed!' : '— Try again'}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-5">
          {LEVEL_1_CHECK_QUESTIONS.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;

            return (
              <div key={q.id} className="border-t border-slate-800/80 pt-4">
                <p className="text-xs font-semibold text-slate-200 mb-2">
                  {idx + 1}. {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {q.options.map((option, optIdx) => {
                    const isThisChosen = chosen === optIdx;
                    let style = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700';

                    if (checkSubmitted) {
                      if (optIdx === q.correctIndex) {
                        style = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 font-medium';
                      } else if (isThisChosen) {
                        style = 'bg-rose-950/60 border-rose-500 text-rose-200';
                      } else {
                        style = 'bg-slate-950/50 border-slate-850 text-slate-500 opacity-60';
                      }
                    } else if (isThisChosen) {
                      style = 'bg-cyan-950 border-cyan-500 text-cyan-200 font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={checkSubmitted}
                        onClick={() => handleSelectAnswer(q.id, optIdx)}
                        className={`text-left text-xs p-3 rounded-lg border transition-all cursor-pointer ${style}`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {checkSubmitted && (
                  <div className="mt-2 text-xs flex items-center gap-1.5 text-slate-400">
                    {isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    )}
                    <span>{q.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action button */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            {Object.keys(answers).length < 3 && !checkSubmitted && (
              <span>Answer all 3 questions to evaluate</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {checkSubmitted && score < 2 && (
              <button
                onClick={() => {
                  setCheckSubmitted(false);
                  setAnswers({});
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer"
              >
                Retry Questions
              </button>
            )}

            {!checkSubmitted ? (
              <button
                disabled={Object.keys(answers).length < 3}
                onClick={handleSubmitCheck}
                className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer"
              >
                Check My Answers
              </button>
            ) : score >= 2 ? (
              <button
                onClick={onNextLevel}
                className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer"
              >
                <span>Proceed to Level 2: Superposition</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
