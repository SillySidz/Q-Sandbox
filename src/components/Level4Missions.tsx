import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, Award, CheckCircle2, ChevronRight, HelpCircle, Play, Sparkles, XCircle } from 'lucide-react';
import { LEVEL_4_CHALLENGE_QUESTIONS } from '../lib/quizData';
import { GateType, StudentProfile } from '../types/quantum';
import { addXP, saveProfile } from '../lib/storage';
import { runSimulation } from '../lib/quantum';

interface Level4Props {
  profile: StudentProfile;
  onUpdateProfile: (p: StudentProfile) => void;
  onGoToPostQuiz: () => void;
}

export const Level4Missions: React.FC<Level4Props> = ({
  profile,
  onUpdateProfile,
  onGoToPostQuiz,
}) => {
  // 5 Challenge questions state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Circuit Task state: "Build a circuit that passes through an H gate, but finishes at 100% |0⟩ with zero randomness!"
  const [taskCircuit, setTaskCircuit] = useState<GateType[]>([]);
  const [taskTested, setTaskTested] = useState<boolean>(false);
  const [taskSuccess, setTaskSuccess] = useState<boolean>(false);

  const hasBadge = profile.hasExplorerBadge;

  const handleSelectAnswer = (qId: string, optIndex: number) => {
    if (submittedQuiz) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const handleSubmitQuestions = () => {
    let score = 0;
    LEVEL_4_CHALLENGE_QUESTIONS.forEach((q) => {
      if (answers[q.id] === q.correctIndex) score++;
    });
    setQuizScore(score);
    setSubmittedQuiz(true);
    checkFullCompletion(score, taskSuccess);
  };

  const handleTestCircuitTask = () => {
    // Check if circuit has H and finishes with 100% |0>
    const sim = runSimulation(taskCircuit, 100);
    const hasH = taskCircuit.includes('H');
    const isHundredPercentZero = sim.theoreticalProb0 === 1;

    const success = hasH && isHundredPercentZero;
    setTaskTested(true);
    setTaskSuccess(success);

    checkFullCompletion(submittedQuiz ? quizScore : 0, success);
  };

  const checkFullCompletion = (qScore: number, cSuccess: boolean) => {
    if (qScore >= 4 && cSuccess && !profile.hasExplorerBadge) {
      // Award badge & 100 XP!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      const updated = {
        ...profile,
        hasExplorerBadge: true,
        xp: profile.xp + 100,
      };
      saveProfile(updated);
      onUpdateProfile(updated);
    }
  };

  const handleAddGateToTask = (gate: GateType) => {
    if (taskCircuit.length >= 4) return;
    setTaskCircuit([...taskCircuit, gate]);
    setTaskTested(false);
  };

  const handleClearTaskCircuit = () => {
    setTaskCircuit([]);
    setTaskTested(false);
    setTaskSuccess(false);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Editorial Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <span>Level 4 of 4</span>
          <span aria-hidden="true">·</span>
          <span>Capstone Challenge</span>
          <span aria-hidden="true">·</span>
          <span>Mission & Explorer Badge</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
          Quantum Mission: Earn the Explorer Badge
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Prove your mastery of quantum computing fundamentals. Solve the 5 mission challenges and construct the <strong>Quantum Interference Circuit</strong> to unlock the official Class 10 Explorer Badge.
        </p>
      </div>

      {/* Explorer Badge Showcase if already awarded */}
      {hasBadge && (
        <div className="bg-gradient-to-r from-amber-950/40 via-cyan-950/40 to-slate-900 border border-amber-500/50 rounded-xl p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400 shadow-lg">
              <Award className="w-10 h-10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Certified Quantum Explorer
                </span>
                <span className="text-xs text-slate-400">· +100 XP Earned</span>
              </div>
              <h2 className="text-xl font-extrabold text-white">
                Explorer Badge Awarded to {profile.nickname || 'Class 10 Student'}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Successfully demonstrated single-qubit superposition, measurement collapse, and quantum interference!
              </p>
            </div>
          </div>

          <button
            onClick={onGoToPostQuiz}
            className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <span>Take Post-Quiz & Confidence Survey</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Part 1: Circuit Mission Task */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-400 font-bold text-xs flex items-center justify-center">
              1
            </span>
            <h2 className="text-base font-bold text-white">
              Circuit Mission: The Interference Canceller
            </h2>
          </div>
          {taskSuccess && (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Passed Task!
            </span>
          )}
        </div>

        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3.5 rounded-lg border border-slate-800">
          <strong>Mission Brief:</strong> Build a circuit starting from <code className="text-cyan-400">|0⟩</code> that uses a Hadamard (<span className="text-cyan-300 font-bold">H</span>) gate to put the qubit into superposition, but then applies an additional gate so the final measurement output cancels back to <strong>100% |0⟩ with zero uncertainty</strong>!
        </p>

        {/* Task circuit line */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex items-center justify-between relative overflow-x-auto min-h-[110px]">
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-[2px] bg-slate-700 z-0" />

          <div className="relative z-10 flex items-center gap-4">
            <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-center shadow-md">
              <span className="text-[10px] text-slate-400 block">Start</span>
              <span className="font-mono font-bold text-sm text-cyan-400">|0⟩</span>
            </div>

            {taskCircuit.map((g, idx) => (
              <div
                key={idx}
                className="w-12 h-12 rounded-lg bg-cyan-700 border border-cyan-400 flex items-center justify-center text-white font-mono font-bold text-lg shadow-md"
              >
                {g}
              </div>
            ))}

            {taskCircuit.length === 0 && (
              <span className="text-xs text-slate-500 italic pl-4">
                Click buttons below to place gates...
              </span>
            )}
          </div>

          <div className="relative z-10 flex items-center gap-2">
            <button
              onClick={() => handleAddGateToTask('H')}
              disabled={taskCircuit.length >= 4}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-mono font-semibold rounded-lg cursor-pointer"
            >
              + [ H ]
            </button>
            <button
              onClick={() => handleAddGateToTask('X')}
              disabled={taskCircuit.length >= 4}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 text-xs font-mono font-semibold rounded-lg cursor-pointer"
            >
              + [ X ]
            </button>
            {taskCircuit.length > 0 && (
              <button
                onClick={handleClearTaskCircuit}
                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-rose-400 text-xs rounded-lg cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Test button */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs">
            {taskTested && !taskSuccess && (
              <span className="text-amber-400 flex items-center gap-1">
                <XCircle className="w-3.5 h-3.5" />
                Hint: You need at least one H gate, and remember that H followed by H cancels!
              </span>
            )}
          </div>
          <button
            onClick={handleTestCircuitTask}
            disabled={taskCircuit.length === 0}
            className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer"
          >
            Verify Mission Circuit
          </button>
        </div>
      </div>

      {/* Part 2: 5 Challenge Questions */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-400 font-bold text-xs flex items-center justify-center">
              2
            </span>
            <h2 className="text-base font-bold text-white">
              5 Quantum Theory Challenge Questions
            </h2>
          </div>
          {submittedQuiz && (
            <span className={`text-xs font-bold ${quizScore >= 4 ? 'text-emerald-400' : 'text-amber-400'}`}>
              Score: {quizScore}/5 {quizScore >= 4 ? '(Passed!)' : '(Need 4/5 to earn badge)'}
            </span>
          )}
        </div>

        <div className="space-y-6">
          {LEVEL_4_CHALLENGE_QUESTIONS.map((q, qIdx) => {
            const isAnswered = answers[q.id] !== undefined;
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;

            return (
              <div key={q.id} className="border-t border-slate-800/80 pt-4">
                <p className="text-xs font-semibold text-slate-200 mb-2.5">
                  {qIdx + 1}. {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((option, optIdx) => {
                    const isThisChosen = chosen === optIdx;
                    let style = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700';

                    if (submittedQuiz) {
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
                        disabled={submittedQuiz}
                        onClick={() => handleSelectAnswer(q.id, optIdx)}
                        className={`text-left text-xs p-3 rounded-lg border transition-all cursor-pointer ${style}`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {submittedQuiz && (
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

        {/* Submit or Retry action */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            {!submittedQuiz && `Answered ${Object.keys(answers).length}/5 questions`}
          </span>

          <div className="flex items-center gap-3">
            {submittedQuiz && quizScore < 4 && (
              <button
                onClick={() => {
                  setSubmittedQuiz(false);
                  setAnswers({});
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white rounded-lg cursor-pointer"
              >
                Retry Questions
              </button>
            )}

            {!submittedQuiz && (
              <button
                disabled={Object.keys(answers).length < 5}
                onClick={handleSubmitQuestions}
                className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer"
              >
                Submit Mission Answers
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
