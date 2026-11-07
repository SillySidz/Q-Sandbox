import React, { useState } from 'react';
import { Award, CheckCircle, ChevronLeft, ChevronRight, HelpCircle, RotateCw, Sparkles, X, Zap } from 'lucide-react';
import { FLASHCARDS_DECK } from '../lib/educationalExtras';
import { FlashcardItem } from '../types/quantum';

interface FlashcardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEarnXp?: (amount: number) => void;
}

export const FlashcardsModal: React.FC<FlashcardsModalProps> = ({
  isOpen,
  onClose,
  onEarnXp,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const [selectedFilter, setSelectedFilter] = useState<number | 'all'>('all');

  if (!isOpen) return null;

  const filteredCards = selectedFilter === 'all'
    ? FLASHCARDS_DECK
    : FLASHCARDS_DECK.filter((c) => c.levelId === selectedFilter);

  const currentCard: FlashcardItem = filteredCards[currentIndex] || filteredCards[0];
  const isMastered = masteredIds.has(currentCard.id);

  const handleNext = () => {
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleMarkMastered = () => {
    if (!masteredIds.has(currentCard.id)) {
      const next = new Set(masteredIds);
      next.add(currentCard.id);
      setMasteredIds(next);
      if (onEarnXp) onEarnXp(15);
    }
    handleNext();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF8F5] border border-[#E8DEC8] rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#E8DFC9] bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-100 border border-sky-300 flex items-center justify-center text-sky-800">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Spaced-Repetition Quantum Flashcards
              </h2>
              <p className="text-xs text-slate-500">
                Master core Class 10 concepts through active recall testing
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Strip & Progress Bar */}
        <div className="bg-[#F5EFE6] px-5 py-2.5 border-b border-[#E8DFC9] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="text-slate-500 font-semibold text-[11px]">Level:</span>
            {(['all', 1, 2, 3, 4, 5] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => {
                  setSelectedFilter(lvl);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                  setShowHint(false);
                }}
                className={`px-2 py-0.5 rounded font-semibold cursor-pointer transition-colors ${
                  selectedFilter === lvl
                    ? 'bg-sky-800 text-white shadow-2xs font-bold'
                    : 'bg-white text-slate-700 border border-[#DDD1B8] hover:bg-slate-100'
                }`}
              >
                {lvl === 'all' ? 'All (12)' : `L${lvl}`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-600 font-mono text-[11px]">
              Card {currentIndex + 1} of {filteredCards.length}
            </span>
            <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
              {masteredIds.size} Mastered
            </span>
          </div>
        </div>

        {/* Flashcard Body */}
        <div className="p-6 flex-1 flex flex-col justify-center items-center">
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full min-h-[260px] bg-white border-2 border-[#E5DAC4] hover:border-sky-400 rounded-2xl p-6 shadow-sm flex flex-col justify-between cursor-pointer transition-all hover:shadow-md relative select-none"
          >
            {/* Top Card Meta */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-800 bg-sky-50 px-2.5 py-1 rounded border border-sky-200">
                {currentCard.concept}
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                <RotateCw className="w-3 h-3" /> Click to flip
              </span>
            </div>

            {/* Question or Answer */}
            <div className="py-4 text-center my-auto">
              {!isFlipped ? (
                <div className="space-y-3">
                  <span className="text-xs text-slate-500 uppercase tracking-widest block font-bold font-mono">
                    QUESTION
                  </span>
                  <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {currentCard.question}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <span className="text-xs text-emerald-700 uppercase tracking-widest block font-bold font-mono">
                    EXPLANATION & ANSWER
                  </span>
                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium bg-[#FAF8F5] p-4 rounded-xl border border-[#EBE3D3]">
                    {currentCard.answer}
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Card Footer */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-[#F2ECE1]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowHint(!showHint);
                }}
                className="text-sky-700 hover:text-sky-900 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
              </button>

              {isMastered && (
                <span className="text-emerald-700 font-bold flex items-center gap-1 text-[11px]">
                  <CheckCircle className="w-3.5 h-3.5" /> Mastered (+15 XP)
                </span>
              )}
            </div>
          </div>

          {/* Hint Callout */}
          {showHint && (
            <div className="w-full mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 leading-relaxed">
              <strong className="text-amber-800 font-bold">Hint:</strong> {currentCard.hint}
            </div>
          )}
        </div>

        {/* Modal Action Controls */}
        <div className="p-4 bg-white border-t border-[#E8DFC9] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-2 rounded-lg border border-[#DCD0B7] hover:bg-slate-50 text-slate-700 cursor-pointer"
              title="Previous card"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              className="p-2 rounded-lg border border-[#DCD0B7] hover:bg-slate-50 text-slate-700 cursor-pointer"
              title="Next card"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleNext}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
            >
              Needs Review
            </button>
            <button
              onClick={handleMarkMastered}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>I Got This! (+15 XP)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
