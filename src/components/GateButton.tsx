import React, { useRef } from 'react';
import { GateDefinition, WorkbenchGateType } from '../lib/quantumEngine';

export interface GateTileProps {
  gate: GateDefinition;
  isSelected: boolean;
  shortcutFlash?: boolean;
  showMath?: boolean;
  onSelect: (type: WorkbenchGateType) => void;
  onQuickAppend: (type: WorkbenchGateType) => void;
  onInspectHover?: (type: WorkbenchGateType | null) => void;
}

const PASTEL_GATE_STYLES: Record<WorkbenchGateType, string> = {
  H: 'bg-pastel-butter text-on-pastel',
  X: 'bg-pastel-coral text-on-pastel',
  Y: 'bg-pastel-peach text-on-pastel',
  Z: 'bg-pastel-lilac text-on-pastel',
  S: 'bg-pastel-sky text-on-pastel',
  T: 'bg-pastel-mint text-on-pastel',
  CNOT: 'bg-pastel-mint text-on-pastel',
  M: 'bg-light-primary-container dark:bg-dark-surface-container-high text-light-on-primary dark:text-dark-on-surface',
};

export const GateTile: React.FC<GateTileProps> = ({
  gate,
  isSelected,
  shortcutFlash = false,
  showMath = false,
  onSelect,
  onQuickAppend,
  onInspectHover,
}) => {
  const tileRef = useRef<HTMLButtonElement>(null);
  const tipText = gate.plainEnglishTip;

  const handleDragStart = (e: React.DragEvent<HTMLButtonElement>) => {
    e.dataTransfer.setData('application/x-qsandbox-gate', gate.type);
    e.dataTransfer.effectAllowed = 'copy';
    if (tileRef.current && e.dataTransfer.setDragImage) {
      e.dataTransfer.setDragImage(tileRef.current, 42, 32);
    }
    onSelect(gate.type);
  };

  return (
    <button
      ref={tileRef}
      type="button"
      draggable
      aria-pressed={isSelected}
      aria-label={`${gate.name} (${gate.symbol}), shortcut ${gate.shortcutKey}: ${tipText}`}
      title={showMath ? `${gate.name} — ${tipText} (${gate.matrixHint})` : `${gate.name} — ${tipText}`}
      onDragStart={handleDragStart}
      onClick={() => onSelect(gate.type)}
      onDoubleClick={() => onQuickAppend(gate.type)}
      onMouseEnter={() => onInspectHover?.(gate.type)}
      onMouseLeave={() => onInspectHover?.(null)}
      onFocus={() => onInspectHover?.(gate.type)}
      onBlur={() => onInspectHover?.(null)}
      className={`group relative min-h-[52px] rounded-md ${PASTEL_GATE_STYLES[gate.type]} border-2 flex flex-col items-center justify-center py-1.5 px-2 transition-transform duration-state-change hover:-translate-y-0.5 cursor-grab active:cursor-grabbing ${
        isSelected
          ? 'border-light-primary dark:border-dark-on-surface ring-2 ring-pastel-mint/40'
          : 'border-transparent opacity-90 hover:opacity-100'
      } ${shortcutFlash ? 'scale-105' : ''}`}
    >
      <span className="font-mono text-mono-md leading-tight font-bold">
        {gate.type === 'CNOT' ? 'CNOT' : gate.symbol}
      </span>
      <span className="font-mono text-mono-sm opacity-75">key {gate.shortcutKey}</span>
    </button>
  );
};

export const GateButton = GateTile;
