/**
 * Gentle, optional Web Audio micro-feedback chimes.
 * Strictly off by default; zero external audio assets required.
 */

export type SoundCueType = 'place' | 'remove' | 'shots' | 'success' | 'undo';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (sharedAudioCtx) return sharedAudioCtx;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    sharedAudioCtx = new Ctor();
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  gainPeak: number = 0.03
) {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.01);
}

export function playUiSound(cue: SoundCueType, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  try {
    switch (cue) {
      case 'place':
        scheduleTone(ctx, 523.25, 0, 0.09, 0.028); // soft C5 marimba
        break;
      case 'remove':
        scheduleTone(ctx, 349.23, 0, 0.08, 0.022); // quiet F4 drop
        break;
      case 'undo':
        scheduleTone(ctx, 440, 0, 0.07, 0.022);
        scheduleTone(ctx, 523.25, 0.055, 0.08, 0.025);
        break;
      case 'shots':
        scheduleTone(ctx, 440, 0, 0.06, 0.02);
        scheduleTone(ctx, 554.37, 0.05, 0.06, 0.02);
        scheduleTone(ctx, 659.25, 0.1, 0.1, 0.026);
        break;
      case 'success':
        scheduleTone(ctx, 523.25, 0, 0.1, 0.028);
        scheduleTone(ctx, 659.25, 0.07, 0.1, 0.028);
        scheduleTone(ctx, 783.99, 0.14, 0.18, 0.032);
        break;
    }
  } catch {
    // Fail silently if browser blocks Web Audio
  }
}
