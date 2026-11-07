import React, { useState } from 'react';
import { BookOpen, Calculator, Cpu, Filter, HelpCircle, Layers, Search, Sparkles, Waves, X } from 'lucide-react';
import { QUANTUM_GLOSSARY } from '../lib/educationalExtras';
import { GlossaryTerm } from '../types/quantum';

interface GlossaryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlossaryModal: React.FC<GlossaryModalProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'Fundamentals', 'Gates', 'Wave Mechanics', 'Hardware'];

  const filteredTerms = QUANTUM_GLOSSARY.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      item.term.toLowerCase().includes(query) ||
      item.plainMeaning.toLowerCase().includes(query) ||
      item.analogy.toLowerCase().includes(query) ||
      (item.mathFormula && item.mathFormula.toLowerCase().includes(query));

    return matchesCategory && matchesQuery;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF8F5] border border-[#E8DEC8] rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#E8DFC9] bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-100 border border-sky-300 flex items-center justify-center text-sky-800">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Quantum Glossary & Formula Cheat Sheet
              </h2>
              <p className="text-xs text-slate-500">
                Quick reference for Class 10 physics terms, matrix formulas, and everyday analogies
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

        {/* Search & Category Filter Controls */}
        <div className="p-4 bg-[#F5EFE6] border-b border-[#E8DFC9] space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search concepts, gates, analogies, or formulas (e.g., 'Hadamard', 'Bloch', 'Superposition')..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-[#DDD0B6] rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 text-xs font-semibold mr-1">Categories:</span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-sky-800 text-white shadow-2xs font-bold'
                    : 'bg-white text-slate-700 border border-[#DDD0B6] hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Terms List */}
        <div className="p-5 flex-1 overflow-y-auto space-y-3.5">
          {filteredTerms.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-2">
              <HelpCircle className="w-8 h-8 mx-auto text-slate-400" />
              <p className="text-sm font-semibold">No terms match your search</p>
              <p className="text-xs text-slate-400">Try searching for &quot;qubit&quot;, &quot;Hadamard&quot;, or &quot;phase&quot;.</p>
            </div>
          ) : (
            filteredTerms.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E8DFC9] rounded-xl p-4 shadow-2xs space-y-2 hover:border-sky-300 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      {item.term}
                    </h3>
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                        item.category === 'Gates'
                          ? 'bg-purple-100 text-purple-800'
                          : item.category === 'Wave Mechanics'
                          ? 'bg-indigo-100 text-indigo-800'
                          : item.category === 'Hardware'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {item.category}
                    </span>
                  </div>

                  {item.mathFormula && (
                    <span className="font-mono text-xs bg-slate-100 text-slate-800 px-2.5 py-1 rounded border border-slate-200 font-semibold">
                      {item.mathFormula}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {item.plainMeaning}
                </p>

                <div className="bg-[#FAF8F5] border border-[#EFE7D8] p-2.5 rounded-lg text-xs flex items-start gap-2">
                  <span className="text-amber-700 font-bold shrink-0">💡 Everyday Analogy:</span>
                  <span className="text-slate-600">{item.analogy}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-[#E8DFC9] flex items-center justify-between text-xs text-slate-500">
          <span>Showing {filteredTerms.length} terms</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg cursor-pointer transition-colors"
          >
            Close Cheat Sheet
          </button>
        </div>
      </div>
    </div>
  );
};
