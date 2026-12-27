"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "./LogoMark";

const HOLD_MS = 2400;
const FADE_MS = 450;

/**
 * Full-screen festive Jaatre loading splash shown for ~2.5 seconds on initial load.
 * Lives inside LocaleLayout so internal link clicks do not re-trigger it.
 */
export function SplashScreen({
  siteName,
  tagline,
  loadingLabel,
}: {
  siteName: string;
  tagline: string;
  loadingLabel: string;
}) {
  const [phase, setPhase] = useState<"visible" | "fading" | "gone">("visible");

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = prefersReduced ? 600 : HOLD_MS;
    const fade = prefersReduced ? 150 : FADE_MS;

    const fadeTimer = window.setTimeout(() => setPhase("fading"), hold);
    const doneTimer = window.setTimeout(() => setPhase("gone"), hold + fade);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={loadingLabel}
      className={
        "fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden " +
        "bg-gradient-to-br from-[#091d38] via-[#0f294d] to-[#1e1b4b] px-6 text-center text-white " +
        "transition-opacity duration-500 ease-out print:hidden " +
        (phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100")
      }
    >
      {/* Festive ambient glow behind logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-amber-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-10 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-16 h-72 w-72 rounded-full bg-rose-500/20 blur-3xl"
      />

      {/* Top Jaatre ribbon */}
      <div aria-hidden="true" className="bg-jaatre-bar fixed inset-x-0 top-0 h-1.5" />

      <div className="relative flex flex-col items-center">
        {/* Spinning rangoli ring around the shield logo */}
        <div className="relative mb-6 flex h-36 w-36 items-center justify-center">
          <div
            aria-hidden="true"
            className="animate-splash-spin absolute inset-0 rounded-full border-2 border-dashed border-amber-300/60"
          />
          <div
            aria-hidden="true"
            className="absolute inset-2 rounded-full bg-gradient-to-br from-amber-300/25 via-rose-400/20 to-teal-300/25 blur-sm"
          />
          <LogoMark className="relative h-24 w-24 drop-shadow-2xl" />
        </div>

        <p className="mb-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">{siteName}</p>
        <p className="mb-8 max-w-sm text-base text-teal-100/90 sm:text-lg">{tagline}</p>

        {/* Smooth animated festive progress bar */}
        <div className="h-2 w-60 overflow-hidden rounded-full bg-white/15 ring-1 ring-inset ring-white/20">
          <div className="animate-splash-fill bg-jaatre-bar h-full rounded-full" />
        </div>
        <p className="mt-3 text-sm font-medium text-amber-200">{loadingLabel}</p>
      </div>
    </div>
  );
}
