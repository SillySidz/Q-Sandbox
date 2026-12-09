import React from 'react';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';

interface StudioToastProps {
  message: string | null;
  tone?: 'mint' | 'gold';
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

  return (
    <div
      key={message}
      role="status"
      aria-live="polite"
      className={`animate-success-pop inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-xs ${
        tone === 'gold'
          ? 'bg-[#FFE7A8]/65 dark:bg-[#3A2E14]/80 border-[#C7A66A] dark:border-[#DFBF84] text-[#123A57] dark:text-[#FFE7A8]'
          : 'bg-[#A8DADC]/30 dark:bg-[#193A52]/80 border-[#457B9D]/45 dark:border-[#7FD1D8]/50 text-[#123A57] dark:text-[#EBF5F7]'
      }`}
    >
      {tone === 'gold' ? (
        <Sparkles className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84] shrink-0" />
      ) : (
        <CheckCircle2 className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
      )}
      <span className="leading-snug">{message}</span>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="ml-1 inline-flex items-center gap-1 min-h-[28px] px-2 py-0.5 rounded-lg bg-white dark:bg-[#0F2030] hover:bg-[#123A57] dark:hover:bg-[#2F6F95] text-[#123A57] dark:text-[#EBF5F7] hover:text-white border border-[#CFE3E2] dark:border-[#233D54] text-[11px] font-bold transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57] dark:focus-visible:ring-[#7FD1D8]"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
};
