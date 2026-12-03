import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';

export type GlossaryConceptKey =
  | 'Superposition'
  | 'Bloch sphere'
  | 'Entanglement'
  | 'Shots'
  | 'CNOT'
  | 'Phase';

const GLOSSARY_ENTRIES: Record<GlossaryConceptKey, string> = {
  Superposition:
    'A linear blend of |0⟩ and |1⟩ amplitudes before measurement collapses the qubit to one outcome.',
  'Bloch sphere':
    'A 3D unit sphere representing a single qubit’s orientation between the North Pole |0⟩ and South Pole |1⟩.',
  Entanglement:
    'A joint quantum state across wires where individual qubits no longer have independent outcomes.',
  Shots:
    'Repeatedly preparing and measuring a circuit (e.g., 1,000 runs) to sample real outcome statistics.',
  CNOT:
    'A controlled two-qubit gate that flips the target wire (⊕) only when the control wire (●) is |1⟩.',
  Phase:
    'Rotation around the Z axis inside the equator; invisible to direct 0/1 counts until waves recombine.',
};

interface GlossaryTooltipProps {
  term: GlossaryConceptKey;
  label?: string;
  isFirstUseUnseen?: boolean;
  onMarkSeen?: (term: GlossaryConceptKey) => void;
  className?: string;
}

export const GlossaryTooltip: React.FC<GlossaryTooltipProps> = ({
  term,
  label,
  isFirstUseUnseen = false,
  onMarkSeen,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const entry = GLOSSARY_ENTRIES[term];

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next && isFirstUseUnseen && onMarkSeen) {
      onMarkSeen(term);
    }
  };

  return (
    <span ref={rootRef} className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-label={`What is ${term}?`}
        className="inline-flex items-center gap-1 border-b border-dotted border-[#457B9D]/70 text-[#123A57] hover:text-[#457B9D] font-semibold cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57]"
      >
        <span>{label || term}</span>
        <HelpCircle
          className={`w-3 h-3 shrink-0 ${
            isFirstUseUnseen ? 'text-[#C7A66A]' : 'text-[#457B9D]/80'
          }`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`${term} explanation`}
          className="animate-panel-enter absolute left-0 top-full mt-1.5 z-50 w-64 rounded-xl bg-white border border-[#CFE3E2] p-3 shadow-lg text-left"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-mono font-bold text-[#123A57]">
              {term}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={`Close ${term} tip`}
              className="p-0.5 rounded text-[#457B9D] hover:text-[#123A57] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-[#457B9D] leading-snug">
            {entry}
          </p>
        </div>
      )}
    </span>
  );
};
