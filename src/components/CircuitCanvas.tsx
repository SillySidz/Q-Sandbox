import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import {
  CircuitGrid,
  MAX_STEPS,
  WORKBENCH_GATES,
  WorkbenchGateType,
} from '../lib/quantumEngine';

export interface PlayheadProps {
  stepCursor: number | null;
  isPlaying: boolean;
}

export const Playhead: React.FC<PlayheadProps> = ({ stepCursor, isPlaying }) => {
  if (stepCursor === null || stepCursor < 0 || stepCursor >= MAX_STEPS) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-1 left-[64px] right-12 grid grid-cols-8 gap-2 z-0"
    >
      {Array.from({ length: MAX_STEPS }, (_, idx) => (
        <div
          key={idx}
          className={`rounded-md transition-all duration-300 ${
            idx === stepCursor
              ? isPlaying
                ? 'bg-pastel-mint/25 ring-2 ring-pastel-mint/60'
                : 'bg-pastel-sky/20 ring-1 ring-pastel-sky/50'
              : ''
          }`}
        />
      ))}
    </div>
  );
};

const GATE_CANVAS_COLORS: Record<WorkbenchGateType, string> = {
  H: 'bg-pastel-butter text-on-pastel border-pastel-butter',
  X: 'bg-pastel-coral text-on-pastel border-pastel-coral',
  Y: 'bg-pastel-peach text-on-pastel border-pastel-peach',
  Z: 'bg-pastel-lilac text-on-pastel border-pastel-lilac',
  S: 'bg-pastel-sky text-on-pastel border-pastel-sky',
  T: 'bg-pastel-mint text-on-pastel border-pastel-mint',
  CNOT: 'bg-pastel-sky text-on-pastel border-pastel-sky',
  M: 'bg-light-primary-container dark:bg-dark-surface-container-high text-light-on-primary dark:text-dark-on-surface border-light-outline dark:border-dark-outline',
};

export interface GateSlotProps {
  q: number;
  s: number;
  cell: { type: WorkbenchGateType; targetQubit?: number } | null | undefined;
  cnotControlRow: number;
  isTargetOfCnot: boolean;
  isStepEvaluated: boolean;
  isActivePlayhead: boolean;
  isSuggestedNextSlot: boolean;
  previewGateType: WorkbenchGateType | null;
  isDragOver: boolean;
  isFocused: boolean;
  rippleMatch: boolean;
  dissolveMatch: boolean;
  connectorStyle?: React.CSSProperties;
  selectedGate: WorkbenchGateType;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onPlaceGate: (q: number, s: number, gateType: WorkbenchGateType) => void;
  onRemoveGate: (q: number, s: number) => void;
  onCycleCnotTarget: (q: number, s: number) => void;
  onFocusSlot: (q: number, s: number) => void;
}

export const GateSlot: React.FC<GateSlotProps> = ({
  q,
  s,
  cell,
  cnotControlRow,
  isTargetOfCnot,
  isStepEvaluated,
  isActivePlayhead,
  isSuggestedNextSlot,
  previewGateType,
  isDragOver,
  isFocused,
  rippleMatch,
  dissolveMatch,
  connectorStyle,
  selectedGate,
  onDragOver,
  onDragLeave,
  onDrop,
  onPlaceGate,
  onRemoveGate,
  onCycleCnotTarget,
  onFocusSlot,
}) => {
  const [slotHover, setSlotHover] = useState(false);

  const gateMeta = cell
    ? WORKBENCH_GATES.find((g) => g.type === cell.type)
    : undefined;

  const ghostGate = !cell && !isTargetOfCnot ? previewGateType || (slotHover ? selectedGate : null) : null;
  const ghostMeta = ghostGate
    ? WORKBENCH_GATES.find((g) => g.type === ghostGate)
    : undefined;

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onMouseEnter={() => setSlotHover(true)}
      onMouseLeave={() => setSlotHover(false)}
      className={`relative z-10 h-11 min-w-[40px] flex items-center justify-center rounded-md transition-all duration-200 ${
        isDragOver
          ? 'bg-pastel-mint/35 border border-pastel-mint scale-105'
          : isFocused && !cell && !isTargetOfCnot
          ? 'border border-dashed border-pastel-sky bg-light-surface-container-low dark:bg-dark-surface-container'
          : isActivePlayhead && !cell && !isTargetOfCnot
          ? 'border border-pastel-butter bg-pastel-butter/15'
          : isSuggestedNextSlot && !cell && !isTargetOfCnot
          ? 'border border-dashed border-pastel-mint/70 bg-pastel-mint/10'
          : ''
      } ${!isStepEvaluated ? 'opacity-35' : ''}`}
    >
      {connectorStyle && (
        <div
          aria-hidden="true"
          style={connectorStyle}
          className="animate-cnot-draw absolute left-1/2 -translate-x-1/2 w-[2px] bg-pastel-sky pointer-events-none z-0 rounded-full"
        />
      )}

      {cell ? (
        cell.type === 'CNOT' ? (
          <div
            className={`relative group z-10 flex items-center justify-center ${
              rippleMatch ? 'animate-gate-ripple rounded-full' : ''
            } ${dissolveMatch ? 'animate-gate-dissolve' : ''}`}
          >
            <button
              type="button"
              onClick={() => {
                onFocusSlot(q, s);
                onCycleCnotTarget(q, s);
              }}
              onFocus={() => onFocusSlot(q, s)}
              aria-label={`CNOT control on q[${q}] targeting q[${cell.targetQubit ?? 0}]. Click to retarget wire.`}
              title="Click ● or ⊕ to cycle target wire"
              className="w-9 h-9 rounded-full border-2 border-pastel-sky bg-light-surface dark:bg-dark-surface flex items-center justify-center cursor-pointer shadow-xs hover:scale-105 transition-transform"
            >
              <span className="w-3 h-3 rounded-full bg-pastel-sky" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveGate(q, s);
              }}
              aria-label={`Remove CNOT at q[${q}] step ${s + 1}`}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-pastel-coral flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div
            className={`relative group z-10 ${
              rippleMatch ? 'animate-gate-ripple rounded-md' : ''
            } ${dissolveMatch ? 'animate-gate-dissolve' : ''}`}
          >
            <button
              type="button"
              onClick={() => onRemoveGate(q, s)}
              onFocus={() => onFocusSlot(q, s)}
              aria-label={`${gateMeta?.name || cell.type} gate on q[${q}] step ${s + 1}. Click to remove.`}
              title={`Click to remove ${gateMeta?.name || cell.type}`}
              className={`w-10 h-9 rounded-md border font-mono text-mono-md font-bold flex items-center justify-center cursor-pointer shadow-xs hover:opacity-90 active:scale-95 transition-transform ${
                GATE_CANVAS_COLORS[cell.type]
              }`}
            >
              {cell.type}
            </button>
          </div>
        )
      ) : isTargetOfCnot ? (
        <button
          type="button"
          onClick={() => {
            onFocusSlot(q, s);
            onCycleCnotTarget(cnotControlRow, s);
          }}
          onFocus={() => onFocusSlot(q, s)}
          aria-label={`CNOT target on q[${q}]. Click to cycle target wire.`}
          title="Click to cycle target wire"
          className="relative z-10 w-9 h-9 rounded-full border-2 border-pastel-lilac bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-pastel-lilac font-mono text-base font-bold flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
        >
          ⊕
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            onFocusSlot(q, s);
            onPlaceGate(q, s, selectedGate);
          }}
          onFocus={() => onFocusSlot(q, s)}
          aria-label={`Place ${selectedGate} on q[${q}] step ${s + 1}`}
          className="w-9 h-9 rounded-full border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface hover:border-pastel-mint flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-pastel-mint font-mono text-mono-sm cursor-pointer transition-colors"
        >
          {ghostMeta ? (
            <span
              aria-hidden="true"
              className="font-mono text-xs font-bold opacity-75 pointer-events-none"
            >
              {ghostMeta.symbol}
            </span>
          ) : (
            '+'
          )}
        </button>
      )}
    </div>
  );
};

interface CircuitCanvasProps {
  numQubits: number;
  grid: CircuitGrid;
  inspectQubit: number;
  selectedGate: WorkbenchGateType;
  hoveredGate?: WorkbenchGateType | null;
  suggestedNextSlot?: { q: number; s: number } | null;
  stepCursor: number | null;
  isPlaying: boolean;
  lastRippleKey: string | null;
  dissolvingKey: string | null;
  focusedSlot: { q: number; s: number } | null;
  onFocusSlot: (q: number, s: number) => void;
  onSelectInspectQubit: (q: number) => void;
  onSelectStepCursor: (step: number) => void;
  onPlaceGate: (q: number, s: number, gateType: WorkbenchGateType) => void;
  onRemoveGate: (q: number, s: number) => void;
  onCycleCnotTarget: (q: number, s: number) => void;
}

export const CircuitCanvas: React.FC<CircuitCanvasProps> = ({
  numQubits,
  grid,
  inspectQubit,
  selectedGate,
  hoveredGate = null,
  suggestedNextSlot = null,
  stepCursor,
  isPlaying,
  lastRippleKey,
  dissolvingKey,
  focusedSlot,
  onFocusSlot,
  onSelectInspectQubit,
  onSelectStepCursor,
  onPlaceGate,
  onRemoveGate,
  onCycleCnotTarget,
}) => {
  const [dragTargetCell, setDragTargetCell] = useState<{ q: number; s: number } | null>(
    null
  );

  const hasAnyGates = grid.some((row) => row.some((cell) => cell !== null));

  return (
    <div className="border-y border-light-outline-variant dark:border-dark-outline-variant py-2.5 overflow-x-auto flex-1 flex flex-col justify-center">
      <div className="min-w-[540px] space-y-2 relative">
        {/* Step Time Axis */}
        <div className="grid grid-cols-[60px_repeat(8,minmax(40px,1fr))_48px] items-center gap-2 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="pl-1">Wires</span>
          {Array.from({ length: MAX_STEPS }, (_, s) => {
            const active = stepCursor !== null && stepCursor === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onSelectStepCursor(s)}
                title={`Inspect state after step t${s + 1}`}
                className={`min-h-[28px] text-center py-0.5 rounded-full transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-pastel-mint text-on-pastel font-bold'
                    : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                t{s + 1}
              </button>
            );
          })}
          <span className="text-right font-mono text-mono-sm">P(1)</span>
        </div>

        {/* Qubit Wires Stage with Playhead Overlay */}
        <div className="relative space-y-3 py-1">
          <Playhead stepCursor={stepCursor} isPlaying={isPlaying} />

          {Array.from({ length: numQubits }, (_, q) => {
            const wireActive = grid[q]?.some((c) => c !== null) || inspectQubit === q;
            return (
              <div
                key={q}
                className="grid grid-cols-[60px_repeat(8,minmax(40px,1fr))_48px] items-center gap-2 relative"
              >
                <button
                  type="button"
                  onClick={() => onSelectInspectQubit(q)}
                  title={`Inspect q[${q}] on Bloch sphere`}
                  className={`min-h-[38px] text-left font-mono text-mono-md px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap tabular-nums border ${
                    inspectQubit === q
                      ? 'bg-pastel-mint/20 dark:bg-pastel-mint/15 border-pastel-mint text-light-on-surface dark:text-pastel-mint font-bold'
                      : 'border-transparent text-light-on-surface-variant dark:text-pastel-sky hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  q[{q}]
                </button>

                {/* Open Horizontal Wire Rail */}
                <div
                  aria-hidden="true"
                  className={`absolute left-[64px] right-[52px] top-1/2 -translate-y-1/2 h-px pointer-events-none z-0 transition-all duration-300 ${
                    wireActive
                      ? 'bg-light-outline dark:bg-pastel-mint/45'
                      : 'bg-light-outline-variant dark:bg-dark-outline-variant'
                  }`}
                />

                {Array.from({ length: MAX_STEPS }, (_, s) => {
                  const cell = grid[q]?.[s];
                  const cnotControlRow = grid.findIndex(
                    (row, rIdx) =>
                      rIdx !== q && row[s]?.type === 'CNOT' && row[s]?.targetQubit === q
                  );
                  const isTargetOfCnot = cnotControlRow >= 0;
                  const isStepEvaluated = stepCursor === null || s <= stepCursor;
                  const isActivePlayhead = stepCursor !== null && stepCursor === s;
                  const isDragOver = dragTargetCell?.q === q && dragTargetCell?.s === s;
                  const isFocused = focusedSlot?.q === q && focusedSlot?.s === s;
                  const isSuggestedNextSlot =
                    !cell &&
                    !isTargetOfCnot &&
                    suggestedNextSlot?.q === q &&
                    suggestedNextSlot?.s === s;
                  const previewGateType =
                    hoveredGate && isSuggestedNextSlot ? hoveredGate : null;
                  const rippleMatch = lastRippleKey === `${q}-${s}`;
                  const dissolveMatch = dissolvingKey === `${q}-${s}`;

                  let connectorStyle: React.CSSProperties | undefined;
                  if (cell?.type === 'CNOT' && cell.targetQubit !== undefined) {
                    const deltaRows = cell.targetQubit - q;
                    const rowPitchPx = 56;
                    if (deltaRows > 0) {
                      connectorStyle = {
                        top: '50%',
                        height: `${deltaRows * rowPitchPx}px`,
                      };
                    } else if (deltaRows < 0) {
                      connectorStyle = {
                        bottom: '50%',
                        height: `${Math.abs(deltaRows) * rowPitchPx}px`,
                      };
                    }
                  }

                  return (
                    <GateSlot
                      key={s}
                      q={q}
                      s={s}
                      cell={cell}
                      cnotControlRow={cnotControlRow}
                      isTargetOfCnot={isTargetOfCnot}
                      isStepEvaluated={isStepEvaluated}
                      isActivePlayhead={isActivePlayhead}
                      isSuggestedNextSlot={isSuggestedNextSlot}
                      previewGateType={previewGateType}
                      isDragOver={isDragOver}
                      isFocused={isFocused}
                      rippleMatch={rippleMatch}
                      dissolveMatch={dissolveMatch}
                      connectorStyle={connectorStyle}
                      selectedGate={selectedGate}
                      onFocusSlot={onFocusSlot}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'copy';
                        if (dragTargetCell?.q !== q || dragTargetCell?.s !== s) {
                          setDragTargetCell({ q, s });
                        }
                      }}
                      onDragLeave={() => {
                        if (dragTargetCell?.q === q && dragTargetCell?.s === s) {
                          setDragTargetCell(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragTargetCell(null);
                        const dropped = e.dataTransfer.getData(
                          'application/x-qsandbox-gate'
                        ) as WorkbenchGateType;
                        if (dropped) {
                          onFocusSlot(q, s);
                          onPlaceGate(q, s, dropped);
                        }
                      }}
                      onPlaceGate={onPlaceGate}
                      onRemoveGate={onRemoveGate}
                      onCycleCnotTarget={onCycleCnotTarget}
                    />
                  );
                })}

                <span className="text-right font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {grid[q]?.some((c) => c !== null) ? 'live' : '0%'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Empty-State Quick Action */}
        {!hasAnyGates && (
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-light-tertiary dark:text-pastel-butter shrink-0" />
              <span>Your certificate portfolio starts with one circuit.</span>
            </div>
            <button
              type="button"
              onClick={() => onPlaceGate(0, 0, 'H')}
              className="min-h-[36px] px-4 py-1.5 rounded-full bg-pastel-mint text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer"
            >
              Drop H on q[0]
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
