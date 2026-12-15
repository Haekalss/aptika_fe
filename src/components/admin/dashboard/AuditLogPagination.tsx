import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface AuditLogPaginationProps {
  currentPage: number;
  lastPage: number;
  loading: boolean;
  onPrev: () => void;
  onNext: () => void;
}

const NAV_BTN =
  "flex size-9 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white text-[#0E2454] transition-colors hover:bg-[#EEF3FA] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer";

/** Molecule: footer paginasi audit log. */
export function AuditLogPagination({
  currentPage,
  lastPage,
  loading,
  onPrev,
  onNext,
}: AuditLogPaginationProps) {
  return (
    <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F8FAFC]/60 px-5 py-3.5">
      <span className="text-xs font-medium text-[#526077] tabular-nums">
        Halaman <strong className="text-[#0E2454]">{currentPage}</strong> dari{" "}
        <strong className="text-[#0E2454]">{lastPage}</strong>
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Halaman sebelumnya"
          disabled={currentPage <= 1 || loading}
          onClick={onPrev}
          className={NAV_BTN}
        >
          <ChevronLeft size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Halaman berikutnya"
          disabled={currentPage >= lastPage || loading}
          onClick={onNext}
          className={NAV_BTN}
        >
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
