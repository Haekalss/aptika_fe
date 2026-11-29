"use client";

import React from "react";
import { Plus, RotateCcw, Search, X } from "lucide-react";

interface HardeningToolbarProps {
  search: string;
  filterJenis: string;
  filterStatus: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  onFilterJenisChange: (val: string) => void;
  onFilterStatusChange: (val: string) => void;
  onResetFilter: () => void;
  onOpenCreate: () => void;
}

export function HardeningToolbar({
  search,
  filterJenis,
  filterStatus,
  onSearchChange,
  onSearchSubmit,
  onFilterJenisChange,
  onFilterStatusChange,
  onResetFilter,
  onOpenCreate,
}: HardeningToolbarProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSearchSubmit();
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            id="search-formulir"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Cari nomor dokumen, jenis aset, atau merek/tipe..."
            className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            id="btn-tambah-formulir"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <Plus size={15} />
            <span>Tambah Formulir</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Jenis Aset:</label>
          <select
            id="filter-jenis"
            value={filterJenis}
            onChange={(e) => onFilterJenisChange(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="">Semua Jenis Aset</option>
            <option value="Laptop/PC">Laptop/PC</option>
            <option value="Server">Server</option>
            <option value="Router">Router</option>
            <option value="Switch">Switch</option>
            <option value="Firewall">Firewall</option>
            <option value="Storage">Storage</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Status Audit:</label>
          <select
            id="filter-status"
            value={filterStatus}
            onChange={(e) => onFilterStatusChange(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="">Semua Status</option>
            <option value="Selesai">Selesai</option>
            <option value="Dalam Proses">Dalam Proses</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onResetFilter}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold transition-all cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset Filter</span>
          </button>
        </div>
      </div>
    </div>
  );
}
