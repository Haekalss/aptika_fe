import React from "react";
import type { LucideIcon } from "lucide-react";

export interface KpiMetricCardProps {
  label: string;
  value: number | string;
  caption?: string;
  loading?: boolean;
  iconTone?: string;
  Icon: LucideIcon;
  onClick: () => void;
}

/**
 * Molecule: Crisp institutional metric card aligned with APTIKA Tools Biru Tua Jabar identity.
 */
export function KpiMetricCard({
  label,
  value,
  caption,
  loading = false,
  iconTone = "bg-[#EEF3FA] text-[#1B3B82] group-hover:bg-[#0E2454] group-hover:text-white",
  Icon,
  onClick,
}: KpiMetricCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative text-left bg-white rounded-2xl border border-[#DCE4F0] hover:border-[#1B3B82]/50 px-5 py-4 min-h-[108px] flex flex-col justify-between gap-2.5 shadow-[0_2px_10px_rgba(14,36,84,0.04)] hover:shadow-[0_8px_22px_rgba(14,36,84,0.09)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] focus-visible:ring-offset-2"
    >
      <div className="w-full flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-[#475569] group-hover:text-[#0E2454] transition-colors truncate">
          {label}
        </span>
        <span
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200 ${iconTone}`}
        >
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>

      <div className="min-w-0">
        {loading ? (
          <div
            aria-label={`Memuat ${label}`}
            className="h-7 w-16 rounded-lg bg-[#E2E8F0]"
          />
        ) : (
          <p
            className="text-2xl sm:text-[28px] font-extrabold text-[#0E2454] tracking-tight leading-none tabular-nums"
            suppressHydrationWarning
          >
            {value}
          </p>
        )}
        {caption && (
          <p className="text-[11px] font-medium text-[#526077] mt-1.5 truncate">
            {caption}
          </p>
        )}
      </div>
    </button>
  );
}
