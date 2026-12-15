import * as React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

import { SurfaceCard } from "@/components/atomic";

export interface StatsErrorCardProps {
  message: string;
  onRetry: () => void;
}

/** Molecule: banner error statistik admin dengan aksi coba lagi. */
export function StatsErrorCard({ message, onRetry }: StatsErrorCardProps) {
  return (
    <SurfaceCard className="flex flex-col justify-between gap-3 border-[#FECACA] bg-[#FEF2F2] p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <AlertCircle
          size={18}
          aria-hidden="true"
          className="shrink-0 text-[#B91C1C]"
        />
        <p className="text-xs font-semibold text-[#991B1B]">{message}</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-[#FECACA] bg-white px-3.5 text-xs font-bold text-[#991B1B] transition-colors hover:bg-[#FEE2E2] cursor-pointer"
      >
        <RefreshCw size={13} aria-hidden="true" />
        <span>Coba Lagi</span>
      </button>
    </SurfaceCard>
  );
}
