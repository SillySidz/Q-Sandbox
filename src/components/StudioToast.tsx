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
          ? 'bg-[#FFE7A8]/65 border-[#C7A66A] text-[#123A57]'
          : 'bg-[#A8DADC]/30 border-[#457B9D]/45 text-[#123A57]'
      }`}
    >
      {tone === 'gold' ? (
        <Sparkles className="w-3.5 h-3.5 text-[#C7A66A] shrink-0" />
      ) : (
        <CheckCircle2 className="w-3.5 h-3.5 text-[#457B9D] shrink-0" />
      )}
      <span className="leading-snug">{message}</span>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="ml-1 inline-flex items-center gap-1 min-h-[28px] px-2 py-0.5 rounded-lg bg-white hover:bg-[#123A57] text-[#123A57] hover:text-white border border-[#CFE3E2] text-[11px] font-bold transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123A57]"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
};
