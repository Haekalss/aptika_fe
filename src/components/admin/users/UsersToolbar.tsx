"use client";

import * as React from "react";
import { RefreshCw, Search, X } from "lucide-react";

import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";

export interface UsersToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  bidangOptions: SelectOption[];
  showBidangFilter: boolean;
  filterBidang: string;
  onFilterBidangChange: (value: string) => void;
  roleOptions: SelectOption[];
  filterRole: string;
  onFilterRoleChange: (value: string) => void;
  onRefresh: () => void;
  loading?: boolean;
}

/** Organism: toolbar pencarian & filter daftar pengguna. */
export function UsersToolbar({
  search,
  onSearchChange,
  bidangOptions,
  showBidangFilter,
  filterBidang,
  onFilterBidangChange,
  roleOptions,
  filterRole,
  onFilterRoleChange,
  onRefresh,
  loading = false,
}: UsersToolbarProps) {
  return (
    <div className="px-4 sm:px-5 py-3.5 border-b border-[#F1F5F9] flex flex-wrap items-center gap-2.5 dark:border-[#243A5E]">
      <div className="relative flex-1 min-w-[200px]">
        <label htmlFor="admin-user-search" className="sr-only">
          Cari nama, email, atau jabatan pengguna
        </label>
        <Search
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#526077]"
        />
        <input
          id="admin-user-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari nama, email, jabatan..."
          className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#F8FAFC] border border-[#DCE4F0] text-xs font-medium text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#1B3B82] focus:ring-2 focus:ring-[#1B3B82]/15 transition-colors dark:bg-[#0D1D36] dark:border-[#243A5E] dark:text-white"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Bersihkan pencarian"
            className="absolute right-2 top-1/2 -translate-y-1/2 flex size-5 items-center justify-center rounded-full text-[#526077] hover:bg-[#E2E8F0] cursor-pointer"
          >
            <X size={12} aria-hidden="true" />
          </button>
        )}
      </div>

      {showBidangFilter && (
        <div className="w-full sm:w-[210px]">
          <CustomSelect
            id="filter-bidang-select"
            value={filterBidang}
            options={bidangOptions}
            onChange={onFilterBidangChange}
          />
        </div>
      )}

      <div className="w-full sm:w-[150px]">
        <CustomSelect
          id="filter-role-select"
          value={filterRole}
          options={roleOptions}
          onChange={onFilterRoleChange}
        />
      </div>

      <button
        type="button"
        onClick={onRefresh}
        aria-label="Muat ulang daftar pengguna"
        title="Muat ulang daftar pengguna"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FA] border border-[#DCE4F0] text-[#0E2454] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] dark:bg-[#0D1D36] dark:border-[#243A5E] dark:text-white"
      >
        <RefreshCw
          size={14}
          aria-hidden="true"
          className={loading ? "animate-spin" : ""}
        />
      </button>
    </div>
  );
}
