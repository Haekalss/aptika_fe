"use client";

import * as React from "react";
import { RefreshCw, Search, X } from "lucide-react";

import { CustomSelect } from "@/components/ui/CustomSelect";
import { ACTION_OPTIONS, type AdminWorkbenchTab } from "./auditLogConfig";

export interface AuditLogToolbarProps {
  activeTab: AdminWorkbenchTab;
  search: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  actionFilter: string;
  onActionFilterChange: (value: string) => void;
  logsLoading: boolean;
  onRefreshLogs: () => void;
  statsLoading: boolean;
  onRefreshStats: () => void;
}

/** Molecule: filter audit log (search, aksi, refresh) atau refresh statistik. */
export function AuditLogToolbar({
  activeTab,
  search,
  onSearchChange,
  onClearSearch,
  actionFilter,
  onActionFilterChange,
  logsLoading,
  onRefreshLogs,
  statsLoading,
  onRefreshStats,
}: AuditLogToolbarProps) {
  if (activeTab !== "audit") {
    return (
      <button
        type="button"
        onClick={onRefreshStats}
        className="inline-flex h-9 w-fit items-center gap-1.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#0E2454] transition-colors hover:bg-[#EEF3FA] cursor-pointer"
      >
        <RefreshCw
          size={13}
          aria-hidden="true"
          className={statsLoading ? "animate-spin" : ""}
        />
        <span>Muat Ulang</span>
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative flex-1 sm:flex-initial sm:w-[230px]">
        <label htmlFor="audit-search" className="sr-only">
          Cari keterangan audit log
        </label>
        <Search
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#526077]"
        />
        <input
          id="audit-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari keterangan log..."
          className="h-9 w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFC] pl-9 pr-8 text-xs font-medium text-[#0F172A] placeholder:text-[#64748B] transition-colors focus:border-[#1B3B82] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82]/15"
        />
        {search && (
          <button
            type="button"
            onClick={onClearSearch}
            aria-label="Bersihkan pencarian"
            className="absolute right-2 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full text-[#526077] hover:bg-[#E2E8F0] cursor-pointer"
          >
            <X size={12} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="w-[170px]">
        <CustomSelect
          id="audit-action-filter"
          value={actionFilter}
          options={ACTION_OPTIONS}
          onChange={onActionFilterChange}
        />
      </div>

      <button
        type="button"
        onClick={onRefreshLogs}
        aria-label="Muat ulang audit log"
        title="Muat ulang audit log"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFC] text-[#0E2454] transition-colors hover:bg-[#EEF3FA] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
      >
        <RefreshCw
          size={14}
          aria-hidden="true"
          className={logsLoading ? "animate-spin" : ""}
        />
      </button>
    </div>
  );
}
