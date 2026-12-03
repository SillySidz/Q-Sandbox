import React, { useEffect, useState } from 'react';
import { MotionIntensity } from '../lib/deviceCredential';

interface MilestoneConfettiProps {
  triggerKey: number;
  motionIntensity?: MotionIntensity;
}

const PASTEL_PIECES = [
  { left: '8%', color: '#A8DADC', delay: '0ms', dx: '-18px', rot: '140deg' },
  { left: '14%', color: '#FFE7A8', delay: '40ms', dx: '12px', rot: '-120deg' },
  { left: '21%', color: '#CDEBFF', delay: '20ms', dx: '-10px', rot: '175deg' },
  { left: '28%', color: '#DCCBFF', delay: '60ms', dx: '16px', rot: '95deg' },
  { left: '35%', color: '#C7A66A', delay: '10ms', dx: '-14px', rot: '-150deg' },
  { left: '42%', color: '#A8DADC', delay: '50ms', dx: '8px', rot: '130deg' },
  { left: '49%', color: '#FFE7A8', delay: '30ms', dx: '-12px', rot: '-90deg' },
  { left: '56%', color: '#CDEBFF', delay: '70ms', dx: '14px', rot: '165deg' },
  { left: '63%', color: '#DCCBFF', delay: '25ms', dx: '-16px', rot: '-135deg' },
  { left: '70%', color: '#A8DADC', delay: '55ms', dx: '10px', rot: '110deg' },
  { left: '77%', color: '#FFE7A8', delay: '15ms', dx: '-8px', rot: '150deg' },
  { left: '84%', color: '#C7A66A', delay: '45ms', dx: '15px', rot: '-115deg' },
  { left: '91%', color: '#CDEBFF', delay: '35ms', dx: '-12px', rot: '125deg' },
];

export const MilestoneConfetti: React.FC<MilestoneConfettiProps> = ({
  triggerKey,
  motionIntensity = 'full',
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (triggerKey <= 0 || motionIntensity === 'off') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 1600);
    return () => window.clearTimeout(t);
  }, [triggerKey, motionIntensity]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden z-30"
    >
      {PASTEL_PIECES.map((piece, idx) => (
        <span
          key={idx}
          className="animate-pastel-confetti absolute top-1 w-2 h-3 rounded-xs"
          style={
            {
              left: piece.left,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              '--confetti-dx': piece.dx,
              '--confetti-rot': piece.rot,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
