import React from "react";

export interface SurfaceCardProps
  extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "aside";
  children: React.ReactNode;
}

/**
 * Atom: Elevated pure-white workspace surface with subtle border and shadow.
 */
export function SurfaceCard({
  as: Tag = "div",
  className = "",
  children,
  ...rest
}: SurfaceCardProps) {
  return (
    <Tag
      className={`bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_4px_16px_rgba(15,23,42,0.03)] overflow-hidden ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export interface FilterPillButtonProps {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

/**
 * Atom: Accessible tab-role filter pill button in Biru Tua Jabar.
 */
export function FilterPillButton({
  selected,
  onClick,
  children,
}: FilterPillButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`px-3 min-h-[32px] rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] ${
        selected
          ? "bg-[#1B3B82] text-white shadow-sm"
          : "text-[#0E2454] hover:bg-[#EEF3FA] hover:text-[#1B3B82]"
      }`}
    >
      {children}
    </button>
  );
}
