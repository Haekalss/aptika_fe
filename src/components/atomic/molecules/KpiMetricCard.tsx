import React from "react";
import type { LucideIcon } from "lucide-react";

export interface KpiMetricCardProps {
  label: string;
  value: number | string;
  surface: string;
  ring: string;
  Icon: LucideIcon;
  onClick: () => void;
}

/**
 * Molecule: Interactive Jawa Barat brand-gradient KPI summary card.
 */
export function KpiMetricCard({
  label,
  value,
  surface,
  ring,
  Icon,
  onClick,
}: KpiMetricCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden text-left ${surface} text-white rounded-2xl px-5 py-4 min-h-[88px] flex items-center justify-between gap-3 shadow-[0_6px_18px_rgba(15,23,42,0.09)] hover:shadow-[0_10px_24px_rgba(15,23,42,0.16)] hover:-translate-y-0.5 active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${ring}`}
    >
      <div className="w-11 h-11 rounded-xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center shrink-0">
        <Icon size={20} aria-hidden="true" className="text-white" />
      </div>
      <div className="text-right min-w-0">
        <p className="text-xs font-semibold text-white/90 truncate">{label}</p>
        <p
          className="text-2xl sm:text-[26px] font-extrabold text-white tracking-tight leading-tight mt-0.5"
          suppressHydrationWarning
        >
          {value}
        </p>
      </div>
    </button>
  );
}
