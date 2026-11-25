import React from 'react';
import { BlochVector } from '../lib/quantumEngine';

interface BlochSphereSVGProps {
  vector: BlochVector;
  numQubits: number;
  selectedQubit: number;
  onSelectQubit: (qubitIndex: number) => void;
}

const CX = 120;
const CY = 104;
const R = 72;

function project3D(x: number, y: number, z: number): { sx: number; sy: number } {
  const sx = CX + (y * 0.88 - x * 0.48) * R;
  const sy = CY - z * R + (x * 0.3 + y * 0.14) * R;
  return { sx, sy };
}

export const BlochSphereSVG: React.FC<BlochSphereSVGProps> = ({
  vector,
  numQubits,
  selectedQubit,
  onSelectQubit,
}) => {
  const tip = project3D(vector.x, vector.y, vector.z);
  const p0 = project3D(0, 0, 1);
  const p1 = project3D(0, 0, -1);
  const pxPos = project3D(1, 0, 0);
  const pxNeg = project3D(-1, 0, 0);
  const pyPos = project3D(0, 1, 0);
  const pyNeg = project3D(0, -1, 0);

  const vectorLengthPx = Math.hypot(tip.sx - CX, tip.sy - CY);

  return (
    <div className="space-y-3">
      {/* Header + Qubit Inspector Selector */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-[#1D3557] tracking-tight">
            Bloch Sphere Visualizer
          </h3>
          <p className="text-[11px] text-[#3B5875]">
            Reduced state for <span className="font-mono font-semibold text-[#457B9D]">q[{selectedQubit}]</span>
          </p>
        </div>

        {/* Functional Segmented Qubit Selector */}
        <div className="flex items-center gap-1 p-0.5 bg-[#F1FAEE] border border-[#CFE3E2] rounded-lg">
          {Array.from({ length: numQubits }, (_, q) => (
            <button
              key={q}
              type="button"
              onClick={() => onSelectQubit(q)}
              className={`px-2 py-1 text-[11px] font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedQubit === q
                  ? 'bg-[#1D3557] text-white font-semibold'
                  : 'text-[#3B5875] hover:text-[#1D3557]'
              }`}
            >
              q[{q}]
            </button>
          ))}
        </div>
      </div>

      {/* 3D-style SVG Bloch Sphere Stage */}
      <div className="bg-[#F7FCF9] border border-[#CFE3E2] rounded-xl p-3 flex flex-col items-center">
        <svg
          viewBox="0 0 240 212"
          className="w-full max-w-[235px] h-auto select-none"
          role="img"
          aria-label={`Bloch sphere for qubit ${selectedQubit} at x=${vector.x}, y=${vector.y}, z=${vector.z}`}
        >
          <defs>
            <radialGradient id="blochSphereLightGrad" cx="36%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#E4F4F5" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#A8DADC" stopOpacity="0.45" />
            </radialGradient>
            <radialGradient id="tipGlowLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#457B9D" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#457B9D" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Outer sphere shell */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="url(#blochSphereLightGrad)"
            stroke="#457B9D"
            strokeOpacity="0.45"
            strokeWidth="1.25"
          />

          {/* Equatorial horizontal ellipse */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={R}
            ry={R * 0.31}
            fill="none"
            stroke="#457B9D"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Prime meridian vertical ellipse */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={R * 0.38}
            ry={R}
            fill="none"
            stroke="#A8DADC"
            strokeOpacity="0.85"
            strokeWidth="1"
            strokeDasharray="2 3"
          />

          {/* Z-axis (|0> to |1>) */}
          <line
            x1={p0.sx}
            y1={p0.sy}
            x2={p1.sx}
            y2={p1.sy}
            stroke="#1D3557"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          {/* X-axis (|+> to |->) */}
          <line
            x1={pxPos.sx}
            y1={pxPos.sy}
            x2={pxNeg.sx}
            y2={pxNeg.sy}
            stroke="#457B9D"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          {/* Y-axis (|+i> to |-i>) */}
          <line
            x1={pyPos.sx}
            y1={pyPos.sy}
            x2={pyNeg.sx}
            y2={pyNeg.sy}
            stroke="#457B9D"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          {/* Origin point */}
          <circle cx={CX} cy={CY} r="2.5" fill="#457B9D" />

          {/* State Vector Line + Tip */}
          {vectorLengthPx > 2 ? (
            <g className="transition-all duration-200 ease-out">
              {/* Projection drop-line onto equatorial plane */}
              <line
                x1={tip.sx}
                y1={tip.sy}
                x2={project3D(vector.x, vector.y, 0).sx}
                y2={project3D(vector.x, vector.y, 0).sy}
                stroke="#457B9D"
                strokeOpacity="0.45"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <line
                x1={CX}
                y1={CY}
                x2={tip.sx}
                y2={tip.sy}
                stroke={vector.isEntangled ? '#E63946' : '#1D3557'}
                strokeWidth="2.75"
                strokeLinecap="round"
              />
              <circle cx={tip.sx} cy={tip.sy} r="10" fill="url(#tipGlowLight)" />
              <circle
                cx={tip.sx}
                cy={tip.sy}
                r="4.5"
                fill={vector.isEntangled ? '#E63946' : '#457B9D'}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </g>
          ) : (
            /* Maximally entangled center point */
            <g>
              <circle cx={CX} cy={CY} r="12" fill="#E63946" fillOpacity="0.14" />
              <circle cx={CX} cy={CY} r="5" fill="#E63946" stroke="#FFFFFF" strokeWidth="1.5" />
            </g>
          )}

          {/* Axis Labels */}
          <text
            x={p0.sx}
            y={p0.sy - 10}
            textAnchor="middle"
            className="fill-[#1D3557] text-[11px] font-mono font-bold"
          >
            |0⟩
          </text>
          <text
            x={p1.sx}
            y={p1.sy + 16}
            textAnchor="middle"
            className="fill-[#457B9D] text-[11px] font-mono font-bold"
          >
            |1⟩
          </text>
          <text
            x={pxPos.sx - 12}
            y={pxPos.sy + 6}
            textAnchor="end"
            className="fill-[#3B5875] text-[10px] font-mono font-semibold"
          >
            |+⟩
          </text>
          <text
            x={pxNeg.sx + 10}
            y={pxNeg.sy - 2}
            textAnchor="start"
            className="fill-[#64829E] text-[10px] font-mono"
          >
            |-⟩
          </text>
          <text
            x={pyPos.sx + 10}
            y={pyPos.sy + 4}
            textAnchor="start"
            className="fill-[#3B5875] text-[10px] font-mono font-semibold"
          >
            |+i⟩
          </text>
          <text
            x={pyNeg.sx - 10}
            y={pyNeg.sy + 4}
            textAnchor="end"
            className="fill-[#64829E] text-[10px] font-mono"
          >
            |-i⟩
          </text>
        </svg>

        {/* Coordinate & Purity Readout */}
        <div className="w-full pt-2 mt-1 border-t border-[#CFE3E2] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
          <div className="flex items-center gap-2 text-[#1D3557]">
            <span>x:{vector.x.toFixed(2)}</span>
            <span className="text-[#8FB4B8]">·</span>
            <span>y:{vector.y.toFixed(2)}</span>
            <span className="text-[#8FB4B8]">·</span>
            <span>z:{vector.z.toFixed(2)}</span>
          </div>
          <span
            className={`font-sans text-[11px] font-semibold ${
              vector.isEntangled ? 'text-[#E63946]' : 'text-[#457B9D]'
            }`}
          >
            {vector.isEntangled
              ? `◆ Entangled (|r|=${vector.radius.toFixed(2)})`
              : `● Pure State (|r|=${vector.radius.toFixed(2)})`}
          </span>
        </div>
      </div>
    </div>
  );
};
