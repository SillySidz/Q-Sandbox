import React from 'react';
import { ArrowUp, BrainCircuit, Compass, Cpu, TrendingUp } from 'lucide-react';

interface PostAiEditorialProps {
  onJumpToSimulator: () => void;
}

export const PostAiEditorial: React.FC<PostAiEditorialProps> = ({ onJumpToSimulator }) => {
  return (
    <section
      id="post-ai-guide"
      aria-labelledby="post-ai-heading"
      className="py-12 sm:py-16 border-b border-[#CFE3E2]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Crisp gradient-framed editorial manifesto */}
        <div className="relative rounded-2xl p-[1.5px] bg-gradient-to-br from-[#A8DADC] via-[#CFE3E2] to-[#457B9D]/60 shadow-xs">
          <div className="bg-white rounded-2xl p-6 sm:p-10 lg:p-12 space-y-8">
            {/* Editorial Header */}
            <header className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
                <TrendingUp className="w-3.5 h-3.5 text-[#E63946]" />
                <span>2026 CAREER &amp; COGNITIVE SHIFT REPORT</span>
              </div>

              <h2
                id="post-ai-heading"
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3557] leading-tight [text-wrap:balance]"
              >
                As the AI Bubble Cools, Why Top Students Are Moving to Quantum Computing
              </h2>

              <p className="text-sm sm:text-base text-[#3B5875] leading-relaxed">
                Routine coding is being automated and AI hype is hitting a wall. Discover why smart high schoolers are building probabilistic thinking and quantum logic before the crowd catches up.
              </p>
            </header>

            {/* 3 Side-by-Side Editorial Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1 */}
              <article className="bg-[#F7FCF9] border border-[#D6E9E8] rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-[#457B9D] transition-colors">
                <div className="space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-[#A8DADC]/45 border border-[#457B9D]/25 flex items-center justify-center text-[#1D3557]">
                    <Compass className="w-4 h-4 text-[#457B9D]" />
                  </div>

                  <h3 className="font-display text-base font-bold text-[#1D3557]">
                    Future Tech Skills After AI Bubble
                  </h3>

                  <p className="text-xs sm:text-sm text-[#3B5875] leading-relaxed">
                    Prompt wrappers and boilerplate syntax are rapidly commoditizing. What endures after the hype cycle settles is first-principles mastery of physics-grounded computation, linear state transformations, and error-resilient system design.
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DCECEB] text-[11px] font-mono font-semibold text-[#457B9D]">
                  01 · First-Principles Advantage
                </div>
              </article>

              {/* Card 2 */}
              <article className="bg-[#F7FCF9] border border-[#D6E9E8] rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-[#457B9D] transition-colors">
                <div className="space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-[#A8DADC]/45 border border-[#457B9D]/25 flex items-center justify-center text-[#1D3557]">
                    <Cpu className="w-4 h-4 text-[#457B9D]" />
                  </div>

                  <h3 className="font-display text-base font-bold text-[#1D3557]">
                    Quantum Computing vs AI Career
                  </h3>

                  <p className="text-xs sm:text-sm text-[#3B5875] leading-relaxed">
                    Millions of students are chasing crowded LLM fine-tuning tutorials, while quantum hardware, cryptography, and optimization labs face a severe talent shortage. Early circuit builders stand out effortlessly on university and research applications.
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DCECEB] text-[11px] font-mono font-semibold text-[#457B9D]">
                  02 · Asymmetric Talent Moat
                </div>
              </article>

              {/* Card 3 */}
              <article className="bg-[#F7FCF9] border border-[#D6E9E8] rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-[#457B9D] transition-colors">
                <div className="space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-[#A8DADC]/45 border border-[#457B9D]/25 flex items-center justify-center text-[#1D3557]">
                    <BrainCircuit className="w-4 h-4 text-[#457B9D]" />
                  </div>

                  <h3 className="font-display text-base font-bold text-[#1D3557]">
                    The 15-Minute Cognitive Gym
                  </h3>

                  <p className="text-xs sm:text-sm text-[#3B5875] leading-relaxed">
                    Think of Q-Sandbox as a daily mental gym for non-classical logic: rotating amplitudes on a Bloch sphere, balancing constructive interference, and reasoning over entangled multi-qubit probabilities in 15-minute visual sprints.
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DCECEB] text-[11px] font-mono font-semibold text-[#457B9D]">
                  03 · Daily Probabilistic Intuition
                </div>
              </article>
            </div>

            {/* Editorial Bottom CTA Bar */}
            <div className="pt-6 border-t border-[#E3F0EF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="font-display text-base sm:text-lg font-semibold text-[#1D3557]">
                Don’t wait for university to start thinking in qubits.
              </p>

              <button
                type="button"
                onClick={onJumpToSimulator}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#457B9D]"
              >
                <span>Start Building in the Circuit Drawer</span>
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
