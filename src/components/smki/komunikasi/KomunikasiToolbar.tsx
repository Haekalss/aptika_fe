"use client";

import React from "react";
import {
  Search,
  RotateCcw,
  FileSpreadsheet,
  ChevronDown,
  FileText,
  Plus,
} from "lucide-react";

interface KomunikasiToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedKlasifikasi: string;
  onKlasifikasiChange: (value: string) => void;
  selectedPeriode: string;
  onPeriodeChange: (value: string) => void;
  klasifikasiOptions: string[];
  periodeOptions: string[];
  onResetFilters: () => void;
  onOpenExportModal: (type: "pdf" | "excel") => void;
  onOpenAddModal: () => void;
  onOpenHeaderModal: () => void;
}

export default function KomunikasiToolbar({
  search,
  onSearchChange,
  selectedKlasifikasi,
  onKlasifikasiChange,
  selectedPeriode,
  onPeriodeChange,
  klasifikasiOptions,
  periodeOptions,
  onResetFilters,
  onOpenExportModal,
  onOpenAddModal,
  onOpenHeaderModal,
}: KomunikasiToolbarProps) {
  const hasActiveFilter =
    Boolean(search) ||
    selectedKlasifikasi !== "Semua klasifikasi" ||
    selectedPeriode !== "2026";

  return (
    <div className="bg-white dark:bg-[#0d1d36] rounded-[20px] p-5 border border-slate-200/60 dark:border-slate-800 shadow-sm flex flex-col gap-4">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari judul, pengirim, atau penerima..."
            className="w-full pl-11 pr-4 py-2.5 text-[14px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071733] text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#0f8b58] focus:border-[#0f8b58] placeholder:text-slate-400 transition-all"
          />
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <div className="flex items-center bg-white border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => onOpenExportModal("pdf")}
              title="Ekspor PDF"
              className="px-4 py-2.5 text-[13px] font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-300 dark:hover:bg-rose-950/30 transition-all flex items-center gap-1.5 border-r border-slate-200 dark:border-slate-700"
            >
              <FileText size={16} />
              <span className="hidden sm:inline">PDF</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenExportModal("excel")}
              title="Ekspor Excel"
              className="px-4 py-2.5 text-[13px] font-semibold text-slate-600 hover:text-[#0f8b58] hover:bg-emerald-50 dark:text-slate-300 dark:hover:bg-emerald-950/30 transition-all flex items-center gap-1.5"
            >
              <FileSpreadsheet size={16} />
              <span className="hidden sm:inline">Excel</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="px-5 py-2.5 text-[14px] font-semibold text-white bg-[#0f8b58] hover:bg-[#0c7449] active:scale-[0.98] rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap"
          >
            <Plus size={16} />
            <span>Tambah Komunikasi</span>
          </button>
          <button
            type="button"
            onClick={onOpenHeaderModal}
            title="Edit metadata dan penanda tangan dokumen"
            className="px-4 py-2.5 text-[13px] font-semibold text-slate-600 hover:text-[#0f8b58] hover:bg-emerald-50 dark:text-slate-300 dark:hover:bg-emerald-950/30 transition-all flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-[#071733] whitespace-nowrap"
          >
            <FileText size={16} />
            <span className="hidden sm:inline">Metadata & TTD</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-[220px]">
          <select
            value={selectedKlasifikasi}
            onChange={(e) => onKlasifikasiChange(e.target.value)}
            className="w-full appearance-none pl-4 pr-8 py-2 text-[13px] font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#071733] text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#0f8b58] focus:border-[#0f8b58] cursor-pointer transition-all"
          >
            {klasifikasiOptions.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
        </div>

        <div className="relative w-full sm:w-[180px]">
          <select
            value={selectedPeriode}
            onChange={(e) => onPeriodeChange(e.target.value)}
            className="w-full appearance-none pl-4 pr-8 py-2 text-[13px] font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#071733] text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#0f8b58] focus:border-[#0f8b58] cursor-pointer transition-all"
          >
            {periodeOptions.map((p) => (
              <option key={p} value={p}>
                Periode {p}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 text-[13px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors border border-slate-200 dark:border-slate-700 bg-white flex items-center gap-1.5"
          >
            <RotateCcw size={14} />
            <span>Reset Filter</span>
          </button>
        )}
      </div>
    </div>
  );
}
