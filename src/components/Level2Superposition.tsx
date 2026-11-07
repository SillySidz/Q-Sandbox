import React, { useState, useEffect } from 'react';
import { ArrowRight, Play, RotateCcw, Sparkles } from 'lucide-react';
import { runSimulation } from '../lib/quantum';
import { ReflectionCard } from './ReflectionCard';
import { StudentProfile, SimulationResult } from '../types/quantum';
import { unlockLevel, recordReflection } from '../lib/storage';

interface Level2Props {
  profile: StudentProfile;
  onUpdateProfile: (p: StudentProfile) => void;
  onNextLevel: () => void;
}

export const Level2Superposition: React.FC<Level2Props> = ({
  profile,
  onUpdateProfile,
  onNextLevel,
}) => {
  const [shots, setShots] = useState<number>(100);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [hasReflected, setHasReflected] = useState<boolean>(false);

  // Run initial default experiment on mount
  useEffect(() => {
    handleRun(100);
  }, []);

  const handleRun = (selectedShots: number = shots) => {
    setIsRunning(true);
    setShots(selectedShots);

    // Realistic brief simulated delay so students feel the measurement pulse
    setTimeout(() => {
      const res = runSimulation(['H', 'M'], selectedShots);
      setSimulationResult(res);
      setIsRunning(false);
    }, 180);
  };

  const handleSaveReflection = (data: { whatDidIDo: string; whatHappened: string; whyExplanation: string }) => {
    const newEntry = {
      id: 'ref_' + Date.now(),
      level: 2,
      circuitSummary: '|0⟩ → [ H ] → [ Measure ]',
      shots,
      whatDidIDo: data.whatDidIDo,
      whatHappened: data.whatHappened,
      whyExplanation: data.whyExplanation,
      timestamp: Date.now(),
    };

    let updated = recordReflection(profile, newEntry);
    updated = unlockLevel(updated, 3);
    onUpdateProfile(updated);
    setHasReflected(true);
  };

  const isLevel3Unlocked = profile.unlockedLevels.includes(3);

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Editorial Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <span>Level 2 of 4</span>
          <span aria-hidden="true">·</span>
          <span>Concept: Creating & Measuring Superposition</span>
          <span aria-hidden="true">·</span>
          <span>The H Gate Experiment</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
          The Superposition Experiment
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Start with a single qubit at <code className="text-cyan-400 font-mono">|0⟩</code>. Pass it through a Hadamard (<span className="text-cyan-300 font-bold">H</span>) gate and observe the result. Adjust repeat-run shots from 1 to 1,000 to see single collapse vs. true statistical probability.
        </p>
      </div>

      {/* Slide 5 Mandated Label: Ideal Simulation Result Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-4 py-2.5 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-cyan-400">Ideal simulation result:</span>
          <span>This runs an exact single-qubit quantum mathematical model directly in your browser.</span>
        </div>
        <span className="font-mono text-slate-500 hidden sm:inline">Single Qubit · Zero Noise</span>
      </div>

      {/* Main Interactive Circuit & Measurement Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Circuit Wire & Repeat-Run Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Circuit Visualizer Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Quantum Circuit Board
              </span>
              <span className="text-xs text-slate-500 font-mono">1 Qubit Wire (q0)</span>
            </div>

            {/* Wire Graphic */}
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-6 relative flex items-center justify-between min-h-[120px]">
              {/* Quantum Wire Line */}
              <div className="absolute left-10 right-10 top-1/2 -translate-y-1/2 h-[2px] bg-slate-700 z-0" />

              {/* Input State */}
              <div className="relative z-10 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-center shadow-md">
                <span className="text-[10px] text-slate-400 block">Initial State</span>
                <span className="font-mono font-bold text-base text-cyan-400">|0⟩</span>
              </div>

              {/* H Gate */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-14 h-14 bg-gradient-to-b from-cyan-600 to-cyan-700 rounded-xl border border-cyan-400 shadow-lg flex items-center justify-center text-white font-mono font-extrabold text-xl">
                  H
                </div>
                <span className="text-[10px] text-cyan-300 font-medium mt-1">Hadamard</span>
              </div>

              {/* Measure Gate */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-14 h-14 bg-slate-800 rounded-xl border border-slate-600 shadow-md flex items-center justify-center text-slate-200 font-mono font-bold text-lg">
                  [M]
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-1">Measure</span>
              </div>

              {/* Classical Output Wire */}
              <div className="relative z-10 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-center shadow-md">
                <span className="text-[10px] text-slate-400 block">Register</span>
                <span className="font-mono font-bold text-base text-slate-300">
                  {simulationResult ? (shots === 1 ? `[ ${simulationResult.individualOutcomes[0]} ]` : `c[0..1]`) : '...'}
                </span>
              </div>
            </div>

            {/* Repeat-Run Control (Feature #4) */}
            <div className="mt-6 pt-5 border-t border-slate-800/80">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-semibold text-slate-300">
                  Repeat-Run Control (Shots):
                </label>
                <span className="text-xs font-mono text-cyan-400 font-bold tabular-nums">
                  {shots} {shots === 1 ? 'Shot (Single Measurement)' : 'Shots'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[1, 10, 100, 1000].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleRun(num)}
                    className={`py-2 px-3 text-xs font-mono font-semibold rounded-lg border transition-all cursor-pointer ${
                      shots === num
                        ? 'bg-cyan-600 border-cyan-400 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {num === 1 ? '1 Shot' : `${num} Runs`}
                  </button>
                ))}
              </div>

              <p className="text-[11px] text-slate-500 mt-2">
                Tip: Try <strong>1 Shot</strong> to see that a single measurement ALWAYS yields either 0 or 1. Then switch to <strong>1000 Runs</strong> to see the 50/50 pattern clearly!
              </p>
            </div>

            {/* Run Button */}
            <div className="mt-5 flex items-center justify-between">
              <button
                onClick={() => handleRun(shots)}
                disabled={isRunning}
                className="flex items-center gap-2 px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer shadow-md disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{isRunning ? 'Measuring Qubit...' : 'Run Experiment'}</span>
              </button>

              <button
                onClick={() => handleRun(100)}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to 100 Runs</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Experiment Results & Visual Bars */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Measurement Distribution
              </h2>
              <span className="text-xs font-mono text-slate-500">
                Total Runs: <span className="text-cyan-400 tabular-nums">{simulationResult?.shots ?? shots}</span>
              </span>
            </div>

            {simulationResult ? (
              <div className="space-y-5">
                {/* Outcome |0> */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
                    <span className="text-cyan-400 font-bold">Outcome |0⟩</span>
                    <span className="text-slate-200 tabular-nums font-semibold">
                      {simulationResult.count0} times ({simulationResult.percent0}%)
                    </span>
                  </div>
                  <div className="h-6 w-full bg-slate-950 rounded border border-slate-800 overflow-hidden relative">
                    <div
                      className="h-full bg-cyan-600 transition-all duration-300 rounded-sm"
                      style={{ width: `${simulationResult.percent0}%` }}
                    />
                    {/* 50% theoretical indicator line */}
                    <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-white/30 z-10" />
                  </div>
                </div>

                {/* Outcome |1> */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
                    <span className="text-indigo-400 font-bold">Outcome |1⟩</span>
                    <span className="text-slate-200 tabular-nums font-semibold">
                      {simulationResult.count1} times ({simulationResult.percent1}%)
                    </span>
                  </div>
                  <div className="h-6 w-full bg-slate-950 rounded border border-slate-800 overflow-hidden relative">
                    <div
                      className="h-full bg-indigo-600 transition-all duration-300 rounded-sm"
                      style={{ width: `${simulationResult.percent1}%` }}
                    />
                    {/* 50% theoretical indicator line */}
                    <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-white/30 z-10" />
                  </div>
                </div>

                {/* Individual shot tape visualization for <= 120 shots */}
                {shots <= 100 && (
                  <div className="pt-2 border-t border-slate-800/80">
                    <span className="text-[11px] text-slate-400 block mb-2 font-mono">
                      Physical Shot Tape (Individual Collapses):
                    </span>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-2 bg-slate-950 rounded border border-slate-800/80 font-mono text-[11px]">
                      {simulationResult.individualOutcomes.map((bit, idx) => (
                        <span
                          key={idx}
                          className={`w-5 h-5 flex items-center justify-center rounded text-[10px] font-bold ${
                            bit === 0 ? 'bg-cyan-950 text-cyan-300 border border-cyan-800/50' : 'bg-indigo-950 text-indigo-300 border border-indigo-800/50'
                          }`}
                        >
                          {bit}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Theoretical comparison note */}
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                  <span className="text-slate-200 font-semibold block mb-0.5">
                    Theory vs. Experiment:
                  </span>
                  The Hadamard gate math guarantees exactly <strong>50% chance for |0⟩</strong> and <strong>50% chance for |1⟩</strong>. Small samples (like 10 runs) fluctuate due to random chance; 1,000 runs converge toward the exact 50% line.
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Feature #5: The 3-Line Reflection Card (Crucial for Learning) */}
      <div className="mt-8">
        <ReflectionCard
          level={2}
          circuitSummary="|0⟩ → [ H ] → [ Measure ]"
          shots={shots}
          defaultWhatDidIDo="I passed a qubit in initial state |0⟩ through a Hadamard (H) gate and measured it."
          defaultWhatHappened={`Over ${shots} shots, the measurements yielded ${simulationResult?.percent0 ?? 50}% for |0⟩ and ${simulationResult?.percent1 ?? 50}% for |1⟩.`}
          defaultWhy="The H gate put the qubit into equal superposition. When measured, it collapsed randomly into 0 or 1 with roughly 50% probability."
          onSubmit={handleSaveReflection}
          isCompleted={hasReflected || isLevel3Unlocked}
        />
      </div>

      {/* Progression to Level 3 */}
      {isLevel3Unlocked && (
        <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Level 3 Unlocked: Circuit Lab!</span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              You mastered the single H-gate superposition! Now enter the Circuit Lab to combine H, X, and Measure gates in any order.
            </p>
          </div>
          <button
            onClick={onNextLevel}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <span>Proceed to Circuit Lab</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
