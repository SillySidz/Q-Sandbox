import React from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';

interface StudioToastProps {
  message: string | null;
  tone?: 'mint' | 'gold';
}

export const StudioToast: React.FC<StudioToastProps> = ({
  message,
  tone = 'mint',
}) => {
  if (!message) return null;

  return (
    <div
      key={message}
      role="status"
      aria-live="polite"
      className={`animate-success-pop inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-semibold shadow-xs ${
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
      <span>{message}</span>
    </div>
  );
};
