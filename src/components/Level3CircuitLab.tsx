import React, { useState, useEffect } from 'react';
import { ArrowRight, Info, Play, Plus, RotateCcw, Trash2, Sparkles, X } from 'lucide-react';
import { AVAILABLE_GATES, runSimulation } from '../lib/quantum';
import { GateType, SimulationResult, StudentProfile } from '../types/quantum';
import { ReflectionCard } from './ReflectionCard';
import { recordReflection, unlockLevel } from '../lib/storage';

interface Level3Props {
  profile: StudentProfile;
  onUpdateProfile: (p: StudentProfile) => void;
  onNextLevel: () => void;
}

export const Level3CircuitLab: React.FC<Level3Props> = ({
  profile,
  onUpdateProfile,
  onNextLevel,
}) => {
  const [circuit, setCircuit] = useState<GateType[]>(['H', 'H']); // Default starter shows the famous interference phenomenon
  const [shots, setShots] = useState<number>(100);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);

  useEffect(() => {
    runExperiment(circuit, shots);
  }, []);

  const runExperiment = (currentCircuit: GateType[] = circuit, currentShots: number = shots) => {
    setIsRunning(true);
    setShots(currentShots);
    setTimeout(() => {
      // If no Measure gate at end, runSimulation handles measurement projection automatically
      const effectiveCircuit = [...currentCircuit];
      if (effectiveCircuit.length === 0 || effectiveCircuit[effectiveCircuit.length - 1] !== 'M') {
        effectiveCircuit.push('M');
      }
      const sim = runSimulation(effectiveCircuit, currentShots);
      setResult(sim);
      setIsRunning(false);
    }, 150);
  };

  const handleAddGate = (type: GateType) => {
    if (circuit.length >= 6) return;
    const newCircuit = [...circuit, type];
    setCircuit(newCircuit);
    runExperiment(newCircuit, shots);
  };

  const handleRemoveGate = (index: number) => {
    const newCircuit = circuit.filter((_, i) => i !== index);
    setCircuit(newCircuit);
    runExperiment(newCircuit, shots);
  };

  const handleClearCircuit = () => {
    setCircuit([]);
    runExperiment([], shots);
  };

  const handleLoadPreset = (preset: GateType[]) => {
    setCircuit(preset);
    runExperiment(preset, shots);
  };

  const handleSaveReflection = (data: { whatDidIDo: string; whatHappened: string; whyExplanation: string }) => {
    const circuitStr = circuit.length > 0 ? circuit.join(' → ') : 'Empty wire (|0⟩)';
    const newEntry = {
      id: 'ref_' + Date.now(),
      level: 3,
      circuitSummary: `|0⟩ → [ ${circuitStr} ] → [ M ]`,
      shots,
      whatDidIDo: data.whatDidIDo,
      whatHappened: data.whatHappened,
      whyExplanation: data.whyExplanation,
      timestamp: Date.now(),
    };

    let updated = recordReflection(profile, newEntry);
    updated = unlockLevel(updated, 4);
    onUpdateProfile(updated);
  };

  const isLevel4Unlocked = profile.unlockedLevels.includes(4);

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Editorial Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <span>Level 3 of 4</span>
          <span aria-hidden="true">·</span>
          <span>Concept: Gate Sequencing & Quantum Interference</span>
          <span aria-hidden="true">·</span>
          <span>Circuit Lab</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
          Quantum Circuit Laboratory
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
          In quantum computing, order matters! Assemble <span className="text-cyan-400 font-bold">H</span> (Hadamard), <span className="text-indigo-400 font-bold">X</span> (Bit-Flip NOT), and <span className="text-slate-300 font-bold">M</span> (Measure) gates along the wire. Discover how two H gates cancel each other out through wave interference!
        </p>
      </div>

      {/* Ideal Simulation Result Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-4 py-2.5 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-cyan-400">Ideal simulation result:</span>
          <span>Matrix math calculated step-by-step in your browser.</span>
        </div>
        <span className="font-mono text-slate-500 hidden sm:inline">Single Qubit Register (q0)</span>
      </div>

      {/* Presets Bar to Spark Discovery */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-400 font-medium">Quick Discovery Presets:</span>
        <button
          onClick={() => handleLoadPreset(['H', 'H'])}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer font-medium"
        >
          Double H: [ H ] [ H ] (Interference!)
        </button>
        <button
          onClick={() => handleLoadPreset(['X'])}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 cursor-pointer font-medium"
        >
          Simple Flip: [ X ] (100% |1⟩)
        </button>
        <button
          onClick={() => handleLoadPreset(['X', 'H'])}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700 cursor-pointer font-medium"
        >
          Flip then Superposition: [ X ] [ H ]
        </button>
        <button
          onClick={() => handleLoadPreset(['X', 'H', 'H'])}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 cursor-pointer font-medium"
        >
          [ X ] [ H ] [ H ] (Cancels back to |1⟩)
        </button>
      </div>

      {/* Circuit Builder Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Circuit Wire (q0)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click gates below to add them to the circuit line in sequence. Maximum 6 gates.
            </p>
          </div>
          {circuit.length > 0 && (
            <button
              onClick={handleClearCircuit}
              className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Wire</span>
            </button>
          )}
        </div>

        {/* Interactive Circuit Line */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 relative overflow-x-auto min-h-[140px] flex items-center">
          {/* Wire graphic */}
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-[2px] bg-slate-700 z-0" />

          <div className="relative z-10 flex items-center gap-4 sm:gap-6 min-w-max">
            {/* Start State */}
            <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-center shadow-md shrink-0">
              <span className="text-[10px] text-slate-400 block">Initial</span>
              <span className="font-mono font-bold text-base text-cyan-400">|0⟩</span>
            </div>

            {/* Placed Gates */}
            {circuit.map((gateType, idx) => {
              const isH = gateType === 'H';
              const isX = gateType === 'X';
              const isM = gateType === 'M';

              return (
                <div key={idx} className="relative group shrink-0 flex flex-col items-center">
                  <div
                    className={`w-14 h-14 rounded-xl border flex items-center justify-center font-mono font-extrabold text-xl shadow-md transition-transform group-hover:scale-105 ${
                      isH
                        ? 'bg-gradient-to-b from-cyan-600 to-cyan-700 border-cyan-400 text-white'
                        : isX
                        ? 'bg-gradient-to-b from-indigo-600 to-indigo-700 border-indigo-400 text-white'
                        : 'bg-slate-800 border-slate-600 text-slate-200'
                    }`}
                  >
                    {gateType}
                  </div>

                  <span className="text-[10px] text-slate-400 mt-1 font-medium">
                    Step {idx + 1}
                  </span>

                  {/* Remove button */}
                  <button
                    onClick={() => handleRemoveGate(idx)}
                    title="Remove this gate"
                    className="absolute -top-2 -right-2 w-5 h-5 bg-rose-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            {/* Empty slot indicator if < 6 gates */}
            {circuit.length < 6 && (
              <div className="w-14 h-14 rounded-xl border border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-600 shrink-0">
                <Plus className="w-4 h-4 mb-0.5" />
                <span className="text-[9px]">Add Gate</span>
              </div>
            )}

            {/* Terminal Measurement Register */}
            <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-center shadow-md shrink-0 ml-auto">
              <span className="text-[10px] text-slate-400 block">Measurement</span>
              <span className="font-mono font-bold text-sm text-cyan-300">
                P(0): {result ? Math.round(result.theoreticalProb0 * 100) : 100}%
              </span>
            </div>
          </div>
        </div>

        {/* Gate Palette (Available Gates to Add) */}
        <div>
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-3">
            Add Gate to Circuit
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {AVAILABLE_GATES.map((g) => (
              <button
                key={g.type}
                disabled={circuit.length >= 6}
                onClick={() => handleAddGate(g.type)}
                className="bg-slate-950 border border-slate-800 hover:border-cyan-500/60 p-3 rounded-lg text-left transition-all cursor-pointer group disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded bg-slate-900 border border-slate-700 text-white font-mono font-bold text-xs flex items-center justify-center group-hover:border-cyan-400">
                      {g.symbol}
                    </span>
                    <span className="font-semibold text-xs text-white">{g.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{g.badge}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">{g.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Repeat-Run Shots Selector & Run Button */}
        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-300">Repeat-Run:</span>
            {[1, 10, 100, 1000].map((num) => (
              <button
                key={num}
                onClick={() => runExperiment(circuit, num)}
                className={`px-3 py-1 text-xs font-mono rounded border transition-colors cursor-pointer ${
                  shots === num
                    ? 'bg-cyan-600 border-cyan-400 text-white font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {num}
              </button>
            ))}
            <span className="text-xs text-slate-500 ml-1">shots</span>
          </div>

          <button
            onClick={() => runExperiment(circuit, shots)}
            disabled={isRunning}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer shadow-md disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isRunning ? 'Calculating...' : 'Run Circuit'}</span>
          </button>
        </div>
      </div>

      {/* Results Display */}
      {result && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              Experiment Outcome ({shots} Shots)
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Theoretical: |0⟩ = {Math.round(result.theoreticalProb0 * 100)}% · |1⟩ = {Math.round(result.theoreticalProb1 * 100)}%
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Outcome 0 */}
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-cyan-400 font-bold">Outcome |0⟩</span>
                <span className="text-white font-semibold">
                  {result.count0} / {shots} ({result.percent0}%)
                </span>
              </div>
              <div className="h-5 bg-slate-900 rounded border border-slate-800 overflow-hidden relative">
                <div
                  className="h-full bg-cyan-600 transition-all duration-300"
                  style={{ width: `${result.percent0}%` }}
                />
              </div>
            </div>

            {/* Outcome 1 */}
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-indigo-400 font-bold">Outcome |1⟩</span>
                <span className="text-white font-semibold">
                  {result.count1} / {shots} ({result.percent1}%)
                </span>
              </div>
              <div className="h-5 bg-slate-900 rounded border border-slate-800 overflow-hidden relative">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${result.percent1}%` }}
                />
              </div>
            </div>
          </div>

          {/* Special Educational Callout on Interesting Sequence */}
          {circuit.length === 2 && circuit[0] === 'H' && circuit[1] === 'H' && (
            <div className="p-3 bg-cyan-950/40 border border-cyan-800/60 rounded-lg text-xs text-cyan-200">
              <span className="font-bold text-cyan-300 block mb-0.5">
                Quantum Interference Discovered!
              </span>
              Notice that even though the first H gate puts the qubit into a 50/50 superposition, the second H gate does NOT randomize it further. Instead, the quantum wave amplitudes interfere and cancel the |1⟩ probability completely, returning the qubit to <strong>100% |0⟩</strong>!
            </div>
          )}

          {circuit.length === 1 && circuit[0] === 'X' && (
            <div className="p-3 bg-indigo-950/40 border border-indigo-800/60 rounded-lg text-xs text-indigo-200">
              <span className="font-bold text-indigo-300 block mb-0.5">
                Bit-Flip Verified
              </span>
              The Pauli-X gate inverted |0⟩ to |1⟩ with 100% certainty.
            </div>
          )}
        </div>
      )}

      {/* Feature #5: Reflection Card */}
      <div className="mt-8">
        <ReflectionCard
          level={3}
          circuitSummary={circuit.length > 0 ? circuit.join(' → ') : 'Empty wire'}
          shots={shots}
          defaultWhatDidIDo={`I tested circuit sequence [ ${circuit.join(' → ')} ] over ${shots} shots.`}
          defaultWhatHappened={`The output produced ${result?.percent0 ?? 0}% for |0⟩ and ${result?.percent1 ?? 0}% for |1⟩.`}
          defaultWhy={
            circuit.length === 2 && circuit[0] === 'H' && circuit[1] === 'H'
              ? 'Applying two H gates in succession caused quantum interference that cancelled the |1⟩ state and restored 100% |0⟩.'
              : 'The sequence of gates altered the quantum amplitude before measurement collapsed the final state.'
          }
          onSubmit={handleSaveReflection}
        />
      </div>

      {/* Progression to Level 4 */}
      {isLevel4Unlocked && (
        <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Level 4 Unlocked: The Quantum Mission!</span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              You know how gates combine and interfere! Now take on the final 5 Challenge Questions and circuit task to earn the <strong>Explorer Badge</strong>.
            </p>
          </div>
          <button
            onClick={onNextLevel}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <span>Proceed to Level 4: Mission</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
