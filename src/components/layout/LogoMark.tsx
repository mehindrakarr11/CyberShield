import { useId } from "react";

/**
 * Custom geometric CyberShield emblem (scalable SVG, crisp at every size).
 * Pair with the "CyberShield" wordmark; decorative by default (aria-hidden).
 */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  const id = useId();
  const outerGrad = `${id}-outer`;
  const innerGrad = `${id}-inner`;
  const accentGrad = `${id}-accent`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={outerGrad} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14b8a6" />
          <stop offset="55%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#0b4f4a" />
        </linearGradient>
        <linearGradient
          id={innerGrad}
          x1="16"
          y1="10"
          x2="48"
          y2="54"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#163a68" />
          <stop offset="100%" stopColor="#091d38" />
        </linearGradient>
        <linearGradient
          id={accentGrad}
          x1="21"
          y1="20"
          x2="44"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ccfbf1" />
          <stop offset="100%" stopColor="#5eead4" />
        </linearGradient>
      </defs>

      {/* Outer teal shield rim */}
      <path
        d="M32 3L8 12.6V30.4C8 44.7 18.2 56.8 32 61C45.8 56.8 56 44.7 56 30.4V12.6L32 3Z"
        fill={`url(#${outerGrad})`}
      />

      {/* Inner midnight-navy shield core */}
      <path
        d="M32 8L13 15.6V30.2C13 41.8 21.1 51.8 32 55.6C42.9 51.8 51 41.8 51 30.2V15.6L32 8Z"
        fill={`url(#${innerGrad})`}
      />

      {/* Subtle top-left highlight bevel */}
      <path
        d="M32 10L15 16.9V30.1C15 31.3 15.1 32.5 15.3 33.7C21.3 25.5 29.8 20.1 40.2 18.1L32 10Z"
        fill="white"
        fillOpacity="0.06"
      />

      {/* Protection check + lock-inspired geometric mark */}
      <path
        d="M23.2 31.8L29.1 37.7L41.8 24.4"
        stroke={`url(#${accentGrad})`}
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Top cyber node dot */}
      <circle cx="32" cy="17.5" r="2.2" fill="#99f6e4" fillOpacity="0.9" />
    </svg>
  );
}
