"use client";

import React from "react";
import { FileDown, Plus, RotateCcw, Search } from "lucide-react";

interface PenyediaToolbarProps {
  search: string;
  ruangLingkupId: string;
  beritaAcara: string;
  selectedCount: number;
  ruangLingkupOptions: { id: number; nama_ruang_lingkup: string }[];
  onSearchChange: (val: string) => void;
  onRuangLingkupChange: (val: string) => void;
  onBeritaAcaraChange: (val: string) => void;
  onResetFilter: () => void;
  onOpenExport: () => void;
  onCreate: () => void;
}

export function PenyediaToolbar({
  search,
  ruangLingkupId,
  beritaAcara,
  selectedCount,
  ruangLingkupOptions,
  onSearchChange,
  onRuangLingkupChange,
  onBeritaAcaraChange,
  onResetFilter,
  onOpenExport,
  onCreate,
}: PenyediaToolbarProps) {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama perusahaan, scope pekerjaan, atau nomor kontrak..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>
        <button
          onClick={onOpenExport}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <FileDown size={16} /> {selectedCount > 0 ? `Ekspor (${selectedCount} dipilih)` : "Ekspor (DOCX)"}
        </button>
        <button
          onClick={onCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors"
        >
          <Plus size={16} /> Tambah Penyedia
        </button>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <select
          value={ruangLingkupId}
          onChange={(e) => onRuangLingkupChange(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40"
        >
          <option value="">Semua Scope</option>
          {ruangLingkupOptions.map((r) => (
            <option key={r.id} value={r.id}>{r.nama_ruang_lingkup}</option>
          ))}
        </select>
        <select
          value={beritaAcara}
          onChange={(e) => onBeritaAcaraChange(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40"
        >
          <option value="">Semua Status</option>
          <option value="Tersedia">Tersedia</option>
          <option value="Tidak Ada">Tidak Ada</option>
        </select>
        <button
          onClick={onResetFilter}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <RotateCcw size={14} /> Reset Filter
        </button>
      </div>
    </div>
  );
}
