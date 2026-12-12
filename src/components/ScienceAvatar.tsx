import React from 'react';
import type { ScienceAvatarId } from '../lib/deviceCredential';

export type { ScienceAvatarId };

export interface ScienceAvatarOption {
  id: ScienceAvatarId;
  label: string;
  tagline: string;
}

export const SCIENCE_AVATARS: ScienceAvatarOption[] = [
  { id: 'ufo', label: 'UFO Saucer', tagline: 'Orbital scout craft' },
  { id: 'beaker', label: 'Potion Beaker', tagline: 'Bubbling quantum elixir' },
  { id: 'rocket', label: 'Space Rocket', tagline: 'Launch vehicle' },
  { id: 'atom', label: 'Quantum Atom', tagline: 'Spinning orbital shell' },
  { id: 'planet', label: 'Ringed Planet', tagline: 'Deep-space exoplanet' },
  { id: 'dna', label: 'DNA Helix', tagline: 'Double-strand blueprint' },
  { id: 'telescope', label: 'Telescope', tagline: 'Observatory optics' },
];

interface ScienceAvatarProps {
  avatarId: ScienceAvatarId;
  className?: string;
}

export const ScienceAvatar: React.FC<ScienceAvatarProps> = ({
  avatarId,
  className = 'w-10 h-10',
}) => {
  switch (avatarId) {
    case 'ufo':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          {/* Tractor beam */}
          <path
            d="M23 39L15 57H49L41 39H23Z"
            fill="#67E8F9"
            fillOpacity="0.45"
          />
          <path
            d="M27 39L23 57H41L37 39H27Z"
            fill="#A5F3FC"
            fillOpacity="0.55"
          />
          {/* Glass dome */}
          <path
            d="M20 27C20 18.5 25.4 13 32 13C38.6 13 44 18.5 44 27H20Z"
            fill="#BAE6FD"
            stroke="#0F2942"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Dome shine */}
          <path
            d="M25 22C25.8 19.2 28 17.5 30.5 17"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Saucer body */}
          <ellipse
            cx="32"
            cy="31"
            rx="24"
            ry="8.5"
            fill="#1E3A5F"
            stroke="#0F2942"
            strokeWidth="2.4"
          />
          <ellipse cx="32" cy="29.5" rx="19" ry="4.5" fill="#3B82F6" fillOpacity="0.35" />
          {/* Rim lights */}
          <circle cx="17" cy="31.5" r="2.4" fill="#FDE047" />
          <circle cx="24.5" cy="33.5" r="2.4" fill="#34D399" />
          <circle cx="32" cy="34" r="2.6" fill="#FDE047" />
          <circle cx="39.5" cy="33.5" r="2.4" fill="#34D399" />
          <circle cx="47" cy="31.5" r="2.4" fill="#FDE047" />
        </svg>
      );

    case 'beaker':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          {/* Floating vapor bubbles */}
          <circle cx="29" cy="11" r="2.4" fill="#A7F3D0" stroke="#0F2942" strokeWidth="1.6" />
          <circle cx="36" cy="8" r="1.8" fill="#C4B5FD" stroke="#0F2942" strokeWidth="1.5" />
          <circle cx="33" cy="15.5" r="1.6" fill="#6EE7B7" />
          {/* Flask neck & body glass */}
          <path
            d="M25 18H39M27 18V27L15.5 46.8C13.9 49.5 15.8 53 19 53H45C48.2 53 50.1 49.5 48.5 46.8L37 27V18"
            fill="#F8FAFC"
            fillOpacity="0.88"
            stroke="#0F2942"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Glowing potion liquid */}
          <path
            d="M20.5 38.2C24.5 36.2 28.5 40.4 33 38.4C37.2 36.6 40.5 37.8 43.6 38.6L47.3 45.2C48.6 47.6 46.9 50.5 44.1 50.5H19.9C17.1 50.5 15.4 47.6 16.7 45.2L20.5 38.2Z"
            fill="#10B981"
          />
          {/* Second potion swirl */}
          <path
            d="M22 43.5C27 42 32 45.5 38 43C41.2 41.7 43.5 42.8 45.2 44.2L46.4 46.5C47.2 48.1 46 50.2 44 50.2H20C18 50.2 16.8 48.1 17.6 46.5L22 43.5Z"
            fill="#8B5CF6"
            fillOpacity="0.55"
          />
          {/* Bubbles inside potion */}
          <circle cx="26" cy="44" r="2.1" fill="#FEF08A" />
          <circle cx="35" cy="46.5" r="2.6" fill="#A7F3D0" />
          <circle cx="31" cy="41.5" r="1.5" fill="#FFFFFF" />
          {/* Flask lip */}
          <path
            d="M23.5 18H40.5"
            stroke="#0F2942"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'rocket':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          {/* Exhaust flame */}
          <path
            d="M26 46L32 58L38 46H26Z"
            fill="#F97316"
          />
          <path
            d="M28.5 46L32 54L35.5 46H28.5Z"
            fill="#FDE047"
          />
          {/* Left & Right fins */}
          <path
            d="M23 34L14 43L23 43V34Z"
            fill="#EF4444"
            stroke="#0F2942"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M41 34L50 43L41 43V34Z"
            fill="#EF4444"
            stroke="#0F2942"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Main fuselage */}
          <path
            d="M32 8C24 16 22 28 23 44H41C42 28 40 16 32 8Z"
            fill="#F8FAFC"
            stroke="#0F2942"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Nose cone */}
          <path
            d="M32 8C28.4 11.6 26.2 16 24.9 21H39.1C37.8 16 35.6 11.6 32 8Z"
            fill="#EF4444"
            stroke="#0F2942"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Porthole window */}
          <circle
            cx="32"
            cy="30"
            r="5.5"
            fill="#38BDF8"
            stroke="#0F2942"
            strokeWidth="2.2"
          />
          <circle cx="30.5" cy="28.5" r="1.6" fill="#FFFFFF" />
          {/* Thruster nozzle */}
          <rect
            x="26"
            y="44"
            width="12"
            height="3.5"
            rx="1.5"
            fill="#334155"
          />
        </svg>
      );

    case 'atom':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          {/* Three orbital rings */}
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="9.5"
            transform="rotate(30 32 32)"
            stroke="#0284C7"
            strokeWidth="2.4"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="9.5"
            transform="rotate(-30 32 32)"
            stroke="#7C3AED"
            strokeWidth="2.4"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="9.5"
            transform="rotate(90 32 32)"
            stroke="#0D9488"
            strokeWidth="2.4"
          />
          {/* Nucleus */}
          <circle
            cx="32"
            cy="32"
            r="6"
            fill="#0F2942"
            stroke="#FDE047"
            strokeWidth="2"
          />
          <circle cx="30.5" cy="30.5" r="1.6" fill="#FFFFFF" fillOpacity="0.8" />
          {/* Electrons */}
          <circle cx="51" cy="21" r="3" fill="#38BDF8" stroke="#0F2942" strokeWidth="1.5" />
          <circle cx="13" cy="21" r="3" fill="#A78BFA" stroke="#0F2942" strokeWidth="1.5" />
          <circle cx="32" cy="55" r="3" fill="#34D399" stroke="#0F2942" strokeWidth="1.5" />
        </svg>
      );

    case 'planet':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          {/* Stars */}
          <circle cx="14" cy="17" r="1.8" fill="#FDE047" />
          <circle cx="50" cy="46" r="1.6" fill="#FDE047" />
          <path d="M49 14V19M46.5 16.5H51.5" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" />
          {/* Back half of ring */}
          <path
            d="M12 37C9.5 31.5 17.5 23.5 29.5 19.8C41.5 16 52.5 17.8 54.8 23.2"
            stroke="#F59E0B"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Planet body */}
          <circle
            cx="32"
            cy="32"
            r="16"
            fill="#4F46E5"
            stroke="#0F2942"
            strokeWidth="2.4"
          />
          {/* Atmospheric stripe */}
          <path
            d="M18 26C25 24 38 23 46 25.5"
            stroke="#38BDF8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
          <path
            d="M19 37.5C27 36 37 35.5 45 37.5"
            stroke="#818CF8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Front half of ring */}
          <path
            d="M54.8 23.2C57.2 28.8 49 36.8 36.8 40.6C24.6 44.4 14.3 42.4 12 37"
            stroke="#FBBF24"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'dna':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          {/* Base pair rungs */}
          <line x1="22" y1="15" x2="42" y2="15" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="25" y1="23" x2="39" y2="23" stroke="#EC4899" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="25" y1="41" x2="39" y2="41" stroke="#EC4899" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="22" y1="49" x2="42" y2="49" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          {/* Strand 1 */}
          <path
            d="M20 10C20 21 44 24 44 32C44 40 20 43 20 54"
            stroke="#0284C7"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          {/* Strand 2 */}
          <path
            d="M44 10C44 21 20 24 20 32C20 40 44 43 44 54"
            stroke="#10B981"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          {/* Nucleotide nodes */}
          <circle cx="20" cy="10" r="2.5" fill="#0F2942" />
          <circle cx="44" cy="10" r="2.5" fill="#0F2942" />
          <circle cx="20" cy="54" r="2.5" fill="#0F2942" />
          <circle cx="44" cy="54" r="2.5" fill="#0F2942" />
        </svg>
      );

    case 'telescope':
    default:
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          {/* Star in sky */}
          <path
            d="M51 11V17M48 14H54"
            stroke="#FDE047"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Tripod legs */}
          <path
            d="M31 35L21 54M31 35L41 54M31 35V53"
            stroke="#334155"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Optical tube */}
          <path
            d="M12 31L42 15L47 24L16 37L12 31Z"
            fill="#1E3A5F"
            stroke="#0F2942"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Brass lens collar */}
          <path
            d="M39 16.5L44 14L49.5 23.5L44.5 26L39 16.5Z"
            fill="#FBBF24"
            stroke="#0F2942"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Eyepiece */}
          <path
            d="M10 32.5L14.5 30L17 35L12.5 37.5L10 32.5Z"
            fill="#38BDF8"
            stroke="#0F2942"
            strokeWidth="1.8"
          />
          {/* Tripod pivot hub */}
          <circle cx="31" cy="33.5" r="3.8" fill="#FBBF24" stroke="#0F2942" strokeWidth="2" />
        </svg>
      );
  }
};
