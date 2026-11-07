import React, { useState } from 'react';
import { CheckCircle2, PenTool, Sparkles } from 'lucide-react';
import { ReflectionEntry } from '../types/quantum';

interface ReflectionCardProps {
  level: number;
  circuitSummary: string;
  shots: number;
  defaultWhatDidIDo?: string;
  defaultWhatHappened?: string;
  defaultWhy?: string;
  onSubmit: (reflection: Omit<ReflectionEntry, 'id' | 'timestamp'>) => void;
  isCompleted?: boolean;
}

export const ReflectionCard: React.FC<ReflectionCardProps> = ({
  level,
  circuitSummary,
  shots,
  defaultWhatDidIDo = '',
  defaultWhatHappened = '',
  defaultWhy = '',
  onSubmit,
  isCompleted = false,
}) => {
  const [whatDidIDo, setWhatDidIDo] = useState(defaultWhatDidIDo);
  const [whatHappened, setWhatHappened] = useState(defaultWhatHappened);
  const [whyExplanation, setWhyExplanation] = useState(defaultWhy);
  const [submitted, setSubmitted] = useState(isCompleted);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatDidIDo.trim() || !whatHappened.trim() || !whyExplanation.trim()) return;

    onSubmit({
      level,
      circuitSummary,
      shots,
      whatDidIDo: whatDidIDo.trim(),
      whatHappened: whatHappened.trim(),
      whyExplanation: whyExplanation.trim(),
    });
    setSubmitted(true);
  };

  return (
    <div className="bg-white border border-[#E8DEC8] rounded-xl p-5 md:p-6 shadow-sm relative">
      <div className="flex items-center justify-between gap-4 mb-3 border-b border-[#F0E8DC] pb-3">
        <div className="flex items-center gap-2">
          <PenTool className="w-4 h-4 text-sky-700" />
          <h3 className="font-bold text-slate-900 text-sm md:text-base">
            3-Line Science Reflection Card
          </h3>
        </div>
        <div className="text-xs text-slate-500 font-mono">
          Circuit: <span className="text-sky-800 font-bold">{circuitSummary}</span> · {shots} shots
        </div>
      </div>

      <p className="text-xs text-slate-600 mb-4 leading-relaxed">
        Explain the experiment in your own words. Writing your reasoning proves genuine scientific understanding.
      </p>

      {submitted ? (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 text-sm font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Reflection Recorded (+50 XP Earned!)</span>
          </div>
          <div className="space-y-2 text-xs text-slate-700 divide-y divide-emerald-200/60">
            <div className="pt-1">
              <span className="font-bold text-slate-900">1. What did I do?</span>
              <p className="text-slate-800 mt-0.5">{whatDidIDo}</p>
            </div>
            <div className="pt-2">
              <span className="font-bold text-slate-900">2. What happened?</span>
              <p className="text-slate-800 mt-0.5">{whatHappened}</p>
            </div>
            <div className="pt-2">
              <span className="font-bold text-slate-900">3. Why? (Physics reason):</span>
              <p className="text-sky-900 mt-0.5 font-semibold">{whyExplanation}</p>
            </div>
          </div>
          <button
            onClick={() => setSubmitted(false)}
            className="text-xs text-sky-700 hover:text-sky-900 underline cursor-pointer pt-1"
          >
            Edit your reflection
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                1. What did I do?
              </label>
              <span className="text-[11px] text-slate-400">e.g. Which gates did you apply?</span>
            </div>
            <input
              type="text"
              required
              value={whatDidIDo}
              onChange={(e) => setWhatDidIDo(e.target.value)}
              placeholder="e.g. I took a qubit starting at |0⟩ and added a Hadamard (H) gate."
              className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                2. What happened?
              </label>
              <span className="text-[11px] text-slate-400">e.g. What results did the shots show?</span>
            </div>
            <input
              type="text"
              required
              value={whatHappened}
              onChange={(e) => setWhatHappened(e.target.value)}
              placeholder="e.g. Across repeated runs, the result split roughly 50% for |0⟩ and 50% for |1⟩."
              className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                3. Why did this happen?
              </label>
              <span className="text-[11px] text-slate-400">Your quantum explanation</span>
            </div>
            <textarea
              required
              rows={2}
              value={whyExplanation}
              onChange={(e) => setWhyExplanation(e.target.value)}
              placeholder="e.g. The H gate put the qubit into a superposition of both states. When measured, each shot collapsed randomly with equal 50% chance."
              className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Earns +50 XP upon submitting</span>
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-sky-700 hover:bg-sky-800 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer shadow-2xs"
            >
              Submit Reflection Card
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
