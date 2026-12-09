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
      className={`qsb-btn-press group relative w-full min-h-[60px] flex items-center justify-between gap-2.5 px-3 py-2 rounded-2xl border text-left cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8] ${
        isSelected
          ? 'bg-[#A8DADC]/35 dark:bg-[#193A52] border-[#457B9D] dark:border-[#7FD1D8] ring-2 ring-[#A8DADC]/65 dark:ring-[#7FD1D8]/35 shadow-sm'
          : `${gate.tileBgClass} bg-white/90 dark:bg-[#0F2030]/90`
      } ${shortcutFlash ? 'scale-[1.02]' : ''}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Large Gate Glyph */}
        <span
          aria-hidden="true"
          className={`w-10 h-10 rounded-xl border flex items-center justify-center font-mono text-base font-bold shrink-0 shadow-2xs transition-transform duration-200 group-hover:scale-105 ${gate.glyphClass}`}
        >
          {gate.symbol}
        </span>

        {/* Never-Truncated Full Name + Quiet Category */}
        <div className="min-w-0">
          <div className="text-[13px] font-bold text-[#123A57] dark:text-[#EBF5F7] leading-tight whitespace-nowrap">
            {gate.name}
          </div>
          <div className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] leading-tight mt-0.5 capitalize">
            {gate.category}
          </div>
        </div>
      </div>

      {/* Keyboard Shortcut Keycap 1–8 */}
      <kbd
        aria-hidden="true"
        className={`w-6 h-6 rounded-lg border font-mono text-[11px] font-bold flex items-center justify-center shrink-0 transition-colors ${
          isSelected
            ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white border-[#123A57] dark:border-[#7FD1D8]'
            : 'bg-white/85 dark:bg-[#0B1826] text-[#457B9D] dark:text-[#9CC3D5] border-[#CFE3E2] dark:border-[#233D54] group-hover:border-[#457B9D] dark:group-hover:border-[#7FD1D8] group-hover:text-[#123A57] dark:group-hover:text-[#EBF5F7]'
        }`}
      >
        {gate.shortcutKey}
      </kbd>
    </button>
  );
};

export const GateButton = GateTile;
