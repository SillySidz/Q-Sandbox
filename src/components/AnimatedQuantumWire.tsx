import React, { useState, useEffect, useRef } from 'react';
import { FastForward, Pause, Play, RotateCcw, SkipForward, Sparkles, X, Zap } from 'lucide-react';
import { GateType, QubitState } from '../types/quantum';
import { applyGate } from '../lib/quantum';

interface AnimatedQuantumWireProps {
  circuit: GateType[];
  onRemoveGate?: (index: number) => void;
  onClearCircuit?: () => void;
  maxSlots?: number;
  interactive?: boolean;
  isSimulating?: boolean;
  onSimulationComplete?: () => void;
}

export const AnimatedQuantumWire: React.FC<AnimatedQuantumWireProps> = ({
  circuit,
  onRemoveGate,
  onClearCircuit,
  maxSlots = 6,
  interactive = true,
  isSimulating = false,
  onSimulationComplete,
}) => {
  // Animation state
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [collapsedValue, setCollapsedValue] = useState<0 | 1 | null>(null);

  // Smooth Circle Electron Flow State (0% to 100% position along the wire)
  const [electronPosPercent, setElectronPosPercent] = useState<number>(0);
  const [isElectronFlowing, setIsElectronFlowing] = useState<boolean>(false);
  const [activePassingGateIdx, setActivePassingGateIdx] = useState<number | null>(null);

  // Compute intermediate states
  const intermediateStates = React.useMemo(() => {
    let state: QubitState = { a: 1, b: 0, phaseDeg: 0, prob0: 1, prob1: 0 };
    const list: { step: number; state: QubitState; gate?: GateType }[] = [
      { step: 0, state: { ...state } },
    ];
    for (let i = 0; i < circuit.length; i++) {
      state = applyGate(state, circuit[i]);
      list.push({ step: i + 1, state: { ...state }, gate: circuit[i] });
    }
    return list;
  }, [circuit]);

  // Dedicated Continuous or Triggered Electron Traversal Animation
  const triggerElectronFlow = () => {
    setIsElectronFlowing(true);
    setElectronPosPercent(5);
    setActivePassingGateIdx(null);
    setCollapsedValue(null);

    const totalGates = Math.max(1, circuit.length);
    const durationMs = 1500 / playbackSpeed;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);

      // Traversal from 5% (Input |0>) to 95% (Measurement [M])
      const pos = 5 + progress * 90;
      setElectronPosPercent(pos);

      // Calculate which gate the electron is currently passing through
      if (circuit.length > 0) {
        const gateSpread = 80 / circuit.length;
        const relativePos = pos - 10;
        const currentGate = Math.floor(relativePos / gateSpread);
        if (currentGate >= 0 && currentGate < circuit.length) {
          setActivePassingGateIdx(currentGate);
          setCurrentStep(currentGate + 1);
        } else if (pos >= 90) {
          setActivePassingGateIdx(null);
          setCurrentStep(circuit.length);
        }
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Electron arrived at measurement terminal!
        setElectronPosPercent(95);
        setActivePassingGateIdx(null);
        setCurrentStep(circuit.length);
        const finalP0 = intermediateStates[intermediateStates.length - 1].state.prob0;
        setCollapsedValue(Math.random() < finalP0 ? 0 : 1);
        setIsElectronFlowing(false);
        if (onSimulationComplete) {
          onSimulationComplete();
        }
      }
    };

    requestAnimationFrame(animate);
  };

  // Trigger electron flow when isSimulating prop changes to true
  useEffect(() => {
    if (isSimulating) {
      triggerElectronFlow();
    }
  }, [isSimulating]);

  // Restart animation if circuit changes
  useEffect(() => {
    setCurrentStep(0);
    setCollapsedValue(null);
    setActivePassingGateIdx(null);
    triggerElectronFlow();
  }, [circuit]);

  const activeState = intermediateStates[Math.min(currentStep, intermediateStates.length - 1)].state;

  return (
    <div className="bg-[#FAF6F0] border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-4">
      {/* Top wire bar with controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-cyan-500 animate-ping absolute" />
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-600 relative z-10" />
          </div>
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Live Quantum Wire & Electron Flow
          </span>
          <span className="text-xs text-slate-500 font-mono">
            {circuit.length} {circuit.length === 1 ? 'Gate' : 'Gates'} in Sequence
          </span>
        </div>

        {/* Playback & Manual Flow Controls */}
        <div className="flex items-center gap-2">
          <span className="sm:hidden text-[10px] text-cyan-800 font-medium bg-cyan-50 px-2 py-0.5 rounded-full border border-cyan-200">
            Swipe wire ⇄
          </span>

          <button
            onClick={triggerElectronFlow}
            disabled={isElectronFlowing}
            className="flex items-center gap-1.5 px-3 py-1 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-2xs disabled:opacity-50"
            title="Launch an electron down the quantum wire"
          >
            <Zap className="w-3.5 h-3.5 fill-current text-cyan-200" />
            <span>{isElectronFlowing ? 'Flowing...' : 'Fire Electron'}</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs bg-white border border-[#E2D8C6] px-2 py-1 rounded-lg shadow-2xs">
            <button
              onClick={() => setPlaybackSpeed((s) => (s === 1 ? 1.75 : s === 1.75 ? 0.6 : 1))}
              className="text-[10px] font-mono font-bold text-sky-800 hover:text-sky-950 px-1 cursor-pointer"
              title="Toggle Flow Speed"
            >
              {playbackSpeed}x
            </button>
          </div>
        </div>
      </div>

      {/* The Physical Wire Canvas */}
      <div className="relative bg-white border border-[#E8DFC9] rounded-2xl p-6 min-h-[190px] flex items-center overflow-x-auto touch-pan-x shadow-inner select-none">
        {/* Baseline Copper Superconducting Circuit Line */}
        <div className="absolute left-10 right-10 top-1/2 -translate-y-1/2 h-1.5 bg-gradient-to-r from-sky-200 via-cyan-300 to-indigo-200 rounded-full z-0 shadow-inner" />

        {/* GLOWING CIRCLE ELECTRON PARTICLE FLOW */}
        <div
          className="absolute z-30 pointer-events-none transition-all duration-75 ease-linear"
          style={{
            left: `${electronPosPercent}%`,
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div className="relative flex items-center justify-center">
            {/* Outer Pulsing Glow Aura */}
            <div className="absolute w-12 h-12 rounded-full bg-cyan-400/30 animate-ping" />
            {/* Orbit Ring */}
            <div className="absolute w-9 h-9 rounded-full border-2 border-cyan-300/80 border-dashed animate-spin" />
            {/* Inner Glowing Electron Circle */}
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-300 to-sky-600 border-2 border-white shadow-[0_0_16px_rgba(6,182,212,1)] flex items-center justify-center text-[10px] font-mono font-extrabold text-white">
              e⁻
            </div>
            {/* Particle label floating above */}
            <div className="absolute -top-7 px-2 py-0.5 rounded bg-slate-900/90 text-cyan-300 text-[9px] font-mono whitespace-nowrap shadow border border-cyan-500/40">
              Qubit Particle
            </div>
          </div>
        </div>

        {/* Wire Components Grid */}
        <div className="relative z-10 flex items-center justify-between w-full min-w-[620px] gap-4">
          {/* Start State Container */}
          <div
            className={`relative flex flex-col items-center p-3 rounded-xl border transition-all duration-300 ${
              electronPosPercent < 15
                ? 'bg-cyan-50 border-cyan-400 ring-4 ring-cyan-200 shadow-md scale-105'
                : 'bg-[#FAF8F5] border-slate-200'
            }`}
          >
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Input</span>
            <span className="font-mono font-extrabold text-base text-sky-950">|0⟩</span>
            <span className="text-[9px] font-mono text-cyan-700 font-bold whitespace-nowrap mt-0.5">
              Initial State
            </span>
          </div>

          {/* Render Gate Slots */}
          {circuit.length === 0 ? (
            <div className="flex-1 text-center text-xs text-slate-400 italic">
              No gates placed. Click any gate below to add to the electron wire!
            </div>
          ) : (
            circuit.map((gateType, idx) => {
              const isElectronHere = activePassingGateIdx === idx;
              const isCurrent = currentStep === idx + 1;

              let gateColor = 'bg-sky-50 border-sky-300 text-sky-900';
              if (gateType === 'H') gateColor = 'bg-sky-100 border-sky-400 text-sky-950';
              if (gateType === 'X') gateColor = 'bg-amber-50 border-amber-400 text-amber-950';
              if (gateType === 'Z') gateColor = 'bg-purple-50 border-purple-400 text-purple-950';
              if (gateType === 'S') gateColor = 'bg-emerald-50 border-emerald-400 text-emerald-950';
              if (gateType === 'M') gateColor = 'bg-slate-100 border-slate-400 text-slate-900';

              return (
                <div key={idx} className="relative flex flex-col items-center group">
                  {/* Gate Box */}
                  <div
                    className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center font-mono font-extrabold text-xl shadow-sm transition-all duration-200 ${gateColor} ${
                      isElectronHere
                        ? 'ring-4 ring-cyan-400 scale-115 shadow-[0_0_20px_rgba(6,182,212,0.8)] -translate-y-1 bg-cyan-100'
                        : isCurrent
                        ? 'ring-2 ring-sky-300'
                        : 'opacity-85'
                    }`}
                  >
                    {gateType}
                  </div>

                  {/* Step Label */}
                  <span className="text-[10px] text-slate-500 font-medium mt-1.5 font-mono">
                    Step {idx + 1}
                  </span>

                  {/* Electron Passing Pulse Indicator */}
                  {isElectronHere && (
                    <div className="absolute -bottom-6 bg-slate-900 text-cyan-300 text-[9px] font-mono px-2 py-0.5 rounded shadow whitespace-nowrap z-20 animate-bounce">
                      Phase Rotation Applied!
                    </div>
                  )}

                  {/* Remove Button on hover */}
                  {interactive && onRemoveGate && (
                    <button
                      onClick={() => onRemoveGate(idx)}
                      title="Remove gate"
                      className="absolute -top-2 -right-2 w-4 h-4 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              );
            })
          )}

          {/* Terminal Measurement Register */}
          <div
            className={`relative flex flex-col items-center p-3 rounded-xl border transition-all duration-300 ${
              electronPosPercent >= 90
                ? 'bg-amber-100 border-amber-400 ring-4 ring-amber-300 shadow-md scale-105'
                : 'bg-[#FAF8F5] border-slate-200'
            }`}
          >
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Measurement</span>
            <span className="font-mono font-extrabold text-base text-slate-900">
              {collapsedValue !== null ? `|${collapsedValue}⟩` : `[ M ]`}
            </span>
            <span className="text-[9px] font-mono text-amber-800 font-bold whitespace-nowrap mt-0.5">
              {collapsedValue !== null ? `Collapsed to ${collapsedValue}!` : `Detector`}
            </span>
          </div>
        </div>
      </div>

      {/* Live State Breakdown Strip */}
      <div className="bg-white border border-[#E8DFC9] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="text-slate-500 font-medium font-sans">Active Statevector:</span>
          <span className="font-mono font-bold text-sky-900 bg-sky-50 px-2.5 py-1 rounded border border-sky-200">
            |ψ⟩ = {activeState.a.toFixed(2)}|0⟩ + {activeState.b.toFixed(2)}|1⟩
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="text-slate-700">
            P(|0⟩): <strong className="text-sky-800">{Math.round(activeState.prob0 * 100)}%</strong>
          </span>
          <span className="text-slate-700">
            P(|1⟩): <strong className="text-indigo-800">{Math.round(activeState.prob1 * 100)}%</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
