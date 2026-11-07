import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, HelpCircle, Star, Sparkles, TrendingUp, XCircle } from 'lucide-react';
import { CONFIDENCE_SURVEY_QUESTIONS, PRE_POST_QUIZ_QUESTIONS } from '../lib/quizData';
import { StudentProfile } from '../types/quantum';
import { saveProfile } from '../lib/storage';

interface QuizViewProps {
  phase: 'pre' | 'post';
  profile: StudentProfile;
  onUpdateProfile: (p: StudentProfile) => void;
  onStartLevel1: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  phase,
  profile,
  onUpdateProfile,
  onStartLevel1,
}) => {
  const existingResult = phase === 'pre' ? profile.preQuizResult : profile.postQuizResult;

  const [answers, setAnswers] = useState<Record<string, number>>(existingResult?.answers || {});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(!!existingResult);
  const [currentScore, setCurrentScore] = useState<number>(existingResult?.score || 0);

  // Post quiz confidence survey ratings (1-5)
  const [qubitConfidence, setQubitConfidence] = useState<number>(profile.confidenceSurvey?.qubitConfidence || 4);
  const [superpositionConfidence, setSuperpositionConfidence] = useState<number>(profile.confidenceSurvey?.superpositionConfidence || 4);
  const [shotsConfidence, setShotsConfidence] = useState<number>(profile.confidenceSurvey?.shotsConfidence || 4);

  const handleSelect = (qId: string, optIdx: number) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmit = () => {
    let score = 0;
    PRE_POST_QUIZ_QUESTIONS.forEach((q) => {
      if (answers[q.id] === q.correctIndex) score++;
    });

    setCurrentScore(score);
    setIsSubmitted(true);

    const updatedProfile = { ...profile };

    if (phase === 'pre') {
      updatedProfile.preQuizResult = {
        score,
        total: PRE_POST_QUIZ_QUESTIONS.length,
        answers,
        timestamp: Date.now(),
      };
    } else {
      updatedProfile.postQuizResult = {
        score,
        total: PRE_POST_QUIZ_QUESTIONS.length,
        answers,
        timestamp: Date.now(),
      };
      updatedProfile.confidenceSurvey = {
        qubitConfidence,
        superpositionConfidence,
        shotsConfidence,
        timestamp: Date.now(),
      };
    }

    saveProfile(updatedProfile);
    onUpdateProfile(updatedProfile);
  };

  const handleRetake = () => {
    setIsSubmitted(false);
  };

  // Concept breakdown statistics
  const conceptGroups = ['bit', 'qubit', 'superposition', 'gate order', 'measurement'] as const;

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <span>{phase === 'pre' ? 'Step 1: Baseline Assessment' : 'Step 6: Pilot Conclusion'}</span>
          <span aria-hidden="true">·</span>
          <span>8 Standard Quantum Concept Questions</span>
          <span aria-hidden="true">·</span>
          <span>Class 10 Pilot Study</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
          {phase === 'pre' ? 'Pre-Pilot Assessment' : 'Post-Pilot Quiz & Learning Survey'}
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
          {phase === 'pre'
            ? 'Answer these 8 questions to measure what you already know before starting Level 1. Do not worry if you are guessing—that is the point of a pre-test!'
            : 'Take the same 8 questions now that you have completed the experiments, plus a 3-question confidence reflection.'}
        </p>
      </div>

      {/* Pre vs Post Comparison Banner if Post-Quiz and both taken */}
      {isSubmitted && phase === 'post' && profile.preQuizResult && (
        <div className="bg-slate-900 border border-cyan-800/80 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              <h2 className="text-base font-bold text-white">
                Pilot Learning Gain Analysis
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Student: {profile.nickname || 'Class 10'} · {profile.schoolClass}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">Pre-Quiz Baseline</span>
              <span className="text-2xl font-mono font-bold text-slate-300">
                {profile.preQuizResult.score} / {profile.preQuizResult.total}
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                {Math.round((profile.preQuizResult.score / profile.preQuizResult.total) * 100)}%
              </span>
            </div>

            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <span className="text-xs text-cyan-400 block mb-1">Post-Quiz Result</span>
              <span className="text-2xl font-mono font-bold text-cyan-300">
                {currentScore} / {PRE_POST_QUIZ_QUESTIONS.length}
              </span>
              <span className="text-[11px] text-cyan-500 block mt-0.5">
                {Math.round((currentScore / PRE_POST_QUIZ_QUESTIONS.length) * 100)}%
              </span>
            </div>

            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <span className="text-xs text-emerald-400 block mb-1">Measured Knowledge Gain</span>
              <span className="text-2xl font-mono font-bold text-emerald-400">
                +{currentScore - profile.preQuizResult.score} pts
              </span>
              <span className="text-[11px] text-emerald-500 block mt-0.5">
                {currentScore >= profile.preQuizResult.score ? 'Positive Learning Outcome' : 'Review needed'}
              </span>
            </div>
          </div>

          {/* Concept mastery breakdown */}
          <div className="pt-2 border-t border-slate-800/80">
            <span className="text-xs font-semibold text-slate-300 block mb-2">
              Concept Breakdown (Class 10 Learning Map):
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              {conceptGroups.map((concept) => {
                const questionsForConcept = PRE_POST_QUIZ_QUESTIONS.filter((q) => q.concept === concept);
                const correctCount = questionsForConcept.filter((q) => answers[q.id] === q.correctIndex).length;
                return (
                  <div key={concept} className="bg-slate-950 p-2.5 rounded border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block capitalize font-mono">
                      {concept}
                    </span>
                    <span className="text-sm font-mono font-bold text-white">
                      {correctCount} / {questionsForConcept.length}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Part 1: 8 Concept Questions */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">
            Questions (1 to 8)
          </h2>
          {isSubmitted && (
            <span className="text-xs font-mono font-bold text-cyan-400">
              Total Score: {currentScore} / {PRE_POST_QUIZ_QUESTIONS.length}
            </span>
          )}
        </div>

        <div className="space-y-6">
          {PRE_POST_QUIZ_QUESTIONS.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;

            return (
              <div key={q.id} className="border-t border-slate-800/80 pt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-200">
                    Question {idx + 1}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">
                    Concept: {q.concept}
                  </span>
                </div>

                <p className="text-xs font-medium text-slate-300 mb-3 leading-relaxed">
                  {q.question}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt: string, optIdx: number) => {
                    const isChosen = chosen === optIdx;
                    let style = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700';

                    if (isSubmitted) {
                      if (optIdx === q.correctIndex) {
                        style = 'bg-emerald-950/70 border-emerald-500 text-emerald-200 font-medium';
                      } else if (isChosen) {
                        style = 'bg-rose-950/70 border-rose-500 text-rose-200';
                      } else {
                        style = 'bg-slate-950/50 border-slate-850 text-slate-500 opacity-60';
                      }
                    } else if (isChosen) {
                      style = 'bg-cyan-950 border-cyan-500 text-cyan-200 font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={isSubmitted}
                        onClick={() => handleSelect(q.id, optIdx)}
                        className={`w-full text-left text-xs p-3 rounded-lg border transition-all cursor-pointer ${style}`}
                      >
                        <span className="font-mono text-slate-400 mr-2">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div className="mt-2.5 text-xs flex items-start gap-1.5 text-slate-400 bg-slate-950/80 p-2.5 rounded border border-slate-800/80">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-semibold text-slate-300 block mb-0.5">
                        {isCorrect ? 'Correct!' : 'Explanation:'}
                      </span>
                      <span>{q.explanation}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Part 2: Confidence Survey (Rendered during Post-Quiz) */}
      {phase === 'post' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                3-Question Student Confidence Survey
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Rate how confident you feel now compared to before the session (1 = Not yet, 5 = Extremely confident).
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500">Pilot Metric</span>
          </div>

          <div className="space-y-4">
            {/* Q1: Qubit explanation */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
              <span className="text-xs font-medium text-slate-200 block">
                1. I can explain what a qubit is to a friend.
              </span>
              <div className="flex items-center gap-3">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setQubitConfidence(val)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-mono cursor-pointer transition-colors ${
                      qubitConfidence === val
                        ? 'bg-cyan-600 border-cyan-400 text-white font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${qubitConfidence >= val ? 'fill-current' : ''}`} />
                    <span>{val}</span>
                  </button>
                ))}
                <span className="text-[11px] text-slate-500 ml-2">
                  {qubitConfidence <= 2 ? 'Developing' : qubitConfidence === 3 ? 'Moderate' : 'High Confidence'}
                </span>
              </div>
            </div>

            {/* Q2: Superposition explanation */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
              <span className="text-xs font-medium text-slate-200 block">
                2. I can explain what superposition means in my own words.
              </span>
              <div className="flex items-center gap-3">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setSuperpositionConfidence(val)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-mono cursor-pointer transition-colors ${
                      superpositionConfidence === val
                        ? 'bg-cyan-600 border-cyan-400 text-white font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${superpositionConfidence >= val ? 'fill-current' : ''}`} />
                    <span>{val}</span>
                  </button>
                ))}
                <span className="text-[11px] text-slate-500 ml-2">
                  {superpositionConfidence <= 2 ? 'Still fuzzy' : superpositionConfidence === 3 ? 'Clear' : 'Crystal clear'}
                </span>
              </div>
            </div>

            {/* Q3: Shots / Repeat-Run explanation */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
              <span className="text-xs font-medium text-slate-200 block">
                3. I understand why running more shots (10 vs 1,000) reveals the true probability.
              </span>
              <div className="flex items-center gap-3">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setShotsConfidence(val)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-mono cursor-pointer transition-colors ${
                      shotsConfidence === val
                        ? 'bg-cyan-600 border-cyan-400 text-white font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${shotsConfidence >= val ? 'fill-current' : ''}`} />
                    <span>{val}</span>
                  </button>
                ))}
                <span className="text-[11px] text-slate-500 ml-2">
                  {shotsConfidence <= 2 ? 'Developing' : 'Understood Law of Large Numbers'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submission Actions */}
      <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
        <span className="text-xs text-slate-400">
          {!isSubmitted && `${Object.keys(answers).length}/8 questions answered`}
        </span>

        <div className="flex items-center gap-3">
          {isSubmitted && (
            <button
              onClick={handleRetake}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 rounded-lg cursor-pointer"
            >
              Change Answers
            </button>
          )}

          {!isSubmitted ? (
            <button
              disabled={Object.keys(answers).length < 8}
              onClick={handleSubmit}
              className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer"
            >
              Submit {phase === 'pre' ? 'Pre-Quiz' : 'Post-Quiz & Survey'}
            </button>
          ) : phase === 'pre' ? (
            <button
              onClick={onStartLevel1}
              className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer"
            >
              <span>Begin Level 1: Bit vs Qubit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
