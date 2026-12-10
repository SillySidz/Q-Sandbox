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
        className="inline-flex items-center gap-1 border-b border-dotted border-light-secondary dark:border-pastel-sky text-light-on-surface dark:text-pastel-mint hover:text-light-primary dark:hover:text-pastel-sky font-semibold cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pastel-mint"
      >
        <span>{label || term}</span>
        <HelpCircle
          className={`w-3.5 h-3.5 shrink-0 ${
            isFirstUseUnseen
              ? 'text-light-tertiary dark:text-pastel-butter'
              : 'text-light-secondary dark:text-pastel-sky'
          }`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`${term} explanation`}
          className="animate-panel-enter absolute left-0 top-full mt-2 z-50 w-64 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3 shadow-lg text-left"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-mono text-mono-sm font-bold text-light-on-surface dark:text-pastel-mint">
              {term}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={`Close ${term} tip`}
              className="p-0.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-snug">
            {entry}
          </p>
        </div>
      )}
    </span>
  );
};
