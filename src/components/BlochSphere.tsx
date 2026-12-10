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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          {Array.from({ length: numQubits }, (_, q) => (
            <button
              key={q}
              type="button"
              onClick={() => onSelectQubit(q)}
              className={`px-3 py-1 font-mono text-mono-sm rounded-full transition-colors cursor-pointer ${
                selectedQubit === q
                  ? 'bg-pastel-mint text-on-pastel font-bold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              q[{q}]
            </button>
          ))}
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-mono-sm ${
            vector.isEntangled
              ? 'bg-pastel-lilac text-on-pastel'
              : 'bg-pastel-sky text-on-pastel'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          {vector.isEntangled ? (
            <GlossaryTooltip
              term="Entanglement"
              label="Mixed (Linked)"
              isFirstUseUnseen={!seenGlossaryTerms.includes('Entanglement')}
              onMarkSeen={onMarkGlossarySeen}
              className="text-on-pastel [&_button]:text-on-pastel [&_button]:border-on-pastel/40"
            />
          ) : (
            <GlossaryTooltip
              term="Bloch sphere"
              label="Pure state"
              isFirstUseUnseen={!seenGlossaryTerms.includes('Bloch sphere')}
              onMarkSeen={onMarkGlossarySeen}
              className="text-on-pastel [&_button]:text-on-pastel [&_button]:border-on-pastel/40"
            />
          )}
        </span>
      </div>

      <div
        className={`flex flex-col sm:flex-row items-center gap-gutter-lg py-2 ${
          isPulsing ? 'animate-bloch-pulse' : ''
        }`}
      >
        <svg
          viewBox="0 0 240 206"
          className="w-48 h-44 shrink-0 select-none"
          role="img"
          aria-label={`Bloch sphere for qubit ${selectedQubit} showing ${Math.round(vector.prob0 * 100)}% zero and ${Math.round(vector.prob1 * 100)}% one`}
        >
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
            strokeWidth="1.5"
          />
          <g className="animate-orbit-slow">
            <ellipse
              cx={CX}
              cy={CY}
              rx={R}
              ry={R * 0.31}
              fill="none"
              className="stroke-pastel-sky"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          </g>
          <g className="animate-orbit-reverse">
            <ellipse
              cx={CX}
              cy={CY}
              rx={R * 0.36}
              ry={R}
              fill="none"
              className="stroke-pastel-lilac"
              strokeOpacity="0.55"
              strokeWidth="1.1"
              strokeDasharray="3 3"
            />
          </g>

          <line
            x1={p0.sx}
            y1={p0.sy}
            x2={p1.sx}
            y2={p1.sy}
            className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <line
            x1={pxPos.sx}
            y1={pxPos.sy}
            x2={pxNeg.sx}
            y2={pxNeg.sy}
            className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <line
            x1={pyPos.sx}
            y1={pyPos.sy}
            x2={pyNeg.sx}
            y2={pyNeg.sy}
            className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
            strokeDasharray="3 3"
            strokeWidth="1"
          />

          <circle cx={CX} cy={CY} r="2.5" className="fill-pastel-sky" />

          {trailTip && vectorLengthPx > 2 && (
            <path
              d={`M ${trailTip.sx} ${trailTip.sy} Q ${CX} ${CY - 12} ${tip.sx} ${tip.sy}`}
              fill="none"
              className="stroke-pastel-mint"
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
                className="stroke-light-outline dark:stroke-dark-outline"
                strokeOpacity="0.45"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <line
                x1={CX}
                y1={CY}
                x2={tip.sx}
                y2={tip.sy}
                className={vector.isEntangled ? 'stroke-pastel-coral' : 'stroke-pastel-butter'}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle
                cx={tip.sx}
                cy={tip.sy}
                r="6"
                className={vector.isEntangled ? 'fill-pastel-coral' : 'fill-pastel-butter'}
              />
            </g>
          ) : (
            <g>
              <circle cx={CX} cy={CY} r="12" className="fill-pastel-lilac/25" />
              <circle cx={CX} cy={CY} r="6" className="fill-pastel-lilac" />
            </g>
          )}

          <text
            x={p0.sx}
            y={p0.sy - 9}
            textAnchor="middle"
            className="fill-light-on-surface dark:fill-pastel-mint text-[11px] font-mono font-bold"
          >
            |0⟩
          </text>
          <text
            x={p1.sx}
            y={p1.sy + 15}
            textAnchor="middle"
            className="fill-light-on-surface-variant dark:fill-pastel-peach text-[11px] font-mono font-bold"
          >
            |1⟩
          </text>
          <text
            x={pxPos.sx - 10}
            y={pxPos.sy + 5}
            textAnchor="end"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[10px] font-mono"
          >
            |+⟩
          </text>
          <text
            x={pxNeg.sx + 9}
            y={pxNeg.sy - 2}
            textAnchor="start"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[10px] font-mono"
          >
            |-⟩
          </text>
          <text
            x={pyPos.sx + 9}
            y={pyPos.sy + 4}
            textAnchor="start"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[10px] font-mono"
          >
            |+i⟩
          </text>
          <text
            x={pyNeg.sx - 9}
            y={pyNeg.sy + 4}
            textAnchor="end"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[10px] font-mono"
          >
            |-i⟩
          </text>
        </svg>

        <div className="space-y-2.5 flex-1">
          {collapsedResultLabel && (
            <span className="inline-block font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-pastel-butter text-on-pastel">
              Measured: {collapsedResultLabel}
            </span>
          )}
          <div className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            q[{selectedQubit}] Bloch Vector
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {vector.isEntangled
              ? 'In an entangled pair, each individual Bloch arrow shrinks toward the center because neither qubit owns a separate state.'
              : `Points between |0⟩ (${(vector.prob0 * 100).toFixed(0)}%) and |1⟩ (${(vector.prob1 * 100).toFixed(0)}%).`}
          </p>

          {showMath && (
            <div className="grid grid-cols-4 gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <div>
                x <strong className="text-light-on-surface dark:text-dark-on-surface">{vector.x.toFixed(2)}</strong>
              </div>
              <div>
                y <strong className="text-light-on-surface dark:text-dark-on-surface">{vector.y.toFixed(2)}</strong>
              </div>
              <div>
                z <strong className="text-light-on-surface dark:text-dark-on-surface">{vector.z.toFixed(2)}</strong>
              </div>
              <div>
                |r| <strong className="text-light-on-surface dark:text-dark-on-surface">{vector.radius.toFixed(2)}</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
