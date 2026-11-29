"use client";

import React from "react";
import { Plus, Search, Download } from "lucide-react";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  onExportClick: () => void;
  onCreateClick: () => void;
}

export function HakAksesFisikToolbar({
  search,
  onSearchChange,
  onExportClick,
  onCreateClick,
}: Props) {
  return (
    <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          Daftar Pengajuan Hak Akses Fisik
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Riwayat dokumen formulir hak akses fisik standar FR019–SMKI
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            suppressHydrationWarning
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama pemohon, area, no dokum..."
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
          />
        </div>

        <button
          type="button"
          suppressHydrationWarning
          onClick={onExportClick}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs shadow-2xs transition-all"
        >
          <Download size={14} />
          Ekspor (DOCX/PDF)
        </button>

        <button
          type="button"
          suppressHydrationWarning
          onClick={onCreateClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md shadow-emerald-700/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus size={15} />
          Tambah Data
        </button>
      </div>
    </div>
  );
}
