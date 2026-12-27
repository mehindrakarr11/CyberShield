import { useId } from "react";

/**
 * Festive "Jaatre" CyberShield emblem: vibrant marigold, coral, gold, and teal
 * shield inspired by Karnataka festival lights and rangoli geometry, surrounding
 * a bold midnight-indigo core and glowing protection check.
 */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  const id = useId();
  const rimGrad = `${id}-rim`;
  const coreGrad = `${id}-core`;
  const goldGrad = `${id}-gold`;
  const checkGrad = `${id}-check`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        {/* Vibrant Jaatre festival rim: marigold gold -> coral -> magenta -> teal */}
        <linearGradient id={rimGrad} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="35%" stopColor="#f97316" />
          <stop offset="68%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>

        {/* Rich royal midnight core for crisp contrast */}
        <linearGradient id={coreGrad} x1="16" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="55%" stopColor="#0f294d" />
          <stop offset="100%" stopColor="#091d38" />
        </linearGradient>

        {/* Warm festive gold accents */}
        <linearGradient
          id={goldGrad}
          x1="20"
          y1="12"
          x2="44"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>

        {/* Glowing mint-gold protection checkmark */}
        <linearGradient
          id={checkGrad}
          x1="21"
          y1="22"
          x2="44"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#99f6e4" />
          <stop offset="100%" stopColor="#2dd4bf" />
        </linearGradient>
      </defs>

      {/* Outer festive shield rim */}
      <path
        d="M32 2.5L7.5 12.2V30.4C7.5 45.2 18 57.5 32 61.5C46 57.5 56.5 45.2 56.5 30.4V12.2L32 2.5Z"
        fill={`url(#${rimGrad})`}
      />

      {/* Inner royal indigo-navy shield core */}
      <path
        d="M32 7.5L12.5 15.3V30.2C12.5 42.1 20.9 52.2 32 56C43.1 52.2 51.5 42.1 51.5 30.2V15.3L32 7.5Z"
        fill={`url(#${coreGrad})`}
      />

      {/* Delicate rangoli-style inner gold trim */}
      <path
        d="M32 10.6L15.6 17.2V30C15.6 40.3 22.8 49 32 52.4C41.2 49 48.4 40.3 48.4 30V17.2L32 10.6Z"
        stroke={`url(#${goldGrad})`}
        strokeWidth="1.2"
        strokeOpacity="0.6"
        strokeDasharray="2.5 2.5"
      />

      {/* Subtle top festive crown star */}
      <path
        d="M32 13L33.2 16.2L36.5 17.2L33.2 18.2L32 21.5L30.8 18.2L27.5 17.2L30.8 16.2L32 13Z"
        fill="#fde047"
      />

      {/* Soft lantern glow dots on sides */}
      <circle cx="20.5" cy="24" r="1.6" fill="#fda4af" fillOpacity="0.9" />
      <circle cx="43.5" cy="24" r="1.6" fill="#5eead4" fillOpacity="0.9" />
      <circle cx="32" cy="46.5" r="1.8" fill="#fbbf24" fillOpacity="0.95" />

      {/* Crisp checkmark emblem */}
      <path
        d="M22.8 32.8L29.1 39.1L42.2 25.4"
        stroke={`url(#${checkGrad})`}
        strokeWidth="5.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
