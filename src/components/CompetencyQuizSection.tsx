import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronRight, HelpCircle, Lightbulb, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { COMPETENCY_QUESTIONS } from '../lib/competencyQuizData';
import { StudentProfile } from '../types/quantum';
import { addXP } from '../lib/storage';

interface CompetencyQuizSectionProps {
  profile: StudentProfile;
  onUpdateProfile: (p: StudentProfile) => void;
  defaultLevelId?: number;
}

export const CompetencyQuizSection: React.FC<CompetencyQuizSectionProps> = ({
  profile,
  onUpdateProfile,
  defaultLevelId = 1,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<number>(defaultLevelId);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<string, boolean>>({});

  const filteredQuestions = COMPETENCY_QUESTIONS.filter(
    (q) => selectedLevel === 0 || q.levelId === selectedLevel
  );

  const handleSelectOption = (qId: string, optIdx: number) => {
    if (submittedQuestions[qId]) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmitQuestion = (qId: string) => {
    const q = COMPETENCY_QUESTIONS.find((item) => item.id === qId);
    if (!q) return;

    setSubmittedQuestions((prev) => ({ ...prev, [qId]: true }));

    // If correct, award XP
    if (answers[qId] === q.correctIndex) {
      const updated = addXP(profile, 25);
      onUpdateProfile(updated);
    }
  };

  const handleRetryQuestion = (qId: string) => {
    setSubmittedQuestions((prev) => ({ ...prev, [qId]: false }));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 mb-1">
          <span>High-Retention Assessment</span>
          <span aria-hidden="true">·</span>
          <span>Deep Diagnostic Explanations</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
          Competency & Diagnostic Quizzes
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
          Scenario-based challenges designed to test deep conceptual understanding. If you choose an incorrect answer, a comprehensive diagnostic explanation details exactly why that option fails and why the correct principle holds.
        </p>
      </div>

      {/* Level Filter Tabs (Functional segmented buttons) */}
      <div className="flex items-center gap-1.5 p-1 bg-[#F5EFE6] border border-[#E8DFC9] rounded-xl overflow-x-auto">
        <button
          onClick={() => setSelectedLevel(0)}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            selectedLevel === 0 ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Levels
        </button>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((lvl) => (
          <button
            key={lvl}
            onClick={() => setSelectedLevel(lvl)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              selectedLevel === lvl ? 'bg-white text-sky-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Level {lvl}
          </button>
        ))}
      </div>

      {/* Question Cards */}
      <div className="space-y-6">
        {filteredQuestions.map((q, idx) => {
          const isSubmitted = submittedQuestions[q.id];
          const chosenOpt = answers[q.id];
          const isCorrect = chosenOpt === q.correctIndex;

          return (
            <div
              key={q.id}
              className="bg-white border border-[#E8DEC8] rounded-xl p-6 shadow-sm space-y-4 relative"
            >
              {/* Question metadata */}
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sky-900">
                    Challenge {idx + 1}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600 font-mono">Level {q.levelId}</span>
                  <span className="text-slate-400">·</span>
                  <span className="capitalize text-slate-500 font-mono">Concept: {q.conceptTag}</span>
                </div>
                {isSubmitted && (
                  <span className={`font-bold flex items-center gap-1 ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    <span>{isCorrect ? 'Correct (+25 XP)' : 'Incorrect — Review Diagnostic'}</span>
                  </span>
                )}
              </div>

              {/* Real-world Scenario */}
              <div className="bg-[#FAF8F5] border border-[#E8DFC9] p-3.5 rounded-lg text-xs text-slate-700 leading-relaxed font-sans">
                <strong className="text-slate-900 block mb-1">Scenario:</strong>
                {q.scenario}
              </div>

              {/* The Question */}
              <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                {q.question}
              </p>

              {/* Radio options */}
              <div className="space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const isThisChosen = chosenOpt === optIdx;
                  let borderStyle = 'border-slate-200 hover:border-slate-300 bg-white';

                  if (isSubmitted) {
                    if (optIdx === q.correctIndex) {
                      borderStyle = 'border-emerald-500 bg-emerald-50/70 text-emerald-950 font-medium';
                    } else if (isThisChosen) {
                      borderStyle = 'border-rose-400 bg-rose-50/70 text-rose-950';
                    } else {
                      borderStyle = 'border-slate-200 bg-slate-50 opacity-60 text-slate-500';
                    }
                  } else if (isThisChosen) {
                    borderStyle = 'border-sky-500 bg-sky-50/60 text-sky-950 font-medium ring-1 ring-sky-300';
                  }

                  return (
                    <button
                      key={optIdx}
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`w-full text-left p-3.5 rounded-lg border text-xs transition-all cursor-pointer flex items-start gap-3 ${borderStyle}`}
                    >
                      <span className="font-mono font-bold text-slate-500 shrink-0 mt-0.5">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Diagnostic Explanation if submitted */}
              {isSubmitted && (
                <div className="mt-4 pt-4 border-t border-[#F0E8DC] space-y-3">
                  {!isCorrect && chosenOpt !== undefined && (
                    <div className="bg-rose-50 border border-rose-200 rounded-lg p-3.5 text-xs text-rose-950 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-rose-800">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>Why Option {String.fromCharCode(65 + chosenOpt)} is Incorrect:</span>
                      </div>
                      <p className="pl-5 leading-relaxed">
                        {q.whyWrongExplanations[chosenOpt]}
                      </p>
                    </div>
                  )}

                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3.5 text-xs text-emerald-950 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Why Option {String.fromCharCode(65 + q.correctIndex)} is Correct:</span>
                    </div>
                    <p className="pl-5 leading-relaxed">
                      {q.whyRightExplanation}
                    </p>
                  </div>

                  <div className="bg-[#F0F6FC] border border-[#CDE1F5] rounded-lg p-3 text-xs text-slate-800 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-sky-900 block mb-0.5">Key Retention Principle:</strong>
                      <span>{q.keyTakeaway}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="pt-2 flex items-center justify-between">
                <div className="text-xs text-slate-400">
                  {!isSubmitted && chosenOpt === undefined && <span>Select an option to evaluate</span>}
                </div>

                <div className="flex items-center gap-2">
                  {isSubmitted && !isCorrect && (
                    <button
                      onClick={() => handleRetryQuestion(q.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Try Question Again</span>
                    </button>
                  )}

                  {!isSubmitted && (
                    <button
                      disabled={chosenOpt === undefined}
                      onClick={() => handleSubmitQuestion(q.id)}
                      className="px-4 py-2 bg-sky-700 hover:bg-sky-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      Check Answer & View Rationale
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
