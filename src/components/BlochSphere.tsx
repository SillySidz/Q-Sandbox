import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BlochVector } from '../lib/quantumEngine';
import { GlossaryConceptKey, GlossaryTooltip } from './GlossaryTooltip';

interface BlochSphereProps {
  vector: BlochVector;
  numQubits: number;
  selectedQubit: number;
  collapsePulseKey?: number;
  collapsedResultLabel?: string | null;
  showMath?: boolean;
  seenGlossaryTerms?: string[];
  onMarkGlossarySeen?: (term: GlossaryConceptKey) => void;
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
  showMath = false,
  seenGlossaryTerms = [],
  onMarkGlossarySeen,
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
      {/* Top Wire Picker + Pure/Linked Status */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-0.5 bg-[#F6FBF8] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] rounded-xl">
          {Array.from({ length: numQubits }, (_, q) => (
            <button
              key={q}
              type="button"
              onClick={() => onSelectQubit(q)}
              className={`min-h-[36px] px-2.5 py-1 text-xs font-mono rounded-lg transition-colors cursor-pointer ${
                selectedQubit === q
                  ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white font-semibold'
                  : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
              }`}
            >
              q[{q}]
            </button>
          ))}
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
            vector.isEntangled
              ? 'bg-[#FFD6BE]/60 dark:bg-[#3A221B] text-[#123A57] dark:text-[#FFD6BE] border border-[#DE8959]/50 dark:border-[#E59D73]/50'
              : 'bg-[#A8DADC]/35 dark:bg-[#193A52] text-[#123A57] dark:text-[#EBF5F7] border border-[#457B9D]/40 dark:border-[#7FD1D8]/45'
          }`}
        >
          <Sparkles className="w-3 h-3 text-[#C7A66A] dark:text-[#DFBF84]" />
          {vector.isEntangled ? (
            <GlossaryTooltip
              term="Entanglement"
              label="Mixed (Linked)"
              isFirstUseUnseen={!seenGlossaryTerms.includes('Entanglement')}
              onMarkSeen={onMarkGlossarySeen}
            />
          ) : (
            <GlossaryTooltip
              term="Bloch sphere"
              label="Pure state"
              isFirstUseUnseen={!seenGlossaryTerms.includes('Bloch sphere')}
              onMarkSeen={onMarkGlossarySeen}
            />
          )}
        </span>
      </div>

      {/* Hero Bloch Sphere Stage */}
      <div
        className={`rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8]/95 dark:bg-[#0B1826]/95 p-3 flex flex-col items-center relative transition-transform ${
          isPulsing ? 'animate-bloch-pulse border-[#457B9D] dark:border-[#7FD1D8]' : ''
        }`}
      >
        {collapsedResultLabel && (
          <div className="animate-success-pop mb-1 px-2.5 py-0.5 rounded-lg bg-[#A8DADC]/40 dark:bg-[#193A52] border border-[#457B9D]/45 dark:border-[#7FD1D8]/50 text-[11px] font-mono font-bold text-[#123A57] dark:text-[#EBF5F7]">
            Measured: {collapsedResultLabel}
          </div>
        )}

        <svg
          viewBox="0 0 240 206"
          className="w-full max-w-[210px] h-auto select-none"
          role="img"
          aria-label={`Bloch sphere for qubit ${selectedQubit} showing ${Math.round(vector.prob0 * 100)}% zero and ${Math.round(vector.prob1 * 100)}% one`}
        >
          <defs>
            <radialGradient id="qsbBlochGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <stop offset="65%" stopColor="#F6FBF8" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#A8DADC" stopOpacity="0.34" />
            </radialGradient>
            <radialGradient id="qsbBlochGradDark" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#1B3C56" stopOpacity="0.96" />
              <stop offset="65%" stopColor="#102538" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#5CBAC4" stopOpacity="0.28" />
            </radialGradient>
          </defs>

          <circle
            cx={CX}
            cy={CY}
            r={R}
            className="fill-[url(#qsbBlochGrad)] dark:fill-[url(#qsbBlochGradDark)] stroke-[#CFE3E2] dark:stroke-[#2A4964]"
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
              className="stroke-[#457B9D] dark:stroke-[#7FD1D8]"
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
              className="stroke-[#C7A66A] dark:stroke-[#DFBF84]"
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
            className="stroke-[#123A57] dark:stroke-[#7FD1D8]"
            strokeOpacity="0.28"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <line
            x1={pxPos.sx}
            y1={pxPos.sy}
            x2={pxNeg.sx}
            y2={pxNeg.sy}
            className="stroke-[#457B9D] dark:stroke-[#9CC3D5]"
            strokeOpacity="0.28"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <line
            x1={pyPos.sx}
            y1={pyPos.sy}
            x2={pyNeg.sx}
            y2={pyNeg.sy}
            className="stroke-[#457B9D] dark:stroke-[#9CC3D5]"
            strokeOpacity="0.28"
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          <circle cx={CX} cy={CY} r="2.5" className="fill-[#457B9D] dark:fill-[#7FD1D8]" />

          {/* Brief Trailing Glow on Vector Rotation */}
          {trailTip && vectorLengthPx > 2 && (
            <path
              d={`M ${trailTip.sx} ${trailTip.sy} Q ${CX} ${CY - 12} ${tip.sx} ${tip.sy}`}
              fill="none"
              className="stroke-[#A8DADC] dark:stroke-[#7FD1D8]"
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
                className="stroke-[#457B9D] dark:stroke-[#9CC3D5]"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <line
                x1={CX}
                y1={CY}
                x2={tip.sx}
                y2={tip.sy}
                className={
                  vector.isEntangled
                    ? 'stroke-[#E63946] dark:stroke-[#F26D78]'
                    : 'stroke-[#123A57] dark:stroke-[#7FD1D8]'
                }
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <circle
                cx={tip.sx}
                cy={tip.sy}
                r="5.5"
                fill={vector.isEntangled ? '#E63946' : '#C7A66A'}
                className="stroke-white dark:stroke-[#0B1826]"
                strokeWidth="1.8"
              />
            </g>
          ) : (
            <g>
              <circle cx={CX} cy={CY} r="12" fill="#E63946" fillOpacity="0.16" />
              <circle
                cx={CX}
                cy={CY}
                r="5"
                fill="#E63946"
                className="stroke-white dark:stroke-[#0B1826]"
                strokeWidth="1.5"
              />
            </g>
          )}

          <text x={p0.sx} y={p0.sy - 9} textAnchor="middle" className="fill-[#123A57] dark:fill-[#EBF5F7] text-[11px] font-mono font-bold">
            |0⟩
          </text>
          <text x={p1.sx} y={p1.sy + 15} textAnchor="middle" className="fill-[#457B9D] dark:fill-[#9CC3D5] text-[11px] font-mono font-bold">
            |1⟩
          </text>
          <text x={pxPos.sx - 10} y={pxPos.sy + 5} textAnchor="end" className="fill-[#457B9D] dark:fill-[#9CC3D5] text-[10px] font-mono">
            |+⟩
          </text>
          <text x={pxNeg.sx + 9} y={pxNeg.sy - 2} textAnchor="start" className="fill-[#457B9D] dark:fill-[#9CC3D5] text-[10px] font-mono">
            |-⟩
          </text>
          <text x={pyPos.sx + 9} y={pyPos.sy + 4} textAnchor="start" className="fill-[#457B9D] dark:fill-[#9CC3D5] text-[10px] font-mono">
            |+i⟩
          </text>
          <text x={pyNeg.sx - 9} y={pyNeg.sy + 4} textAnchor="end" className="fill-[#457B9D] dark:fill-[#9CC3D5] text-[10px] font-mono">
            |-i⟩
          </text>
        </svg>

        {/* Plain-English Odds Summary (always visible, calm) */}
        <div className="w-full pt-2 mt-1 border-t border-[#CFE3E2] dark:border-[#233D54] flex items-center justify-between px-1 text-xs font-mono tabular-nums text-[#457B9D] dark:text-[#9CC3D5]">
          <span>
            q[{selectedQubit}] · 0: <strong className="text-[#123A57] dark:text-[#EBF5F7]">{(vector.prob0 * 100).toFixed(0)}%</strong>
          </span>
          <span>
            1: <strong className="text-[#123A57] dark:text-[#EBF5F7]">{(vector.prob1 * 100).toFixed(0)}%</strong>
          </span>
        </div>

        {/* Numeric Vector Coordinates — Hidden until Show Math is toggled ON */}
        {showMath && (
          <div className="w-full pt-2 mt-2 border-t border-[#CFE3E2]/70 dark:border-[#233D54] space-y-1.5 animate-panel-enter">
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-lg bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] py-1 px-1.5 font-mono text-[11px] tabular-nums">
                <span className="text-[#457B9D] dark:text-[#9CC3D5]">x </span>
                <strong className="text-[#123A57] dark:text-[#EBF5F7]">{vector.x.toFixed(2)}</strong>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] py-1 px-1.5 font-mono text-[11px] tabular-nums">
                <span className="text-[#457B9D] dark:text-[#9CC3D5]">y </span>
                <strong className="text-[#123A57] dark:text-[#EBF5F7]">{vector.y.toFixed(2)}</strong>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] py-1 px-1.5 font-mono text-[11px] tabular-nums">
                <span className="text-[#457B9D] dark:text-[#9CC3D5]">z </span>
                <strong className="text-[#123A57] dark:text-[#EBF5F7]">{vector.z.toFixed(2)}</strong>
              </div>
            </div>
            <div className="text-[11px] font-mono text-center text-[#457B9D] dark:text-[#9CC3D5] tabular-nums">
              Bloch radius |r| = {vector.radius.toFixed(2)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
