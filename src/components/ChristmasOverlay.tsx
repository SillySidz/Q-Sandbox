/**
 * Temporary Christmas seasonal overlay (snowfall, subtle twinkling lights,
 * and an interactive non-obstructing Santa & reindeer sleigh flyby).
 *
 * To remove after the holidays: delete this file, remove <ChristmasOverlay />
 * from src/App.tsx, and remove the "Temporary Christmas Seasonal Animations"
 * block at the bottom of src/index.css.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Snowflake } from 'lucide-react';

interface SnowflakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  opacity: number;
  isStar: boolean;
}

interface BurstParticle {
  id: string;
  dx: number;
  dy: number;
  rot: number;
  color: string;
  size: number;
  shape: 'ribbon' | 'star' | 'dot' | 'flake';
  durationMs: number;
}

interface ConfettiBurst {
  id: number;
  x: number;
  y: number;
  label: string;
  particles: BurstParticle[];
}

const LIGHT_COLORS = ['#FFB3BA', '#FFE7A8', '#A8DADC', '#CDEBFF'];
const CONFETTI_COLORS = [
  '#FF5A6A',
  '#FFE7A8',
  '#A8DADC',
  '#CDEBFF',
  '#FFB3BA',
  '#DCCBFF',
  '#FFD6BE',
  '#56B870',
];
const CHEER_MESSAGES = [
  'Ho Ho Ho! ✨',
  'Merry Christmas! 🎄',
  'Quantum Cheer! ❄',
  'Jingle Qubits! 🔔',
];

function buildSnowflakes(): SnowflakeSpec[] {
  return Array.from({ length: 26 }, (_, i) => {
    const seed = (i * 37 + 13) % 100;
    const seed2 = (i * 53 + 29) % 100;
    return {
      id: i,
      leftPct: (i * 3.85 + (seed % 7) * 0.45) % 100,
      sizePx: i % 5 === 0 ? 10 : 4 + (seed % 5),
      durationSec: 11 + (seed % 10) + (seed2 % 5) * 0.35,
      delaySec: -((seed2 * 0.18) % 16),
      driftPx: (i % 2 === 0 ? 1 : -1) * (14 + (seed % 22)),
      opacity: i % 4 === 0 ? 0.72 : 0.42 + (seed % 28) * 0.01,
      isStar: i % 8 === 0,
    };
  });
}

function createFestiveBurst(x: number, y: number, id: number): ConfettiBurst {
  const shapes: BurstParticle['shape'][] = ['ribbon', 'star', 'dot', 'flake'];
  const particles: BurstParticle[] = Array.from({ length: 26 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25;
    const speed = 55 + Math.random() * 115;
    return {
      id: `${id}-${i}`,
      dx: Math.round(Math.cos(angle) * speed),
      dy: Math.round(Math.sin(angle) * speed - 42),
      rot: Math.round((Math.random() - 0.5) * 520),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: 6 + (i % 4) * 2.5,
      shape: shapes[i % shapes.length],
      durationMs: 950 + Math.round(Math.random() * 550),
    };
  });

  return {
    id,
    x,
    y,
    label: CHEER_MESSAGES[id % CHEER_MESSAGES.length],
    particles,
  };
}

function playSleighBellChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [1046.5, 1318.5, 1568.0]; // C6 - E6 - G6 sparkle chord
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.001, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.055 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.45);
    });
    window.setTimeout(() => ctx.close().catch(() => {}), 900);
  } catch {
    // Ignore if audio context is blocked
  }
}

export const ChristmasOverlay: React.FC = () => {
  const [enabled, setEnabled] = useState(true);
  const [bursts, setBursts] = useState<ConfettiBurst[]>([]);
  const [sleighHopKey, setSleighHopKey] = useState(0);
  const [caughtCount, setCaughtCount] = useState(0);
  const burstSeqRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const flakes = useMemo(() => buildSnowflakes(), []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const triggerBurst = useCallback(
    (x: number, y: number) => {
      burstSeqRef.current += 1;
      const burstId = burstSeqRef.current;
      const burst = createFestiveBurst(x, y, burstId);
      setBursts((prev) => [...prev.slice(-3), burst]);
      setSleighHopKey((k) => k + 1);
      setCaughtCount((c) => c + 1);
      playSleighBellChime();

      const timer = window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== burstId));
      }, 1700);
      timersRef.current.push(timer);
    },
    []
  );

  const handleSleighClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;
      triggerBurst(x, y);
    },
    [triggerBurst]
  );

  return (
    <>
      {enabled && (
        <div
          aria-hidden="false"
          className="fixed inset-0 pointer-events-none z-20 overflow-hidden select-none qsb-christmas-layer"
        >
          {/* Delicate Twinkling String Lights along very top edge */}
          <div
            aria-hidden="true"
            className="fixed top-0 inset-x-0 h-3.5 flex items-start justify-around px-2 z-50 pointer-events-none"
          >
            <svg
              className="absolute top-0 inset-x-0 w-full h-3 text-light-outline-variant/50 dark:text-dark-outline-variant/60"
              preserveAspectRatio="none"
              viewBox="0 0 1000 16"
            >
              <path
                d="M0,2 Q125,14 250,2 T500,2 T750,2 T1000,2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>
            {Array.from({ length: 18 }, (_, i) => {
              const color = LIGHT_COLORS[i % LIGHT_COLORS.length];
              const yOffset = i % 2 === 0 ? 'mt-[2px]' : 'mt-[5px]';
              return (
                <span
                  key={i}
                  className={`relative block w-1.5 h-1.5 rounded-full qsb-christmas-bulb ${yOffset}`}
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 0 7px 1.5px ${color}`,
                    animationDelay: `${(i * 0.31).toFixed(2)}s`,
                    animationDuration: `${2.1 + (i % 4) * 0.45}s`,
                  }}
                />
              );
            })}
          </div>

          {/* Gentle Snowfall */}
          {flakes.map((flake) =>
            flake.isStar ? (
              <span
                key={flake.id}
                aria-hidden="true"
                className="absolute -top-6 qsb-snowflake text-[#5C89B5] dark:text-[#CDEBFF]"
                style={
                  {
                    left: `${flake.leftPct.toFixed(2)}%`,
                    fontSize: `${flake.sizePx + 2}px`,
                    opacity: flake.opacity,
                    animationDuration: `${flake.durationSec}s`,
                    animationDelay: `${flake.delaySec}s`,
                    '--snow-drift': `${flake.driftPx}px`,
                  } as React.CSSProperties
                }
              >
                ❄
              </span>
            ) : (
              <span
                key={flake.id}
                aria-hidden="true"
                className="absolute -top-4 rounded-full qsb-snowflake bg-[#7CA6CE]/70 dark:bg-[#EBF5F7]"
                style={
                  {
                    left: `${flake.leftPct.toFixed(2)}%`,
                    width: `${flake.sizePx}px`,
                    height: `${flake.sizePx}px`,
                    opacity: flake.opacity,
                    boxShadow: '0 0 6px rgba(168, 218, 220, 0.5)',
                    animationDuration: `${flake.durationSec}s`,
                    animationDelay: `${flake.delaySec}s`,
                    '--snow-drift': `${flake.driftPx}px`,
                  } as React.CSSProperties
                }
              />
            )
          )}

          {/* Non-Obstructing Interactive Sleigh Lane (bottom edge, clear of headers & content) */}
          <div className="fixed bottom-[66px] lg:bottom-1.5 left-0 z-30 pointer-events-none qsb-sleigh-fly">
            <button
              type="button"
              onClick={handleSleighClick}
              aria-label="Tap Santa's sleigh for holiday confetti"
              title="Tap Santa's sleigh for confetti! ✨"
              className="pointer-events-auto group flex items-center gap-1 opacity-75 hover:opacity-100 focus:opacity-100 transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer bg-transparent border-0 p-1 outline-none focus-visible:ring-2 focus-visible:ring-pastel-butter rounded-full"
            >
              {/* Stardust Trail */}
              <span aria-hidden="true" className="flex items-center gap-1.5 mr-0.5 -mt-0.5">
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className="block rounded-full bg-[#E5C283] dark:bg-[#FFE7A8] qsb-stardust"
                    style={{
                      width: `${2.5 + (idx % 2)}px`,
                      height: `${2.5 + (idx % 2)}px`,
                      opacity: 0.3 + idx * 0.2,
                      animationDelay: `${idx * 0.16}s`,
                    }}
                  />
                ))}
              </span>

              <span
                key={sleighHopKey}
                className={sleighHopKey > 0 ? 'inline-block qsb-sleigh-hop' : 'inline-block'}
              >
                <svg
                  width="112"
                  height="30"
                  viewBox="0 0 148 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-[#123A57] dark:text-[#FFE7A8] drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(255,231,168,0.85)] transition-all"
                >
                  {/* Reins */}
                  <path
                    d="M42 22 C60 20, 74 21, 90 19 M42 23 C65 25, 96 22, 118 20"
                    stroke="currentColor"
                    strokeWidth="0.95"
                    strokeOpacity="0.65"
                  />

                  {/* Sleigh */}
                  <path
                    d="M8 29 L38 29 C43 29 45 25 45 22 L42 22 C42 25 40 27 37 27 L12 27 C9 27 7 25 7 23 L5 23 C5 27 6 29 8 29 Z"
                    fill="currentColor"
                  />
                  <path
                    d="M11 26 L11 19 C11 17 13 15 16 15 L23 15 L24 22 L38 22 L38 26 Z"
                    fill="#C84B5B"
                    fillOpacity="0.95"
                  />
                  {/* Runner */}
                  <path
                    d="M6 32 L40 32 C45 32 47 29 47 26"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />

                  {/* Gift Sack */}
                  <ellipse cx="17" cy="14.5" rx="4.5" ry="3.8" fill="#755A26" />
                  {/* Santa */}
                  <circle cx="28" cy="14" r="3" fill="#FFD6BE" />
                  <path d="M25 13 Q28 7 33 10 L31 13 Z" fill="#D94E5C" />
                  <circle cx="33" cy="10" r="1.2" fill="#FFFFFF" />
                  <path d="M24 22 C24 17 32 17 32 22 Z" fill="#D94E5C" />
                  <path d="M26 15.5 C27 18.5 30 18.5 30.8 15.5 Z" fill="#FFFFFF" />

                  {/* Rear Reindeer */}
                  <g transform="translate(80, 9)">
                    <ellipse cx="12" cy="12" rx="7" ry="4" fill="currentColor" />
                    <path d="M16 10 L19 5 L22 6 L19 10 Z" fill="currentColor" />
                    <path
                      d="M18.5 5 L17 1.5 M19.5 5 L21 1.5 M17.5 3 L16 3.5"
                      stroke="currentColor"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                    />
                    <path
                      d="M7 15 L4 21 M10 15.5 L9 21 M15 15 L17 20.5 M17 14.5 L21 19"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Lead Reindeer (Rudolph) */}
                  <g transform="translate(114, 7)">
                    <ellipse cx="12" cy="12" rx="7.5" ry="4.2" fill="currentColor" />
                    <path d="M16.5 10 L20 4.5 L23.5 5.8 L20 10 Z" fill="currentColor" />
                    <path
                      d="M19.2 4.6 L17.5 0.8 M20.5 4.8 L22.2 0.8 M18.2 2.5 L16.2 3.2"
                      stroke="currentColor"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="24.2"
                      cy="6.3"
                      r="2.2"
                      fill="#FF5A6A"
                      style={{ filter: 'drop-shadow(0 0 5px #FF5A6A)' }}
                    />
                    <path
                      d="M6.5 15 L2.5 21.5 M10 15.5 L8.5 21.5 M15.5 15 L18 21 M18 14.5 L22.5 19.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
              </span>
            </button>
          </div>

          {/* Interactive Confetti & Sparkle Bursts */}
          {bursts.map((burst) => (
            <div
              key={burst.id}
              aria-hidden="true"
              className="fixed z-50 pointer-events-none"
              style={{ left: burst.x, top: burst.y }}
            >
              {/* Glowing radial ring */}
              <span className="absolute -left-5 -top-5 w-10 h-10 rounded-full border-2 border-pastel-butter/90 qsb-burst-ring" />

              {/* Floating cheer label */}
              <span className="absolute -translate-x-1/2 -translate-y-8 whitespace-nowrap font-label text-label-md font-bold text-[#123A57] dark:text-[#FFE7A8] drop-shadow-sm qsb-burst-label">
                {burst.label}
              </span>

              {/* Particles */}
              {burst.particles.map((p) => {
                const baseStyle = {
                  '--burst-dx': `${p.dx}px`,
                  '--burst-dy': `${p.dy}px`,
                  '--burst-rot': `${p.rot}deg`,
                  animationDuration: `${p.durationMs}ms`,
                  color: p.color,
                } as React.CSSProperties;

                if (p.shape === 'flake') {
                  return (
                    <span
                      key={p.id}
                      className="absolute -left-1.5 -top-1.5 qsb-burst-particle leading-none"
                      style={{ ...baseStyle, fontSize: `${p.size + 4}px` }}
                    >
                      ❄
                    </span>
                  );
                }

                if (p.shape === 'star') {
                  return (
                    <span
                      key={p.id}
                      className="absolute -left-1.5 -top-1.5 qsb-burst-particle leading-none"
                      style={{ ...baseStyle, fontSize: `${p.size + 4}px` }}
                    >
                      ★
                    </span>
                  );
                }

                return (
                  <span
                    key={p.id}
                    className={`absolute -left-1 -top-1 qsb-burst-particle ${
                      p.shape === 'dot' ? 'rounded-full' : 'rounded-[2px]'
                    }`}
                    style={{
                      ...baseStyle,
                      backgroundColor: p.color,
                      width: `${p.shape === 'dot' ? p.size * 0.85 : p.size}px`,
                      height: `${p.shape === 'dot' ? p.size * 0.85 : p.size * 0.5}px`,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Subtle Seasonal Toggle */}
      <button
        type="button"
        onClick={() => setEnabled((v) => !v)}
        aria-pressed={enabled}
        title={enabled ? 'Hide holiday snowfall & sleigh' : 'Show holiday snowfall & sleigh'}
        className="fixed bottom-20 lg:bottom-4 left-4 z-40 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-pastel-sky hover:border-pastel-sky font-mono text-[11px] shadow-sm transition-colors cursor-pointer"
      >
        <Snowflake
          className={`w-3.5 h-3.5 ${
            enabled ? 'text-light-secondary dark:text-pastel-sky' : 'opacity-50'
          }`}
        />
        <span>{enabled ? 'Holiday on' : 'Holiday off'}</span>
        {enabled && caughtCount > 0 && (
          <span className="font-bold text-light-tertiary dark:text-pastel-butter tabular-nums">
            · {caughtCount}
          </span>
        )}
      </button>
    </>
  );
};
