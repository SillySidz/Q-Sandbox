import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { BlochVector } from '../lib/quantumEngine';

interface BlochSphereProps {
  vector: BlochVector;
  numQubits: number;
  selectedQubit: number;
  collapsePulseKey?: number;
  collapsedResultLabel?: string | null;
  onSelectQubit: (qubitIndex: number) => void;
}

const CX = 120;
const CY = 104;
const R = 70;

function project3D(x: number, y: number, z: number): { sx: number; sy: number } {
  const sx = CX + (y * 0.88 - x * 0.48) * R;
  const sy = CY - z * R + (x * 0.3 + y * 0.14) * R;
  return { sx, sy };
}

export const BlochSphere: React.FC<BlochSphereProps> = ({
  vector,
  numQubits,
  selectedQubit,
  collapsePulseKey = 0,
  collapsedResultLabel = null,
  onSelectQubit,
}) => {
  const [animatedVec, setAnimatedVec] = useState({
    x: vector.x,
    y: vector.y,
    z: vector.z,
  });
  const [trailVec, setTrailVec] = useState<{ x: number; y: number; z: number } | null>(
    null
  );
  const [showMath, setShowMath] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);
  const currentRef = useRef({ x: vector.x, y: vector.y, z: vector.z });

  useEffect(() => {
    if (collapsePulseKey > 0) {
      setIsPulsing(true);
      const t = setTimeout(() => setIsPulsing(false), 500);
      return () => clearTimeout(t);
    }
  }, [collapsePulseKey]);

  useEffect(() => {
    const start = { ...currentRef.current };
    const end = { x: vector.x, y: vector.y, z: vector.z };

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      currentRef.current = end;
      setAnimatedVec(end);
      setTrailVec(null);
      return;
    }

    const moved =
      Math.abs(start.x - end.x) + Math.abs(start.y - end.y) + Math.abs(start.z - end.z) >
      0.04;
    if (moved) {
      setTrailVec(start);
    }

    const startTime = performance.now();
    const duration = 380;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Slight spring overshoot settle
      const eased =
        t < 0.78
          ? 1 - Math.pow(1 - t / 0.78, 3) * 1.03
          : 1 + Math.sin(((t - 0.78) / 0.22) * Math.PI) * 0.03 * (1 - t);
      const clampedEased = Math.min(1.04, Math.max(0, eased));

      const next = {
        x: start.x + (end.x - start.x) * clampedEased,
        y: start.y + (end.y - start.y) * clampedEased,
        z: start.z + (end.z - start.z) * clampedEased,
      };
      currentRef.current = next;
      setAnimatedVec(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = end;
        setAnimatedVec(end);
        setTimeout(() => setTrailVec(null), 160);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [vector.x, vector.y, vector.z]);

  const tip = project3D(animatedVec.x, animatedVec.y, animatedVec.z);
  const trailTip = trailVec ? project3D(trailVec.x, trailVec.y, trailVec.z) : null;
  const drop = project3D(animatedVec.x, animatedVec.y, 0);
  const p0 = project3D(0, 0, 1);
  const p1 = project3D(0, 0, -1);
  const pxPos = project3D(1, 0, 0);
  const pxNeg = project3D(-1, 0, 0);
  const pyPos = project3D(0, 1, 0);
  const pyNeg = project3D(0, -1, 0);
  const vectorLengthPx = Math.hypot(tip.sx - CX, tip.sy - CY);

  return (
    <div className="space-y-3">
      {/* Top Wire Picker + Pure/Mixed Animated State Chip */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-0.5 bg-[#F6FBF8] border border-[#CFE3E2] rounded-xl">
          {Array.from({ length: numQubits }, (_, q) => (
            <button
              key={q}
              type="button"
              onClick={() => onSelectQubit(q)}
              className={`px-2.5 py-1 text-xs font-mono rounded-lg transition-colors cursor-pointer ${
                selectedQubit === q
                  ? 'bg-[#123A57] text-white font-semibold'
                  : 'text-[#457B9D] hover:text-[#123A57]'
              }`}
            >
              q[{q}]
            </button>
          ))}
        </div>

        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
            vector.isEntangled
              ? 'bg-[#FFD6BE]/60 text-[#123A57] border border-[#DE8959]/50'
              : 'bg-[#A8DADC]/35 text-[#123A57] border border-[#457B9D]/40'
          }`}
        >
          <Sparkles className="w-3 h-3 text-[#C7A66A]" />
          <span>{vector.isEntangled ? 'Mixed state' : 'Pure state'}</span>
        </span>
      </div>

      {/* Hero Bloch Sphere Stage */}
      <div
        className={`rounded-2xl border border-[#CFE3E2] bg-[#F6FBF8]/95 p-3 flex flex-col items-center relative transition-transform ${
          isPulsing ? 'animate-bloch-pulse border-[#457B9D]' : ''
        }`}
      >
        {collapsedResultLabel && (
          <div className="animate-success-pop mb-1 px-2.5 py-0.5 rounded-lg bg-[#A8DADC]/40 border border-[#457B9D]/45 text-[11px] font-mono font-bold text-[#123A57]">
            Measured: {collapsedResultLabel}
          </div>
        )}

        <svg
          viewBox="0 0 240 206"
          className="w-full max-w-[215px] h-auto select-none"
          role="img"
          aria-label={`Bloch sphere for qubit ${selectedQubit} at x=${vector.x}, y=${vector.y}, z=${vector.z}`}
        >
          <defs>
            <radialGradient id="qsbBlochGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <stop offset="65%" stopColor="#F6FBF8" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#A8DADC" stopOpacity="0.34" />
            </radialGradient>
          </defs>

          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="url(#qsbBlochGrad)"
            stroke="#CFE3E2"
            strokeWidth="1.4"
          />

          {/* Subtle Idle Rotating Equatorial & Meridian Rings */}
          <g className="animate-orbit-slow">
            <ellipse
              cx={CX}
              cy={CY}
              rx={R}
              ry={R * 0.31}
              fill="none"
              stroke="#457B9D"
              strokeOpacity="0.34"
              strokeWidth="1.1"
              strokeDasharray="3 3"
            />
          </g>

          <g className="animate-orbit-reverse">
            <ellipse
              cx={CX}
              cy={CY}
              rx={R * 0.36}
              ry={R}
              fill="none"
              stroke="#C7A66A"
              strokeOpacity="0.38"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
          </g>

          {/* Axes */}
          <line
            x1={p0.sx}
            y1={p0.sy}
            x2={p1.sx}
            y2={p1.sy}
            stroke="#123A57"
            strokeOpacity="0.26"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <line
            x1={pxPos.sx}
            y1={pxPos.sy}
            x2={pxNeg.sx}
            y2={pxNeg.sy}
            stroke="#457B9D"
            strokeOpacity="0.26"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <line
            x1={pyPos.sx}
            y1={pyPos.sy}
            x2={pyNeg.sx}
            y2={pyNeg.sy}
            stroke="#457B9D"
            strokeOpacity="0.26"
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          <circle cx={CX} cy={CY} r="2.5" fill="#457B9D" />

          {/* Brief Trailing Glow on Vector Rotation */}
          {trailTip && vectorLengthPx > 2 && (
            <path
              d={`M ${trailTip.sx} ${trailTip.sy} Q ${CX} ${CY - 12} ${tip.sx} ${tip.sy}`}
              fill="none"
              stroke="#A8DADC"
              strokeWidth="2.5"
              strokeOpacity="0.7"
              strokeLinecap="round"
            />
          )}

          {vectorLengthPx > 2 ? (
            <g>
              <line
                x1={tip.sx}
                y1={tip.sy}
                x2={drop.sx}
                y2={drop.sy}
                stroke="#457B9D"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <line
                x1={CX}
                y1={CY}
                x2={tip.sx}
                y2={tip.sy}
                stroke={vector.isEntangled ? '#E63946' : '#123A57'}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <circle
                cx={tip.sx}
                cy={tip.sy}
                r="5.5"
                fill={vector.isEntangled ? '#E63946' : '#C7A66A'}
                stroke="#FFFFFF"
                strokeWidth="1.8"
              />
            </g>
          ) : (
            <g>
              <circle cx={CX} cy={CY} r="12" fill="#E63946" fillOpacity="0.16" />
              <circle cx={CX} cy={CY} r="5" fill="#E63946" stroke="#FFFFFF" strokeWidth="1.5" />
            </g>
          )}

          <text x={p0.sx} y={p0.sy - 9} textAnchor="middle" className="fill-[#123A57] text-[11px] font-mono font-bold">
            |0⟩
          </text>
          <text x={p1.sx} y={p1.sy + 15} textAnchor="middle" className="fill-[#457B9D] text-[11px] font-mono font-bold">
            |1⟩
          </text>
          <text x={pxPos.sx - 10} y={pxPos.sy + 5} textAnchor="end" className="fill-[#457B9D] text-[10px] font-mono">
            |+⟩
          </text>
          <text x={pxNeg.sx + 9} y={pxNeg.sy - 2} textAnchor="start" className="fill-[#457B9D] text-[10px] font-mono">
            |-⟩
          </text>
          <text x={pyPos.sx + 9} y={pyPos.sy + 4} textAnchor="start" className="fill-[#457B9D] text-[10px] font-mono">
            |+i⟩
          </text>
          <text x={pyNeg.sx - 9} y={pyNeg.sy + 4} textAnchor="end" className="fill-[#457B9D] text-[10px] font-mono">
            |-i⟩
          </text>
        </svg>

        {/* Clean Numeric Chips for x / y / z */}
        <div className="w-full pt-2.5 mt-1 border-t border-[#CFE3E2] grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-lg bg-white border border-[#CFE3E2] py-1 px-1.5 font-mono text-[11px] tabular-nums">
            <span className="text-[#457B9D]">x </span>
            <strong className="text-[#123A57]">{vector.x.toFixed(2)}</strong>
          </div>
          <div className="rounded-lg bg-white border border-[#CFE3E2] py-1 px-1.5 font-mono text-[11px] tabular-nums">
            <span className="text-[#457B9D]">y </span>
            <strong className="text-[#123A57]">{vector.y.toFixed(2)}</strong>
          </div>
          <div className="rounded-lg bg-white border border-[#CFE3E2] py-1 px-1.5 font-mono text-[11px] tabular-nums">
            <span className="text-[#457B9D]">z </span>
            <strong className="text-[#123A57]">{vector.z.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      {/* Expandable Show Math Accordion */}
      <div className="rounded-xl border border-[#CFE3E2] bg-white/85 overflow-hidden">
        <button
          type="button"
          aria-expanded={showMath}
          onClick={() => setShowMath((s) => !s)}
          className="w-full px-3.5 py-2 flex items-center justify-between text-xs font-semibold text-[#123A57] cursor-pointer hover:bg-[#F6FBF8]"
        >
          <span>Show math &amp; qubit probabilities</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#457B9D] transition-transform ${
              showMath ? 'rotate-180' : ''
            }`}
          />
        </button>
        {showMath && (
          <div className="px-3.5 pb-2.5 pt-1.5 border-t border-[#CFE3E2]/70 text-[11px] font-mono text-[#457B9D] space-y-1 animate-panel-enter tabular-nums">
            <div>
              q[{selectedQubit}] → P(|0⟩) = {(vector.prob0 * 100).toFixed(1)}% · P(|1⟩) ={' '}
              {(vector.prob1 * 100).toFixed(1)}%
            </div>
            <div>Purity radius |r| = {vector.radius.toFixed(2)}</div>
          </div>
        )}
      </div>
    </div>
  );
};
