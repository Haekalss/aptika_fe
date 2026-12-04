"use client";

import React from "react";
import { Plus, Search, RotateCcw, Loader2, X, FileDown } from "lucide-react";
import { LookupData } from "@/services/smki/daftarRekamanService";

interface DaftarRekamanToolbarProps {
  search: string;
  klasifikasiId: string;
  retensiId: string;
  pemilikId: string;
  lookups: LookupData;
  exportingDocx: boolean;
  onSearchChange: (val: string) => void;
  onKlasifikasiChange: (val: string) => void;
  onRetensiChange: (val: string) => void;
  onPemilikChange: (val: string) => void;
  onResetFilter: () => void;
  onOpenExport: () => void;
  onCreate: () => void;
}

export function DaftarRekamanToolbar({
  search,
  klasifikasiId,
  retensiId,
  pemilikId,
  lookups,
  exportingDocx,
  onSearchChange,
  onKlasifikasiChange,
  onRetensiChange,
  onPemilikChange,
  onResetFilter,
  onOpenExport,
  onCreate,
}: DaftarRekamanToolbarProps) {
  const hasFilter = Boolean(search || klasifikasiId || retensiId || pemilikId);

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari judul rekaman, klasifikasi, retensi, atau pemilik..."
            className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400"
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {hasFilter && (
            <button
              onClick={onResetFilter}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-xs transition-all cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Reset Filter</span>
            </button>
          )}

          <button
            onClick={onOpenExport}
            disabled={exportingDocx}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 hover:bg-teal-100 dark:hover:bg-teal-900/50 font-bold text-xs shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            title="Unduh seluruh daftar rekaman terfilter ke template dokumen FR-003 (.docx)"
          >
            {exportingDocx ? <Loader2 size={15} className="animate-spin" /> : <FileDown size={15} />}
            <span>Ekspor (DOCX)</span>
          </button>

          <button
            onClick={onCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <Plus size={15} />
            <span>Tambah Rekaman</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            Klasifikasi Keamanan:
          </label>
          <select
            value={klasifikasiId}
            onChange={(e) => onKlasifikasiChange(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="">Semua Klasifikasi</option>
            {lookups.klasifikasi.map((k) => (
              <option key={k.id} value={k.id}>{k.nama_klasifikasi}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            Masa Retensi Dokumen:
          </label>
          <select
            value={retensiId}
            onChange={(e) => onRetensiChange(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="">Semua Retensi</option>
            {lookups.retensi.map((r) => (
              <option key={r.id} value={r.id}>{r.nama_retensi}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            Pemilik / Pengelola:
          </label>
          <select
            value={pemilikId}
            onChange={(e) => onPemilikChange(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="">Semua Pemilik</option>
            {lookups.pemilik.map((p) => (
              <option key={p.id} value={p.id}>{p.nama_pemilik}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
