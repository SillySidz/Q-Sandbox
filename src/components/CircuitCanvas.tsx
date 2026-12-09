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
      className="pointer-events-none absolute inset-y-1 left-[72px] right-1 grid grid-cols-8 gap-1.5 z-0"
    >
      {Array.from({ length: MAX_STEPS }, (_, idx) => (
        <div
          key={idx}
          className={`rounded-xl transition-all duration-300 ${
            idx === stepCursor
              ? isPlaying
                ? 'bg-[#A8DADC]/45 dark:bg-[#193A52]/80 ring-2 ring-[#457B9D]/60 dark:ring-[#7FD1D8]/70'
                : 'bg-[#A8DADC]/30 dark:bg-[#193A52]/55 ring-1 ring-[#457B9D]/45 dark:ring-[#7FD1D8]/50'
              : ''
          }`}
        />
      ))}
    </div>
  );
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
      className={`relative z-10 h-12 min-w-[44px] flex items-center justify-center rounded-xl border transition-all duration-200 ${
        isDragOver
          ? 'border-[#457B9D] dark:border-[#7FD1D8] bg-[#A8DADC]/50 dark:bg-[#193A52] scale-105 shadow-sm'
          : isFocused
          ? 'border-[#123A57]/40 dark:border-[#7FD1D8]/60 bg-white dark:bg-[#142B3E]'
          : cell || isTargetOfCnot
          ? 'border-transparent'
          : isActivePlayhead
          ? 'border-[#457B9D]/60 dark:border-[#7FD1D8]/60 bg-white/95 dark:bg-[#13283B]'
          : isSuggestedNextSlot
          ? 'animate-slot-glow bg-white/90 dark:bg-[#13283B]'
          : 'border-[#CFE3E2]/80 dark:border-[#233D54] bg-white/80 dark:bg-[#0F2030]/85 hover:border-[#457B9D] dark:hover:border-[#7FD1D8] hover:bg-[#A8DADC]/15 dark:hover:bg-[#193A52]/55'
      } ${!isStepEvaluated ? 'opacity-35' : ''}`}
    >
      {connectorStyle && (
        <div
          aria-hidden="true"
          style={connectorStyle}
          className="animate-cnot-draw absolute left-1/2 -translate-x-1/2 w-[2px] bg-[#457B9D] dark:bg-[#7FD1D8] pointer-events-none z-0 rounded-full"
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
              className="qsb-btn-press w-11 h-11 rounded-full bg-white dark:bg-[#0F2030] border-2 border-[#123A57] dark:border-[#7FD1D8] flex items-center justify-center cursor-pointer shadow-xs hover:border-[#C7A66A] dark:hover:border-[#DFBF84] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
            >
              <span className="w-3 h-3 rounded-full bg-[#123A57] dark:bg-[#7FD1D8]" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveGate(q, s);
              }}
              aria-label={`Remove CNOT at q[${q}] step ${s + 1}`}
              className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#E63946] dark:hover:text-[#F26D78] hover:border-[#E63946] dark:hover:border-[#F26D78] flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer shadow-2xs"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div
            className={`relative group z-10 ${
              rippleMatch ? 'animate-gate-ripple rounded-xl' : ''
            } ${dissolveMatch ? 'animate-gate-dissolve' : ''}`}
          >
            <button
              type="button"
              onClick={() => onRemoveGate(q, s)}
              onFocus={() => onFocusSlot(q, s)}
              aria-label={`${gateMeta?.name || cell.type} gate on q[${q}] step ${s + 1}. Click to remove.`}
              title={`Click to remove ${gateMeta?.name || cell.type}`}
              className={`qsb-btn-press w-11 h-11 rounded-xl border-2 font-mono text-sm font-bold flex items-center justify-center cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] ${
                gateMeta?.slotClass || 'border-[#123A57] dark:border-[#7FD1D8] bg-[#123A57] dark:bg-[#2F6F95] text-white'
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
          className="qsb-btn-press relative z-10 w-11 h-11 rounded-full border-2 border-[#457B9D] dark:border-[#7FD1D8] bg-[#CDEBFF]/55 dark:bg-[#193A52] text-[#123A57] dark:text-[#EBF5F7] font-mono text-base font-bold flex items-center justify-center cursor-pointer hover:border-[#C7A66A] dark:hover:border-[#DFBF84] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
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
          className="w-full h-full flex items-center justify-center text-[#94B3BC] dark:text-[#5B7D92] hover:text-[#123A57] dark:hover:text-[#7FD1D8] text-sm font-mono font-bold cursor-pointer transition-colors rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
        >
          {ghostMeta ? (
            <span
              aria-hidden="true"
              className="w-9 h-9 rounded-lg border border-dashed border-[#457B9D]/65 dark:border-[#7FD1D8]/65 bg-[#A8DADC]/20 dark:bg-[#193A52]/65 text-[#123A57]/65 dark:text-[#7FD1D8] font-mono text-xs font-bold flex items-center justify-center pointer-events-none animate-panel-enter"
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
    <div className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8]/95 dark:bg-[#0B1826]/95 p-3.5 sm:p-4 overflow-x-auto flex-1 flex flex-col justify-center">
      <div className="min-w-[490px] space-y-2.5 relative">
        {/* Step Time Axis */}
        <div className="grid grid-cols-[68px_repeat(8,minmax(44px,1fr))] items-center gap-1.5 text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
          <span className="pl-1 font-semibold">Wires</span>
          {Array.from({ length: MAX_STEPS }, (_, s) => {
            const active = stepCursor !== null && stepCursor === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onSelectStepCursor(s)}
                title={`Inspect state after step t${s + 1}`}
                className={`min-h-[32px] text-center py-1 rounded-lg transition-colors cursor-pointer tabular-nums font-semibold ${
                  active
                    ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white'
                    : 'hover:bg-white dark:hover:bg-[#13283B] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
                }`}
              >
                t{s + 1}
              </button>
            );
          })}
        </div>

        {/* Qubit Wires Stage with Playhead Overlay */}
        <div className="relative space-y-2.5 py-1">
          <Playhead stepCursor={stepCursor} isPlaying={isPlaying} />

          {Array.from({ length: numQubits }, (_, q) => {
            const wireActive = grid[q]?.some((c) => c !== null) || inspectQubit === q;
            return (
              <div
                key={q}
                className="grid grid-cols-[68px_repeat(8,minmax(44px,1fr))] items-center gap-1.5 relative"
              >
                <button
                  type="button"
                  onClick={() => onSelectInspectQubit(q)}
                  title={`Inspect q[${q}] on Bloch sphere`}
                  className={`qsb-btn-press min-h-[44px] text-left font-mono text-xs px-2.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap tabular-nums border ${
                    inspectQubit === q
                      ? 'bg-[#A8DADC]/45 dark:bg-[#193A52] border-[#457B9D] dark:border-[#7FD1D8] text-[#123A57] dark:text-[#EBF5F7] font-bold shadow-2xs'
                      : 'bg-white/75 dark:bg-[#0F2030] border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] hover:border-[#457B9D] dark:hover:border-[#7FD1D8]'
                  }`}
                >
                  q[{q}] |0⟩
                </button>

                {/* Subtle Horizontal Wire Rail */}
                <div
                  aria-hidden="true"
                  className={`absolute left-[72px] right-2 top-1/2 -translate-y-1/2 h-[2px] pointer-events-none z-0 transition-all duration-300 ${
                    wireActive ? 'bg-[#457B9D]/55 dark:bg-[#7FD1D8]/55' : 'bg-[#CFE3E2] dark:bg-[#233D54]'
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
                    const rowPitchPx = 58;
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
              </div>
            );
          })}
        </div>

        {/* Warm Empty-State Prompt */}
        {!hasAnyGates && (
          <div className="rounded-xl bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-[#123A57] dark:text-[#EBF5F7]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84] shrink-0" />
              <span>Your certificate portfolio starts with one circuit.</span>
            </div>
            <button
              type="button"
              onClick={() => onPlaceGate(0, 0, 'H')}
              className="qsb-btn-press min-h-[44px] px-3.5 py-1.5 rounded-xl bg-[#A8DADC]/40 dark:bg-[#193A52] hover:bg-[#A8DADC]/65 dark:hover:bg-[#2F6F95] border border-[#457B9D]/45 dark:border-[#7FD1D8]/50 text-xs font-bold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
            >
              Drop H on q[0]
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
