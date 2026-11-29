"use client";

import React from "react";
import { Plus, Search, FileDown, X } from "lucide-react";

interface BeritaAcaraToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  onOpenExport: () => void;
  onOpenCreate: () => void;
}

export function BeritaAcaraToolbar({
  search,
  onSearchChange,
  onOpenExport,
  onOpenCreate,
}: BeritaAcaraToolbarProps) {
  return (
    <div className="bg-white dark:bg-slate-900/90 rounded-2xl p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white tracking-tight">
          Daftar Berita Acara
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Riwayat dokumen formulir penghancuran media standar FR014-SMKI
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:w-72">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nomor dokumen, pelaksana, atau k..."
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button
          onClick={onOpenExport}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
        >
          <FileDown size={15} className="text-slate-500 dark:text-slate-400" />
          <span>Ekspor (DOCX)</span>
        </button>

        <button
          onClick={onOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm hover:shadow transition-all"
        >
          <Plus size={16} />
          <span>Tambah Data</span>
        </button>
      </div>
    </div>
  );
}
