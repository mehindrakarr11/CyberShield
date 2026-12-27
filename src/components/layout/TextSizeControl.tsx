"use client";

import { useSyncExternalStore } from "react";

export type TextSize = "normal" | "large" | "xlarge";
const STORAGE_KEY = "cs-text-size";
const CHANGE_EVENT = "cs-text-size-change";

// The chosen size lives on <html data-text-size="..."> (set before the page paints by the
// small script in the root layout) and is remembered in this browser only (localStorage).
// CSS in globals.css turns it into a bigger base font size, and every size in the site
// follows, because all sizes are in rem.

function read(): TextSize {
  const value = document.documentElement.getAttribute("data-text-size");
  return value === "large" || value === "xlarge" ? value : "normal";
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/** Three buttons "A  A  A" in growing sizes. The current choice is announced as "pressed". */
export function TextSizeControl({
  label,
  names,
}: {
  label: string;
  names: Record<TextSize, string>;
}) {
  const current = useSyncExternalStore(subscribe, read, () => "normal" as TextSize);

  function choose(size: TextSize) {
    const root = document.documentElement;
    if (size === "normal") root.removeAttribute("data-text-size");
    else root.setAttribute("data-text-size", size);
    try {
      if (size === "normal") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, size);
    } catch {
      // storage can be blocked (private mode): the choice still works until the page closes
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  const sizes: { size: TextSize; className: string }[] = [
    { size: "normal", className: "text-base" },
    { size: "large", className: "text-xl" },
    { size: "xlarge", className: "text-3xl" },
  ];

  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
      <ul className="flex items-center rounded-xl bg-white/10 p-0.5 ring-1 ring-inset ring-white/15">
        {sizes.map(({ size, className }) => (
          <li key={size}>
            <button
              type="button"
              onClick={() => choose(size)}
              aria-pressed={current === size}
              aria-label={names[size]}
              className={
                "flex min-h-11 min-w-9 items-center justify-center rounded-lg px-1.5 font-bold leading-none transition-colors " +
                className +
                " " +
                (current === size
                  ? "bg-white text-navy-950 shadow-xs"
                  : "text-white/90 hover:bg-white/10 hover:text-white")
              }
            >
              A
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
