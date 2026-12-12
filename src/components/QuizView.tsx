import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Star, TrendingUp, XCircle } from 'lucide-react';
import { PRE_POST_QUIZ_QUESTIONS } from '../lib/quizData';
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

  const conceptGroups = ['bit', 'qubit', 'superposition', 'gate order', 'measurement'] as const;

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 font-mono text-mono-sm text-light-secondary dark:text-pastel-sky">
          <span>{phase === 'pre' ? 'Step 1: Baseline Assessment' : 'Step 6: Conclusion'}</span>
          <span aria-hidden="true">·</span>
          <span>8 Standard Quantum Concept Questions</span>
        </div>
        <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          {phase === 'pre' ? 'Pre-Pilot Assessment' : 'Post-Pilot Quiz & Learning Survey'}
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-3xl">
          {phase === 'pre'
            ? 'Answer these 8 questions to measure what you already know before starting Level 1.'
            : 'Take the same 8 questions now that you have completed the experiments, plus a 3-question confidence reflection.'}
        </p>
      </div>

      {isSubmitted && phase === 'post' && profile.preQuizResult && (
        <div className="border-y border-light-outline-variant dark:border-dark-outline-variant py-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-light-secondary dark:text-pastel-mint" />
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Learning Gain Analysis
              </h3>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Student: {profile.nickname || 'B P K Siddharth'} · {profile.schoolClass}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant dark:divide-dark-outline-variant">
            <div className="py-3 md:pr-5">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                Pre-Quiz Baseline
              </span>
              <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {profile.preQuizResult.score} / {profile.preQuizResult.total}
              </span>
            </div>

            <div className="py-3 md:px-5">
              <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky block">
                Post-Quiz Result
              </span>
              <span className="font-headline text-headline-md text-light-on-surface dark:text-pastel-sky tabular-nums">
                {currentScore} / {PRE_POST_QUIZ_QUESTIONS.length}
              </span>
            </div>

            <div className="py-3 md:pl-5">
              <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint block">
                Measured Gain
              </span>
              <span className="font-headline text-headline-md text-light-primary dark:text-pastel-mint tabular-nums">
                +{currentScore - profile.preQuizResult.score} pts
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block mb-2">
              Concept Breakdown
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              {conceptGroups.map((concept) => {
                const questionsForConcept = PRE_POST_QUIZ_QUESTIONS.filter((q) => q.concept === concept);
                const correctCount = questionsForConcept.filter((q) => answers[q.id] === q.correctIndex).length;
                return (
                  <div
                    key={concept}
                    className="p-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                      {concept}
                    </span>
                    <span className="font-mono text-mono-md font-bold text-light-on-surface dark:text-dark-on-surface">
                      {correctCount} / {questionsForConcept.length}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Questions (1 to 8)
          </h3>
          {isSubmitted && (
            <span className="font-mono text-mono-sm font-bold text-light-secondary dark:text-pastel-mint">
              Score: {currentScore} / {PRE_POST_QUIZ_QUESTIONS.length}
            </span>
          )}
        </div>

        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
          {PRE_POST_QUIZ_QUESTIONS.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;

            return (
              <div key={q.id} className="py-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Question {idx + 1}
                  </span>
                  <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky font-semibold uppercase tracking-wider">
                    {q.concept}
                  </span>
                </div>

                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {q.question}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt: string, optIdx: number) => {
                    const isChosen = chosen === optIdx;
                    let style =
                      'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-mint';

                    if (isSubmitted) {
                      if (optIdx === q.correctIndex) {
                        style = 'bg-pastel-mint border-pastel-mint text-on-pastel font-label';
                      } else if (isChosen) {
                        style = 'bg-pastel-coral border-pastel-coral text-on-pastel';
                      } else {
                        style = 'opacity-50 border-light-outline-variant dark:border-dark-outline-variant';
                      }
                    } else if (isChosen) {
                      style = 'bg-pastel-sky border-pastel-sky text-on-pastel font-label';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => handleSelect(q.id, optIdx)}
                        className={`w-full text-left px-4 py-2.5 rounded-md border text-body-md transition-colors cursor-pointer ${style}`}
                      >
                        <span className="font-mono text-mono-sm mr-2 opacity-75">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div className="mt-2 text-body-sm flex items-start gap-2 border-l-2 border-pastel-mint pl-3 py-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-light-secondary dark:text-pastel-mint shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 dark:text-pastel-coral shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-semibold text-light-on-surface dark:text-dark-on-surface block">
                        {isCorrect ? 'Correct' : 'Explanation'}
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

      {phase === 'post' && (
        <div className="border-b border-light-outline-variant dark:border-dark-outline-variant pb-6 space-y-4">
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Confidence Reflection
          </h3>

          {[
            { label: '1. I can explain what a qubit is to a friend.', val: qubitConfidence, setVal: setQubitConfidence },
            { label: '2. I can explain what superposition means in my own words.', val: superpositionConfidence, setVal: setSuperpositionConfidence },
            { label: '3. I understand why running more shots reveals true probability.', val: shotsConfidence, setVal: setShotsConfidence },
          ].map((item) => (
            <div key={item.label} className="space-y-2">
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface block">
                {item.label}
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((v) => (
                  <button
                    key={v}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => item.setVal(v)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border font-mono text-mono-sm cursor-pointer transition-colors ${
                      item.val === v
                        ? 'bg-pastel-butter border-pastel-butter text-on-pastel font-bold'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${item.val >= v ? 'fill-current' : ''}`} />
                    <span>{v}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {!isSubmitted && `${Object.keys(answers).length}/8 questions answered`}
        </span>

        <div className="flex items-center gap-3">
          {isSubmitted && (
            <button
              type="button"
              onClick={handleRetake}
              className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              Change Answers
            </button>
          )}

          {!isSubmitted ? (
            <button
              type="button"
              disabled={Object.keys(answers).length < 8}
              onClick={handleSubmit}
              className="px-5 py-2 rounded-lg bg-pastel-mint text-on-pastel disabled:opacity-40 disabled:cursor-not-allowed font-label text-label-md cursor-pointer"
            >
              Submit {phase === 'pre' ? 'Pre-Quiz' : 'Post-Quiz & Survey'}
            </button>
          ) : phase === 'pre' ? (
            <button
              type="button"
              onClick={onStartLevel1}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md cursor-pointer"
            >
              <span>Begin Level 1</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
