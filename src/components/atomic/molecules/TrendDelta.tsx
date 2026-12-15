import * as React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { cn } from "@/lib/utils";

export interface TrendDeltaProps {
  /** Persentase perubahan; `null` berarti tidak ada baseline. */
  value: number | null;
  caption?: string;
  className?: string;
}

/** Molecule: indikator perubahan persentase dengan warna naik/turun/stabil. */
export function TrendDelta({ value, caption, className }: TrendDeltaProps) {
  if (value === null) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#94A3B8]",
          className
        )}
      >
        <span aria-hidden="true">—</span>
        {caption && <span className="font-medium">{caption}</span>}
      </span>
    );
  }

  const rounded = Math.round(Math.abs(value));
  const up = value > 0;
  const down = value < 0;
  const Icon = up ? ArrowUpRight : down ? ArrowDownRight : Minus;
  const label = up ? "Naik" : down ? "Turun" : "Stabil";

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        aria-label={`${label} ${rounded}%${caption ? ` ${caption}` : ""}`}
        className={cn(
          "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
          up && "bg-[#E7F6EE] text-[#007A42]",
          down && "bg-[#FEF2F2] text-[#B91C1C]",
          !up && !down && "bg-[#F1F5F9] text-[#475569]"
        )}
      >
        <Icon aria-hidden="true" className="size-3" />
        {rounded}%
      </span>
      {caption && (
        <span className="text-[10px] font-medium text-[#94A3B8]">
          {caption}
        </span>
      )}
    </span>
  );
}
