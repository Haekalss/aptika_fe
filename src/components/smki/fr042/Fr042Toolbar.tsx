"use client";

import React from "react";
import { Plus, RotateCcw, Search, X } from "lucide-react";

interface Props {
  search: string;
  filterStatus: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  onFilterStatusChange: (val: string) => void;
  onResetFilter: () => void;
  onOpenCreate: () => void;
}

export function Fr042Toolbar({ search, filterStatus, onSearchChange, onSearchSubmit, onFilterStatusChange, onResetFilter, onOpenCreate }: Props) {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            suppressHydrationWarning
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onSearchSubmit(); } }}
            placeholder="Cari no. dokumen, nama aplikasi, instansi, atau PIC..."
            className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
          />
          {search && (
            <button type="button" onClick={() => onSearchChange("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <X size={14} />
            </button>
          )}
        </div>
        <button type="button" onClick={onOpenCreate} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-md">
          <Plus size={15} />
          <span>Tambah FR-042</span>
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Status:</label>
          <select suppressHydrationWarning value={filterStatus} onChange={(e) => onFilterStatusChange(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl">
            <option value="">Semua Status</option>
            <option value="Selesai">Selesai</option>
            <option value="Dalam Proses">Dalam Proses</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
        <div className="hidden sm:block" />
        <div className="flex items-end">
          <button type="button" onClick={onResetFilter} className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
            <RotateCcw size={13} />
            <span>Reset Filter</span>
          </button>
        </div>
      </div>
    </div>
  );
}
