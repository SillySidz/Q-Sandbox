import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, Cpu, FileText, Play, RotateCcw, Sparkles, Video, Volume2, Zap } from 'lucide-react';
import { AVAILABLE_GATES, runSimulation } from '../lib/quantum';
import { COURSE_LEVELS } from '../lib/courseCurriculum';
import { GateType, ReflectionEntry, SimulationResult, StudentProfile } from '../types/quantum';
import { AnimatedQuantumWire } from './AnimatedQuantumWire';
import { ReflectionCard } from './ReflectionCard';
import { VideoExplainerSection } from './VideoExplainerSection';
import { addXP, recordReflection, unlockLevel } from '../lib/storage';

interface SimulationsHubProps {
  profile: StudentProfile;
  onUpdateProfile: (p: StudentProfile) => void;
  activeLevelId?: number;
}

export const SimulationsHub: React.FC<SimulationsHubProps> = ({
  profile,
  onUpdateProfile,
  activeLevelId = 2,
}) => {
  const [currentLevelId, setCurrentLevelId] = useState<number>(activeLevelId);
  const [circuit, setCircuit] = useState<GateType[]>(['H']);
  const [shots, setShots] = useState<number>(100);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [showVideoExplainer, setShowVideoExplainer] = useState<boolean>(false);

  // Setup circuit preset based on level
  React.useEffect(() => {
    switch (currentLevelId) {
      case 1:
        setCircuit(['M']);
        break;
      case 2:
        setCircuit(['H', 'M']);
        break;
      case 3:
        setCircuit(['X', 'Z']);
        break;
      case 4:
        setCircuit(['H', 'H']); // Interference!
        break;
      case 5:
        setCircuit(['H', 'S', 'H']); // Quantum coin game
        break;
      case 6:
        setCircuit(['H', 'X', 'H']);
        break;
      case 7:
        setCircuit(['H', 'Z', 'H']); // HZH = X identity
        break;
      case 8:
        setCircuit(['H', 'H']);
        break;
      default:
        setCircuit(['H']);
    }
  }, [currentLevelId]);

  // Initial simulation run
  React.useEffect(() => {
    const effectiveCircuit = [...circuit];
    if (effectiveCircuit.length === 0 || effectiveCircuit[effectiveCircuit.length - 1] !== 'M') {
      effectiveCircuit.push('M');
    }
    const sim = runSimulation(effectiveCircuit, shots);
    setResult(sim);
  }, [circuit, shots]);

  const handleFireElectronSimulation = () => {
    setIsRunning(true);
    // Give 1.4 seconds for circle electron to visibly glide through each gate
    setTimeout(() => {
      const effectiveCircuit = [...circuit];
      if (effectiveCircuit.length === 0 || effectiveCircuit[effectiveCircuit.length - 1] !== 'M') {
        effectiveCircuit.push('M');
      }
      const sim = runSimulation(effectiveCircuit, shots);
      setResult(sim);
      setIsRunning(false);
    }, 1400);
  };

  const handleAddGate = (type: GateType) => {
    if (circuit.length >= 6) return;
    setCircuit([...circuit, type]);
  };

  const handleRemoveGate = (index: number) => {
    setCircuit(circuit.filter((_, i) => i !== index));
  };

  const handleClearCircuit = () => {
    setCircuit([]);
  };

  const handleSaveReflection = (entryData: Omit<ReflectionEntry, 'id' | 'timestamp'>) => {
    const newEntry: ReflectionEntry = {
      ...entryData,
      id: 'ref_' + Date.now(),
      timestamp: Date.now(),
    };

    let updated = recordReflection(profile, newEntry);
    if (currentLevelId < 8) {
      updated = unlockLevel(updated, currentLevelId + 1);
    }
    onUpdateProfile(updated);
  };

  const currentLevelData = COURSE_LEVELS.find((l) => l.id === currentLevelId) || COURSE_LEVELS[1];

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Level Selection Bar across 1-Month Syllabus */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3 text-xs">
          <span className="font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-700" />
            <span>Select Simulation Lab (Levels 1 to 8):</span>
          </span>
          <span className="font-mono text-sky-800 font-semibold">
            {currentLevelData.weekTitle}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {COURSE_LEVELS.map((lvl) => {
            const isSelected = lvl.id === currentLevelId;
            const isUnlocked = (profile.unlockedLevels || [1]).includes(lvl.id);

            return (
              <button
                key={lvl.id}
                onClick={() => setCurrentLevelId(lvl.id)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[68px] ${
                  isSelected
                    ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300 shadow-2xs font-bold'
                    : 'bg-[#FAF8F5] border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`text-xs font-mono ${isSelected ? 'text-sky-950 font-extrabold' : 'text-slate-700'}`}>
                    Level {lvl.id}
                  </span>
                  {isUnlocked && <span className="text-[10px] text-emerald-600 font-bold">✓</span>}
                </div>
                <span className="text-[10px] text-slate-600 line-clamp-2 leading-tight mt-1">
                  {lvl.title.replace(/^Level \d+: /, '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Level Header with Video Explainer Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 mb-1">
            <span>Level {currentLevelData.id} of 8</span>
            <span aria-hidden="true">·</span>
            <span>Reward: +{currentLevelData.xpReward} XP</span>
            <span aria-hidden="true">·</span>
            <span>Duration: ~{currentLevelData.durationMinutes} min</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            {currentLevelData.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
            {currentLevelData.longDesc}
          </p>
        </div>

        {/* Video & Notes Button for this Level */}
        <button
          onClick={() => setShowVideoExplainer(!showVideoExplainer)}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shrink-0 shadow-2xs ${
            showVideoExplainer
              ? 'bg-sky-800 text-white'
              : 'bg-white border border-[#D5C8AF] hover:bg-slate-50 text-slate-800'
          }`}
        >
          <Video className="w-4 h-4 text-sky-600" />
          <span>{showVideoExplainer ? 'Close Lesson Lecture & Notes' : `Watch L${currentLevelId} Video & Notes`}</span>
        </button>
      </div>

      {/* Video Explainer & Handwritten Notes Dropdown */}
      {showVideoExplainer && (
        <div className="animate-fadeIn">
          <VideoExplainerSection
            levelId={currentLevelId}
            profile={profile}
            onSelectLevel={(lvl) => setCurrentLevelId(lvl)}
          />
        </div>
      )}

      {/* Mandated Slide 5 Label */}
      <div className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sky-900">Ideal simulation result:</span>
          <span>Single-qubit quantum mathematical statevector engine with animated electron trajectory.</span>
        </div>
        <span className="font-mono text-slate-500 hidden sm:inline">Offline Quantum Engine</span>
      </div>

      {/* Feature: Live Animated Quantum Wire with Circle Electron Flow */}
      <AnimatedQuantumWire
        circuit={circuit}
        onRemoveGate={handleRemoveGate}
        onClearCircuit={handleClearCircuit}
        maxSlots={6}
        interactive={true}
        isSimulating={isRunning}
        onSimulationComplete={() => setIsRunning(false)}
      />

      {/* Gate Palette (H, X, Z, S, Measure) & Run Action */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <span>Available Quantum Gates (Click to Add to Wire)</span>
          </span>
          {circuit.length > 0 && (
            <button
              onClick={handleClearCircuit}
              className="text-xs text-rose-600 hover:text-rose-700 cursor-pointer font-semibold underline"
            >
              Clear Wire
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {AVAILABLE_GATES.map((g) => (
            <button
              key={g.id}
              disabled={circuit.length >= 6}
              onClick={() => handleAddGate(g.type)}
              className="bg-[#FAF8F5] border border-[#E8DFC9] hover:border-sky-400 hover:bg-sky-50/50 p-3 rounded-xl text-left transition-all cursor-pointer group disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-white border border-[#E0D5BE] text-slate-900 font-mono font-extrabold text-sm flex items-center justify-center group-hover:border-sky-400 shadow-2xs">
                    {g.symbol}
                  </span>
                  <span className="font-bold text-xs text-slate-900">{g.name}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">{g.description}</p>
            </button>
          ))}
        </div>

        {/* Repeat-Run Shots Selector & Electron Traversal Run Action */}
        <div className="pt-4 border-t border-[#F0E8DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Repeat Shots:</span>
            {[1, 10, 100, 1000].map((num) => (
              <button
                key={num}
                onClick={() => setShots(num)}
                className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-mono font-bold rounded-lg border transition-colors cursor-pointer ${
                  shots === num
                    ? 'bg-sky-800 border-sky-900 text-white shadow-2xs'
                    : 'bg-[#FAF8F5] border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {num === 1 ? '1 Shot' : `${num} Runs`}
              </button>
            ))}
          </div>

          <button
            onClick={handleFireElectronSimulation}
            disabled={isRunning}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-bold transition-all cursor-pointer shadow-md active:scale-98 ${
              isRunning
                ? 'bg-cyan-700 text-white animate-pulse'
                : 'bg-[#0071e3] hover:bg-[#0077ed] text-white hover:shadow-lg'
            }`}
          >
            <Zap className={`w-4 h-4 fill-current ${isRunning ? 'animate-bounce text-cyan-200' : 'text-amber-300'}`} />
            <span>{isRunning ? 'Electron Flowing Through Wire...' : 'Run Simulation & Flow Electron'}</span>
          </button>
        </div>
      </div>

      {/* Measurement Distribution Bars */}
      {result && (
        <div className="bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0E8DC] pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Measurement Outcome Histogram ({shots} Shots)
              </h3>
              <p className="text-xs text-slate-500">
                Shows empirical collapse frequency across {shots} experimental runs
              </p>
            </div>
            <span className="text-xs text-slate-700 font-mono bg-[#FAF8F5] px-3 py-1 rounded-lg border border-[#E2D8C6]">
              Theoretical: |0⟩ = {Math.round(result.theoreticalProb0 * 100)}% · |1⟩ = {Math.round(result.theoreticalProb1 * 100)}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Outcome 0 */}
            <div className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-sky-900 font-bold">Outcome |0⟩</span>
                <span className="text-slate-800 font-bold">
                  {result.count0} / {shots} ({result.percent0}%)
                </span>
              </div>
              <div className="h-6 bg-slate-200 rounded-lg overflow-hidden relative">
                <div
                  className="h-full bg-sky-600 transition-all duration-500 rounded-lg"
                  style={{ width: `${result.percent0}%` }}
                />
              </div>
            </div>

            {/* Outcome 1 */}
            <div className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-indigo-900 font-bold">Outcome |1⟩</span>
                <span className="text-slate-800 font-bold">
                  {result.count1} / {shots} ({result.percent1}%)
                </span>
              </div>
              <div className="h-6 bg-slate-200 rounded-lg overflow-hidden relative">
                <div
                  className="h-full bg-indigo-600 transition-all duration-500 rounded-lg"
                  style={{ width: `${result.percent1}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide 4 Mandated 3-Line Reflection Card */}
      <ReflectionCard
        level={currentLevelId}
        circuitSummary={`|0⟩ → [ ${circuit.join(' → ') || 'Empty'} ] → [ M ]`}
        shots={shots}
        onSubmit={handleSaveReflection}
        isCompleted={Boolean(profile.reflections?.some((r) => r.level === currentLevelId))}
      />
    </div>
  );
};
