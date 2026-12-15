"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

export interface WorkbenchSearchHeaderProps {
  activeLabel: string;
  query: string;
  onQueryChange: (value: string) => void;
}

/** Molecule: judul meja kerja + pencarian entri pada tab aktif. */
export function WorkbenchSearchHeader({
  activeLabel,
  query,
  onQueryChange,
}: WorkbenchSearchHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-3 border-b border-[#F1F5F9] px-4 pb-3 pt-4 sm:flex-row sm:items-center sm:px-5">
      <div className="min-w-0">
        <h3 className="text-sm font-extrabold tracking-tight text-[#0E2454]">
          Meja Kerja
        </h3>
        <p className="mt-0.5 text-[11px] font-medium text-[#526077]">
          Pantau antrean prioritas dan catatan terbaru lintas layanan
        </p>
      </div>

      <div className="relative w-full shrink-0 sm:w-[270px]">
        <label htmlFor="workbench-search" className="sr-only">
          Cari data pada {activeLabel}
        </label>
        <Search
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#526077]"
        />
        <input
          id="workbench-search"
          type="text"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={`Cari di ${activeLabel}...`}
          className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFC] pl-9 pr-9 text-xs font-medium text-[#0F172A] placeholder:text-[#526077] transition-colors focus:border-[#1B3B82] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82]/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#526077] hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
