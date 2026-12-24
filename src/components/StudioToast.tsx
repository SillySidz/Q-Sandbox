import React from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';

export type StudioToastTone = 'mint' | 'gold' | 'error';

interface StudioToastProps {
  message: string | null;
  tone?: StudioToastTone;
  actionLabel?: string;
  onAction?: () => void;
}

export const StudioToast: React.FC<StudioToastProps> = ({
  message,
  tone = 'mint',
  actionLabel,
  onAction,
}) => {
  if (!message) return null;

  const toneClasses =
    tone === 'error'
      ? 'bg-pastel-coral/25 dark:bg-pastel-coral/15 border-pastel-coral text-light-error dark:text-pastel-coral'
      : tone === 'gold'
      ? 'bg-pastel-butter/25 dark:bg-pastel-butter/15 border-pastel-butter text-light-on-surface dark:text-pastel-butter'
      : 'bg-pastel-mint/20 dark:bg-pastel-mint/15 border-pastel-mint text-light-on-surface dark:text-pastel-mint';

  return (
    <div
      key={message}
      role="status"
      aria-live="polite"
      className={`animate-success-pop inline-flex items-center gap-2 px-3 py-2 rounded-lg border font-body text-body-sm font-medium shadow-md backdrop-blur-md ${toneClasses}`}
    >
      {tone === 'error' ? (
        <AlertTriangle className="w-3.5 h-3.5 text-light-error dark:text-pastel-coral shrink-0" />
      ) : tone === 'gold' ? (
        <Sparkles className="w-3.5 h-3.5 text-light-tertiary dark:text-pastel-butter shrink-0" />
      ) : (
        <CheckCircle2 className="w-3.5 h-3.5 text-light-primary dark:text-pastel-mint shrink-0" />
      )}
      <span className="leading-snug truncate max-w-[320px]">{message}</span>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="ml-1 inline-flex items-center gap-1 min-h-[26px] px-2.5 py-0.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container hover:bg-light-primary-container hover:text-light-on-primary text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm font-bold transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
};
