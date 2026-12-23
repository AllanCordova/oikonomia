import type { ReactNode } from "react";

export function Tooltip({
  label,
  children,
  side = "top",
  className = "",
}: {
  label: string;
  children: ReactNode;
  side?: "top" | "right";
  className?: string;
}) {
  const position =
    side === "right"
      ? "top-1/2 left-[calc(100%+8px)] -translate-y-1/2"
      : "bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2";

  return (
    <span className={`group relative inline-flex ${className}`}>
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-40 hidden whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs text-white shadow-sm group-hover:block group-has-[:focus-visible]:block ${position}`}
      >
        {label}
      </span>
    </span>
  );
}
