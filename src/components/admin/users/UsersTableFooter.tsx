import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface UsersTableFooterProps {
  currentPage: number;
  totalPages: number;
  visibleCount: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}

/** Molecule: footer tabel pengguna dengan info & navigasi halaman. */
export function UsersTableFooter({
  currentPage,
  totalPages,
  visibleCount,
  totalCount,
  onPageChange,
}: UsersTableFooterProps) {
  const start = totalCount === 0 ? 0 : (currentPage - 1) * visibleCount + 1;
  const end = Math.min(currentPage * visibleCount, totalCount);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC]/60 px-5 py-3.5 dark:border-[#243A5E] dark:bg-white/5">
      <p className="text-xs font-medium text-[#526077] tabular-nums">
        Menampilkan{" "}
        <strong className="text-[#0E2454] dark:text-white">{start}</strong>-
        <strong className="text-[#0E2454] dark:text-white">{end}</strong> dari{" "}
        <strong className="text-[#0E2454] dark:text-white">{totalCount}</strong>{" "}
        pengguna
      </p>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-[#526077]">
          Halaman {currentPage}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          aria-label="Halaman sebelumnya"
          className="flex size-9 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white text-[#0E2454] transition-colors hover:bg-[#EEF3FA] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#243A5E] dark:bg-[#0D1D36] dark:text-white"
        >
          <ChevronLeft size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          aria-label="Halaman berikutnya"
          className="flex size-9 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white text-[#0E2454] transition-colors hover:bg-[#EEF3FA] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#243A5E] dark:bg-[#0D1D36] dark:text-white"
        >
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
